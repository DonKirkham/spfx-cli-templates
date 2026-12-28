# Maintaining this repo

For people who change this repo. To use the templates, see the [README](README.md).

- [Where the templates come from](#where-the-templates-come-from)
- [Branches](#branches)
- [Changes to the default templates](#changes-to-the-default-templates)
- [Fixes](#fixes)
- [Faults in the original templates](#faults-in-the-original-templates)
- [How templates are made: before 1.24.1](#how-templates-are-made-before-1241)
- [How templates are made: 1.24.1 and later](#how-templates-are-made-1241-and-later)
- [How templates are tested](#how-templates-are-tested)
- [Documentation](#documentation)

## Where the templates come from

- **Before 1.24.1:** derived here from the output of the Yeoman generator
  (`@microsoft/generator-sharepoint`), so that `spfx create` reproduces what the generator created.
- **1.24.1 and later:** copied from Microsoft's templates in
  [SharePoint/spfx](https://github.com/SharePoint/spfx).

These are the **original templates**. On top of them, a version branch carries the [fixes](#fixes) that
make a plain install, build and local server work.

## Branches

| Ref | Kind | Holds |
|---|---|---|
| `main` | branch | The documentation, and the tools in `.claude/tools/`. No templates. |
| `version/X.Y.Z` | branch | Templates for exactly SPFx X.Y.Z, in `templates/`: the original templates with the fixes applied. |
| `version/X.Y.Z-tag.N` | tag | Templates for a prerelease, such as `version/1.25.0-beta.0`: a commit of the branch `version/next`. |
| `version/latest` | tag | The commit at the tip of the newest stable version's branch. The CLI uses it when it is given no `--spfx-version`. |
| `version/next` | branch | The newest version of all: a prerelease while one is newer than the newest stable version. Each new prerelease goes on its tip and is tagged there. For `--spfx-version next`. |

| `version/X.Y` | tag | The commit at the tip of the newest stable version of a minor, such as `version/1.24` on 1.24.2. For `--spfx-version 1.24`. |
| `version/sp2016`, `version/sp2019`, `version/spse` | tag | The commit at the tip of the version that an on-premises SharePoint supports: 1.1.0, 1.4.1 and 1.4.1. For `--spfx-version sp2019`. |
| `version/X.Y.Z-original` | tag | The original templates of a version, with the README for them: a commit of its own on the commit before the fixes, or the tip of the branch when the version has no fixes. For `--spfx-version X.Y.Z-original`. |

There are no other branches, and no other tags. Work on `main` goes through a pull request, whose branch is deleted when it is merged.

A version branch holds only the `templates/` folder, its own `README.md`, `.gitattributes`, and a
license notice. The tools and the other documents are on `main`.

The license notice goes with the templates, because each branch is downloaded on its own:

- **1.24.1 and later:** `templates/LICENSE`, Microsoft's MIT license, copied with the templates by
  `sync-microsoft.js`.
- **1.24.0 and older:** `NOTICE.md` in the root. It says that the templates were made from the output of
  Microsoft's generator of that version, and links to its license terms.

`LICENSE` on `main` is the MIT license for this repo's own work: the tools, the documentation and the
fixes.

`.gitattributes` has one rule, `* -text`. It stops git from changing line endings, so that a clone on
any system has the exact bytes of the templates, CRLF files included. The CLI does not need it, because
it downloads the branch as an archive, but a clone used with `--local-source` does, and so does the
commit that stores the templates.

From 1.22.0 the generator scaffolds Heft tooling unless given `--use-gulp`. The templates for
1.22.0 and later are those Heft solutions; there are no gulp variants.

Up to 1.12.1 the generator could also target on-premises SharePoint. Those solutions use older SPFx
packages, so they are separate templates: `-onprem` for SharePoint 2016 (from 1.3.0, on the 1.1.0
packages) and `-onprem19` for SharePoint 2019 (from 1.7.0, on the 1.4.1 packages). Two things those generators
cannot create are missing: a library on 1.8.2, which it only offers on beta packages, and the
SharePoint 2019 command set on 1.12.0 and 1.12.1, where the generator fails.

The oldest generators create less. 1.0 has web parts only. 1.1.0 and 1.1.1 have web parts only
here: they create an extension only by prompting, and fail on some. Up to 1.2.0 there are no
on-premises templates, because those generators create a SharePoint Online solution whatever
environment they are given as an option.

The CLI treats any folder that contains a `template.json` as a template, so the `templates/`
folder is a convention, not a requirement.

## Changes to the default templates

This section is about the original templates, before the [fixes](#fixes).

**1.24.1 and later:** none. They are exact copies, plus Microsoft's `LICENSE` file in `templates/`, which
is in the root of the original repo. The CLI does not copy it into a project.

**Before 1.24.1**, a created project matches the generator's project, file for file, except for this.

### `engines.node` in `package.json`

It is set to the Node range that the SPFx version supports, so that fnm can select a Node from it.
Before 1.12.1 no SPFx package declares one, so it follows Microsoft's
[compatibility table](https://learn.microsoft.com/sharepoint/dev/spfx/compatibility). The patch-level
minimums there (6.9.1, 8.9.4, 10.13.0) were chosen here.

| SPFx version | Templates | Generator wrote | Set to |
|---|---|---|---|
| 1.24.0 | all | `>=22.14.0 <23.0.0 \|\| >=24.0.0 <25.0.0 \|\| >=26.0.0 <27.0.0` | the same, plus `>=18.17.1 <19.0.0` |
| 1.19.0 to 1.23.2 | all | | not changed |
| 1.18.1, 1.18.2 | all | `>=16.13.0 <17.0.0 \|\| >=18.17.1 <19.0.0` | `>=18.17.1 <19.0.0` |
| 1.18.0 | all | | not changed |
| 1.16.0 to 1.17.4 | all | `>=16.13.0 <17.0.0` | the same, plus `>=12.13.0 <13.0.0` and `>=14.15.0 <15.0.0` |
| 1.15.0, 1.15.2 | all | nothing | `>=12.13.0 <13.0.0 \|\| >=14.15.0 <15.0.0 \|\| >=16.13.0 <17.0.0` |
| 1.12.1 to 1.14.0 | SharePoint Online | nothing | `>=12.13.0 <13.0.0 \|\| >=14.15.0 <15.0.0` |
| 1.12.0 | SharePoint Online | nothing | `>=10.13.0 <11.0.0 \|\| >=12.13.0 <13.0.0` |
| 1.11.0 | SharePoint Online | `>=0.10.0` | `>=10.13.0 <11.0.0` |
| 1.8.2 to 1.10.0 | SharePoint Online | `>=0.10.0` | `>=8.9.4 <9.0.0 \|\| >=10.13.0 <11.0.0` |
| 1.7.0 to 1.8.1 | SharePoint Online | `>=0.10.0` | `>=8.9.4 <9.0.0` |
| 1.4.1 to 1.6.0 | SharePoint Online | `>=0.10.0` | `>=6.9.1 <7.0.0 \|\| >=8.9.4 <9.0.0` |
| 1.0.0 to 1.4.0 | all | `>=0.10.0` | `>=6.9.1 <7.0.0` |
| 1.7.0 to 1.12.1 | `-onprem19` | `>=0.10.0`; nothing on 1.12.x | `>=6.9.1 <7.0.0 \|\| >=8.9.4 <9.0.0` |
| 1.5.0 to 1.12.1 | `-onprem` | `>=0.10.0`; nothing on 1.12.x | `>=6.9.1 <7.0.0` |
| 1.4.1 | `-onprem` | `>=0.10.0` | `>=6.9.1 <7.0.0 \|\| >=8.9.4 <9.0.0` |

- **1.4.1 `-onprem` should allow Node 6 only.** On Node 8 the local server does not answer.
- **Only the newest installed Node in each range was tested**, because fnm picks that one. The
  branch READMEs name it.

### Other changes

- **`eslint` on 1.15.2** is pinned to 8.7.0 in `devDependencies`. Without it the lint step crashes.
- **`.yo-rc.json`** is left out. It records Yeoman's own state.
- **GUIDs** are generated by the CLI, so their values differ; their positions do not.
- **The manifest `alias`** follows `--component-alias` when one is given. By default it is the same as
  the generator's.
- **Framework packages on 1.0.0 to 1.0.2** are missing by mistake: see [Faults in the original templates](#faults-in-the-original-templates).

`engines.node` and the `eslint` pin come from the `engines` and `pins` entries in
`.claude/tools/matrix.js`. `templatize.js` applies them, and `verify.js` expects them.

**1.24.0** depends on the `1.24.0-rc.0` packages. That is what its generator wrote, not a change.

## Fixes

`version/X.Y.Z` holds the original templates of that version with the smallest changes that make a plain
`npm install` and `pnpm install`, the build and the local server work. The changes are the fixes in
`.claude/tools/fixes.js`. The README of each branch lists them under "What was changed".

Until 28 December 2026 the fixed templates were on separate `version/X.Y.Z-fix` branches. The owner then
decided that the fixes belong on the version branches, and the `-fix` branches were merged into them and
deleted.

**The one exception is 1.24.2**, the version that `version/latest` is on. It has no fixes, by an earlier
decision of the owner, so its README and that of `version/latest` give an install option for pnpm
instead. Ask before adding fixes for it.

### Where the original templates are

They stay in the history of each branch. A commit that applies fixes names the commit that holds the
original templates in an `Original-Templates:` line of its message, and the newest such line counts. A
branch without one has no fixes, so its templates are the original ones.

```bash
O=$(node .claude/tools/publish-version.js --original 1.21.1)
git archive $O templates | tar x -C "$WORK/orig"       # the original templates
```

A version branch is built from that commit and `fixes.js`. Never edit one by hand: `publish-version.js`
would put it back.

### `fixes.js`

It holds every fix as data: the versions and templates it applies to, the package managers it is for,
the reason shown to users, and the change (keys in `package.json`, lines in a settings file, or a text
edit). The comment at the top of the file describes the fields. Fixes apply in the order they are
listed. `UNFIXED`, now empty, is for templates that still fail; the branch README shows it.

To add or widen a fix:

1. Find the cause in the log of a failing template. Choose the first method that works:
   correct the template's own fault; pin the package that breaks the build; list a package that the
   template uses but does not declare; add a settings file (`.npmrc`, `pnpm-workspace.yaml`).
2. Add an entry, or extend `versions` of an existing one. Extend it only to versions you test, and do not
   change what it does for a version that is already published, unless that is the point:
   `publish-version.js` without `--push` shows which branches it would change.
3. Test, merge `fixes.js` to `main`, and publish.

### Test

```bash
V=1.21.1; WORK=/path/to/scratch/$V      # outside this repo
O=$(node .claude/tools/publish-version.js --original $V)
mkdir -p "$WORK/orig" && git archive $O templates | tar x -C "$WORK/orig"
node .claude/tools/apply-fixes.js $V "$WORK/orig/templates" "$WORK/fixed/templates"
node .claude/tools/build-test.js npm  "$WORK/npm"  "$WORK/fixed/templates" /path/to/node_modules/@microsoft/spfx-cli/bin/spfx
node .claude/tools/build-test.js pnpm "$WORK/pnpm" "$WORK/fixed/templates" /path/to/node_modules/@microsoft/spfx-cli/bin/spfx
```

- A version passes when every template installs, builds and serves with npm and with pnpm, with no
  `--install-arg` and no `--pm-version`.
- Record the results in [.claude/test-results.md](.claude/test-results.md): the row of the version under
  "Round 3", and anything else that was learnt under "Other tests".
- Start each run with empty caches. The maintainer's `lane.sh`, kept outside this repo in
  `../fix-plan/`, runs `build-test.js` with a home folder of its own: empty npm cache and pnpm store, no
  user `.npmrc`, and a copy of the development certificate, without which `gulp serve` fails.
- If `fixes.js` changed after the test started, `node .claude/tools/verify-fix.js $V "$WORK/orig/templates"
  "$WORK/fixed/templates"` must say that the tested templates are still what it gives.

### Publish

| Tool | Publishes |
|---|---|
| `publish-version.js X.Y.Z... --push` | `version/X.Y.Z`: the original templates with the fixes, and the README. For a stable version only: a prerelease has no branch, and `sync-microsoft.js --push` applies its fixes. |
| `sync-microsoft.js --push` | New versions from Microsoft, with their fixes and README, and all the tags. |
| `sync-microsoft.js --table` | The version table in the `main` README. Commit it through a pull request. |

Without `--push`, the first two only report. They add commits and never force-push.

### Which pnpm

Always the newest pnpm that runs on the project's Node. `pnpmMajorFor` in `.claude/tools/lib.js` has
the table, and `build-test.js` and the branch READMEs both use it. An older pnpm is never the fix. When
a new pnpm major comes out, add it there and test again the versions whose Node it runs on.

### Why yarn is not tested

Yarn is not tested, fixed for or documented in this repo. This note is the only place that mentions it.

- **npm has its own cache.** Since npm got a package cache, the speed that was the main reason to choose
  yarn is no longer an advantage.
- **Most templates needed fixes for yarn.** The first tests, in December 2026, ran every version with yarn
  as well as npm and pnpm. With yarn, most templates did not install, build and serve until they were fixed.

So yarn was taken out of the tests of all templates, and the fixes that existed only for it were removed.

### Rules learnt

- **pnpm 11 reads overrides and build approvals only from `pnpm-workspace.yaml`.** It ignores the `pnpm`
  field and `resolutions` in `package.json`. It runs on Node 22 and later, so this concerns 1.21.0 and later.
- **pnpm 11 stops on an install script that nobody has allowed or refused**
  (`ERR_PNPM_IGNORED_BUILDS`). Read the script before refusing it in `allowBuilds`.
- **With pnpm 11, options given to `pnpm install` do not last.** `pnpm run` installs again without them when they
  change the layout of `node_modules`. The READMEs therefore use `npm run`.
- **pnpm 2 and 3 know neither overrides nor hoisting patterns.** `.npmrc` makes them put all packages at
  the top level.
- **npm 6 (Node 14 and older) has no `overrides`.** List the package at the version you need as a direct
  dependency. `@types/prop-types` has to go in `dependencies`: in `devDependencies`, npm 6 installs a
  second, newer copy inside `@types/react`.
- **npm 6 ignores `before` for packages that are already in its cache**, so a date in `.npmrc` is not
  reliable.
- **npm 8 cannot resolve a `$name` reference in `overrides` on 1.16.0.** Write the version out.

### Limits

- **Only the newest Node is tested, by decision.** A version passes when its templates work on the highest
  Node in their `engines.node` range, which is the one fnm picks, with the newest pnpm for that Node.
  Older Nodes in the range are not tested, and failures there are not fixed. A known one: on 1.18.0 with
  Node 16, `webpart-minimal` does not build with pnpm 8, because of `sax` 2. It works on Node 18.
- **Tests run on Linux only.**
- **npm on 1.22.0 to 1.23.2, 1.24.1 and 1.25.0-beta.0:** the `ace-` templates, the only ones
  that the fixes change, were tested again with the fixes. For the others the npm result is that
  of the unchanged originals.

## Faults in the original templates

These are faults in what the generator creates. The fixes correct them.

| Versions | Templates | Fault | Entry in `fixes.js` |
|---|---|---|---|
| 1.0.0 to 1.0.2 | `webpart-knockout`, `webpart-react` | The framework packages are missing. | `framework-packages` |
| 1.3.0, 1.3.1 | `webpart-react-onprem` | The TypeScript for SharePoint 2016 cannot read `@types/react` 15.0.38. | `sp2016-react-types` |
| 1.3.0 | `webpart-knockout`, `webpart-knockout-onprem` | An import names a file that does not exist. | `knockout-props-import` |
| 1.4.1 | `-onprem` | `engines.node` allows Node 8, on which the local server does not answer. | `onprem-node-6` |
| 1.8.0 | the six on-premises web parts | A wrong import, and `supportedHosts` in the manifest. | `onprem-web-part-base` |
| 1.11.0 to 1.15.2 | `extension-search-query-modifier` | `@microsoft/sp-search-extensibility` exports the types it needs only in its beta typings. | `search-typings` |

- **1.0.0 to 1.0.2 is a mistake made here.** Those generators add the packages with a separate `npm install`, which
  `--skip-install` skips. `run-yo.js` always passes that option, so the templates lack them, and
  `verify.js` compared against output with the same gap. No later generator does this.
- The rest are faults of the generator. Microsoft corrected the 1.3.0 import in 1.3.1, `@types/react` in 1.3.2, and
  1.8.0 in 1.8.1.
- The 1.8.1 `webpart-react-onprem19` also moves from React 16.7.0 to 15.6.2, which is not needed to build
  and serve. Whether React 16.7.0 works on a SharePoint 2019 page has not been tested.

## How templates are made: before 1.24.1

Each template is derived from real generator output, and is accepted only when scaffolding it
reproduces that output.

1. `.claude/tools/run-yo.js` runs the generator for every template in `.claude/tools/matrix.js`, twice, with two
   unrelated sets of inputs (`.claude/tools/inputs.js`).
2. `.claude/tools/templatize.js` replaces the input values in the first run's output with template
   variables.
3. `.claude/tools/verify.js` scaffolds each template with `spfx create`, using both sets of inputs, and
   compares every file with the generator's output. The second set catches anything that was
   derived from an input but not replaced.

```bash
WORK=/path/to/scratch/1.21.1      # outside this repo
node .claude/tools/run-yo.js 1.21.1 "$WORK"
node .claude/tools/templatize.js 1.21.1 "$WORK" templates
node .claude/tools/verify.js 1.21.1 "$WORK" templates /path/to/node_modules/@microsoft/spfx-cli/bin/spfx
```

Run the tools under a current Node (22 or later). `run-yo.js` starts each generator under the Node
version listed for it in `.claude/tools/matrix.js`, using `fnm`, so that version must be installed in
`fnm`. It installs the generator inside the work folder and stops if any other generator version
ends up running.

## How templates are made: 1.24.1 and later

Microsoft publishes these templates on moving branches of SharePoint/spfx. The original templates of
each branch here are a copy of that repo's `templates/` folder, taken when the upstream branch held the version the branch
is named for:

| Upstream branch | Holds | Copied here as |
|---|---|---|
| `version/latest` | The current stable release. | `version/1.24.1` |
| `version/1.24` | The newest patch of 1.24. | `version/1.24.2` |
| `version/next` | The next prerelease. | the tag `version/1.25.0-beta.0`, on the branch `version/next` |

Only `templates/` is copied. The CLI reads nothing else from a template repository, and the rest of
the upstream repo includes a test template that would otherwise appear in the template list. The
commit message of each copy records the upstream branch and commit it was taken from.

Name the branch after the `spfxVersion` in the upstream `template.json` files, not after the upstream
branch. An existing branch keeps the version it is named for: when an upstream branch moves on to a
new version, that becomes a new branch here.

`.claude/tools/sync-microsoft.js` does all of this. Without options it only reports: which versions are
new, and whether the original templates of those already here still match Microsoft's byte for byte. It
applies the fixes that `fixes.js` has for a version on top. With `--push` it publishes.
If Microsoft has changed a version since it was copied, the tool lists the files and leaves the branch
alone until it is told to accept the change. The `sync-microsoft` skill runs the tool, has new versions
tested, and updates the documentation: type `/sync-microsoft`, or `/sync-microsoft check` to only report.

### `version/latest`

Without `--spfx-version`, the CLI fetches the ref `version/latest` from whichever repo it is pointed
at. Here that is a tag on the newest stable version, and the sync tool moves it; see
[The tags](#the-tags). Two differences from Microsoft's branch of the same name:

- **It can be ahead.** In December 2026 Microsoft's held 1.24.1, while 1.24.2 was already on its
  `version/1.24` branch and was the latest version on npm.
- **It has no single-page application templates yet.** For Microsoft's repo only, the CLI switches to
  `version/next` when one of these is asked for. Here they need `--spfx-version next` or `--spfx-version 1.25.0-beta.0`.

### `version/next`

`--spfx-version next` gives the newest version of all. While a prerelease is newer than the newest stable
version, that is the prerelease; otherwise it is the same version as `version/latest`.

A prerelease has no branch of its own. `version/next` is the one branch for all of them, and each is a
tag on one of its commits:

```
version/next
  A  original templates of 1.25.0-beta.0
  B  A with the fixes and the README          <- tag version/1.25.0-beta.0
  C  original templates of 1.25.0-beta.1      (replaces every file)
  D  C with the fixes and the README          <- tag version/1.25.0-beta.1
  E  the files of version/1.25.0              (1.25.0 is out, and no prerelease is newer)
  F  original templates of 1.26.0-beta.0
  G  F with the fixes and the README          <- tag version/1.26.0-beta.0, and the tip
```

- **Only the newest version of all can still change.** While a prerelease is that version, a change to
  its fixes, its README or Microsoft's templates is a commit on the tip, and its tag moves to it. An
  older prerelease stays as tagged, whatever `fixes.js` or `branch-readme.js` say later.
- **Each fix commit on this branch names its original templates** in an `Original-Templates:` line,
  also when there are no fixes. The branch has the history of the prereleases before it, so the line
  of an older one would otherwise count.
- **A stable version that is newer than every prerelease** is put on the tip as a commit with that
  version's files (E above), so that `next` is never behind `latest`.
- **A prerelease that Microsoft publishes and replaces between two runs of the sync tool is missed.**
  1.23.0-beta.0, 1.23.0-beta.2 and 1.23.0-rc.1 were, before this repo copied prereleases.
- Until December 2026 a prerelease had a branch, and `version/next` was a tag on it. The sync tool turns
  such a branch into a tag when it finds one.

Microsoft's `version/next` is a branch too, but it has no tags: a prerelease there is gone when the next
one arrives.

### `version/X.Y`

Microsoft names a branch after each minor, such as `version/1.24`, and moves it to each new patch. Here
the same name is a tag on the tip of the newest stable version of the minor, so `--spfx-version 1.24`
gives the same version in both repos. A minor with only prereleases has no such tag: Microsoft's repo
had no `version/1.25` while 1.25.0-beta.0 was on its `version/next`.

Microsoft's document `common/docs/branching-and-release-strategy.md` also describes a tag for each exact
version, fixed when it is released. Its repo has none. Here an exact version is a branch, because its
fixes and its README still change.

### `version/sp2016`, `version/sp2019` and `version/spse`

A tag for each on-premises SharePoint, on the tip of the SPFx version that it supports. The versions are
in `PRODUCTS` in `sync-microsoft.js`, and come from Microsoft's documentation:

| Tag | SPFx | Source |
|---|---|---|
| `version/sp2016` | 1.1.0 | [SharePoint Server 2016 Feature Pack 2](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/sharepoint-2016-support) supports web parts "built by using the SharePoint Framework v1.1.0". |
| `version/sp2019` | 1.4.1 | [SharePoint Server 2019](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/sharepoint-2019-and-subscription-edition-support) supports web parts and extensions "built using the SharePoint Framework v1.4.1". |
| `version/spse` | 1.4.1 | The same page: Subscription Edition "has all the same dependencies and requirements for the SharePoint Framework (SPFx) as SharePoint Server 2019". |

- **Subscription Edition is 1.4.1 by the owner's decision** (December 2026). Microsoft's
  [compatibility table](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/compatibility) gives it
  "v1.0 - v1.5", which disagrees with the page above.
- **The tags are on the version itself, not on a later version with `-onprem` templates.** Every template
  of 1.1.0 runs on SharePoint 2016 and every one of 1.4.1 on SharePoint 2019. A later version also has
  templates for SharePoint Online, which do not run on the server.

### `version/X.Y.Z-original`

Every version has a tag on its original templates: what the generator created, or what Microsoft
published. `--spfx-version X.Y.Z-original` gives those, and `--spfx-version X.Y.Z` the fixed ones.

- For a version with fixes, the tag is on a commit of its own. Its parent is the commit before the fixes,
  the one that the newest `Original-Templates:` line names, and it has the same files but for the
  README. That README is the one for the original templates: the install options and edits that they
  need, and commands with `-original`. `branch-readme.js --unfixed` writes it. No branch has the commit.
- When the original templates are replaced, the new ones go on the tip of the branch, the fixes are
  applied again in a commit on top, and the tag moves to a new commit on the new originals. Nothing is
  rebuilt.
- When `branch-readme.js` or `fixes.js` changes, the next `sync-microsoft.js --push` writes these
  READMEs again and moves every such tag to a new commit, whether or not its README came out different.
  Each commit names the two files as they were, in a `Readme-Tools:` line, which is how a check knows.
- For a version without fixes, the tag is on the tip of the branch and moves with it.
- The name has the form of a prerelease, such as `1.25.0-beta.0`, and a prerelease is a tag too. The
  tools leave out a name that ends in `-original` when they list versions.

### The tags

`version/latest`, `version/X.Y`, those for on-premises SharePoint and `version/X.Y.Z-original` are tags,
not branches. All but `-original` are each a second name for the commit at the tip of a version's branch, so there is no copy to keep in
step: the templates and the README are those of the version, and the README's commands have
`--spfx-version X.Y.Z`.

- The sync tool moves a tag when a newer version arrives, and when the version's branch gets a commit.
  So after `publish-version.js --push` for the version that a tag is on, run `sync-microsoft.js --push`.
- Moving a tag is a forced push, the only kind the tools make. Branches still only get commits added.
- A clone does not pick up a moved tag with a plain `git fetch`. The CLI is not affected: it downloads
  the ref each time. The sync tool asks the remote itself where the tags are.
- Never make a branch named after any of these tags: the name would then be ambiguous. Until
  December 2026 `version/latest` was a branch with its own commit and README; the sync tool deletes a
  branch of either name when it finds one.

## How templates are tested

Reproducing the generator says nothing about whether a project still installs and builds today.
`.claude/tools/build-test.js` tests that for one package manager: it scaffolds every template of a
version with `spfx create`, installs its dependencies, runs its `build` script and starts the local
server, under the Node that fnm selects from the project's `engines.node`.

```bash
WORK=/path/to/scratch/1.23.2      # outside this repo
mkdir -p "$WORK/src" && git archive origin/version/1.23.2 templates | tar x -C "$WORK/src"
node .claude/tools/build-test.js npm "$WORK" "$WORK/src/templates" /path/to/node_modules/@microsoft/spfx-cli/bin/spfx
```

A prerelease is a tag, so `origin/version/1.25.0-beta.0` does not exist. `git fetch origin version/X.Y.Z`
and then `git archive FETCH_HEAD templates` works for a branch and for a tag.

The first argument is `npm` or `pnpm`. pnpm is installed into the work
folder, in a version that suits the project's Node. `--pm-version` and `--install-arg` try another
version or an install option when a package manager fails, to find the cause before a fix is written. The `build-test-npm` and `build-test-pnpm` agents in `.claude/agents/` run
the tool for a version and report the cause of each failure.

## Documentation

- **`README.md` on `main`:** how to use this repo with the CLI.
- **`README.md` on a version branch:** the steps for that version, with the install commands for npm
  and pnpm. It is written by `.claude/tools/branch-readme.js`, which also holds the install
  commands of every version. Change the script, not the file:

  ```bash
  O=$(node .claude/tools/publish-version.js --original 1.21.1)    # the commit with the original templates
  git archive $O templates | tar x -C "$WORK"
  node .claude/tools/branch-readme.js --original=$O 1.21.1 "$WORK/templates" > "$WORK/README.md"
  ```

  `publish-version.js` does this when it publishes, so there is rarely a reason to do it by hand.

  ```bash
  node .claude/tools/publish-version.js 1.21.1 --push
  ```

- **`MAINTAINERS.md`:** this file.
- **The version table in the `main` README** is written by `node .claude/tools/sync-microsoft.js --table`.

After adding a version branch from the generator, add its install commands to `branch-readme.js`, write
its README, add fixes if a plain install fails, and rewrite the table. For a version from Microsoft, the `sync-microsoft` skill covers this.
