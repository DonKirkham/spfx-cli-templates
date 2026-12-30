// Writes the first README.md of a version: how to create a project from its templates, how to install
// the dependencies with npm or pnpm, and where the templates came from. sync-microsoft.js runs it once,
// when it copies a new version from Microsoft's repo. After that the README belongs to the branch: a
// pull request that tests or fixes the version edits it there, and nothing writes it again.
// Usage: node .claude/tools/branch-readme.js [--upstream-branch=<name> --upstream-commit=<sha>] <spfxVersion> <templatesDir> > README.md
// <templatesDir>       the templates of the version, as Microsoft published them
// --upstream-branch    the branch of SharePoint/spfx that they were copied from, and
// --upstream-commit    its commit, for the line that says where the templates came from
'use strict';
const fs = require('fs');
const { pnpmMajorFor } = require('./lib');

const REPO = 'https://github.com/DonKirkham/spfx-cli-templates';
const UPSTREAM = 'https://github.com/SharePoint/spfx';
const value = (name) => (process.argv.find((a) => a.startsWith(`--${name}=`)) || '').slice(name.length + 3);
const upstreamBranch = value('upstream-branch'), upstreamCommit = value('upstream-commit');
const [version, templatesDir, ...extra] = process.argv.slice(2).filter((a) => !/^--upstream-(branch|commit)=/.test(a));
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version || '') || !templatesDir || extra.length || Boolean(upstreamBranch) !== Boolean(upstreamCommit)
  || (upstreamCommit && !/^[0-9a-f]{7,40}$/.test(upstreamCommit))) {
  console.error('Usage: node .claude/tools/branch-readme.js [--upstream-branch=<name> --upstream-commit=<sha>] <spfxVersion> <templatesDir>');
  process.exit(2);
}

const names = fs.readdirSync(templatesDir).filter((n) => fs.existsSync(`${templatesDir}/${n}/template.json`)).sort();
if (!names.length) { console.error(`No templates in ${templatesDir}`); process.exit(2); }
const code = (list) => list.map((n) => `\`${n}\``).join(', ');
const block = (...lines) => ['```bash', ...lines, '```'].join('\n');

// The newest Node that the templates allow, which is the one fnm picks.
const engines = JSON.parse(fs.readFileSync(`${templatesDir}/${names.includes('webpart-minimal') ? 'webpart-minimal' : names[0]}/package.json`, 'utf8')).engines;
const node = Math.max(...((engines && engines.node) || '').split('||').map((r) => Number((r.match(/>=\s*(\d+)/) || [])[1] || 0)));
if (!node) { console.error('The templates name no Node version in engines.node'); process.exit(2); }
// The Node majors the CLI runs on (its engines.node: >=22.14.0 <23, >=24.12.0 <25, >=26 <27).
// When the projects run on one of them, one Node serves both and nothing has to be switched.
const CLI_NODES = [22, 24, 26];
const oneNode = CLI_NODES.includes(node);

const PLAIN = 'Not tested for this version yet. Start with a plain install:';
const ace = names.filter((n) => n.startsWith('ace-'));
const example = names.includes('webpart-react') ? 'webpart-react' : names[0];
const out = [];
const p = (...s) => out.push(...s, '');

p(`# SPFx ${version} templates`);
p(`Templates for creating SharePoint Framework ${version} projects with [\`@microsoft/spfx-cli\`](https://www.npmjs.com/package/@microsoft/spfx-cli). For other versions, see the [main branch](${REPO}).`);
p('## Templates');
p(...names.map((n) => `- \`${n}\``));

p('## Set up once');
const FNM = 'These steps use [fnm](https://github.com/Schniz/fnm)';
const CLI_NEEDS = 'The CLI needs Node 22.14, 24.12 or 26, or a later release of one of those three';
p(oneNode ? `The CLI and these projects run on the same Node version. ${CLI_NEEDS}; these projects need Node ${node}. ${FNM}; other version managers work too.`
  : `The CLI and the projects it creates need different Node versions here. ${CLI_NEEDS}; these projects need Node ${node}. ${FNM} to switch; other version managers work too.`);
p('1. Install fnm and [set up your shell](https://github.com/Schniz/fnm#shell-setup) with `--use-on-cd`, so that fnm selects the Node version a project asks for.');
if (oneNode) {
  p('2. Install Node, and the CLI:');
  p(block(`fnm install ${node}`, `fnm default ${node}`, `fnm use ${node}`, 'npm install -g @microsoft/spfx-cli'));
} else {
  p('2. Install Node for the CLI, and the CLI itself:');
  p(block('fnm install 24', 'fnm default 24', 'fnm use 24', 'npm install -g @microsoft/spfx-cli'));
  p('3. Install Node for the projects:');
  p(block(`fnm install ${node}`));
}

p('## Create a project');
p('Run this in a folder that is not inside another project:');
p(block(`spfx create --template-url ${REPO} --spfx-version ${version} --template ${example} --component-name "Hello World"`, 'cd hello-world'));
if (oneNode) p('Put the name of the template you want after `--template`.');
else {
  p(`Put the name of the template you want after \`--template\`. Leave out \`--package-manager\`: with it, the CLI installs under its own Node version, not the project's.`);
  p('Check with `node -v` that fnm has switched to the project\'s Node version.');
}

p('## Edit the project first');
p('No change is known to be needed. These templates have not been tested here yet.');

p('## Install the dependencies');
p('Use npm or pnpm.');
p('### npm');
p(PLAIN); p(block('npm install'));
p('### pnpm');
p(`Install pnpm once, in a version that runs on the project's Node: \`npm install -g pnpm@${pnpmMajorFor(node)}\`.`);
// pnpm 11 stops on an install script that nobody has allowed or refused. swiper, which the adaptive
// card extensions use, has one that only prints a message. Found on 1.24.2, and true since 1.22.0.
if (ace.length && pnpmMajorFor(node) >= 11) {
  p(`**For ${code(ace)}**`);
  p('pnpm stops because the `swiper` package has an install script that was not approved; the script only prints a message. Let the install go on without it:');
  p(block('pnpm install "--config.strict-dep-builds=false"'));
  if (ace.length < names.length) p('**For the other templates**');
}
if (!(ace.length && pnpmMajorFor(node) >= 11) || ace.length < names.length) { p(PLAIN); p(block('pnpm install')); }

p('## Build and run');
p(block('npm run build', 'npx heft trust-dev-cert   # once per machine', 'npm start'));

p('## What was changed');
p(`Nothing. These are Microsoft's templates as they are. The tag [version/${version}-original](${REPO}/tree/version/${version}-original) is on the same templates, and stays on them when a change is made here.`);

p('## How this was tested');
p('These templates have not been tested here yet.');
p(upstreamCommit
  ? `The templates are unchanged copies of the ones Microsoft publishes in [SharePoint/spfx](${UPSTREAM}): its \`templates/\` folder on the branch \`${upstreamBranch}\`, at commit [\`${upstreamCommit.slice(0, 7)}\`](${UPSTREAM}/commit/${upstreamCommit}).`
  : `The templates are unchanged copies of the ones Microsoft publishes in [SharePoint/spfx](${UPSTREAM}).`);
process.stdout.write(out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n');
