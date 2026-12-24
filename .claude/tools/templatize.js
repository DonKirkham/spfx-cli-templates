// Turns generator output into spfx-cli templates.
// Usage: node .claude/tools/templatize.js <spfxVersion> <workDir> <templatesDir>
'use strict';
const fs = require('fs');
const path = require('path');
const { INPUT_SETS } = require('./inputs');
const { GUID_RE, walk, isBinary, guidsIn, readKnownGuids, casings, configFor, adjustPackageJson } = require('./lib');

const [version, workDir, templatesDir] = process.argv.slice(2);
const config = configFor(version);
const inputs = INPUT_SETS.a;
const names = casings(inputs.componentName);
const problems = [];
const notes = [];

// File types where a raw user string sits inside a quoted string literal.
const STRING_LITERAL_FILES = /\.(json|js|ts|tsx)$/;
const raw = (rel, variable) => (STRING_LITERAL_FILES.test(rel) ? `<%- escapeJsonString(${variable}) %>` : `<%= ${variable} %>`);
const replaceAll = (text, find, replacement) => text.split(find).join(replacement);

function templatizePath(rel, ids) {
  let r = rel;
  for (const [name, id] of Object.entries(ids)) r = r.replace(new RegExp(id, 'gi'), `{${name}}`);
  r = replaceAll(r, names.pascal, '{componentName.pascal}');
  r = replaceAll(r, names.camel, '{componentName.camel}');
  r = replaceAll(r, names.hyphen, '{componentName.hyphen}');
  return r;
}

function templatizeText(rel, text, ids) {
  let t = text;
  if (t.includes('<%')) t = replaceAll(t, '<%', '<%%');
  for (const [name, id] of Object.entries(ids)) t = t.replace(new RegExp(id, 'gi'), `<%= ${name} %>`);
  // Longest and most specific values first, so a short value never splits a longer one.
  t = replaceAll(t, inputs.componentDescription, raw(rel, 'componentDescription'));
  t = replaceAll(t, inputs.solutionName, raw(rel, 'libraryName'));
  t = replaceAll(t, names.raw, raw(rel, 'componentName'));
  if (rel.endsWith('.manifest.json')) {
    // The generator has no separate alias; it reuses the class name. Deriving it from
    // componentAlias gives the same text by default and still honours --component-alias.
    t = t.replace(new RegExp(`("alias":\\s*")${names.pascal}`), '$1<%= componentAlias.pascal %>');
  }
  t = replaceAll(t, names.pascal, '<%= componentName.pascal %>');
  t = replaceAll(t, names.camel, '<%= componentName.camel %>');
  t = replaceAll(t, names.hyphen, '<%= componentName.hyphen %>');
  // The SPFx version, only where it is known to mean the SPFx version.
  const v = version.replace(/\./g, '\\.');
  if (rel === 'package.json') t = t.replace(new RegExp(`("@microsoft/[^"]+":\\s*"[~^]?)${v}"`, 'g'), '$1<%= spfxVersion %>"');
  if (rel === 'config/package-solution.json') t = t.replace(new RegExp(`("mpnId":\\s*"[^"]*)${v}`), '$1<%= spfxVersion %>');
  if (rel === 'README.md') t = t.replace(new RegExp(`(badge/version-)${v}`, 'g'), '$1<%= spfxVersionForBadgeUrl %>');
  return t;
}

fs.rmSync(templatesDir, { recursive: true, force: true });
for (const t of config.templates) {
  const srcA = path.join(workDir, 'yo/a', t.name, INPUT_SETS.a.solutionName);
  const srcB = path.join(workDir, 'yo/b', t.name, INPUT_SETS.b.solutionName);
  const ids = readKnownGuids(srcA);
  // A GUID present in only one of the two runs was generated at random. The CLI can supply
  // three of those; any other needs a decision.
  const literalGuids = guidsIn(srcB);
  const known = new Set(Object.values(ids));
  const unmapped = [...guidsIn(srcA)].filter((g) => !literalGuids.has(g) && !known.has(g));
  // One that occurs exactly once can be generated in place. One that is repeated has to be the
  // same value everywhere, which needs a variable the CLI does not have yet.
  const inline = [];
  for (const g of unmapped) {
    let count = 0;
    for (const rel of walk(srcA)) {
      const buf = fs.readFileSync(path.join(srcA, rel));
      count += (rel.toLowerCase().split(g).length - 1) + (isBinary(buf) ? 0 : buf.toString('utf8').toLowerCase().split(g).length - 1);
    }
    if (count === 1) inline.push(g);
    else problems.push(`${t.name}: random GUID ${g} is used ${count} times and the CLI has no variable for it`);
  }

  const dest = path.join(templatesDir, t.name);
  for (const rel of walk(srcA)) {
    const out = path.join(dest, templatizePath(rel, ids));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const buf = fs.readFileSync(path.join(srcA, rel));
    if (isBinary(buf)) { fs.writeFileSync(out, buf); continue; }
    let text = templatizeText(rel, buf.toString('utf8'), ids);
    if (rel === 'package.json') text = adjustPackageJson(text, t.engines ? { ...config, engines: t.engines } : config);
    for (const g of inline) {
      if (text.toLowerCase().includes(g)) notes.push(`${t.name}/${rel}: extra random GUID generated in place with crypto.randomUUID()`);
      text = text.replace(new RegExp(g, 'gi'), '<%= crypto.randomUUID() %>');
    }
    if (text.includes(version) && rel !== 'package.json') problems.push(`${t.name}/${rel}: literal ${version} left in place`);
    fs.writeFileSync(out, text);
  }
  fs.writeFileSync(path.join(dest, 'template.json'), JSON.stringify({
    name: t.name,
    category: t.category,
    description: `${t.name} as generated by @microsoft/generator-sharepoint ${version}`,
    version: '0.0.1',
    spfxVersion: version,
    minimumEngineVersion: '0.1.0-pre.5'
  }, null, 2) + '\n');
  console.log(`templatized ${t.name}`);
}
if (notes.length) { console.log('\nNotes:'); for (const n of notes) console.log(`  ${n}`); }
if (problems.length) { console.log('\nNeeds attention:'); for (const p of problems) console.log(`  ${p}`); }
