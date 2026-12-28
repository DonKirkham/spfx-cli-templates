// Keeps this repo in step with Microsoft's templates in SharePoint/spfx (SPFx 1.24.1 and later).
// Compares every version/* branch there with the branch here that holds the same SPFx version, and
// keeps version/latest here on the newest stable version. The version/*-fix branches are not
// compared with anything: publish-fix.js makes them. This tool only points the README of a branch
// to its -fix branch, and keeps version/latest-fix on the -fix branch of the newest stable version.
// Usage: node .claude/tools/sync-microsoft.js [--push] [--accept-changed=<version>]... [--table]
//   (none)                      report only; changes nothing but fetched refs
//   --push                      publish new versions, READMEs that are out of date, and version/latest
//   --accept-changed=<version>  with --push, also replace templates Microsoft has changed since they
//                               were copied. Without it they are reported and left alone.
//   --table                     rewrite the version table in ./README.md (run on a branch off main)
//   --coauthor=<name>           the model that runs the tool, for the commit messages
//   --upstream=<url>, --remote=<name>   other repos, for testing
// Exit code: 0 in step, 3 something to publish, 1 something needs a decision or failed.
// Works on commits, never on the checkout, and only ever fast-forwards a branch.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { fixesFor } = require('./fixes');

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
const README_TOOL = path.join(__dirname, 'branch-readme.js');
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

// flag: '--fix' for the README of a -fix branch, '--has-fix' for one that points to its -fix branch.
// Both are written from the original templates.
function readme(version, templatesTree, latest, flag) {
  const dir = path.join(tmp, templatesTree);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir);
    execFileSync('tar', ['x', '-C', dir], { input: execFileSync('git', ['archive', templatesTree], { maxBuffer: 1 << 28 }) });
  }
  return execFileSync(process.execPath, [README_TOOL, ...(latest ? ['--latest'] : []), ...(flag ? [flag] : []), version, dir], { encoding: 'utf8' });
}

// Whether fixes.js changes anything in the templates of this version. Call it after readme(), which
// has put them in the temporary folder.
function hasFixes(version, templatesTree) {
  const dir = path.join(tmp, templatesTree);
  return fs.readdirSync(dir).some((n) => fs.existsSync(path.join(dir, n, 'template.json')) && fixesFor(version, n, path.join(dir, n)).length);
}

function main() {
  let decisions = 0;
  const todo = [];                    // { branch, commit, from }
  const say = (state, what, detail) => console.log(`${state.padEnd(9)} ${what}${detail ? `  ${detail}` : ''}`);

  git(['fetch', '-q', '--prune', remote]);
  git(['fetch', '-q', '--no-tags', '--prune', upstream, '+refs/heads/version/*:refs/upstream-sync/version/*']);
  const ours = (v) => rev(`refs/remotes/${remote}/version/${v}`);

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
    let state = 'same', message, base = current, templates = wanted;
    if (!current) {
      state = 'NEW'; message = `Add templates for SPFx ${version}\n\n${origin}`; base = rev(`refs/remotes/${remote}/main`);
    } else if (rev(`${current}:templates`) !== wanted) {
      const diff = lines(['diff', '--name-status', `${current}:templates`, wanted]);
      const ok = accepted.includes(version);
      say('CHANGED', branch, `${diff.length} files differ from Microsoft ${source.branch}${ok ? ', accepted' : ''}:`);
      for (const d of diff.slice(0, 40)) console.log(`            ${d}`);
      if (diff.length > 40) console.log(`            and ${diff.length - 40} more`);
      console.log(`            git diff ${current.slice(0, 10)}:templates ${wanted.slice(0, 10)}`);
      if (ok) { state = 'accepted'; message = `Update templates for SPFx ${version}\n\n${origin}`; }
      else { decisions++; state = 'left'; templates = rev(`${current}:templates`); }
    }
    // A new branch holds only the templates, its README and .gitattributes, which keeps line endings as they are.
    const fresh = state === 'NEW' ? { '.gitattributes': { blob: rev(`${base}:.gitattributes`) } } : undefined;
    const tree = treeWith(fresh ? undefined : base, { ...fresh, ...(state === 'same' || state === 'left' ? {} : { templates: { tree: templates } }), 'README.md': { blob: blob(readme(version, templates, false, ours(`${version}-fix`) && '--has-fix')) } });
    if (current && tree === rev(`${current}^{tree}`)) {
      if (state === 'same') say('same', branch, `templates match Microsoft ${source.branch}`);
      result.set(version, current); continue;
    }
    if (state === 'NEW') say('NEW', branch, `from Microsoft ${source.branch}`);
    if (state === 'same') say('same', branch, `templates match Microsoft ${source.branch}; its README is out of date`);
    const c = commit(tree, [base], message || `Update the README for SPFx ${version}`);
    todo.push({ branch, commit: c }); result.set(version, c);
  }

  // version/latest: the newest stable version here, whether or not Microsoft still has a branch for it.
  const here = lines(['for-each-ref', '--format=%(refname)', `refs/remotes/${remote}/version`]).map((r) => r.split('/version/')[1]).filter((v) => /^\d+\.\d+\.\d+$/.test(v));
  const latest = [...new Set([...here, ...result.keys()])].filter(stable).sort(compare).pop();
  if (latest) {
    const from = result.get(latest) || ours(latest);
    const templates = rev(`${from}:templates`);
    const fixed = ours(`${latest}-fix`);
    const tree = treeWith(from, { 'README.md': { blob: blob(readme(latest, templates, true, fixed && '--has-fix')) } });
    const current = ours('latest');
    if (current && rev(`${current}^{tree}`) === tree) say('same', 'version/latest', `holds ${latest}`);
    else {
      say(current ? 'MOVE' : 'NEW', 'version/latest', `to ${latest}`);
      todo.push({ branch: 'version/latest', commit: commit(tree, current ? [current, from] : [from], `Point version/latest at SPFx ${latest}`) });
    }
    // version/latest-fix: the -fix branch of that version, when it has one.
    const currentFix = ours('latest-fix');
    if (fixed && !hasFixes(latest, templates)) {
      say('left', 'version/latest-fix', `fixes.js has no fixes for ${latest}; version/${latest}-fix and version/latest-fix are not touched`);
    } else if (fixed) {
      const fixTree = treeWith(fixed, { 'README.md': { blob: blob(readme(latest, templates, true, '--fix')) } });
      if (currentFix && rev(`${currentFix}^{tree}`) === fixTree) say('same', 'version/latest-fix', `holds ${latest}-fix`);
      else {
        say(currentFix ? 'MOVE' : 'NEW', 'version/latest-fix', `to ${latest}-fix`);
        todo.push({ branch: 'version/latest-fix', commit: commit(fixTree, currentFix ? [currentFix, fixed] : [fixed], `Point version/latest-fix at SPFx ${latest}-fix`) });
      }
    } else if (currentFix) {
      say('DECIDE', 'version/latest-fix', `version/${latest} has no -fix branch: publish one with publish-fix.js, or delete version/latest-fix if ${latest} needs no fixes`); decisions++;
    }
  }

  if (todo.length && push) {
    git(['push', '-q', '--atomic', remote, ...todo.map((t) => `${t.commit}:refs/heads/${t.branch}`)]);
    git(['fetch', '-q', remote]);
    for (const t of todo) if (rev(`refs/remotes/${remote}/${t.branch}`) !== t.commit) throw new Error(`${t.branch} on ${remote} is not what was pushed`);
    console.log(`\nPublished: ${todo.map((t) => t.branch).join(', ')}`);
  } else if (todo.length) console.log(`\nTo publish with --push: ${todo.map((t) => t.branch).join(', ')}`);
  if (decisions) console.log(`\n${decisions} need a decision; left alone.`);
  if (!todo.length && !decisions) console.log('\nIn step with Microsoft.');
  return decisions ? 1 : todo.length && !push ? 3 : 0;
}

// The table in the main README, between its two marker comments.
function table() {
  git(['fetch', '-q', '--prune', remote]);
  const all = lines(['for-each-ref', '--format=%(refname)', `refs/remotes/${remote}/version`]).map((r) => r.split('/version/')[1]);
  const versions = all.filter((v) => /^\d/.test(v) && !v.endsWith('-fix')).sort(compare).reverse();
  const fixes = (l) => l.filter((v) => all.includes(`${v}-fix`)).map((v) => link(`${v}-fix`)).join(', ') || 'none';
  const link = (v, text) => `[${text || v}](${REPO}/tree/version/${v})`;
  const minors = new Map();
  for (const v of versions) { const m = v.split('.').slice(0, 2).join('.'); minors.set(m, [...(minors.get(m) || []), v]); }
  const rows = [...minors].map(([m, l]) => `| ${m} | ${l.map((v) => link(v)).join(', ')} | ${fixes(l)} |`);
  if (rev(`refs/remotes/${remote}/version/latest`)) rows.unshift(`| Latest | ${link('latest', `${versions.find(stable)}, the newest stable version`)} | ${fixes(['latest'])} |`);
  const text = fs.readFileSync('README.md', 'utf8');
  const next = text.replace(/(<!-- versions:start[^\n]*\n)[\s\S]*?(<!-- versions:end -->)/, (m, a, b) => `${a}| SPFx | Instructions and templates | Fixed for a plain install |\n|---|---|---|\n${rows.join('\n')}\n${b}`);
  if (!next.includes('<!-- versions:start')) throw new Error('README.md has no versions:start marker');
  fs.writeFileSync('README.md', next);
  console.log(next === text ? 'README.md table is up to date' : 'README.md table rewritten');
  return 0;
}

try { process.exitCode = args.includes('--table') ? table() : main(); } catch (e) { console.error(e.stderr ? `${e.message}\n${e.stderr}` : e.message); process.exitCode = 1; }
