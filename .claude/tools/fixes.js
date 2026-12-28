// The fixes that turn the original templates of a version into the ones on version/X.Y.Z, as data.
// Everything else reads this file: apply-fixes.js makes the changes, verify-fix.js proves that a
// fixed template differs from the original by nothing else, branch-readme.js lists them for
// the user, and publish-version.js publishes the branch.
//
// A fix:
//   id         short name, used in tool output and commit messages
//   versions   'X.Y.Z', a range 'X.Y.Z to X.Y.Z' with both ends included, or several of either with
//              commas between them. A prerelease counts as its release.
//   templates  which templates: an array of names, a RegExp on the name, or (t) => boolean.
//              Left out: every template of those versions.
//   managers   the package managers the fix is for: 'npm', 'pnpm' or both. For the README.
//   why        one or two sentences for the user: what went wrong, and what the change does.
//   package    an object merged into package.json, or (t) => such an object, or nothing to skip.
//              Objects merge key by key; a new key goes last; null removes a key.
//   lines      { file: [line, ...] }: lines that the file must have, for .npmrc and
//              pnpm-workspace.yaml, or (t) => such an object, or nothing to skip. The file is
//              created when the template has none.
//   edits      [{ file, from, to }], or (t) => such a list: `from` must occur exactly once in the file. Write both with \n;
//              the file's own line endings are kept. Paths are template paths, placeholders and all.
// A function gets t = { version, name, dir, pkg }: the template's folder in the original templates,
// and its package.json as the fixes listed before this one have left it. So the order matters:
// fixes are applied in the order they are listed.
//
// UNFIXED lists what still fails with the fixes applied: { versions, templates, managers, text }.
// The README shows `text` under "Known problems".
//
// Rules learnt in the pilot:
// - pnpm 11, which runs on Node 22 and later, no longer reads the "pnpm" field of package.json. The
//   versions that allow those Nodes need their overrides in pnpm-workspace.yaml.
// - npm 6 (Node 14 and older) has no `overrides`: pin the package in `dependencies` there.
'use strict';
const fs = require('fs');
const path = require('path');

const deps = (pkg) => ({ ...pkg.dependencies, ...pkg.devDependencies });
// The newest Node major that the template's engines.node allows: the one fnm selects.
const node = (pkg) => Math.max(...((pkg.engines && pkg.engines.node) || '').split('||').map((r) => Number((r.match(/>=\s*(\d+)/) || [])[1] || 0)));
// pnpm 2 and 3, which run on Node 6 and 8, know neither `pnpm.overrides` nor hoisting patterns.
const oldPnpm = (pkg) => node(pkg) <= 8;
function files(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) files(path.join(dir, e.name), out); else out.push(path.join(dir, e.name));
  }
  return out;
}
const sassImportsFabricCore = (dir) => files(dir).some((f) => f.endsWith('.scss') && /SPFabricCore|office-ui-fabric-core/.test(fs.readFileSync(f, 'utf8')));

// The typings file of @microsoft/sp-search-extensibility that has everything, from 1.13.0 to 1.15.2.
const SEARCH_BETA = 'dist/index-internal-beta.d.ts';

const FIXES = [
  // ---- Faults in the templates themselves ----
  {
    id: 'sp2016-react-types',
    versions: '1.3.0 to 1.3.1',
    templates: ['webpart-react-onprem'],
    managers: ['npm', 'pnpm'],
    why: 'The TypeScript version for SharePoint 2016 cannot read the `@types/react` that the generator listed. The version that the 1.3.2 generator lists is used.',
    package: { dependencies: { '@types/react': '0.14.46' } }
  },
  {
    id: 'knockout-props-import',
    versions: '1.3.0',
    templates: ['webpart-knockout', 'webpart-knockout-onprem'],
    managers: ['npm', 'pnpm'],
    why: 'The view model imported a file that the generator does not create. It now imports from the web part, as in 1.3.1.',
    edits: [{
      file: 'src/webparts/{componentName.camel}/{componentName.pascal}ViewModel.ts',
      from: "import { I<%= componentName.pascal %>WebPartProps } from './I<%= componentName.pascal %>WebPartProps';",
      to: "import { I<%= componentName.pascal %>WebPartProps } from './<%= componentName.pascal %>WebPart';"
    }]
  },

  {
    id: 'onprem-web-part-base',
    versions: '1.8.0',
    templates: /^webpart-.*-onprem(19)?$/,
    managers: ['npm', 'pnpm'],
    why: 'The code imported from `@microsoft/sp-property-pane`, which does not exist for on-premises SharePoint, and the manifest had a property that its schema does not allow. The imports now come from `@microsoft/sp-webpart-base` and the property is gone, as in 1.8.1.',
    edits: [{
      file: 'src/webparts/{componentName.camel}/{componentName.pascal}WebPart.ts',
      from: "import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';\nimport {\n  IPropertyPaneConfiguration,\n  PropertyPaneTextField\n} from '@microsoft/sp-property-pane';",
      to: "import {\n  BaseClientSideWebPart,\n  IPropertyPaneConfiguration,\n  PropertyPaneTextField\n} from '@microsoft/sp-webpart-base';"
    }, {
      file: 'src/webparts/{componentName.camel}/{componentName.pascal}WebPart.manifest.json',
      from: '  "requiresCustomScript": false,\n  "supportedHosts": ["SharePointWebPart"],',
      to: '  "requiresCustomScript": false,'
    }]
  },
  {
    id: 'onprem-node-6',
    versions: '1.4.1',
    templates: /-onprem$/,
    managers: ['npm', 'pnpm'],
    why: 'The project allowed Node 8, where the local server for SharePoint 2016 starts but does not answer. It now allows Node 6 only, as on later versions.',
    package: { engines: { node: '>=6.9.1 <7.0.0' } }
  },
  {
    id: 'framework-packages',
    versions: '1.0.0 to 1.0.2',
    templates: ['webpart-knockout', 'webpart-react'],
    managers: ['npm', 'pnpm'],
    why: 'The project did not list the packages of its framework. The generator adds them with a separate install, which was skipped when the templates were made. They are now listed, in the versions that the generator installs.',
    package: (t) => ({
      dependencies: t.name === 'webpart-knockout' ? { knockout: '3.4.0', '@types/knockout': '3.4.39' } : {
        react: '15.4.2', 'react-dom': '15.4.2', '@types/react': '0.14.46', '@types/react-dom': '0.14.18',
        '@types/react-addons-shallow-compare': '0.14.17', '@types/react-addons-update': '0.14.14', '@types/react-addons-test-utils': '0.14.15'
      }
    })
  },
  {
    id: 'search-typings',
    versions: '1.11.0 to 1.15.2',
    templates: ['extension-search-query-modifier'],
    managers: ['npm', 'pnpm'],
    why: 'The build could not find `BaseSearchQueryModifier`, `IQuery` and `SearchQueryScenario`. The typings file that `@microsoft/sp-search-extensibility` names in its `package.json` leaves them out, but the package has a second typings file with them. `tsconfig.json` now points TypeScript at that file. The code that runs is the same.',
    edits: (t) => [{
      file: 'tsconfig.json',
      from: '    "moduleResolution": "node",\n',
      to: '    "moduleResolution": "node",\n    "baseUrl": ".",\n    "paths": {\n      "@microsoft/sp-search-extensibility": [\n'
        + `        "node_modules/@microsoft/sp-search-extensibility/${{ '1.11.0': 'lib/index.d.ts', '1.12.0': 'lib/index.d.ts', '1.12.1': 'lib/index.d.ts', '1.13.0': SEARCH_BETA, '1.13.1': SEARCH_BETA, '1.14.0': SEARCH_BETA, '1.15.0': SEARCH_BETA, '1.15.2': SEARCH_BETA }[t.version]}"\n      ]\n    },\n`
    }]
  },

  // ---- Packages that have to be held back ----
  {
    id: 'one-react',
    versions: '1.24.0',
    templates: ['webpart-react'],
    managers: ['pnpm'],
    why: 'The build failed because pnpm installed two copies of `@microsoft/sp-core-library`: one for the React 18 of the project and one for the React 17 that `@microsoft/sp-webpart-base` lists. TypeScript treats their types as different. Every package now gets the React version of the project.',
    lines: { 'pnpm-workspace.yaml': ['overrides:', '  react: 18.3.1', '  react-dom: 18.3.1'] }
  },
  {
    id: 'lint-typescript',
    versions: '1.16.0 to 1.17.4',
    managers: ['npm'],
    why: 'Lint crashed. A nested `@rushstack/eslint-config` asks for a newer TypeScript than the project has, so npm 7 and later installed the newest TypeScript for it, which the lint plugin cannot use. An `overrides` entry gives it the TypeScript of the project, as pnpm does.',
    // The version is written out: on 1.16.0 npm 8.19.4 stops with "Unable to resolve reference
    // $typescript", although the project lists it. 1.17.4 was published with the reference, and works.
    package: (t) => ({ overrides: { '@rushstack/eslint-config': { typescript: t.version === '1.17.4' ? '$typescript' : deps(t.pkg).typescript } } })
  },
  {
    id: 'lint-typescript-listed',
    versions: '1.15.0',
    managers: ['npm', 'pnpm'],
    why: 'Lint crashed. `@rushstack/eslint-config` accepts any newer TypeScript, and the project listed none, so the newest was installed, which the lint plugin cannot use. The project now lists the TypeScript of its compiler package, as the 1.15.2 templates do.',
    package: { devDependencies: { typescript: '4.5.5' } }
  },
  {
    id: 'lint-eslint',
    versions: '1.15.0, 1.16.0 to 1.16.1',
    managers: ['npm', 'pnpm'],
    why: 'Lint crashed. The compiler package runs ESLint 8.7.0, but the project listed no `eslint`, so the newest 8.x was installed beside it, and its rules do not work in 8.7.0. The project now lists `eslint` 8.7.0, as the templates of 1.15.2 and 1.17 do.',
    package: { devDependencies: { eslint: '8.7.0' } }
  },
  {
    id: 'sax-1',
    versions: '1.15.0 to 1.17.4',
    managers: ['npm', 'pnpm'],
    why: '`gulp` crashed before any task ran. `xml2js` accepts any `sax`, and `sax` 2 needs Node 22. Every package is given `sax` 1.8.1, which the other packages that use `sax` already had.',
    package: { overrides: { sax: '1.8.1' }, pnpm: { overrides: { sax: '1.8.1' } } }
  },
  {
    id: 'sax-1-node-14',
    versions: '1.12.1 to 1.14.0',
    templates: (t) => !oldPnpm(t.pkg),
    managers: ['pnpm'],
    why: '`gulp` crashed before any task ran. `xml2js` accepts any `sax`, and Node 14 cannot read the code of `sax` 2. Every package is given `sax` 1.8.1, the version that npm chooses.',
    package: { pnpm: { overrides: { sax: '1.8.1' } } }
  },
  {
    id: 'azure-for-node-12',
    versions: '1.12.0',
    templates: (t) => !oldPnpm(t.pkg),
    managers: ['npm', 'pnpm'],
    why: '`gulp` crashed before any task ran. The build tools accept any 1.x of three Azure packages, and their newer releases do not run on Node 12. They are held at the versions from the time of this SPFx version. They are listed in `dependencies` because npm 6 has no `overrides`.',
    package: { dependencies: { '@azure/core-auth': '1.3.0', '@azure/core-paging': '1.1.3', '@azure/logger': '1.0.2' }, pnpm: { overrides: { '@azure/core-auth': '1.3.0', '@azure/core-paging': '1.1.3', '@azure/logger': '1.0.2' } } }
  },
  {
    id: 'sax-1-node-12',
    versions: '1.12.0',
    templates: (t) => !oldPnpm(t.pkg),
    managers: ['pnpm'],
    why: '`gulp` crashed before any task ran. `xml2js` accepts any `sax`, and Node 12 cannot read the code of `sax` 2. Every package is given `sax` 1.8.1, the version that npm chooses.',
    package: { pnpm: { overrides: { sax: '1.8.1' } } }
  },
  {
    id: 'prop-types-for-old-typescript',
    versions: '1.8.2 to 1.11.0',
    // The templates that failed when tested without the fix.
    templates: (t) => ['webpart-react', 'extension-fieldcustomizer-react',
      ...(t.version === '1.8.2' ? [] : ['extension-application-customizer']),
      ...(t.version === '1.9.1' ? ['webpart-knockout', 'webpart-noframework'] : [])].includes(t.name),
    managers: ['npm', 'pnpm'],
    why: 'The build failed in `@types/prop-types`. `@types/react` accepts any version of it, and from 15.7.11 on it uses syntax that the TypeScript of this SPFx version cannot read. It is held at 15.7.3. It is listed in `dependencies` because npm 6 has no `overrides`, and there it must not be in `devDependencies`.',
    package: { dependencies: { '@types/prop-types': '15.7.3' }, pnpm: { overrides: { '@types/prop-types': '15.7.3' } } }
  },

  // ---- Packages that are used but not listed ----
  {
    id: 'declare-fabric-core',
    versions: '1.9.1 to 1.17.4, 1.18.0 to 1.21.1',
    templates: (t) => !oldPnpm(t.pkg) && sassImportsFabricCore(t.dir),
    managers: ['pnpm'],
    why: 'The sass step could not find `office-ui-fabric-core`. The style sheet imports it through `@microsoft/sp-office-ui-fabric-core`, and pnpm only puts listed packages at the top level. It is now listed, in the version that package uses.',
    package: (t) => ({ dependencies: { 'office-ui-fabric-core': { '1.9.1': '9.6.1-fluent2', '1.10.0': '9.6.1-fluent2', '1.12.0': '9.6.1-fluent2', '1.11.0': '9.6.1-fluent2', '1.17.4': '11.0.1', '1.17.3': '11.0.1', '1.17.2': '11.0.1', '1.17.1': '11.0.1', '1.17.0': '11.0.1', '1.16.1': '11.0.1', '1.16.0': '11.0.1', '1.15.2': '11.0.1', '1.15.0': '11.0.1', '1.14.0': '9.6.1-fluent2', '1.13.1': '9.6.1-fluent2', '1.13.0': '9.6.1-fluent2', '1.12.1': '9.6.1-fluent2', '1.18.0': '11.0.1', '1.18.1': '11.0.1', '1.18.2': '11.0.1', '1.19.0': '11.0.1', '1.20.0': '11.0.1', '1.21.0': '11.0.1', '1.21.1': '11.0.1' }[t.version] } })
  },
  {
    id: 'declare-component-base',
    versions: '1.14.0 to 1.17.1',
    templates: ['webpart-noframework', 'webpart-react'],
    managers: ['pnpm'],
    why: 'The build could not find `@microsoft/sp-component-base`. The web part imports a type from it, and pnpm only puts listed packages at the top level. It is now listed, as the 1.17.2 generator does.',
    package: { dependencies: { '@microsoft/sp-component-base': '<%= spfxVersion %>' } }
  },
  {
    id: 'declare-fluentui-react',
    versions: '1.16.0 to 1.17.1',
    templates: ['webpart-react'],
    managers: ['pnpm'],
    why: 'The sass step could not find `@fluentui/react`. The style sheet imports it, and pnpm only puts listed packages at the top level. It is now listed, as the 1.17.2 generator does.',
    package: { dependencies: { '@fluentui/react': '^7.199.1' } }
  },
  {
    id: 'declare-lint-parser',
    versions: '1.18.0 to 1.21.1',
    managers: ['pnpm'],
    why: 'Lint could not check any file. `.eslintrc.js` names `@typescript-eslint/parser`, which the project did not list. pnpm does not put it at the top level, so `gulp serve` reported an error. It is now listed, in the version that `@microsoft/eslint-config-spfx` uses.',
    package: (t) => ({ devDependencies: { '@typescript-eslint/parser': { '1.18.0': '5.59.11', '1.18.1': '5.59.11', '1.18.2': '5.59.11', '1.19.0': '5.59.11', '1.20.0': '8.1.0', '1.21.0': '8.26.1', '1.21.1': '8.26.1' }[t.version] } })
  },

  // ---- Settings files ----
  {
    id: 'refuse-install-scripts',
    // Not 1.24.2: the owner wants no fixes on the version that version/latest copies (2026-12-28).
    // Its README gives the install option for the ACE templates in its place.
    versions: '1.21.0 to 1.24.1, 1.25.0',
    managers: ['pnpm'],
    why: '`pnpm install` ended with an error. pnpm 11 stops when a dependency has an install script that nobody has allowed or refused. The scripts of the packages below only print a message, so `pnpm-workspace.yaml` tells pnpm not to run them. Other packages are still checked.',
    lines: (t) => {
      const refused = [...(num(t.version) < num('1.22.0') ? ['es5-ext'] : []), ...(t.name.startsWith('ace-') ? ['swiper'] : [])];
      return refused.length ? { 'pnpm-workspace.yaml': ['allowBuilds:', ...refused.map((n) => `  ${n}: false`)] } : undefined;
    }
  },
  {
    id: 'pnpm-flat',
    versions: '1.0.0 to 1.12.1',
    templates: (t) => oldPnpm(t.pkg),
    managers: ['pnpm'],
    why: 'The build could not find packages such as `typescript`. The build tools of this SPFx version expect every package at the top level of `node_modules`, where npm puts them. An `.npmrc` file tells pnpm to do the same. npm ignores the setting.',
    lines: { '.npmrc': ['shamefully-flatten=true'] }
  }
];

const UNFIXED = [];

const num = (v) => v.split('-')[0].split('.').reduce((n, part) => n * 1000 + Number(part), 0);
const inVersions = (versions, version) => versions.split(',').some((spec) => {
  const [a, b = a] = spec.trim().split(/\s+to\s+/);
  return num(version) >= num(a) && num(version) <= num(b);
});
const selects = (templates, t) => !templates
  || (Array.isArray(templates) ? templates.includes(t.name) : templates instanceof RegExp ? templates.test(t.name) : Boolean(templates(t)));

const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);
function merge(target, change) {
  for (const [k, v] of Object.entries(change)) {
    if (v === null) delete target[k];
    else if (isObject(v)) { if (!isObject(target[k])) target[k] = {}; merge(target[k], v); }
    else target[k] = v;
  }
  return target;
}
// A version that a function looked up and did not find must not end up in package.json as nothing.
const hasGap = (o) => Object.values(o).some((v) => v === undefined || v === '' || (isObject(v) && hasGap(v)));

// The fixes for one template, in order, with `package` worked out. `dir` is the template's folder in
// the original templates. A fix whose `package` function returns nothing, and that has no lines or
// edits, is left out.
function fixesFor(version, name, dir) {
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const out = [];
  for (const f of FIXES) {
    const t = { version, name, dir, pkg };
    if (!inVersions(f.versions, version) || !selects(f.templates, t)) continue;
    const change = typeof f.package === 'function' ? f.package(t) : f.package;
    const edits = typeof f.edits === 'function' ? f.edits(t) : f.edits;
    if (edits && JSON.stringify(edits).includes('undefined')) throw new Error(`fixes.js: ${f.id} has no value for part of its edit to ${version} ${name}`);
    const lines = typeof f.lines === 'function' ? f.lines(t) : f.lines;
    if (!change && !lines && !edits) continue;
    if (change) {
      if (hasGap(change)) throw new Error(`fixes.js: ${f.id} has no value for part of its change to ${version} ${name}: ${JSON.stringify(change)}`);
      merge(pkg, JSON.parse(JSON.stringify(change)));
    }
    out.push({ id: f.id, managers: f.managers || [], why: f.why, package: change, lines, edits });
  }
  return out;
}

const unfixedFor = (version, names) => UNFIXED.filter((u) => inVersions(u.versions, version))
  .map((u) => ({ ...u, templates: names.filter((n) => selects(u.templates, { version, name: n })) })).filter((u) => u.templates.length);

const ids = new Set();
for (const f of FIXES) {
  if (!f.id || ids.has(f.id)) throw new Error(`fixes.js: missing or repeated id "${f.id}"`);
  if (!f.versions || !f.why) throw new Error(`fixes.js: ${f.id} needs versions and why`);
  ids.add(f.id);
}

module.exports = { FIXES, UNFIXED, fixesFor, unfixedFor, merge };
