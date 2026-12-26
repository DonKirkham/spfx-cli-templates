// The fixes that turn the templates of version/X.Y.Z into those of version/X.Y.Z-fix, as data.
// Everything else reads this file: apply-fixes.js makes the changes, verify-fix.js proves that a
// fixed template differs from the original by nothing else, branch-readme.js --fix lists them for
// the user, and publish-fix.js publishes the branch.
//
// A fix:
//   id         short name, used in tool output and commit messages
//   versions   'X.Y.Z', or [from, to] with both ends included. A prerelease counts as its release.
//   templates  which templates: an array of names, a RegExp on the name, or (name, pkg) => boolean
//              with pkg the template's parsed package.json. Left out: every template.
//   managers   the package managers the fix is for: any of 'npm', 'pnpm', 'yarn'. For the README.
//   why        one or two sentences for the user: what went wrong, and what the change does.
//   package    an object merged into package.json, or (pkg, name) => such an object or undefined.
//              Objects merge key by key; a new key goes last; null removes a key.
//   lines      { file: [line, ...] }: lines that the file must have, for .npmrc and .yarnrc. The
//              file is created when the template has none.
//   edits      [{ file, from, to }]: `from` must occur exactly once in the file. Write both with \n;
//              the file's own line endings are kept. Paths are template paths, placeholders and all.
// Fixes are applied in the order they are listed.
//
// UNFIXED lists what still fails on a -fix branch: { versions, templates, managers, text }.
// The README shows `text` under "Known problems".
'use strict';

const FIXES = [
  {
    id: 'react-icons-one-copy',
    versions: ['1.24.0', '1.25.0'],
    templates: (name, pkg) => Boolean((pkg.dependencies || {})['@fluentui/react-icons']),
    managers: ['yarn'],
    why: 'yarn ran out of memory during install. The project lists one version of `@fluentui/react-icons`, the Fluent UI packages ask for a newer one, and yarn then installed about 30 copies of this very large package. A `resolutions` entry makes yarn install the listed version only. npm and pnpm do not read `resolutions`.',
    package: (pkg) => ({ resolutions: { '@fluentui/react-icons': pkg.dependencies['@fluentui/react-icons'] } })
  },
  {
    id: 'lint-typescript',
    versions: '1.17.4',
    managers: ['npm'],
    why: 'Lint crashed. A nested `@rushstack/eslint-config` asks for a newer TypeScript than the project has, so npm 7 and later installed the newest TypeScript for it, which the lint plugin cannot use. An `overrides` entry gives it the TypeScript of the project, as pnpm and yarn do.',
    package: { overrides: { '@rushstack/eslint-config': { typescript: '$typescript' } } }
  },
  {
    id: 'sax-1',
    versions: '1.17.4',
    managers: ['npm', 'pnpm', 'yarn'],
    why: '`gulp` crashed before any task ran. `xml2js` accepts any `sax`, and `sax` 2 needs Node 22. Every package is given `sax` 1.8.1, which the other packages that use `sax` already had.',
    // Plain names only in `resolutions`: pnpm reads that field too, and stops on yarn's `**/a/b` patterns.
    package: { overrides: { sax: '1.8.1' }, resolutions: { sax: '1.8.1' }, pnpm: { overrides: { sax: '1.8.1' } } }
  },
  {
    id: 'yarn-ignore-engines',
    versions: '1.17.4',
    managers: ['yarn'],
    why: 'yarn refused to install. Newer releases of several dependencies ask for a newer Node, which yarn treats as an error; npm and pnpm only warn. A `.yarnrc` file tells yarn to do the same.',
    lines: { '.yarnrc': ['--install.ignore-engines true'] }
  },
  {
    id: 'one-react-types',
    versions: '1.17.4',
    templates: (name, pkg) => Boolean({ ...pkg.dependencies, ...pkg.devDependencies }['@types/react']),
    managers: ['pnpm', 'yarn'],
    why: 'The build failed with TS2769. `@types/react-dom` asks for any `@types/react` of its major version, so a second, newer copy was installed beside the listed one. The listed version is now the only one.',
    package: (pkg) => { const v = { ...pkg.dependencies, ...pkg.devDependencies }['@types/react']; return { resolutions: { '@types/react': v }, pnpm: { overrides: { '@types/react': v } } }; }
  },
  {
    id: 'declare-fabric-core',
    versions: '1.17.4',
    templates: ['webpart-noframework'],
    managers: ['pnpm'],
    why: 'The sass step could not find `office-ui-fabric-core`. The style sheet imports it through `@microsoft/sp-office-ui-fabric-core`, and pnpm only puts listed packages at the top level. It is now listed, in the version that package uses.',
    package: { dependencies: { 'office-ui-fabric-core': '11.0.1' } }
  },
  {
    id: 'sp2016-react-types',
    versions: ['1.3.0', '1.3.1'],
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
  }
];

const UNFIXED = [];

const num = (v) => v.split('-')[0].split('.').reduce((n, part) => n * 1000 + Number(part), 0);
const inVersions = (versions, version) => {
  const [a, b] = Array.isArray(versions) ? versions : [versions, versions];
  return num(version) >= num(a) && num(version) <= num(b);
};
const selects = (templates, name, pkg) => !templates
  || (Array.isArray(templates) ? templates.includes(name) : templates instanceof RegExp ? templates.test(name) : Boolean(templates(name, pkg)));

// The fixes for one template, with `package` worked out. A fix that changes nothing for this
// template (its `package` function returned nothing, and it has no lines or edits) is left out.
function fixesFor(version, name, pkg) {
  const out = [];
  for (const f of FIXES) {
    if (!inVersions(f.versions, version) || !selects(f.templates, name, pkg)) continue;
    const merge = typeof f.package === 'function' ? f.package(pkg, name) : f.package;
    if (!merge && !f.lines && !f.edits) continue;
    out.push({ id: f.id, managers: f.managers || [], why: f.why, package: merge, lines: f.lines, edits: f.edits });
  }
  return out;
}

const unfixedFor = (version, names) => UNFIXED.filter((u) => inVersions(u.versions, version))
  .map((u) => ({ ...u, templates: names.filter((n) => selects(u.templates, n)) })).filter((u) => u.templates.length);

const ids = new Set();
for (const f of FIXES) {
  if (!f.id || ids.has(f.id)) throw new Error(`fixes.js: missing or repeated id "${f.id}"`);
  if (!f.versions || !f.why) throw new Error(`fixes.js: ${f.id} needs versions and why`);
  ids.add(f.id);
}

module.exports = { FIXES, UNFIXED, fixesFor, unfixedFor };
