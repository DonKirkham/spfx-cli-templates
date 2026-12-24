// Proves the templates: scaffolds each one with spfx-cli and compares the result with what
// the Yeoman generator produced for the same inputs, for both input sets.
// Usage: node .claude/tools/verify.js <spfxVersion> <workDir> <templatesDir> <path-to-spfx-bin>
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { INPUT_SETS } = require('./inputs');
const { GUID_RE, walk, isBinary, guidsIn, readKnownGuids, configFor, adjustPackageJson } = require('./lib');

const [version, workDir, templatesDir, spfxBin] = process.argv.slice(2);
const config = configFor(version);
let failed = 0;

for (const t of config.templates) {
  for (const [setName, inputs] of Object.entries(INPUT_SETS)) {
    const yoDir = path.join(workDir, 'yo', setName, t.name, inputs.solutionName);
    const renderDir = path.join(workDir, 'render', setName, t.name);
    fs.rmSync(renderDir, { recursive: true, force: true });
    const r = spawnSync(process.execPath, [spfxBin, 'create', '--template', t.name, '--local-source', path.resolve(templatesDir),
      '--target-dir', renderDir, '--library-name', inputs.solutionName, '--component-name', inputs.componentName,
      '--component-description', inputs.componentDescription, '--package-manager', 'none'],
      { encoding: 'utf8', env: { ...process.env, SPFX_CI_MODE: '1' } });
    const diffs = [];
    if (r.status !== 0) {
      diffs.push(`spfx create failed: ${(r.stderr || r.stdout).trim().split('\n').slice(-3).join(' | ')}`);
    } else {
      // GUIDs present in both generator runs are literals and must match exactly. The rest were
      // generated at random, so compare them by role: the three the CLI supplies by name, and
      // any other as "some random GUID".
      const other = Object.keys(INPUT_SETS).find((k) => k !== setName);
      const literal = guidsIn(path.join(workDir, 'yo', other, t.name, INPUT_SETS[other].solutionName));
      const canon = (ids) => {
        const roles = new Map(Object.entries(ids).map(([k, v]) => [v, `{${k}}`]));
        return (s) => s.replace(GUID_RE, (g) => roles.get(g.toLowerCase()) || (literal.has(g.toLowerCase()) ? g : '{random}'));
      };
      const canonYo = canon(readKnownGuids(yoDir));
      const canonRender = canon(readKnownGuids(renderDir));
      const expected = new Map(walk(yoDir).map((rel) => [canonYo(rel), rel]));
      const actual = new Map(walk(renderDir).map((rel) => [canonRender(rel), rel]));
      for (const rel of expected.keys()) if (!actual.has(rel)) diffs.push(`missing: ${rel}`);
      for (const [rel, renderRel] of actual) {
        if (!expected.has(rel)) { diffs.push(`extra: ${rel}`); continue; }
        let want = fs.readFileSync(path.join(yoDir, expected.get(rel)));
        // The templates change the generator's package.json on purpose; expect the same change.
        if (rel === 'package.json') want = Buffer.from(adjustPackageJson(want.toString('utf8'), t.engines ? { ...config, engines: t.engines } : config));
        const got = fs.readFileSync(path.join(renderDir, renderRel));
        const same = isBinary(want) ? want.equals(got) : canonYo(want.toString('utf8')) === canonRender(got.toString('utf8'));
        if (!same) diffs.push(`differs: ${rel}`);
      }
    }
    console.log(`${diffs.length ? 'FAIL' : 'ok  '} ${setName} ${t.name}`);
    for (const d of diffs) console.log(`       ${d}`);
    if (diffs.length) failed++;
  }
}
console.log(failed ? `\n${failed} of ${config.templates.length * 2} comparisons failed` : `\nAll ${config.templates.length * 2} comparisons match`);
process.exit(failed ? 1 : 0);
