# SPFx 1.8.0 templates

Templates for creating SharePoint Framework 1.8.0 projects with [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli). For other versions, see the [main branch](https://github.com/DonKirkham/spfx-cli-templates).

**Fixed templates:** [version/1.8.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.0-fix) has these templates with the changes that make a plain `npm install` and `pnpm install` work. Use it with `--spfx-version 1.8.0-fix`. The templates here are unchanged, and need the install commands below.

## Templates

| Target | Node | Templates |
|---|---|---|
| SharePoint Online | 8 | `extension-application-customizer`, `extension-fieldcustomizer-noframework`, `extension-fieldcustomizer-react`, `extension-listviewcommandset`, `webpart-knockout`, `webpart-noframework`, `webpart-react` |
| SharePoint 2019 | 8 | `extension-application-customizer-onprem19`, `extension-fieldcustomizer-noframework-onprem19`, `extension-fieldcustomizer-react-onprem19`, `extension-listviewcommandset-onprem19`, `webpart-knockout-onprem19`, `webpart-noframework-onprem19`, `webpart-react-onprem19` |
| SharePoint 2016 | 6 | `webpart-knockout-onprem`, `webpart-noframework-onprem`, `webpart-react-onprem` |

## Set up once

The CLI and the projects it creates need different Node versions here. The CLI needs Node 22.14, 24.12 or 26, or a later release of one of those three; these projects are tested on Node 8 and 6. These steps use [fnm](https://github.com/Schniz/fnm) to switch; other version managers work too.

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
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.8.0 --template webpart-react --component-name "Hello World"
cd hello-world
```

Put the name of the template you want after `--template`. Leave out `--package-manager`: with it, the CLI installs under its own Node version, not the project's.

Check with `node -v` that fnm has switched to the project's Node version.

## Edit the project first

These templates do not build as created. Make the change below before you install. The names are those of a component called Hello World.

**`webpart-knockout-onprem`, `webpart-knockout-onprem19`, `webpart-noframework-onprem`, `webpart-noframework-onprem19`, `webpart-react-onprem`, `webpart-react-onprem19`**

The code imports a package that the project does not list, and the manifest has a property that on-premises SharePoint does not accept. In `src/webparts/helloWorld/HelloWorldWebPart.ts`:

```diff
-import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
 import {
+  BaseClientSideWebPart,
   IPropertyPaneConfiguration,
   PropertyPaneTextField
-} from '@microsoft/sp-property-pane';
+} from '@microsoft/sp-webpart-base';
```

In `src/webparts/helloWorld/HelloWorldWebPart.manifest.json`, remove this line:

```diff
-  "supportedHosts": ["SharePointWebPart"],
```

The other templates need no change.

## Install the dependencies

Use npm or pnpm.

### npm

Nothing extra is needed:

```bash
npm install
```

### pnpm

Install pnpm once, in a version that runs on the project's Node: `npm install -g pnpm@3` on Node 8, `npm install -g pnpm@2` on Node 6.

Put all packages at the top level, as npm does:

```bash
pnpm install --shamefully-flatten
```

## Build and run

```bash
npm run build
npx gulp trust-dev-cert   # once per machine
npx gulp serve
```

On Node 6, `npx` does not work. Use `node node_modules/gulp/bin/gulp.js` in place of `npx gulp`.

## How this was tested

Every template was tested with npm and pnpm in December 2026, on Linux: created, installed, built and served. The templates that need an edit were tested with the edit made. Newer releases of a dependency can change the result, so commit the lock file you get.

How these templates were made, and where they differ from the generator's output, is in [MAINTAINERS.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/MAINTAINERS.md).
