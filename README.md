# SPFx 1.12.0 templates

Templates for creating SharePoint Framework 1.12.0 projects with [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli). For other versions, see the [main branch](https://github.com/DonKirkham/spfx-cli-templates).

These templates are changed from what Microsoft's generator creates so that a plain `npm install` or `pnpm install` works. See [What was changed](#what-was-changed).

## Templates

| Target | Node | Templates |
|---|---|---|
| SharePoint Online | 12 | `extension-application-customizer`, `extension-fieldcustomizer-noframework`, `extension-fieldcustomizer-react`, `extension-listviewcommandset`, `extension-search-query-modifier`, `library`, `webpart-noframework`, `webpart-react` |
| SharePoint 2019 | 8 | `extension-application-customizer-onprem19`, `extension-fieldcustomizer-noframework-onprem19`, `extension-fieldcustomizer-react-onprem19`, `webpart-noframework-onprem19`, `webpart-react-onprem19` |
| SharePoint 2016 | 6 | `webpart-noframework-onprem`, `webpart-react-onprem` |

## Set up once

The CLI and the projects it creates need different Node versions here. The CLI needs Node 22.14, 24.12 or 26, or a later release of one of those three; these projects are tested on Node 12, 8 and 6. These steps use [fnm](https://github.com/Schniz/fnm) to switch; other version managers work too.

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
fnm install 12
fnm install 8
fnm install 6
```

4. Node 6 comes with an npm that cannot unpack some of the packages. Replace it:

```bash
fnm exec --using=6 -- npm install -g npm@6.14.18
```

## Create a project

Run this in a folder that is not inside another project:

```bash
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.12.0 --template webpart-react --component-name "Hello World"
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

Install pnpm once, in a version that runs on the project's Node: `npm install -g pnpm@6` on Node 12, `npm install -g pnpm@3` on Node 8, `npm install -g pnpm@2` on Node 6.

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

On Node 6, `npx` does not work. Use `node node_modules/gulp/bin/gulp.js` in place of `npx gulp`.

## What was changed

Compared with what Microsoft's generator creates. A file that is not named here is unchanged. The changes of all versions are listed in [docs/fixes.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/docs/fixes.md). The templates without these changes are at the tag [version/1.12.0-original](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.12.0-original): use `--spfx-version 1.12.0-original`.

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
+        "node_modules/@microsoft/sp-search-extensibility/lib/index.d.ts"
+      ]
+    },
+
```

**`extension-application-customizer`, `extension-fieldcustomizer-noframework`, `extension-fieldcustomizer-react`, `extension-listviewcommandset`, `extension-search-query-modifier`, `library`, `webpart-noframework`, `webpart-react`**

`gulp` crashed before any task ran. The build tools accept any 1.x of three Azure packages, and their newer releases do not run on Node 12. They are held at the versions from the time of this SPFx version. They are listed in `dependencies` because npm 6 has no `overrides`.

In `package.json`:
```json
{
  "dependencies": {
    "@azure/core-auth": "1.3.0",
    "@azure/core-paging": "1.1.3",
    "@azure/logger": "1.0.2"
  },
  "pnpm": {
    "overrides": {
      "@azure/core-auth": "1.3.0",
      "@azure/core-paging": "1.1.3",
      "@azure/logger": "1.0.2"
    }
  }
}
```

**`extension-application-customizer`, `extension-fieldcustomizer-noframework`, `extension-fieldcustomizer-react`, `extension-listviewcommandset`, `extension-search-query-modifier`, `library`, `webpart-noframework`, `webpart-react`**, for pnpm

`gulp` crashed before any task ran. `xml2js` accepts any `sax`, and Node 12 cannot read the code of `sax` 2. Every package is given `sax` 1.8.1, the version that npm chooses.

In `package.json`:
```json
{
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
    "office-ui-fabric-core": "9.6.1-fluent2"
  }
}
```

**`extension-application-customizer-onprem19`, `extension-fieldcustomizer-noframework-onprem19`, `extension-fieldcustomizer-react-onprem19`, `webpart-noframework-onprem`, `webpart-noframework-onprem19`, `webpart-react-onprem`, `webpart-react-onprem19`**, for pnpm

The build could not find packages such as `typescript`. The build tools of this SPFx version expect every package at the top level of `node_modules`, where npm puts them. An `.npmrc` file tells pnpm to do the same. npm ignores the setting.

In `.npmrc`:
```ini
shamefully-flatten=true
```

**`extension-application-customizer-onprem19`, `extension-fieldcustomizer-noframework-onprem19`, `extension-fieldcustomizer-react-onprem19`, `webpart-noframework-onprem`, `webpart-noframework-onprem19`, `webpart-react-onprem`, `webpart-react-onprem19`**

The build stopped with `Module parse failed: Unexpected token` in `async-generator-function`. The build tools of these templates put the `url` package into the bundle, and `url` 0.11.1 and later depend on packages whose code their webpack 3 cannot read. `url` is now listed at 0.11.0, the last version without them, so npm and pnpm install that one.

In `package.json`:
```json
{
  "devDependencies": {
    "url": "0.11.0"
  }
}
```

## Examples

`examples/` has the project that each template gives, one folder per template, as Microsoft's repo has. They were created with the inputs of Microsoft's own template test, and with `SPFX_CI_MODE=1`, so that the GUIDs are the same on every run. A change to a template shows up there as a change to a project.

## How this was tested

Every template was tested with npm and pnpm in December 2026, on Linux: created, installed, built and served. Newer releases of a dependency can change the result, so commit the lock file you get.

How these templates were made, and where they differ from the generator's output, is in [docs/generator-conversion.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/docs/generator-conversion.md).
