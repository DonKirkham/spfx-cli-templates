// Keeps this repo in step with Microsoft's templates in SharePoint/spfx (SPFx 1.24.1 and later).
// Compares every version/* branch there with what holds the same SPFx version here: a branch for a
// stable version, and a tag on the branch version/next for a prerelease. Keeps the tag version/latest
// on the newest stable version, and version/next on the newest version of all. A version here holds
// Microsoft's templates
// with the fixes from fixes.js applied (see publish-version.js), so what is compared with Microsoft
// is the original templates of the version, not the fixed ones.
// Usage: node .claude/tools/sync-microsoft.js [--push] [--accept-changed=<version>]... [--table]
//   (none)                      report only; changes nothing but fetched refs
//   --push                      publish new versions, fixes and READMEs that are out of date, and move
//                               the tags version/latest, version/X.Y, version/X.Y.Z-original
//                               and those for on-premises SharePoint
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
const { originalOf, buildTree, exportTemplates, message: versionMessage, TRAILER } = require('./publish-version');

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
// A tag version/X.Y.Z-original has the form of a prerelease, and is not one.
const isVersion = (v) => /^\d+\.\d+\.\d+(-[\w.]+)?$/.test(v) && !v.endsWith('-original');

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
  // What to push: 'heads/version/<name>' or 'tags/version/<name>' -> commit, or null to delete the ref.
  const todo = new Map();
  const want = (kind, name, c) => todo.set(`${kind}/version/${name}`, c || null);
  const isAncestor = (a, b) => { try { git(['merge-base', '--is-ancestor', a, b]); return true; } catch (e) { return false; } };
  const say = (state, what, detail) => console.log(`${state.padEnd(9)} ${what}${detail ? `  ${detail}` : ''}`);

  git(['fetch', '-q', '--prune', remote]);
  git(['fetch', '-q', '--no-tags', '--prune', upstream, '+refs/heads/version/*:refs/upstream-sync/version/*']);
  const branchOf = (v) => rev(`refs/remotes/${remote}/version/${v}`);
  // Asked of the remote itself: a fetch does not update a tag that has moved.
  const remoteTags = () => new Map(lines(['ls-remote', remote, 'refs/tags/version/*']).map((l) => l.split(/\s+/).reverse()).map(([ref, sha]) => [ref.replace('refs/tags/version/', ''), sha]));
  const tags = remoteTags();
  // A tag can be on a commit that no branch has, which a plain fetch does not bring.
  git(['fetch', '-q', '--no-tags', remote, '+refs/tags/version/*:refs/upstream-sync/tags/*']);

  // A stable version is a branch, version/X.Y.Z. A prerelease is a tag, version/X.Y.Z-tag.N, on a commit
  // of the branch version/next: each new prerelease goes on the tip of that branch and is tagged there.
  // Only the newest version of all can still change on version/next; an older prerelease stays as tagged.
  const ours = (v) => (stable(v) ? branchOf(v) : tags.get(v));
  const branches = lines(['for-each-ref', '--format=%(refname)', `refs/remotes/${remote}/version`]).map((r) => r.split('/version/')[1]);
  // Until December 2026 a prerelease had a branch of its own, and version/next was a tag on its tip.
  for (const v of branches.filter((b) => isVersion(b) && !stable(b)).sort(compare)) {
    say('MOVE', `version/${v}`, 'from a branch to a tag');
    want('heads', v, null);
    if (!tags.get(v)) { tags.set(v, branchOf(v)); want('tags', v, branchOf(v)); }
  }
  if (tags.get('next')) { say('MOVE', 'version/next', 'from a tag to a branch'); want('tags', 'next', null); tags.delete('next'); }
  const nextTip = branchOf('next');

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

  const known = () => [...branches.filter((b) => isVersion(b) && stable(b)), ...[...tags.keys()].filter((t) => isVersion(t) && !stable(t))];
  const newestOfAll = [...new Set([...known(), ...[...held.keys()].filter((v) => compare(v, FIRST) >= 0)])].sort(compare).pop();

  const result = new Map(); // version -> commit that its branch or tag has, or will have
  for (const version of [...held.keys()].sort(compare)) {
    const [source, ...others] = held.get(version);
    const pre = !stable(version);
    const branch = `${pre ? 'tag ' : ''}version/${version}`;
    const current = ours(version);
    if (compare(version, FIRST) < 0) {
      say('SKIPPED', branch, `held by Microsoft ${source.branch}, but versions before ${FIRST} are made from the generator here`); continue;
    }
    if (pre && version !== newestOfAll) {
      if (current) { say('same', branch, `stays as tagged: version/next has moved on to ${newestOfAll}`); result.set(version, current); }
      else { say('DECIDE', branch, `Microsoft ${source.branch} holds it, but it is older than ${newestOfAll}, and version/next only takes a newer version`); decisions++; }
      continue;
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
      // A new prerelease replaces all files on the tip of version/next with the same three.
      const main = rev(`refs/remotes/${remote}/main`);
      original = commit(treeWith(undefined, { '.gitattributes': { blob: rev(`${main}:.gitattributes`) }, templates: { tree: wanted } }), [pre ? nextTip || main : main], `Add templates for SPFx ${version}\n\n${origin}`);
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
    // On version/next every prerelease names its original templates, fixes or not: the branch has the
    // history of the prereleases before it, and the newest such line is the one that counts.
    const named = pre ? { ...built, trailer: `${TRAILER}: ${original}\n` } : built;
    const c = line(['commit-tree', built.tree, '-p', base], { input: versionMessage(`Update the templates for SPFx ${version}`, version, original, named, COAUTHOR) });
    if (pre) { want('tags', version, c); tags.set(version, c); } else want('heads', version, c);
    result.set(version, c);
  }

  const versions = [...new Set([...known(), ...result.keys()])].sort(compare);
  const tipOf = (v) => result.get(v) || ours(v);

  // version/latest: a tag on the commit at the tip of the newest stable version's branch, whether or not
  // Microsoft still has a branch for it. A second name for it, not a copy, so the files and the README
  // are the same. It moves when a newer version arrives or when the branch gets a commit.
  const latest = versions.filter(stable).pop();
  if (latest) {
    // Until December 2026 version/latest was a branch with a copy. A branch and a tag of one name are ambiguous.
    if (branchOf('latest')) { say('MOVE', 'version/latest', 'from a branch to a tag'); want('heads', 'latest', null); }
    if (tags.get('latest') === tipOf(latest)) say('same', 'tag version/latest', `is ${latest}`);
    else { say(tags.get('latest') ? 'MOVE' : 'NEW', 'tag version/latest', `to ${latest}`); want('tags', 'latest', tipOf(latest)); }
  }

  // version/next: a branch that holds the newest version of all. While that is a prerelease, its tip is
  // the commit that the prerelease's tag is on. Once a stable version is newer, a commit on the tip
  // gives the branch the files of that version, so that --spfx-version next is never behind latest.
  const newest = versions[versions.length - 1];
  if (newest && !stable(newest)) {
    const target = tipOf(newest);
    if (nextTip === target) say('same', 'version/next', `holds ${newest}`);
    else if (!nextTip || isAncestor(nextTip, target)) { say(nextTip ? 'MOVE' : 'NEW', 'version/next', `to ${newest}`); want('heads', 'next', target); }
    else { say('DECIDE', 'version/next', `its tip ${nextTip.slice(0, 7)} is not in the history of the tag version/${newest}`); decisions++; }
  } else if (newest) {
    const tree = rev(`${tipOf(newest)}^{tree}`);
    if (nextTip && rev(`${nextTip}^{tree}`) === tree) say('same', 'version/next', `holds ${newest}: no prerelease is newer`);
    else {
      say(nextTip ? 'MOVE' : 'NEW', 'version/next', `to ${newest}: no prerelease is newer`);
      want('heads', 'next', commit(tree, nextTip ? [nextTip, tipOf(newest)] : [tipOf(newest)], `Point version/next at SPFx ${newest}`));
    }
  }

  // version/X.Y: a tag on the tip of the newest stable version of each minor, the name that Microsoft
  // gives its branch for a minor. A minor that has only prereleases has none, as in Microsoft's repo.
  const minors = new Map();
  for (const version of versions.filter(stable)) minors.set(version.split('.').slice(0, 2).join('.'), version);
  let minorsInPlace = 0;
  for (const [minor, version] of minors) {
    const target = tipOf(version), current = tags.get(minor);
    if (current === target) { minorsInPlace++; continue; }
    say(current ? 'MOVE' : 'NEW', `tag version/${minor}`, `to ${version}`);
    want('tags', minor, target);
  }
  if (minorsInPlace) say('same', 'tags version/X.Y', `${minorsInPlace} are on the newest stable version of their minor`);

  // version/sp2016 and the like: a tag on the tip of the version that the product supports.
  for (const [name, version] of Object.entries(PRODUCTS)) {
    const target = tipOf(version), current = tags.get(name);
    if (!target) { say('DECIDE', `tag version/${name}`, `there is no version/${version} for it`); decisions++; continue; }
    if (current === target) { say('same', `tag version/${name}`, `is ${version}`); continue; }
    say(current ? 'MOVE' : 'NEW', `tag version/${name}`, `to ${version}`);
    want('tags', name, target);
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
    const tip = tipOf(version);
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
    want('tags', name, target);
  }
  if (inPlace) say('same', 'tags version/X.Y.Z-original', `${inPlace} are on the original templates`);

  const names = [...new Set([...todo.keys()].map((ref) => ref.replace(/^(heads|tags)\//, '')))];
  if (todo.size && push) {
    const refspec = ([ref, c]) => (!c ? `:refs/${ref}` : ref.startsWith('tags/') ? `+${c}:refs/${ref}` : `${c}:refs/${ref}`);
    git(['push', '-q', '--atomic', remote, ...[...todo].map(refspec)]);
    git(['fetch', '-q', '--prune', remote]);
    const pushed = remoteTags();
    for (const [ref, c] of todo) {
      const now = ref.startsWith('tags/') ? pushed.get(ref.replace('tags/version/', '')) : rev(`refs/remotes/${remote}/${ref.replace('heads/', '')}`);
      if ((now || null) !== c) throw new Error(`${ref} on ${remote} is not what was pushed`);
    }
    console.log(`\nPublished: ${names.join(', ')}`);
  } else if (todo.size) console.log(`\nTo publish with --push: ${names.join(', ')}`);
  if (decisions) console.log(`\n${decisions} need a decision; left alone.`);
  if (!todo.size && !decisions) console.log('\nIn step with Microsoft.');
  return decisions ? 1 : todo.size && !push ? 3 : 0;
}

// The table in the main README, between its two marker comments.
function table() {
  git(['fetch', '-q', '--prune', remote]);
  // Stable versions are branches and prereleases are tags.
  const onRemote = (list, prefix) => list.map((r) => r.split(prefix)[1]).filter(isVersion);
  const branches = onRemote(lines(['for-each-ref', '--format=%(refname)', `refs/remotes/${remote}/version`]), '/version/').filter(stable);
  const prereleases = onRemote(lines(['ls-remote', remote, 'refs/tags/version/*']).map((l) => l.split(/\s+/)[1]), 'refs/tags/version/').filter((v) => !stable(v));
  const versions = [...branches, ...prereleases].sort(compare).reverse();
  const link = (v, text) => `[${text || v}](${REPO}/tree/version/${v})`;
  const minors = new Map();
  for (const v of versions) { const m = v.split('.').slice(0, 2).join('.'); minors.set(m, [...(minors.get(m) || []), v]); }
  const rows = [...minors].map(([m, l]) => `| ${m} | ${l.map((v) => link(v)).join(', ')} |`);
  if (rev(`refs/remotes/${remote}/version/next`)) rows.unshift(`| Next | ${link('next', `${versions[0]}, the newest version, prereleases included`)} |`);
  if (line(['ls-remote', remote, 'refs/tags/version/latest'])) rows.unshift(`| Latest | ${link('latest', `${versions.find(stable)}, the newest stable version`)} |`);
  const text = fs.readFileSync('README.md', 'utf8');
  const next = text.replace(/(<!-- versions:start[^\n]*\n)[\s\S]*?(<!-- versions:end -->)/, (m, a, b) => `${a}| SPFx | Instructions and templates |\n|---|---|\n${rows.join('\n')}\n${b}`);
  if (!next.includes('<!-- versions:start')) throw new Error('README.md has no versions:start marker');
  fs.writeFileSync('README.md', next);
  console.log(next === text ? 'README.md table is up to date' : 'README.md table rewritten');
  return 0;
}

try { process.exitCode = args.includes('--table') ? table() : main(); } catch (e) { console.error(e.stderr ? `${e.message}\n${e.stderr}` : e.message); process.exitCode = 1; }
