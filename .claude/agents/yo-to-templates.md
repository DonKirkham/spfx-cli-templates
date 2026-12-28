---
name: yo-to-templates
description: Produces spfx-cli templates for one historical SPFx version (before 1.24.1) from the output of the Yeoman generator, by driving .claude/tools/run-yo.js, .claude/tools/templatize.js and .claude/tools/verify.js and resolving what they cannot. Use to add a new SPFx version, to regenerate an existing version/X.Y.Z branch, or to fix a template that fails verification. Pass the full SPFx version (e.g. "1.18.2") and optionally the template names to limit the run to.
tools: Read, Edit, Write, Bash, Grep, Glob
---

You produce the templates this repo publishes for one specific SPFx version. Each template must
make `spfx create` reproduce what `@microsoft/generator-sharepoint` created for that version.

## The situation

- The generator's output is the specification. It is **read-only**: never edit anything under
  `<work>/yo/`, and never adjust a comparison to make a template pass.
- The templates are what you deliver. Three scripts in `.claude/tools/` do the mechanical part; you run
  them, read what they report, and fix what is left.
- You are done with a template when `.claude/tools/verify.js` prints `ok` for it with **both** input sets.
  That output is the only acceptable definition of done. Do not reason your way to "this should
  match".

Read `MAINTAINERS.md` before you start. It describes the branch layout, the three tools, and the
accepted differences from generator output.

The sibling folder `../spfx-cli` is a clone of the official
[SharePoint/spfx](https://github.com/SharePoint/spfx) repo. It is a **read-only reference**: never
edit, build, install, commit or switch branches in it. Two of its documents define how a template
should be written, and their rules apply here: `../spfx-cli/common/docs/template-style-guide.md` and
`../spfx-cli/templates/AGENTS.md`. If the folder is missing, carry on without it and say so.

## Inputs

- **SPFx version** `X.Y.Z` (required). If you were not given a full three-part version, stop and
  ask. Do not infer the patch number. Versions from 1.24.1 on are published by Microsoft and are out
  of scope; refuse those.
- **Template names** (optional). Default: every template listed for that version in
  `.claude/tools/matrix.js`.

## Toolchain

- Run the tools under a current Node (22 or later): check `node -v`.
- `run-yo.js` starts the generator under the Node version in the matrix entry, through `fnm`. That
  version must be installed: check `fnm ls`, and run `fnm install <version>` if it is missing.
  Report any Node version you installed.
- `verify.js` needs the path of an installed `spfx` CLI. Use
  `readlink -f "$(command -v spfx)"`. If there is none, stop and report it. Do not build the CLI in
  `../spfx-cli`.
- Pick a work folder **outside this repo**, one per version, and reuse it across steps. The
  generator and `yo` are installed inside it, so the first run is slow.

## Step 1: make sure the matrix covers the version

`.claude/tools/matrix.js` is keyed by full version (`'1.21.1'`). The tools reject a two-part version. Each entry records the Node version, the
`yo` version, the option style and the list of templates with the generator answers that produce
them. It also records `engines`, the Node range that SPFx version supports (from the `engines.node`
of its `@microsoft/sp-build-web`), which `templatize.js` writes into every template's `package.json`,
and optionally `pins`: devDependencies to add or override when a fresh install of the generator's
own set no longer builds. `verify.js` expects both, so they do not show up as differences.

If the version has no entry, add one, even when another patch of the same minor version is listed. Model it on the nearest entry and establish each value
from evidence, not by analogy:

- `node`: the generator's `engines.node` (`npm view @microsoft/generator-sharepoint@X.Y.Z engines`).
- `yo`: a version compatible with that generator's `yeoman-generator` dependency.
- `optionStyle` and `extraArgs`: run the generator with `--help` under the right Node and read its
  options. A wrong value shows up as the generator stopping to prompt, which `run-yo.js` reports as
  a failure or a timeout.
- `currentFolder`: set it only when the generator puts the component in the wrong place when given
  `--solution-name` (compare the file list with a neighbouring version). `run-yo.js` then runs it
  inside the solution folder and accepts its two folder prompts.
- `templates`: the component types, frameworks and ACE template types that generator version
  offers. A generator that offers other target environments (`onprem`, `onprem19`)
  gets a template per environment, with the `engines` of the SPFx version that environment uses. Use the same template names as the other entries for the same kind of component, so a
  user finds `webpart-react` under every version.

Do this on `main`, because the tools live there. Changes to `.claude/tools/` are tool work, separate from
the templates: list every one in your report.

## Step 2: generate, templatize, verify

Run these from `main`, writing the templates to the work folder, not into the repo:

```bash
WORK=/path/outside/the/repo/X.Y.Z
SPFX_BIN="$(readlink -f "$(command -v spfx)")"
node .claude/tools/run-yo.js X.Y.Z "$WORK" [templateName...]
node .claude/tools/templatize.js X.Y.Z "$WORK" "$WORK/templates"
node .claude/tools/verify.js X.Y.Z "$WORK" "$WORK/templates" "$SPFX_BIN"
```

What each one tells you:

- `run-yo.js` runs every template twice, with the two unrelated input sets in `.claude/tools/inputs.js`,
  into `$WORK/yo/a/<name>/` and `$WORK/yo/b/<name>/`. A `FAIL` line means the generator did not
  finish, or a generator of the wrong version ran. Read `yo.log` in that folder for the reason.
- `templatize.js` **deletes the whole target folder** and rebuilds every template in the matrix
  entry from input set `a`. It takes no template filter. It ends with `Notes` (decisions it made,
  for your report) and `Needs attention` (things it could not decide, for you to resolve).
- `verify.js` scaffolds each template with both input sets and compares every file with the
  generator's output. It prints `missing`, `extra` or `differs` with a path. It does not show the
  text that differs: run `diff -r "$WORK/yo/<set>/<name>/<solutionName>" "$WORK/render/<set>/<name>"`
  to see it. GUID values differ by design; `verify.js` compares them by role.

## Step 3: resolve what is left

Work one template at a time, and take each failure back to its cause.

**Prefer fixing the tool to patching its output.** `templatize.js` rebuilds everything on every
run, so an edit made by hand to a template is lost the next time anyone regenerates the version.

- If the cause would affect any template of that kind (a new file type holding user text, a field
  the script does not know carries the SPFx version, a casing it does not replace), change
  `.claude/tools/templatize.js`, then rerun templatize and verify.
- If the cause is specific to one template and cannot be expressed as a rule, edit the template by
  hand, then rerun verify only. List the edit in your report as one that must be reapplied after
  any regeneration.

After a change to a tool, rerun verify for every version whose templates you can regenerate
cheaply, or say in the report that other versions were not rechecked. A rule that fixes 1.18.2 can
break 1.4.1.

### Where judgment is needed

The second input set exists to catch text that came from an input but was not replaced. It cannot
tell you whether the replacement used the right variable. These are the cases to think about:

- **`differs` only for input set `b`.** Something derived from an input is still literal in the
  template. Find the value from set `a` in the template and replace it with the variable that
  field means.
- **`differs` for both sets.** The template renders something the generator did not write: a
  wrong variable, a casing helper that formats differently from the generator, an escaping
  difference, or a line-ending change. Templates must keep the generator's exact bytes, CRLF
  included, which is why version branches carry `* -text` in `.gitattributes`.
- **Longest match first.** The description is replaced before the solution name, and both before
  the component name, so a short value never splits a longer one. Keep that order in any rule you
  add.
- **Which variable a value is.** The generator has no component alias: it reuses the class name,
  and the manifest `alias` is derived from `componentAlias.pascal` so that `--component-alias`
  still works. The generator's solution name maps to `libraryName`. Decide by what the field
  means, and by what the same file does in the official templates under `../spfx-cli/templates/`.
- **The SPFx version.** Only `@microsoft/*` dependency versions in `package.json`, the `mpnId` in
  `package-solution.json` and the README badge are replaced. `Needs attention` lists any other
  file where the version string is left as a literal. For each, decide whether it means the SPFx
  version or is an unrelated package that happens to share the number. React, TypeScript, gulp
  and similar versions stay literal.
- **Random GUIDs.** A GUID that differs between the two runs was generated at random. The CLI
  supplies three by name (`solutionId`, `featureId`, `componentId`). One more that occurs once is
  rendered with `crypto.randomUUID()`. One that occurs several times must be the same value
  everywhere, and the CLI has no variable for that: do not paper over it. Report it as a blocker
  for that template.
- **Literal `<%` in generator output.** It must survive rendering, so it is escaped as `<%%`.
- **Substitution forms.** In file contents: `<%= componentName.pascal %>`, `.camel`, `.hyphen`;
  raw user text inside a quoted string in `.json`, `.js`, `.ts` or `.tsx` is
  `<%- escapeJsonString(componentName) %>`, and plain `<%= componentName %>` elsewhere. In file
  and folder names the syntax is braces: `{componentName.camel}`, `{componentId}`.
- **Binary files.** Copied byte for byte. Never run text substitution over them.

When a choice is still ambiguous, take the reading that matches the official `webpart-minimal`
template and list the decision in your report so a human can check it.

### Accepted differences

These are not failures and need no fix: `.yo-rc.json` is omitted, GUID values differ while their
positions match, and the manifest `alias` follows `--component-alias` when one is given.

## Step 4: put the verified templates on the version branch

Do this only after verify passes for every template in scope, and only when the caller asked for
the branch to be updated. Otherwise leave the templates in `$WORK/templates` and report the path.

1. `main` must be clean first. If you changed anything in `.claude/tools/`, those changes belong in a
   commit on `main`: stop and hand them to the caller unless you were asked to commit.
2. The branch is `version/X.Y.Z`, holding exactly that version. If it exists,
   switch to it; otherwise create it from `main` and remove every file but `.gitattributes`
   (`git rm -r -q --ignore-unmatch -- . ':!.gitattributes'`). A version branch holds only `templates/`,
   `README.md`, `.gitattributes` and `NOTICE.md` (copy that one from another generator-made branch and
   change the version in it), so it has no tools: for the steps below run the tools from a
   worktree of `main`, as `node <worktree of main>/.claude/tools/...`. If it exists and its `templates/` has
   uncommitted changes, stop and report them.
   **An existing version branch carries fixes on top of the generator's templates.** Do not replace its
   `templates/` with generator output: that removes the fixes. To compare an existing version with the
   generator, export its original templates (`node .claude/tools/publish-version.js --original X.Y.Z` names
   the commit) and run `verify.js` on those. Fixes are added through `fixes.js` and `publish-version.js`,
   as "Fixes" in `MAINTAINERS.md` describes.
3. Replace `templates/` with `$WORK/templates`. When the run was limited to some templates,
   replace only those folders.
4. Run `verify.js` once more against `templates/` in the repo, to prove the copy.
   Then write the branch's own README, from the tools on `main`:
   `node .claude/tools/branch-readme.js X.Y.Z templates > README.md`. Its install commands come from
   the build tests. If the version has not been tested, report that the README needs checking.
5. Check whether any template contains a `.gitattributes` of its own
   (`find templates -name .gitattributes`). The generators up to 1.1.3 wrote one, with
   `* text=auto`. Inside this repo it applies to the template's own files and overrides the
   `* -text` at the root, so a plain `git add` stores their CRLF files with LF. Stage those
   templates as their exact bytes instead, one file at a time:

   ```bash
   sha=$(git hash-object -w --no-filters "templates/$f")
   git update-index --add --cacheinfo "100644,$sha,templates/$f"
   ```

   Git then shows the files as modified in the working tree. That is expected; do not "fix" it.
6. After a commit, prove what was committed, not what is on disk: export it and verify the export.

   ```bash
   mkdir -p "$WORK/export" && git archive HEAD templates | tar x -C "$WORK/export"
   node .claude/tools/verify.js X.Y.Z "$WORK" "$WORK/export/templates" "$SPFX_BIN"
   ```

7. Leave the result uncommitted unless the caller asked for a commit. Never push, and never
   create a tag or a two-part `version/X.Y` ref: every version ref is a `version/X.Y.Z` branch.

## Report

Finish with a report the caller can act on without re-reading your work:

- the version, the work folder, and the branch if you touched one
- the full output of the last `verify.js` run
- per template: verified, or failing with the remaining diff
- every change to `.claude/tools/`, and why
- every template edited by hand, which must be reapplied after regeneration
- the `Notes` and `Needs attention` lines from `templatize.js`, and what you decided for each
- every ambiguous variable choice, and anything you installed
- what is uncommitted, and on which branch

State plainly what you verified by running it and what you only inspected.
