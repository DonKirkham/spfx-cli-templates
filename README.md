# SPFx 1.21.0 original templates

**These are the templates without the fixes**, as Microsoft's generator created them. Some need an install option or an edit, which are given below. For templates where a plain `npm install` or `pnpm install` works, use [version/1.21.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.21.0): `--spfx-version 1.21.0`.

Templates for creating SharePoint Framework 1.21.0 projects with [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli). For other versions, see the [main branch](https://github.com/DonKirkham/spfx-cli-templates).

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
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.21.0-original --template webpart-react --component-name "Hello World"
cd hello-world
```

Put the name of the template you want after `--template`.

## Edit the project first

Nothing needs to be changed in the created project.

## Install the dependencies

Use npm or pnpm.

### npm

Nothing extra is needed:

```bash
npm install
```

### pnpm

Install pnpm once, in a version that runs on the project's Node: `npm install -g pnpm@11`.

Make packages that the project uses without listing them available at the top level, and let the install go on without install scripts that were not approved; the ones here only print a message. Afterwards use `npm run`, as below, not `pnpm run`, which installs again without these options.

```bash
pnpm install "--config.public-hoist-pattern=@typescript-eslint/parser" "--config.public-hoist-pattern=office-ui-fabric-core" "--config.strict-dep-builds=false"
```

## Build and run

```bash
npm run build
npx gulp trust-dev-cert   # once per machine
npx gulp serve
```

## How this was tested

Every template was tested with npm and pnpm in December 2026, on Linux: created, installed, built and served. Newer releases of a dependency can change the result, so commit the lock file you get.

How these templates were made, and where they differ from the generator's output, is in [MAINTAINERS.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/MAINTAINERS.md).
