# Fixes: what was changed in the original templates

**This is a record, as of 29 December 2026.** It lists every change that the version branches had made to their original templates on that day, for SPFx 1.0.0 to 1.25.0-beta.0. A change made later is a pull request against the version's branch, and is listed in the README of that branch, under "What was changed". This file is not updated for it.

The **original templates** of a version are what Microsoft's generator created for it (before 1.24.1) or what Microsoft published (1.24.1 and later). A version branch holds them with the fixes below applied: the smallest changes that make a plain `npm install` or `pnpm install`, the build and the local server work.

- **The originals are still there:** the tag `version/X.Y.Z-original` is on them, for `--spfx-version X.Y.Z-original`.
- **A file that is not named here is unchanged.**
- **The README of each version branch has the same list for that version**, under "What was changed".
- **The names below** are those the fixes had in `fixes.js`, the file that applied them until that day. [HowWeBuiltThis.md](HowWeBuiltThis.md#how-the-fixes-were-applied) describes it, and [MAINTAINERS.md](../MAINTAINERS.md#fixes) explains how a fix is made now.

## By version

| SPFx | Fixes |
|---|---|
| 1.25.0-beta.0 | [`refuse-install-scripts`](#refuse-install-scripts) |
| 1.24.2 | none |
| 1.24.1 | [`refuse-install-scripts`](#refuse-install-scripts) |
| 1.24.0 | [`one-react`](#one-react), [`refuse-install-scripts`](#refuse-install-scripts) |
| 1.22.0 to 1.23.2 | [`refuse-install-scripts`](#refuse-install-scripts) |
| 1.21.0 to 1.21.1 | [`declare-fabric-core`](#declare-fabric-core), [`declare-lint-parser`](#declare-lint-parser), [`refuse-install-scripts`](#refuse-install-scripts) |
| 1.18.0 to 1.20.0 | [`declare-fabric-core`](#declare-fabric-core), [`declare-lint-parser`](#declare-lint-parser) |
| 1.17.2 to 1.17.4 | [`lint-typescript`](#lint-typescript), [`sax-1`](#sax-1), [`declare-fabric-core`](#declare-fabric-core) |
| 1.17.0 to 1.17.1 | [`lint-typescript`](#lint-typescript), [`sax-1`](#sax-1), [`declare-fabric-core`](#declare-fabric-core), [`declare-component-base`](#declare-component-base), [`declare-fluentui-react`](#declare-fluentui-react) |
| 1.16.0 to 1.16.1 | [`lint-typescript`](#lint-typescript), [`lint-eslint`](#lint-eslint), [`sax-1`](#sax-1), [`declare-fabric-core`](#declare-fabric-core), [`declare-component-base`](#declare-component-base), [`declare-fluentui-react`](#declare-fluentui-react) |
| 1.15.2 | [`search-typings`](#search-typings), [`sax-1`](#sax-1), [`declare-fabric-core`](#declare-fabric-core), [`declare-component-base`](#declare-component-base) |
| 1.15.0 | [`search-typings`](#search-typings), [`lint-typescript-listed`](#lint-typescript-listed), [`lint-eslint`](#lint-eslint), [`sax-1`](#sax-1), [`declare-fabric-core`](#declare-fabric-core), [`declare-component-base`](#declare-component-base) |
| 1.14.0 | [`search-typings`](#search-typings), [`sax-1-node-14`](#sax-1-node-14), [`declare-fabric-core`](#declare-fabric-core), [`declare-component-base`](#declare-component-base) |
| 1.13.0 to 1.13.1 | [`search-typings`](#search-typings), [`sax-1-node-14`](#sax-1-node-14), [`declare-fabric-core`](#declare-fabric-core) |
| 1.12.1 | [`search-typings`](#search-typings), [`sax-1-node-14`](#sax-1-node-14), [`declare-fabric-core`](#declare-fabric-core), [`pnpm-flat`](#pnpm-flat) |
| 1.12.0 | [`search-typings`](#search-typings), [`azure-for-node-12`](#azure-for-node-12), [`sax-1-node-12`](#sax-1-node-12), [`declare-fabric-core`](#declare-fabric-core), [`pnpm-flat`](#pnpm-flat) |
| 1.11.0 | [`search-typings`](#search-typings), [`prop-types-for-old-typescript`](#prop-types-for-old-typescript), [`declare-fabric-core`](#declare-fabric-core), [`pnpm-flat`](#pnpm-flat) |
| 1.9.1 to 1.10.0 | [`prop-types-for-old-typescript`](#prop-types-for-old-typescript), [`declare-fabric-core`](#declare-fabric-core), [`pnpm-flat`](#pnpm-flat) |
| 1.8.2 | [`prop-types-for-old-typescript`](#prop-types-for-old-typescript), [`pnpm-flat`](#pnpm-flat) |
| 1.8.1 | [`pnpm-flat`](#pnpm-flat) |
| 1.8.0 | [`onprem-web-part-base`](#onprem-web-part-base), [`pnpm-flat`](#pnpm-flat) |
| 1.5.0 to 1.7.1 | [`pnpm-flat`](#pnpm-flat) |
| 1.4.1 | [`onprem-node-6`](#onprem-node-6), [`pnpm-flat`](#pnpm-flat) |
| 1.3.2 to 1.4.0 | [`pnpm-flat`](#pnpm-flat) |
| 1.3.1 | [`sp2016-react-types`](#sp2016-react-types), [`pnpm-flat`](#pnpm-flat) |
| 1.3.0 | [`sp2016-react-types`](#sp2016-react-types), [`knockout-props-import`](#knockout-props-import), [`pnpm-flat`](#pnpm-flat) |
| 1.1.0 to 1.2.0 | [`pnpm-flat`](#pnpm-flat) |
| 1.0.0 to 1.0.2 | [`framework-packages`](#framework-packages), [`pnpm-flat`](#pnpm-flat) |

## The fixes

### sp2016-react-types

The TypeScript version for SharePoint 2016 cannot read the `@types/react` that the generator listed. The version that the 1.3.2 generator lists is used.

- **1.3.0 to 1.3.1:** `webpart-react-onprem`

In `package.json`:
```json
{
  "dependencies": {
    "@types/react": "0.14.46"
  }
}
```

### knockout-props-import

The view model imported a file that the generator does not create. It now imports from the web part, as in 1.3.1.

- **1.3.0:** `webpart-knockout`, `webpart-knockout-onprem`

In `src/webparts/{componentName.camel}/{componentName.pascal}ViewModel.ts`:
```diff
-import { I<%= componentName.pascal %>WebPartProps } from './I<%= componentName.pascal %>WebPartProps';
+import { I<%= componentName.pascal %>WebPartProps } from './<%= componentName.pascal %>WebPart';
```

### onprem-web-part-base

The code imported from `@microsoft/sp-property-pane`, which does not exist for on-premises SharePoint, and the manifest had a property that its schema does not allow. The imports now come from `@microsoft/sp-webpart-base` and the property is gone, as in 1.8.1.

- **1.8.0:** `webpart-knockout-onprem`, `webpart-knockout-onprem19`, `webpart-noframework-onprem`, `webpart-noframework-onprem19`, `webpart-react-onprem`, `webpart-react-onprem19`

In `src/webparts/{componentName.camel}/{componentName.pascal}WebPart.ts`:
```diff
-import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
-import {
-  IPropertyPaneConfiguration,
-  PropertyPaneTextField
-} from '@microsoft/sp-property-pane';
+import {
+  BaseClientSideWebPart,
+  IPropertyPaneConfiguration,
+  PropertyPaneTextField
+} from '@microsoft/sp-webpart-base';
```

In `src/webparts/{componentName.camel}/{componentName.pascal}WebPart.manifest.json`:
```diff
-  "requiresCustomScript": false,
-  "supportedHosts": ["SharePointWebPart"],
+  "requiresCustomScript": false,
```

### onprem-node-6

The project allowed Node 8, where the local server for SharePoint 2016 starts but does not answer. It now allows Node 6 only, as on later versions.

- **1.4.1:** `webpart-knockout-onprem`, `webpart-noframework-onprem`, `webpart-react-onprem`

In `package.json`:
```json
{
  "engines": {
    "node": ">=6.9.1 <7.0.0"
  }
}
```

### framework-packages

The project did not list the packages of its framework. The generator adds them with a separate install, which was skipped when the templates were made. They are now listed, in the versions that the generator installs.

- **1.0.0 to 1.0.2:** `webpart-knockout`

In `package.json`:
```json
{
  "dependencies": {
    "knockout": "3.4.0",
    "@types/knockout": "3.4.39"
  }
}
```

- **1.0.0 to 1.0.2:** `webpart-react`

In `package.json`:
```json
{
  "dependencies": {
    "react": "15.4.2",
    "react-dom": "15.4.2",
    "@types/react": "0.14.46",
    "@types/react-dom": "0.14.18",
    "@types/react-addons-shallow-compare": "0.14.17",
    "@types/react-addons-update": "0.14.14",
    "@types/react-addons-test-utils": "0.14.15"
  }
}
```

### search-typings

The build could not find `BaseSearchQueryModifier`, `IQuery` and `SearchQueryScenario`. The typings file that `@microsoft/sp-search-extensibility` names in its `package.json` leaves them out, but the package has a second typings file with them. `tsconfig.json` now points TypeScript at that file. The code that runs is the same.

- **1.11.0 to 1.12.1:** `extension-search-query-modifier`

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

- **1.13.0 to 1.15.2:** `extension-search-query-modifier`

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

### one-react

**For pnpm.** The build failed because pnpm installed two copies of `@microsoft/sp-core-library`: one for the React 18 of the project and one for the React 17 that `@microsoft/sp-webpart-base` lists. TypeScript treats their types as different. Every package now gets the React version of the project.

- **1.24.0:** `webpart-react`

In `pnpm-workspace.yaml`:
```yaml
overrides:
  react: 18.3.1
  react-dom: 18.3.1
```

### lint-typescript

**For npm.** Lint crashed. A nested `@rushstack/eslint-config` asks for a newer TypeScript than the project has, so npm 7 and later installed the newest TypeScript for it, which the lint plugin cannot use. An `overrides` entry gives it the TypeScript of the project, as pnpm does.

- **1.16.0 to 1.17.3:** all templates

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

- **1.17.4:** all templates

In `package.json`:
```json
{
  "overrides": {
    "@rushstack/eslint-config": {
      "typescript": "$typescript"
    }
  }
}
```

### lint-typescript-listed

Lint crashed. `@rushstack/eslint-config` accepts any newer TypeScript, and the project listed none, so the newest was installed, which the lint plugin cannot use. The project now lists the TypeScript of its compiler package, as the 1.15.2 templates do.

- **1.15.0:** all templates

In `package.json`:
```json
{
  "devDependencies": {
    "typescript": "4.5.5"
  }
}
```

### lint-eslint

Lint crashed. The compiler package runs ESLint 8.7.0, but the project listed no `eslint`, so the newest 8.x was installed beside it, and its rules do not work in 8.7.0. The project now lists `eslint` 8.7.0, as the templates of 1.15.2 and 1.17 do.

- **1.15.0:** all templates
- **1.16.0 to 1.16.1:** all templates

In `package.json`:
```json
{
  "devDependencies": {
    "eslint": "8.7.0"
  }
}
```

### sax-1

`gulp` crashed before any task ran. `xml2js` accepts any `sax`, and `sax` 2 needs Node 22. Every package is given `sax` 1.8.1, which the other packages that use `sax` already had.

- **1.15.0 to 1.17.4:** all templates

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

### sax-1-node-14

**For pnpm.** `gulp` crashed before any task ran. `xml2js` accepts any `sax`, and Node 14 cannot read the code of `sax` 2. Every package is given `sax` 1.8.1, the version that npm chooses.

- **1.12.1:** `extension-application-customizer`, `extension-fieldcustomizer-noframework`, `extension-fieldcustomizer-react`, `extension-listviewcommandset`, `extension-search-query-modifier`, `library`, `webpart-noframework`, `webpart-react`
- **1.13.0 to 1.14.0:** all templates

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

### azure-for-node-12

`gulp` crashed before any task ran. The build tools accept any 1.x of three Azure packages, and their newer releases do not run on Node 12. They are held at the versions from the time of this SPFx version. They are listed in `dependencies` because npm 6 has no `overrides`.

- **1.12.0:** `extension-application-customizer`, `extension-fieldcustomizer-noframework`, `extension-fieldcustomizer-react`, `extension-listviewcommandset`, `extension-search-query-modifier`, `library`, `webpart-noframework`, `webpart-react`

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

### sax-1-node-12

**For pnpm.** `gulp` crashed before any task ran. `xml2js` accepts any `sax`, and Node 12 cannot read the code of `sax` 2. Every package is given `sax` 1.8.1, the version that npm chooses.

- **1.12.0:** `extension-application-customizer`, `extension-fieldcustomizer-noframework`, `extension-fieldcustomizer-react`, `extension-listviewcommandset`, `extension-search-query-modifier`, `library`, `webpart-noframework`, `webpart-react`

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

### prop-types-for-old-typescript

The build failed in `@types/prop-types`. `@types/react` accepts any version of it, and from 15.7.11 on it uses syntax that the TypeScript of this SPFx version cannot read. It is held at 15.7.3. It is listed in `dependencies` because npm 6 has no `overrides`, and there it must not be in `devDependencies`.

- **1.8.2:** `extension-fieldcustomizer-react`, `webpart-react`
- **1.9.1:** `extension-application-customizer`, `extension-fieldcustomizer-react`, `webpart-knockout`, `webpart-noframework`, `webpart-react`
- **1.10.0 to 1.11.0:** `extension-application-customizer`, `extension-fieldcustomizer-react`, `webpart-react`

In `package.json`:
```json
{
  "dependencies": {
    "@types/prop-types": "15.7.3"
  },
  "pnpm": {
    "overrides": {
      "@types/prop-types": "15.7.3"
    }
  }
}
```

### declare-fabric-core

**For pnpm.** The sass step could not find `office-ui-fabric-core`. The style sheet imports it through `@microsoft/sp-office-ui-fabric-core`, and pnpm only puts listed packages at the top level. It is now listed, in the version that package uses.

- **1.9.1 to 1.10.0:** `webpart-knockout`, `webpart-noframework`
- **1.11.0 to 1.14.0:** `webpart-noframework`

In `package.json`:
```json
{
  "dependencies": {
    "office-ui-fabric-core": "9.6.1-fluent2"
  }
}
```

- **1.15.0 to 1.21.1:** `webpart-noframework`

In `package.json`:
```json
{
  "dependencies": {
    "office-ui-fabric-core": "11.0.1"
  }
}
```

### declare-component-base

**For pnpm.** The build could not find `@microsoft/sp-component-base`. The web part imports a type from it, and pnpm only puts listed packages at the top level. It is now listed, as the 1.17.2 generator does.

- **1.14.0 to 1.17.1:** `webpart-noframework`, `webpart-react`

In `package.json`:
```json
{
  "dependencies": {
    "@microsoft/sp-component-base": "<%= spfxVersion %>"
  }
}
```

### declare-fluentui-react

**For pnpm.** The sass step could not find `@fluentui/react`. The style sheet imports it, and pnpm only puts listed packages at the top level. It is now listed, as the 1.17.2 generator does.

- **1.16.0 to 1.17.1:** `webpart-react`

In `package.json`:
```json
{
  "dependencies": {
    "@fluentui/react": "^7.199.1"
  }
}
```

### declare-lint-parser

**For pnpm.** Lint could not check any file. `.eslintrc.js` names `@typescript-eslint/parser`, which the project did not list. pnpm does not put it at the top level, so `gulp serve` reported an error. It is now listed, in the version that `@microsoft/eslint-config-spfx` uses.

- **1.18.0 to 1.19.0:** all templates

In `package.json`:
```json
{
  "devDependencies": {
    "@typescript-eslint/parser": "5.59.11"
  }
}
```

- **1.20.0:** all templates

In `package.json`:
```json
{
  "devDependencies": {
    "@typescript-eslint/parser": "8.1.0"
  }
}
```

- **1.21.0 to 1.21.1:** all templates

In `package.json`:
```json
{
  "devDependencies": {
    "@typescript-eslint/parser": "8.26.1"
  }
}
```

### refuse-install-scripts

**For pnpm.** `pnpm install` ended with an error. pnpm 11 stops when a dependency has an install script that nobody has allowed or refused. The scripts of the packages below only print a message, so `pnpm-workspace.yaml` tells pnpm not to run them. Other packages are still checked.

- **1.21.0 to 1.21.1:** `ace-data-visualization`, `ace-generic-card`, `ace-search-card`

In `pnpm-workspace.yaml`:
```yaml
allowBuilds:
  es5-ext: false
  swiper: false
```

- **1.21.0 to 1.21.1:** `extension-application-customizer`, `extension-fieldcustomizer-minimal`, `extension-fieldcustomizer-noframework`, `extension-fieldcustomizer-react`, `extension-formcustomizer-noframework`, `extension-formcustomizer-react`, `extension-listviewcommandset`, `extension-search-query-modifier`, `library`, `webpart-minimal`, `webpart-noframework`, `webpart-react`

In `pnpm-workspace.yaml`:
```yaml
allowBuilds:
  es5-ext: false
```

- **1.22.0 to 1.24.0:** `ace-data-visualization`, `ace-generic-card`, `ace-search-card`
- **1.24.1:** `ace-data-visualization`, `ace-generic-card`, `ace-generic-image-card`, `ace-generic-primarytext-card`, `ace-search-card`
- **1.25.0-beta.0:** `ace-data-visualization`, `ace-generic-card`, `ace-generic-image-card`, `ace-generic-primarytext-card`, `ace-search-card`

In `pnpm-workspace.yaml`:
```yaml
allowBuilds:
  swiper: false
```

### pnpm-flat

**For pnpm.** The build could not find packages such as `typescript`. The build tools of this SPFx version expect every package at the top level of `node_modules`, where npm puts them. An `.npmrc` file tells pnpm to do the same. npm ignores the setting.

- **1.0.0 to 1.8.1:** all templates
- **1.8.2 to 1.10.0:** `extension-application-customizer-onprem19`, `extension-fieldcustomizer-noframework-onprem19`, `extension-fieldcustomizer-react-onprem19`, `extension-listviewcommandset-onprem19`, `webpart-knockout-onprem`, `webpart-knockout-onprem19`, `webpart-noframework-onprem`, `webpart-noframework-onprem19`, `webpart-react-onprem`, `webpart-react-onprem19`
- **1.11.0:** `extension-application-customizer-onprem19`, `extension-fieldcustomizer-noframework-onprem19`, `extension-fieldcustomizer-react-onprem19`, `extension-listviewcommandset-onprem19`, `webpart-noframework-onprem`, `webpart-noframework-onprem19`, `webpart-react-onprem`, `webpart-react-onprem19`
- **1.12.0 to 1.12.1:** `extension-application-customizer-onprem19`, `extension-fieldcustomizer-noframework-onprem19`, `extension-fieldcustomizer-react-onprem19`, `webpart-noframework-onprem`, `webpart-noframework-onprem19`, `webpart-react-onprem`, `webpart-react-onprem19`

In `.npmrc`:
```ini
shamefully-flatten=true
```

The templates of every version: [the version table](https://github.com/DonKirkham/spfx-cli-templates#spfx-versions).
