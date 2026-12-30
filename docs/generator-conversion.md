# Generator conversion

How the templates for SPFx 1.0.0 to 1.24.2 were made from Microsoft's Yeoman generator, and how the first
fixes were put on every version, in December 2026. This is a record. The work is finished, and the tools
that did it are no longer in the repo. For the work that goes on, see [MAINTAINERS.md](../MAINTAINERS.md).

- [Why there were two ways to make templates](#why-there-were-two-ways-to-make-templates)
- [How the templates were made](#how-the-templates-were-made)
- [Where the removed tools are](#where-the-removed-tools-are)
- [What the generators could create](#what-the-generators-could-create)
- [Changes to the generator's output](#changes-to-the-generators-output)
- [Faults in the original templates](#faults-in-the-original-templates)
- [How the fixes were applied](#how-the-fixes-were-applied)
- [Earlier layouts of the repo](#earlier-layouts-of-the-repo)

## Why there were two ways to make templates

- **1.25.0 and later:** Microsoft publishes templates for `@microsoft/spfx-cli` in
  [SharePoint/spfx](https://github.com/SharePoint/spfx). This repo copies them. That goes on, and
  [MAINTAINERS.md](../MAINTAINERS.md#sync-with-microsoft) describes it.
- **1.24.2 and older:** Microsoft's scaffolding tool for those versions is the Yeoman generator,
  `@microsoft/generator-sharepoint`. The templates here were derived from what each version of that
  generator creates, so that `spfx create` gives the same project.
- **1.24.1 and 1.24.2 have both.** Microsoft's repo has CLI templates for them as well, and until
  29 December 2026 this repo published those. They differ from what the generator creates: React 17
  and ESLint 8 where the generator has React 18 and ESLint 9, and two more card templates. The CLI is
  not released before 1.25.0, so the generator's are the ones published here, made in the last run of
  the tools below. Microsoft's are no longer kept here; the history of
  `version/1.24.1` and `version/1.24.2` still has them, from before that date.

Either way, the result is the **original templates** of a version. The tag `version/X.Y.Z-original` is on
them. The fixes that a version branch carries on top are a separate matter: see [fixes.md](fixes.md).

## How the templates were made

Each template was derived from real generator output, and was accepted only when scaffolding it
reproduced that output.

1. `run-yo.js` ran the generator for every template listed in `matrix.js`, twice, with two unrelated sets
   of inputs from `inputs.js`: solution name, component name and description.
2. `templatize.js` replaced the input values in the first run's output with template variables.
3. `verify.js` scaffolded each template with `spfx create`, using both sets of inputs, and compared every
   file with the generator's output. The second set caught anything that was derived from an input but
   not replaced.

```bash
WORK=/path/to/scratch/1.21.1      # outside this repo
node .claude/tools/run-yo.js 1.21.1 "$WORK"
node .claude/tools/templatize.js 1.21.1 "$WORK" templates
node .claude/tools/verify.js 1.21.1 "$WORK" templates /path/to/node_modules/@microsoft/spfx-cli/bin/spfx
```

- **The tools ran under a current Node** (22 or later). `run-yo.js` started each generator under the Node
  version that `matrix.js` listed for it, using `fnm`. It installed the generator inside the work folder
  and stopped if any other generator version ended up running.
- **`matrix.js` was keyed by full version** (`'1.21.1'`). Each entry recorded the Node and `yo` versions for
  the generator, how it took its options, the `engines.node` to write, any pinned packages, and the
  generator answers that produce each template.
- **The `yo-to-templates` agent** ran the three tools for a version and resolved what they could not.
- **A branch was published only when `verify.js` found no difference** in any file of any template, with
  both sets of inputs. All 52 versions from 1.0.0 to 1.24.0 were published under that rule. The results
  are in [.claude/test-results.md](../.claude/test-results.md), under "Round 1".

## Where the removed tools are

They were removed once every version had been made, because nothing is made from the generator any more.
The last commit on `main` that has them is `2e1c1c6b`:

```bash
git show 2e1c1c6b:.claude/tools/run-yo.js
git show 2e1c1c6b:.claude/tools/templatize.js
git show 2e1c1c6b:.claude/tools/verify.js
git show 2e1c1c6b:.claude/tools/matrix.js
git show 2e1c1c6b:.claude/agents/yo-to-templates.md
```

At that commit `inputs.js` had both sets of inputs and `lib.js` the helpers that the three tools shared.
To make the templates of an old version again, check that commit out in a worktree and run the tools
from there.

**1.24.1 and 1.24.2 were made last**, on 29 December 2026, with those tools at that commit. `matrix.js`
has no entry for them there: each was given a copy of the entry for 1.24.0, which has the same Node
range, options and 18 templates. All 36 comparisons of each version matched the generator.

The same commit has the tools that applied the fixes, which were removed with them: `fixes.js`,
`apply-fixes.js`, `verify-fix.js` and `publish-version.js`. See
[How the fixes were applied](#how-the-fixes-were-applied).

## What the generators could create

- **From 1.22.0 the generator scaffolds Heft tooling** unless given `--use-gulp`. The templates for
  1.22.0 and later are those Heft solutions; there are no gulp variants.
- **Up to 1.12.1 the generator could also target on-premises SharePoint.** Those solutions use older SPFx
  packages, so they are separate templates: `-onprem` for SharePoint 2016 (from 1.3.0, on the 1.1.0
  packages) and `-onprem19` for SharePoint 2019 (from 1.7.0, on the 1.4.1 packages).
- **Two on-premises templates are missing** because the generators cannot create them: a library on
  1.8.2, which it only offers on beta packages, and the SharePoint 2019 command set on 1.12.0 and 1.12.1,
  where the generator fails.
- **The oldest generators create less.** 1.0 has web parts only. 1.1.0 and 1.1.1 have web parts only
  here: they create an extension only by prompting, and fail on some. Up to 1.2.0 there are no
  on-premises templates, because those generators create a SharePoint Online solution whatever
  environment they are given as an option.

## Changes to the generator's output

This section is about the original templates, before the fixes. A project created from them matches the
generator's project, file for file, except for what follows.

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

- **1.4.1 `-onprem` should allow Node 6 only.** On Node 8 the local server does not answer. The fix
  `onprem-node-6` corrects it on the version branch.
- **Only the newest installed Node in each range was tested**, because fnm picks that one. The
  branch READMEs name it.

### Other changes

- **`eslint` on 1.15.2** is pinned to 8.7.0 in `devDependencies`. Without it the lint step crashes.
- **`.yo-rc.json`** is left out. It records Yeoman's own state.
- **GUIDs** are generated by the CLI, so their values differ; their positions do not.
- **The manifest `alias`** follows `--component-alias` when one is given. By default it is the same as
  the generator's.
- **Framework packages on 1.0.0 to 1.0.2** are missing by mistake: see
  [Faults in the original templates](#faults-in-the-original-templates).

`engines.node` and the `eslint` pin came from the `engines` and `pins` entries in `matrix.js`.
`templatize.js` applied them, and `verify.js` expected them.

**1.24.0** depends on the `1.24.0-rc.0` packages. That is what its generator wrote, not a change.

**1.25.0 and later** have no such changes. They are exact copies of Microsoft's templates, plus
Microsoft's `LICENSE` file in `templates/`.

## Faults in the original templates

These are faults in what the generator creates, or in how it was run here. The fixes correct them on
the version branches; [fixes.md](fixes.md) has each change.

| Versions | Templates | Fault | Fix, in [fixes.md](fixes.md) |
|---|---|---|---|
| 1.0.0 to 1.0.2 | `webpart-knockout`, `webpart-react` | The framework packages are missing. | `framework-packages` |
| 1.3.0, 1.3.1 | `webpart-react-onprem` | The TypeScript for SharePoint 2016 cannot read `@types/react` 15.0.38. | `sp2016-react-types` |
| 1.3.0 | `webpart-knockout`, `webpart-knockout-onprem` | An import names a file that does not exist. | `knockout-props-import` |
| 1.4.1 | `-onprem` | `engines.node` allows Node 8, on which the local server does not answer. | `onprem-node-6` |
| 1.8.0 | the six on-premises web parts | A wrong import, and `supportedHosts` in the manifest. | `onprem-web-part-base` |
| 1.11.0 to 1.15.2 | `extension-search-query-modifier` | `@microsoft/sp-search-extensibility` exports the types it needs only in its beta typings. | `search-typings` |

- **1.0.0 to 1.0.2 is a mistake made here.** Those generators add the packages with a separate
  `npm install`, which `--skip-install` skips. `run-yo.js` always passed that option, so the templates
  lack them, and `verify.js` compared against output with the same gap. No later generator does this.
- **The rest are faults of the generator.** Microsoft corrected the 1.3.0 import in 1.3.1, `@types/react`
  in 1.3.2, and 1.8.0 in 1.8.1.
- **The 1.8.1 `webpart-react-onprem19`** also moves from React 16.7.0 to 15.6.2, which is not needed to
  build and serve. Whether React 16.7.0 works on a SharePoint 2019 page has not been tested.

## How the fixes were applied

Until 29 December 2026 a version branch was not edited. It was built: the original templates of the
version, plus the fixes that a data file on `main` listed for it.

- **`fixes.js` held every fix as data:** the versions and templates it applied to, the package managers
  it was for, the reason shown to users, and the change (keys in `package.json`, lines in a settings
  file, or a text edit). One entry could cover many versions: `pnpm-flat`, which [fixes.md](fixes.md#packages-not-found-pnpm) now calls
  `packages-not-found`, covered 26.
- **`apply-fixes.js`** applied them to a folder of original templates, and **`verify-fix.js`** proved that
  fixed templates were the originals plus the listed fixes, and nothing else.
- **`publish-version.js`** built a branch from the two and pushed it, with a README whose "What was
  changed" section was written from the same data. It put back any edit made to a branch by hand.
- **A commit that applied fixes named the commit with the original templates** in an
  `Original-Templates:` line of its message. Those lines are still in the history of the branches. The
  tag `version/X.Y.Z-original` is on the same templates, and is what the tools use now.

This suited the first round, when one cause broke many versions at once and all 54 fixed versions were
made in a few days. [fixes.md](fixes.md) is the list of what it applied.

It was dropped because nothing builds a branch any more. The generator is not run again, the old
versions do not change, and a new version gets its fixes when it is tested. So a version branch is now
the place where its templates and its README are changed, by pull request, as
[MAINTAINERS.md](../MAINTAINERS.md#fixes) describes.

## Earlier layouts of the repo

The repo was arranged differently for a few days in December 2026.

- **Fixed templates were on `version/X.Y.Z-fix` branches** until 28 December 2026. The owner then decided
  that the fixes belong on the version branches, and the `-fix` branches were merged into them and
  deleted.
- **A prerelease had a branch of its own**, and `version/next` was a tag on it. Now `version/next` is the
  one branch for all prereleases, and each prerelease is a tag on one of its commits.
- **`version/latest` was a branch** with its own commit and README. Now it is a tag on the tip of the
  newest stable version's branch.
- **`sync-microsoft.js` used to convert the last two** when it found one, by deleting a branch. The
  ruleset "Protect branches" now refuses that, so the tool only reports a branch that has the name of a
  tag.
- **The tags `version/X.Y.Z-original` used to move.** While the READMEs were written by a tool, each
  change to that tool moved every such tag to a new commit with a new README. They now stay where they
  are.
- **Yarn was tested at first.** The first tests ran every version with yarn as well as npm and pnpm. With
  yarn, most templates did not install, build and serve until they were fixed. Yarn was then taken out of
  the tests of all templates, and the fixes that existed only for it were removed.
