// Writes docs/fixes.md: every change that the version branches make to their original templates,
// for all versions at once. It is worked out from fixes.js and the original templates of each version
// on the remote, the same way publish-version.js builds a branch, so it says what the branches hold.
// Usage: node .claude/tools/fixes-doc.js [--check] [--remote=<name>]
//   (none)    writes docs/fixes.md (run on a branch off main, and commit it through a pull request)
//   --check   changes nothing; says whether docs/fixes.md is up to date
// Run it after fixes.js changes, and after a version is added.
// Exit code: 0 written or up to date, 3 out of date (with --check), 1 failed.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { FIXES, UNFIXED, fixesFor, unfixedFor } = require('./fixes');
const { originalOf, exportTemplates } = require('./publish-version');
const { templateNames } = require('./apply-fixes');

const REPO = 'https://github.com/DonKirkham/spfx-cli-templates';
const FILE = path.join(__dirname, '..', '..', 'docs', 'fixes.md');
const args = process.argv.slice(2);
const remote = (args.find((a) => a.startsWith('--remote=')) || '--remote=origin').slice('--remote='.length);
if (args.some((a) => a !== '--check' && !/^--remote=.+$/.test(a))) { console.error('Usage: node .claude/tools/fixes-doc.js [--check] [--remote=<name>]'); process.exit(2); }

const git = (a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'] });
const lines = (a) => git(a).trim().split('\n').filter(Boolean);
const TAGS = 'refs/fixes-doc/tags';
process.on('exit', () => { for (const ref of lines(['for-each-ref', '--format=%(refname)', TAGS])) git(['update-ref', '-d', ref]); });

const isVersion = (v) => /^\d+\.\d+\.\d+(-[\w.]+)?$/.test(v) && !v.endsWith('-original');
const stable = (v) => !v.includes('-');
function compare(a, b) {
  const split = (v) => { const [core, ...pre] = v.split('-'); return [core.split('.').map(Number), pre.join('-')]; };
  const [ca, pa] = split(a), [cb, pb] = split(b);
  for (let i = 0; i < 3; i++) if (ca[i] !== cb[i]) return ca[i] - cb[i];
  if (!pa || !pb) return (pa ? 0 : 1) - (pb ? 0 : 1);
  return pa.localeCompare(pb, 'en', { numeric: true });
}
const code = (list) => list.map((n) => `\`${n}\``).join(', ');
const fence = (lang, body) => ['```' + lang, ...body, '```'].join('\n');

// Versions that follow one another in `all` and have the same value become one "A to B".
function ranges(all, valueOf) {
  const out = [];
  for (const v of all) {
    const value = valueOf(v), last = out[out.length - 1];
    if (value === undefined) { out.push(undefined); continue; }
    if (last && last.value === value) last.to = v; else out.push({ from: v, to: v, value });
  }
  return out.filter(Boolean).map((r) => ({ versions: r.from === r.to ? r.from : `${r.from} to ${r.to}`, value: r.value }));
}

function build() {
  git(['fetch', '-q', '--prune', remote]);
  // A prerelease is a tag, and a tag can be on a commit that no branch has.
  git(['fetch', '-q', '--no-tags', remote, `+refs/tags/version/*:${TAGS}/*`]);
  const refs = new Map();
  for (const r of lines(['for-each-ref', '--format=%(refname)', `refs/remotes/${remote}/version`])) { const v = r.split('/version/')[1]; if (isVersion(v) && stable(v)) refs.set(v, r); }
  for (const r of lines(['for-each-ref', '--format=%(refname)', TAGS])) { const v = r.slice(TAGS.length + 1); if (isVersion(v) && !stable(v)) refs.set(v, r); }
  const versions = [...refs.keys()].sort(compare);
  if (!versions.length) throw new Error(`${remote} has no version/* branches`);

  // Per version: its templates, and per fix the templates it changes and how.
  const names = new Map(), uses = [];   // uses: { id, version, template, key, fix }
  for (const version of versions) {
    const dir = exportTemplates(originalOf(git(['rev-parse', refs.get(version)]).trim()));
    names.set(version, templateNames(dir));
    for (const template of names.get(version)) for (const fix of fixesFor(version, template, path.join(dir, template))) {
      uses.push({ id: fix.id, version, template, fix, key: JSON.stringify([fix.package, fix.lines, fix.edits]) });
    }
  }
  const templatesText = (version, list) => (list.length === names.get(version).length ? 'all templates' : code(list));

  const out = [];
  const p = (...s) => out.push(...s, '');
  p('# Fixes: what was changed in the original templates');
  p('<!-- Written by .claude/tools/fixes-doc.js from .claude/tools/fixes.js and the version branches. Do not edit it: change fixes.js and run the tool. -->');
  p('The **original templates** of a version are what Microsoft\'s generator created for it (before 1.24.1) or what Microsoft published (1.24.1 and later). A version branch holds them with the fixes below applied: the smallest changes that make a plain `npm install` or `pnpm install`, the build and the local server work.');
  p(`- **The originals are still there:** the tag \`version/X.Y.Z-original\` is on them, for \`--spfx-version X.Y.Z-original\`.`,
    '- **A file that is not named here is unchanged.**',
    '- **The README of each version branch has the same list for that version**, under "What was changed".',
    `- **The fixes are data** in [\`fixes.js\`](../.claude/tools/fixes.js). [MAINTAINERS.md](../MAINTAINERS.md#fixes) explains how to add one.`);

  p('## By version');
  const idsOf = (v) => { const ids = FIXES.map((f) => f.id).filter((id) => uses.some((u) => u.version === v && u.id === id)); return ids.length ? code(ids) : 'none'; };
  p(['| SPFx | Fixes |', '|---|---|', ...ranges(versions, idsOf).reverse().map((r) => `| ${r.versions} | ${r.value.replace(/`([\w-]+)`/g, (m, id) => `[\`${id}\`](#${id})`)} |`)].join('\n'));

  p('## The fixes');
  for (const f of FIXES) {
    const mine = uses.filter((u) => u.id === f.id);
    p(`### ${f.id}`);
    if (!mine.length) { p('Not used by any version.'); continue; }
    const managers = f.managers || [];
    p(`${managers.length === 1 ? `**For ${managers[0]}.** ` : ''}${f.why}`);
    const keys = [...new Set(mine.map((u) => u.key))];
    for (const key of keys) {
      const group = mine.filter((u) => u.key === key);
      const where = ranges(versions, (v) => { const list = group.filter((u) => u.version === v).map((u) => u.template); return list.length ? templatesText(v, list) : undefined; });
      p(where.map((w) => `- **${w.versions}:** ${w.value}`).join('\n'));
      const { fix } = group[0];
      if (fix.package) p('In `package.json`:', fence('json', JSON.stringify(fix.package, null, 2).split('\n')));
      for (const [file, wanted] of Object.entries(fix.lines || {})) p(`In \`${file}\`:`, fence(file.endsWith('.yaml') ? 'yaml' : 'ini', wanted));
      for (const e of fix.edits || []) p(`In \`${e.file}\`:`, fence('diff', [...e.from.split('\n').map((l) => `-${l}`), ...e.to.split('\n').map((l) => `+${l}`)]));
    }
  }

  const known = versions.flatMap((v) => unfixedFor(v, names.get(v)).map((u) => ({ v, u })));
  if (UNFIXED.length) {
    p('## Known problems');
    p('What still fails with the fixes applied.');
    p(...known.map(({ v, u }) => `- **${v}, ${code(u.templates)}:** ${u.text}`));
  }
  p(`The templates of every version: [the version table](${REPO}#spfx-versions).`);
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

try {
  const text = build();
  const current = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : undefined;
  if (args.includes('--check')) {
    console.log(text === current ? 'docs/fixes.md is up to date' : 'docs/fixes.md is out of date: run node .claude/tools/fixes-doc.js');
    process.exitCode = text === current ? 0 : 3;
  } else {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, text);
    console.log(text === current ? 'docs/fixes.md is up to date' : 'docs/fixes.md written');
  }
} catch (e) { console.error(e.stderr ? `${e.message}\n${e.stderr}` : e.message); process.exitCode = 1; }
