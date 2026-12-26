# Installing a solution with npm, pnpm or yarn

The templates before 1.24.1 reproduce what the generator created at the time. The packages they
depend on have moved on since, so a plain install does not always give a project that builds. This
page lists, for each SPFx version, the install command that does. No template was changed for it.

Every template was scaffolded, installed, built and served in December 2026, on Linux, under the
Node version that fits its `engines.node`. "Plain" means the package manager's install command
without options. Newer releases of a dependency can change these results at any time; a lock file
keeps a working install working, so commit the one you get.

- **On-premises** means the templates ending in `-onprem19` (SharePoint 2019) and `-onprem`
  (SharePoint 2016). All others are for SharePoint Online.
- **npm needs the fewest options.** Use it if you have no reason to choose another.
- Some templates fail whatever you use: see [Templates that do not build](#templates-that-do-not-build).

## Node versions to watch

- **Node 6 needs a newer npm.** It ships with npm 3, which cannot unpack some current `@types`
  packages. Run `npm install -g npm@6.14.12` first. (`npm@6` fails when installed from npm 3.) The
  results here for Node 6 are with npm 6.
- **1.4.1 on-premises templates need Node 6.** Their `engines.node` also allows Node 8, and fnm
  picks that when it is installed. On Node 8 they build, but the local server does not answer.

## npm

| SPFx version | SharePoint Online | On-premises |
|---|---|---|
| 1.18.0 and later | plain | |
| 1.17.0 to 1.17.4 | `npm install --before=2026-07-01` | |
| 1.16.0, 1.16.1 | `npm install --before=2023-05-01` | |
| 1.15.2 | plain | |
| 1.15.0 | `npm install --before=2023-05-01` | |
| 1.12.1 to 1.14.0 | plain | plain |
| 1.12.0 | `npm install --before=2021-04-15 --cache=<empty folder>` | plain |
| 1.11.0 | `npm install --before=2020-09-01 --cache=<empty folder>` | plain |
| 1.10.0 | `npm install --before=2020-02-15 --cache=<empty folder>` | plain |
| 1.9.1 | `npm install --before=2019-10-01 --cache=<empty folder>` | plain |
| 1.8.2 | `npm install --before=2019-06-15 --cache=<empty folder>` | plain |
| 1.8.1 and earlier | plain | plain |

`--before` makes npm ignore everything published after that date, fixes included.

`--cache` matters with npm 6, which comes with Node 10 to 14: without an empty cache, npm 6 silently
ignores the date for packages it has already cached.

## pnpm

Use a pnpm version that runs on the project's Node. These were tested: pnpm 10 on Node 22, 9 on
Node 18, 8 on Node 16, 7 on Node 14, 6 on Node 12, 5 on Node 10, 3 on Node 8 and 2 on Node 6.

From 1.12.0 down to 1.8.2, "two steps" refers to the commands below the table.

| SPFx version | SharePoint Online | On-premises |
|---|---|---|
| 1.22.0 and later | plain; on 1.24.0, `webpart-react` needs `--config.node-linker=hoisted` | |
| 1.18.0 to 1.21.1 | hoist: parser, fabric | |
| 1.17.2 to 1.17.4 | time-based; hoist: parser, fabric | |
| 1.16.0 to 1.17.1 | time-based; hoist: parser, fabric, component-base, fluentui | |
| 1.15.2 | time-based; hoist: parser, fabric, component-base | |
| 1.14.0, 1.15.0 | time-based; hoist: fabric, component-base | |
| 1.12.1 to 1.13.1 | time-based; hoist: fabric | `--shamefully-flatten` |
| 1.9.1 to 1.12.0 | two steps | `--shamefully-flatten` |
| 1.8.2 | plain; two steps for `webpart-react` and `extension-fieldcustomizer-react` | `--shamefully-flatten` |
| 1.6.0 to 1.8.1 | `--shamefully-flatten` | `--shamefully-flatten` |
| 1.5.0, 1.5.1 | plain | `--shamefully-flatten` |
| 1.4.1 and earlier | `--shamefully-flatten` | `--shamefully-flatten` |

The short names stand for these options of `pnpm install`:

| Name | Option |
|---|---|
| time-based | `--config.resolution-mode=time-based` |
| parser | `--config.public-hoist-pattern=@typescript-eslint/parser` |
| fabric | `--config.public-hoist-pattern=office-ui-fabric-core` |
| component-base | `--config.public-hoist-pattern=@microsoft/sp-component-base` |
| fluentui | `--config.public-hoist-pattern=@fluentui/react` |

For 1.17.4, for example:

```bash
pnpm install --config.resolution-mode=time-based \
  --config.public-hoist-pattern=@typescript-eslint/parser \
  --config.public-hoist-pattern=office-ui-fabric-core
```

**Two steps.** pnpm 6 and earlier cannot choose versions by date, and pnpm 7 does not run on
Node 12 or earlier. So pnpm 7 writes the lock file, and the older pnpm installs from it:

```bash
# 1. with pnpm 7 on Node 14: writes pnpm-lock.yaml only
pnpm install --lockfile-only --config.resolution-mode=time-based
# 2. with pnpm 6 on Node 12 (SPFx 1.12.0) or pnpm 5 on Node 10 (SPFx 1.8.2 to 1.11.0)
pnpm install --config.public-hoist-pattern=office-ui-fabric-core
```

## yarn

Tested with yarn 1.22.22 (classic). Before 1.21.0, yarn refuses to install because a dependency asks
for a newer Node; npm and pnpm only warn. `--ignore-engines` gets past that.

"Import" refers to the commands below the table.

| SPFx version | SharePoint Online | On-premises |
|---|---|---|
| 1.22.0 and later | plain | |
| 1.21.0, 1.21.1 | plain; import for the React templates | |
| 1.18.0 to 1.20.0 | `--ignore-engines`; import for the React templates | |
| 1.17.0 to 1.17.4 | import, `--before=2026-07-01` | |
| 1.16.0, 1.16.1 | import, `--before=2023-05-01` | |
| 1.15.2 | import | |
| 1.15.0 | import, `--before=2023-05-01` | |
| 1.13.0 to 1.14.0 | import | |
| 1.12.1 | import | `--ignore-engines`; import for `webpart-react-onprem` |
| 1.12.0 | import, `--before=2021-04-15` | `--ignore-engines`; import for `webpart-react-onprem` |
| 1.11.0 | `--ignore-engines`; import, `--before=2020-09-01`, for the React templates and `extension-application-customizer` | `--ignore-engines`; import for `webpart-react-onprem` |
| 1.10.0 | `--ignore-engines`; import, `--before=2020-02-15`, for the same templates as 1.11.0 | `--ignore-engines` |
| 1.9.1 | import, `--before=2019-10-01` | `--ignore-engines` |
| 1.8.2 | `--ignore-engines`; import, `--before=2019-06-15`, for the React templates | `--ignore-engines` |
| 1.7.1 to 1.8.1 | `--ignore-engines` | `--ignore-engines` |
| 1.7.0 | `--ignore-engines`; import for the React templates | the same |
| 1.4.0 to 1.6.0 | `--ignore-engines` | `--ignore-engines`; import for `webpart-react-onprem` |
| 1.3.4 and earlier | `--ignore-engines`; import for the React templates | the same |

The React templates are those with `-react` in their name.

**Import.** yarn cannot choose versions by date, and it often installs a second, newer copy of
`@types/react` that breaks the build. npm does not, so npm writes the lock file and yarn takes it
over:

```bash
npm install --package-lock-only --cache=<empty folder>   # add --before=<date> where the table has one
yarn import --ignore-engines
rm package-lock.json
yarn install --ignore-engines --force
```

- npm 9 and later (Node 18 and 22) also need `--lockfile-version=2`, because yarn cannot read their
  default format.
- On 1.17.0 to 1.17.3, 1.16.0, 1.15.0 and 1.15.2, import was tested on `webpart-minimal` and the
  three React templates only. 1.17.4 and 1.16.1 were tested in full.
- If yarn stops with a network timeout, usually on `@fluentui/react-icons`, add
  `--network-timeout=600000`.
- On 1.21.0 and 1.21.1 the templates build and serve with yarn, but lint reports a parsing error for
  the source files and checks nothing.

## Templates that do not build

No install option helps with these.

| SPFx version | Template | With | Reason |
|---|---|---|---|
| 1.24.0 and later | `copilot-component-react` | yarn | yarn runs out of memory while linking. |
| 1.11.0 to 1.15.2 | `extension-search-query-modifier` | all | `@microsoft/sp-search-extensibility` exports the types it needs only in its beta typings. |
| 1.8.0 | the six on-premises web parts | all | They import `@microsoft/sp-property-pane`, which the generator did not add to `package.json`. Fixed in the 1.8.1 generator. |
| 1.3.0, 1.3.1 | `webpart-react-onprem` | all | The generator chose a `@types/react` that the on-premises TypeScript cannot read. Fixed in 1.3.2. |
| 1.3.0 | `webpart-knockout`, `webpart-knockout-onprem` | all | The generated code imports a file that does not exist. Fixed in 1.3.1. |
| 1.0.0 to 1.0.2 | `webpart-knockout` | all | The template lacks the `knockout` packages. The generator installed them in a separate step that was skipped when the template was made. |
| 1.0.0 to 1.0.2 | `webpart-react` | pnpm | The same, for the React packages. npm and yarn (by import) find a suitable copy. |
