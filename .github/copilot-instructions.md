# Instructions for Copilot

This repo holds templates for `@microsoft/spfx-cli`, one branch per SharePoint Framework (SPFx) version.
`main` has the documents and the tools. The templates are on the branches `version/X.Y.Z` and
`version/next`. [MAINTAINERS.md](../MAINTAINERS.md) and [CONTRIBUTING.md](../CONTRIBUTING.md) have the
full rules.

## Templates are snapshots of their SPFx version

A template is what Microsoft's generator or template repo gave for that version, plus the smallest
change that makes a plain `npm install` or `pnpm install`, the build and the local server work today.

- Do not suggest newer dependencies, a newer Node range, a newer TypeScript, ESLint or React, or a
  replacement for a deprecated API. Old versions are meant to stay old.
- Do not suggest reformatting, renaming, or a change of style in a template. A change touches only the
  lines that the fix needs.
- Do not flag CRLF line endings, mixed line endings, or a missing final newline. Each file keeps the
  bytes it was given, and `.gitattributes` says `* -text` to protect them.
- Do not flag vulnerable or outdated packages in a template or an example. They belong to the SPFx
  version.

## Files that look wrong and are not

- A file or folder name in braces, such as `{componentName.camel}`, is a placeholder that the CLI fills
  in. So are EJS tags such as `<%- libraryName %>` inside a file.
- `template.json` describes a template for the CLI. A folder is a template because it has one.
- `examples/<template>/` is the project that the template gives. It is generated, so its code is never
  changed by hand, and it repeats the template's code on purpose.
- A GUID such as `00000000-0000-0000-0000-000000000001` in `examples/` stands for one that is random on
  every run.
- `pnpm-workspace.yaml` or `.npmrc` inside a template is a fix, not a mistake: the branch README says
  what it is for, under "What was changed".

## What to check in a pull request against a version branch

- A changed template has the matching change in `examples/`, and the reverse: a change in `examples/`
  without a change in `templates/` is suspect.
- The branch `README.md` says what was changed and why, under "What was changed".
- Only the templates that have the fault are changed, and nothing unrelated.
- The pull request is against the version's branch. A template change against `main` is in the wrong
  place.

## What to check in a pull request against `main`

- The tools in `.claude/tools/` are plain Node scripts with no dependencies. Do not suggest adding a
  package, a build step or TypeScript.
- A tool starts with a comment that gives its usage. A changed option is changed there too, and in
  `MAINTAINERS.md`.
- The version table in `README.md`, between the `versions:start` and `versions:end` comments, is written
  by `sync-microsoft.js --table`. It is not edited by hand.
- Links to a version branch or to a file on it point to what exists there.

## Everywhere

- No file name has a space in it. Use hyphens.
- Documents use short sentences and plain words. Do not suggest longer or more formal wording.
