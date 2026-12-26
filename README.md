# SPFx templates by version

Templates for [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli), one
branch per SPFx version, from two sources:

- **Before 1.24.1:** derived here from the output of the Yeoman generator
  (`@microsoft/generator-sharepoint`), so that `spfx create` reproduces what the generator created.
- **1.24.1 and later:** copied unchanged from Microsoft's templates in
  [SharePoint/spfx](https://github.com/SharePoint/spfx). They are not regenerated or edited here.

## Using the templates

These steps use [fnm](https://github.com/Schniz/fnm) to manage Node versions. They are a first
draft: steps marked *untested* have not been tried end to end.

The CLI and the solution it creates usually need different Node versions. The CLI needs Node 22.14
or later; SPFx 1.15.2, for example, needs Node 12, 14 or 16. So the CLI creates the files, and the
install and build run afterwards under the solution's own Node.

### Set up once

1. Install fnm and enable switching on directory change in your shell profile:

   ```bash
   eval "$(fnm env --use-on-cd)"
   ```

   fnm then selects Node from `.node-version` or `.nvmrc`, or failing those from `engines.node` in
   `package.json`. Reading `engines.node` is on by default (`FNM_RESOLVE_ENGINES`).

2. Install a Node version the CLI supports and make it the default, so that `spfx` is available in
   any folder that is not a project:

   ```bash
   fnm install 24
   fnm default 24
   ```

3. Install the CLI under that Node:

   ```bash
   npm install -g @microsoft/spfx-cli
   ```

### For each new solution

4. From a folder that is not inside another project, create the solution. The CLI makes a
   subfolder named after the component.

   ```bash
   spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates \
     --spfx-version 1.15.2 --template webpart-react --component-name "Hello World"
   ```

   - `--spfx-version X.Y.Z` selects the branch `version/X.Y.Z`. It is required, and always the
     full three-part number: this repo has no `version/X.Y`, `version/latest` or `version/next`.
   - Leave `--package-manager` at its default, `none`. Otherwise the CLI runs the install under
     its own Node, not the solution's.
   - While this repo is private, the CLI needs a token: set `GITHUB_TOKEN`, for example with
     `GITHUB_TOKEN=$(gh auth token)` in front of the command.

5. Change into the new folder and open it in VS Code from there:

   ```bash
   cd hello-world
   code .
   ```

6. Open the integrated terminal. fnm switches to a Node that satisfies the solution's
   `engines.node`; check with `node -v`.

   - If fnm reports `Requested version ... is not currently installed`, it has left you on the
     default Node. Install a matching version, for example `fnm install 16`, and open a new
     terminal.
   - fnm picks the newest installed version that satisfies the range.
   - Only interactive terminals switch. VS Code tasks and extensions run under the Node that VS
     Code was started with, which is why step 5 starts it from the solution folder. *Untested.*

7. If the solution uses `pnpm` or `yarn`, install it for this Node version. Global packages are
   per Node version under fnm. A global `gulp-cli` or Heft is not needed: the commands below use
   the copy in the solution's `node_modules`.

8. Install the dependencies:

   ```bash
   npm install
   ```

   Many versions before 1.18.0 need an option here, and pnpm and yarn need one more often than npm.
   [INSTALLING.md](INSTALLING.md) lists the command for each version.

9. Build:

   ```bash
   npm run build
   ```

   Every template on every version branch was scaffolded, installed, built and served in December
   2026, with npm, pnpm and yarn. With the install commands in [INSTALLING.md](INSTALLING.md), all
   but a few templates build; the
   [exceptions and their causes](INSTALLING.md#templates-that-do-not-build) are listed there.
   [TEMPLATE-FIXES.md](TEMPLATE-FIXES.md) describes the template changes still to be made.

   For versions before 1.24.1 a clean build is still not guaranteed in future. The templates
   reproduce what the generator created at the time, and the packages they depend on keep moving.
   The 1.15.2 templates pin `eslint` to 8.7.0 for that reason: without it the lint step crashes.

## Branches

| Ref | Kind | Holds |
|---|---|---|
| `main` | branch | The tools in `.claude/tools/`. No templates. |
| `version/X.Y.Z` | branch | Templates for exactly SPFx X.Y.Z, in `templates/`. |
| `version/X.Y.Z-tag.N` | branch | Templates for a prerelease, such as `version/1.25.0-beta.0`. |

Every version branch is `main` plus a `templates/` folder.

From 1.22.0 the generator scaffolds Heft tooling unless given `--use-gulp`. The templates for
1.22.0 and later are those Heft solutions; there are no gulp variants.

From 1.8.2 to 1.12.1 the generator could also target SharePoint 2019 and SharePoint 2016. Those
solutions use the SPFx 1.4.1 and 1.1.0 packages, so they are separate templates, named with
`-onprem19` and `-onprem`: `webpart-react-onprem19`, for example. Two things those generators
cannot create are missing: a library on 1.8.2, which it only offers on beta packages, and the
SharePoint 2019 command set on 1.12.0 and 1.12.1, where the generator fails.

The oldest generators create less. 1.0 has web parts only. 1.1.0 and 1.1.1 have web parts only
here: they create an extension only by prompting, and fail on some. Up to 1.2.0 there are no
on-premises templates, because those generators create a SharePoint Online solution whatever
environment they are given as an option.

The CLI treats any folder that contains a `template.json` as a template, so the `templates/`
folder is a convention, not a requirement.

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

To copy a version, name the branch after the `spfxVersion` in the upstream `template.json` files,
not after the upstream branch:

```bash
git fetch --no-tags https://github.com/SharePoint/spfx version/1.24
git grep -h '"spfxVersion"' FETCH_HEAD -- 'templates/*/template.json' | sort -u   # e.g. 1.24.2
git switch -c version/1.24.2 main
git read-tree --prefix=templates/ -u FETCH_HEAD:templates
git commit -m "Add templates for SPFx 1.24.2"
```

When an upstream branch moves on to a new version, copy it to a new branch. An existing branch
keeps the version it is named for.

## Differences from generator output

These apply to the versions before 1.24.1. Templates match the generator file-for-file, with these
exceptions:

- `.yo-rc.json` is omitted. It records Yeoman's own state.
- GUIDs are generated by the CLI, so their values differ; their positions do not.
- The component manifest `alias` follows `--component-alias` when one is given. By default it is
  the same as the generator's.
- `engines.node` in `package.json` is the range that SPFx version supports, so that fnm can select
  a Node from it. Before 1.12.1 no SPFx package declares one, so it follows Microsoft's
  [compatibility table](https://learn.microsoft.com/sharepoint/dev/spfx/compatibility). The generator wrote `>=0.10.0` for 1.4.1 and no entry at all for 1.15.2.
- On 1.15.2, `eslint` is pinned to 8.7.0 in `devDependencies`.

The last two come from the `engines` and `pins` entries for the version in
`.claude/tools/matrix.js`. `templatize.js` applies them, and `verify.js` expects them.
