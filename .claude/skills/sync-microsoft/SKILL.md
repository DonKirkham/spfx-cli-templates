---
name: sync-microsoft
description: Checks which SPFx versions Microsoft's template repo (SharePoint/spfx) holds and brings this repo in step. Adds missing versions as version/X.Y.Z branches, confirms that versions already here are unchanged, moves the tags version/latest and version/next, tests new versions with npm and pnpm, adds fixes where a plain install fails, and updates the READMEs. Use when asked to sync with Microsoft, check for new SPFx versions, or update version/latest. Pass "check" to only report.
---

# Sync with Microsoft's templates

Microsoft publishes templates for SPFx 1.24.1 and later on moving branches of
[SharePoint/spfx](https://github.com/SharePoint/spfx). This repo keeps one branch per stable version,
the branch `version/next` with a tag on it for each prerelease, and the tag `version/latest` on the tip of the newest stable version. A branch holds Microsoft's templates, the original templates, with the fixes from
`.claude/tools/fixes.js` applied. `.claude/tools/sync-microsoft.js` does the comparing and the publishing. You run
it, judge what it cannot, and see that new versions are tested.

Read "Sync with Microsoft" and "How the refs work" in `MAINTAINERS.md` first. Run the tools from a clean
checkout of an up-to-date `main`; use a git worktree in `.claude/worktrees/` if the user's checkout is
on another branch or has changes.

## 1. Check

```bash
node .claude/tools/sync-microsoft.js
```

This changes nothing. It prints a line for each version:

| Line | Meaning |
|---|---|
| `same` | The original templates here match Microsoft's, byte for byte. The fixes or the README may still be out of date. |
| `NEW` | Microsoft has a version that is not here, or a tag does not exist yet. |
| `MOVE` | The tag `version/latest` is not on the tip of the newest stable version's branch, the branch `version/next` does not hold the newest version of all, a `version/X.Y` tag is not on the newest stable version of its minor, or a `version/X.Y.Z-original` tag is not on the original templates of its version. |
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

This creates the new branches, applies the fixes that `fixes.js` already has for them, refreshes READMEs
and moves the tags (`version/latest`, `version/X.Y`, `version/sp2016` and the like, and `version/X.Y.Z-original`), in one push that either succeeds as a whole or does
nothing. It only adds commits to branches; never force-push them, and never edit their templates by hand.
The tool itself moves the tags by force; do not move them by hand. A prerelease gets no branch: it goes on the tip of
`version/next` and gets a tag, `version/X.Y.Z-tag.N`, there. It never becomes `version/latest`. Only the
newest version of all can still change on `version/next`; an older prerelease stays as tagged.

A new version's README says that it has not been tested yet. Step 4 changes that.

## 4. Test each new or accepted version

Run the `build-test-npm` and `build-test-pnpm` agents for the version, at the same time. Then, on a branch off `main`, edit `.claude/tools/branch-readme.js`:

- Add the version to `TESTED`, with the month and year.
- If a template needs an install option, an edit or has a known problem, add that where the script
  keeps those facts. Check each condition that reads `from('1.24.0')` or `from('1.22.0')`: it applies to
  the new version too, so confirm that it is still true.

Report a failure as it is. Do not edit a template to make it pass: step 5 is for that.

## 5. Fix what a plain install breaks

If every template passes with npm and pnpm, the version needs no fixes: go to step 6.

Otherwise read "Fixes" in `MAINTAINERS.md`, and:

1. **If this is the version that `version/latest` is on, ask the user before you add fixes for it.**
   The owner had the fixes for 1.24.2 removed twice, so do not take them as wanted. Without a yes, leave
   the version out of `fixes.js` and put the install option that works in `branch-readme.js`, as for 1.24.2.
2. Add the version to the entries of `.claude/tools/fixes.js` that fit, or add an entry. For 1.24.1 and
   later the likely one is `refuse-install-scripts`. pnpm 11 reads overrides and build approvals only from
   `pnpm-workspace.yaml`.
3. Apply the fixes to the original templates with `apply-fixes.js` and test all templates again with npm
   and pnpm, from empty caches. `node .claude/tools/publish-version.js --original X.Y.Z` names the commit
   that holds the original templates. Use the newest pnpm that runs on the version's Node, which
   `build-test.js` picks: an older one is not a fix.
4. When all pass, merge `fixes.js` in the pull request of step 6, then run
   `node .claude/tools/publish-version.js X.Y.Z --push`.

`publish-version.js` works on a branch, so not on a prerelease. For one, `sync-microsoft.js --push` applies
the fixes, and the tag `version/X.Y.Z-tag.N-original` is on its original templates.

When `version/latest` moves on from 1.24.2, ask the user whether 1.24.2 should now get fixes.

## 6. Update `main`

On the same branch:

1. `node .claude/tools/sync-microsoft.js --table` rewrites the version table in `README.md`.
2. `node .claude/tools/fixes-doc.js` rewrites `docs/fixes.md`, the list of every fix of every version. It
   changes when a version was added, also when the version has no fixes.
3. If a version was added, update the table of copies in "Sync with Microsoft" in `MAINTAINERS.md`. If
   `version/latest` moved or a version has no fixes, correct "Fixed templates" in `README.md` and "Fixes"
   in `MAINTAINERS.md`.
4. Record the test results in `.claude/test-results.md`.
5. Open a pull request. Merging it needs the admin bypass, `gh pr merge --admin`, because nobody can
   approve their own pull request: ask the user to merge it, or for a yes to do so.
6. Publish the fixes, if step 5 made any, as its last point says.
7. Run `node .claude/tools/sync-microsoft.js --push` once more from the updated `main`. This writes the
   test results into the READMEs of the branches.

## 7. Prove it

- `node .claude/tools/sync-microsoft.js` ends with `In step with Microsoft.`
- The CLI finds the latest version when it is given none:

  ```bash
  spfx list-templates --template-url https://github.com/DonKirkham/spfx-cli-templates
  ```

  The `SPFx Version` column shows the version that the check reported for `version/latest`.
- For a version that got fixes: the same command with `--spfx-version X.Y.Z` lists as many templates as
  Microsoft has, and `node .claude/tools/publish-version.js X.Y.Z` says it is in step.
- `node .claude/tools/fixes-doc.js --check` says that `docs/fixes.md` is up to date.

Report: which versions were new, which were confirmed unchanged, what `version/latest` holds, the test
results of each new version, which got fixes and for what, and anything still waiting for a decision.
