# SPFx 1.24.0 templates

Templates for creating SharePoint Framework 1.24.0 projects with [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli). For other versions, see the [main branch](https://github.com/DonKirkham/spfx-cli-templates).

These templates are changed from what Microsoft's generator creates so that a plain `npm install` or `pnpm install` works. See [What was changed](#what-was-changed).

## Templates

- `ace-data-visualization`
- `ace-generic-card`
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

The CLI and these projects run on the same Node version. The CLI needs Node 22.14, 24.12 or 26, or a later release of one of those three; these projects are tested on Node 26. These steps use [fnm](https://github.com/Schniz/fnm); other version managers work too.

1. Install fnm and [set up your shell](https://github.com/Schniz/fnm#shell-setup) with `--use-on-cd`, so that fnm selects the Node version a project asks for.

2. Install Node, and the CLI:

```bash
fnm install 26
fnm default 26
fnm use 26
npm install -g @microsoft/spfx-cli
```

## Create a project

Run this in a folder that is not inside another project:

```bash
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.24.0 --template webpart-react --component-name "Hello World"
cd hello-world
```

Put the name of the template you want after `--template`.

## Install the dependencies

Use npm or pnpm. No options are needed.

### npm

Nothing extra is needed:

```bash
npm install
```

### pnpm

Install pnpm once, in a version that runs on the project's Node: `npm install -g pnpm@11`.

Nothing extra is needed:

```bash
pnpm install
```

## Build and run

```bash
npm run build
npx heft trust-dev-cert   # once per machine
npm start
```

## What was changed

Compared with what Microsoft's generator creates. A file that is not named here is unchanged. The changes of all versions are listed in [docs/fixes.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/docs/fixes.md). The templates without these changes are at the tag [version/1.24.0-original](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.0-original): use `--spfx-version 1.24.0-original`.

A changed template also has a higher `version` in its `template.json` than the original has. The CLI records that number in `.spfx-scaffold.jsonl` of a project, which shows that the project came from a changed template.

**`webpart-react`**, for pnpm

The build failed because pnpm installed two copies of `@microsoft/sp-core-library`: one for the React 18 of the project and one for the React 17 that `@microsoft/sp-webpart-base` lists. TypeScript treats their types as different. Every package now gets the React version of the project.

In `pnpm-workspace.yaml`:
```yaml
overrides:
  react: 18.3.1
  react-dom: 18.3.1
```

**`ace-data-visualization`, `ace-generic-card`, `ace-search-card`**, for pnpm

`pnpm install` ended with an error. pnpm 11 stops when a dependency has an install script that nobody has allowed or refused. The scripts of the packages below only print a message, so `pnpm-workspace.yaml` tells pnpm not to run them. Other packages are still checked.

In `pnpm-workspace.yaml`:
```yaml
allowBuilds:
  swiper: false
```

Not changed: `copilot-component-minimal`, `copilot-component-noframework`, `copilot-component-react`, `extension-application-customizer`, `extension-fieldcustomizer-minimal`, `extension-fieldcustomizer-noframework`, `extension-fieldcustomizer-react`, `extension-formcustomizer-noframework`, `extension-formcustomizer-react`, `extension-listviewcommandset`, `extension-search-query-modifier`, `library`, `webpart-minimal`, `webpart-noframework`.

## Examples

`examples/` has the project that each template gives, one folder per template, as Microsoft's repo has. They were created with the inputs of Microsoft's own template test, and with `SPFX_CI_MODE=1`, so that the GUIDs are the same on every run. A change to a template shows up there as a change to a project.

## How this was tested

Every template was tested with npm and pnpm in December 2026, on Linux: created, installed, built and served. Newer releases of a dependency can change the result, so commit the lock file you get.

How these templates were made, and where they differ from the generator's output, is in [docs/generator-conversion.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/docs/generator-conversion.md).
