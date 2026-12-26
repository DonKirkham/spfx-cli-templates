// Makes the templates of a -fix branch: copies a version's templates and applies the fixes that
// fixes.js lists for it. Every byte that no fix names stays as it is, line endings included.
// Usage: node .claude/tools/apply-fixes.js <spfxVersion> <templatesDir> <newTemplatesDir>
'use strict';
const fs = require('fs');
const path = require('path');
const { fixesFor } = require('./fixes');

const templateNames = (dir) => fs.readdirSync(dir).filter((n) => fs.existsSync(path.join(dir, n, 'template.json'))).sort();
const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

function merge(target, change) {
  for (const [k, v] of Object.entries(change)) {
    if (v === null) delete target[k];
    else if (isObject(v)) { if (!isObject(target[k])) target[k] = {}; merge(target[k], v); }
    else target[k] = v;
  }
  return target;
}

// package.json is parsed and written again. That is only safe when writing the unchanged file
// gives back its exact text, so that is checked first, with the file's own indent and line ending.
function mergePackageJson(text, change, where) {
  const nl = text.includes('\r\n') ? '\r\n' : '\n';
  const indent = (text.match(/\n([ \t]+)"/) || [])[1] || '  ';
  const tail = text.slice(text.lastIndexOf('}') + 1);
  const write = (o) => JSON.stringify(o, null, indent).split('\n').join(nl) + tail;
  if (write(JSON.parse(text)) !== text) throw new Error(`${where}: package.json is not laid out as JSON.stringify would write it; it cannot be changed safely`);
  return write(merge(JSON.parse(text), change));
}

function addLines(file, wanted) {
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const nl = text.includes('\r\n') ? '\r\n' : '\n';
  const have = new Set(text.split(/\r?\n/));
  const missing = wanted.filter((l) => !have.has(l));
  if (!missing.length) return false;
  fs.writeFileSync(file, text + (text && !/\n$/.test(text) ? nl : '') + missing.join(nl) + nl);
  return true;
}

function edit(file, { from, to }, where) {
  if (!fs.existsSync(file)) throw new Error(`${where}: no such file`);
  const text = fs.readFileSync(file, 'utf8');
  const nl = text.includes('\r\n') ? '\r\n' : '\n';
  const [a, b] = [from, to].map((s) => s.split('\n').join(nl));
  const count = text.split(a).length - 1;
  if (count !== 1) throw new Error(`${where}: the text to replace occurs ${count} times, not once: ${from.split('\n')[0]}`);
  fs.writeFileSync(file, text.replace(a, () => b));
}

// Returns, per template, the fixes applied and the files each one touched.
function applyFixes(version, srcDir, destDir) {
  if (fs.existsSync(destDir) && fs.readdirSync(destDir).length) throw new Error(`${destDir} is not empty`);
  fs.cpSync(srcDir, destDir, { recursive: true });
  const report = [];
  for (const name of templateNames(destDir)) {
    const dir = path.join(destDir, name);
    const pkgFile = path.join(dir, 'package.json');
    const applied = [];
    // Each fix sees the package.json as the generator wrote it, not as an earlier fix left it.
    for (const fix of fixesFor(version, name, JSON.parse(fs.readFileSync(path.join(srcDir, name, 'package.json'), 'utf8')))) {
      const files = new Set();
      const where = `${version} ${name}, ${fix.id}`;
      if (fix.package) {
        const before = fs.readFileSync(pkgFile, 'utf8');
        const after = mergePackageJson(before, fix.package, where);
        if (after !== before) { fs.writeFileSync(pkgFile, after); files.add('package.json'); }
      }
      for (const [file, lines] of Object.entries(fix.lines || {})) if (addLines(path.join(dir, file), lines)) files.add(file);
      for (const e of fix.edits || []) { edit(path.join(dir, e.file), e, `${where}, ${e.file}`); files.add(e.file); }
      if (!files.size) throw new Error(`${where}: the fix changes nothing; the template already has it`);
      applied.push({ id: fix.id, files: [...files] });
    }
    report.push({ template: name, applied });
  }
  return report;
}

module.exports = { applyFixes, templateNames };

if (require.main === module) {
  const [version, srcDir, destDir] = process.argv.slice(2);
  if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version || '') || !destDir) {
    console.error('Usage: node .claude/tools/apply-fixes.js <spfxVersion> <templatesDir> <newTemplatesDir>');
    process.exit(2);
  }
  try {
    const report = applyFixes(version, path.resolve(srcDir), path.resolve(destDir));
    for (const r of report) console.log(`${r.applied.length ? 'fixed    ' : 'unchanged'} ${r.template}${r.applied.map((a) => `\n            ${a.id}: ${a.files.join(', ')}`).join('')}`);
    const n = report.filter((r) => r.applied.length).length;
    console.log(`\n${n} of ${report.length} templates changed for ${version}`);
  } catch (e) { console.error(e.message); process.exit(1); }
}
