# SPFx 1.21.0 templates

Templates for creating SharePoint Framework 1.21.0 projects with [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli). For other versions, see the [main branch](https://github.com/DonKirkham/spfx-cli-templates).

These templates are changed from what Microsoft's generator creates so that a plain `npm install` or `pnpm install` works. See [What was changed](#what-was-changed).

## Templates

- `ace-data-visualization`
- `ace-generic-card`
- `ace-search-card`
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

The CLI and these projects run on the same Node version. The CLI needs Node 22.14, 24.12 or 26, or a later release of one of those three; these projects are tested on Node 22. These steps use [fnm](https://github.com/Schniz/fnm); other version managers work too.

1. Install fnm and [set up your shell](https://github.com/Schniz/fnm#shell-setup) with `--use-on-cd`, so that fnm selects the Node version a project asks for.

2. Install Node, and the CLI:

```bash
fnm install 22
fnm default 22
fnm use 22
npm install -g @microsoft/spfx-cli
```

## Create a project

Run this in a folder that is not inside another project:

```bash
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.21.0 --template webpart-react --component-name "Hello World"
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
npx gulp trust-dev-cert   # once per machine
npx gulp serve
```

## What was changed

Compared with what Microsoft's generator creates. A file that is not named here is unchanged. The changes of all versions are listed in [docs/fixes.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/docs/fixes.md). The templates without these changes are at the tag [version/1.21.0-original](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.21.0-original): use `--spfx-version 1.21.0-original`.

A changed template also has a higher `version` in its `template.json` than the original has. The CLI records that number in `.spfx-scaffold.jsonl` of a project, which shows that the project came from a changed template.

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

**All templates**, for pnpm

Lint could not check any file. `.eslintrc.js` names `@typescript-eslint/parser`, which the project did not list. pnpm does not put it at the top level, so `gulp serve` reported an error. It is now listed, in the version that `@microsoft/eslint-config-spfx` uses.

In `package.json`:
```json
{
  "devDependencies": {
    "@typescript-eslint/parser": "8.26.1"
  }
}
```

**`ace-data-visualization`, `ace-generic-card`, `ace-search-card`**, for pnpm

`pnpm install` ended with an error. pnpm 11 stops when a dependency has an install script that nobody has allowed or refused. The scripts of the packages below only print a message, so `pnpm-workspace.yaml` tells pnpm not to run them. Other packages are still checked.

In `pnpm-workspace.yaml`:
```yaml
allowBuilds:
  es5-ext: false
  swiper: false
```

**`extension-application-customizer`, `extension-fieldcustomizer-minimal`, `extension-fieldcustomizer-noframework`, `extension-fieldcustomizer-react`, `extension-formcustomizer-noframework`, `extension-formcustomizer-react`, `extension-listviewcommandset`, `extension-search-query-modifier`, `library`, `webpart-minimal`, `webpart-noframework`, `webpart-react`**, for pnpm

`pnpm install` ended with an error. pnpm 11 stops when a dependency has an install script that nobody has allowed or refused. The scripts of the packages below only print a message, so `pnpm-workspace.yaml` tells pnpm not to run them. Other packages are still checked.

In `pnpm-workspace.yaml`:
```yaml
allowBuilds:
  es5-ext: false
```

## Examples

`examples/` has the project that each template gives, one folder per template, as Microsoft's repo has. They were created with the inputs of Microsoft's own template test, and with `SPFX_CI_MODE=1`, so that the GUIDs are the same on every run. A change to a template shows up there as a change to a project.

## How this was tested

Every template was tested with npm and pnpm in December 2026, on Linux: created, installed, built and served. Newer releases of a dependency can change the result, so commit the lock file you get.

How these templates were made, and where they differ from the generator's output, is in [docs/generator-conversion.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/docs/generator-conversion.md).
