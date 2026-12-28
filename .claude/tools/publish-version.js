// Publishes version/<X.Y.Z>: the original templates of that version with the fixes from fixes.js
// applied, and the README. Run it after build-test.js has passed on the fixed templates; this tool
// does not test them.
// Usage: node .claude/tools/publish-version.js <spfxVersion>... [--push] [--coauthor=<name>] [--remote=<name>]
//   (none)   builds the commit and shows what it changes; nothing is published
//   --push   pushes it, then compares what the remote now has with the fixed templates
//   --original   only prints the commit that holds the original templates of each version
// The original templates are what the generator created, or what Microsoft published. They stay in
// the history of the branch: a commit that applies fixes names the commit that holds them in an
// "Original-Templates:" line, and the newest such line counts. A branch without one has never
// been fixed, so its templates are the original ones.
// Works on commits, never on the checkout, and only ever fast-forwards a branch. Only the files
// that a fix changes are written; every other file keeps the blob of the original templates, so
// no line ending or .gitattributes rule can touch it.
// Exit code: 0 published or already in step, 3 something to publish, 1 failed.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { applyFixes } = require('./apply-fixes');
const { compareDirs } = require('./verify-fix');

const git = (a, opts = {}) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'], ...opts });
const line = (a, opts) => git(a, opts).trim();
const rev = (ref) => { try { return line(['rev-parse', '-q', '--verify', ref]); } catch (e) { return undefined; } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spfx-publish-version-'));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
let counter = 0;

function exportTemplates(commit) {
  const dir = path.join(tmp, `export-${++counter}`);
  fs.mkdirSync(dir);
  execFileSync('tar', ['x', '-C', dir], { input: execFileSync('git', ['archive', commit, 'templates'], { maxBuffer: 1 << 28 }) });
  return path.join(dir, 'templates');
}

const TRAILER = 'Original-Templates';
// The commit that holds the original templates of the branch that `tip` is on.
function originalOf(tip) {
  const body = git(['log', '-1', '--format=%B', `--grep=^${TRAILER}: [0-9a-f]\\{40\\}$`, tip]);
  const found = body.match(new RegExp(`^${TRAILER}: ([0-9a-f]{40})$`, 'm'));
  return found ? found[1] : tip;
}

// The tree of a version branch: `base` with the templates of `original` plus the fixes, and the README.
// Returns { tree, fixedDir, changed, report, ids, trailer }.
function buildTree(version, original, base, { latest = false } = {}) {
  const originalDir = exportTemplates(original);
  const fixedDir = path.join(tmp, `fixed-${++counter}`, 'templates');
  const report = applyFixes(version, originalDir, fixedDir);
  const changed = compareDirs(originalDir, fixedDir);

  const env = { ...process.env, GIT_INDEX_FILE: path.join(tmp, `index-${++counter}`) };
  git(['read-tree', base], { env });
  git(['rm', '-r', '-q', '--cached', '--ignore-unmatch', 'templates'], { env });
  git(['read-tree', '--prefix=templates/', `${original}:templates`], { env });
  const set = (file, rel) => {
    const mode = (line(['ls-files', '-s', '--', rel], { env }).split(' ')[0]) || '100644';
    git(['update-index', '--add', '--cacheinfo', `${mode},${line(['hash-object', '-w', '--no-filters', file])},${rel}`], { env });
  };
  for (const c of changed) {
    if (c.state === 'missing') git(['update-index', '--force-remove', '--', `templates/${c.file}`], { env });
    else set(path.join(fixedDir, c.file), `templates/${c.file}`);
  }
  const readmeFile = path.join(tmp, `README-${++counter}.md`);
  const flags = [...(latest ? ['--latest'] : []), ...(changed.length ? [`--original=${original}`] : [])];
  fs.writeFileSync(readmeFile, execFileSync(process.execPath, [path.join(__dirname, 'branch-readme.js'), ...flags, version, originalDir], { encoding: 'utf8' }));
  set(readmeFile, 'README.md');
  const ids = [...new Set(report.flatMap((r) => r.applied.map((a) => a.id)))];
  return { tree: line(['write-tree'], { env }), fixedDir, changed, report, ids, trailer: changed.length ? `${TRAILER}: ${original}\n` : '' };
}

// The message of a commit that puts `built` on a branch.
function message(title, version, original, built, coauthor) {
  const body = built.changed.length
    ? `The original templates of SPFx ${version}, at ${original.slice(0, 10)}, with these fixes from\n.claude/tools/fixes.js on main: ${built.ids.join(', ')}.`
    : `The original templates of SPFx ${version}. fixes.js has no fixes for them.`;
  return `${title}\n\n${body}\n\n${built.trailer}${coauthor}\n`;
}

module.exports = { originalOf, buildTree, message, exportTemplates, TRAILER };

function main(args) {
  const value = (name) => (args.find((a) => a.startsWith(`--${name}=`)) || '').slice(name.length + 3);
  const versions = args.filter((a) => !a.startsWith('--'));
  const unknown = args.filter((a) => a.startsWith('--') && !/^--(push|original|(coauthor|remote)=.+)$/.test(a));
  if (!versions.length || unknown.length || versions.some((v) => !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(v))) {
    console.error('Usage: node .claude/tools/publish-version.js <spfxVersion>... [--push | --original] [--coauthor=<name>] [--remote=<name>]');
    return 2;
  }
  const push = args.includes('--push');
  const remote = value('remote') || 'origin';
  const COAUTHOR = `Co-Authored-By: ${value('coauthor') || 'Claude'} <noreply@anthropic.com>`;

  git(['fetch', '-q', '--prune', remote]);
  let pending = 0;
  for (const version of versions) {
    const branch = `version/${version}`;
    const current = rev(`refs/remotes/${remote}/${branch}`);
    if (!current) throw new Error(`${remote} has no ${branch}`);
    const original = originalOf(current);
    if (args.includes('--original')) { console.log(original); continue; }
    const built = buildTree(version, original, current);
    for (const r of built.report) if (r.applied.length) console.log(`${r.template}: ${r.applied.map((a) => a.id).join(', ')}`);
    console.log(`${branch}: ${built.changed.length} files changed or added in ${built.report.filter((r) => r.applied.length).length} of ${built.report.length} templates; original templates at ${original.slice(0, 10)}`);
    if (rev(`${current}^{tree}`) === built.tree) { console.log(`${branch} on ${remote} is in step with fixes.js\n`); continue; }

    const commit = line(['commit-tree', built.tree, '-p', current], { input: message(`Update the templates for SPFx ${version}`, version, original, built, COAUTHOR) });
    console.log(git(['diff', '--stat', current, commit]).trimEnd());
    if (!push) { console.log(`To publish ${branch} with --push: ${commit}\n`); pending++; continue; }
    git(['push', '-q', remote, `${commit}:refs/heads/${branch}`]);
    git(['fetch', '-q', remote]);
    const pushed = rev(`refs/remotes/${remote}/${branch}`);
    if (pushed !== commit) throw new Error(`${branch} on ${remote} is not what was pushed`);
    const wrong = compareDirs(built.fixedDir, exportTemplates(pushed));
    if (wrong.length) throw new Error(`${branch} on ${remote} differs from the fixed templates: ${wrong.map((w) => w.file).join(', ')}`);
    console.log(`Published ${branch} at ${commit.slice(0, 10)}; its templates are the originals plus fixes.js\n`);
  }
  return pending ? 3 : 0;
}

if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error(e.stderr ? `${e.message}\n${e.stderr}` : e.message); process.exitCode = 1; }
}
