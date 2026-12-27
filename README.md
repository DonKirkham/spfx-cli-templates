# SPFx 1.11.0 templates, fixed

Templates for creating SharePoint Framework 1.11.0 projects with [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli). For other versions, see the [main branch](https://github.com/DonKirkham/spfx-cli-templates).

These are the templates of [version/1.11.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.11.0), changed so that a plain `npm install`, `pnpm install` or `yarn install` works. See [What was changed](#what-was-changed).

## Templates

| Target | Node | Templates |
|---|---|---|
| SharePoint Online | 10 | `extension-application-customizer`, `extension-fieldcustomizer-noframework`, `extension-fieldcustomizer-react`, `extension-listviewcommandset`, `extension-search-query-modifier`, `library`, `webpart-noframework`, `webpart-react` |
| SharePoint 2019 | 8 | `extension-application-customizer-onprem19`, `extension-fieldcustomizer-noframework-onprem19`, `extension-fieldcustomizer-react-onprem19`, `extension-listviewcommandset-onprem19`, `webpart-noframework-onprem19`, `webpart-react-onprem19` |
| SharePoint 2016 | 6 | `webpart-noframework-onprem`, `webpart-react-onprem` |

## Set up once

The CLI and the projects it creates usually need different Node versions. The CLI needs Node 22.14 or later; these projects are tested on Node 10, 8 and 6. These steps use [fnm](https://github.com/Schniz/fnm) to switch; other version managers work too.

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
fnm install 10
fnm install 8
fnm install 6
```

4. Node 6 comes with an npm that cannot unpack some of the packages. Replace it:

```bash
fnm exec --using=6 -- npm install -g npm@6.14.12
```

## Create a project

Run this in a folder that is not inside another project:

```bash
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.11.0-fix --template webpart-react --component-name "Hello World"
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

Install pnpm once, in a version that runs on the project's Node: `npm install -g pnpm@5` on Node 10, `npm install -g pnpm@3` on Node 8, `npm install -g pnpm@2` on Node 6.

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

On Node 6, `npx` does not work. Use `node node_modules/gulp/bin/gulp.js` in place of `npx gulp`.

## What was changed

Compared with [version/1.11.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.11.0). A file that is not named here is the same in both. The changes are kept in [`fixes.js`](https://github.com/DonKirkham/spfx-cli-templates/blob/main/.claude/tools/fixes.js).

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

**`extension-application-customizer`, `extension-fieldcustomizer-react`, `webpart-react`**

The build failed in `@types/prop-types`. `@types/react` accepts any version of it, and from 15.7.11 on it uses syntax that the TypeScript of this SPFx version cannot read. It is held at 15.7.3. It is listed in `dependencies` because npm 6 has no `overrides`, and there it must not be in `devDependencies`.

In `package.json`:
```json
{
  "dependencies": {
    "@types/prop-types": "15.7.3"
  },
  "resolutions": {
    "@types/prop-types": "15.7.3"
  },
  "pnpm": {
    "overrides": {
      "@types/prop-types": "15.7.3"
    }
  }
}
```

**`extension-fieldcustomizer-react`, `webpart-react`**, for pnpm and yarn

The build failed in a second, newer copy of `@types/react`. The other React typings accept any version of it, so the newest was installed beside the listed one. The listed version is now the only one.

In `package.json`:
```json
{
  "resolutions": {
    "@types/react": "16.8.8"
  },
  "pnpm": {
    "overrides": {
      "@types/react": "16.8.8"
    }
  }
}
```

**`extension-fieldcustomizer-react-onprem19`, `webpart-react-onprem19`**, for pnpm and yarn

The build failed in a second, newer copy of `@types/react`. The other React typings accept any version of it, so the newest was installed beside the listed one. The listed version is now the only one.

In `package.json`:
```json
{
  "resolutions": {
    "@types/react": "15.6.6"
  }
}
```

**`webpart-react-onprem`**, for pnpm and yarn

The build failed in a second, newer copy of `@types/react`. The other React typings accept any version of it, so the newest was installed beside the listed one. The listed version is now the only one.

In `package.json`:
```json
{
  "resolutions": {
    "@types/react": "0.14.46"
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

**All templates**, for yarn

yarn refused to install. Newer releases of many dependencies ask for a newer Node, which yarn treats as an error; npm and pnpm only warn. A `.yarnrc` file tells yarn to do the same.

In `.yarnrc`:
```ini
--install.ignore-engines true
```

**`extension-application-customizer-onprem19`, `extension-fieldcustomizer-noframework-onprem19`, `extension-fieldcustomizer-react-onprem19`, `extension-listviewcommandset-onprem19`, `webpart-noframework-onprem`, `webpart-noframework-onprem19`, `webpart-react-onprem`, `webpart-react-onprem19`**, for pnpm

The build could not find packages such as `typescript`. The build tools of this SPFx version expect every package at the top level of `node_modules`, where npm puts them. An `.npmrc` file tells pnpm to do the same. npm ignores the setting.

In `.npmrc`:
```ini
shamefully-flatten=true
```

## How this was tested

Every template was tested with npm, pnpm and yarn in December 2026, on Linux: created, installed, built and served. Newer releases of a dependency can change the result, so commit the lock file you get.

How these templates were made, and where they differ from the generator's output, is in [MAINTAINERS.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/MAINTAINERS.md).
