# Maintaining this repo

For people who change this repo. To use the templates, see the [README](README.md).

Every SPFx version from 1.0.0 on has its templates here, so the work that is left is to keep up: take
each new version from Microsoft, test it with npm and pnpm, and fix what a plain install breaks. This
file describes that. How the templates for 1.0.0 to 1.24.2 were made from the Yeoman generator, and how
the first fixes were applied, is a finished job, recorded in
[docs/generator-conversion.md](docs/generator-conversion.md).

- [Where the templates come from](#where-the-templates-come-from)
- [Branches and tags](#branches-and-tags)
- [Sync with Microsoft](#sync-with-microsoft)
- [Test with npm and pnpm](#test-with-npm-and-pnpm)
- [Fixes](#fixes)
- [Examples](#examples)
- [How the refs work](#how-the-refs-work)
- [Documentation](#documentation)
- [The tools](#the-tools)

## Where the templates come from

- **1.25.0 and later, prereleases included:** copied from Microsoft's templates in
  [SharePoint/spfx](https://github.com/SharePoint/spfx). Every new version arrives this way.
- **1.24.2 and older:** derived here from the output of the Yeoman generator
  (`@microsoft/generator-sharepoint`), so that `spfx create` reproduces what the generator created. See
  [docs/generator-conversion.md](docs/generator-conversion.md).

These are the **original templates**, and the tag `version/X.Y.Z-original` is on them. On top of them, a
version branch carries the [fixes](#fixes) that make a plain install, build and local server work.

## Branches and tags

| Ref | Kind | Holds |
|---|---|---|
| `main` | branch | The documentation, and the tools in `.claude/tools/`. No templates. |
| `version/X.Y.Z` | branch | Templates for exactly SPFx X.Y.Z, in `templates/`: the original templates with the fixes. |
| `version/next` | branch | The newest version of all: a prerelease while one is newer than the newest stable version. Each new prerelease goes on its tip and is tagged there. For `--spfx-version next`. |
| `version/X.Y.Z-tag.N` | tag | Templates for a prerelease, such as `version/1.25.0-beta.0`: a commit of the branch `version/next`. |
| `version/latest` | tag | The commit at the tip of the newest stable version's branch. The CLI uses it when it is given no `--spfx-version`. |
| `version/X.Y` | tag | The commit at the tip of the newest stable version of a minor, such as `version/1.24` on 1.24.2. For `--spfx-version 1.24`. |
| `version/sp2016`, `version/sp2019`, `version/spse` | tag | The commit at the tip of the version that an on-premises SharePoint supports: 1.1.0, 1.4.1 and 1.4.1. For `--spfx-version sp2019`. |
| `version/X.Y.Z-original` | tag | The original templates of a version. It does not move. For `--spfx-version X.Y.Z-original`. |

There are no other branches, and no other tags. [How the refs work](#how-the-refs-work) has the details
of each.

### What a version branch holds

The `templates/` folder, the `examples/` folder with the project that each template gives, its own
`README.md`, `.gitattributes`, and a license notice. The tools and the other documents are on `main`.

- **A version branch is the place where its templates are changed.** A fix is a pull request against
  the branch, like any other change to a repo. No tool builds a branch or writes it again.
- **The README says where the original templates came from and lists every change made to them**, under
  "What was changed". `sync-microsoft.js` writes the first one, when it adds the version. After that it
  is edited on the branch, in the same pull request as the change it describes.
- **The license notice goes with the templates**, because each branch is downloaded on its own. For
  1.25.0 and later it is `templates/LICENSE`, Microsoft's MIT license, copied with the templates. For
  1.24.2 and older it is `NOTICE.md` in the root, which says that the templates were made from the output
  of Microsoft's generator of that version, and links to its license terms. `LICENSE` on `main` is the
  MIT license for this repo's own work: the tools, the documentation and the fixes.
- **`.gitattributes` has one rule, `* -text`.** It stops git from changing line endings, so that a clone
  on any system has the exact bytes of the templates, CRLF files included. The CLI does not need it,
  because it downloads the branch as an archive, but a clone used with `--local-source` does, and so does
  the commit that stores the templates. Check that your editor keeps the line endings of a file you fix.
- **The CLI treats any folder that contains a `template.json` as a template**, so the `templates/` folder
  is a convention, not a requirement.

### Rules on the branches

Three rulesets protect `main` and the `version/*` branches. Tags are not covered, which is why the sync
tool can move them.

| Ruleset | Applies to | Rules | Admins |
|---|---|---|---|
| Protect branches | `main`, `version/*` | No deletion, no force push. | No bypass. |
| Main PRs | `main` | A pull request with one approval, and resolved review threads. | Bypass when merging a pull request. |
| Version branches | `version/*` | A pull request with one approval. Only admins create or update. | Bypass always. |

- **Every change goes through a pull request**, to `main` and to a version branch alike. Its branch is
  deleted when it is merged.
- **An admin cannot approve their own pull request**, so an admin merges it with the bypass:
  `gh pr merge --admin`, or the bypass box on the page. Anyone else needs an admin's approval, and an
  admin to merge.
- **Copilot is not asked to review automatically.** Ask it on the page of a pull request when you want
  its view. [.github/copilot-instructions.md](.github/copilot-instructions.md) tells it what the templates
  are and what not to suggest.
- **`sync-microsoft.js` pushes straight to `version/*`** when it adds a version, which works for an admin
  only. It adds commits and never force-pushes a branch, so "Protect branches" does not stop it.

## Sync with Microsoft

This is the routine job. The `sync-microsoft` skill runs it from start to finish: type `/sync-microsoft`,
or `/sync-microsoft check` to only report. The steps below are what it does.

### What Microsoft publishes

Microsoft publishes its templates on moving branches of SharePoint/spfx. The original templates of each
version here are a copy of that repo's `templates/` folder, taken when the upstream branch held the
version:

| Upstream branch | Holds | Copied here as |
|---|---|---|
| `version/latest` | The current stable release, 1.24.1 today. | Not copied: see [below](#what-the-sync-covers-today) |
| `version/1.24` | The newest patch of 1.24, 1.24.2 today. | Not copied |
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
   | `same` | The original templates here match Microsoft's, or a tag is where it belongs. |
   | `NEW` | Microsoft has a version that is not here, or a tag does not exist yet. |
   | `MOVE` | A tag or `version/next` is not where it belongs. |
   | `SKIPPED` | Microsoft has templates for a version that was made from the generator here. Nothing is done. |
   | `CHANGED` | Microsoft changed the templates of a version after they were copied. The files are listed. |
   | `DECIDE` | The tool cannot tell what is right, and says why. |

2. **Settle `CHANGED` and `DECIDE`.** A changed version is left alone until the owner says yes, because
   people may rely on it as it is. Then it is taken with `--accept-changed=X.Y.Z`: Microsoft's changes are
   merged with the fixes on the branch. If the two touch the same lines, the tool says so and leaves the
   branch alone, and the change is made by pull request.
3. **Publish.** `node .claude/tools/sync-microsoft.js --push` creates the new branches with their first
   README and their `-original` tag, and moves the other tags, in one push that either succeeds as a
   whole or does nothing. A new version has Microsoft's templates as they are, and its README says that
   it has not been tested yet.
4. **Test every new or accepted version with npm and pnpm.** See
   [Test with npm and pnpm](#test-with-npm-and-pnpm). A version is not finished until all its templates
   install, build and serve with both.
5. **Fix what a plain install breaks**, add the examples, and record the test: one pull request against
   the version's branch. See [Fixes](#fixes) and [Examples](#examples). Open it also when nothing needs
   a fix, because the branch still needs its examples and the README has to say that the version was
   tested.
6. **Move the tags.** After the pull request is merged, `sync-microsoft.js --push` puts `version/latest`
   and the other tags on the new tip of the branch.
7. **Update `main`**, in one pull request: the results in
   [.claude/test-results.md](.claude/test-results.md), the fixes in [docs/fixes.md](docs/fixes.md), the
   version table in `README.md` (`sync-microsoft.js --table`), and the table of copies above.
8. **Prove it.** `sync-microsoft.js` ends with `In step with Microsoft.`, and
   `spfx list-templates --template-url https://github.com/DonKirkham/spfx-cli-templates` shows the
   version that `version/latest` is on.

### What the sync covers today

- **Only the prerelease on `version/next` is compared with Microsoft's.** Microsoft's repo has CLI
  templates for 1.24.1 and 1.24.2 too, but here every version before 1.25.0 comes from the generator, so
  the tool reports those two as `SKIPPED` and leaves `version/1.24.1` and `version/1.24.2` alone. The
  constant `FIRST` in `sync-microsoft.js` is where that line is drawn.
- **1.25.0 will be the first stable version that the sync adds.** Use it to confirm the whole job: a new
  branch `version/1.25.0` with its first README, the tag `version/1.25.0-original` on the same commit,
  `version/latest` and `version/1.25` on the branch, and the version table in `README.md`.

## Test with npm and pnpm

A copy that matches Microsoft's says nothing about whether a project installs and builds today: the
packages that a template depends on keep moving. [`build-test.js`](.claude/tools/build-test.js) tests
that for one package manager. It scaffolds every template of a version with `spfx create`, installs its
dependencies, runs its `build` script and starts the local server, under the Node that fnm selects from
the project's `engines.node`. When an `examples/` folder lies beside the templates, it first checks each
template against its example, as [`examples.js`](.claude/tools/examples.js) does.

```bash
V=1.24.2; WORK=/path/to/scratch/$V      # outside this repo
SPFX=/path/to/node_modules/@microsoft/spfx-cli/bin/spfx
mkdir -p "$WORK/src" && git fetch origin version/$V && git archive FETCH_HEAD templates $(git ls-tree --name-only FETCH_HEAD examples) | tar x -C "$WORK/src"
node .claude/tools/build-test.js npm  "$WORK/npm"  "$WORK/src/templates" "$SPFX"
node .claude/tools/build-test.js pnpm "$WORK/pnpm" "$WORK/src/templates" "$SPFX"
```

`git fetch origin version/X.Y.Z` and then `FETCH_HEAD` works for a branch and for a tag, so also for a
prerelease. To test a fix before it is merged, give the tool the `templates/` folder of your checkout of
the fix branch instead.

- **A version passes** when every template matches its example, installs, builds and serves with npm and
  with pnpm, with no `--install-arg` and no `--pm-version`.
- **The examples check is part of the run.** The line of a template starts with `example ok` or
  `example FAILED`. A template whose example does not match fails, and is still installed, built and
  served, so a template that is being changed can be tested before its example is written again. The
  files that differ are in `example.log`. An `-original` tag has no examples, and the check is then left
  out; `--no-examples` leaves it out too, and `--examples=<dir>` names another folder.
- **The agents do the same and explain failures.** `build-test-npm` and `build-test-pnpm`, in
  `.claude/agents/`, run the tool for a version and report the cause of each failure.
- **One run at a time.** A second `build-test.js` on the same machine waits until the first has finished,
  so both agents can be started together and take their turns. Installs that run side by side slow each
  other down: with npm a template then takes 5 to 14 minutes to install.
- **npm installs with `--no-audit`.** The audit asks the registry about every package after the install
  and changes nothing in `node_modules`.
- **Start each run with empty caches.** [`lane.sh`](.claude/tools/lane.sh) runs `build-test.js` with a
  home folder of its own: empty npm cache and pnpm store, no user `.npmrc`, and a copy of the development
  certificate, without which `gulp serve` fails. It needs bash, so Linux, macOS or WSL:

  ```bash
  FIX_WORK=/path/to/scratch .claude/tools/lane.sh 1.24.2-npm npm "$WORK/npm" "$WORK/src/templates" > "$WORK/npm.log"
  ```

  Use a new lane name for every full run, and look for the line `exit=` at the end of the log.
- **`--pm-version` and `--install-arg`** try another pnpm version or an install option when a package
  manager fails, to find the cause before a fix is written. They need `--label`, which keeps the run
  apart from the plain one.
- **Record the results** in [.claude/test-results.md](.claude/test-results.md), and in the README of the
  version, under "How this was tested". Until then that README says that the version has not been tested.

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

A fix is the smallest change to a template that makes a plain `npm install` and `pnpm install`, the build
and the local server work. It is made on the version's branch, by pull request.

- **The README of each branch lists the changes of that version**, under "What was changed".
- **[docs/fixes.md](docs/fixes.md) lists the fixes of all versions in one place.** It is kept by hand:
  every fix that is merged into a version branch is added to it, on `main`.
- **Ask the owner before fixing a version that came from Microsoft and that `version/latest` is on.**
  While 1.24.2 was Microsoft's copy and the latest, the owner had its fixes removed, and its README gave
  an install option for pnpm instead.

### The version of a template

The `version` in a template's `template.json` says whether the template was changed here. The CLI writes
it into `.spfx-scaffold.jsonl` of every project, so a project shows which state of a template it came from.

- **An original template keeps its version.** For 1.24.2 and older that is `0.0.1` in every template. For
  1.25.0 and later it is what Microsoft published, `0.0.1` or `1.0.0`.
- **A template that was changed has a higher patch number:** `0.0.2` after the first fix to a template
  that began at `0.0.1`, `1.0.1` for one that began at `1.0.0`. Each later fix to that template adds one
  more. A template that a fix does not touch keeps its number.
- **`template-versions.js` checks this for every version**, by comparing each branch with its `-original`
  tag: `node .claude/tools/template-versions.js`. It reads commits, so fetch first. A `-original` tag that
  was moved on GitHub stays as it was in a clone, and the tool stops when it finds one.
- **Microsoft has not said how it will number its templates.** Its numbers have not changed since each
  template was added. If it starts to raise them, a number raised here can meet the same number there.

### Make a fix

1. **Find the cause** in the log of a failing template. Choose the first method that works: correct the
   template's own fault; pin the package that breaks the build; list a package that the template uses
   but does not declare; add a settings file (`.npmrc`, `pnpm-workspace.yaml`).
2. **Branch off the version**, and change the template:

   ```bash
   git fetch origin version/1.24.3
   git switch -c fix-1.24.3-swiper FETCH_HEAD
   ```

   For a prerelease, branch off `version/next`. Change every template that has the fault, and nothing
   else: no reformatting, and the line endings as they are. Then raise the
   [version](#the-version-of-a-template) of each template you changed, with the tool from a checkout of
   `main` beside the branch: `node ../main/.claude/tools/template-versions.js --write 1.24.3`. After the
   first fix to a template, add one to its number by hand: the tool only makes sure that it is higher
   than the original.
3. **Test** the templates of your branch with npm and pnpm, as above. All templates of the version, not
   only the changed ones.
4. **Update the examples on the same branch:** `node .claude/tools/examples.js --update templates
   examples "$SPFX"`, from a checkout of `main` beside the branch. See [Examples](#examples).
5. **Edit `README.md` on the same branch:**
   - "What was changed": which templates, why, and the change itself, as the README of a fixed version
     such as [1.24.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.1#what-was-changed)
     shows it. Replace the line that says nothing was changed.
   - "Install the dependencies": take out the install option or the warning that the fix makes
     unnecessary.
   - "How this was tested": the month and year of the test.
6. **Open a pull request against the version's branch**, not against `main`:
   `gh pr create --base version/1.24.3`.
7. **After it is merged, run `node .claude/tools/sync-microsoft.js --push`**, so that the tags on that
   version move to the new commit.
8. **Add the fix to [docs/fixes.md](docs/fixes.md)**, in a pull request to `main`: the version's row in
   "By version", and the fix under "The fixes", with the same text as in the branch README. A fix that an
   earlier version already has only needs its version range widened. Name a new fix after what goes
   wrong without it, such as `install-scripts-error`, and end the heading with the install that it is
   for: `(npm)`, `(pnpm)` or `(both)`.

- **The same fault in several versions is one pull request per version.** Make the first, test it, then
  carry the commit over: `git cherry-pick` onto a branch off each other version, and test there too.
- **What a branch has changed** is the difference from its tag:
  `git fetch origin tag version/1.24.1-original`, then
  `git diff version/1.24.1-original origin/version/1.24.1 -- templates`.
- **Someone without write access** does the same from a fork. The fork must have the version branches:
  untick "Copy the `main` branch only" when forking.

### What earlier fixes taught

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

## Examples

Every version branch has an `examples/` folder, and so does `version/next`. It follows Microsoft's repo,
which keeps the output of each template beside it: `templates/` holds the templates and `examples/` the
project that each one gives. A check fails when the two no longer match, so a change to a template always
shows up as a change to a project that a person can read. Here that suits a fix well: the pull request
shows what the fix does to the project, and the check proves that the example was updated with the
template. It is also what Microsoft's repo asks of a change to its templates, so templates from here can
be offered there with their examples.

[`examples.js`](.claude/tools/examples.js) does both halves:

```bash
node .claude/tools/examples.js --update templates examples "$SPFX"   # write the examples
node .claude/tools/examples.js          templates examples "$SPFX"   # check them
```

- **One example per template**, in `examples/<template name>/`.
- **The inputs are those of Microsoft's test**, `tests/spfx-template-test/src/tests/templates.test.ts` in
  SharePoint/spfx, so an example here can be compared with the example of the same template there:

  | Option | Value |
  |---|---|
  | `--library-name` | `@spfx-template/<template name>` |
  | `--component-name`, `--component-alias`, `--component-description` | One set per template, such as `Minimal`, `Minimal` and `Minimal Web Part Description` for `webpart-minimal`. The table is at the top of `examples.js`. |
  | `--solution-name` | Only for the templates that Microsoft's test gives one, the two `single-page-application-` templates. |
  | `--package-manager` | `none` |
  | `SPFX_CI_MODE=1` in the environment | Makes the CLI give the same GUIDs on every run. |

- **Templates that Microsoft does not have** get inputs in the same style: `Knockout` for
  `webpart-knockout`, and an `-onprem` or `-onprem19` template takes the values of the template it is a
  variant of.
- **Random GUIDs are replaced.** A template made from the generator's output asks for a GUID of its own
  with `crypto.randomUUID()`, such as the ID of a field, and that differs on every run. The tool creates
  such a project twice and writes `00000000-0000-0000-0000-000000000001`, and so on, where the two differ.
- **Files are compared byte for byte.** Only `.spfx-scaffold.jsonl`, the CLI's own log, is left out.
- **Checked against Microsoft's:** for Microsoft's own templates of 1.24.2 the tool gives, for all 20 templates, exactly the files in
  `examples/` on Microsoft's `version/1.24` branch.

- **Checked against Microsoft's again, on `version/next`:** for the templates of 1.25.0-beta.0 the
  examples here are exactly the files in `examples/` on Microsoft's `version/next` branch, apart from the
  `pnpm-workspace.yaml` that a fix here adds to the five `ace-` templates. Microsoft's folder also has
  `test`, the example of its test's own template, and an `AGENTS.md`; neither belongs to a template.
- **When the examples change:**
  - **A new version from Microsoft** gets its examples in the pull request that records its test, step 5
    of [the steps](#the-steps). `sync-microsoft.js` does not copy Microsoft's `examples/`; they are
    written here with `examples.js --update`, so that they also match a fixed template.
  - **A fix** changes the examples in the same pull request as the template: run `examples.js --update`
    on the branch and commit what it changes.
  - **Microsoft adds a template:** `examples.js` stops with "no inputs for the template". Add the
    template's values from `TEMPLATE_CONFIGS` in Microsoft's test to the table in `examples.js`.
- **Line endings in 1.0.0 to 1.1.3.** A project of these versions has a `.gitattributes` of its own that
  says `* text=auto`, and in `examples/` git obeys it: a plain `git add` of a new file there turns CRLF
  into LF, and the check then fails. Before adding a new example file to one of these branches, put
  `* -text` in `.git/info/attributes` of your clone, which git reads first. A file that is already in
  the branch keeps its line endings without that.
- **The tags `version/X.Y.Z-original` have no examples.** The examples are on the version branch, for the
  templates as they are there. What a fix changed is the difference between the tag and the branch.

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
  A  templates of 1.25.0-beta.0, from Microsoft   <- tag version/1.25.0-beta.0-original
  B  a fix to them, merged from a pull request    <- tag version/1.25.0-beta.0
  C  templates of 1.25.0-beta.1                   (replaces every file)
                                                  <- tags version/1.25.0-beta.1-original and version/1.25.0-beta.1
  D  the files of version/1.25.0                  (1.25.0 is out, and no prerelease is newer)
  E  templates of 1.26.0-beta.0                   <- tag version/1.26.0-beta.0, and the tip
```

- **Only the newest version of all can still change.** While a prerelease is that version, a pull
  request against `version/next` changes it, and the sync tool then moves its tag to the new tip. An
  older prerelease stays as tagged.
- **A stable version that is newer than every prerelease** is put on the tip as a commit with that
  version's files (D above), so that `next` is never behind `latest`. It is renewed when that version's
  branch gets a commit.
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
templates and its README can still get a fix.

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
published. `--spfx-version X.Y.Z-original` gives those, and `--spfx-version X.Y.Z` the ones with the
fixes.

- **It is made with the version and does not move.** For a new version, `sync-microsoft.js` puts it on
  the commit that adds the templates, which is also the first commit of the branch. Fixes go on top, on
  the branch, and the tag stays behind.
- **It is how the tools know what Microsoft published.** The sync compares the templates at the tag
  with Microsoft's, not those on the branch, so a fix on the branch is never taken for a change by
  Microsoft.
- **It moves in one case:** when Microsoft changes the templates of a version and the change is accepted.
  The new templates go on a commit on top of the old originals, the tag moves there, and the branch gets
  a merge of that commit and its own changes.
- **For the versions fixed in December 2026** the tag is on a commit that no branch has: the original
  templates with a README of their own, which has the install options and edits that the unfixed
  templates need. [docs/generator-conversion.md](docs/generator-conversion.md#how-the-fixes-were-applied) says why.
- The name has the form of a prerelease, such as `1.25.0-beta.0`, and a prerelease is a tag too. The
  tools leave out a name that ends in `-original` when they list versions.

### The tags

`version/latest`, `version/X.Y`, those for on-premises SharePoint and `version/X.Y.Z-original` are tags,
not branches. All but `-original` are each a second name for the commit at the tip of a version's branch,
so there is no copy to keep in step: the templates and the README are those of the version, and the
README's commands have `--spfx-version X.Y.Z`.

- The sync tool moves a tag when a newer version arrives, and when the version's branch gets a commit.
  **So run `sync-microsoft.js --push` after every pull request that is merged into a version branch.**
  Until then `version/latest` and the others still name the commit before it.
- Moving a tag is a forced push, the only kind the tools make. Branches still only get commits added.
- A clone does not pick up a moved tag with a plain `git fetch`. The CLI is not affected: it downloads
  the ref each time. The sync tool asks the remote itself where the tags are.
- Never make a branch named after any of these tags: the name would then be ambiguous. The sync tool
  reports one and waits for a decision.

## Documentation

| Document | Written by | Change it by |
|---|---|---|
| `README.md` on `main` | hand, but for the version table | editing it; `sync-microsoft.js --table` for the table |
| `README.md` on a version branch | `branch-readme.js` once, when the version is added; then by hand | a pull request against the branch |
| `MAINTAINERS.md` | hand | editing it |
| [docs/fixes.md](docs/fixes.md) | a tool at first; now by hand | adding each fix that is merged into a version branch |
| [docs/generator-conversion.md](docs/generator-conversion.md) | hand | It is a record: only to correct it. |
| [.claude/test-results.md](.claude/test-results.md) | hand | adding the results of each test |

To see the README that a new version would get:

```bash
node .claude/tools/branch-readme.js 1.24.3 /path/to/its/templates
```

## The tools

All in `.claude/tools/`. Each starts with a comment that gives its usage. Run them under a current Node
(22 or later), from a clean checkout of an up-to-date `main`.

| Tool | Does |
|---|---|
| `sync-microsoft.js` | Compares with Microsoft's repo, adds new versions, moves the tags, writes the version table. |
| `branch-readme.js` | Writes the first README of a new version. |
| `build-test.js` | Checks every template of a version against its example, then installs, builds and serves it with npm or pnpm. |
| `inputs.js` | The solution and component names that `build-test.js` uses. |
| `examples.js` | Writes and checks the examples of a version. |
| `template-versions.js` | Checks that the version of each template says whether it was changed here, and writes it. |
| `lib.js` | Which pnpm goes with which Node. |
| `lane.sh` | Runs `build-test.js` with a home folder of its own, so that the caches start empty. |
