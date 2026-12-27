# SPFx 1.17.3 templates, fixed

Templates for creating SharePoint Framework 1.17.3 projects with [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli). For other versions, see the [main branch](https://github.com/DonKirkham/spfx-cli-templates).

These are the templates of [version/1.17.3](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.3), changed so that a plain `npm install`, `pnpm install` or `yarn install` works. See [What was changed](#what-was-changed).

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

The CLI and the projects it creates need different Node versions here. The CLI needs Node 22.14, 24.12 or 26, or a later release of one of those three; these projects are tested on Node 16. These steps use [fnm](https://github.com/Schniz/fnm) to switch; other version managers work too.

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
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.17.3-fix --template webpart-react --component-name "Hello World"
cd hello-world
```

Put the name of the template you want after `--template`. Leave out `--package-manager`: with it, the CLI installs under its own Node version, not the project's.

Check with `node -v` that fnm has switched to the project's Node version.

## Install the dependencies

Use one of the three. No options are needed.

### npm

Nothing extra is needed:

```bash
npm install
```

### pnpm

Install pnpm once, in a version that runs on the project's Node: `npm install -g pnpm@8`.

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
npx gulp trust-dev-cert   # once per machine
npx gulp serve
```

## What was changed

Compared with [version/1.17.3](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.3). A file that is not named here is the same in both. The changes are kept in [`fixes.js`](https://github.com/DonKirkham/spfx-cli-templates/blob/main/.claude/tools/fixes.js).

**All templates**, for npm

Lint crashed. A nested `@rushstack/eslint-config` asks for a newer TypeScript than the project has, so npm 7 and later installed the newest TypeScript for it, which the lint plugin cannot use. An `overrides` entry gives it the TypeScript of the project, as pnpm and yarn do.

In `package.json`:
```json
{
  "overrides": {
    "@rushstack/eslint-config": {
      "typescript": "4.5.5"
    }
  }
}
```

**All templates**

`gulp` crashed before any task ran. `xml2js` accepts any `sax`, and `sax` 2 needs Node 22. Every package is given `sax` 1.8.1, which the other packages that use `sax` already had.

In `package.json`:
```json
{
  "overrides": {
    "sax": "1.8.1"
  },
  "resolutions": {
    "sax": "1.8.1"
  },
  "pnpm": {
    "overrides": {
      "sax": "1.8.1"
    }
  }
}
```

**`extension-fieldcustomizer-react`, `extension-formcustomizer-react`, `webpart-react`**, for pnpm and yarn

The build failed in a second, newer copy of `@types/react`. The other React typings accept any version of it, so the newest was installed beside the listed one. The listed version is now the only one.

In `package.json`:
```json
{
  "resolutions": {
    "@types/react": "17.0.45"
  },
  "pnpm": {
    "overrides": {
      "@types/react": "17.0.45"
    }
  }
}
```

**`webpart-noframework`**, for pnpm

The sass step could not find `office-ui-fabric-core`. The style sheet imports it through `@microsoft/sp-office-ui-fabric-core`, and pnpm only puts listed packages at the top level. It is now listed, in the version that package uses.

In `package.json`:
```json
{
  "dependencies": {
    "office-ui-fabric-core": "11.0.1"
  }
}
```

**All templates**, for yarn

yarn refused to install. Newer releases of many dependencies ask for a newer Node, which yarn treats as an error; npm and pnpm only warn. A `.yarnrc` file tells yarn to do the same.

In `.yarnrc`:
```ini
--install.ignore-engines true
```

## How this was tested

Every template was tested with npm, pnpm and yarn in December 2026, on Linux: created, installed, built and served. Newer releases of a dependency can change the result, so commit the lock file you get.

How these templates were made, and where they differ from the generator's output, is in [MAINTAINERS.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/MAINTAINERS.md).
