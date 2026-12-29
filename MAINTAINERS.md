# Maintaining this repo

For people who change this repo. To use the templates, see the [README](README.md).

Every SPFx version from 1.0.0 on has its templates here, so the work that is left is to keep up: take
each new version from Microsoft, test it with npm and pnpm, fix what a plain install breaks, and publish.
This file describes that. How the templates for 1.0.0 to 1.24.0 were made from the Yeoman generator is a
finished job, recorded in [docs/HowWeBuiltThis.md](docs/HowWeBuiltThis.md).

- [Where the templates come from](#where-the-templates-come-from)
- [Branches and tags](#branches-and-tags)
- [Sync with Microsoft](#sync-with-microsoft)
- [Test with npm and pnpm](#test-with-npm-and-pnpm)
- [Fixes](#fixes)
- [Publish](#publish)
- [Examples](#examples)
- [How the refs work](#how-the-refs-work)
- [Documentation](#documentation)
- [The tools](#the-tools)

## Where the templates come from

- **1.24.1 and later:** copied from Microsoft's templates in
  [SharePoint/spfx](https://github.com/SharePoint/spfx). Every new version arrives this way.
- **Before 1.24.1:** derived here from the output of the Yeoman generator
  (`@microsoft/generator-sharepoint`), so that `spfx create` reproduces what the generator created. See
  [docs/HowWeBuiltThis.md](docs/HowWeBuiltThis.md).

These are the **original templates**. On top of them, a version branch carries the [fixes](#fixes) that
make a plain install, build and local server work. [docs/fixes.md](docs/fixes.md) lists every fix of
every version.

## Branches and tags

| Ref | Kind | Holds |
|---|---|---|
| `main` | branch | The documentation, and the tools in `.claude/tools/`. No templates. |
| `version/X.Y.Z` | branch | Templates for exactly SPFx X.Y.Z, in `templates/`: the original templates with the fixes applied. |
| `version/next` | branch | The newest version of all: a prerelease while one is newer than the newest stable version. Each new prerelease goes on its tip and is tagged there. For `--spfx-version next`. |
| `version/X.Y.Z-tag.N` | tag | Templates for a prerelease, such as `version/1.25.0-beta.0`: a commit of the branch `version/next`. |
| `version/latest` | tag | The commit at the tip of the newest stable version's branch. The CLI uses it when it is given no `--spfx-version`. |
| `version/X.Y` | tag | The commit at the tip of the newest stable version of a minor, such as `version/1.24` on 1.24.2. For `--spfx-version 1.24`. |
| `version/sp2016`, `version/sp2019`, `version/spse` | tag | The commit at the tip of the version that an on-premises SharePoint supports: 1.1.0, 1.4.1 and 1.4.1. For `--spfx-version sp2019`. |
| `version/X.Y.Z-original` | tag | The original templates of a version, with the README for them. For `--spfx-version X.Y.Z-original`. |

There are no other branches, and no other tags. [How the refs work](#how-the-refs-work) has the details
of each.

### What a version branch holds

Only the `templates/` folder, its own `README.md`, `.gitattributes`, and a license notice. The tools and
the other documents are on `main`.

- **Never edit a version branch by hand.** It is built from the original templates and
  [`fixes.js`](.claude/tools/fixes.js), and the tools would put it back. A change to a template is a
  change to `fixes.js` on `main`.
- **The README** says where the original templates came from and lists every change made to them, under
  "What was changed". [`branch-readme.js`](.claude/tools/branch-readme.js) writes it.
- **The license notice goes with the templates**, because each branch is downloaded on its own. For
  1.24.1 and later it is `templates/LICENSE`, Microsoft's MIT license, copied with the templates. For
  1.24.0 and older it is `NOTICE.md` in the root, which says that the templates were made from the output
  of Microsoft's generator of that version, and links to its license terms. `LICENSE` on `main` is the
  MIT license for this repo's own work: the tools, the documentation and the fixes.
- **`.gitattributes` has one rule, `* -text`.** It stops git from changing line endings, so that a clone
  on any system has the exact bytes of the templates, CRLF files included. The CLI does not need it,
  because it downloads the branch as an archive, but a clone used with `--local-source` does, and so does
  the commit that stores the templates.
- **The CLI treats any folder that contains a `template.json` as a template**, so the `templates/` folder
  is a convention, not a requirement.

### Rules on the branches

Three rulesets protect `main` and the `version/*` branches. Tags are not covered, which is why the tools
can move them.

| Ruleset | Applies to | Rules | Admins |
|---|---|---|---|
| Protect branches | `main`, `version/*` | No deletion, no force push. | No bypass. |
| Main PRs | `main` | A pull request with one approval, and resolved review threads. Copilot is asked to review it. | Bypass when merging a pull request. |
| Version branches | `version/*` | A pull request with one approval. Only admins create or update. | Bypass always. |

- **A change to `main` always goes through a pull request.** Its branch is deleted when it is merged.
- **An admin cannot approve their own pull request**, so an admin merges it with the bypass:
  `gh pr merge --admin`, or the bypass box on the page. Anyone else needs an admin's approval.
- **The tools push straight to `version/*`**, which works for an admin only. They add commits and never
  force-push a branch, so "Protect branches" does not stop them.

## Sync with Microsoft

This is the routine job. The `sync-microsoft` skill runs it from start to finish: type `/sync-microsoft`,
or `/sync-microsoft check` to only report. The steps below are what it does.

### What Microsoft publishes

Microsoft publishes its templates on moving branches of SharePoint/spfx. The original templates of each
version here are a copy of that repo's `templates/` folder, taken when the upstream branch held the
version:

| Upstream branch | Holds | Copied here as |
|---|---|---|
| `version/latest` | The current stable release. | `version/1.24.1` |
| `version/1.24` | The newest patch of 1.24. | `version/1.24.2` |
| `version/next` | The next prerelease. | the tag `version/1.25.0-beta.0`, on the branch `version/next` |

- **Only `templates/` is copied.** The CLI reads nothing else from a template repository, and the rest of
  the upstream repo includes a test template that would otherwise appear in the template list. The
  commit message of each copy records the upstream branch and commit it was taken from.
- **A version is named after the `spfxVersion` in the upstream `template.json` files**, not after the
  upstream branch. An existing branch keeps the version it is named for: when an upstream branch moves on
  to a new version, that becomes a new branch here.
- **A prerelease that Microsoft publishes and replaces between two runs is missed.** So run the sync when
  a new SPFx version or prerelease appears on npm.

### The steps

1. **Check.** `node .claude/tools/sync-microsoft.js` changes nothing. It reports which versions are new,
   and whether the original templates of those already here still match Microsoft's byte for byte.

   | Line | Meaning |
   |---|---|
   | `same` | The original templates here match Microsoft's. The fixes or the README may still be out of date. |
   | `NEW` | Microsoft has a version that is not here, or a tag does not exist yet. |
   | `MOVE` | A tag or `version/next` is not where it belongs. |
   | `CHANGED` | Microsoft changed the templates of a version after they were copied. The files are listed. |
   | `DECIDE` | The tool cannot tell what is right, and says why. |

2. **Settle `CHANGED` and `DECIDE`.** A changed version is left alone until the owner says yes, because
   people may rely on it as it is. Then it is taken with `--accept-changed=X.Y.Z`.
3. **Publish.** `node .claude/tools/sync-microsoft.js --push` creates the new branches, applies the fixes
   that `fixes.js` already has for them, writes the READMEs and moves the tags, in one push that either
   succeeds as a whole or does nothing. The README of a new version says that it has not been tested
   yet.
4. **Test every new or accepted version with npm and pnpm.** See
   [Test with npm and pnpm](#test-with-npm-and-pnpm). A version is not finished until all its templates
   install, build and serve with both.
5. **Fix what a plain install breaks.** See [Fixes](#fixes). Test again with the fixes applied.
6. **Update `main`**, in one pull request: the test date in `TESTED` in `branch-readme.js`, any new entry
   in `fixes.js`, the results in [.claude/test-results.md](.claude/test-results.md), the version table in
   `README.md` (`sync-microsoft.js --table`), [docs/fixes.md](docs/fixes.md) (`fixes-doc.js`), and the
   table of copies above.
7. **Publish again from the updated `main`.** `publish-version.js X.Y.Z --push` for a stable version that
   got fixes, then `sync-microsoft.js --push`, which writes the test results into the READMEs and moves
   the tags to the new commits.
8. **Prove it.** `sync-microsoft.js` ends with `In step with Microsoft.`, and
   `spfx list-templates --template-url https://github.com/DonKirkham/spfx-cli-templates` shows the
   version that `version/latest` is on.

## Test with npm and pnpm

A copy that matches Microsoft's says nothing about whether a project installs and builds today: the
packages that a template depends on keep moving. [`build-test.js`](.claude/tools/build-test.js) tests
that for one package manager. It scaffolds every template of a version with `spfx create`, installs its
dependencies, runs its `build` script and starts the local server, under the Node that fnm selects from
the project's `engines.node`.

```bash
V=1.24.2; WORK=/path/to/scratch/$V      # outside this repo
SPFX=/path/to/node_modules/@microsoft/spfx-cli/bin/spfx
mkdir -p "$WORK/src" && git fetch origin version/$V && git archive FETCH_HEAD templates | tar x -C "$WORK/src"
node .claude/tools/build-test.js npm  "$WORK/npm"  "$WORK/src/templates" "$SPFX"
node .claude/tools/build-test.js pnpm "$WORK/pnpm" "$WORK/src/templates" "$SPFX"
```

`git fetch origin version/X.Y.Z` and then `FETCH_HEAD` works for a branch and for a tag, so also for a
prerelease.

- **A version passes** when every template installs, builds and serves with npm and with pnpm, with no
  `--install-arg` and no `--pm-version`.
- **The agents do the same and explain failures.** `build-test-npm` and `build-test-pnpm`, in
  `.claude/agents/`, run the tool for a version and report the cause of each failure. Run them at the
  same time.
- **Start each run with empty caches.** The maintainer's `lane.sh`, kept outside this repo in
  `../fix-plan/`, runs `build-test.js` with a home folder of its own: empty npm cache and pnpm store, no
  user `.npmrc`, and a copy of the development certificate, without which `gulp serve` fails.
- **`--pm-version` and `--install-arg`** try another pnpm version or an install option when a package
  manager fails, to find the cause before a fix is written. They need `--label`, which keeps the run
  apart from the plain one.
- **Record the results** in [.claude/test-results.md](.claude/test-results.md), and add the version to
  `TESTED` in `branch-readme.js`, with the month and year. Until then its README says that it has not
  been tested.

### Which pnpm

Always the newest pnpm that runs on the project's Node. `pnpmMajorFor` in `.claude/tools/lib.js` has
the table, and `build-test.js` and the branch READMEs both use it. An older pnpm is never the fix. When
a new pnpm major comes out, add it there and test again the versions whose Node it runs on.

### Limits

- **Only the newest Node is tested, by decision.** A version passes when its templates work on the highest
  Node in their `engines.node` range, which is the one fnm picks, with the newest pnpm for that Node.
  Older Nodes in the range are not tested, and failures there are not fixed. A known one: on 1.18.0 with
  Node 16, `webpart-minimal` does not build with pnpm 8, because of `sax` 2. It works on Node 18.
- **Tests run on Linux only.**
- **Yarn is not tested, fixed for or documented.** npm has had its own cache for years, so the speed that
  was the main reason to choose yarn is no longer an advantage, and most templates needed fixes of their
  own for yarn.
- **npm on 1.22.0 to 1.23.2, 1.24.1 and 1.25.0-beta.0:** the `ace-` templates, the only ones
  that the fixes change, were tested again with the fixes. For the others the npm result is that
  of the unchanged originals.

## Fixes

`version/X.Y.Z` holds the original templates of that version with the smallest changes that make a plain
`npm install` and `pnpm install`, the build and the local server work. The changes are the fixes in
[`fixes.js`](.claude/tools/fixes.js).

- **[docs/fixes.md](docs/fixes.md) lists every change, for all versions.** `fixes-doc.js` writes it from
  `fixes.js` and the version branches. Do not edit it.
- **The README of each branch lists the changes of that version**, under "What was changed".
- **The one exception is 1.24.2**, the version that `version/latest` is on. It has no fixes, by decision
  of the owner, so its README gives an install option for pnpm instead. Ask before adding fixes for it,
  and for any later version that `version/latest` is on.

### Where the original templates are

They stay in the history of each branch. A commit that applies fixes names the commit that holds the
original templates in an `Original-Templates:` line of its message, and the newest such line counts. A
branch without one has no fixes, so its templates are the original ones.

```bash
O=$(node .claude/tools/publish-version.js --original 1.21.1)
git archive $O templates | tar x -C "$WORK/orig"       # the original templates
```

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
3. Test the fixed templates, as below.
4. Run `node .claude/tools/fixes-doc.js`, and merge `fixes.js` and `docs/fixes.md` to `main` in one pull
   request.
5. [Publish](#publish).

A change that someone else proposes for a template arrives the same way: as a pull request to `main` that
changes `fixes.js`. A pull request against a version branch cannot be kept, because the branch is built
from `fixes.js`.

### Test a fix

```bash
V=1.21.1; WORK=/path/to/scratch/$V      # outside this repo
SPFX=/path/to/node_modules/@microsoft/spfx-cli/bin/spfx
O=$(node .claude/tools/publish-version.js --original $V)
mkdir -p "$WORK/orig" && git archive $O templates | tar x -C "$WORK/orig"
node .claude/tools/apply-fixes.js $V "$WORK/orig/templates" "$WORK/fixed/templates"
node .claude/tools/build-test.js npm  "$WORK/npm"  "$WORK/fixed/templates" "$SPFX"
node .claude/tools/build-test.js pnpm "$WORK/pnpm" "$WORK/fixed/templates" "$SPFX"
```

- The version passes under the same rule as any other test: every template, npm and pnpm, no options.
- If `fixes.js` changed after the test started, `node .claude/tools/verify-fix.js $V "$WORK/orig/templates"
  "$WORK/fixed/templates"` must say that the tested templates are still what it gives.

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

## Publish

Two tools publish. Both work on commits, never on the checkout. Without `--push` they only report. They
add commits to branches and never force-push one.

| Tool | Publishes |
|---|---|
| `sync-microsoft.js --push` | New versions from Microsoft, with their fixes and README. A prerelease, on `version/next`. All the tags. |
| `publish-version.js X.Y.Z... --push` | `version/X.Y.Z`: the original templates with the fixes from `fixes.js`, and the README. |
| `sync-microsoft.js --table` | The version table in the `main` README. Commit it through a pull request. |
| `fixes-doc.js` | [docs/fixes.md](docs/fixes.md). Commit it through a pull request. |

**Why there are two.** `sync-microsoft.js` only looks at the versions that Microsoft's repo holds at the
moment, which are the newest few. `publish-version.js` is how a change to `fixes.js` or to
`branch-readme.js` reaches the branch of any other stable version, which is every version before 1.24.1
and each newer one once Microsoft's branches have moved on. `sync-microsoft.js` also uses its code to
build a branch, so the two cannot disagree.

- **`publish-version.js` is for a stable version only.** A prerelease has no branch, and
  `sync-microsoft.js --push` applies its fixes.
- **After `publish-version.js --push`, run `sync-microsoft.js --push`.** The tags that are on that
  version (`version/latest`, `version/X.Y` and the like) then move to its new commit.
- **After a change to `branch-readme.js` or `fixes.js`**, `node .claude/tools/publish-version.js
  <versions>` without `--push` shows which branches are out of date.

## Examples

**Not in place yet.** The tool is here; the version branches have no `examples/` folder until a later
change adds them.

The plan follows Microsoft's repo, which keeps the output of each template beside it: `templates/` holds
the templates and `examples/` the project that each one gives. A check fails when the two no longer
match, so a change to a template always shows up as a change to a project that a person can read.

[`examples.js`](.claude/tools/examples.js) does both halves:

```bash
node .claude/tools/examples.js --update "$WORK/templates" "$WORK/examples" "$SPFX"   # write the examples
node .claude/tools/examples.js          "$WORK/templates" "$WORK/examples" "$SPFX"   # check them
```

- **One example per template**, in `examples/<template name>/`.
- **The inputs are those of Microsoft's test**, `tests/spfx-template-test/src/tests/templates.test.ts` in
  SharePoint/spfx, so an example here can be compared with the example of the same template there:

  | Option | Value |
  |---|---|
  | `--library-name` | `@spfx-template/<template name>` |
  | `--component-name`, `--component-alias`, `--component-description` | One set per template, such as `Minimal`, `Minimal` and `Minimal Web Part Description` for `webpart-minimal`. The table is at the top of `examples.js`. |
  | `--package-manager` | `none` |
  | `SPFX_CI_MODE=1` in the environment | Makes the CLI give the same GUIDs on every run. |

- **Templates that Microsoft does not have** get inputs in the same style: `Knockout` for
  `webpart-knockout`, and an `-onprem` or `-onprem19` template takes the values of the template it is a
  variant of.
- **Random GUIDs are replaced.** A template made from the generator's output asks for a GUID of its own
  with `crypto.randomUUID()`, such as the ID of a field, and that differs on every run. The tool creates
  such a project twice and writes `00000000-0000-0000-0000-000000000001`, and so on, where the two differ.
- **Files are compared byte for byte.** Only `.spfx-scaffold.jsonl`, the CLI's own log, is left out.
- **Checked against Microsoft's:** for 1.24.2 the tool gives, for all 20 templates, exactly the files in
  `examples/` on Microsoft's `version/1.24` branch.

Still to decide when the examples are added: whether a version branch holds them for the fixed templates
only or also at the `-original` tag, and how `publish-version.js` and `sync-microsoft.js` write them with
the templates.

## How the refs work

### `version/latest`

Without `--spfx-version`, the CLI fetches the ref `version/latest` from whichever repo it is pointed
at. Here that is a tag on the newest stable version, and the sync tool moves it; see
[The tags](#the-tags).

It can be ahead of Microsoft's branch of the same name. In December 2026 Microsoft's held 1.24.1, while
1.24.2 was already on its `version/1.24` branch and was the latest version on npm.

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
- **1.23.0-beta.0, 1.23.0-beta.2 and 1.23.0-rc.1 are missing**: Microsoft published and replaced them
  before this repo copied prereleases.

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
not branches. All but `-original` are each a second name for the commit at the tip of a version's branch,
so there is no copy to keep in step: the templates and the README are those of the version, and the
README's commands have `--spfx-version X.Y.Z`.

- The sync tool moves a tag when a newer version arrives, and when the version's branch gets a commit.
- Moving a tag is a forced push, the only kind the tools make. Branches still only get commits added.
- A clone does not pick up a moved tag with a plain `git fetch`. The CLI is not affected: it downloads
  the ref each time. The sync tool asks the remote itself where the tags are.
- Never make a branch named after any of these tags: the name would then be ambiguous.

## Documentation

| Document | Written by | Change it by |
|---|---|---|
| `README.md` on `main` | hand, but for the version table | editing it; `sync-microsoft.js --table` for the table |
| `README.md` on a version branch | `branch-readme.js` | changing the script, then [publishing](#publish) |
| `MAINTAINERS.md` | hand | editing it |
| [docs/fixes.md](docs/fixes.md) | `fixes-doc.js` | changing `fixes.js`, then running the tool |
| [docs/HowWeBuiltThis.md](docs/HowWeBuiltThis.md) | hand | It is a record: only to correct it. |
| [.claude/test-results.md](.claude/test-results.md) | hand | adding the results of each test |

`branch-readme.js` also holds what the README of a version needs to know: when it was tested, and the
install options and edits that its original templates need. To see the README it would write:

```bash
O=$(node .claude/tools/publish-version.js --original 1.21.1)    # the commit with the original templates
git archive $O templates | tar x -C "$WORK"
node .claude/tools/branch-readme.js --original=$O 1.21.1 "$WORK/templates"
```

## The tools

All in `.claude/tools/`. Each starts with a comment that gives its usage. Run them under a current Node
(22 or later), from a clean checkout of an up-to-date `main`.

| Tool | Does |
|---|---|
| `sync-microsoft.js` | Compares with Microsoft's repo, publishes new versions, moves the tags, writes the version table. |
| `publish-version.js` | Builds and publishes one version branch: originals, fixes and README. |
| `fixes.js` | The fixes, as data. |
| `apply-fixes.js` | Applies the fixes to a folder of original templates. |
| `verify-fix.js` | Proves that fixed templates are the originals plus `fixes.js`, and nothing else. |
| `build-test.js` | Installs, builds and serves every template of a version with npm or pnpm. |
| `inputs.js` | The solution and component names that `build-test.js` uses. |
| `branch-readme.js` | Writes the README of a version branch. |
| `fixes-doc.js` | Writes `docs/fixes.md`. |
| `examples.js` | Writes and checks the examples of a version. |
| `lib.js` | Which pnpm goes with which Node. |
