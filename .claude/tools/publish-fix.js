// Publishes version/<X.Y.Z>-fix: the commit of version/<X.Y.Z> with the fixes from fixes.js applied
// to its templates, and the README of a -fix branch. Run it after build-test.js has passed on the
// fixed templates; this tool does not test them.
// Usage: node .claude/tools/publish-fix.js <spfxVersion> [--push] [--coauthor=<name>] [--remote=<name>]
//   (none)   builds the commit and shows what it changes; nothing is published
//   --push   pushes it, then compares what the remote now has with the fixed templates
// Works on commits, never on the checkout, and only ever fast-forwards a branch. Only the files
// that a fix changes are written; every other file keeps the blob it has on the original branch,
// so no line ending or .gitattributes rule can touch it.
// Exit code: 0 published or already in step, 3 something to publish, 1 failed.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { applyFixes } = require('./apply-fixes');
const { compareDirs } = require('./verify-fix');

const args = process.argv.slice(2);
const value = (name) => (args.find((a) => a.startsWith(`--${name}=`)) || '').slice(name.length + 3);
const [version] = args.filter((a) => !a.startsWith('--'));
const unknown = args.filter((a) => a.startsWith('--') && !/^--(push|(coauthor|remote)=.+)$/.test(a));
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version || '') || unknown.length) {
  console.error('Usage: node .claude/tools/publish-fix.js <spfxVersion> [--push] [--coauthor=<name>] [--remote=<name>]');
  process.exit(2);
}
const push = args.includes('--push');
const remote = value('remote') || 'origin';
const COAUTHOR = `Co-Authored-By: ${value('coauthor') || 'Claude'} <noreply@anthropic.com>`;

const git = (a, opts = {}) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'], ...opts });
const line = (a, opts) => git(a, opts).trim();
const rev = (ref) => { try { return line(['rev-parse', '-q', '--verify', ref]); } catch (e) { return undefined; } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spfx-publish-fix-'));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));

function exportTemplates(commit, name) {
  const dir = path.join(tmp, name);
  fs.mkdirSync(dir);
  execFileSync('tar', ['x', '-C', dir], { input: execFileSync('git', ['archive', commit, 'templates'], { maxBuffer: 1 << 28 }) });
  return path.join(dir, 'templates');
}

function main() {
  git(['fetch', '-q', '--prune', remote]);
  const branch = `version/${version}-fix`;
  const original = rev(`refs/remotes/${remote}/version/${version}`);
  if (!original) throw new Error(`${remote} has no version/${version}`);
  const current = rev(`refs/remotes/${remote}/${branch}`);

  const originalDir = exportTemplates(original, 'original');
  const fixedDir = path.join(tmp, 'fixed', 'templates');
  const report = applyFixes(version, originalDir, fixedDir);
  const changed = compareDirs(originalDir, fixedDir);
  if (!changed.length) throw new Error(`fixes.js changes nothing for ${version}: there is no -fix branch to publish`);

  // The original commit's tree, with the changed files and the README replaced.
  const env = { ...process.env, GIT_INDEX_FILE: path.join(tmp, 'index') };
  git(['read-tree', original], { env });
  const set = (file, rel) => {
    const mode = (line(['ls-files', '-s', '--', rel], { env }).split(' ')[0]) || '100644';
    git(['update-index', '--add', '--cacheinfo', `${mode},${line(['hash-object', '-w', '--no-filters', file])},${rel}`], { env });
  };
  for (const c of changed) {
    if (c.state === 'missing') git(['update-index', '--force-remove', '--', `templates/${c.file}`], { env });
    else set(path.join(fixedDir, c.file), `templates/${c.file}`);
  }
  const readmeFile = path.join(tmp, 'README.md');
  fs.writeFileSync(readmeFile, execFileSync(process.execPath, [path.join(__dirname, 'branch-readme.js'), '--fix', version, originalDir], { encoding: 'utf8' }));
  set(readmeFile, 'README.md');
  const tree = line(['write-tree'], { env });

  for (const r of report) if (r.applied.length) console.log(`${r.template}: ${r.applied.map((a) => a.id).join(', ')}`);
  console.log(`\n${changed.length} files changed or added in ${report.filter((r) => r.applied.length).length} of ${report.length} templates`);
  if (current && rev(`${current}^{tree}`) === tree) { console.log(`\n${branch} on ${remote} is in step with fixes.js`); return 0; }

  // Fast-forward: on top of the -fix branch when there is one, and of the original when that has moved on.
  const merged = current && (() => { try { git(['merge-base', '--is-ancestor', original, current]); return true; } catch (e) { return false; } })();
  const parents = !current ? [original] : merged ? [current] : [current, original];
  const idsUsed = [...new Set(report.flatMap((r) => r.applied.map((a) => a.id)))];
  const message = `${current ? 'Update' : 'Add'} the fixed templates for SPFx ${version}\n\n`
    + `The templates of version/${version} at ${original.slice(0, 10)}, with these fixes from\n.claude/tools/fixes.js on main: ${idsUsed.join(', ')}.\n\n${COAUTHOR}\n`;
  const commit = line(['commit-tree', tree, ...parents.flatMap((p) => ['-p', p])], { input: message });
  console.log(git(['diff', '--stat', current || original, commit]).trimEnd());

  if (!push) { console.log(`\nTo publish ${branch} with --push: ${commit}`); return 3; }
  git(['push', '-q', remote, `${commit}:refs/heads/${branch}`]);
  git(['fetch', '-q', remote]);
  const pushed = rev(`refs/remotes/${remote}/${branch}`);
  if (pushed !== commit) throw new Error(`${branch} on ${remote} is not what was pushed`);
  const wrong = compareDirs(fixedDir, exportTemplates(pushed, 'pushed'));
  if (wrong.length) throw new Error(`${branch} on ${remote} differs from the fixed templates: ${wrong.map((w) => w.file).join(', ')}`);
  console.log(`\nPublished ${branch} at ${commit.slice(0, 10)}; its templates are the originals plus fixes.js`);
  return 0;
}

try { process.exitCode = main(); } catch (e) { console.error(e.stderr ? `${e.message}\n${e.stderr}` : e.message); process.exitCode = 1; }
