// Proves that a template gives a working project: scaffolds it with spfx-cli, installs its
// dependencies with one package manager, builds it and starts the local server.
// Run this under a current Node; each project's commands run under the Node that fnm selects from
// the project's own engines.node, as they would for a user.
// Usage: node .claude/tools/build-test.js <npm|pnpm> <workDir> <templatesDir> <path-to-spfx-bin> [templateName...]
// Only one run works at a time on a machine: a second one waits until the first has finished.
// When an examples/ folder lies beside the templates, each template's example is checked first: the
// project that the template gives with the inputs of examples.js must be the stored example. A
// template whose example does not match fails, and is still installed, built and served.
// npm installs with --no-audit, which leaves node_modules as a plain install makes it.
'use strict';
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const https = require('https');
const os = require('os');
const path = require('path');
const { INPUT_SETS } = require('./inputs');
const examples = require('./examples');

// Options, for finding out what makes a failing package manager work:
//   --pm-version=<version>  use this version of pnpm, not the newest that suits the Node
//   --install-arg=<arg>     add an argument to the install command; repeat it for several
//   --label=<name>          keep this run apart from the plain one, in build/<pm>-<name>/
//   --examples=<dir>        the examples to check against, when they are not in ../examples
//   --no-examples           leave the examples check out
//   --keep-node-modules     leave each project's node_modules in place; by default it is deleted
//                           after the template's test, because a version's worth fills the disk
const USAGE = 'Usage: node .claude/tools/build-test.js [--pm-version=<v>] [--install-arg=<arg>]... [--label=<name>] [--examples=<dir>] [--no-examples] [--keep-node-modules] <npm|pnpm> <workDir> <templatesDir> <path-to-spfx-bin> [templateName...]';
const optionValues = (name) => process.argv.slice(2).filter((a) => a.startsWith(`--${name}=`)).map((a) => a.slice(name.length + 3));
const [pm, workDir, templatesDir, spfxBin, ...only] = process.argv.slice(2).filter((a) => a !== '--keep-node-modules' && a !== '--no-examples' && !/^--(pm-version|install-arg|label|examples)=/.test(a));
const pmVersionWanted = optionValues('pm-version')[0];
const installArgs = optionValues('install-arg');
const label = optionValues('label')[0];
const keepNodeModules = process.argv.includes('--keep-node-modules');
const examplesWanted = optionValues('examples')[0];
const noExamples = process.argv.includes('--no-examples');
if (!['npm', 'pnpm'].includes(pm) || !spfxBin || (pmVersionWanted && pm === 'npm') || (label && !/^[\w.-]+$/.test(label))) {
  console.error(USAGE);
  process.exit(2);
}
if ((pmVersionWanted || installArgs.length) && !label) { console.error(`${USAGE}\nGive --label with --pm-version or --install-arg, so the plain run's results are kept.`); process.exit(2); }
const runName = label ? `${pm}-${label}` : pm;

const INSTALL_TIMEOUT = 30 * 60 * 1000;
const BUILD_TIMEOUT = 15 * 60 * 1000;
const SERVE_TIMEOUT = 5 * 60 * 1000;
const SERVE_PORT = 4321;
// gulp serve publishes the manifests at the first path, heft start at the second.
const SERVE_PATHS = ['/temp/manifests.js', '/temp/build/manifests.js'];
// Every SPFx project serves on the same port, so only one may be serving on this machine at a time.
const SERVE_LOCK = path.join(os.tmpdir(), 'spfx-build-test-serve.lock');
// Only one run of this tool works at a time on a machine: a second one waits for the first. Installs
// that run side by side slow each other down so much that a whole version takes longer than in turn.
const RUN_LOCK = path.join(os.tmpdir(), 'spfx-build-test-run.lock');
// npm's audit asks the registry about every package after the install. It changes nothing in
// node_modules, so the test leaves it out.
const PLAIN_INSTALL_ARGS = pm === 'npm' ? ['--no-audit'] : [];
const inputs = INPUT_SETS.a;
const NETWORK_ERROR = /\b(ETIMEDOUT|ECONNRESET|ECONNREFUSED|EAI_AGAIN|ENOTFOUND|ERR_SOCKET_TIMEOUT|ESOCKETTIMEDOUT)\b/;

// The pnpm to test with on a given Node major: the newest that runs on it.
const pnpmVersionFor = (nodeMajor) => String(require('./lib').pnpmMajorFor(nodeMajor));

const fnm = (args) => ['fnm', ['exec', '--', ...args]];

// Package manager settings that reach the tool through the environment (npm_config_*, which pnpm
// reads too) would be tested instead of the package manager's defaults, and a user of the
// template does not have them. They are left out, and named once so that the run says so.
const droppedConfig = Object.keys(process.env).filter((k) => /^(npm|pnpm)_config_/i.test(k));
const childEnv = { ...process.env, CI: 'true' };
for (const k of droppedConfig) delete childEnv[k];

function run(dir, args, logFile, timeout) {
  const [cmd, full] = fnm(args);
  const started = Date.now();
  // `timeout` stops the whole process group when the time is up. A timeout of spawnSync's own
  // would stop fnm alone and leave the package manager running beside whatever comes next.
  const r = spawnSync('timeout', ['-k', '15', String(Math.ceil(timeout / 1000)), cmd, ...full],
    { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 28, env: childEnv });
  const timedOut = r.status === 124 || r.status === 137;
  const text = `$ ${args.join(' ')}\n${r.stdout || ''}${r.stderr || ''}${r.error ? `\n${r.error.message}\n` : ''}`
    + (timedOut ? `\nStopped by the tool: not finished after ${Math.round(timeout / 60000)} minutes.\n` : '');
  fs.writeFileSync(logFile, text);
  return { ok: r.status === 0, timedOut, seconds: Math.round((Date.now() - started) / 1000), text };
}

// pnpm is installed into the work folder, once per Node major, so that nothing global is
// touched and its version suits the Node the project runs under.
function packageManagerBin(dir, nodeMajor) {
  if (pm === 'npm') return { bin: ['npm'], version: spawnSync(...fnm(['npm', '-v']), { cwd: dir, encoding: 'utf8', env: childEnv }).stdout.trim() };
  const spec = `pnpm@${pmVersionWanted || pnpmVersionFor(nodeMajor)}`;
  const home = path.join(workDir, 'package-managers', `node${nodeMajor}-${spec.replace('@', '-')}`);
  const entry = path.join(home, 'node_modules', 'pnpm', 'bin', 'pnpm.cjs');
  const legacyEntry = path.join(home, 'node_modules', 'pnpm', 'bin', 'pnpm.js');
  const found = () => [entry, legacyEntry].find((p) => fs.existsSync(p));
  if (!found()) {
    fs.mkdirSync(home, { recursive: true });
    fs.writeFileSync(path.join(home, 'package.json'), '{"name":"package-manager","private":true}');
    // Run from the project folder so that fnm selects the project's Node, and install elsewhere.
    const r = spawnSync(...fnm(['npm', 'install', '--prefix', home, '--no-audit', '--no-fund', spec]), { cwd: dir, encoding: 'utf8', env: childEnv });
    if (r.status !== 0 || !found()) throw new Error(`could not install ${spec}: ${(r.stderr || r.stdout || '').trim().split('\n').slice(-3).join(' | ')}`);
  }
  const bin = ['node', found()];
  return { bin, version: spawnSync(...fnm([...bin, '-v']), { cwd: dir, encoding: 'utf8', env: childEnv }).stdout.trim() };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function probe(urlPath) {
  return new Promise((resolve) => {
    const req = https.get({ host: 'localhost', port: SERVE_PORT, path: urlPath, rejectUnauthorized: false, timeout: 5000 }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    req.on('timeout', () => req.destroy());
    req.on('error', () => resolve(0));
  });
}

async function portInUse() {
  for (const p of SERVE_PATHS) if (await probe(p)) return true;
  return false;
}

async function withServeLock(fn) {
  for (;;) {
    try { fs.mkdirSync(SERVE_LOCK); break; } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      // A lock left behind by a run that was killed.
      const age = Date.now() - fs.statSync(SERVE_LOCK).mtimeMs;
      if (age > SERVE_TIMEOUT + 120000) { fs.rmSync(SERVE_LOCK, { recursive: true, force: true }); continue; }
      await sleep(3000);
    }
  }
  try { return await fn(); } finally { fs.rmSync(SERVE_LOCK, { recursive: true, force: true }); }
}

// Holds the run lock while fn works. The lock is a folder with the id of the process that made it; one
// whose process is gone was left behind by a run that was killed.
async function withRunLock(fn) {
  const owner = path.join(RUN_LOCK, 'pid');
  const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
  let said = false;
  for (;;) {
    try { fs.mkdirSync(RUN_LOCK); fs.writeFileSync(owner, String(process.pid)); break; } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      let pid = 0, age = 0;
      try { pid = Number(fs.readFileSync(owner, 'utf8')); } catch (e2) { /* being made, or half removed */ }
      try { age = Date.now() - fs.statSync(RUN_LOCK).mtimeMs; } catch (e2) { continue; }
      if (pid ? !alive(pid) : age > 60000) { fs.rmSync(RUN_LOCK, { recursive: true, force: true }); continue; }
      if (!said) { console.log(`Waiting for another build test to finish${pid ? ` (process ${pid})` : ''}`); said = true; }
      await sleep(5000);
    }
  }
  const release = () => { try { if (Number(fs.readFileSync(owner, 'utf8')) === process.pid) fs.rmSync(RUN_LOCK, { recursive: true, force: true }); } catch (e) { /* already gone */ } };
  process.on('exit', release);
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(130));
  return fn();
}

// Starts the local server the way the project's own scripts do, waits until it serves the
// component manifests, then stops it.
async function serve(dir, pmBin, pmVersion, scripts, logFile) {
  let args;
  // npm needs `--` in front of arguments meant for the script, and so does pnpm before 7. Later
  // pnpm hands everything after the script name to it, a `--` included.
  const sep = pm === 'npm' || (pm === 'pnpm' && Number(pmVersion.split('.')[0]) < 7) ? ['--'] : [];
  if (scripts.start) args = [...pmBin, 'run', 'start', ...sep, '--nobrowser'];
  else if (scripts.serve) args = [...pmBin, 'run', 'serve', ...sep, '--nobrowser'];
  else args = ['node', 'node_modules/gulp/bin/gulp.js', 'serve', '--nobrowser'];
  return withServeLock(async () => {
    const started = Date.now();
    if (await portInUse()) {
      fs.writeFileSync(logFile, `Port ${SERVE_PORT} is already serving something else; not started.\n`);
      return { ok: false, seconds: 0, reason: `port ${SERVE_PORT} already in use` };
    }
    const out = fs.openSync(logFile, 'w');
    fs.writeSync(out, `$ ${args.join(' ')}\n`);
    const [cmd, full] = fnm(args);
    const child = spawn(cmd, full, { cwd: dir, detached: true, stdio: ['ignore', out, out], env: childEnv });
    let exited = null;
    child.on('exit', (code, signal) => { exited = { code, signal }; });
    let served = null;
    while (!served && !exited && Date.now() - started < SERVE_TIMEOUT) {
      await sleep(2000);
      for (const p of SERVE_PATHS) if (!served && (await probe(p)) === 200) served = p;
    }
    // gulp starts its server before it builds, and the manifests of the earlier build step are
    // already on disk. So being served proves little there: wait for the serve build itself.
    const serveBuildPending = () => {
      const soFar = fs.readFileSync(logFile, 'utf8').replace(/\x1b\[[0-9;?]*[a-zA-Z]/g, ''); // gulp colours the task names
      return /Starting gulp/.test(soFar) && !/Finished subtask 'webpack'/.test(soFar);
    };
    let unfinished = false;
    while (served && (unfinished = serveBuildPending()) && !exited && Date.now() - started < SERVE_TIMEOUT) await sleep(2000);
    const exitedByItself = Boolean(exited);
    if (!exited) {
      try { process.kill(-child.pid, 'SIGTERM'); } catch (e) { /* already gone */ }
      for (let i = 0; i < 20 && !exited; i++) await sleep(500);
      if (!exited) { try { process.kill(-child.pid, 'SIGKILL'); } catch (e) { /* already gone */ } }
    }
    fs.closeSync(out);
    const seconds = Math.round((Date.now() - started) / 1000);
    const log = fs.readFileSync(logFile, 'utf8');
    const errors = errorLines(log);
    if (!served) return { ok: false, seconds, reason: exited && Date.now() - started < SERVE_TIMEOUT ? `server exited (${exited.code === null ? exited.signal : exited.code}) before serving` : 'nothing served before the timeout' };
    if (errors.length) return { ok: false, seconds, reason: `served ${served}, but the log has errors: ${errors[0]}` };
    if (unfinished) return { ok: false, seconds, reason: `served ${served}, but ${exitedByItself ? 'gulp exited' : 'the time ran out'} before the serve build finished` };
    return { ok: true, seconds, served };
  });
}

// Lines the build tools print for a real error. Both gulp and Heft can report one and carry on.
function errorLines(log) {
  return log.split(/\r?\n/).map((l) => l.replace(/\u001b\[[0-9;]*m/g, '').trim())
    .filter((l) => /^(\[[^\]]*\] )?Error( -|:| TS\d+)/.test(l) || /\berror TS\d+:/.test(l) || /^(npm ERR! code|npm error code|ERR_PNPM_|error (An unexpected error|Command failed|Couldn't find|Found incompatible|The engine|Error:))/.test(l) || /ERR_PNPM_/.test(l));
}

const warningCount = (log) => log.split(/\r?\n/).filter((l) => /^(\[[^\]]*\] )?Warning( -|:)/.test(l.replace(/\u001b\[[0-9;]*m/g, '').trim())).length;

async function main() {
  if (droppedConfig.length) console.log(`Not passed on to ${pm}: ${droppedConfig.map((k) => `${k}=${process.env[k]}`).join(', ')}\n`);
  const root = path.resolve(templatesDir);
  const names = fs.readdirSync(root).filter((n) => fs.existsSync(path.join(root, n, 'template.json'))).sort()
    .filter((n) => !only.length || only.includes(n));
  const unknown = only.filter((n) => !names.includes(n));
  if (unknown.length || !names.length) { console.error(`No such template in ${root}: ${unknown.join(', ') || '(none found)'}`); process.exit(2); }

  // The examples to check each template against: the folder named, or the one beside the templates.
  let examplesDir = null;
  if (!noExamples) {
    examplesDir = path.resolve(examplesWanted || path.join(root, '..', 'examples'));
    if (!fs.existsSync(examplesDir)) {
      if (examplesWanted) { console.error(`No such folder: ${examplesDir}`); process.exit(2); }
      console.log(`No examples folder beside the templates: the examples check is left out\n`);
      examplesDir = null;
    }
  }
  const isFailed = (r) => Boolean(r.failed || (r.steps.example && !r.steps.example.ok));

  const results = [];
  for (const name of names) {
    const dir = path.join(path.resolve(workDir), 'build', runName, name);
    const logs = path.join(path.resolve(workDir), 'build', runName, `${name}.logs`);
    fs.rmSync(dir, { recursive: true, force: true });
    // The logs of an earlier run of this template are evidence: they are set aside, not deleted.
    if (fs.existsSync(logs)) {
      let n = 1;
      while (fs.existsSync(`${logs}.earlier-${n}`)) n++;
      fs.renameSync(logs, `${logs}.earlier-${n}`);
    }
    fs.mkdirSync(logs, { recursive: true });
    const result = { template: name, packageManager: pm, installArgs, steps: {} };
    results.push(result);
    const fail = (step, reason) => { result.steps[step] = { ok: false, reason }; result.failed = step; };
    try {
      if (examplesDir) {
        const [e] = examples.run({ templatesDir: root, examplesDir, spfxBin: path.resolve(spfxBin), only: [name] });
        const lines = e.error ? [e.error] : e.diffs.map((d) => `${d.file}: ${{ missing: 'the template no longer gives it', extra: 'not in the example', differs: 'differs' }[d.state]}`);
        fs.writeFileSync(path.join(logs, 'example.log'), lines.length ? lines.join('\n') + '\n' : 'The example is what the template gives.\n');
        result.steps.example = lines.length
          ? { ok: false, reason: e.error || `${lines.length} file${lines.length > 1 ? 's' : ''} not as in the example: ${e.diffs.slice(0, 3).map((d) => d.file).join(', ')}${lines.length > 3 ? ', ...' : ''}` }
          : { ok: true };
      }
      const c = spawnSync(process.execPath, [spfxBin, 'create', '--template', name, '--local-source', root, '--target-dir', dir,
        '--library-name', inputs.solutionName, '--component-name', inputs.componentName,
        '--component-description', inputs.componentDescription, '--package-manager', 'none'], { encoding: 'utf8' });
      fs.writeFileSync(path.join(logs, 'create.log'), (c.stdout || '') + (c.stderr || ''));
      if (c.status !== 0) { fail('create', (c.stderr || c.stdout || '').trim().split('\n').slice(-2).join(' | ')); continue; }
      result.steps.create = { ok: true };

      const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
      const nodeRun = spawnSync(...fnm(['node', '-v']), { cwd: dir, encoding: 'utf8', env: childEnv });
      const node = (nodeRun.stdout || '').trim();
      result.engines = pkg.engines && pkg.engines.node;
      if (nodeRun.status !== 0 || !/^v\d+/.test(node)) {
        fail('node', `fnm has no Node for engines.node "${result.engines}": ${(nodeRun.stderr || '').trim().split('\n').pop()}`);
        continue;
      }
      result.node = node;
      const { bin, version } = packageManagerBin(dir, Number(node.slice(1).split('.')[0]));
      result.packageManagerVersion = version;

      let install = run(dir, [...bin, 'install', ...PLAIN_INSTALL_ARGS, ...installArgs], path.join(logs, 'install.log'), INSTALL_TIMEOUT);
      // A registry that could not be reached says nothing about the template: try once more.
      if (!install.ok && !install.timedOut && NETWORK_ERROR.test(install.text)) {
        fs.renameSync(path.join(logs, 'install.log'), path.join(logs, 'install-first-attempt.log'));
        // From scratch: npm accepts a half-filled node_modules, reports success, and leaves packages
        // without their files, which then looks like a template that does not build.
        for (const f of ['node_modules', 'package-lock.json', 'pnpm-lock.yaml']) fs.rmSync(path.join(dir, f), { recursive: true, force: true });
        install = run(dir, [...bin, 'install', ...PLAIN_INSTALL_ARGS, ...installArgs], path.join(logs, 'install.log'), INSTALL_TIMEOUT);
        result.installRetried = true;
      }
      result.steps.install = { ok: install.ok, seconds: install.seconds };
      if (!install.ok) { fail('install', install.timedOut ? `not finished after ${INSTALL_TIMEOUT / 60000} minutes` : (result.installRetried ? 'network error, twice: ' : '') + (errorLines(install.text)[0] || 'non-zero exit')); result.steps.install.seconds = install.seconds; continue; }

      const scripts = pkg.scripts || {};
      if (!scripts.build) { fail('build', 'package.json has no build script'); continue; }
      const build = run(dir, [...bin, 'run', 'build'], path.join(logs, 'build.log'), BUILD_TIMEOUT);
      const buildErrors = errorLines(build.text);
      result.steps.build = { ok: build.ok && !buildErrors.length, seconds: build.seconds, warnings: warningCount(build.text) };
      if (!result.steps.build.ok) { fail('build', build.timedOut ? `not finished after ${BUILD_TIMEOUT / 60000} minutes` : buildErrors[0] || 'non-zero exit'); result.steps.build.seconds = build.seconds; continue; }

      const s = await serve(dir, bin, version, scripts, path.join(logs, 'serve.log'));
      result.steps.serve = s;
      if (!s.ok) result.failed = 'serve';
    } catch (e) {
      fail(result.failed || 'tool', e.message);
    } finally {
      if (!keepNodeModules) fs.rmSync(path.join(dir, 'node_modules'), { recursive: true, force: true });
      const st = result.steps;
      const cell = (k) => (st[k] ? (st[k].ok ? `${k} ok${st[k].seconds !== undefined ? ` ${st[k].seconds}s` : ''}` : `${k} FAILED`) : `${k} -`);
      console.log(`${isFailed(result) ? 'FAIL' : 'ok  '} ${name}  [node ${result.node || '?'}, ${pm} ${result.packageManagerVersion || '?'}]  ${[...(st.example ? ['example'] : []), 'install', 'build', 'serve'].map(cell).join(', ')}`
        + (st.build && st.build.warnings ? `  (${st.build.warnings} build warnings)` : ''));
      if (st.example && !st.example.ok) console.log(`       example: ${st.example.reason}`);
      if (result.failed) console.log(`       ${result.failed}: ${st[result.failed].reason}`);
      if (isFailed(result)) console.log(`       logs: ${logs}`);
    }
  }
  // results.json holds the latest result of every template tested under this name, so a rerun of
  // some templates does not drop the others. What it replaces goes to results.history.jsonl.
  const resultsFile = path.join(path.resolve(workDir), 'build', runName, 'results.json');
  let earlier = [];
  try { earlier = JSON.parse(fs.readFileSync(resultsFile, 'utf8')); } catch (e) { /* first run under this name */ }
  const replaced = earlier.filter((r) => names.includes(r.template));
  if (replaced.length) fs.appendFileSync(path.join(path.dirname(resultsFile), 'results.history.jsonl'), replaced.map((r) => JSON.stringify(r)).join('\n') + '\n');
  const merged = [...earlier.filter((r) => !names.includes(r.template)), ...results].sort((x, y) => x.template.localeCompare(y.template));
  fs.writeFileSync(resultsFile, JSON.stringify(merged, null, 2) + '\n');
  const failed = results.filter(isFailed).length;
  console.log(failed ? `\n${failed} of ${results.length} templates failed with ${runName}` : `\nAll ${results.length} templates ${examplesDir ? 'match their examples, ' : ''}install, build and serve with ${runName}`);
  process.exit(failed ? 1 : 0);
}

withRunLock(main).catch((e) => { console.error(e); process.exit(2); });
