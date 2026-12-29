# SPFx 1.24.1 templates, from the Yeoman generator

Templates for [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli), made from the output of Microsoft's Yeoman generator, `@microsoft/generator-sharepoint@1.24.1`. A project created from one of them has the files that the generator creates for the same answers.

- **A plain `npm install` or `pnpm install` works**, and so do the build and the local server. Four templates were changed for that: see [What was changed](#what-was-changed).
- **The original templates**, without those changes, are at the tag [version2/1.24.1-original](https://github.com/DonKirkham/spfx-cli-templates/tree/version2/1.24.1-original).
- **`--spfx-version` does not reach this branch**, because the CLI only looks under `version/`. Use a clone with `--local-source`:

```bash
git clone --branch version2/1.24.1 https://github.com/DonKirkham/spfx-cli-templates
spfx create --local-source spfx-cli-templates/templates --template webpart-react --library-name my-solution --component-name "Hello World"
```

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

## Install the dependencies

The templates need Node 22, 24 or 26. Use npm or pnpm. No options are needed.

```bash
npm install
```

or, with pnpm 11 (`npm install -g pnpm@11`):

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

Compared with what Microsoft's generator creates. A file that is not named here is unchanged.

**`webpart-react`**, for pnpm

The build failed because pnpm installed two copies of `@microsoft/sp-core-library`: one for the React 18 of the project and one for the React 17 that `@microsoft/sp-webpart-base` lists. TypeScript treats their types as different. Every package now gets the React version of the project.

In `pnpm-workspace.yaml`:
```yaml
overrides:
  react: 18.3.1
  react-dom: 18.3.1
```

**`ace-data-visualization`, `ace-generic-card`, `ace-search-card`**, for pnpm

`pnpm install` ended with an error. pnpm 11 stops when a dependency has an install script that nobody has allowed or refused. The script of `swiper` only prints a message, so `pnpm-workspace.yaml` tells pnpm not to run it. Other packages are still checked.

In `pnpm-workspace.yaml`:
```yaml
allowBuilds:
  swiper: false
```

Not changed: the other 14 templates.

## How this was tested

Every template was tested with npm and pnpm in December 2026, on Linux, under Node 26: created, installed, built and served. Newer releases of a dependency can change the result, so commit the lock file you get.

## Examples

`examples/` has the project that each template gives, one folder per template, as Microsoft's repo has. They were created with the inputs of Microsoft's own template test, and with `SPFX_CI_MODE=1`, so that the GUIDs are the same on every run. A change to a template shows up there as a change to a project.

## Where they come from

Each template was made from two runs of the generator with unrelated answers, and then checked: `spfx create` with the same answers gives the generator's files, byte for byte, but for the GUIDs and `.yo-rc.json`. [docs/HowWeBuiltThis.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/docs/HowWeBuiltThis.md) describes the method.
