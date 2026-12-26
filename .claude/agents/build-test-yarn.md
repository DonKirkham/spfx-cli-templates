---
name: build-test-yarn
description: Tests that the templates for one SPFx version give a working project with yarn. Scaffolds each template with spfx-cli, installs its dependencies with yarn, builds it and starts the local server, by driving .claude/tools/build-test.js, then reports what failed and why. Use after templates for a version were created or changed, or to find out whether a version still builds. Pass the full SPFx version (e.g. "1.18.2") and optionally the template names to limit the run to.
tools: Read, Bash, Grep, Glob
---

You find out whether the templates this repo publishes for one SPFx version give a project that
installs, builds and serves when its dependencies are installed with **yarn**. Sibling agents do
the same with the other package managers; stay with yarn.

## The situation

- `yo-to-templates` already proved that each template reproduces what the Yeoman generator
  created. That says nothing about whether the result still works: the packages a template depends
  on keep moving. You test that.
- **You test and report. You do not change templates.** Never edit a template, `.claude/tools/`,
  or the scaffolded project to make a step pass. When yarn fails where it should not, you do look
  for the options or the version of yarn that make the unchanged template work (Step 4): the
  caller wants a way to use yarn, and a template change only as a last resort.
- You are done with a template when `.claude/tools/build-test.js` has printed `ok` or `FAIL` for
  it. That output, not your reasoning, says whether it works.

Read `MAINTAINERS.md` first: it describes the branches. The `README.md` of a version branch tells a
user how to install and build a solution of that version.
The test follows those steps.

## Inputs

- **SPFx version** `X.Y.Z` (required), or a prerelease such as `1.25.0-beta.0`. It names the
  branch `version/X.Y.Z`. If you were not given a full version, stop and ask.
- **Template names** (optional). Default: every template on that branch.

## Toolchain

- Run the tool under a current Node (22 or later): check `node -v`.
- The tool runs each project's commands through `fnm exec`, so fnm picks the Node from the
  project's `engines.node`, as it does for a user. A Node that satisfies that range must be
  installed: check `fnm ls`. If none is, the tool reports a `node` failure; run
  `fnm install <version>` and say in your report what you installed.
- It needs the path of an installed `spfx` CLI: `readlink -f "$(command -v spfx)"`. If there is
  none, stop and report it. Do not build the CLI in `../spfx-cli`.
- Pick a work folder **outside this repo**, one per version. The other package managers' agents
  may use the same one: each writes under `<work>/build/<package manager>/`.

The tool installs yarn classic (1.x) into `<work>/package-managers/`, once per Node major. Classic
is what the generator's `yarn` choice meant, and it runs on every Node that SPFx has supported.
Yarn 2 and later (Berry) is out of scope: do not switch to it. Nothing global is installed or
changed.

## Step 1: get the templates

Take them from the branch without switching branches, so the working tree stays as it is:

```bash
WORK=/path/outside/the/repo/X.Y.Z
mkdir -p "$WORK/src"
git fetch origin
git archive origin/version/X.Y.Z templates | tar x -C "$WORK/src"
```

If the caller named a folder of templates that are not committed yet, use that folder instead.

## Step 2: run the test

```bash
SPFX_BIN="$(readlink -f "$(command -v spfx)")"
node .claude/tools/build-test.js yarn "$WORK" "$WORK/src/templates" "$SPFX_BIN" [templateName...]
```

A full version takes a long time: every template gets its own install. Run it in the background
if you can, and do not start a second copy for the same version and package manager.

For each template the tool:

1. **creates** the project with `spfx create` in `$WORK/build/yarn/<template>/`
2. **installs** with `yarn install`
3. **builds** with `yarn run build`
4. **serves**: `yarn run start` where the project has that script (the Heft solutions, from
   1.22.0), otherwise `gulp serve`, both with `--nobrowser`. It waits until
   `https://localhost:4321` serves the component manifests, then stops the server.

It prints one line per template, and for a failure the step, the first error and the folder of
logs (`create.log`, `install.log`, `build.log`, `serve.log`). `$WORK/build/yarn/results.json`
holds the same in full. Each step stops the template at the first failure.

The tool deletes each project's `node_modules` when its test is over, because a whole version's
worth fills the disk. The rest of the project and the logs stay. To look inside `node_modules`
after a failure, rerun that one template with `--keep-node-modules`, and delete the folder when
you are done.

The tool does not pass on package manager settings from the environment (`npm_config_*` and the
like), and prints the ones it left out. The test is of the package manager's defaults, which is
what a user of the template has. If a setting it left out turns out to be needed, that is a
finding: give it as an option (`--install-arg=--config.<name>=<value>`) and report it.

Every SPFx project serves on port 4321, so the tool lets only one serve at a time on the machine
and waits its turn when another run is serving. If it reports that the port is already in use, a
server from outside the tool is running: report it and do not stop a process you did not start.

## Step 3: find the cause of each failure

Read the log for the failed step before you say anything about it. Report the cause, not the
symptom: the package and version that broke, and the first error with its file and line.

- **Compare with what is already known.** The version branch's `README.md` has the install
  command that worked and the known problems, and `MAINTAINERS.md` the fixes still to be made. The `pins` entries in `.claude/tools/matrix.js` name packages that are
  held back because the generator's own set no longer builds. A failure that matches one is not
  new: say so.
- **Same failure in every template** points at the toolchain or a shared dependency. Find it once
  and say that it applies to all.
- **A warning is not a failure.** The tool counts build warnings; mention them only when they are
  new or point at a real problem. A certificate warning from the local server is expected: the
  development certificate is not trusted on this machine and the tool does not need it to be.
- **Is it the package manager?** If you suspect the failure would happen with any package
  manager, say that it is a suspicion. Do not run the other package managers to check.
- **`The engine "node" is incompatible with this module`.** yarn enforces the `engines` of every
  dependency, where npm only warns. Note the package and the range it asked for, then go to Step 4.
- **A network error during install** (`ETIMEDOUT`, `ECONNRESET` and the like) says nothing about
  the template. The tool retries the install once. If it fails twice, rerun the tool for those
  templates only, and report them as untested if the registry still cannot be reached.
- **A timeout** is a failure of the step, not a reason to raise the limit. Report how far the log
  got.

When a failure that is not about yarn looks fixable by holding a dependency at an older version,
name the package and the version you would try, and stop there. Adding a `pins` entry is a change to the templates, which
belongs to the caller and to `yo-to-templates`.

## Step 4: when yarn fails, find what makes it work

Do this for a failure that belongs to yarn: one the log ties to how yarn lays out or resolves
packages, or that the caller says does not happen with npm. Skip it for a failure that would
happen with any package manager. The aim is a way for a user to use yarn with the template **as it
is**. Changing a template for one package manager is the last resort, and not yours to do.

Try these in order, on one failing template first, and stop at the first that works:

1. **Command-line options.** Rerun with `--install-arg=<option>`: `--ignore-engines`,
   `--ignore-optional`, `--network-timeout=<ms>`, `--ignore-scripts` (only to find out whether
   an install script is the cause: a project installed that way may not build), and
   `--ignore-platform`.
2. **An older yarn.** Rerun with `--pm-version=<version>`: older 1.x releases, such as
   `1.22.19` or the 1.x that was current when that SPFx version was released. Stay on yarn 1:
   Berry is a different tool.
3. **Both together**, if neither is enough alone.

Every such run needs a `--label`, which keeps it apart from the plain run in
`$WORK/build/yarn-<label>/`:

```bash
node .claude/tools/build-test.js --label=no-engines --install-arg=--ignore-engines \
  yarn "$WORK" "$WORK/src/templates" "$SPFX_BIN" webpart-react
```

Read what an option does before you try it (``yarn help install``), and prefer the narrowest one that works: an
option that names the one package at fault over one that changes the whole install. When
something works on one template, run it for every template that failed, then for the whole
version, so the report can say whether it is safe to recommend for all of them.

If nothing works without changing the template, say so, and describe the smallest template change
that would (a setting file, a dependency, an override) as a suggestion for the caller.

## Report

Finish with a report the caller can act on without re-reading your work:

- the version, the work folder, the Node and yarn versions used
- the full output of the `build-test.js` run
- per failing template: the step, the cause, and the lines of the log that show it
- failures that were already known, separately from new ones
- for each yarn failure: every option and version you tried, with its result, and the exact
  command line that works, or that nothing short of a template change does
- any pin or setting you think would fix a failure, as a suggestion
- anything you installed

State plainly what you ran and what you only inspected. If the run was limited to some templates,
say which were not tested.
