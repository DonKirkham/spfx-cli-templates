// Proves that fixed templates differ from the originals only by what fixes.js lists: applies the
// fixes to the originals again and compares the result with the fixed templates, byte for byte.
// Usage: node .claude/tools/verify-fix.js <spfxVersion> <originalTemplatesDir> <fixedTemplatesDir>
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { applyFixes } = require('./apply-fixes');

// Every file, generator bookkeeping included: unlike lib.walk, nothing is skipped.
function files(root, dir = root, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) files(root, p, out); else out.push(path.relative(root, p).split(path.sep).join('/'));
  }
  return out.sort();
}

// What differs between two folders: [{ file, state: 'missing' | 'extra' | 'differs' }], seen from b.
function compareDirs(a, b) {
  const inA = new Set(files(a)), inB = new Set(files(b));
  const out = [];
  for (const f of inA) if (!inB.has(f)) out.push({ file: f, state: 'missing' });
  for (const f of inB) {
    if (!inA.has(f)) out.push({ file: f, state: 'extra' });
    else if (!fs.readFileSync(path.join(a, f)).equals(fs.readFileSync(path.join(b, f)))) out.push({ file: f, state: 'differs' });
  }
  return out.sort((x, y) => x.file.localeCompare(y.file));
}

function verifyFix(version, originalDir, fixedDir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spfx-verify-fix-'));
  try {
    const expected = path.join(tmp, 'templates');
    const report = applyFixes(version, originalDir, expected);
    return { report, changed: compareDirs(originalDir, expected), wrong: compareDirs(expected, fixedDir) };
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

module.exports = { verifyFix, compareDirs, files };

if (require.main === module) {
  const [version, originalDir, fixedDir] = process.argv.slice(2);
  if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version || '') || !fixedDir) {
    console.error('Usage: node .claude/tools/verify-fix.js <spfxVersion> <originalTemplatesDir> <fixedTemplatesDir>');
    process.exit(2);
  }
  try {
    const { report, changed, wrong } = verifyFix(version, path.resolve(originalDir), path.resolve(fixedDir));
    for (const r of report) for (const a of r.applied) console.log(`listed   ${r.template}: ${a.id} (${a.files.join(', ')})`);
    for (const w of wrong) console.log(`FAIL     ${w.file}: ${w.state === 'differs' ? 'is not what fixes.js gives' : w.state === 'extra' ? 'is not in fixes.js' : 'is missing'}`);
    console.log(wrong.length ? `\n${wrong.length} files are not what fixes.js gives for ${version}`
      : `\nThe fixed templates are the originals plus fixes.js for ${version}: ${changed.length} files changed or added`);
    process.exit(wrong.length ? 1 : 0);
  } catch (e) { console.error(e.message); process.exit(1); }
}
