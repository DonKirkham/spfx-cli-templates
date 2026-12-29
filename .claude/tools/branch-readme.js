// Writes the README.md of a version branch: how to create a project from its templates and how to
// install the dependencies with npm or pnpm. The install facts below come from the
// build tests (build-test.js); change them here, not in the branches.
// Usage: node .claude/tools/branch-readme.js [--original=<commit> | --unfixed] <spfxVersion> <templatesDir> > README.md
// <templatesDir>  the original, unfixed templates of the version. When fixes.js has fixes for them
//                 and the version was tested, the README has plain install commands and lists what
//                 was changed. Otherwise it has the install options that the original templates need.
// The tags version/latest and version/next are on a version's own commit, so they have this README too.
// --original      the commit that holds the original templates, for a link to them.
// --unfixed       writes the README of the tag version/<spfxVersion>-original, which has the original
//                 templates of a version that has fixes: the install options and edits that they need.
'use strict';
const fs = require('fs');
const { FIXES, fixesFor, unfixedFor } = require('./fixes');

const REPO = 'https://github.com/DonKirkham/spfx-cli-templates';
const isFlag = (a) => a === '--unfixed' || /^--original=[0-9a-f]{7,40}$/.test(a);
const unfixed = process.argv.includes('--unfixed');
const original = (process.argv.find((a) => a.startsWith('--original=')) || '').slice('--original='.length);
const [version, templatesDir, ...extra] = process.argv.slice(2).filter((a) => !isFlag(a));
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version || '') || !templatesDir || extra.length) {
  console.error('Usage: node .claude/tools/branch-readme.js [--original=<commit> | --unfixed] <spfxVersion> <templatesDir>');
  process.exit(2);
}

const num = (v) => v.split('-')[0].split('.').reduce((n, part) => n * 1000 + Number(part), 0);
const V = num(version);
const between = (from, to) => V >= num(from) && V <= num(to);
const from = (v) => V >= num(v);
const names = fs.readdirSync(templatesDir).filter((n) => fs.existsSync(`${templatesDir}/${n}/template.json`)).sort();
const microsoft = from('1.24.1');

// When the build tests ran. A version from Microsoft that is not listed has not been tested: its
// README says so instead of claiming that a plain install works. Add it here after testing it, and
// any install option or known problem below.
const TESTED = {
  // '1.24.3': 'January 2027',
};
const tested = TESTED[version] || (!from('1.24.3') || version === '1.25.0-beta.0' ? 'December 2026' : undefined);
// Fixed: fixes.js changes these templates, and they were tested with the changes. Then a plain
// install works. Without a test the README keeps the install options of the original templates.
const hasFixes = names.some((n) => fixesFor(version, n, `${templatesDir}/${n}`).length);
const fix = !unfixed && Boolean(tested) && hasFixes;
// Tested, and fixes.js has nothing for the version: its templates are the original ones.
const asIs = !unfixed && Boolean(tested) && !hasFixes;
const code = (list) => list.map((n) => `\`${n}\``).join(', ');
const block = (...lines) => ['```bash', ...lines, '```'].join('\n');
const isReact = (n) => /-react(-|$)/.test(n);

// Groups: templates that share a target, a Node version and install commands.
// From 1.24.0 the newest Node that the templates allow, which is the one fnm picks.
const newestNode = () => Math.max(...fs.readFileSync(`${templatesDir}/webpart-minimal/package.json`, 'utf8').match(/"node":\s*"([^"]*)"/)[1].match(/>=\s*(\d+)/g).map((x) => Number(x.replace(/\D/g, ''))));
const spoNode = from('1.24.0') ? newestNode() : from('1.21.0') ? 22 : from('1.18.0') ? 18 : from('1.15.0') ? 16 : from('1.12.1') ? 14
  : from('1.12.0') ? 12 : from('1.8.2') ? 10 : from('1.4.1') ? 8 : 6;
const groups = [
  { title: 'SharePoint Online', node: spoNode, spo: true, names: names.filter((n) => !/-onprem(19)?$/.test(n)) },
  { title: 'SharePoint 2019', node: 8, names: names.filter((n) => n.endsWith('-onprem19')) },
  { title: 'SharePoint 2016', node: 6, names: names.filter((n) => n.endsWith('-onprem')) }
].filter((g) => g.names.length);

// Each function returns parts: { only?: template names, text, commands? }. A part without `only`
// covers the templates that no other part of the same group names.
const BEFORE = [['1.17.0', '1.17.4', '2026-07-01'], ['1.16.0', '1.16.1', '2023-05-01'], ['1.15.0', '1.15.0', '2023-05-01'],
  ['1.12.0', '1.12.0', '2021-04-15'], ['1.11.0', '1.11.0', '2020-09-01'], ['1.10.0', '1.10.0', '2020-02-15'],
  ['1.9.1', '1.9.1', '2019-10-01'], ['1.8.2', '1.8.2', '2019-06-15']];
const before = (BEFORE.find(([a, b]) => between(a, b)) || [])[2];
const CACHE = '--cache=../npm-cache-empty';
const PLAIN = tested ? 'Nothing extra is needed:' : 'Not tested for this version yet. Start with a plain install:';

function npm(g) {
  if (fix || !g.spo || !before) return [{ text: PLAIN, commands: ['npm install'] }];
  const npm6 = g.node <= 14;
  return [{
    text: `Add a date, so that npm ignores packages published later. Newer ones break the build.${npm6
      ? ' The cache folder must be empty or not exist yet: npm 6 ignores the date for packages it has already cached.' : ''}`,
    commands: [`npm install --before=${before}${npm6 ? ` ${CACHE}` : ''}`]
  }];
}

const pnpmMajor = require('./lib').pnpmMajorFor;
function pnpm(g) {
  const hoist = (...p) => p.map((x) => `"--config.public-hoist-pattern=${x}"`).join(' ');
  const PARSER = '@typescript-eslint/parser', FABRIC = 'office-ui-fabric-core', BASE = '@microsoft/sp-component-base', FLUENT = '@fluentui/react';
  const TIME = '"--config.resolution-mode=time-based"';
  const flatten = [{ text: 'Put all packages at the top level, as npm does:', commands: ['pnpm install --shamefully-flatten'] }];
  const options = (text, ...args) => [{ text, commands: [`pnpm install ${args.join(' ')}`] }];
  const HOIST = 'Make packages that the project uses without listing them available at the top level:';
  const BOTH = 'Choose package versions by date, and make packages that the project uses without listing them available at the top level:';
  if (fix) return [{ text: PLAIN, commands: ['pnpm install'] }];
  // With pnpm 11, `pnpm run` first compares node_modules with the settings files, and installs again
  // without the options that were given to `pnpm install`. `npm run` does not.
  const NPM_RUN = ' Afterwards use `npm run`, as below, not `pnpm run`, which installs again without these options.';
  if (from('1.22.0')) {
    const parts = [{ text: PLAIN, commands: ['pnpm install'] }];
    if (version === '1.24.0') parts.push({ only: ['webpart-react'], text: `Use the hoisted layout.${NPM_RUN}`, commands: ['pnpm install "--config.node-linker=hoisted"'] });
    // pnpm 11 stops on an install script that nobody has allowed or refused. swiper, which the
    // adaptive card extensions use, has one that only prints a message. Tested on 1.24.2.
    parts.push({ only: names.filter((n) => n.startsWith('ace-')), text: 'pnpm stops because the `swiper` package has an install script that was not approved; the script only prints a message. Let the install go on without it:', commands: ['pnpm install "--config.strict-dep-builds=false"'] });
    return parts;
  }
  // es5-ext, and swiper in the adaptive card extensions, have install scripts that only print a message.
  if (from('1.21.0')) return options(`Make packages that the project uses without listing them available at the top level, and let the install go on without install scripts that were not approved; the ones here only print a message.${NPM_RUN}`,
    hoist(PARSER, FABRIC), '"--config.strict-dep-builds=false"');
  if (from('1.18.0')) return options(HOIST, hoist(PARSER, FABRIC));
  if (from('1.17.2')) return options(BOTH, TIME, hoist(PARSER, FABRIC));
  if (from('1.16.0')) return options(BOTH, TIME, hoist(PARSER, FABRIC, BASE, FLUENT));
  if (from('1.15.2')) return options(BOTH, TIME, hoist(PARSER, FABRIC, BASE));
  if (from('1.14.0')) return options(BOTH, TIME, hoist(FABRIC, BASE));
  if (!g.spo) return flatten;
  if (from('1.12.1')) return options(BOTH, TIME, hoist(FABRIC));
  const twoSteps = {
    text: `pnpm ${pnpmMajor(g.node)} cannot choose package versions by date, and pnpm 7 does not run on Node ${g.node}. So pnpm 7 writes the lock file under Node 14 (\`fnm install 14\`), and pnpm ${pnpmMajor(g.node)} installs from it:`,
    commands: [`fnm exec --using=14 -- npx pnpm@7 install --lockfile-only ${TIME}`, `pnpm install ${hoist(FABRIC)}`]
  };
  if (from('1.9.1')) return [twoSteps];
  if (from('1.8.2')) return [{ text: PLAIN, commands: ['pnpm install'] }, { only: ['webpart-react', 'extension-fieldcustomizer-react'], ...twoSteps }];
  if (between('1.5.0', '1.5.1')) return [{ text: PLAIN, commands: ['pnpm install'] }];
  return flatten;
}

// Edits a user has to make in the created project. `component` is Hello World, as in the steps.
const edits = [];
const src = 'src/webparts/helloWorld';
if (!fix && between('1.0.0', '1.0.2')) {
  const add = (template, pkgs) => edits.push({
    names: [template],
    text: `The project does not list the packages of its framework. In \`package.json\`, add them to \`dependencies\`:`,
    diff: [' "dependencies": {', ...pkgs.map(([n, v]) => `+  "${n}": "${v}",`)]
  });
  add('webpart-knockout', [['knockout', '3.4.0'], ['@types/knockout', '3.4.39']]);
  add('webpart-react', [['react', '15.4.2'], ['react-dom', '15.4.2'], ['@types/react', '0.14.46'], ['@types/react-dom', '0.14.18'],
    ['@types/react-addons-shallow-compare', '0.14.17'], ['@types/react-addons-update', '0.14.14'], ['@types/react-addons-test-utils', '0.14.15']]);
}
if (!fix && between('1.3.0', '1.3.1')) edits.push({
  names: ['webpart-react-onprem'],
  text: 'The TypeScript version for SharePoint 2016 cannot read the listed `@types/react`. In `package.json`:',
  diff: ['-    "@types/react": "15.0.38",', '+    "@types/react": "0.14.46",']
});
if (!fix && version === '1.3.0') edits.push({
  names: ['webpart-knockout', 'webpart-knockout-onprem'],
  text: `The code imports a file that does not exist. In \`${src}/HelloWorldViewModel.ts\`:`,
  diff: ["-import { IHelloWorldWebPartProps } from './IHelloWorldWebPartProps';", "+import { IHelloWorldWebPartProps } from './HelloWorldWebPart';"]
});
if (!fix && version === '1.8.0') edits.push({
  names: names.filter((n) => /^webpart-.*-onprem(19)?$/.test(n)),
  text: `The code imports a package that the project does not list, and the manifest has a property that on-premises SharePoint does not accept. In \`${src}/HelloWorldWebPart.ts\`:`,
  diff: ["-import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';", ' import {', '+  BaseClientSideWebPart,', '   IPropertyPaneConfiguration,',
    '   PropertyPaneTextField', "-} from '@microsoft/sp-property-pane';", "+} from '@microsoft/sp-webpart-base';"],
  text2: `In \`${src}/HelloWorldWebPart.manifest.json\`, remove this line:`,
  diff2: ['-  "supportedHosts": ["SharePointWebPart"],']
});

// On fixed templates, what still fails comes from fixes.js, and so does the list of changes.
const broken = fix ? unfixedFor(version, names).map((u) => u.text) : [];
const changes = [];   // { id, why, managers, names, package, lines, edits }: templates with the same change share one
if (fix) for (const n of names) for (const f of fixesFor(version, n, `${templatesDir}/${n}`)) {
  const key = JSON.stringify([f.id, f.package, f.lines, f.edits]);
  const same = changes.find((c) => c.key === key);
  if (same) same.names.push(n); else changes.push({ ...f, key, names: [n] });
}
const order = (c) => FIXES.findIndex((f) => f.id === c.id);
changes.sort((a, b) => order(a) - order(b));
if (!fix && between('1.11.0', '1.15.2')) broken.push('`extension-search-query-modifier` does not build with npm or pnpm. Its package `@microsoft/sp-search-extensibility` exports the types it needs only in its beta typings.');

const heft = from('1.22.0');
const node6 = groups.some((g) => g.node === 6);
const out = [];
const p = (...s) => out.push(...s, '');

function installSection(tool, partsOf) {
  const byGroup = groups.map((g) => ({ g, parts: partsOf(g).filter((x) => !x.only || x.only.length) }));
  const shapes = new Set(byGroup.map((x) => JSON.stringify(x.parts)));
  const print = ({ parts }) => {
    const special = parts.filter((x) => x.only);
    for (const part of [...special, ...parts.filter((x) => !x.only)]) {
      if (special.length) p(part.only ? `**For ${code(part.only)}**` : '**For the other templates**');
      p(part.text); p(block(...part.commands)); if (part.after) p(part.after);
    }
  };
  p(`### ${tool}`);
  if (tool === 'pnpm') {
    const majors = [...new Set(groups.map((g) => g.node))].map((n) => `\`npm install -g pnpm@${pnpmMajor(n)}\`${groups.length > 1 ? ` on Node ${n}` : ''}`);
    p(`Install pnpm once, in a version that runs on the project's Node: ${majors.join(', ')}.`);
  }
  if (shapes.size === 1) return print(byGroup[0]);
  // Targets with the same instructions share one heading.
  const merged = [];
  for (const x of byGroup) {
    const same = merged.find((m) => JSON.stringify(m.parts) === JSON.stringify(x.parts));
    if (same) same.titles.push(x.g.title); else merged.push({ titles: [x.g.title], parts: x.parts });
  }
  for (const m of merged) { p(`#### ${m.titles.join(' and ')}`); print(m); }
}

const example = names.includes('webpart-react') ? 'webpart-react' : names[0];
p(unfixed ? `# SPFx ${version} original templates` : `# SPFx ${version} templates`);
if (unfixed) p(`**These are the templates without the fixes**, as ${from('1.24.1') ? 'Microsoft published them' : "Microsoft's generator created them"}. Some need an install option or an edit, which are given below. For templates where a plain \`npm install\` or \`pnpm install\` works, use [version/${version}](${REPO}/tree/version/${version}): \`--spfx-version ${version}\`.`);
p(`Templates for creating SharePoint Framework ${version} projects with [\`@microsoft/spfx-cli\`](https://www.npmjs.com/package/@microsoft/spfx-cli). For other versions, see the [main branch](${REPO}).`);
const source = microsoft ? "Microsoft's templates" : "what Microsoft's generator creates";
if (fix) p(`These templates are changed from ${source} so that a plain \`npm install\` or \`pnpm install\` works. See [What was changed](#what-was-changed).`);
if (asIs) p(`These templates are not changed from ${source}: no change is needed for this version. See [What was changed](#what-was-changed).`);
p('## Templates');
if (groups.length === 1) p(...names.map((n) => `- \`${n}\``));
else {
  p('| Target | Node | Templates |\n|---|---|---|\n' + groups.map((g) => `| ${g.title} | ${g.node} | ${code(g.names)} |`).join('\n'));
}
p('## Set up once');
// The Node majors the CLI runs on (its engines.node: >=22.14.0 <23, >=24.12.0 <25, >=26 <27).
// When the projects run on one of them, one Node serves both and nothing has to be switched.
const CLI_NODES = [22, 24, 26];
const projectNodes = [...new Set(groups.map((g) => g.node))];
const oneNode = projectNodes.length === 1 && CLI_NODES.includes(projectNodes[0]) ? projectNodes[0] : undefined;
const FNM = 'These steps use [fnm](https://github.com/Schniz/fnm)';
if (oneNode) {
  p(`The CLI and these projects run on the same Node version. The CLI needs Node 22.14, 24.12 or 26, or a later release of one of those three; these projects ${tested ? 'are tested on' : 'need'} Node ${oneNode}. ${FNM}; other version managers work too.`);
  p('1. Install fnm and [set up your shell](https://github.com/Schniz/fnm#shell-setup) with `--use-on-cd`, so that fnm selects the Node version a project asks for.');
  p('2. Install Node, and the CLI:');
  p(block(`fnm install ${oneNode}`, `fnm default ${oneNode}`, `fnm use ${oneNode}`, 'npm install -g @microsoft/spfx-cli'));
} else {
  p(`The CLI and the projects it creates need different Node versions here. The CLI needs Node 22.14, 24.12 or 26, or a later release of one of those three; these projects ${tested ? 'are tested on' : 'need'} Node ${projectNodes.join(', ').replace(/, (\d+)$/, ' and $1')}. ${FNM} to switch; other version managers work too.`);
  p('1. Install fnm and [set up your shell](https://github.com/Schniz/fnm#shell-setup) with `--use-on-cd`, so that fnm selects the Node version a project asks for.');
  p('2. Install Node for the CLI, and the CLI itself:');
  p(block('fnm install 24', 'fnm default 24', 'fnm use 24', 'npm install -g @microsoft/spfx-cli'));
  p('3. Install Node for the projects:');
  p(block(...projectNodes.map((n) => `fnm install ${n}`)));
}
if (node6) {
  p('4. Node 6 comes with an npm that cannot unpack some of the packages. Replace it:');
  p(block('fnm exec --using=6 -- npm install -g npm@6.14.18'));
}
p('## Create a project');
p('Run this in a folder that is not inside another project:');
p(block(`spfx create --template-url ${REPO} --spfx-version ${version}${unfixed ? '-original' : ''} --template ${example} --component-name "Hello World"`, 'cd hello-world'));
if (oneNode) p('Put the name of the template you want after `--template`.');
else {
  p(`Put the name of the template you want after \`--template\`. Leave out \`--package-manager\`: with it, the CLI installs under its own Node version, not the project's.`);
  p('Check with `node -v` that fnm has switched to the project\'s Node version.');
}
if (version === '1.4.1' && !fix) p('**For the SharePoint 2016 templates, run `fnm use 6` first.** Their `engines.node` also allows Node 8, and fnm picks that when it is installed. On Node 8 they build, but the local server does not answer.');
if (!fix) p('## Edit the project first');
if (fix) { /* nothing to edit: the fixes are in the templates */ } else if (!edits.length) p(tested ? 'Nothing needs to be changed in the created project.' : 'No change is known to be needed. These templates have not been tested here yet.');
else {
  const rest = names.filter((n) => !edits.some((e) => e.names.includes(n)));
  p(`${edits.length === 1 && edits[0].names.length === 1 ? 'One template does' : 'These templates do'} not build as created. Make the change below before you install. The names are those of a component called Hello World.`);
  for (const e of edits) {
    p(`**${code(e.names)}**`);
    p(e.text); p(['```diff', ...e.diff, '```'].join('\n'));
    if (e.text2) { p(e.text2); p(['```diff', ...e.diff2, '```'].join('\n')); }
  }
  if (rest.length) p('The other templates need no change.');
}
p('## Install the dependencies');
p((fix ? 'Use npm or pnpm. No options are needed.' : 'Use npm or pnpm.') + (broken.length ? ' See also [Known problems](#known-problems).' : ''));
installSection('npm', npm); installSection('pnpm', pnpm);
p('## Build and run');
const trust = heft ? 'npx heft trust-dev-cert' : 'npx gulp trust-dev-cert', serve = heft ? 'npm start' : 'npx gulp serve';
p(block('npm run build', `${trust}   # once per machine`, serve));
if (node6) p(`On Node 6, \`npx\` does not work. Use \`node node_modules/gulp/bin/gulp.js\` in place of \`npx gulp\`.`);
if (broken.length) { p('## Known problems'); p(...broken.map((b) => `- ${b}`)); }
if (asIs) {
  p('## What was changed');
  p(`Nothing. These are ${source} as they are, and no change to them is needed${edits.length ? ' beyond the edit above' : ''}: every template installs, builds and serves with the commands above. The tag [version/${version}-original](${REPO}/tree/version/${version}-original) is on the same templates.`);
}
if (fix) {
  const fence = (lang, lines) => ['```' + lang, ...lines, '```'].join('\n');
  p('## What was changed');
  if (!changes.length) p('Nothing.');
  else p(`Compared with ${source}. A file that is not named here is unchanged. The changes are kept in [\`fixes.js\`](${REPO}/blob/main/.claude/tools/fixes.js).`
    + (original ? ` The templates without these changes are at the tag [version/${version}-original](${REPO}/tree/version/${version}-original): use \`--spfx-version ${version}-original\`.` : ''));
  for (const c of changes) {
    p(`**${c.names.length === names.length ? 'All templates' : code(c.names)}**${c.managers.length && c.managers.length < 2 ? `, for ${c.managers.join(' and ')}` : ''}`);
    p(c.why);
    if (c.package) p('In `package.json`:', fence('json', JSON.stringify(c.package, null, 2).split('\n')));
    for (const [file, lines] of Object.entries(c.lines || {})) p(`In \`${file}\`:`, fence(file.endsWith('.yaml') ? 'yaml' : 'ini', lines));
    for (const e of c.edits || []) p(`In \`${e.file}\`:`, fence('diff', [...e.from.split('\n').map((l) => `-${l}`), ...e.to.split('\n').map((l) => `+${l}`)]));
  }
  const untouched = names.filter((n) => !changes.some((c) => c.names.includes(n)));
  if (changes.length && untouched.length) p(`Not changed: ${code(untouched)}.`);
}
p('## How this was tested');
if (!tested) p('These templates have not been tested here yet.');
if (tested) p(`Every template was tested with npm and pnpm in ${tested}, on Linux: created, installed, built and served.`
  + (edits.length ? ' The templates that need an edit were tested with the edit made.' : '')
  + ' Newer releases of a dependency can change the result, so commit the lock file you get.');
if (microsoft && fix) p('Apart from the changes above, the templates are copies of the ones Microsoft publishes in [SharePoint/spfx](https://github.com/SharePoint/spfx).');
else if (microsoft) p('The templates are unchanged copies of the ones Microsoft publishes in [SharePoint/spfx](https://github.com/SharePoint/spfx).');
else p(`The original templates were made from the output of Microsoft's Yeoman generator, \`@microsoft/generator-sharepoint@${version}\`. How, and where they differ from that output, is in [docs/HowWeBuiltThis.md](${REPO}/blob/main/docs/HowWeBuiltThis.md).`);
process.stdout.write(out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n');
