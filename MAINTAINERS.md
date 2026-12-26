# Maintaining this repo

For people who change this repo. To use the templates, see the [README](README.md).

- [Where the templates come from](#where-the-templates-come-from)
- [Branches](#branches)
- [Changes to the default templates](#changes-to-the-default-templates)
- [Template fixes still to be made](#template-fixes-still-to-be-made)
- [How templates are made: before 1.24.1](#how-templates-are-made-before-1241)
- [How templates are made: 1.24.1 and later](#how-templates-are-made-1241-and-later)
- [How templates are tested](#how-templates-are-tested)
- [Documentation](#documentation)

## Where the templates come from

- **Before 1.24.1:** derived here from the output of the Yeoman generator
  (`@microsoft/generator-sharepoint`), so that `spfx create` reproduces what the generator created.
- **1.24.1 and later:** copied unchanged from Microsoft's templates in
  [SharePoint/spfx](https://github.com/SharePoint/spfx).

## Branches

| Ref | Kind | Holds |
|---|---|---|
| `main` | branch | The documentation, and the tools in `.claude/tools/`. No templates. |
| `version/X.Y.Z` | branch | Templates for exactly SPFx X.Y.Z, in `templates/`. |
| `version/X.Y.Z-tag.N` | branch | Templates for a prerelease, such as `version/1.25.0-beta.0`. |
| `version/latest` | branch | A copy of the newest stable version. The CLI uses it when it is given no `--spfx-version`. |

A version branch started as a copy of `main` plus a `templates/` folder. Its `README.md` is its own,
and its copy of the tools is not kept up to date: use those on `main`.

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
- **Framework packages on 1.0.0 to 1.0.2** are missing by mistake: see fix 1 below.

`engines.node` and the `eslint` pin come from the `engines` and `pins` entries in
`.claude/tools/matrix.js`. `templatize.js` applies them, and `verify.js` expects them.

**1.24.0** depends on the `1.24.0-rc.0` packages. That is what its generator wrote, not a change.

## Template fixes still to be made

**None of these has been applied.** Until then the branch READMEs tell users to make the edit in
their own project, and show it in full. Each fix was tried on scratch copies of the templates: create,
install, build and serve.

| # | Branches | Templates | Change | Advice |
|---|---|---|---|---|
| 1 | 1.0.0, 1.0.1, 1.0.2 | `webpart-knockout`, `webpart-react` | add the framework packages | apply |
| 2 | 1.3.0, 1.3.1 | `webpart-react-onprem` | `@types/react` 0.14.46 | apply |
| 3 | 1.3.0 | `webpart-knockout`, `webpart-knockout-onprem` | correct an import | apply |
| 4 | 1.8.0 | the six on-premises web parts | correct an import, remove `supportedHosts` | apply |
| 5 | 1.8.2 to 1.11.0 | 13 SharePoint Online templates | add `@types/prop-types` 15.7.3 | skip |

With fixes 1 to 4, all of their templates install, build and serve with npm, pnpm and yarn, using the
install commands in the README of their branch.

1. **A mistake here.** The 1.0.x generators add these packages with a separate `npm install`, which
   `--skip-install` skips. `run-yo.js` always passes that option, so the templates lack them, and
   `verify.js` compared against output with the same gap. No later generator does this.
2. **Generator fault**, corrected in 1.3.2. The TypeScript for SharePoint 2016 cannot read
   `@types/react` 15.0.38. Leave the SharePoint Online `webpart-react` on 15.0.38: it builds.
3. **Generator fault**, corrected in 1.3.1.
4. **Generator fault**, corrected in 1.8.1. Both changes are needed. The 1.8.1
   `webpart-react-onprem19` also moves from React 16.7.0 to 15.6.2, which is not needed to build and
   serve. Whether React 16.7.0 works on a SharePoint 2019 page has not been tested.
5. **Not needed.** The `--before` install commands already solve this; a pin would make plain
   `npm install` work. It has to go in `dependencies`: in `devDependencies`, npm 6 installs a second,
   newer copy inside `@types/react`. It concerns `webpart-react` and
   `extension-fieldcustomizer-react` on 1.8.2, 1.9.1, 1.10.0 and 1.11.0,
   `extension-application-customizer` on 1.9.1, 1.10.0 and 1.11.0, and `webpart-knockout` and
   `webpart-noframework` on 1.9.1. Tried with npm only.

### Changes to the tools

`verify.js` compares templates with the generator's output, so it reports each fix as a difference
until the tools know about it. `templatize.js` would also undo the fixes if it were run again.

- **Pins per template.** `pins` in `matrix.js` applies to every template of a version. Fix 2 needs a
  pin on one template only, since a version-wide pin would also change `webpart-react`.
- **Pins in `dependencies`.** A new pin can only be added to `devDependencies`. Fixes 1 and 5 need
  `dependencies`.
- **Source edits.** Fixes 3 and 4 change files other than `package.json`. `templatize.js` and
  `verify.js` need a shared list of such edits per version and template.

### Steps when the fixes are made

1. Extend the tools as above and merge that to `main`.
2. Make the change on each branch: 1.0.0, 1.0.1, 1.0.2, 1.3.0, 1.3.1 and 1.8.0. Keep the line endings
   of each file.
3. Run `verify.js` for each version, and `build-test.js` on the changed templates with npm, pnpm and
   yarn.
4. Remove the edit from `branch-readme.js`, and write the branch READMEs again.
5. Move the fix from this section to [Changes to the default templates](#changes-to-the-default-templates).

### Failures without a template fix

- **`extension-search-query-modifier`, 1.11.0 to 1.15.2:** `@microsoft/sp-search-extensibility`
  exports the types it needs only in its beta typings.
- **`copilot-component-react` with yarn, 1.24.0 and later:** yarn runs out of memory while linking.
  npm and pnpm work.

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

Microsoft publishes these templates on moving branches of SharePoint/spfx. Each branch here is a
copy of that repo's `templates/` folder, taken when the upstream branch held the version the branch
is named for:

| Upstream branch | Holds | Copied here as |
|---|---|---|
| `version/latest` | The current stable release. | `version/1.24.1` |
| `version/1.24` | The newest patch of 1.24. | `version/1.24.2` |
| `version/next` | The next prerelease. | `version/1.25.0-beta.0` |

Only `templates/` is copied. The CLI reads nothing else from a template repository, and the rest of
the upstream repo includes a test template that would otherwise appear in the template list. The
commit message of each copy records the upstream branch and commit it was taken from.

Name the branch after the `spfxVersion` in the upstream `template.json` files, not after the upstream
branch. An existing branch keeps the version it is named for: when an upstream branch moves on to a
new version, that becomes a new branch here.

`.claude/tools/sync-microsoft.js` does all of this. Without options it only reports: which versions are
new, and whether those already here still match Microsoft's byte for byte. With `--push` it publishes.
If Microsoft has changed a version since it was copied, the tool lists the files and leaves the branch
alone until it is told to accept the change. The `sync-microsoft` skill runs the tool, has new versions
tested, and updates the documentation: type `/sync-microsoft`, or `/sync-microsoft check` to only report.

### `version/latest`

Without `--spfx-version`, the CLI fetches the branch `version/latest` from whichever repo it is pointed
at. Here that branch holds the newest stable version, and the sync tool moves it. Two differences from
Microsoft's branch of the same name:

- **It can be ahead.** In December 2026 Microsoft's held 1.24.1, while 1.24.2 was already on its
  `version/1.24` branch and was the latest version on npm.
- **It has no single-page application templates yet.** For Microsoft's repo only, the CLI switches to
  `version/next` when one of these is asked for. Here they need `--spfx-version 1.25.0-beta.0`.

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

The first argument is `npm`, `pnpm` or `yarn` (classic). pnpm and yarn are installed into the work
folder, in a version that suits the project's Node. `--pm-version` and `--install-arg` try another
version or an install option when a package manager fails: the templates are not changed to suit
one. The `build-test-npm`, `build-test-pnpm` and `build-test-yarn` agents in `.claude/agents/` run
the tool for a version and report the cause of each failure.

## Documentation

- **`README.md` on `main`:** how to use this repo with the CLI.
- **`README.md` on a version branch:** the steps for that version, with the install commands for npm,
  pnpm and yarn. It is written by `.claude/tools/branch-readme.js`, which also holds the install
  commands of every version. Change the script, not the file:

  ```bash
  git archive origin/version/1.21.1 templates | tar x -C "$WORK"
  node .claude/tools/branch-readme.js 1.21.1 "$WORK/templates" > "$WORK/README.md"
  ```

- **`MAINTAINERS.md`:** this file.
- **The version table in the `main` README** is written by `node .claude/tools/sync-microsoft.js --table`.

After adding a version branch from the generator, add its install commands to `branch-readme.js`, write
its README, and rewrite the table. For a version from Microsoft, the `sync-microsoft` skill covers this.
