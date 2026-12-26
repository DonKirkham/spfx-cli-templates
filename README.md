# SPFx 1.15.0 templates

Templates for creating SharePoint Framework 1.15.0 projects with [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli). For other versions, see the [main branch](https://github.com/DonKirkham/spfx-cli-templates).

## Templates

- `ace-generic-card`
- `ace-generic-image-card`
- `ace-generic-primarytext-card`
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

The CLI and the projects it creates usually need different Node versions. The CLI needs Node 22.14 or later; these projects are tested on Node 16. These steps use [fnm](https://github.com/Schniz/fnm) to switch; other version managers work too.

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
fnm install 16
```

## Create a project

Run this in a folder that is not inside another project:

```bash
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.15.0 --template webpart-react --component-name "Hello World"
cd hello-world
```

Put the name of the template you want after `--template`. Leave out `--package-manager`: with it, the CLI installs under its own Node version, not the project's.

Check with `node -v` that fnm has switched to the project's Node version.

## Edit the project first

Nothing needs to be changed in the created project.

## Install the dependencies

Use one of the three. See also [Known problems](#known-problems).

### npm

Add a date, so that npm ignores packages published later. Newer ones break the build.

```bash
npm install --before=2023-05-01
```

### pnpm

Install pnpm once, in a version that runs on the project's Node: `npm install -g pnpm@8`.

Choose package versions by date, and make packages that the project uses without listing them available at the top level:

```bash
pnpm install "--config.resolution-mode=time-based" "--config.public-hoist-pattern=office-ui-fabric-core" "--config.public-hoist-pattern=@microsoft/sp-component-base"
```

### yarn

Install yarn once under the project's Node: `npm install -g yarn`. These commands are for yarn 1 (classic). If one stops with a network timeout, add `--network-timeout=600000` to it.

yarn picks package versions that break the build. npm does not, so let npm write the lock file and yarn take it over:

```bash
npm install --package-lock-only --before=2023-05-01 --cache=../npm-cache-empty
yarn import --ignore-engines
rm package-lock.json
yarn install --ignore-engines --force
```

The cache folder must be empty or not exist yet. On this version this was tested with `webpart-minimal`, `extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react` only.

## Build and run

```bash
npm run build
npx gulp trust-dev-cert   # once per machine
npx gulp serve
```

## Known problems

- `extension-search-query-modifier` does not build with npm, pnpm or yarn. Its package `@microsoft/sp-search-extensibility` exports the types it needs only in its beta typings.

## How this was tested

Every template was tested with npm, pnpm and yarn in December 2026, on Linux: created, installed, built and served. Newer releases of a dependency can change the result, so commit the lock file you get.

How these templates were made, and where they differ from the generator's output, is in [MAINTAINERS.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/MAINTAINERS.md).
