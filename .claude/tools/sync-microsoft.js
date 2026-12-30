// Keeps this repo in step with Microsoft's templates in SharePoint/spfx (SPFx 1.24.1 and later).
// Compares every version/* branch there with what holds the same SPFx version here: a branch for a
// stable version, and a tag on the branch version/next for a prerelease. Adds a version that is not
// here yet, with its first README. Keeps the tag version/latest on the newest stable version, and
// version/next on the newest version of all.
// A version that is here belongs to its branch: its templates and its README are changed there, by
// pull request, and this tool never writes them again. What it compares with Microsoft is the tag
// version/X.Y.Z-original, which stays on the templates as Microsoft published them.
// Usage: node .claude/tools/sync-microsoft.js [--push] [--accept-changed=<version>]... [--table]
//   (none)                      report only; changes nothing but fetched refs
//   --push                      publish new versions, and move the tags version/latest, version/X.Y,
//                               those for on-premises SharePoint and that of the newest prerelease
//   --accept-changed=<version>  with --push, also take what Microsoft has changed in the templates of a
//                               version since they were copied. The changes made here are kept: the two
//                               are merged, and a conflict is reported and left alone.
//   --table                     rewrite the version table in ./README.md (run on a branch off main)
//   --coauthor=<name>           the model that runs the tool, for the commit messages
//   --upstream=<url>, --remote=<name>   other repos, for testing
// Exit code: 0 in step, 3 something to publish, 1 something needs a decision or failed.
// Works on commits, never on the checkout, and only ever adds commits to a branch. The tags are the
// only refs that it moves by force: a tag has no history of its own to keep.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
const values = (name) => args.filter((a) => a.startsWith(`--${name}=`)).map((a) => a.slice(name.length + 3));
const unknown = args.filter((a) => !/^--(push|table|(accept-changed|upstream|remote|coauthor)=.+)$/.test(a));
if (unknown.length) { console.error(`Unknown argument: ${unknown.join(' ')}`); process.exit(2); }
const push = args.includes('--push');
const accepted = values('accept-changed');
const upstream = values('upstream')[0] || 'https://github.com/SharePoint/spfx';
const remote = values('remote')[0] || 'origin';
const REPO = 'https://github.com/DonKirkham/spfx-cli-templates';
const FIRST = '1.24.1'; // Microsoft's repo has no templates for an older version: those come from the Yeoman generator
// Versions whose copy of Microsoft's templates is kept apart, under another prefix than version/: the
// branch spfx/X.Y.Z and the tag spfx/X.Y.Z-original. The tool compares, adds and updates them there,
// and leaves version/X.Y.Z alone: that branch holds the templates made from the Yeoman generator, which
// are the published ones for these versions. No tag such as version/latest is ever put on a copy kept
// apart. Temporary: when SPFx 1.25.0 is released, empty this list, set FIRST to '1.25.0' and delete
// the spfx/ branches and tags. See "Microsoft's 1.24.1 and 1.24.2, kept apart" in MAINTAINERS.md.
const APART = { '1.24.1': 'spfx', '1.24.2': 'spfx' };
const PREFIXES = ['version', ...new Set(Object.values(APART))];
// A tag's name in the lists below: bare under version/, with its prefix under another.
const tagKey = (prefix, name) => (prefix === 'version' ? name : `${prefix}/${name}`);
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

// The templates of a tree, in a folder.
let exported = 0;
function exportTree(tree) {
  const dir = path.join(tmp, `export-${++exported}`);
  fs.mkdirSync(dir);
  execFileSync('tar', ['x', '-C', dir], { input: execFileSync('git', ['archive', tree], { maxBuffer: 1 << 28 }) });
  return dir;
}

function main() {
  let decisions = 0;
  // What to push: 'heads/version/<name>' or 'tags/version/<name>' -> commit.
  const todo = new Map();
  const want = (kind, name, c, prefix = 'version') => todo.set(`${kind}/${prefix}/${name}`, c);
  const isAncestor = (a, b) => { try { git(['merge-base', '--is-ancestor', a, b]); return true; } catch (e) { return false; } };
  const say = (state, what, detail) => console.log(`${state.padEnd(9)} ${what}${detail ? `  ${detail}` : ''}`);
  const decide = (what, detail) => { say('DECIDE', what, detail); decisions++; };

  git(['fetch', '-q', '--prune', remote]);
  git(['fetch', '-q', '--no-tags', '--prune', upstream, '+refs/heads/version/*:refs/upstream-sync/version/*']);
  const branchOf = (v) => rev(`refs/remotes/${remote}/version/${v}`);
  // Asked of the remote itself: a fetch does not update a tag that has moved.
  const remoteTags = () => new Map(lines(['ls-remote', remote, ...PREFIXES.map((x) => `refs/tags/${x}/*`)]).map((l) => l.split(/\s+/).reverse()).map(([ref, sha]) => [ref.replace(/^refs\/tags\/(version\/)?/, ''), sha]));
  const tags = remoteTags();
  // A tag can be on a commit that no branch has, which a plain fetch does not bring.
  git(['fetch', '-q', '--no-tags', remote, ...PREFIXES.map((x) => `+refs/tags/${x}/*:refs/upstream-sync/tags/${x}/*`)]);

  // A stable version is a branch, version/X.Y.Z. A prerelease is a tag, version/X.Y.Z-tag.N, on a commit
  // of the branch version/next: each new prerelease goes on the tip of that branch and is tagged there.
  // Only the newest version of all can still change on version/next; an older prerelease stays as tagged.
  const ours = (v) => (stable(v) ? branchOf(v) : tags.get(v));
  const branches = lines(['for-each-ref', '--format=%(refname)', `refs/remotes/${remote}/version`]).map((r) => r.split('/version/')[1]);
  // The only branches are version/X.Y.Z and version/next. Any other name is that of a tag, and a branch
  // and a tag of one name are ambiguous.
  for (const b of branches.filter((b) => b !== 'next' && !(isVersion(b) && stable(b)))) decide(`version/${b}`, 'is a branch, but that name is for a tag');
  if (tags.get('next')) decide('tag version/next', 'is a tag, but version/next is a branch');
  const nextTip = branchOf('next');

  // The SPFx version that the templates of a commit are for.
  const versionsAt = (ref) => [...new Set(lines(['ls-tree', '-r', '--name-only', ref, 'templates/']).filter((f) => /^templates\/[^/]+\/template\.json$/.test(f))
    .map((f) => JSON.parse(git(['show', `${ref}:${f}`])).spfxVersion))];

  // What each of Microsoft's branches holds now. Their names move; the version in template.json does not.
  const held = new Map();
  const upstreamRefs = lines(['for-each-ref', '--format=%(refname)', 'refs/upstream-sync/version']);
  if (!upstreamRefs.length) throw new Error(`${upstream} has no version/* branches`);
  for (const ref of upstreamRefs) {
    const branch = ref.replace('refs/upstream-sync/', '');
    const versions = versionsAt(ref);
    if (versions.length !== 1 || !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(versions[0] || '')) {
      decide(`Microsoft ${branch}`, `its templates do not name one SPFx version: ${versions.join(', ') || 'none found'}`); continue;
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
  const made = new Set();   // versions whose -original tag this run makes or moves
  for (const version of [...held.keys()].sort(compare)) {
    const [source, ...others] = held.get(version);
    const pre = !stable(version);
    // Where this repo keeps the copy of the version: under version/, or apart.
    const prefix = APART[version] || 'version';
    const apart = prefix !== 'version';
    const branch = `${pre ? 'tag ' : ''}${prefix}/${version}`;
    const current = apart ? rev(`refs/remotes/${remote}/${prefix}/${version}`) : ours(version);
    if (compare(version, FIRST) < 0) {
      say('SKIPPED', branch, `held by Microsoft ${source.branch}, but versions before ${FIRST} were made from the generator here`); continue;
    }
    if (pre && version !== newestOfAll) {
      if (current) { say('same', branch, `stays as tagged: version/next has moved on to ${newestOfAll}`); result.set(version, current); }
      else decide(branch, `Microsoft ${source.branch} holds it, but it is older than ${newestOfAll}, and version/next only takes a newer version`);
      continue;
    }
    if (current && !apart) result.set(version, current);
    if (others.some((o) => o.templates !== source.templates)) { decide(branch, `Microsoft has different templates for it on ${held.get(version).map((e) => e.branch).join(' and ')}`); continue; }
    if (!source.license) { decide(branch, `no LICENSE file on Microsoft ${source.branch}; its copyright notice must go with the copy`); continue; }
    // The copy is Microsoft's templates/ plus the licence, which upstream is in the root.
    const wanted = treeWith(source.templates, { LICENSE: { blob: source.license } });
    const origin = `Copied unchanged from templates/ in SharePoint/spfx, branch ${source.branch}, commit ${source.sha}.`;
    const originalName = `${version}-original`;
    const originalKey = tagKey(prefix, originalName);

    if (!current) {
      // A new version holds only the templates, its README and .gitattributes, which keeps line endings
      // as they are. A new prerelease replaces all files on the tip of version/next with the same three.
      const main = rev(`refs/remotes/${remote}/main`);
      const templatesOnly = treeWith(undefined, { templates: { tree: wanted } });
      const readme = execFileSync(process.execPath, [path.join(__dirname, 'branch-readme.js'), `--upstream-branch=${source.branch}`, `--upstream-commit=${source.sha}`,
        version, path.join(exportTree(templatesOnly), 'templates')], { encoding: 'utf8' });
      const text = apart ? readme.replace(/\n\n/, `\n\n**This branch is a copy kept apart, for testing this repo's sync with Microsoft.** \`--spfx-version ${version}\` does not give these templates: it gives those of the branch \`version/${version}\`. To use these, clone this branch and use \`--local-source\`.\n\n`) : readme;
      const tree = treeWith(templatesOnly, { '.gitattributes': { blob: rev(`${main}:.gitattributes`) }, 'README.md': { blob: blob(text) } });
      const c = commit(tree, [pre ? nextTip || main : main], `Add templates for SPFx ${version}\n\n${origin}`);
      say('NEW', branch, `from Microsoft ${source.branch}; the tag ${prefix}/${originalName} goes on the same commit`);
      want(pre ? 'tags' : 'heads', version, c, prefix); want('tags', originalName, c, prefix);
      if (pre) tags.set(version, c);
      tags.set(originalKey, c);
      if (!apart) { made.add(version); result.set(version, c); }
      continue;
    }

    // The templates as Microsoft published them are at the tag version/X.Y.Z-original. The branch may
    // have changes on top, which are its own.
    const original = tags.get(originalKey);
    if (!original) {
      // Under version/ this is reported with the other -original tags, below.
      if (apart) decide(branch, `there is no tag ${prefix}/${originalName}, so it is not known which templates Microsoft published for it`);
      continue;
    }
    if (rev(`${original}:templates`) === wanted) { say('same', branch, `original templates match Microsoft ${source.branch}`); continue; }

    const diff = lines(['diff', '--name-status', `${original}:templates`, wanted]);
    const ok = accepted.includes(version);
    say('CHANGED', branch, `${diff.length} files differ from Microsoft ${source.branch}${ok ? ', accepted' : ''}:`);
    for (const d of diff.slice(0, 40)) console.log(`            ${d}`);
    if (diff.length > 40) console.log(`            and ${diff.length - 40} more`);
    console.log(`            git diff ${original.slice(0, 10)}:templates ${wanted.slice(0, 10)}`);
    if (!ok) { decisions++; continue; }
    // Microsoft's new templates go on a commit of their own, on top of the old originals, and the tag
    // -original moves to it. What the branch changed since the old originals is merged with it.
    const tip = pre ? nextTip : current;
    if (pre && tip !== current && !isAncestor(current, tip)) { decide(branch, `the tip of version/next, ${tip.slice(0, 7)}, is not in the history after the tag`); continue; }
    const newOriginal = commit(treeWith(original, { templates: { tree: wanted } }), [original], `Update templates for SPFx ${version}\n\n${origin}`);
    let c = newOriginal;
    if (tip !== original) {
      let merged;
      try { merged = line(['merge-tree', '--write-tree', '--name-only', `--merge-base=${original}`, tip, newOriginal]); } catch (e) {
        const conflicts = String(e.stdout || '').split('\n\n')[0].split('\n').slice(1).filter(Boolean);
        if (e.status !== 1 || !conflicts.length) throw e;
        decide(branch, `Microsoft's changes conflict with the changes made here, in: ${conflicts.join(', ')}. Make the change on the branch by pull request.`); continue;
      }
      c = commit(merged, [tip, newOriginal], `Take Microsoft's changes to the templates of SPFx ${version}\n\n${origin}\nThe changes that this branch made to the earlier templates are kept.`);
    }
    want(pre ? 'tags' : 'heads', version, c, prefix); want('tags', originalName, newOriginal, prefix);
    if (pre) tags.set(version, c);
    tags.set(originalKey, newOriginal);
    if (!apart) { made.add(version); result.set(version, c); }
  }

  // The tag of the newest prerelease follows the tip of version/next: a pull request that changes the
  // prerelease is merged into that branch, and the tag then has to name the new commit.
  if (newestOfAll && !stable(newestOfAll) && nextTip && !todo.has(`tags/version/${newestOfAll}`)) {
    const at = tags.get(newestOfAll);
    if (at && at !== nextTip && isAncestor(at, nextTip)) {
      const here = versionsAt(nextTip);
      if (here.length === 1 && here[0] === newestOfAll) { say('MOVE', `tag version/${newestOfAll}`, `to the tip of version/next, ${nextTip.slice(0, 7)}`); want('tags', newestOfAll, nextTip); tags.set(newestOfAll, nextTip); result.set(newestOfAll, nextTip); }
      else decide(`tag version/${newestOfAll}`, `version/next has commits after it, but its templates are for ${here.join(', ') || 'no version'}`);
    }
  }

  const versions = [...new Set([...known(), ...result.keys()])].sort(compare);
  const tipOf = (v) => result.get(v) || ours(v);

  // version/latest: a tag on the commit at the tip of the newest stable version's branch, whether or not
  // Microsoft still has a branch for it. A second name for it, not a copy, so the files and the README
  // are the same. It moves when a newer version arrives or when the branch gets a commit.
  const latest = versions.filter(stable).pop();
  if (latest) {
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
    else decide('version/next', `its tip ${nextTip.slice(0, 7)} is not in the history of the tag version/${newest}`);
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
    if (!target) { decide(`tag version/${name}`, `there is no version/${version} for it`); continue; }
    if (current === target) { say('same', `tag version/${name}`, `is ${version}`); continue; }
    say(current ? 'MOVE' : 'NEW', `tag version/${name}`, `to ${version}`);
    want('tags', name, target);
  }

  // version/X.Y.Z-original: a tag on the templates of each version as the generator made them or
  // Microsoft published them. It is made with the version and stays where it is, whatever the branch
  // gets later. It only moves when Microsoft's changed templates are accepted, above.
  let inPlace = 0;
  for (const version of versions.filter((v) => !made.has(v))) {
    if (tags.get(`${version}-original`)) inPlace++;
    else decide(`tag version/${version}-original`, 'does not exist, so it is not known which templates are the original ones');
  }
  if (inPlace) say('same', 'tags version/X.Y.Z-original', `${inPlace} exist; they are not moved`);

  const names = [...new Set([...todo.keys()].map((ref) => ref.replace(/^(heads|tags)\//, '')))];
  if (todo.size && push) {
    const refspec = ([ref, c]) => (ref.startsWith('tags/') ? `+${c}:refs/${ref}` : `${c}:refs/${ref}`);
    git(['push', '-q', '--atomic', remote, ...[...todo].map(refspec)]);
    git(['fetch', '-q', '--prune', remote]);
    const pushed = remoteTags();
    for (const [ref, c] of todo) {
      const now = ref.startsWith('tags/') ? pushed.get(ref.replace(/^tags\/(version\/)?/, '')) : rev(`refs/remotes/${remote}/${ref.replace('heads/', '')}`);
      if (now !== c) throw new Error(`${ref} on ${remote} is not what was pushed`);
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
