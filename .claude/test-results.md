# Test results

What was tested in this repo, how, and with what result. It covers the SPFx versions 1.0.0 to
1.25.0-beta.0: 55 versions and 729 templates. The tests ran from 23 to 28 December 2026.

**In short**

- **True copies:** every template gives the same project as Microsoft's generator or template repo does,
  apart from a few intended differences. See [Round 1](#round-1-the-templates-against-the-generator).
- **Fixed templates:** 54 versions have a `version/X.Y.Z-fix` branch. All 709 templates on them install with
  a plain `npm install` and a plain `pnpm install`, build, and serve. None is left failing.
- **1.24.2 and `latest`** have no `-fix` branch. Their 20 templates pass with npm. With pnpm 11, the five `ace-`
  templates need one install option, which their README gives.
- **Original templates:** many do not work with a plain install today. Their results are in
  [Round 2](#round-2-original-templates), and each branch README gives the options or edits needed.
- **yarn** was tested in round 2 and then dropped. The [main README](../README.md#why-yarn-is-not-included) says why.

## The three rounds

The tests were done in three rounds, and the rest of this page names them.

| | Round 1 | Round 2 | Round 3 |
|---|---|---|---|
| **When** | from 23 December 2026, as each version was added | 24 to 26 December 2026 | 26 to 28 December 2026 |
| **What was tested** | That a project made by `spfx create` from a template is the same as the project that Microsoft's Yeoman generator makes | The original templates, unchanged: install, build and serve | The fixed templates on the `-fix` branches: install, build and serve |
| **Question** | Is the template a true copy of what the generator creates? | Which templates still work with a plain install today, and what does a failing one need? | Does every template work with a plain install after the fix? |
| **Package managers** | none: files are compared, nothing is installed | npm, pnpm and yarn | npm and pnpm |
| **Outcome** | The `version/X.Y.Z` branches | The install steps in the README of each original branch, and the list of faults to fix | The `version/X.Y.Z-fix` branches |
| **Results** | [Round 1](#round-1-the-templates-against-the-generator) | [Round 2](#round-2-original-templates) | [Round 3](#round-3-fixed-templates) |

Two more differences between rounds 2 and 3:

- **pnpm version.** Round 2 used pnpm 10 on Node 20 and later and pnpm 9 on Node 18. Round 3 always used the
  newest pnpm for the Node: 11 on Node 22 and later, 10 on Node 18. For older Node versions both used the newest.
- **When a plain install failed.** In round 2, install options and older package manager versions were tried,
  to find steps that work without changing the template. In round 3 the template was changed, with the
  smallest change that works.

Round 3 began with a pilot on four versions (1.24.2, 1.17.4, 1.11.0 and 1.3.0) and then covered the rest.
During it, yarn was dropped and the pnpm rule changed to "always the newest". The smaller tests that
decided those points, or how a fix was made, are under [Other tests](#other-tests).

## Round 1: the templates against the generator

A template here is meant to give the project that Microsoft's own tool gives. Round 1 proved that, before
anything was installed.

**1.0.0 to 1.24.0: 52 versions, 667 templates, compared with the Yeoman generator.**
For each template, [`run-yo.js`](tools/run-yo.js) ran `@microsoft/generator-sharepoint` of that version twice,
with two unrelated sets of answers (solution name, component name, description). The template was made
from the first run. Then [`verify.js`](tools/verify.js) created a project from the template with
`spfx create`, once with each set of answers, and compared every file with the generator's project.

- **Result:** a `version/X.Y.Z` branch was published only when `verify.js` found no difference in any file of
  any template, with both sets of answers. All 52 version branches were published under that rule.
- **Why two sets of answers:** the second catches a value that came from an answer but was left in the
  template as fixed text.
- **Differences that are intended**, and that `verify.js` expects: `engines.node` in `package.json`, which is
  set to the Node range of the SPFx version; `eslint` pinned to 8.7.0 on 1.15.2; `.yo-rc.json` left out; and
  the values of GUIDs, which are random in both tools (their positions are compared).
  [MAINTAINERS.md](../MAINTAINERS.md) lists them version by version.
- **One gap this round did not catch:** on 1.0.0 to 1.0.2 the generator adds the Knockout and React packages
  in a separate install step, which was skipped when the generator was run. The template and the output it
  was compared with had the same gap. Round 2 found it, and the `-fix` branches correct it.

**1.24.1, 1.24.2 and 1.25.0-beta.0: 3 versions, 62 templates, compared with Microsoft's template repository.**
From 1.24.1 Microsoft publishes the templates itself, so these are copies.
[`sync-microsoft.js`](tools/sync-microsoft.js) compares the `templates` folder of each branch, and of
`version/latest`, with Microsoft's. Result on 28 December 2026: "In step with Microsoft".

The logs of the round 1 runs were not kept. The comparison can be run again for any version: see
[Running the tests again](#running-the-tests-again).

## How install, build and serve are tested

Rounds 2 and 3 use [`.claude/tools/build-test.js`](tools/build-test.js). For each template it does what a user would do:

1. **Create:** `spfx create` makes a project from the template, with the released `@microsoft/spfx-cli`.
2. **Install:** `npm install` or `pnpm install` with no arguments, unless a row below says otherwise.
3. **Build:** the project's `build` script. It must end with exit code 0 and no error lines.
4. **Serve:** the project's local server is started, and the tool fetches a file from it.

A template passes when all four steps pass.

**Node.** Each project runs on the newest installed Node that its `engines.node` allows, which is the one
`fnm` selects. The installed versions were 6.17.1, 8.17.0, 10.24.1, 12.22.12, 14.21.3, 16.20.2, 18.20.8,
22.24.0 and 26.15.1. Older Node versions that a template also allows were not tested, by decision.

**npm.** The npm that comes with that Node: 11.21.3 on Node 26, 10.9.9 on Node 22, 10.8.2 on Node 18,
npm 8 on Node 16, npm 6 on Node 14 and older. Node 6 used npm 6.14.18, not the npm 3 it ships with, which
cannot unpack some of the packages.

**pnpm.** The newest pnpm that runs on that Node: pnpm 11 on Node 22 and 26, 10 on Node 18, 8 on Node 16,
7 on Node 14, 6 on Node 12, 5 on Node 10, 3 on Node 8 and 2 on Node 6. The tool installs it into the work folder.

**Clean state.** In round 3, each run had its own home folder with an empty npm cache and pnpm
store and no user settings files, so nothing came from an earlier install. Package manager settings in
the environment were not passed on.

**Machine.** Linux (WSL2), x64.

## Round 2: original templates

The unchanged templates of every version, tested from 24 to 26 December 2026 with npm, pnpm and yarn.
These results are the reason for the `-fix` branches, and the source of the install steps in the README
of each original branch. Each line is the headline of that run's report.

Read them with two things in mind:

- **pnpm:** this round used pnpm 10 on Node 20 and later and pnpm 9 on Node 18. The rule is now the newest
  pnpm, so 11 and 10. With pnpm 11, the `ace-` templates of 1.22.0 and later, and the templates of 1.21.1 that
  were tried, stop at install. See [Other tests](#other-tests).
- **yarn:** yarn 1.22.22. It is no longer tested or documented.

### 1.25.0-beta.0

- **npm:** All 22 templates install, build and serve with npm. No failures.
- **pnpm:** All 22 templates install, build and serve with pnpm. Plain pnpm 10, default layout, no options.
- **yarn:** 21 of 22 templates install, build and serve with yarn 1.22.22, unchanged. `copilot-component-react` fails at install: yarn runs out of memory, or out of time, while linking. No option that was tried makes it work. npm and pnpm pass this template.

### 1.24.2

- **npm:** All 20 templates install, build and serve with npm. No failures.
- **pnpm:** All 20 templates install, build and serve with pnpm. Plain pnpm 10, default layout, no options.
- **yarn:** 19 of 20 templates install, build and serve with yarn 1.22.22, unchanged. `copilot-component-react` fails at install with the same out-of-memory error as on 1.25.0-beta.0. No option makes it work (same as 1.25.0-beta.0; not tried again here). npm and pnpm pass this template.

### 1.24.1

- **npm:** All 20 templates install, build and serve with npm. No failures.
- **pnpm:** All 20 templates install, build and serve with pnpm. Plain pnpm 10, default layout, no options.
- **yarn:** 19 of 20 templates install, build and serve with yarn 1.22.22, unchanged. `copilot-component-react` fails at install with the same out-of-memory error as on 1.25.0-beta.0 and 1.24.2. No option makes it work (same as 1.25.0-beta.0; not tried again here).

### 1.24.0

- **npm:** All 18 templates install, build and serve with npm. No failures.
- **pnpm:** 17 of 18 templates install, build and serve with plain pnpm 10. `webpart-react` fails at build for a pnpm-specific reason. With pnpm's hoisted layout, all 18 pass.
- **yarn:** 17 of 18 templates install, build and serve with plain yarn 1.22.22, unchanged. `copilot-component-react` fails at install: same as 1.25.0-beta.0 (yarn runs out of memory while linking).

### 1.23.2

- **npm:** All 15 templates install, build and serve with npm. No failures.
- **pnpm:** All 15 templates install, build and serve with pnpm. Plain pnpm 10, default layout, no options.
- **yarn:** All 15 templates install, build and serve with yarn 1.22.22, unchanged, but a plain `yarn install` is not reliable on the test machine. Until the yarn cache held `@fluentui/react-icons` 2.0.348, it failed 12 times out of 12 on that package. No template change is needed.

### 1.23.1

- **npm:** All 15 templates install, build and serve with npm. No failures.
- **pnpm:** All 15 templates install, build and serve with pnpm. Plain pnpm 10, default layout, no options.
- **yarn:** All 15 templates install, build and serve with yarn 1.22.22, unchanged, when run with `--network-timeout=600000 --network-concurrency=1`. A plain run was not done.

### 1.23.0

- **npm:** All 15 templates install, build and serve with npm. No failures.
- **pnpm:** All 15 templates install, build and serve with pnpm. Plain pnpm 10, default layout, no options.
- **yarn:** All 15 templates install, build and serve with yarn 1.22.22, unchanged, when run with `--network-timeout=600000 --network-concurrency=1`. A plain run was not done.

### 1.22.2

- **npm:** All 15 templates install, build and serve with npm. No failures.
- **pnpm:** All 15 templates install, build and serve with pnpm. Plain pnpm 10, default layout, no options.
- **yarn:** All 15 templates install, build and serve with plain yarn 1.22.22, unchanged, when the yarn cache already holds `@fluentui/react-icons`. With an empty cache, plain `yarn install` failed twice with `ESOCKETTIMEDOUT` on that package (one template tested), the same as 1.23.2. A longer timeout with one connection did not fix that; giving yarn that package as a local file did.

### 1.22.1

- **npm:** All 15 templates install, build and serve with npm. No failures.
- **pnpm:** All 15 templates install, build and serve with pnpm. Plain pnpm 10, default layout, no options.
- **yarn:** All 15 templates install, build and serve with plain yarn 1.22.22, unchanged.

### 1.22.0

- **npm:** All 15 templates install, build and serve with npm. No failures.
- **pnpm:** All 15 templates install, build and serve with pnpm.
- **yarn:** All 15 templates install, build and serve with plain yarn 1.22.22, unchanged.

### 1.21.1

- **npm:** All 15 templates install, build and serve with npm. No failures. This is the first full npm run of the gulp serve path (`gulp serve --nobrowser`), and it works.
- **pnpm:** 14 of 15 templates install, build and serve with plain pnpm 10. `webpart-noframework` fails at build for a pnpm-specific reason. With one install option, all 15 pass.
- **yarn:** 12 of 15 templates install, build and serve with plain yarn 1.22.22, unchanged. The three React templates that call `ReactDom.render` (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769, because yarn installs two versions of `@types/react`. No command-line option fixes it and yarn 1.22.19 behaves the same. A possible fix is the `resolutions` entry that the generator itself writes from 1.22.0 on.

### 1.21.0

- **npm:** All 15 templates install, build and serve with npm. No failures.
- **pnpm:** 0 of 15 templates install, build and serve with plain pnpm 10.34.10; with the install option in the branch README, 15 of 15 do.
- **yarn:** Same as 1.21.1. 12 of 15 templates install, build and serve with plain yarn 1.22.22, unchanged. `extension-fieldcustomizer-react`, `extension-formcustomizer-react` and `webpart-react` fail at build with TS2769 (two versions of `@types/react`).

### 1.20.0

- **npm:** All 15 templates install, build and serve with npm. No failures. The first run checked serve only weakly; a rerun with the fixed tool (last section) checked it fully, with the same result.
- **pnpm:** 14 of 15 templates install, build and serve with plain pnpm 9.15.9; with the install option in the branch README, 15 of 15 do.
- **yarn:** Plain `yarn install` fails for all 15 templates, because yarn enforces the `engines` of every dependency and some now need a newer Node than SPFx 1.20.0 supports. With `yarn install --ignore-engines`, all 15 install and 12 of 15 build and serve, unchanged. The other 3 (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769, same as 1.21.1.

### 1.19.0

- **npm:** All 15 templates install, build and serve with npm. No failures. One template builds with lint warnings that come from the generator's own code.
- **pnpm:** 14 of 15 templates install, build and serve with plain pnpm 9.15.9; with the install option in the branch README, 15 of 15 do.
- **yarn:** Plain `yarn install` fails for all 15 templates, because yarn enforces the `engines` of every dependency and some now need a newer Node than SPFx 1.19.0 supports. With `yarn install --ignore-engines`, all 15 install and 12 of 15 build and serve, unchanged. The other 3 (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769, same as 1.21.1.

### 1.18.2

- **npm:** All 14 templates install, build and serve with npm. No failures. One template builds with lint warnings that come from the generator's own code (same as 1.19.0).
- **pnpm:** 13 of 14 templates install, build and serve with plain pnpm 9.15.9; with the install option in the branch README, 14 of 14 do.
- **yarn:** Plain `yarn install` fails for all 14 templates, because yarn enforces the `engines` of every dependency and some now need a newer Node than SPFx 1.18.2 supports. With `yarn install --ignore-engines`, all 14 install and 11 of 14 build and serve, unchanged. The other 3 (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769, same as 1.21.1.

### 1.18.1

- **npm:** All 14 templates install, build and serve with npm. No failures. Everything found is the same as 1.18.2.
- **pnpm:** 13 of 14 templates install, build and serve with plain pnpm 9.15.9; with the install option in the branch README, 14 of 14 do.
- **yarn:** Plain `yarn install` fails for all 14 templates, because yarn enforces the `engines` of every dependency and some now need a newer Node than SPFx 1.18.1 supports. With `yarn install --ignore-engines`, all 14 install and 11 of 14 build and serve, unchanged. The other 3 (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769, same as 1.21.1.

### 1.18.0

- **npm:** All 14 templates install, build and serve with npm on Node 18. No failures. On Node 16, which `engines.node` also allows, `webpart-minimal` passes too; the other 13 templates were not run there.
- **pnpm:** 13 of 14 templates install, build and serve with plain pnpm 9.15.9; with the install option in the branch README, 14 of 14 do.
- **yarn:** Plain `yarn install` fails (`engines`, tested on `webpart-minimal`). With `yarn install --ignore-engines`, all 14 unchanged templates install and 11 of 14 build and serve. The other 3 (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769. All of it same as 1.18.1.

### 1.17.4

- **npm:** All 15 templates install, build and serve with `npm install --before=2026-07-01`. Plain `npm install` was tested on `webpart-minimal` only: it installs, then fails at build because npm adds TypeScript 7 for a nested peer dependency. The sax 2.0.0 failure seen with pnpm does not occur with npm.
- **pnpm:** 0 of 15 templates build with plain pnpm 8.15.9: `sax@2.0.0` needs Node 22 and crashes `gulp bundle` on Node 16 (suspected general, not pnpm's). With three install options and the unchanged templates, 15 of 15 install, build and serve.
- **yarn:** Does not work with yarn. Plain `yarn install` fails (`engines`), and with `--ignore-engines`, the only yarn option that gets past that, the build crashes on `sax@2.0.0` (both tested on `webpart-minimal`). With a workaround outside yarn (a Node preload script, see below) on top of `--ignore-engines`, all 15 unchanged templates install and 12 of 15 build and serve. The other 3 (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769, same as 1.21.1.

### 1.17.3

- **npm:** All 15 templates install, build and serve with `npm install --before=2026-07-01`. Plain `npm install` was tested on `webpart-minimal` only: it installs, then fails at build (lint), because npm adds TypeScript 7 for a nested peer dependency.
- **pnpm:** 0 of 15 templates build with plain pnpm 8.15.9: `sax@2.0.0` needs Node 22 and crashes `gulp bundle` on Node 16 (suspected general, not pnpm's). With three install options and the unchanged templates, 15 of 15 install, build and serve.
- **yarn:** Does not work with yarn. Plain `yarn install` fails (`engines`), and with `--ignore-engines`, the only yarn option that gets past that, the build crashes on `sax@2.0.0` (both tested on `webpart-minimal`). With a workaround outside yarn (a Node preload script, see below) on top of `--ignore-engines`, all 15 unchanged templates install and 12 of 15 build and serve. The other 3 (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769, same as 1.21.1.

### 1.17.2

- **npm:** All 15 templates install, build and serve with `npm install --before=2026-07-01`. Plain `npm install` was tested on `webpart-minimal` only: it installs, then fails at build (lint), because npm adds TypeScript 7 for a nested peer dependency.
- **pnpm:** 15 of 15 templates install, build and serve unchanged, with pnpm 8.15.9 and three install options. Plain pnpm fails at build on the one template tried, on `sax@2.0.0`.
- **yarn:** Does not work with yarn. Plain `yarn install` fails (`engines`), and with `--ignore-engines`, the only yarn option that gets past that, the build crashes on `sax@2.0.0` (both tested on `webpart-minimal`). With a workaround outside yarn (a Node preload script, see below) on top of `--ignore-engines`, all 15 unchanged templates install and 12 of 15 build and serve. The other 3 (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769, same as 1.21.1.

### 1.17.1

- **npm:** All 15 templates install, build and serve with `npm install --before=2026-07-01`. Plain `npm install` was tested on `webpart-minimal` only: it installs, then fails at build (lint), because npm adds TypeScript 7 for a nested peer dependency.
- **pnpm:** 15 of 15 templates install, build and serve unchanged, with pnpm 8.15.9 and five install options. Plain pnpm fails at build on the one template tried, on `sax@2.0.0`.
- **yarn:** Does not work with yarn. Plain `yarn install` fails (`engines`), and with `--ignore-engines`, the only yarn option that gets past that, the build crashes on `sax@2.0.0` (both tested on `webpart-minimal`). With a workaround outside yarn (a Node preload script, see below) on top of `--ignore-engines`, all 15 unchanged templates install and 12 of 15 build and serve. The other 3 (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769, same as 1.21.1.

### 1.17.0

- **npm:** All 15 templates install, build and serve with `npm install --before=2026-07-01`. With `--before=2026-12-17` all 15 install but fail at build, because npm then picks TypeScript 7 for a nested peer dependency. Plain npm fails for the same reason (`webpart-minimal` only).
- **pnpm:** 15 of 15 templates install, build and serve unchanged, with pnpm 8.15.9 and five install options. Plain pnpm fails at build on the one template tried, on `sax@2.0.0`.
- **yarn:** Does not work with yarn. Plain `yarn install` fails (`engines`), and with `--ignore-engines`, the only yarn option that gets past that, the build crashes on `sax@2.0.0` (both tested on `webpart-minimal`). With a workaround outside yarn (a Node preload script, see below) on top of `--ignore-engines`, all 15 unchanged templates install and 12 of 15 build and serve. The 3 React templates (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769, same as 1.21.1.

### 1.16.1

- **npm:** All 15 templates install, build and serve with `npm install --before=2023-05-01`. Later dates fail at build: 2026-07-01 for all 15, and 2026-12-17 for the one template tried.
- **pnpm:** 15 of 15 templates install, build and serve unchanged, with pnpm 8.15.9 and five install options. Plain pnpm fails at build on the one template tried, on `sax@2.0.0`.
- **yarn:** Does not work with yarn. Plain `yarn install` fails (`engines`), and with `--ignore-engines`, the only yarn option that gets past that, the build crashes on `sax@2.0.0` (both tested on `webpart-minimal`). With a workaround outside yarn (a Node preload script, see below) on top of `--ignore-engines`, all 15 unchanged templates install and 12 of 15 build and serve. The 3 React templates (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769, same as 1.21.1.

### 1.16.0

- **npm:** All 15 templates install, build and serve with `npm install --before=2023-05-01`. 14 passed in the full run; `extension-application-customizer` had its install cut off by a network error there and passed in a rerun on its own. With `--before=2026-12-17` the one template tried fails at build.
- **pnpm:** 15 of 15 templates install, build and serve unchanged, with pnpm 8.15.9 and five install options. Plain pnpm fails at build on the one template tried, on `sax@2.0.0`.
- **yarn:** Does not work with yarn. Plain `yarn install` fails (`engines`), and with `--ignore-engines`, the only yarn option that gets past that, the build crashes on `sax@2.0.0` (both tested on `webpart-minimal`). With a workaround outside yarn (a Node preload script, see below) on top of `--ignore-engines`, all 15 unchanged templates install and 12 of 15 build and serve. The 3 React templates (`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`) fail at build with TS2769, same as 1.21.1.

### 1.15.2

- **npm:** 14 of 15 templates install, build and serve with plain `npm install`; no option is needed. The one failure, `extension-search-query-modifier` at build, is already in `README.md` and does not come from npm.
- **pnpm:** 14 of 15 templates install, build and serve unchanged, with pnpm 8.15.9 and the options in the branch README. The one failure, `extension-search-query-modifier`, is known and happens with every package manager. Plain pnpm fails at build on the one template tried, on `sax@2.0.0`.
- **yarn:** Does not work with yarn. Plain `yarn install` fails (`engines`), and with `--ignore-engines`, the only yarn option that gets past that, the build crashes on `sax@2.0.0` (both tested on `webpart-minimal`). With a workaround outside yarn (a Node preload script, see below) on top of `--ignore-engines`, all 15 unchanged templates install and 14 of 15 build and serve. The 3 React templates pass here; the TS2769 failure of 1.16.0 and later does not occur. `extension-search-query-modifier` fails at build with TS2305, the known failure of this version with every package manager.

### 1.15.0

- **npm:** 14 of 15 templates install, build and serve with `npm install --before=2023-05-01`. The one failure, `extension-search-query-modifier` at build, is the known 1.15.2 one and does not come from npm or the date.
- **pnpm:** 14 of 15 templates install, build and serve unchanged, with pnpm 8.15.9 and the options in the branch README. The one failure, `extension-search-query-modifier`, is known and happens with every package manager. Plain pnpm fails at build on the one template tried, on `sax@2.0.0`.
- **yarn:** Does not work with yarn. Plain `yarn install` fails (`engines`), and with `--ignore-engines`, the only yarn option that gets past that, the build crashes on `sax@2.0.0` (both tested on `webpart-minimal`). With a workaround outside yarn (a Node preload script, see below) on top of `--ignore-engines`, all 15 unchanged templates install and 14 of 15 build and serve. The 3 React templates pass here; the TS2769 failure of 1.16.0 and later does not occur. `extension-search-query-modifier` fails at build with TS2305, the known failure of this version with every package manager.

### 1.14.0

- **npm:** 12 of 13 templates install, build and serve with plain `npm install`; no option is needed. The one failure is `extension-search-query-modifier` at build, with the same cause as on 1.15.2.
- **pnpm:** 12 of 13 templates install, build and serve unchanged, with pnpm 7.33.7 and the options in the branch README. The one failure, `extension-search-query-modifier`, is known and happens with every package manager. Plain pnpm fails at build on the one template tried, on `sax@2.0.0`.
- **yarn:** SharePoint Online (Node v14.21.3): plain yarn fails at install; no yarn install option is enough. 12 of 13 templates install, build and serve with npm lock file + yarn import. Failing: `extension-search-query-modifier`.

### 1.13.1

- **npm:** 10 of 11 templates install, build and serve with plain `npm install`; no option is needed. The one failure is `extension-search-query-modifier` at build, with the same cause as on 1.14.0 and 1.15.2.
- **pnpm:** 10 of 11 templates install, build and serve unchanged, with pnpm 7.33.7 and the options in the branch README. The one failure, `extension-search-query-modifier`, is known and happens with every package manager. Plain pnpm fails at build on the one template tried, on `sax@2.0.0`.
- **yarn:** SharePoint Online (Node v14.21.3): plain yarn fails at install; no yarn install option is enough. 10 of 11 templates install, build and serve with npm lock file + yarn import. Failing: `extension-search-query-modifier`.

### 1.13.0

- **npm:** 10 of 11 templates install, build and serve with plain `npm install`; no option is needed. The one failure is `extension-search-query-modifier` at build, with the same cause as on 1.13.1, 1.14.0 and 1.15.2.
- **pnpm:** 10 of 11 templates install, build and serve unchanged, with pnpm 7.33.7 and the options in the branch README. The one failure, `extension-search-query-modifier`, is known and happens with every package manager. Plain pnpm fails at build on the one template tried, on `sax@2.0.0`.
- **yarn:** SharePoint Online (Node v14.21.3): plain yarn fails at install; no yarn install option is enough. 10 of 11 templates install, build and serve with npm lock file + yarn import. Failing: `extension-search-query-modifier`.

### 1.12.1

- **npm:** 14 of 15 templates install, build and serve with plain `npm install`; no option is needed. All 7 on-prem templates pass. The one failure is `extension-search-query-modifier` (SharePoint Online) at build, the same error as on 1.13.x to 1.15.2.
- **pnpm:** 14 of 15 templates install, build and serve unchanged, with the options in the branch README. The one failure, `extension-search-query-modifier`, is known and happens with every package manager. Plain pnpm fails at build on all three templates tried, one per toolchain.
- **yarn:** SharePoint Online (Node v14.21.3): plain yarn fails at install; no yarn install option is enough. 7 of 8 templates install, build and serve with npm lock file + yarn import. Failing: `extension-search-query-modifier`. SharePoint 2019 (Node v8.17.0): plain yarn fails at install; `--ignore-engines` gets past that. 5 of 5 templates install, build and serve with `--ignore-engines`. SharePoint 2016 (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 1 of 2 templates install, build and serve with `--ignore-engines`. Failing: `webpart-react-onprem`. With npm lock file + yarn import `webpart-react-onprem` also passes, so 2 of 2 in all.

### 1.12.0

- **npm:** Plain `npm install` works for the 7 on-prem templates, but the one SharePoint Online template tried fails at build. With `npm install --before=2021-04-15 --cache=<empty folder>`, 7 of the 8 SharePoint Online templates install, build and serve. The remaining failure is `extension-search-query-modifier`, the same error as on 1.12.1.
- **pnpm:** 14 of 15 templates install, build and serve with unchanged templates and the commands in the branch README. `extension-search-query-modifier` fails, as it does with every package manager. Plain pnpm fails at build on all three templates tried, one per group.
- **yarn:** SharePoint Online (Node v12.22.12): plain yarn fails at install; no yarn install option is enough. 7 of 8 templates install, build and serve with npm lock file + yarn import. Failing: `extension-search-query-modifier`. SharePoint 2019 (Node v8.17.0): plain yarn fails at install; `--ignore-engines` gets past that. 5 of 5 templates install, build and serve with `--ignore-engines`. SharePoint 2016 (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 1 of 2 templates install, build and serve with `--ignore-engines`. Failing: `webpart-react-onprem`. With npm lock file + yarn import `webpart-react-onprem` also passes, so 2 of 2 in all.

### 1.11.0

- **npm:** The on-prem templates all pass with plain `npm install` (8/8). Of the 8 SharePoint Online templates, 4 pass plain and 7 pass with `--before=2020-09-01` and a separate npm cache. The one that still fails, `extension-search-query-modifier`, is the known 1.15.2 failure.
- **pnpm:** 15 of 16 templates install, build and serve with unchanged templates and the commands in the branch README. `extension-search-query-modifier` fails, as it does with every package manager. Plain pnpm fails at build on all three templates tried, one per group.
- **yarn:** SharePoint Online (Node v10.24.1): plain yarn fails at install; `--ignore-engines` gets past that. 4 of 8 templates install, build and serve with `--ignore-engines`. Failing: `extension-application-customizer`, `extension-fieldcustomizer-react`, `extension-search-query-modifier`, `webpart-react`. With npm lock file + yarn import `extension-application-customizer`, `extension-fieldcustomizer-react`, `webpart-react` also pass, so 7 of 8 in all. SharePoint 2019 (Node v8.17.0): plain yarn fails at install; `--ignore-engines` gets past that. 6 of 6 templates install, build and serve with `--ignore-engines`. SharePoint 2016 (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 1 of 2 templates install, build and serve with `--ignore-engines`. Failing: `webpart-react-onprem`. With npm lock file + yarn import `webpart-react-onprem` also passes, so 2 of 2 in all.

### 1.10.0

- **npm:** The on-prem templates all pass with plain `npm install` (10/10). Of the 9 SharePoint Online templates, 6 pass plain and all 9 pass with `--before=2020-02-15` and a separate npm cache.
- **pnpm:** 19 of 19 templates install, build and serve with unchanged templates and the commands in the branch README. Plain pnpm fails at build on all three templates tried, one per group.
- **yarn:** SharePoint Online (Node v10.24.1): plain yarn fails at install; `--ignore-engines` gets past that. 6 of 9 templates install, build and serve with `--ignore-engines`. Failing: `extension-application-customizer`, `extension-fieldcustomizer-react`, `webpart-react`. With npm lock file + yarn import `extension-application-customizer`, `extension-fieldcustomizer-react`, `webpart-react` also pass, so 9 of 9 in all. SharePoint 2019 (Node v8.17.0): plain yarn fails at install; `--ignore-engines` gets past that. 7 of 7 templates install, build and serve with `--ignore-engines`. SharePoint 2016 (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 3 of 3 templates install, build and serve with `--ignore-engines`.

### 1.9.1

- **npm:** The on-prem templates all pass with plain `npm install` (10/10). Of the 8 SharePoint Online templates, 3 pass plain and all 8 pass with `--before=2019-10-01` and a separate npm cache.
- **pnpm:** 18 of 18 templates install, build and serve with unchanged templates and the commands in the branch README. Plain pnpm fails at build on all three templates tried, one per group.
- **yarn:** SharePoint Online (Node v10.24.1): plain yarn fails at install; no yarn install option is enough. 8 of 8 templates install, build and serve with npm lock file + yarn import. SharePoint 2019 (Node v8.17.0): plain yarn fails at install; `--ignore-engines` gets past that. 7 of 7 templates install, build and serve with `--ignore-engines`. SharePoint 2016 (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 3 of 3 templates install, build and serve with `--ignore-engines`.

### 1.8.2

- **npm:** The on-prem templates all pass with plain `npm install` (10/10). Of the 7 SharePoint Online templates, 5 pass plain and all 7 pass with `--before=2019-06-15` and a separate npm cache.
- **pnpm:** 17 of 17 templates install, build and serve with unchanged templates and the options in the branch README.
- **yarn:** SharePoint Online (Node v10.24.1): plain yarn fails at install; `--ignore-engines` gets past that. 5 of 7 templates install, build and serve with `--ignore-engines`. Failing: `extension-fieldcustomizer-react`, `webpart-react`. With npm lock file + yarn import `extension-fieldcustomizer-react`, `webpart-react` also pass, so 7 of 7 in all. SharePoint 2019 (Node v8.17.0): plain yarn fails at install; `--ignore-engines` gets past that. 7 of 7 templates install, build and serve with `--ignore-engines`. SharePoint 2016 (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 3 of 3 templates install, build and serve with `--ignore-engines`.

### 1.8.1

- **npm:** All 17 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** 17 of 17 templates install, build and serve with unchanged templates and the options in the branch README.
- **yarn:** SharePoint Online (Node v8.17.0): plain yarn fails at install; `--ignore-engines` gets past that. 7 of 7 templates install, build and serve with `--ignore-engines`. SharePoint 2019 (Node v8.17.0): plain yarn fails at install; `--ignore-engines` gets past that. 7 of 7 templates install, build and serve with `--ignore-engines`. SharePoint 2016 (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 3 of 3 templates install, build and serve with `--ignore-engines`.

### 1.8.0

- **npm:** With plain `npm install`: all 7 SharePoint Online templates and all 4 SharePoint 2019 extensions pass. All 6 on-prem web parts fail at build. They import `@microsoft/sp-property-pane`, which their SPFx 1.1/1.4 packages do not have. That is a bug in the 1.8.0 generator, corrected in 1.8.1; no install option can help, so none was tried.
- **pnpm:** 11 of 17 templates install, build and serve with unchanged templates and the options in the branch README. Not passing: `webpart-knockout-onprem`, `webpart-knockout-onprem19`, `webpart-noframework-onprem`, `webpart-noframework-onprem19`, `webpart-react-onprem`, `webpart-react-onprem19`.
- **yarn:** SharePoint Online (Node v8.17.0): plain yarn fails at install; `--ignore-engines` gets past that. 7 of 7 templates install, build and serve with `--ignore-engines`. SharePoint 2019 (Node v8.17.0): plain yarn fails at install; `--ignore-engines` gets past that. 4 of 7 templates install, build and serve with `--ignore-engines`. Failing: `webpart-knockout-onprem19`, `webpart-noframework-onprem19`, `webpart-react-onprem19`. SharePoint 2016 (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 0 of 3 templates install, build and serve with `--ignore-engines`. Failing: `webpart-knockout-onprem`, `webpart-noframework-onprem`, `webpart-react-onprem`.

### 1.7.1

- **npm:** All 17 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** 17 of 17 templates install, build and serve with unchanged templates and the options in the branch README.
- **yarn:** Plain `yarn install` fails on all three samples, one per group. With `yarn install --ignore-engines` all 17 templates install, build and serve, unchanged.

### 1.7.0

- **npm:** All 17 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** 17 of 17 templates install, build and serve with unchanged templates and the options in the branch README.
- **yarn:** Plain `yarn install` fails on the sample of every group. With `yarn install --ignore-engines` all 17 templates install, but the 5 React templates fail at build. With the `yarn import` route all 17 install, build and serve, unchanged.

### 1.6.0

- **npm:** All 10 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** 10 of 10 templates install, build and serve with unchanged templates and the options in the branch README.
- **yarn:** Plain `yarn install` fails on the sample of both groups. With `yarn install --ignore-engines` all 7 SharePoint Online templates and 2 of the 3 `-onprem` templates install, build and serve; `webpart-react-onprem` fails at build. With the `yarn import` route all 3 `-onprem` templates pass. No template was changed.

### 1.5.1

- **npm:** All 10 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** 10 of 10 templates install, build and serve with unchanged templates and the options in the branch README.
- **yarn:** Plain `yarn install` fails on the sample of both groups. With `yarn install --ignore-engines` all 7 SharePoint Online templates and 2 of the 3 `-onprem` templates install, build and serve; `webpart-react-onprem` fails at build. With the `yarn import` route all 3 `-onprem` templates pass. No template was changed.

### 1.5.0

- **npm:** All 10 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** 10 of 10 templates install, build and serve with unchanged templates and the options in the branch README.
- **yarn:** Plain `yarn install` fails on the sample of both groups. With `yarn install --ignore-engines` all 7 SharePoint Online templates and 2 of the 3 `-onprem` templates install, build and serve; `webpart-react-onprem` fails at build. With the `yarn import` route all 3 `-onprem` templates pass. No template was changed.

### 1.4.1

- **npm:** All 10 templates install and build with plain `npm install`. The 7 SharePoint Online templates also serve; the 3 `-onprem` templates do not serve on Node 8, but do on Node 6. This is not an npm problem, and no install option was tried.
- **pnpm:** All 10 templates install, build and serve with unchanged templates and `--shamefully-flatten`, but the 3 `-onprem` ones only on Node 6, not on the Node 8 that fnm picks.
- **yarn:** Plain `yarn install` fails on the sample of both groups. With `yarn install --ignore-engines` all 7 SharePoint Online templates and 2 of the 3 `-onprem` templates install, build and serve; `webpart-react-onprem` fails at build. With the `yarn import` route all 3 `-onprem` templates pass. No template was changed.

### 1.4.0

- **npm:** All 10 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** 10 of 10 templates install, build and serve with unchanged templates and the options in the branch README.
- **yarn:** Plain `yarn install` fails on the sample of both groups. With `yarn install --ignore-engines` all 7 SharePoint Online templates and 2 of the 3 `-onprem` templates install, build and serve; `webpart-react-onprem` fails at build. With the `yarn import` route all 3 `-onprem` templates pass. No template was changed.

### 1.3.4

- **npm:** All 10 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** 10 of 10 templates install, build and serve with unchanged templates and the options in the branch README.
- **yarn:** SharePoint Online (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 5 of 7 templates install, build and serve with `--ignore-engines`. Failing: `extension-fieldcustomizer-react`, `webpart-react`. With the `yarn import` route `extension-fieldcustomizer-react`, `webpart-react` also pass, so 7 of 7 in all. SharePoint 2016 (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 2 of 3 templates install, build and serve with `--ignore-engines`. Failing: `webpart-react-onprem`. With the `yarn import` route `webpart-react-onprem` also passes, so 3 of 3 in all.

### 1.3.2

- **npm:** All 10 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** 10 of 10 templates install, build and serve with unchanged templates and the options in the branch README.
- **yarn:** SharePoint Online (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 5 of 7 templates install, build and serve with `--ignore-engines`. Failing: `extension-fieldcustomizer-react`, `webpart-react`. With the `yarn import` route `extension-fieldcustomizer-react`, `webpart-react` also pass, so 7 of 7 in all. SharePoint 2016 (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 2 of 3 templates install, build and serve with `--ignore-engines`. Failing: `webpart-react-onprem`. With the `yarn import` route `webpart-react-onprem` also passes, so 3 of 3 in all.

### 1.3.1

- **npm:** 9 of 10 templates install, build and serve with plain `npm install`. `webpart-react-onprem` installs, but its build fails because of a version the template itself pins. No npm option can fix that.
- **pnpm:** 9 of 10 templates install, build and serve with unchanged templates and the options in the branch README. Not passing: `webpart-react-onprem`.
- **yarn:** SharePoint Online (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 5 of 7 templates install, build and serve with `--ignore-engines`. Failing: `extension-fieldcustomizer-react`, `webpart-react`. With the `yarn import` route `extension-fieldcustomizer-react`, `webpart-react` also pass, so 7 of 7 in all. SharePoint 2016 (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 2 of 3 templates install, build and serve with `--ignore-engines`. Failing: `webpart-react-onprem`. The `yarn import` route does not help.

### 1.3.0

- **npm:** 7 of 10 templates install, build and serve with plain `npm install`. The two knockout templates and `webpart-react-onprem` install, but their builds fail because of errors in the template code itself. No npm option can fix that.
- **pnpm:** 7 of 10 templates install, build and serve with unchanged templates and the options in the branch README. Not passing: `webpart-knockout`, `webpart-knockout-onprem`, `webpart-react-onprem`.
- **yarn:** SharePoint Online (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 4 of 7 templates install, build and serve with `--ignore-engines`. Failing: `extension-fieldcustomizer-react`, `webpart-knockout`, `webpart-react`. With the `yarn import` route `extension-fieldcustomizer-react`, `webpart-react` also pass, so 6 of 7 in all. SharePoint 2016 (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 1 of 3 templates install, build and serve with `--ignore-engines`. Failing: `webpart-knockout-onprem`, `webpart-react-onprem`. The `yarn import` route does not help.

### 1.2.0

- **npm:** All 7 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** All 7 templates install, build and serve, unchanged, with `pnpm install --shamefully-flatten`. Plain `pnpm install` installs, but the sample fails at build.
- **yarn:** SharePoint Online (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 5 of 7 templates install, build and serve with `--ignore-engines`. Failing: `extension-fieldcustomizer-react`, `webpart-react`. With the `yarn import` route `extension-fieldcustomizer-react`, `webpart-react` also pass, so 7 of 7 in all.

### 1.1.3

- **npm:** All 7 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** All 7 templates install, build and serve, unchanged, with `pnpm install --shamefully-flatten`. Plain `pnpm install` installs, but the sample fails at build.
- **yarn:** SharePoint Online (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 5 of 7 templates install, build and serve with `--ignore-engines`. Failing: `extension-fieldcustomizer-react`, `webpart-react`. With the `yarn import` route `extension-fieldcustomizer-react`, `webpart-react` also pass, so 7 of 7 in all.

### 1.1.1

- **npm:** All 3 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** All 3 templates install, build and serve, unchanged, with `pnpm install --shamefully-flatten`. Plain `pnpm install` installs, but the sample fails at build.
- **yarn:** SharePoint Online (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 2 of 3 templates install, build and serve with `--ignore-engines`. Failing: `webpart-react`. With the `yarn import` route `webpart-react` also passes, so 3 of 3 in all.

### 1.1.0

- **npm:** All 3 templates install, build and serve with plain `npm install`; no option is needed.
- **pnpm:** All 3 templates install, build and serve, unchanged, with `pnpm install --shamefully-flatten`. Plain `pnpm install` installs, but the sample fails at build.
- **yarn:** SharePoint Online (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 2 of 3 templates install, build and serve with `--ignore-engines`. Failing: `webpart-react`. With the `yarn import` route `webpart-react` also passes, so 3 of 3 in all.

### 1.0.2

- **npm:** With plain `npm install`: `webpart-noframework` and `webpart-react` install, build and serve. `webpart-knockout` fails at build, because its `package.json` lacks `knockout` and `@types/knockout`. The generator adds those two with its own `npm install` step, which was skipped when the templates were made. The gap is in the template, not in npm or in newer dependencies.
- **pnpm:** With `pnpm install --shamefully-flatten`: 1 of 3 templates passes. All 3 install; `webpart-knockout` and `webpart-react` fail at build. Plain `pnpm install` installs, but the sample `webpart-noframework` fails at build.
- **yarn:** SharePoint Online (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 1 of 3 templates install, build and serve with `--ignore-engines`. Failing: `webpart-knockout`, `webpart-react`. With the `yarn import` route `webpart-react` also passes, so 2 of 3 in all.

### 1.0.1

- **npm:** With plain `npm install`: `webpart-noframework` and `webpart-react` install, build and serve. `webpart-knockout` fails at build, because its `package.json` lacks `knockout` and `@types/knockout`. The generator adds those two with its own `npm install` step, which was skipped when the templates were made. The gap is in the template, not in npm or in newer dependencies.
- **pnpm:** With `pnpm install --shamefully-flatten`: 1 of 3 templates passes. All 3 install; `webpart-knockout` and `webpart-react` fail at build. Plain `pnpm install` installs, but the sample `webpart-noframework` fails at build.
- **yarn:** SharePoint Online (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 1 of 3 templates install, build and serve with `--ignore-engines`. Failing: `webpart-knockout`, `webpart-react`. With the `yarn import` route `webpart-react` also passes, so 2 of 3 in all.

### 1.0.0

- **npm:** With plain `npm install`: `webpart-noframework` and `webpart-react` install, build and serve. `webpart-knockout` fails at build, because its `package.json` lacks `knockout` and `@types/knockout`. The generator adds those two with its own `npm install` step, which was skipped when the templates were made. The gap is in the template, not in npm or in newer dependencies.
- **pnpm:** With `pnpm install --shamefully-flatten`: 1 of 3 templates passes. All 3 install; `webpart-knockout` and `webpart-react` fail at build. Plain `pnpm install` installs, but the sample `webpart-noframework` fails at build.
- **yarn:** SharePoint Online (Node v6.17.1): plain yarn fails at install; `--ignore-engines` gets past that. 1 of 3 templates install, build and serve with `--ignore-engines`. Failing: `webpart-knockout`, `webpart-react`. With the `yarn import` route `webpart-react` also passes, so 2 of 3 in all.

## Round 3: fixed templates

The templates of each `-fix` branch, tested from 26 to 28 December 2026. The numbers are templates that
passed all four steps, of all templates of the version. Every row is the final run on the templates as
published, unless the npm column says otherwise. The README of each branch lists every change and its reason;
the changes themselves are in [`.claude/tools/fixes.js`](tools/fixes.js).

| SPFx | Branch | Tested on | npm | pnpm | How npm was run | What was fixed |
|---|---|---|---|---|---|---|
| 1.25.0-beta.0 | [1.25.0-beta.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.25.0-beta.0-fix) | Node 26 with pnpm 11 | 22/22 | 22/22 | 5 changed templates rerun: 5/5. The other 17 are identical to the originals: 22/22 in round 2 | `swiper` install script refused in `pnpm-workspace.yaml` (ACE templates) |
| 1.24.1 | [1.24.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.1-fix) | Node 26 with pnpm 11 | 20/20 | 20/20 | 5 changed templates rerun: 5/5. The other 15 are identical to the originals: 20/20 in round 2 | `swiper` install script refused in `pnpm-workspace.yaml` (ACE templates) |
| 1.24.0 | [1.24.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.0-fix) | Node 26 with pnpm 11 | 18/18 | 18/18 | full run, before the last `pnpm-workspace.yaml` files were added; 3 templates rerun with them: 3/3 | React overrides, and `swiper` script refused, in `pnpm-workspace.yaml` |
| 1.23.2 | [1.23.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.23.2-fix) | Node 22 with pnpm 11 | 15/15 | 15/15 | 3 changed templates rerun: 3/3. The other 12 are identical to the originals: 15/15 in round 2 | `swiper` install script refused in `pnpm-workspace.yaml` (ACE templates) |
| 1.23.1 | [1.23.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.23.1-fix) | Node 22 with pnpm 11 | 15/15 | 15/15 | 3 changed templates rerun: 3/3. The other 12 are identical to the originals: 15/15 in round 2 | `swiper` install script refused in `pnpm-workspace.yaml` (ACE templates) |
| 1.23.0 | [1.23.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.23.0-fix) | Node 22 with pnpm 11 | 15/15 | 15/15 | 3 changed templates rerun: 3/3. The other 12 are identical to the originals: 15/15 in round 2 | `swiper` install script refused in `pnpm-workspace.yaml` (ACE templates) |
| 1.22.2 | [1.22.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.22.2-fix) | Node 22 with pnpm 11 | 15/15 | 15/15 | 3 changed templates rerun: 3/3. The other 12 are identical to the originals: 15/15 in round 2 | `swiper` install script refused in `pnpm-workspace.yaml` (ACE templates) |
| 1.22.1 | [1.22.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.22.1-fix) | Node 22 with pnpm 11 | 15/15 | 15/15 | 3 changed templates rerun: 3/3. The other 12 are identical to the originals: 15/15 in round 2 | `swiper` install script refused in `pnpm-workspace.yaml` (ACE templates) |
| 1.22.0 | [1.22.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.22.0-fix) | Node 22 with pnpm 11 | 15/15 | 15/15 | 3 changed templates rerun: 3/3. The other 12 are identical to the originals: 15/15 in round 2 | `swiper` install script refused in `pnpm-workspace.yaml` (ACE templates) |
| 1.21.1 | [1.21.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.21.1-fix) | Node 22 with pnpm 11 | 15/15 | 15/15 | full run, before the last `pnpm-workspace.yaml` files were added; 3 templates rerun with them: 3/3 | `@typescript-eslint/parser` and `office-ui-fabric-core` listed; `es5-ext` and `swiper` scripts refused in `pnpm-workspace.yaml` |
| 1.21.0 | [1.21.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.21.0-fix) | Node 22 with pnpm 11 | 15/15 | 15/15 | full run | as 1.21.1 |
| 1.20.0 | [1.20.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.20.0-fix) | Node 18 with pnpm 10 | 15/15 | 15/15 | full run | `@typescript-eslint/parser` and `office-ui-fabric-core` listed |
| 1.19.0 | [1.19.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.19.0-fix) | Node 18 with pnpm 10 | 15/15 | 15/15 | full run | `@typescript-eslint/parser` and `office-ui-fabric-core` listed |
| 1.18.2 | [1.18.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.18.2-fix) | Node 18 with pnpm 10 | 14/14 | 14/14 | full run | `@typescript-eslint/parser` and `office-ui-fabric-core` listed |
| 1.18.1 | [1.18.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.18.1-fix) | Node 18 with pnpm 10 | 14/14 | 14/14 | full run | `@typescript-eslint/parser` and `office-ui-fabric-core` listed |
| 1.18.0 | [1.18.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.18.0-fix) | Node 18 with pnpm 10 | 14/14 | 14/14 | full run | `@typescript-eslint/parser` and `office-ui-fabric-core` listed |
| 1.17.4 | [1.17.4-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.4-fix) | Node 16 with pnpm 8 | 15/15 | 15/15 | full run | `overrides` for the lint TypeScript (npm); `sax` 1.8.1; `office-ui-fabric-core` listed in `webpart-noframework` |
| 1.17.3 | [1.17.3-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.3-fix) | Node 16 with pnpm 8 | 15/15 | 15/15 | full run, on templates that still had the yarn parts (`.yarnrc`, `resolutions`), which npm does not read | `overrides` for the lint TypeScript (npm); `sax` 1.8.1; `office-ui-fabric-core` listed in `webpart-noframework` |
| 1.17.2 | [1.17.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.2-fix) | Node 16 with pnpm 8 | 15/15 | 15/15 | full run, on templates that still had the yarn parts (`.yarnrc`, `resolutions`), which npm does not read | `overrides` for the lint TypeScript (npm); `sax` 1.8.1; `office-ui-fabric-core` listed in `webpart-noframework` |
| 1.17.1 | [1.17.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.1-fix) | Node 16 with pnpm 8 | 15/15 | 15/15 | full run | `overrides` for the lint TypeScript (npm); `sax` 1.8.1; `office-ui-fabric-core` and `@microsoft/sp-component-base` listed (pnpm); `@fluentui/react` listed in `webpart-react` (pnpm) |
| 1.17.0 | [1.17.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.0-fix) | Node 16 with pnpm 8 | 15/15 | 15/15 | full run | `overrides` for the lint TypeScript (npm); `sax` 1.8.1; `office-ui-fabric-core` and `@microsoft/sp-component-base` listed (pnpm); `@fluentui/react` listed in `webpart-react` (pnpm) |
| 1.16.1 | [1.16.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.16.1-fix) | Node 16 with pnpm 8 | 15/15 | 15/15 | full run | `overrides` for the lint TypeScript (npm); `eslint` 8.7.0 listed; `sax` 1.8.1; `office-ui-fabric-core` and `@microsoft/sp-component-base` listed (pnpm); `@fluentui/react` listed in `webpart-react` (pnpm) |
| 1.16.0 | [1.16.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.16.0-fix) | Node 16 with pnpm 8 | 15/15 | 15/15 | full run | `overrides` for the lint TypeScript (npm); `eslint` 8.7.0 listed; `sax` 1.8.1; `office-ui-fabric-core` and `@microsoft/sp-component-base` listed (pnpm); `@fluentui/react` listed in `webpart-react` (pnpm) |
| 1.15.2 | [1.15.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.15.2-fix) | Node 16 with pnpm 8 | 15/15 | 15/15 | full run | `sax` 1.8.1; `office-ui-fabric-core` and `@microsoft/sp-component-base` listed (pnpm); `tsconfig.json` `paths` for `extension-search-query-modifier` |
| 1.15.0 | [1.15.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.15.0-fix) | Node 16 with pnpm 8 | 15/15 | 15/15 | full run | `typescript` 4.5.5 and `eslint` 8.7.0 listed; `sax` 1.8.1; `office-ui-fabric-core` and `@microsoft/sp-component-base` listed (pnpm); `tsconfig.json` `paths` for `extension-search-query-modifier` |
| 1.14.0 | [1.14.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.14.0-fix) | Node 14 with pnpm 7 | 13/13 | 13/13 | full run | `sax` 1.8.1 (pnpm); `office-ui-fabric-core` and `@microsoft/sp-component-base` listed (pnpm); `tsconfig.json` `paths` for `extension-search-query-modifier` |
| 1.13.1 | [1.13.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.13.1-fix) | Node 14 with pnpm 7 | 11/11 | 11/11 | full run | `sax` 1.8.1 (pnpm); `office-ui-fabric-core` listed (pnpm); `tsconfig.json` `paths` for `extension-search-query-modifier` |
| 1.13.0 | [1.13.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.13.0-fix) | Node 14 with pnpm 7 | 11/11 | 11/11 | full run | `sax` 1.8.1 (pnpm); `office-ui-fabric-core` listed (pnpm); `tsconfig.json` `paths` for `extension-search-query-modifier` |
| 1.12.1 | [1.12.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.12.1-fix) | Node 14 with pnpm 7, Node 8 with pnpm 3, Node 6 with pnpm 2 | 15/15 | 15/15 | full run | `sax` 1.8.1 (pnpm); `office-ui-fabric-core` listed (pnpm); `.npmrc` flat for pnpm 2 and 3; `tsconfig.json` `paths` for `extension-search-query-modifier` |
| 1.12.0 | [1.12.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.12.0-fix) | Node 12 with pnpm 6, Node 8 with pnpm 3, Node 6 with pnpm 2 | 15/15 | 15/15 | full run | Azure packages held for Node 12; `sax` 1.8.1 (pnpm); `office-ui-fabric-core` listed (pnpm); `tsconfig.json` `paths` for `extension-search-query-modifier`; `.npmrc` flat for pnpm 2 and 3 |
| 1.11.0 | [1.11.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.11.0-fix) | Node 10 with pnpm 5, Node 8 with pnpm 3, Node 6 with pnpm 2 | 16/16 | 16/16 | full run | `@types/prop-types` 15.7.3; `office-ui-fabric-core` listed; `.npmrc` flat for pnpm 2 and 3; `tsconfig.json` `paths` for `extension-search-query-modifier` |
| 1.10.0 | [1.10.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.10.0-fix) | Node 10 with pnpm 5, Node 8 with pnpm 3, Node 6 with pnpm 2 | 19/19 | 19/19 | full run | `@types/prop-types` 15.7.3; `office-ui-fabric-core` listed (pnpm); `.npmrc` flat for pnpm 2 and 3 (on-premises) |
| 1.9.1 | [1.9.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.9.1-fix) | Node 10 with pnpm 5, Node 8 with pnpm 3, Node 6 with pnpm 2 | 18/18 | 18/18 | full run | `@types/prop-types` 15.7.3; `office-ui-fabric-core` listed (pnpm); `.npmrc` flat for pnpm 2 and 3 (on-premises) |
| 1.8.2 | [1.8.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.2-fix) | Node 10 with pnpm 5, Node 8 with pnpm 3, Node 6 with pnpm 2 | 17/17 | 17/17 | full run | `@types/prop-types` 15.7.3 in the two React templates; `.npmrc` flat for pnpm 2 and 3 (on-premises) |
| 1.8.1 | [1.8.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.1-fix) | Node 8 with pnpm 3, Node 6 with pnpm 2 | 17/17 | 17/17 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.8.0 | [1.8.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.0-fix) | Node 8 with pnpm 3, Node 6 with pnpm 2 | 17/17 | 17/17 | full run | `.npmrc` flat for pnpm 2 and 3; import and manifest of the six on-premises web parts |
| 1.7.1 | [1.7.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.7.1-fix) | Node 8 with pnpm 3, Node 6 with pnpm 2 | 17/17 | 17/17 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.7.0 | [1.7.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.7.0-fix) | Node 8 with pnpm 3, Node 6 with pnpm 2 | 17/17 | 17/17 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.6.0 | [1.6.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.6.0-fix) | Node 8 with pnpm 3, Node 6 with pnpm 2 | 10/10 | 10/10 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.5.1 | [1.5.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.5.1-fix) | Node 8 with pnpm 3, Node 6 with pnpm 2 | 10/10 | 10/10 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.5.0 | [1.5.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.5.0-fix) | Node 8 with pnpm 3, Node 6 with pnpm 2 | 10/10 | 10/10 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.4.1 | [1.4.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.4.1-fix) | Node 8 with pnpm 3, Node 6 with pnpm 2 | 10/10 | 10/10 | full run | `.npmrc` flat for pnpm 2 and 3; `engines.node` of `-onprem` is Node 6 only |
| 1.4.0 | [1.4.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.4.0-fix) | Node 6 with pnpm 2 | 10/10 | 10/10 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.3.4 | [1.3.4-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.4-fix) | Node 6 with pnpm 2 | 10/10 | 10/10 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.3.2 | [1.3.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.2-fix) | Node 6 with pnpm 2 | 10/10 | 10/10 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.3.1 | [1.3.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.1-fix) | Node 6 with pnpm 2 | 10/10 | 10/10 | full run | `.npmrc` flat for pnpm 2; `@types/react` 0.14.46 in `webpart-react-onprem` |
| 1.3.0 | [1.3.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.0-fix) | Node 6 with pnpm 2 | 10/10 | 10/10 | full run | knockout import; `@types/react` 0.14.46 for SharePoint 2016; `.npmrc` flat for pnpm 2 |
| 1.2.0 | [1.2.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.2.0-fix) | Node 6 with pnpm 2 | 7/7 | 7/7 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.1.3 | [1.1.3-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.1.3-fix) | Node 6 with pnpm 2 | 7/7 | 7/7 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.1.1 | [1.1.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.1.1-fix) | Node 6 with pnpm 2 | 3/3 | 3/3 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.1.0 | [1.1.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.1.0-fix) | Node 6 with pnpm 2 | 3/3 | 3/3 | full run | `.npmrc` flat for pnpm 2 and 3 |
| 1.0.2 | [1.0.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.0.2-fix) | Node 6 with pnpm 2 | 3/3 | 3/3 | full run | `.npmrc` flat for pnpm 2; framework packages listed in `webpart-knockout` and `webpart-react` |
| 1.0.1 | [1.0.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.0.1-fix) | Node 6 with pnpm 2 | 3/3 | 3/3 | full run | `.npmrc` flat for pnpm 2; framework packages listed in `webpart-knockout` and `webpart-react` |
| 1.0.0 | [1.0.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.0.0-fix) | Node 6 with pnpm 2 | 3/3 | 3/3 | full run | `.npmrc` flat for pnpm 2; framework packages listed in `webpart-knockout` and `webpart-react` |

Where a version is tested on more than one Node, its templates target different SharePoint versions
(SharePoint Online, 2019, 2016), and each template ran on the newest Node it allows.

**Total: 54 versions, 709 templates, all passing with npm and with pnpm.**

After the last change, every `-fix` branch was checked again without running the builds: it has the same
number of templates as its original branch, `spfx list-templates --spfx-version X.Y.Z-fix` lists them all,
and its content equals the original templates plus the changes in `fixes.js`.

## 1.24.2 and latest

These have no `-fix` branch, by decision. `version/latest` holds the templates of 1.24.2.

| Test | Templates | Result |
|---|---|---|
| npm 11.21.3 on Node 26, plain install, round 2 | all 20 | 20/20 |
| pnpm 10 on Node 26, plain install, round 2 | all 20 | 20/20 |
| pnpm 11 on Node 26, plain install | `webpart-react`, `copilot-component-react`, `webpart-noframework` | 3/3 |
| pnpm 11 on Node 26, plain install | `ace-generic-card` | fails at install: `ERR_PNPM_IGNORED_BUILDS`, install script of `swiper` |
| pnpm 11 on Node 26, `pnpm install "--config.strict-dep-builds=false"` | `ace-generic-card` | passes: install, build, serve |
| pnpm 11 on Node 26, with the change that the other versions got (`pnpm-workspace.yaml` in the five `ace-` templates) | all 20 | 20/20; npm on the five changed templates: 5/5. Not published |

## Other tests

Smaller tests that decided how a fix was made, or that checked a README.

**pnpm 11 on the original templates of 1.21.0 and later**

| Version | Template | Result with a plain `pnpm install` |
|---|---|---|
| 1.25.0-beta.0 | `ace-data-visualization`, `ace-generic-card`, `ace-generic-image-card` | all fail at install: `ERR_PNPM_IGNORED_BUILDS`, `swiper` |
| 1.24.1, 1.24.0, 1.23.2, 1.23.1, 1.23.0, 1.22.2, 1.22.1, 1.22.0 | `ace-generic-card` (on 1.24.0 all three `ace-` templates) | fails at install, same error |
| 1.23.2 | `webpart-react`, `extension-listviewcommandset`, `webpart-noframework` | 3/3 pass |
| 1.21.1 | `webpart-react`, `webpart-noframework`, `library` | all fail at install: `ERR_PNPM_IGNORED_BUILDS`, `es5-ext` |

pnpm 11 stops when a dependency has an install script that nobody has allowed or refused. Both scripts
only print a message. The fix refuses them in `pnpm-workspace.yaml`.

**Where pnpm reads an override, tested on 1.24.0 `webpart-react`**

| Where the override is | pnpm 10 | pnpm 11 |
|---|---|---|
| `pnpm.overrides` in `package.json` | works | ignored, with a warning; the build fails |
| `resolutions` in `package.json` | not tested | the build fails |
| `overrides` in `pnpm-workspace.yaml` | the build fails | works |

So on Node 22 and later a pnpm override is in `pnpm-workspace.yaml`. On older Node versions, with pnpm 8
and older, it is in the `pnpm` field of `package.json`.

**Install steps of the original READMEs, with pnpm 11**

| Version | Template | Steps | Result |
|---|---|---|---|
| 1.21.1 | `webpart-noframework`, `ace-generic-card` | as in the README, with `--config.strict-dep-builds=false`, then `npm run` | pass |
| 1.24.0 | `webpart-react` | as in the README, hoisted layout, then `npm run` | passes |
| 1.21.0 | | same command as 1.21.1 | not run |

On these three versions `pnpm run` installs again without the options and the build then fails, so their
READMEs say to use `npm run`.

**Other findings**

- **`extension-search-query-modifier`, 1.11.0 to 1.15.2:** it did not build with any package manager. With a
  `paths` entry in `tsconfig.json` that points at the complete typings file of
  `@microsoft/sp-search-extensibility`, it passes on all of these versions with npm and pnpm.
- **1.18.0 on Node 16:** `webpart-minimal` passes with npm and fails at build with pnpm 8 (`sax` 2,
  "WritableStream is not defined"). Not fixed: only the newest Node of a version is tested.
- **yarn, before it was dropped:** the fixed templates of 1.24.2 (20/20), 1.17.4 (15/15), 1.17.3 (15/15),
  1.11.0 (15/16) and 1.3.0 (10/10) passed with yarn 1.22.22 and yarn-only changes. Those changes were
  removed again.
- **Failures that were the machine, not a template:** with six test runs at once, yarn timed out on the
  download of `@fluentui/react-icons` (`ESOCKETTIMEDOUT`) on 1.24.2 and 1.25.0-beta.0. Such runs were
  repeated and are not counted above.

## What was not tested

- **SharePoint.** No web part or extension was opened in a workbench or on a site. "Serve" means the local
  server starts and answers.
- **Older Node versions.** A template that allows several Node versions ran on the newest only. Known to
  fail: 1.18.0 with pnpm 8 on Node 16. The 1.24.0 `webpart-react` fix does not work with pnpm 10, which is
  the pnpm for Node 18.
- **Other systems.** Everything ran on Linux. Windows and macOS were not tested.
- **The npm 3 that ships with Node 6.**
- **Deploying:** `package-solution`, `gulp bundle --ship` and the like were not run.

The logs of the runs were not kept. This page and the README of each branch are the record.

## Running the tests again

[MAINTAINERS.md](../MAINTAINERS.md) describes the tools. In short, from a checkout of `main`:

```bash
# Round 1: compare the templates of a version with the generator (1.24.0 and older)
node .claude/tools/run-yo.js 1.21.1 <work folder>
node .claude/tools/verify.js 1.21.1 <work folder> <templates folder> <path to the spfx CLI>

# Round 1: compare with Microsoft's template repo (1.24.1 and later)
node .claude/tools/sync-microsoft.js

# Rounds 2 and 3: install, build and serve
node .claude/tools/build-test.js pnpm <work folder> <templates folder> <path to the spfx CLI>
```
