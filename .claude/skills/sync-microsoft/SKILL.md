---
name: sync-microsoft
description: Checks which SPFx versions Microsoft's template repo (SharePoint/spfx) holds and brings this repo in step. Adds missing versions as version/X.Y.Z branches, confirms that versions already here are unchanged, moves version/latest to the newest stable version, tests new versions with npm and pnpm, publishes a version/X.Y.Z-fix branch where a plain install fails, and updates the READMEs. Use when asked to sync with Microsoft, check for new SPFx versions, or update version/latest. Pass "check" to only report.
---

# Sync with Microsoft's templates

Microsoft publishes templates for SPFx 1.24.1 and later on moving branches of
[SharePoint/spfx](https://github.com/SharePoint/spfx). This repo keeps one fixed branch per version,
plus `version/latest`. `.claude/tools/sync-microsoft.js` does the comparing and the publishing. You run
it, judge what it cannot, and see that new versions are tested.

Read "How templates are made: 1.24.1 and later" in `MAINTAINERS.md` first. Run the tools from a clean
checkout of an up-to-date `main`; use a git worktree in `.claude/worktrees/` if the user's checkout is
on another branch or has changes.

## 1. Check

```bash
node .claude/tools/sync-microsoft.js
```

This changes nothing. It prints a line for each version:

| Line | Meaning |
|---|---|
| `same` | The templates here match Microsoft's, byte for byte. The README may still be out of date. |
| `NEW` | Microsoft has a version that is not here, or `version/latest` does not exist yet. |
| `MOVE` | `version/latest` is behind the newest stable version. |
| `CHANGED` | Microsoft changed the templates of a version after they were copied. The files are listed. |
| `DECIDE` | The tool cannot tell what is right, and says why. |

If you were asked only to check, report this and stop.

## 2. Settle `CHANGED` and `DECIDE`

- **`CHANGED`:** run the `git diff` command that the tool prints, and tell the user what changed and
  whether it affects a created project. Ask whether to take the change. **Never accept it yourself**:
  people may rely on the version as it is. Only after a yes, add `--accept-changed=X.Y.Z` in step 3.
- **`DECIDE`:** explain it to the user. Do not work around it by hand.

Neither stops the other versions from being published.

## 3. Publish

```bash
node .claude/tools/sync-microsoft.js --push
```

This creates the new branches, refreshes READMEs and moves `version/latest`, in one push that either
succeeds as a whole or does nothing. It only adds commits; never force-push these branches, and never
edit their templates. Prereleases get a branch, but never become `version/latest`.

A new version's README says that it has not been tested yet. Step 4 changes that.

## 4. Test each new or accepted version

Run the `build-test-npm` and `build-test-pnpm` agents for the version, at the same time. Then, on a branch off `main`, edit `.claude/tools/branch-readme.js`:

- Add the version to `TESTED`, with the month and year.
- If a template needs an install option, an edit or has a known problem, add that where the script
  keeps those facts. Check each condition that reads `from('1.24.0')` or `from('1.22.0')`: it applies to
  the new version too, so confirm that it is still true.

Report a failure as it is. The templates on `version/X.Y.Z` stay exact copies of Microsoft's.

## 5. Fix what a plain install breaks

If every template passes with npm and pnpm, the version needs no `-fix` branch: go to step 6.

Otherwise read "The `-fix` branches" in `MAINTAINERS.md`, and:

1. **If this is the version that `version/latest` copies, ask the user before you publish a `-fix`
   branch for it.** Such a branch also makes `sync-microsoft.js --push` create `version/latest-fix`. The
   owner had `version/1.24.2-fix` and `version/latest-fix` deleted twice, so do not take it as wanted.
   Without a yes, leave the version out of `fixes.js` and put the install option that works in
   `branch-readme.js`, as for 1.24.2.
2. Add the version to the entries of `.claude/tools/fixes.js` that fit, or add an entry. For 1.24.1 and
   later the likely one is `refuse-install-scripts`. pnpm 11 reads overrides and build approvals only from
   `pnpm-workspace.yaml`.
3. Apply the fixes with `apply-fixes.js` and test all templates again with npm and pnpm, from empty caches.
   Use the newest pnpm that runs on the version's Node, which `build-test.js` picks: an older one is
   not a fix.
4. When all pass, merge `fixes.js` in the pull request of step 6, then run
   `node .claude/tools/publish-fix.js X.Y.Z --push`.

When `version/latest` moves on from 1.24.2, ask the user whether 1.24.2 should now get a `-fix` branch.

## 6. Update `main`

On the same branch:

1. `node .claude/tools/sync-microsoft.js --table` rewrites the version table in `README.md`, `-fix` branches
   included. It lists only published branches: when step 5 publishes one, run it again afterwards and
   merge that too.
2. If a version was added, update the table of copies in `MAINTAINERS.md`. If `version/latest` moved or a
   version has no `-fix` branch, correct "Fixed templates" in `README.md` and "The `-fix` branches" in
   `MAINTAINERS.md`.
3. Open a pull request and merge it.
4. Publish the `-fix` branch, if step 5 made one.
5. Run `node .claude/tools/sync-microsoft.js --push` once more from the updated `main`. This writes the
   test results, and the pointers to `-fix` branches, into the READMEs of the branches.

## 7. Prove it

- `node .claude/tools/sync-microsoft.js` ends with `In step with Microsoft.`
- The CLI finds the latest version when it is given none:

  ```bash
  spfx list-templates --template-url https://github.com/DonKirkham/spfx-cli-templates
  ```

  The `SPFx Version` column shows the version that the check reported for `version/latest`.
- For a new `-fix` branch: the same command with `--spfx-version X.Y.Z-fix` lists as many templates as the
  original has, and `node .claude/tools/publish-fix.js X.Y.Z` says it is in step.

Report: which versions were new, which were confirmed unchanged, what `version/latest` holds, the test
results of each new version, which got a `-fix` branch and for what, and anything still waiting for a decision.
