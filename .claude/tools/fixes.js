// The fixes that turn the templates of version/X.Y.Z into those of version/X.Y.Z-fix, as data.
// Everything else reads this file: apply-fixes.js makes the changes, verify-fix.js proves that a
// fixed template differs from the original by nothing else, branch-readme.js --fix lists them for
// the user, and publish-fix.js publishes the branch.
//
// A fix:
//   id         short name, used in tool output and commit messages
//   versions   'X.Y.Z', a range 'X.Y.Z to X.Y.Z' with both ends included, or several of either with
//              commas between them. A prerelease counts as its release.
//   templates  which templates: an array of names, a RegExp on the name, or (t) => boolean.
//              Left out: every template of those versions.
//   managers   the package managers the fix is for: any of 'npm', 'pnpm', 'yarn'. For the README.
//   why        one or two sentences for the user: what went wrong, and what the change does.
//   package    an object merged into package.json, or (t) => such an object, or nothing to skip.
//              Objects merge key by key; a new key goes last; null removes a key.
//   lines      { file: [line, ...] }: lines that the file must have, for .npmrc and .yarnrc. The
//              file is created when the template has none.
//   edits      [{ file, from, to }], or (t) => such a list: `from` must occur exactly once in the file. Write both with \n;
//              the file's own line endings are kept. Paths are template paths, placeholders and all.
// A function gets t = { version, name, dir, pkg }: the template's folder in the original templates,
// and its package.json as the fixes listed before this one have left it. So the order matters:
// fixes are applied in the order they are listed.
//
// UNFIXED lists what still fails on a -fix branch: { versions, templates, managers, text }.
// The README shows `text` under "Known problems".
//
// Rules learnt in the pilot:
// - `resolutions` takes plain package names only. pnpm reads that field as well, and stops on
//   yarn's nested patterns such as "**/xml2js/sax".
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

const FIXES = [
  // ---- Faults in the templates themselves ----
  {
    id: 'sp2016-react-types',
    versions: '1.3.0 to 1.3.1',
    templates: ['webpart-react-onprem'],
    managers: ['npm', 'pnpm', 'yarn'],
    why: 'The TypeScript version for SharePoint 2016 cannot read the `@types/react` that the generator listed. The version that the 1.3.2 generator lists is used.',
    package: { dependencies: { '@types/react': '0.14.46' } }
  },
  {
    id: 'knockout-props-import',
    versions: '1.3.0',
    templates: ['webpart-knockout', 'webpart-knockout-onprem'],
    managers: ['npm', 'pnpm', 'yarn'],
    why: 'The view model imported a file that the generator does not create. It now imports from the web part, as in 1.3.1.',
    edits: [{
      file: 'src/webparts/{componentName.camel}/{componentName.pascal}ViewModel.ts',
      from: "import { I<%= componentName.pascal %>WebPartProps } from './I<%= componentName.pascal %>WebPartProps';",
      to: "import { I<%= componentName.pascal %>WebPartProps } from './<%= componentName.pascal %>WebPart';"
    }]
  },

  {
    id: 'search-typings',
    versions: '1.11.0',
    templates: ['extension-search-query-modifier'],
    managers: ['npm', 'pnpm', 'yarn'],
    why: 'The build could not find `BaseSearchQueryModifier`, `IQuery` and `SearchQueryScenario`. The typings file that `@microsoft/sp-search-extensibility` names in its `package.json` leaves them out, but the package has a second typings file with them. `tsconfig.json` now points TypeScript at that file. The code that runs is the same.',
    edits: (t) => [{
      file: 'tsconfig.json',
      from: '    "moduleResolution": "node",\n',
      to: '    "moduleResolution": "node",\n    "baseUrl": ".",\n    "paths": {\n      "@microsoft/sp-search-extensibility": [\n'
        + `        "node_modules/@microsoft/sp-search-extensibility/${{ '1.11.0': 'lib/index.d.ts' }[t.version]}"\n      ]\n    },\n`
    }]
  },

  // ---- Packages that have to be held back ----
  {
    id: 'react-icons-one-copy',
    versions: '1.24.0 to 1.25.0',
    templates: (t) => Boolean(deps(t.pkg)['@fluentui/react-icons']),
    managers: ['yarn'],
    why: 'yarn ran out of memory during install. The project lists one version of `@fluentui/react-icons`, the Fluent UI packages ask for a newer one, and yarn then installed about 30 copies of this very large package. A `resolutions` entry makes yarn install the listed version only. npm does not read `resolutions`.',
    package: (t) => ({ resolutions: { '@fluentui/react-icons': deps(t.pkg)['@fluentui/react-icons'] } })
  },
  {
    id: 'lint-typescript',
    versions: '1.17.3 to 1.17.4',
    managers: ['npm'],
    why: 'Lint crashed. A nested `@rushstack/eslint-config` asks for a newer TypeScript than the project has, so npm 7 and later installed the newest TypeScript for it, which the lint plugin cannot use. An `overrides` entry gives it the TypeScript of the project, as pnpm and yarn do.',
    // The version is written out: on 1.16.0 npm 8.19.4 stops with "Unable to resolve reference
    // $typescript", although the project lists it. 1.17.4 was published with the reference, and works.
    package: (t) => ({ overrides: { '@rushstack/eslint-config': { typescript: t.version === '1.17.4' ? '$typescript' : deps(t.pkg).typescript } } })
  },
  {
    id: 'sax-1',
    versions: '1.17.3 to 1.17.4',
    managers: ['npm', 'pnpm', 'yarn'],
    why: '`gulp` crashed before any task ran. `xml2js` accepts any `sax`, and `sax` 2 needs Node 22. Every package is given `sax` 1.8.1, which the other packages that use `sax` already had.',
    package: { overrides: { sax: '1.8.1' }, resolutions: { sax: '1.8.1' }, pnpm: { overrides: { sax: '1.8.1' } } }
  },
  {
    id: 'prop-types-for-old-typescript',
    versions: '1.11.0',
    templates: ['webpart-react', 'extension-fieldcustomizer-react', 'extension-application-customizer'],
    managers: ['npm', 'pnpm', 'yarn'],
    why: 'The build failed in `@types/prop-types`. `@types/react` accepts any version of it, and from 15.7.11 on it uses syntax that the TypeScript of this SPFx version cannot read. It is held at 15.7.3. It is listed in `dependencies` because npm 6 has no `overrides`, and there it must not be in `devDependencies`.',
    package: { dependencies: { '@types/prop-types': '15.7.3' }, resolutions: { '@types/prop-types': '15.7.3' }, pnpm: { overrides: { '@types/prop-types': '15.7.3' } } }
  },
  {
    id: 'one-react-types',
    versions: '1.3.0, 1.11.0, 1.17.3 to 1.17.4',
    templates: (t) => Boolean(deps(t.pkg)['@types/react']),
    managers: ['pnpm', 'yarn'],
    why: 'The build failed in a second, newer copy of `@types/react`. The other React typings accept any version of it, so the newest was installed beside the listed one. The listed version is now the only one.',
    package: (t) => {
      const v = deps(t.pkg)['@types/react'];
      return { resolutions: { '@types/react': v }, ...(oldPnpm(t.pkg) ? {} : { pnpm: { overrides: { '@types/react': v } } }) };
    }
  },

  // ---- Packages that are used but not listed ----
  {
    id: 'declare-fabric-core',
    versions: '1.11.0, 1.17.3 to 1.17.4',
    templates: (t) => !oldPnpm(t.pkg) && sassImportsFabricCore(t.dir),
    managers: ['pnpm'],
    why: 'The sass step could not find `office-ui-fabric-core`. The style sheet imports it through `@microsoft/sp-office-ui-fabric-core`, and pnpm only puts listed packages at the top level. It is now listed, in the version that package uses.',
    package: (t) => ({ dependencies: { 'office-ui-fabric-core': { '1.11.0': '9.6.1-fluent2', '1.17.4': '11.0.1', '1.17.3': '11.0.1' }[t.version] } })
  },

  // ---- Settings files ----
  {
    id: 'yarn-ignore-engines',
    versions: '1.3.0, 1.11.0, 1.17.3 to 1.17.4',
    managers: ['yarn'],
    why: 'yarn refused to install. Newer releases of many dependencies ask for a newer Node, which yarn treats as an error; npm and pnpm only warn. A `.yarnrc` file tells yarn to do the same.',
    lines: { '.yarnrc': ['--install.ignore-engines true'] }
  },
  {
    id: 'pnpm-flat',
    versions: '1.3.0, 1.11.0',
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
    if (!change && !f.lines && !edits) continue;
    if (change) {
      if (hasGap(change)) throw new Error(`fixes.js: ${f.id} has no value for part of its change to ${version} ${name}: ${JSON.stringify(change)}`);
      merge(pkg, JSON.parse(JSON.stringify(change)));
    }
    out.push({ id: f.id, managers: f.managers || [], why: f.why, package: change, lines: f.lines, edits });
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
