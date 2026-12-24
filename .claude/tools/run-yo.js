// Runs the Yeoman generator for every template in the matrix, once per input set.
// Run this under a current Node; it starts the generator under the Node version from the
// matrix by way of fnm.
// Usage: node .claude/tools/run-yo.js <spfxVersion> <workDir> [templateName...]
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { INPUT_SETS } = require('./inputs');
const { configFor } = require('./lib');

const [version, workDir, ...only] = process.argv.slice(2);
const config = configFor(version);
const fnm = ['fnm', 'exec', `--using=${config.node}`, '--'];
const q = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`;
const flag = (name) => '--' + (config.optionStyle === 'kebab' ? name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()) : name);

// Install the generator in the work folder itself, so that it is the nearest node_modules to
// every run. Otherwise yo falls back to whatever generator is installed globally for that Node
// version, and silently produces output for the wrong SPFx version.
const genDir = workDir;
fs.mkdirSync(genDir, { recursive: true });
if (!fs.existsSync(path.join(genDir, 'node_modules/@microsoft/generator-sharepoint'))) {
  fs.writeFileSync(path.join(genDir, 'package.json'), '{"name":"gen","private":true}');
  const r = spawnSync(fnm[0], [...fnm.slice(1), 'npm', 'install', '--no-audit', '--no-fund', `yo@${config.yo}`,
    `@microsoft/generator-sharepoint@${version}`], { cwd: genDir, stdio: 'inherit' });
  if (r.status !== 0) throw new Error('npm install failed');
}
const yo = path.join(genDir, 'node_modules/.bin/yo');
const failures = [];
for (const [setName, inputs] of Object.entries(INPUT_SETS)) {
  for (const t of config.templates) {
    if (only.length && !only.includes(t.name)) continue;
    const outParent = path.join(workDir, 'yo', setName, t.name);
    fs.rmSync(outParent, { recursive: true, force: true });
    fs.mkdirSync(outParent, { recursive: true });
    const answers = { solutionName: inputs.solutionName, componentName: inputs.componentName,
      componentDescription: inputs.componentDescription, environment: 'spo', ...t.answers };
    // currentFolder: the generator is run inside a folder named after the solution and asked for
    // no subfolder. It then prompts for the solution name and the folder, and the defaults are
    // right for both, so Enter is typed until it finishes.
    let cwd = outParent;
    if (config.currentFolder) {
      cwd = path.join(outParent, inputs.solutionName);
      fs.mkdirSync(cwd);
      delete answers.solutionName;
    }
    const args = ['@microsoft/sharepoint', '--skip-install', '--skip-cache', ...config.extraArgs];
    // aceTemplateType never had a kebab-case option; the generator reads it as given.
    for (const [k, v] of Object.entries(answers)) args.push(k === 'aceTemplateType' ? '--aceTemplateType' : flag(k), v);
    if (config.optionStyle === 'kebab') args.push('--package-manager', 'npm');
    // The generator insists on a TTY, so run it under `script`.
    const cmd = [...fnm, 'node', yo, ...args].map(q).join(' ');
    const r = config.currentFolder
      ? spawnSync('sh', ['-c', `(while sleep 3; do printf '\\r' || exit; done) | script -qec ${q(cmd)} /dev/null`], { cwd, encoding: 'utf8', timeout: 180000 })
      : spawnSync('script', ['-qec', cmd, '/dev/null'], { cwd, encoding: 'utf8', timeout: 180000 });
    let ok = r.status === 0 && fs.existsSync(path.join(outParent, inputs.solutionName, 'package.json'));
    if (ok) {
      // Guard against the wrong generator having run: it records its own version.
      const rc = fs.readFileSync(path.join(outParent, inputs.solutionName, '.yo-rc.json'), 'utf8');
      const m = rc.match(/"version":\s*"([^"]+)"/);
      if (!m || m[1] !== version) { ok = false; console.error(`     generator ${m ? m[1] : 'unknown'} ran, expected ${version}`); }
    }
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${setName} ${t.name}`);
    fs.writeFileSync(path.join(outParent, 'yo.log'), (r.stdout || '') + (r.stderr || ''));
    if (!ok) failures.push(`${setName}/${t.name}`);
  }
}
if (failures.length) { console.error(`Failed: ${failures.join(', ')}`); process.exit(1); }
