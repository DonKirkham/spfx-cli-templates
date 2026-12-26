# SPFx 1.24.2 templates

Templates for creating SharePoint Framework 1.24.2 projects with [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli). For other versions, see the [main branch](https://github.com/DonKirkham/spfx-cli-templates).

**Fixed templates:** [version/1.24.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.2-fix) has these templates with the changes that make a plain `npm install`, `pnpm install` and `yarn install` work. Use it with `--spfx-version 1.24.2-fix`. The templates here are unchanged, and need the install commands below.

## Templates

- `ace-data-visualization`
- `ace-generic-card`
- `ace-generic-image-card`
- `ace-generic-primarytext-card`
- `ace-search-card`
- `copilot-component-minimal`
- `copilot-component-noframework`
- `copilot-component-react`
- `extension-application-customizer`
- `extension-fieldcustomizer-minimal`
- `extension-fieldcustomizer-noframework`
- `extension-fieldcustomizer-react`
- `extension-formcustomizer-noframework`
- `extension-formcustomizer-react`
- `extension-listviewcommandset`
- `extension-search-query-modifier`
- `library`
- `webpart-minimal`
- `webpart-noframework`
- `webpart-react`

## Set up once

The CLI and the projects it creates usually need different Node versions. The CLI needs Node 22.14 or later; these projects are tested on Node 26. These steps use [fnm](https://github.com/Schniz/fnm) to switch; other version managers work too.

1. Install fnm and [set up your shell](https://github.com/Schniz/fnm#shell-setup) with `--use-on-cd`, so that fnm selects the Node version a project asks for.

2. Install Node for the CLI, and the CLI itself:

```bash
fnm install 24
fnm default 24
fnm use 24
npm install -g @microsoft/spfx-cli
```

3. Install Node for the projects:

```bash
fnm install 26
```

## Create a project

Run this in a folder that is not inside another project:

```bash
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.24.2 --template webpart-react --component-name "Hello World"
cd hello-world
```

Put the name of the template you want after `--template`. Leave out `--package-manager`: with it, the CLI installs under its own Node version, not the project's.

Check with `node -v` that fnm has switched to the project's Node version.

## Edit the project first

Nothing needs to be changed in the created project.

## Install the dependencies

Use one of the three. See also [Known problems](#known-problems).

### npm

Nothing extra is needed:

```bash
npm install
```

### pnpm

Install pnpm once, in a version that runs on the project's Node: `npm install -g pnpm@10`.

Nothing extra is needed:

```bash
pnpm install
```

### yarn

Install yarn once under the project's Node: `npm install -g yarn`. These commands are for yarn 1 (classic). If one stops with a network timeout, add `--network-timeout=600000` to it.

Nothing extra is needed:

```bash
yarn install
```

## Build and run

```bash
npm run build
npx heft trust-dev-cert   # once per machine
npm start
```

## Known problems

- `copilot-component-react` cannot be installed with yarn, which runs out of memory. Use npm or pnpm for it.

## How this was tested

Every template was tested with npm, pnpm and yarn in December 2026, on Linux: created, installed, built and served. Newer releases of a dependency can change the result, so commit the lock file you get.

The templates are unchanged copies of the ones Microsoft publishes in [SharePoint/spfx](https://github.com/SharePoint/spfx).
