# SPFx 1.15.0 templates

Templates for creating SharePoint Framework 1.15.0 projects with [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli). For other versions, see the [main branch](https://github.com/DonKirkham/spfx-cli-templates).

These templates are changed from what Microsoft's generator creates so that a plain `npm install` or `pnpm install` works. See [What was changed](#what-was-changed).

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
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.15.0 --template webpart-react --component-name "Hello World"
cd hello-world
```

Put the name of the template you want after `--template`. Leave out `--package-manager`: with it, the CLI installs under its own Node version, not the project's.

Check with `node -v` that fnm has switched to the project's Node version.

## Install the dependencies

Use npm or pnpm. No options are needed.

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

## Build and run

```bash
npm run build
npx gulp trust-dev-cert   # once per machine
npx gulp serve
```

## What was changed

Compared with what Microsoft's generator creates. A file that is not named here is unchanged. The changes of all versions are listed in [docs/fixes.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/docs/fixes.md). The templates without these changes are at the tag [version/1.15.0-original](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.15.0-original): use `--spfx-version 1.15.0-original`.

A changed template also has a higher `version` in its `template.json` than the original has. The CLI records that number in `.spfx-scaffold.jsonl` of a project, which shows that the project came from a changed template.

**`extension-search-query-modifier`**

The build could not find `BaseSearchQueryModifier`, `IQuery` and `SearchQueryScenario`. The typings file that `@microsoft/sp-search-extensibility` names in its `package.json` leaves them out, but the package has a second typings file with them. `tsconfig.json` now points TypeScript at that file. The code that runs is the same.

In `tsconfig.json`:
```diff
-    "moduleResolution": "node",
-
+    "moduleResolution": "node",
+    "baseUrl": ".",
+    "paths": {
+      "@microsoft/sp-search-extensibility": [
+        "node_modules/@microsoft/sp-search-extensibility/dist/index-internal-beta.d.ts"
+      ]
+    },
+
```

**All templates**

Lint crashed. `@rushstack/eslint-config` accepts any newer TypeScript, and the project listed none, so the newest was installed, which the lint plugin cannot use. The project now lists the TypeScript of its compiler package, as the 1.15.2 templates do.

In `package.json`:
```json
{
  "devDependencies": {
    "typescript": "4.5.5"
  }
}
```

**All templates**

Lint crashed. The compiler package runs ESLint 8.7.0, but the project listed no `eslint`, so the newest 8.x was installed beside it, and its rules do not work in 8.7.0. The project now lists `eslint` 8.7.0, as the templates of 1.15.2 and 1.17 do.

In `package.json`:
```json
{
  "devDependencies": {
    "eslint": "8.7.0"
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
  "pnpm": {
    "overrides": {
      "sax": "1.8.1"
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

**`webpart-noframework`, `webpart-react`**, for pnpm

The build could not find `@microsoft/sp-component-base`. The web part imports a type from it, and pnpm only puts listed packages at the top level. It is now listed, as the 1.17.2 generator does.

In `package.json`:
```json
{
  "dependencies": {
    "@microsoft/sp-component-base": "<%= spfxVersion %>"
  }
}
```

## Examples

`examples/` has the project that each template gives, one folder per template, as Microsoft's repo has. They were created with the inputs of Microsoft's own template test, and with `SPFX_CI_MODE=1`, so that the GUIDs are the same on every run. A change to a template shows up there as a change to a project.

## How this was tested

Every template was tested with npm and pnpm in December 2026, on Linux: created, installed, built and served. Newer releases of a dependency can change the result, so commit the lock file you get.

How these templates were made, and where they differ from the generator's output, is in [docs/generator-conversion.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/docs/generator-conversion.md).
