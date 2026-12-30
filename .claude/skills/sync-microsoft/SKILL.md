---
name: sync-microsoft
description: Checks which SPFx versions Microsoft's template repo (SharePoint/spfx) holds and brings this repo in step. Adds missing versions as version/X.Y.Z branches, confirms that versions already here are unchanged, moves the tags such as version/latest, tests new versions with npm and pnpm, fixes what a plain install breaks by pull request against the version branch, and updates the documents on main. Use when asked to sync with Microsoft, check for new SPFx versions, or update version/latest. Pass "check" to only report.
---

# Sync with Microsoft's templates

Microsoft publishes templates for SPFx 1.24.1 and later on moving branches of
[SharePoint/spfx](https://github.com/SharePoint/spfx). This repo keeps one branch per stable version,
the branch `version/next` with a tag on it for each prerelease, and the tag `version/latest` on the tip
of the newest stable version. A new version starts as Microsoft's templates, the original templates,
which the tag `version/X.Y.Z-original` stays on. Fixes are made on the version's branch, by pull request.
`.claude/tools/sync-microsoft.js` does the comparing, adds new versions and moves the tags. You run it,
judge what it cannot, and see that new versions are tested and fixed.

For 1.24.1 and 1.24.2 the tool works on the branches `spfx/1.24.1` and `spfx/1.24.2` and their
`spfx/X.Y.Z-original` tags, not on `version/1.24.1` and `version/1.24.2`, which hold templates made from
the Yeoman generator. Those copies of Microsoft's templates are kept apart until SPFx 1.25.0 is released.
A fix for one of them is a pull request against the `spfx/` branch. Never put a `version/` tag on them.

Read "Sync with Microsoft", "Fixes" and "How the refs work" in `MAINTAINERS.md` first. Run the tools from
a clean checkout of an up-to-date `main`; use a git worktree in `.claude/worktrees/` if the user's
checkout is on another branch or has changes.

## 1. Check

```bash
node .claude/tools/sync-microsoft.js
```

This changes nothing. It prints a line for each version:

| Line | Meaning |
|---|---|
| `same` | The original templates here, at the tag `version/X.Y.Z-original`, match Microsoft's byte for byte. Or a tag is where it belongs. |
| `NEW` | Microsoft has a version that is not here, or a tag does not exist yet. |
| `MOVE` | The tag `version/latest` is not on the tip of the newest stable version's branch, the branch `version/next` does not hold the newest version of all, a `version/X.Y` tag is not on the newest stable version of its minor, or the tag of the newest prerelease is not on the tip of `version/next`. A pull request merged into a version branch causes this. |
| `CHANGED` | Microsoft changed the templates of a version after they were copied. The files are listed. |
| `DECIDE` | The tool cannot tell what is right, and says why. |

If you were asked only to check, report this and stop.

## 2. Settle `CHANGED` and `DECIDE`

- **`CHANGED`:** run the `git diff` command that the tool prints, and tell the user what changed and
  whether it affects a created project. Ask whether to take the change. **Never accept it yourself**:
  people may rely on the version as it is. Only after a yes, add `--accept-changed=X.Y.Z` in step 3. The
  tool then merges Microsoft's changes with the fixes on the branch. If it reports a conflict, the change
  has to be made by pull request against the branch: say so, and do not resolve it by pushing.
- **`DECIDE`:** explain it to the user. Do not work around it by hand.

Neither stops the other versions from being published.

## 3. Publish

```bash
node .claude/tools/sync-microsoft.js --push
```

This creates the new branches, each with Microsoft's templates as they are, its first README and its tag
`version/X.Y.Z-original`, and moves the other tags (`version/latest`, `version/X.Y`, `version/sp2016` and
the like), in one push that either succeeds as a whole or does nothing. It only adds commits to
branches; never force-push them. The tool itself moves the tags by force; do not move them by hand. A
prerelease gets no branch: it goes on the tip of `version/next` and gets a tag, `version/X.Y.Z-tag.N`,
there. It never becomes `version/latest`. Only the newest version of all can still change on
`version/next`; an older prerelease stays as tagged.

The tool never writes a version that is already here again. Its templates and its README are changed on
its branch, in step 5.

A new version's README says that it has not been tested yet. Step 5 changes that.

## 4. Test each new or accepted version

Run the `build-test-npm` and `build-test-pnpm` agents for the version. Start both: `build-test.js` lets only
one run work at a time on a machine, so the second waits for the first.

Report a failure as it is. Do not edit a template to make it pass: step 5 is for that.

## 5. Fix, and record the test, on the version's branch

Every tested version gets one pull request against its branch, also when nothing needs a fix: the README
has to say that the version was tested. Read "Fixes" in `MAINTAINERS.md`, and:

1. **If this is the version that `version/latest` is on, ask the user before you change a template.**
   The owner had the fixes for Microsoft's 1.24.2 removed twice while it was the latest, so do not take
   them as wanted. Without a yes, leave the templates as they are and put the install option that works
   in the README, as the README of `spfx/1.24.2` does.
2. Branch off the version: `git fetch origin version/X.Y.Z`, then `git switch -c fix-X.Y.Z FETCH_HEAD`, in
   a worktree. For a prerelease, branch off `version/next`.
3. Make the smallest change that works, in every template that has the fault. For 1.24.1 and later the
   likely one is a `pnpm-workspace.yaml` with `allowBuilds:` and `swiper: false` in the `ace-` templates:
   pnpm 11 reads overrides and build approvals only from that file. The README of `version/1.24.1` shows
   it. Keep the line endings of each file.
4. Test all templates of the branch again with npm and pnpm, from empty caches, by giving `build-test.js`
   the `templates/` folder of the worktree. Use the newest pnpm that runs on the version's Node, which
   `build-test.js` picks: an older one is not a fix.
5. Write the examples on the same branch, also when no template was changed and the branch has none yet:
   `node .claude/tools/examples.js --update <worktree>/templates <worktree>/examples "$SPFX"`. Then edit
   `README.md` there: "Examples" (the section a version such as 1.24.2 has, if it is missing), "What was changed" (which templates, why, and the change),
   "Install the dependencies" (plain commands where the fix makes an option unnecessary) and "How this
   was tested" (the month and year). Follow the README of a version that has fixes.
6. Open the pull request with `gh pr create --base version/X.Y.Z` (`--base version/next` for a
   prerelease). Merging it needs the admin bypass, `gh pr merge --admin`, because nobody can approve
   their own pull request: ask the user to merge it, or for a yes to do so.
7. After it is merged, run `node .claude/tools/sync-microsoft.js --push`. It moves the tags that are on
   the version, and the tag of a prerelease, to the new tip.


## 6. Update `main`

On a branch off `main`:

1. `node .claude/tools/sync-microsoft.js --table` rewrites the version table in `README.md`.
2. If a version was added, update the table of copies in "Sync with Microsoft" in `MAINTAINERS.md`. If
   `version/latest` moved or a version has no fixes, correct "Fixed templates" in `README.md` and "Fixes"
   in `MAINTAINERS.md`.
3. Record the test results in `.claude/test-results.md`, and add every fix that was merged to
   `docs/fixes.md`: the version's row in "By version", and the fix under "The fixes".
4. Open a pull request. It needs the admin bypass to merge, as in step 5.

## 7. Prove it

- `node .claude/tools/sync-microsoft.js` ends with `In step with Microsoft.`
- The CLI finds the latest version when it is given none:

  ```bash
  spfx list-templates --template-url https://github.com/DonKirkham/spfx-cli-templates
  ```

  The `SPFx Version` column shows the version that the check reported for `version/latest`.
- For a version that got fixes: the same command with `--spfx-version X.Y.Z` lists as many templates as
  Microsoft has, and with `--spfx-version X.Y.Z-original` too.

Report: which versions were new, which were confirmed unchanged, what `version/latest` holds, the test
results of each new version, which got fixes and for what, and anything still waiting for a decision.
