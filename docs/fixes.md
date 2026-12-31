# Fixes: what was changed in the original templates

Every change that a version branch has made to its original templates, for all versions. It is kept by hand: when a fix is merged into a version branch, it is added here, on `main`. The README of the branch has the same text, under "What was changed".

The **original templates** of a version are what Microsoft's generator created for it (1.24.2 and older) or what Microsoft published (1.25.0 and later, prereleases included). A version branch holds them with the fixes below applied: the smallest changes that make a plain `npm install` or `pnpm install`, the build and the local server work.

- **The originals are still there:** the tag `version/X.Y.Z-original` is on them, for `--spfx-version X.Y.Z-original`.
- **A file that is not named here is unchanged.**
- **The README of each version branch has the same list for that version**, under "What was changed".
- **Each fix is named after what goes wrong without it**, which is what you see when you install or build the original templates. The name ends with the install that it is for: `(npm)`, `(pnpm)`, or `(both)` when the fault shows with either.

## By version

| SPFx | Fixes |
|---|---|
| 1.25.0-beta.0 | [`install-scripts-error`](#install-scripts-error-pnpm) (pnpm) |
| 1.24.2 | [`install-scripts-error`](#install-scripts-error-pnpm) (pnpm) |
| 1.24.0 to 1.24.1 | [`duplicate-react-types`](#duplicate-react-types-pnpm) (pnpm), [`install-scripts-error`](#install-scripts-error-pnpm) (pnpm) |
| 1.22.0 to 1.23.2 | [`install-scripts-error`](#install-scripts-error-pnpm) (pnpm) |
| 1.21.0 to 1.21.1 | [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm), [`lint-parser-not-found`](#lint-parser-not-found-pnpm) (pnpm), [`install-scripts-error`](#install-scripts-error-pnpm) (pnpm) |
| 1.18.0 to 1.20.0 | [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm), [`lint-parser-not-found`](#lint-parser-not-found-pnpm) (pnpm) |
| 1.17.2 to 1.17.4 | [`lint-crash-typescript`](#lint-crash-typescript-npm) (npm), [`gulp-crash-sax`](#gulp-crash-sax-both) (both), [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm) |
| 1.17.0 to 1.17.1 | [`lint-crash-typescript`](#lint-crash-typescript-npm) (npm), [`gulp-crash-sax`](#gulp-crash-sax-both) (both), [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm), [`component-base-not-found`](#component-base-not-found-pnpm) (pnpm), [`fluentui-react-not-found`](#fluentui-react-not-found-pnpm) (pnpm) |
| 1.16.0 to 1.16.1 | [`lint-crash-typescript`](#lint-crash-typescript-npm) (npm), [`lint-crash-eslint`](#lint-crash-eslint-both) (both), [`gulp-crash-sax`](#gulp-crash-sax-both) (both), [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm), [`component-base-not-found`](#component-base-not-found-pnpm) (pnpm), [`fluentui-react-not-found`](#fluentui-react-not-found-pnpm) (pnpm) |
| 1.15.2 | [`search-types-not-found`](#search-types-not-found-both) (both), [`gulp-crash-sax`](#gulp-crash-sax-both) (both), [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm), [`component-base-not-found`](#component-base-not-found-pnpm) (pnpm) |
| 1.15.0 | [`search-types-not-found`](#search-types-not-found-both) (both), [`lint-crash-no-typescript`](#lint-crash-no-typescript-both) (both), [`lint-crash-eslint`](#lint-crash-eslint-both) (both), [`gulp-crash-sax`](#gulp-crash-sax-both) (both), [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm), [`component-base-not-found`](#component-base-not-found-pnpm) (pnpm) |
| 1.14.0 | [`search-types-not-found`](#search-types-not-found-both) (both), [`gulp-crash-sax-node-14`](#gulp-crash-sax-node-14-pnpm) (pnpm), [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm), [`component-base-not-found`](#component-base-not-found-pnpm) (pnpm) |
| 1.13.0 to 1.13.1 | [`search-types-not-found`](#search-types-not-found-both) (both), [`gulp-crash-sax-node-14`](#gulp-crash-sax-node-14-pnpm) (pnpm), [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm) |
| 1.12.1 | [`search-types-not-found`](#search-types-not-found-both) (both), [`gulp-crash-sax-node-14`](#gulp-crash-sax-node-14-pnpm) (pnpm), [`bundle-crash-url`](#bundle-crash-url-both) (both), [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.12.0 | [`search-types-not-found`](#search-types-not-found-both) (both), [`gulp-crash-azure`](#gulp-crash-azure-both) (both), [`gulp-crash-sax-node-12`](#gulp-crash-sax-node-12-pnpm) (pnpm), [`bundle-crash-url`](#bundle-crash-url-both) (both), [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.11.0 | [`search-types-not-found`](#search-types-not-found-both) (both), [`prop-types-unreadable`](#prop-types-unreadable-both) (both), [`bundle-crash-url`](#bundle-crash-url-both) (both), [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.9.1 to 1.10.0 | [`prop-types-unreadable`](#prop-types-unreadable-both) (both), [`bundle-crash-url`](#bundle-crash-url-both) (both), [`fabric-core-not-found`](#fabric-core-not-found-pnpm) (pnpm), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.8.2 | [`prop-types-unreadable`](#prop-types-unreadable-both) (both), [`bundle-crash-url`](#bundle-crash-url-both) (both), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.8.1 | [`bundle-crash-url`](#bundle-crash-url-both) (both), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.8.0 | [`property-pane-not-found`](#property-pane-not-found-both) (both), [`bundle-crash-url`](#bundle-crash-url-both) (both), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.5.0 to 1.7.1 | [`bundle-crash-url`](#bundle-crash-url-both) (both), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.4.1 | [`local-server-no-answer`](#local-server-no-answer-both) (both), [`bundle-crash-url`](#bundle-crash-url-both) (both), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.3.2 to 1.4.0 | [`bundle-crash-url`](#bundle-crash-url-both) (both), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.3.1 | [`react-types-unreadable`](#react-types-unreadable-both) (both), [`bundle-crash-url`](#bundle-crash-url-both) (both), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.3.0 | [`react-types-unreadable`](#react-types-unreadable-both) (both), [`missing-import-file`](#missing-import-file-both) (both), [`bundle-crash-url`](#bundle-crash-url-both) (both), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.1.0 to 1.2.0 | [`bundle-crash-url`](#bundle-crash-url-both) (both), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |
| 1.0.0 to 1.0.2 | [`framework-not-found`](#framework-not-found-both) (both), [`bundle-crash-url`](#bundle-crash-url-both) (both), [`packages-not-found`](#packages-not-found-pnpm) (pnpm) |

## The fixes

### react-types-unreadable (both)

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

### missing-import-file (both)

The view model imported a file that the generator does not create. It now imports from the web part, as in 1.3.1.

- **1.3.0:** `webpart-knockout`, `webpart-knockout-onprem`

In `src/webparts/{componentName.camel}/{componentName.pascal}ViewModel.ts`:
```diff
-import { I<%= componentName.pascal %>WebPartProps } from './I<%= componentName.pascal %>WebPartProps';
+import { I<%= componentName.pascal %>WebPartProps } from './<%= componentName.pascal %>WebPart';
```

### property-pane-not-found (both)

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

### local-server-no-answer (both)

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

### framework-not-found (both)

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

### search-types-not-found (both)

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

### duplicate-react-types (pnpm)

**For pnpm.** The build failed because pnpm installed two copies of `@microsoft/sp-core-library`: one for the React 18 of the project and one for the React 17 that `@microsoft/sp-webpart-base` lists. TypeScript treats their types as different. Every package now gets the React version of the project.

- **1.24.0 to 1.24.1:** `webpart-react`

1.24.2 does not need it: its `webpart-react` builds with pnpm as the generator creates it.

In `pnpm-workspace.yaml`:
```yaml
overrides:
  react: 18.3.1
  react-dom: 18.3.1
```

### lint-crash-typescript (npm)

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

### lint-crash-no-typescript (both)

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

### lint-crash-eslint (both)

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

### gulp-crash-sax (both)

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

### gulp-crash-sax-node-14 (pnpm)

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

### gulp-crash-azure (both)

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

### gulp-crash-sax-node-12 (pnpm)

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

### prop-types-unreadable (both)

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

### bundle-crash-url (both)

The build stopped with `Module parse failed: Unexpected token` in `async-generator-function`. The build tools of these templates put the `url` package into the bundle, and `url` 0.11.1 and later depend on packages whose code their webpack 3 cannot read. `url` is now listed at 0.11.0, the last version without them, so npm and pnpm install that one.

- **1.0.0 to 1.8.2:** all templates
- **1.9.1 to 1.10.0:** `extension-application-customizer-onprem19`, `extension-fieldcustomizer-noframework-onprem19`, `extension-fieldcustomizer-react-onprem19`, `extension-listviewcommandset-onprem19`, `webpart-knockout-onprem`, `webpart-knockout-onprem19`, `webpart-noframework-onprem`, `webpart-noframework-onprem19`, `webpart-react-onprem`, `webpart-react-onprem19`
- **1.11.0:** `extension-application-customizer-onprem19`, `extension-fieldcustomizer-noframework-onprem19`, `extension-fieldcustomizer-react-onprem19`, `extension-listviewcommandset-onprem19`, `webpart-noframework-onprem`, `webpart-noframework-onprem19`, `webpart-react-onprem`, `webpart-react-onprem19`
- **1.12.0 to 1.12.1:** `extension-application-customizer-onprem19`, `extension-fieldcustomizer-noframework-onprem19`, `extension-fieldcustomizer-react-onprem19`, `webpart-noframework-onprem`, `webpart-noframework-onprem19`, `webpart-react-onprem`, `webpart-react-onprem19`

In `package.json`:
```json
{
  "devDependencies": {
    "url": "0.11.0"
  }
}
```

### fabric-core-not-found (pnpm)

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

### component-base-not-found (pnpm)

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

### fluentui-react-not-found (pnpm)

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

### lint-parser-not-found (pnpm)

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

### install-scripts-error (pnpm)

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

- **1.22.0 to 1.24.2:** `ace-data-visualization`, `ace-generic-card`, `ace-search-card`
- **1.25.0-beta.0:** `ace-data-visualization`, `ace-generic-card`, `ace-generic-image-card`, `ace-generic-primarytext-card`, `ace-search-card`

In `pnpm-workspace.yaml`:
```yaml
allowBuilds:
  swiper: false
```

### packages-not-found (pnpm)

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
