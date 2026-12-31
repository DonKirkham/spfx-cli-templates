// Keeps the `version` in each template's template.json in step with what was changed here.
// The rule: a template that is as the originals have it keeps the original version. A template with a
// file that differs from the originals has a higher patch number: 0.0.1 becomes 0.0.2 with the first
// fix, and each later fix to that template adds one more. The originals are the templates at the tag
// version/X.Y.Z-original.
// - Versions made from the Yeoman generator (older than 1.25.0): every original is 0.0.1.
// - Microsoft's templates (1.25.0 and later): the original is whatever Microsoft published, and a fix
//   here adds to its patch number.
// Usage: node .claude/tools/template-versions.js [--all] [--branch=<pattern>] [version...]
//          check: compares each version's branch with its -original tag. Reads commits, not the
//          checkout, so fetch first; it stops when an -original tag of this clone is not the one on
//          origin. With no version, checks every version that has an -original tag.
//   --all               list every template, not only those to change
//   --branch=<pattern>  the ref to check in place of the version's branch, with {v} for the version,
//                       such as --branch=my-fix-{v}. A version without such a ref uses its own branch.
//        node .claude/tools/template-versions.js --write <version>
//          writes the versions into templates/*/template.json of the checkout, which is a branch of
//          that version. Compares the files of the checkout with the -original tag.
// Exit code: 0 every version is right (or was written), 1 something is to change, 2 wrong arguments.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');

const args = process.argv.slice(2);
const flags = args.filter((a) => a.startsWith('--'));
const wanted = args.filter((a) => !a.startsWith('--'));
const unknown = flags.filter((a) => !/^--(all|write|branch=.+)$/.test(a));
const write = flags.includes('--write');
const all = flags.includes('--all');
const pattern = (flags.find((a) => a.startsWith('--branch=')) || '').slice('--branch='.length);
if (unknown.length || (write && (wanted.length !== 1 || pattern))) {
  console.error(unknown.length ? `Unknown argument: ${unknown.join(' ')}` : 'Usage: template-versions.js --write <version>');
  process.exit(2);
}

// Microsoft's templates are taken from this version on, prereleases of it included: see sync-microsoft.js.
const FIRST = '1.25.0';
const GENERATED = '0.0.1';
const core = (v) => v.split('-')[0].split('.').map(Number);
const order = (a, b) => { const x = core(a), y = core(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2] || a.localeCompare(b, 'en', { numeric: true }); };
const fromGenerator = (v) => order(v.split('-')[0], FIRST) < 0;

const git = (a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'] });
const lines = (a) => git(a).split('\n').filter(Boolean);
const exists = (ref) => { try { git(['rev-parse', '-q', '--verify', `${ref}^{commit}`]); return true; } catch (e) { return false; } };

const VERSION_LINE = /^\s*"version"\s*:\s*"([^"]*)"/;
const TEMPLATE_JSON = /^templates\/([^/]+)\/template\.json$/;

// The version of every template at some commits: Map ref -> Map template -> version. One git call.
function versionsAt(refs) {
  const out = new Map(refs.map((r) => [r, new Map()]));
  let found;
  try { found = lines(['grep', '-E', '^\\s*"version"', ...refs, '--', 'templates/*/template.json']); } catch (e) { found = []; }
  for (const l of found) {
    const m = /^([^:]+):templates\/([^/]+)\/template\.json:(.*)$/.exec(l);
    const v = m && VERSION_LINE.exec(m[3]);
    if (v) out.get(m[1]).set(m[2], v[1]);
  }
  return out;
}

// The version of every template in the checkout.
function versionsInCheckout() {
  const out = new Map();
  for (const name of fs.readdirSync('templates')) {
    const file = `templates/${name}/template.json`;
    if (!fs.existsSync(file)) continue;
    const v = fs.readFileSync(file, 'utf8').split('\n').map((l) => VERSION_LINE.exec(l)).find(Boolean);
    out.set(name, v ? v[1] : undefined);
  }
  return out;
}

// The templates with a file that differs between the originals and `head` (the checkout when `head` is
// undefined). The `version` line of template.json does not count: it is what this tool sets.
function changedTemplates(original, head) {
  const range = head ? [original, head] : [original];
  const changed = new Set();
  for (const f of lines(['diff', '--name-only', ...range, '--', 'templates'])) {
    if (!TEMPLATE_JSON.test(f)) changed.add(f.split('/')[1]);
  }
  let name;
  for (const l of lines(['diff', '-U0', ...range, '--', 'templates/*/template.json'])) {
    const file = /^diff --git a\/(\S+) /.exec(l);
    if (file) { name = (TEMPLATE_JSON.exec(file[1]) || [])[1]; continue; }
    if (!name || /^(---|\+\+\+|@@|index |new file|deleted file|old mode|new mode|similarity|rename )/.test(l)) continue;
    if (/^[-+]/.test(l) && !VERSION_LINE.test(l.slice(1))) changed.add(name);
  }
  if (!head) {
    for (const l of lines(['status', '--porcelain', '--untracked-files=all', '--', 'templates'])) {
      if (l.startsWith('??') && !TEMPLATE_JSON.test(l.slice(3))) changed.add(l.slice(3).split('/')[1]);
    }
  }
  return changed;
}

const parts = (v) => { const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(v || ''); return m && m.slice(1).map(Number); };
const raised = (v) => { const p = parts(v); return `${p[0]}.${p[1]}.${p[2] + 1}`; };
const isRaised = (v, base) => { const a = parts(v), b = parts(base); return !!a && a[0] === b[0] && a[1] === b[1] && a[2] > b[2]; };

// What each template of a version should hold: [{ name, original, now, changed, want, why }], where
// `want` is undefined when `now` is right.
function review(version, originals, now, changed) {
  const rows = [];
  for (const name of [...new Set([...originals.keys(), ...now.keys()])].sort()) {
    const original = originals.get(name), current = now.get(name);
    const row = { name, original, now: current, changed: changed.has(name) };
    if (current === undefined && original !== undefined) { rows.push({ ...row, why: 'is not on the branch' }); continue; }
    // A template that the originals do not have was added here, and counts as changed.
    const base = fromGenerator(version) || original === undefined ? GENERATED : original;
    if (!parts(base)) { rows.push({ ...row, why: `the original version ${base} is not X.Y.Z` }); continue; }
    if (original === undefined) row.changed = true;
    if (row.changed) {
      if (!isRaised(current, base)) Object.assign(row, { want: raised(base), why: 'changed here' });
    } else if (current !== base) {
      Object.assign(row, { want: base, why: 'as the originals have it' });
    }
    rows.push(row);
  }
  return rows;
}

const tagOf = (v) => `version/${v}-original`;
const pad = (s, n) => String(s).padEnd(n);

if (write) {
  const version = wanted[0];
  if (!exists(tagOf(version))) { console.error(`There is no tag ${tagOf(version)}. Fetch it first.`); process.exit(2); }
  if (!fs.existsSync('templates')) { console.error('There is no templates/ folder here. Run this in a checkout of the version.'); process.exit(2); }
  const rows = review(version, versionsAt([tagOf(version)]).get(tagOf(version)), versionsInCheckout(), changedTemplates(tagOf(version)));
  let written = 0;
  for (const r of rows.filter((x) => x.want)) {
    const file = `templates/${r.name}/template.json`;
    const text = fs.readFileSync(file, 'utf8');
    const next = text.replace(/^(\s*"version"\s*:\s*")[^"]*(")/m, `$1${r.want}$2`);
    if (next === text) { console.error(`${file}: no "version" line to change`); process.exit(1); }
    fs.writeFileSync(file, next);
    console.log(`${pad(r.name, 48)} ${r.now} -> ${r.want}  (${r.why})`);
    written++;
  }
  console.log(`${version}: ${written} of ${rows.length} templates written.`);
  process.exit(0);
}

const tagged = lines(['tag', '-l', 'version/*-original']).map((t) => t.slice('version/'.length, -'-original'.length));
const versions = (wanted.length ? wanted : tagged).sort(order);
const missing = versions.filter((v) => !tagged.includes(v));
if (missing.length) { console.error(`No tag version/X.Y.Z-original for: ${missing.join(', ')}`); process.exit(2); }

// A tag of this clone that is not the one on the remote gives a wrong answer: git fetch leaves a tag
// alone once it exists, even when it was moved there. Without a network the check is skipped.
try {
  const remote = new Map(lines(['ls-remote', '--tags', 'origin', 'version/*-original']).map((l) => l.split('\t').reverse()));
  const stale = versions.filter((v) => remote.has(`refs/tags/${tagOf(v)}`) && remote.get(`refs/tags/${tagOf(v)}`) !== git(['rev-parse', tagOf(v)]).trim());
  if (stale.length) {
    console.error(`These tags are not the ones on origin: ${stale.map(tagOf).join(', ')}`);
    console.error(`Fetch them: git fetch origin ${stale.map((v) => `+refs/tags/${tagOf(v)}:refs/tags/${tagOf(v)}`).join(' ')}`);
    process.exit(2);
  }
} catch (e) { console.error('Could not reach origin to compare the -original tags; using the ones in this clone.'); }

// The commit that holds a version: its branch, or for a prerelease its tag on the branch version/next.
function headOf(v) {
  const candidates = [pattern && pattern.replace('{v}', v), `origin/version/${v}`, `version/${v}`].filter(Boolean);
  return candidates.find(exists);
}
const heads = new Map(versions.map((v) => [v, headOf(v)]));
const at = versionsAt([...versions.map(tagOf), ...[...heads.values()].filter(Boolean)]);

let toChange = 0, originalsToChange = 0;
for (const v of versions) {
  const head = heads.get(v);
  if (!head) { console.log(`${pad(v, 15)} has no branch or tag to check`); toChange++; continue; }
  const originals = at.get(tagOf(v));
  const rows = review(v, originals, at.get(head), changedTemplates(tagOf(v), head));
  const wrong = rows.filter((r) => r.want || (r.why && !r.want));
  // The originals of a generated version are 0.0.1: a tag that says otherwise is to be made again.
  const tagWrong = fromGenerator(v) ? [...originals].filter(([, o]) => o !== GENERATED) : [];
  const changed = rows.filter((r) => r.changed).length;
  const notes = [wrong.length ? `${wrong.length} to change` : 'right'];
  if (tagWrong.length) notes.push(`${tagWrong.length} originals are not ${GENERATED}`);
  console.log(`${pad(v, 15)} ${pad(head, 28)} ${pad(`${rows.length} templates, ${changed} changed here`, 34)} ${notes.join('; ')}`);
  for (const r of all ? rows : wrong) {
    const what = r.want ? `${r.now} -> ${r.want}  (${r.why})` : r.why && !r.want ? r.why : `${r.now}  (${r.changed ? 'changed here' : 'as the originals have it'})`;
    console.log(`    ${pad(r.name, 48)} ${what}`);
  }
  for (const [name, o] of tagWrong) console.log(`    ${pad(name, 48)} original ${o} -> ${GENERATED}  (at the tag ${tagOf(v)})`);
  toChange += wrong.length;
  originalsToChange += tagWrong.length;
}
console.log(`\n${versions.length} versions: ${toChange} template versions to change on the branches, ${originalsToChange} at -original tags.`);
process.exit(toChange || originalsToChange ? 1 : 0);
