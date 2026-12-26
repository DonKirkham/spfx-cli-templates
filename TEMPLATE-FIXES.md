# Template fixes still to be made

**Nothing on this page has been applied.** It lists the template changes that the December 2026
build tests showed to be needed, with enough detail to make them later. Until then the affected
templates fail as described in
[INSTALLING.md](INSTALLING.md#templates-that-do-not-build).

Each fix was tried on scratch copies: scaffold, plain `npm install`, build and serve. Fix 1 was tried
on 1.0.2 only, and also passed there with `pnpm install --shamefully-flatten`. Fixes 2 to 5 have not
been tried with pnpm, and no fix has been tried with yarn.

| # | Branches | Templates | Change | Trial with npm | Advice |
|---|---|---|---|---|---|
| 1 | 1.0.0, 1.0.1, 1.0.2 | `webpart-knockout`, `webpart-react` | add the framework packages | 2 of 2 pass, on 1.0.2 | apply |
| 2 | 1.3.0, 1.3.1 | `webpart-react-onprem` | `@types/react` 0.14.46 | 2 of 2 pass | apply |
| 3 | 1.3.0 | `webpart-knockout`, `webpart-knockout-onprem` | correct an import | 2 of 2 pass | apply |
| 4 | 1.8.0 | the six on-premises web parts | correct an import, remove `supportedHosts` | 6 of 6 pass | apply |
| 5 | 1.8.2 to 1.11.0 | 13 SharePoint Online templates | add `@types/prop-types` 15.7.3 | 13 of 13 pass | skip |

Fix 1 corrects a mistake in these templates. Fixes 2 to 4 make them differ from what the generator
of that version wrote, following the corrections Microsoft made in the next one.

## 1. Framework packages missing on 1.0.0 to 1.0.2

The 1.0.x generators add these packages with a separate `npm install`, which `--skip-install` skips.
`run-yo.js` always passes `--skip-install`, so the templates lack them, and `verify.js` compared
against output with the same gap. No later generator does this.

`webpart-knockout` does not build. `webpart-react` builds with npm, which finds a suitable React
through the SPFx packages, but not with pnpm.

Add to `dependencies` in `package.json`, with exact versions, the same on all three branches:

| Template | Packages |
|---|---|
| `webpart-knockout` | `knockout` 3.4.0, `@types/knockout` 3.4.39 |
| `webpart-react` | `react` 15.4.2, `react-dom` 15.4.2, `@types/react` 0.14.46, `@types/react-dom` 0.14.18, `@types/react-addons-shallow-compare` 0.14.17, `@types/react-addons-update` 0.14.14, `@types/react-addons-test-utils` 0.14.15 |

## 2. `@types/react` in `webpart-react-onprem` on 1.3.0 and 1.3.1

The on-premises TypeScript cannot read `@types/react` 15.0.38. The 1.3.2 generator uses 0.14.46. In
`package.json`:

```diff
-    "@types/react": "15.0.38",
+    "@types/react": "0.14.46",
```

Leave the SharePoint Online `webpart-react` on 15.0.38: it builds.

## 3. Knockout import on 1.3.0

The generated code imports a file that does not exist. The 1.3.1 generator corrected it. In
`src/webparts/{componentName.camel}/{componentName.pascal}ViewModel.ts`, in both templates:

```diff
-import { I<%= componentName.pascal %>WebPartProps } from './I<%= componentName.pascal %>WebPartProps';
+import { I<%= componentName.pascal %>WebPartProps } from './<%= componentName.pascal %>WebPart';
```

## 4. On-premises web parts on 1.8.0

Applies to `webpart-noframework`, `webpart-react` and `webpart-knockout`, each as `-onprem` and
`-onprem19`. Both changes are needed, and both are in the 1.8.1 generator. With the first alone, all
six still fail.

In `{componentName.pascal}WebPart.ts`, because `@microsoft/sp-property-pane` is not in `package.json`:

```diff
-import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
 import {
+  BaseClientSideWebPart,
   IPropertyPaneConfiguration,
   PropertyPaneTextField
-} from '@microsoft/sp-property-pane';
+} from '@microsoft/sp-webpart-base';
```

In `{componentName.pascal}WebPart.manifest.json`, because the on-premises schema rejects the property:

```diff
-  "supportedHosts": ["SharePointWebPart"],
```

The 1.8.1 `webpart-react-onprem19` also moves from React 16.7.0 to 15.6.2. That is not needed to
build and serve. Whether React 16.7.0 works on a SharePoint 2019 page has not been tested.

## 5. `@types/prop-types` on 1.8.2 to 1.11.0 (optional)

A plain `npm install` picks a newer `@types/prop-types` than the TypeScript of these versions can
read. The `--before` commands in [INSTALLING.md](INSTALLING.md#npm) already solve this, so the
advice is to leave the templates alone. A pin would make plain `npm install` work.

- **Templates:** `webpart-react` and `extension-fieldcustomizer-react` on 1.8.2, 1.9.1, 1.10.0 and
  1.11.0; `extension-application-customizer` on 1.9.1, 1.10.0 and 1.11.0; `webpart-knockout` and
  `webpart-noframework` on 1.9.1.
- **Change:** `"@types/prop-types": "15.7.3"` in `dependencies`. In `devDependencies` it does not
  work (0 of 13): npm 6 then installs a second, newer copy inside `@types/react`.

## Changes to the tools

`verify.js` compares templates with the generator's output, so it reports each fix as a difference
until the tools know about it. `templatize.js` would also undo the fixes if it were run again.

- **Pins per template.** `pins` in `matrix.js` applies to every template of a version. Fix 2 needs a
  pin on one template only, since a version-wide pin would also change `webpart-react`.
- **Pins in `dependencies`.** A new pin can only be added to `devDependencies`. Fixes 1 and 5 need
  `dependencies`.
- **Source edits.** Fixes 3 and 4 change files other than `package.json`. `templatize.js` and
  `verify.js` need a shared list of such edits per version and template.

## Steps when the fixes are made

1. Extend the tools as above and merge that to `main`.
2. Make the change on each branch: 1.0.0, 1.0.1, 1.0.2, 1.3.0, 1.3.1 and 1.8.0. Keep the line
   endings of each file.
3. Run `verify.js` for each version.
4. Run `build-test.js` on the changed templates with npm, pnpm and yarn, using the commands in
   [INSTALLING.md](INSTALLING.md). Use Node 6 for 1.0.x, 1.3.x and `-onprem`, and Node 8 for
   `-onprem19`.
5. Push the branches.
6. Remove the fixed rows from the table in INSTALLING.md, note in the README where templates differ
   from the generator, and delete the fixed sections here.

## Failures without a template fix

- **`extension-search-query-modifier`, 1.11.0 to 1.15.2:** `@microsoft/sp-search-extensibility`
  exports the types it needs only in its beta typings.
- **`copilot-component-react` with yarn, 1.24.0 and later:** yarn runs out of memory while linking.
  npm and pnpm work.
