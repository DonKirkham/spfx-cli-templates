// Runs the Yeoman generator for every template in the matrix, once per input set.
// Usage: node tools/run-yo.js <spfxVersion> <workDir>
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const matrix = require('./matrix');
const { INPUT_SETS } = require('./inputs');

const [version, workDir] = process.argv.slice(2);
const minor = version.split('.').slice(0, 2).join('.');
const config = matrix[minor];
if (!config) throw new Error(`No matrix entry for ${minor}`);

const genDir = path.join(workDir, 'generator');
fs.mkdirSync(genDir, { recursive: true });
if (!fs.existsSync(path.join(genDir, 'node_modules/@microsoft/generator-sharepoint'))) {
  fs.writeFileSync(path.join(genDir, 'package.json'), '{"name":"gen","private":true}');
  const r = spawnSync('npm', ['install', '--no-audit', '--no-fund', `yo@${config.yo}`, `@microsoft/generator-sharepoint@${version}`], { cwd: genDir, stdio: 'inherit' });
  if (r.status !== 0) throw new Error('npm install failed');
}
const yo = path.join(genDir, 'node_modules/.bin/yo');
const q = (s) => `'${s.replace(/'/g, `'\\''`)}'`;
const failures = [];
for (const [setName, inputs] of Object.entries(INPUT_SETS)) {
  for (const t of config.templates) {
    const outParent = path.join(workDir, 'yo', setName, t.name);
    fs.rmSync(outParent, { recursive: true, force: true });
    fs.mkdirSync(outParent, { recursive: true });
    const args = ['@microsoft/sharepoint', '--solution-name', inputs.solutionName, '--component-name', inputs.componentName,
      '--component-description', inputs.componentDescription, '--environment', 'spo', '--package-manager', 'npm',
      '--skip-install', '--skip-cache', ...t.args];
    // The generator insists on a TTY, so run it under `script`.
    const cmd = [yo, ...args].map(q).join(' ');
    const r = spawnSync('script', ['-qec', cmd, '/dev/null'], { cwd: outParent, encoding: 'utf8', timeout: 180000 });
    const solutionDir = path.join(outParent, inputs.solutionName);
    const ok = r.status === 0 && fs.existsSync(path.join(solutionDir, 'package.json'));
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${setName} ${t.name}`);
    if (!ok) { failures.push(`${setName}/${t.name}`); fs.writeFileSync(path.join(outParent, 'yo.log'), (r.stdout || '') + (r.stderr || '')); }
  }
}
if (failures.length) { console.error(`Failed: ${failures.join(', ')}`); process.exit(1); }
