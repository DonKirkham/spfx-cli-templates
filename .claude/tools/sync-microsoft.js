// Keeps this repo in step with Microsoft's templates in SharePoint/spfx (SPFx 1.24.1 and later).
// Compares every version/* branch there with the branch here that holds the same SPFx version, and
// keeps the tags version/latest and version/next here on the newest stable version and the newest
// version of all. A branch here holds Microsoft's templates
// with the fixes from fixes.js applied (see publish-version.js), so what is compared with Microsoft
// is the original templates of the branch, not the fixed ones.
// Usage: node .claude/tools/sync-microsoft.js [--push] [--accept-changed=<version>]... [--table]
//   (none)                      report only; changes nothing but fetched refs
//   --push                      publish new versions, fixes and READMEs that are out of date, and move
//                               the tags version/latest, version/next, version/X.Y,
//                               version/X.Y.Z-original and those for on-premises SharePoint
//   --accept-changed=<version>  with --push, also replace templates Microsoft has changed since they
//                               were copied. Without it they are reported and left alone.
//   --table                     rewrite the version table in ./README.md (run on a branch off main)
//   --coauthor=<name>           the model that runs the tool, for the commit messages
//   --upstream=<url>, --remote=<name>   other repos, for testing
// Exit code: 0 in step, 3 something to publish, 1 something needs a decision or failed.
// Works on commits, never on the checkout, and only ever fast-forwards a branch. The tags are the
// only refs that it moves by force: a tag has no history of its own to keep.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { originalOf, buildTree, exportTemplates, message: versionMessage } = require('./publish-version');

const args = process.argv.slice(2);
const values = (name) => args.filter((a) => a.startsWith(`--${name}=`)).map((a) => a.slice(name.length + 3));
const unknown = args.filter((a) => !/^--(push|table|(accept-changed|upstream|remote|coauthor)=.+)$/.test(a));
if (unknown.length) { console.error(`Unknown argument: ${unknown.join(' ')}`); process.exit(2); }
const push = args.includes('--push');
const accepted = values('accept-changed');
const upstream = values('upstream')[0] || 'https://github.com/SharePoint/spfx';
const remote = values('remote')[0] || 'origin';
const REPO = 'https://github.com/DonKirkham/spfx-cli-templates';
const FIRST = '1.24.1'; // older versions come from the Yeoman generator, not from Microsoft's repo
// The SPFx version that each on-premises SharePoint supports, from Microsoft's documentation (see
// "version/sp2016, version/sp2019 and version/spse" in MAINTAINERS.md). Each gets a tag of its name.
const PRODUCTS = { sp2016: '1.1.0', sp2019: '1.4.1', spse: '1.4.1' };
const COAUTHOR = `Co-Authored-By: ${values('coauthor')[0] || 'Claude'} <noreply@anthropic.com>`;

const git = (a, opts = {}) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'], ...opts });
const line = (a, opts) => git(a, opts).trim();
const lines = (a) => line(a).split('\n').filter(Boolean);
const rev = (ref) => { try { return line(['rev-parse', '-q', '--verify', ref]); } catch (e) { return undefined; } };

// SemVer order, as far as SPFx uses it: 1.25.0-beta.0 < 1.25.0-rc.0 < 1.25.0
function compare(a, b) {
  const split = (v) => { const [core, ...pre] = v.split('-'); return [core.split('.').map(Number), pre.join('-')]; };
  const [ca, pa] = split(a), [cb, pb] = split(b);
  for (let i = 0; i < 3; i++) if (ca[i] !== cb[i]) return ca[i] - cb[i];
  if (!pa || !pb) return (pa ? 0 : 1) - (pb ? 0 : 1);
  return pa.localeCompare(pb, 'en', { numeric: true });
}
const stable = (v) => !v.includes('-');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spfx-sync-'));
process.on('exit', () => {
  fs.rmSync(tmp, { recursive: true, force: true });
  for (const ref of lines(['for-each-ref', '--format=%(refname)', 'refs/upstream-sync'])) git(['update-ref', '-d', ref]);
});

// A new tree: `base` with some paths replaced. entries: { path: { blob } | { tree } }
function treeWith(base, entries) {
  const env = { ...process.env, GIT_INDEX_FILE: path.join(tmp, 'index') };
  fs.rmSync(env.GIT_INDEX_FILE, { force: true });
  if (base) git(['read-tree', base], { env });
  for (const [p, e] of Object.entries(entries)) {
    if (e.tree) {
      git(['rm', '-r', '-q', '--cached', '--ignore-unmatch', p], { env });
      git(['read-tree', `--prefix=${p}/`, e.tree], { env });
    } else git(['update-index', '--add', '--cacheinfo', `100644,${e.blob},${p}`], { env });
  }
  return line(['write-tree'], { env });
}
const blob = (text) => line(['hash-object', '-w', '--no-filters', '--stdin'], { input: text });
const commit = (tree, parents, message) => line(['commit-tree', tree, ...parents.flatMap((p) => ['-p', p])], { input: `${message}\n\n${COAUTHOR}\n` });

function main() {
  let decisions = 0;
  const todo = [];                    // { branch, commit, from }
  const say = (state, what, detail) => console.log(`${state.padEnd(9)} ${what}${detail ? `  ${detail}` : ''}`);

  git(['fetch', '-q', '--prune', remote]);
  git(['fetch', '-q', '--no-tags', '--prune', upstream, '+refs/heads/version/*:refs/upstream-sync/version/*']);
  const ours = (v) => rev(`refs/remotes/${remote}/version/${v}`);
  // Asked of the remote itself: a fetch does not update a tag that has moved.
  const remoteTags = () => new Map(lines(['ls-remote', remote, 'refs/tags/version/*']).map((l) => l.split(/\s+/).reverse()).map(([ref, sha]) => [ref.replace('refs/tags/version/', ''), sha]));
  const tags = remoteTags();
  // A tag can be on a commit that no branch has, which a plain fetch does not bring.
  git(['fetch', '-q', '--no-tags', remote, '+refs/tags/version/*:refs/upstream-sync/tags/*']);

  // What each of Microsoft's branches holds now. Their names move; the version in template.json does not.
  const held = new Map();
  const upstreamRefs = lines(['for-each-ref', '--format=%(refname)', 'refs/upstream-sync/version']);
  if (!upstreamRefs.length) throw new Error(`${upstream} has no version/* branches`);
  for (const ref of upstreamRefs) {
    const branch = ref.replace('refs/upstream-sync/', '');
    const files = lines(['ls-tree', '-r', '--name-only', ref, 'templates/']).filter((f) => /^templates\/[^/]+\/template\.json$/.test(f));
    const versions = [...new Set(files.map((f) => JSON.parse(git(['show', `${ref}:${f}`])).spfxVersion))];
    if (versions.length !== 1 || !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(versions[0] || '')) {
      say('DECIDE', `Microsoft ${branch}`, `its templates do not name one SPFx version: ${versions.join(', ') || 'none found'}`); decisions++; continue;
    }
    const [version] = versions;
    const entry = { branch, sha: rev(ref), templates: rev(`${ref}:templates`), license: rev(`${ref}:LICENSE`) };
    console.log(`Microsoft ${branch} (${entry.sha.slice(0, 7)}) holds ${version}`);
    held.set(version, [...(held.get(version) || []), entry]);
  }
  console.log('');

  const result = new Map(); // version -> commit that its branch has, or will have
  for (const version of [...held.keys()].sort(compare)) {
    const [source, ...others] = held.get(version);
    const branch = `version/${version}`;
    const current = ours(version);
    if (compare(version, FIRST) < 0) {
      say('SKIPPED', branch, `held by Microsoft ${source.branch}, but versions before ${FIRST} are made from the generator here`); continue;
    }
    if (others.some((o) => o.templates !== source.templates)) {
      say('DECIDE', branch, `Microsoft has different templates for it on ${held.get(version).map((e) => e.branch).join(' and ')}`); decisions++;
      if (current) result.set(version, current);
      continue;
    }
    if (!source.license) { say('DECIDE', branch, `no LICENSE file on Microsoft ${source.branch}; its copyright notice must go with the copy`); decisions++; continue; }
    // The copy is Microsoft's templates/ plus the licence, which upstream is in the root.
    const wanted = treeWith(source.templates, { LICENSE: { blob: source.license } });
    const origin = `Copied unchanged from templates/ in SharePoint/spfx, branch ${source.branch}, commit ${source.sha}.`;
    // `original` is the commit with Microsoft's templates as they are; the fixes go on top of it.
    let state = 'same', original = current && originalOf(current);
    if (!current) {
      state = 'NEW';
      // A new branch holds only the templates, its README and .gitattributes, which keeps line endings as they are.
      const main = rev(`refs/remotes/${remote}/main`);
      original = commit(treeWith(undefined, { '.gitattributes': { blob: rev(`${main}:.gitattributes`) }, templates: { tree: wanted } }), [main], `Add templates for SPFx ${version}\n\n${origin}`);
    } else if (rev(`${original}:templates`) !== wanted) {
      const diff = lines(['diff', '--name-status', `${original}:templates`, wanted]);
      const ok = accepted.includes(version);
      say('CHANGED', branch, `${diff.length} files differ from Microsoft ${source.branch}${ok ? ', accepted' : ''}:`);
      for (const d of diff.slice(0, 40)) console.log(`            ${d}`);
      if (diff.length > 40) console.log(`            and ${diff.length - 40} more`);
      console.log(`            git diff ${original.slice(0, 10)}:templates ${wanted.slice(0, 10)}`);
      if (ok) { state = 'accepted'; original = commit(treeWith(current, { templates: { tree: wanted } }), [current], `Update templates for SPFx ${version}\n\n${origin}`); }
      else { decisions++; state = 'left'; }
    }
    const base = state === 'NEW' || state === 'accepted' ? original : current;
    const built = buildTree(version, original, base);
    if (current && built.tree === rev(`${current}^{tree}`)) {
      if (state === 'same') say('same', branch, `original templates match Microsoft ${source.branch}`);
      result.set(version, current); continue;
    }
    if (state === 'NEW') say('NEW', branch, `from Microsoft ${source.branch}${built.ids.length ? `, with fixes ${built.ids.join(', ')}` : ''}`);
    if (state === 'same') say('same', branch, `original templates match Microsoft ${source.branch}; its fixes or README are out of date`);
    const c = line(['commit-tree', built.tree, '-p', base], { input: versionMessage(`Update the templates for SPFx ${version}`, version, original, built, COAUTHOR) });
    todo.push({ branch, commit: c }); result.set(version, c);
  }

  // version/latest and version/next are tags, each on the commit at the tip of a version's branch: a
  // second name for it, not a copy, so the files and the README are the same. latest is the newest
  // stable version here, whether or not Microsoft still has a branch for it. next is the newest version
  // of all: a prerelease while one is newer than latest, and the same version as latest otherwise.
  // A tag moves when a newer version arrives or when its branch gets a commit.
  const here = lines(['for-each-ref', '--format=%(refname)', `refs/remotes/${remote}/version`]).map((r) => r.split('/version/')[1]).filter((v) => /^\d+\.\d+\.\d+(-[\w.]+)?$/.test(v));
  const versions = [...new Set([...here, ...result.keys()])].sort(compare);
  for (const [name, version] of [['latest', versions.filter(stable).pop()], ['next', versions[versions.length - 1]]]) {
    if (!version) continue;
    const target = result.get(version) || ours(version);
    const current = tags.get(name);
    // Until December 2026 version/latest was a branch with a copy. A branch and a tag of one name are ambiguous.
    if (ours(name)) {
      say('MOVE', `version/${name}`, 'from a branch to a tag');
      todo.push({ branch: `version/${name}`, remove: true });
    }
    if (current === target) say('same', `tag version/${name}`, `is ${version}`);
    else {
      say(current ? 'MOVE' : 'NEW', `tag version/${name}`, `to ${version}`);
      todo.push({ branch: `version/${name}`, tag: true, commit: target });
    }
  }

  // version/X.Y: a tag on the tip of the newest stable version of each minor, the name that Microsoft
  // gives its branch for a minor. A minor that has only prereleases has none, as in Microsoft's repo.
  const minors = new Map();
  for (const version of versions.filter(stable)) minors.set(version.split('.').slice(0, 2).join('.'), version);
  let minorsInPlace = 0;
  for (const [minor, version] of minors) {
    const target = result.get(version) || ours(version), current = tags.get(minor);
    if (current === target) { minorsInPlace++; continue; }
    say(current ? 'MOVE' : 'NEW', `tag version/${minor}`, `to ${version}`);
    todo.push({ branch: `version/${minor}`, tag: true, commit: target });
  }
  if (minorsInPlace) say('same', 'tags version/X.Y', `${minorsInPlace} are on the newest stable version of their minor`);

  // version/sp2016 and the like: a tag on the tip of the version that the product supports.
  for (const [name, version] of Object.entries(PRODUCTS)) {
    const target = result.get(version) || ours(version), current = tags.get(name);
    if (!target) { say('DECIDE', `tag version/${name}`, `there is no version/${version} for it`); decisions++; continue; }
    if (current === target) { say('same', `tag version/${name}`, `is ${version}`); continue; }
    say(current ? 'MOVE' : 'NEW', `tag version/${name}`, `to ${version}`);
    todo.push({ branch: `version/${name}`, tag: true, commit: target });
  }

  // version/X.Y.Z-original: a tag on the original templates of each version, as the generator made them
  // or Microsoft published them.
  // - A version without fixes: the tip of its branch.
  // - A version with fixes: a commit of its own on top of the commit before the fixes, which a fix
  //   commit names. It has the same files but for the README, which is the one for the original
  //   templates. The README on the branch at that point is whatever the branch had then.
  // It moves when the original templates are replaced, and when that README is out of date. The commit
  // names the tools that wrote its README, so that a check need not write every README again.
  const WRITER = 'Readme-Tools';
  const writer = blob(['branch-readme.js', 'fixes.js'].map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n'));
  let inPlace = 0;
  for (const version of versions) {
    const tip = result.get(version) || ours(version);
    const original = originalOf(tip);
    const name = `${version}-original`, current = tags.get(name);
    let target = tip, detail = 'to the tip: the version has no fixes';
    if (rev(`${original}:templates`) !== rev(`${tip}:templates`)) {
      if (current && line(['log', '-1', '--format=%P', current]) === original && git(['log', '-1', '--format=%B', current]).includes(`${WRITER}: ${writer}`)) { inPlace++; continue; }
      const readme = execFileSync(process.execPath, [path.join(__dirname, 'branch-readme.js'), '--unfixed', version, exportTemplates(original)], { encoding: 'utf8' });
      const wanted = treeWith(original, { 'README.md': { blob: blob(readme) } });
      target = commit(wanted, [original], `Add the README of the original templates of SPFx ${version}\n\nThe files of ${original.slice(0, 10)}, the commit before the fixes, with the README for them.\nThe tag version/${name} is on this commit. No branch has it.\n\n${WRITER}: ${writer}`);
      detail = `to the templates of ${original.slice(0, 7)}, before the fixes, with their README`;
    }
    if (current === target) { inPlace++; continue; }
    say(current ? 'MOVE' : 'NEW', `tag version/${name}`, detail);
    todo.push({ branch: `version/${name}`, tag: true, commit: target });
  }
  if (inPlace) say('same', 'tags version/X.Y.Z-original', `${inPlace} are on the original templates`);

  const names = [...new Set(todo.map((t) => t.branch))];
  if (todo.length && push) {
    const refspec = (t) => (t.remove ? `:refs/heads/${t.branch}` : t.tag ? `+${t.commit}:refs/tags/${t.branch}` : `${t.commit}:refs/heads/${t.branch}`);
    git(['push', '-q', '--atomic', remote, ...todo.map(refspec)]);
    git(['fetch', '-q', '--prune', remote]);
    const pushed = remoteTags();
    for (const t of todo) {
      const now = t.tag ? pushed.get(t.branch.replace('version/', '')) : rev(`refs/remotes/${remote}/${t.branch}`);
      if (now !== t.commit) throw new Error(`${t.branch} on ${remote} is not what was pushed`);
    }
    console.log(`\nPublished: ${names.join(', ')}`);
  } else if (todo.length) console.log(`\nTo publish with --push: ${names.join(', ')}`);
  if (decisions) console.log(`\n${decisions} need a decision; left alone.`);
  if (!todo.length && !decisions) console.log('\nIn step with Microsoft.');
  return decisions ? 1 : todo.length && !push ? 3 : 0;
}

// The table in the main README, between its two marker comments.
function table() {
  git(['fetch', '-q', '--prune', remote]);
  const all = lines(['for-each-ref', '--format=%(refname)', `refs/remotes/${remote}/version`]).map((r) => r.split('/version/')[1]);
  const versions = all.filter((v) => /^\d/.test(v)).sort(compare).reverse();
  const link = (v, text) => `[${text || v}](${REPO}/tree/version/${v})`;
  const minors = new Map();
  for (const v of versions) { const m = v.split('.').slice(0, 2).join('.'); minors.set(m, [...(minors.get(m) || []), v]); }
  const rows = [...minors].map(([m, l]) => `| ${m} | ${l.map((v) => link(v)).join(', ')} |`);
  if (line(['ls-remote', remote, 'refs/tags/version/next'])) rows.unshift(`| Next | ${link('next', `${versions[0]}, the newest version, prereleases included`)} |`);
  if (line(['ls-remote', remote, 'refs/tags/version/latest'])) rows.unshift(`| Latest | ${link('latest', `${versions.find(stable)}, the newest stable version`)} |`);
  const text = fs.readFileSync('README.md', 'utf8');
  const next = text.replace(/(<!-- versions:start[^\n]*\n)[\s\S]*?(<!-- versions:end -->)/, (m, a, b) => `${a}| SPFx | Instructions and templates |\n|---|---|\n${rows.join('\n')}\n${b}`);
  if (!next.includes('<!-- versions:start')) throw new Error('README.md has no versions:start marker');
  fs.writeFileSync('README.md', next);
  console.log(next === text ? 'README.md table is up to date' : 'README.md table rewritten');
  return 0;
}

try { process.exitCode = args.includes('--table') ? table() : main(); } catch (e) { console.error(e.stderr ? `${e.message}\n${e.stderr}` : e.message); process.exitCode = 1; }
