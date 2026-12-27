// Writes the README of an original branch, version/<X.Y.Z>, again with branch-readme.js and
// publishes it. Nothing but README.md changes. The README points to version/<X.Y.Z>-fix when that
// branch exists. For branches that sync-microsoft.js does not keep: versions before 1.24.1.
// Usage: node .claude/tools/publish-readme.js <spfxVersion>... [--push] [--coauthor=<name>] [--remote=<name>]
// Exit code: 0 published or already in step, 3 something to publish, 1 failed.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
const value = (name) => (args.find((a) => a.startsWith(`--${name}=`)) || '').slice(name.length + 3);
const versions = args.filter((a) => !a.startsWith('--'));
const unknown = args.filter((a) => a.startsWith('--') && !/^--(push|(coauthor|remote)=.+)$/.test(a));
if (!versions.length || unknown.length || versions.some((v) => !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(v) || v.endsWith('-fix'))) {
  console.error('Usage: node .claude/tools/publish-readme.js <spfxVersion>... [--push] [--coauthor=<name>] [--remote=<name>]');
  process.exit(2);
}
const push = args.includes('--push');
const remote = value('remote') || 'origin';
const COAUTHOR = `Co-Authored-By: ${value('coauthor') || 'Claude'} <noreply@anthropic.com>`;
const git = (a, opts = {}) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'], ...opts });
const line = (a, opts) => git(a, opts).trim();
const rev = (ref) => { try { return line(['rev-parse', '-q', '--verify', ref]); } catch (e) { return undefined; } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spfx-publish-readme-'));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));

function main() {
  git(['fetch', '-q', '--prune', remote]);
  const todo = [];
  for (const version of versions) {
    const branch = `version/${version}`;
    const current = rev(`refs/remotes/${remote}/${branch}`);
    if (!current) throw new Error(`${remote} has no ${branch}`);
    const dir = path.join(tmp, version);
    fs.mkdirSync(dir);
    execFileSync('tar', ['x', '-C', dir], { input: execFileSync('git', ['archive', current, 'templates'], { maxBuffer: 1 << 28 }) });
    const hasFix = rev(`refs/remotes/${remote}/${branch}-fix`);
    const text = execFileSync(process.execPath, [path.join(__dirname, 'branch-readme.js'), ...(hasFix ? ['--has-fix'] : []), version, path.join(dir, 'templates')], { encoding: 'utf8' });
    const env = { ...process.env, GIT_INDEX_FILE: path.join(tmp, `${version}.index`) };
    git(['read-tree', current], { env });
    git(['update-index', '--add', '--cacheinfo', `100644,${line(['hash-object', '-w', '--no-filters', '--stdin'], { input: text })},README.md`], { env });
    const tree = line(['write-tree'], { env });
    if (tree === rev(`${current}^{tree}`)) { console.log(`same      ${branch}`); continue; }
    const changed = git(['diff', '--name-only', current, tree]).trim();
    if (changed !== 'README.md') throw new Error(`${branch}: more than README.md would change: ${changed}`);
    const commit = line(['commit-tree', tree, '-p', current], { input: `Update the README for SPFx ${version}\n\n${COAUTHOR}\n` });
    console.log(`README    ${branch}${hasFix ? '  (points to its -fix branch)' : ''}`);
    todo.push({ branch, commit });
  }
  if (!todo.length) { console.log('\nEvery README is in step with branch-readme.js'); return 0; }
  if (!push) { console.log(`\nTo publish with --push: ${todo.map((t) => t.branch).join(', ')}`); return 3; }
  git(['push', '-q', '--atomic', remote, ...todo.map((t) => `${t.commit}:refs/heads/${t.branch}`)]);
  git(['fetch', '-q', remote]);
  for (const t of todo) if (rev(`refs/remotes/${remote}/${t.branch}`) !== t.commit) throw new Error(`${t.branch} on ${remote} is not what was pushed`);
  console.log(`\nPublished: ${todo.map((t) => t.branch).join(', ')}`);
  return 0;
}

try { process.exitCode = main(); } catch (e) { console.error(e.stderr ? `${e.message}\n${e.stderr}` : e.message); process.exitCode = 1; }
