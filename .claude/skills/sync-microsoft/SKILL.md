---
name: sync-microsoft
description: Checks which SPFx versions Microsoft's template repo (SharePoint/spfx) holds and brings this repo in step. Adds missing versions as version/X.Y.Z branches, confirms that versions already here are unchanged, moves version/latest to the newest stable version, tests new versions with npm, pnpm and yarn, and updates the READMEs. Use when asked to sync with Microsoft, check for new SPFx versions, or update version/latest. Pass "check" to only report.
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

Run the `build-test-npm`, `build-test-pnpm` and `build-test-yarn` agents for the version, at the same
time. Then, on a branch off `main`, edit `.claude/tools/branch-readme.js`:

- Add the version to `TESTED`, with the month and year.
- If a template needs an install option, an edit or has a known problem, add that where the script
  keeps those facts. Check each condition that reads `from('1.24.0')` or `from('1.22.0')`: it applies to
  the new version too, so confirm that it is still true.

Report a failure as it is. The templates stay exact copies of Microsoft's.

## 5. Update `main`

On the same branch:

1. `node .claude/tools/sync-microsoft.js --table` rewrites the version table in `README.md`.
2. If a version was added, update the table of copies in `MAINTAINERS.md`.
3. Open a pull request and merge it.
4. Run `node .claude/tools/sync-microsoft.js --push` once more from the updated `main`. This writes the
   test results into the READMEs of the branches.

## 6. Prove it

- `node .claude/tools/sync-microsoft.js` ends with `In step with Microsoft.`
- The CLI finds the latest version when it is given none:

  ```bash
  spfx list-templates --template-url https://github.com/DonKirkham/spfx-cli-templates
  ```

  The `SPFx Version` column shows the version that the check reported for `version/latest`.

Report: which versions were new, which were confirmed unchanged, what `version/latest` holds, the test
results of each new version, and anything still waiting for a decision.
