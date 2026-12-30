// Keeps the examples of a version: for each template, the project that `spfx create` gives for it,
// stored beside the templates so that a change to a template shows up as a change to a project.
// The pattern is that of Microsoft's repo (SharePoint/spfx, tests/spfx-template-test): a fixed set of
// inputs per template, SPFX_CI_MODE=1 so that the CLI's GUIDs are the same on every run, and a check
// that fails when what the templates give is not what is stored.
// Usage: node .claude/tools/examples.js [--update] <templatesDir> <examplesDir> <path-to-spfx-bin> [templateName...]
//   (none)     check: scaffolds every template and compares it with <examplesDir>/<templateName>
//   --update   writes the examples instead: files are added, replaced and removed until they match,
//              and so is the folder of a template that no longer exists
// Exit code: 0 the examples match (or were written), 1 they do not, 2 wrong arguments.
// Where this differs from Microsoft's test:
// - Files are compared byte for byte. Microsoft's ignores line endings; here .gitattributes keeps them.
// - Only .spfx-scaffold.jsonl is left out, the CLI's own log, which has the time in it. Microsoft's
//   also skips lock files, build output and the teams/ folder; a new project has none of the first
//   two, and the icons in teams/ are part of the project.
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

// Every file under a folder, as paths with forward slashes.
function files(root, dir = root, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) files(root, p, out); else out.push(path.relative(root, p).split(path.sep).join('/'));
  }
  return out.sort();
}

// What differs between two folders: [{ file, state: 'missing' | 'extra' | 'differs' }], seen from b.
function compareDirs(a, b) {
  const inA = new Set(files(a)), inB = new Set(files(b));
  const out = [];
  for (const f of inA) if (!inB.has(f)) out.push({ file: f, state: 'missing' });
  for (const f of inB) {
    if (!inA.has(f)) out.push({ file: f, state: 'extra' });
    else if (!fs.readFileSync(path.join(a, f)).equals(fs.readFileSync(path.join(b, f)))) out.push({ file: f, state: 'differs' });
  }
  return out.sort((x, y) => x.file.localeCompare(y.file));
}

// --component-name, --component-alias and --component-description for each template, and
// --solution-name where Microsoft's test gives one: the values of TEMPLATE_CONFIGS in Microsoft's
// templates.test.ts, so that an example here can be compared with the example of the same template there.
const MICROSOFT = {
  'library': ['Example', 'ExampleLibrary', 'Library Description'],
  'webpart-minimal': ['Minimal', 'Minimal', 'Minimal Web Part Description'],
  'webpart-noframework': ['NoFramework', 'NoFramework', 'No Framework Web Part Description'],
  'webpart-react': ['Minimal', 'Minimal', 'Minimal Web Part Description'],
  'single-page-application-generic-react': ['Generic React', 'GenericReact', 'A generic React single-page application', 'single-page-application-generic-react'],
  'single-page-application-generic-noframework': ['Generic No Framework', 'GenericNoFramework', 'A generic HTML/CSS single-page application', 'single-page-application-generic-noframework'],
  'ace-data-visualization': ['DataVisualization', 'DataVisualizationCard', 'DataVisualizationCard Description'],
  'ace-generic-card': ['GenericCard', 'GenericCard', 'GenericCard Description'],
  'ace-generic-image-card': ['GenericImage', 'GenericImageCard', 'GenericImageCard Description'],
  'ace-generic-primarytext-card': ['GenericPrimaryText', 'GenericPrimaryTextCard', 'GenericPrimaryTextCard Description'],
  'ace-search-card': ['Minimal', 'SearchCard', 'SearchCard Description'],
  'extension-application-customizer': ['Minimal', 'Minimal', 'ApplicationCustomizer Description'],
  'extension-fieldcustomizer-minimal': ['Minimal', 'Minimal', 'Minimal Description'],
  'extension-fieldcustomizer-noframework': ['NoFramework', 'NoFramework', 'NoFramework Description'],
  'extension-fieldcustomizer-react': ['ReactFieldCustomizer', 'ReactFieldCustomizerFieldCustomizer', 'ReactFieldCustomizer Description'],
  'extension-formcustomizer-noframework': ['NoFramework', 'NoFramework', 'NoFramework Description'],
  'extension-formcustomizer-react': ['ReactFormCustomizer', 'ReactFormCustomizerFormCustomizer', 'ReactFormCustomizer Description'],
  'extension-listviewcommandset': ['Minimal', 'Minimal', 'Minimal Description'],
  'extension-search-query-modifier': ['Minimal', 'Minimal', 'Minimal Description'],
  'copilot-component-minimal': ['Minimal', 'Minimal', 'Minimal CopilotComponent Description'],
  'copilot-component-noframework': ['NoFramework', 'NoFramework', 'No Framework CopilotComponent Description'],
  'copilot-component-react': ['Sample', 'Sample', 'React CopilotComponent Description']
};
// Templates that Microsoft's repo does not have, in the same style.
const OWN = {
  'webpart-knockout': ['Knockout', 'Knockout', 'Knockout Web Part Description']
};

// The inputs for a template. A template for on-premises SharePoint (-onprem, -onprem19) takes the
// values of the template it is a variant of. The library name is always that of Microsoft's examples.
function inputsFor(templateName) {
  const values = { ...MICROSOFT, ...OWN }[templateName.replace(/-onprem(19)?$/, '')];
  if (!values) throw new Error(`examples.js has no inputs for the template "${templateName}": add it to MICROSOFT if Microsoft's templates.test.ts has it, or to OWN`);
  const [componentName, componentAlias, componentDescription, solutionName] = values;
  return { libraryName: `@spfx-template/${templateName}`, componentName, componentAlias, componentDescription, solutionName };
}

// Files of a new project that are not part of the example.
const LEFT_OUT = ['.spfx-scaffold.jsonl'];
const GUID_RE = /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/g;
const isBinary = (buf) => buf.subarray(0, 8000).includes(0);

const templateNames = (dir) => fs.readdirSync(dir).filter((n) => fs.existsSync(path.join(dir, n, 'template.json'))).sort();

function create(spfxBin, templatesDir, templateName, targetDir) {
  const i = inputsFor(templateName);
  const r = spawnSync(process.execPath, [spfxBin, 'create', '--template', templateName, '--target-dir', targetDir,
    '--local-source', templatesDir, '--library-name', i.libraryName, '--component-name', i.componentName,
    '--package-manager', 'none', '--component-alias', i.componentAlias, '--component-description', i.componentDescription,
    ...(i.solutionName ? ['--solution-name', i.solutionName] : [])],
  { encoding: 'utf8', env: { ...process.env, SPFX_CI_MODE: '1' } });
  if (r.status !== 0) throw new Error(`spfx create failed: ${(r.stderr || r.stdout || '').trim().split('\n').slice(-3).join(' | ')}`);
  for (const f of LEFT_OUT) fs.rmSync(path.join(targetDir, f), { force: true });
}

// Creates the project of one template in `targetDir`, as Microsoft's scaffoldAsync does.
// SPFX_CI_MODE fixes the GUIDs that the CLI supplies, but a template made from the generator's output
// asks for more with `crypto.randomUUID()`, such as the ID of a field. Those differ on every run. So
// such a template is created twice, and each GUID that is not the same in both projects is replaced
// with a numbered one, 00000000-0000-0000-0000-000000000001 and so on, in the order of the files.
function scaffold(spfxBin, templatesDir, templateName, targetDir) {
  create(spfxBin, templatesDir, templateName, targetDir);
  const templateDir = path.join(templatesDir, templateName);
  const random = files(templateDir).some((f) => { const b = fs.readFileSync(path.join(templateDir, f)); return !isBinary(b) && /randomUUID\s*\(/.test(b.toString('utf8')); });
  if (!random) return;
  const second = fs.mkdtempSync(path.join(os.tmpdir(), 'spfx-examples-second-'));
  try {
    create(spfxBin, templatesDir, templateName, path.join(second, 'p'));
    const list = files(targetDir);
    if (list.join('\n') !== files(path.join(second, 'p')).join('\n')) throw new Error('two runs of spfx create gave files with different names');
    let n = 0;
    for (const f of list) {
      const a = fs.readFileSync(path.join(targetDir, f)), b = fs.readFileSync(path.join(second, 'p', f));
      if (a.equals(b)) continue;
      const other = isBinary(a) ? [] : b.toString('utf8').match(GUID_RE) || [];
      let i = 0;
      const mask = (text, others) => text.replace(GUID_RE, (g) => (g === others[i++] ? g : `00000000-0000-0000-0000-${String(++n).padStart(12, '0')}`));
      const text = a.toString('utf8');
      const guids = text.match(GUID_RE) || [];
      const masked = guids.length === other.length ? mask(text, other) : text;
      // What is left when the GUIDs are taken out must be the same in both, or something else is random.
      if (isBinary(a) || guids.length !== other.length || text.replace(GUID_RE, '') !== b.toString('utf8').replace(GUID_RE, '')) throw new Error(`${f} is not the same on two runs of spfx create, apart from its GUIDs`);
      fs.writeFileSync(path.join(targetDir, f), masked);
    }
  } finally { fs.rmSync(second, { recursive: true, force: true }); }
}

// Makes `exampleDir` hold exactly the files of `projectDir`. Returns what compareDirs found before.
function sync(projectDir, exampleDir) {
  fs.mkdirSync(exampleDir, { recursive: true });
  const diffs = compareDirs(exampleDir, projectDir);
  for (const d of diffs) {
    const to = path.join(exampleDir, d.file);
    if (d.state === 'missing') fs.rmSync(to);
    else { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(projectDir, d.file), to); }
  }
  // Folders that the removed files leave empty.
  const prune = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) prune(path.join(dir, e.name));
    if (dir !== exampleDir && !fs.readdirSync(dir).length) fs.rmdirSync(dir);
  };
  prune(exampleDir);
  return diffs;
}

// Checks or writes the examples. Returns [{ template, diffs: [{ file, state }], error? }]; `state`
// is seen from the example: 'missing' the templates no longer give the file, 'extra' they give a
// file that the example lacks, 'differs'. A stored example without a template has the state 'stale'.
function run({ templatesDir, examplesDir, spfxBin, only = [], update = false }) {
  const names = templateNames(templatesDir).filter((n) => !only.length || only.includes(n));
  const unknown = only.filter((n) => !names.includes(n));
  if (unknown.length || !names.length) throw new Error(`No such template in ${templatesDir}: ${unknown.join(', ') || '(none found)'}`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spfx-examples-'));
  const results = [];
  try {
    for (const name of names) {
      const projectDir = path.join(tmp, name), exampleDir = path.join(examplesDir, name);
      try {
        scaffold(spfxBin, templatesDir, name, projectDir);
        if (update) results.push({ template: name, diffs: sync(projectDir, exampleDir) });
        else if (!fs.existsSync(exampleDir)) results.push({ template: name, diffs: [], error: 'no example' });
        else results.push({ template: name, diffs: compareDirs(exampleDir, projectDir) });
      } catch (e) { results.push({ template: name, diffs: [], error: e.message }); }
    }
    // An example whose template is gone. Only looked for when every template was asked for.
    if (!only.length && fs.existsSync(examplesDir)) {
      for (const e of fs.readdirSync(examplesDir, { withFileTypes: true })) {
        if (!e.isDirectory() || names.includes(e.name)) continue;
        results.push({ template: e.name, diffs: files(path.join(examplesDir, e.name)).map((file) => ({ file, state: 'missing' })), stale: true });
        if (update) fs.rmSync(path.join(examplesDir, e.name), { recursive: true });
      }
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  return results;
}

module.exports = { run, inputsFor, scaffold, LEFT_OUT };

if (require.main === module) {
  const args = process.argv.slice(2);
  const update = args.includes('--update');
  const [templatesDir, examplesDir, spfxBin, ...only] = args.filter((a) => a !== '--update');
  if (!spfxBin || args.some((a) => a.startsWith('--') && a !== '--update')) {
    console.error('Usage: node .claude/tools/examples.js [--update] <templatesDir> <examplesDir> <path-to-spfx-bin> [templateName...]');
    process.exit(2);
  }
  try {
    const results = run({ templatesDir: path.resolve(templatesDir), examplesDir: path.resolve(examplesDir), spfxBin: path.resolve(spfxBin), only, update });
    const WORDS = update ? { missing: 'removed', extra: 'added', differs: 'replaced' } : { missing: 'the templates no longer give it', extra: 'not in the example', differs: 'differs' };
    let failed = 0;
    for (const r of results) {
      const bad = r.error || (!update && (r.diffs.length || r.stale));
      if (bad) failed++;
      const state = r.error ? 'FAIL' : r.stale ? (update ? 'removed' : 'FAIL') : !r.diffs.length ? 'ok' : update ? 'updated' : 'FAIL';
      console.log(`${state.padEnd(8)} ${r.template}${r.error ? `  ${r.error}` : r.stale ? '  an example without a template' : ''}`);
      if (!r.stale) for (const d of r.diffs) console.log(`           ${d.file}: ${WORDS[d.state]}`);
    }
    const n = results.filter((r) => !r.stale).length;
    if (update) console.log(failed ? `\n${failed} of ${n} examples could not be written` : `\nThe examples of all ${n} templates are written`);
    else console.log(failed ? `\n${failed} examples are not what the templates give. If the templates are right, run again with --update.` : `\nAll ${n} examples are what the templates give`);
    process.exit(failed ? 1 : 0);
  } catch (e) { console.error(e.message); process.exit(2); }
}
