# SPFx templates by version

This repository contains [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli) templates for every
SharePoint Framework (SPFx) version from 1.0.0 to 1.25.0-beta.0. Point the CLI at this repo to create a project for the version you need.

## Create a project

You need the CLI, on Node 22.14 or later:

```bash
npm install -g @microsoft/spfx-cli
```

Then give this repo as the template source, and name a template:

```bash
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --template webpart-react --component-name "Hello World"
```

This creates a project for the newest stable SPFx version, in a new folder, `hello-world`. For another
version, add `--spfx-version`:

```bash
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.21.1 --template webpart-react --component-name "Hello World"
```

- `--template-url` makes the CLI use this repo instead of Microsoft's.
- `--spfx-version` is always the full version, such as `1.21.1`. See [SPFx versions](#spfx-versions).
  Without it, the CLI uses the [`version/latest`](https://github.com/DonKirkham/spfx-cli-templates/tree/version/latest) branch, which holds the newest stable version. Prereleases are never used unless you ask for one.
- `--template` is the name of a template of that version. To list them, with or without
  `--spfx-version`:

  ```bash
  spfx list-templates --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.21.1
  ```

- For any version except 1.24.2, add `-fix` to the version, as in `--spfx-version 1.21.1-fix`, to get
  templates that work with a plain install. See [Fixed templates](#fixed-templates).
- Leave out `--package-manager`. With it, the CLI installs the dependencies under its own Node
  version, which may not be the one the project needs.

The two `single-page-application-generic-*` templates exist only in the 1.25 prerelease, so they need
`--spfx-version 1.25.0-beta.0`.

`spfx create --help` shows the other options.

### Make this repo the default

To avoid typing the address each time, set this variable:

```bash
export SPFX_TEMPLATE_REPO_URL=https://github.com/DonKirkham/spfx-cli-templates      # bash, zsh
$env:SPFX_TEMPLATE_REPO_URL = "https://github.com/DonKirkham/spfx-cli-templates"    # PowerShell
```

It lasts until you close the terminal. To keep it, add the line to your shell profile: `~/.bashrc`,
`~/.zshrc`, or the file that `$PROFILE` names in PowerShell.

While it is set, `spfx create` and `spfx list-templates` use this repo unless you say otherwise.
Without `--spfx-version` they use the `version/latest` branch.

### Use Microsoft's templates instead

`--template-url` overrides the variable for one command:

```bash
spfx create --template-url https://github.com/SharePoint/spfx --template webpart-react --component-name "Hello World"
```

Without `--spfx-version`, this uses the `version/latest` branch of Microsoft's repo.

To go back to Microsoft's templates for every command, remove the variable, and the line in your
shell profile if you added one:

```bash
unset SPFX_TEMPLATE_REPO_URL              # bash, zsh
Remove-Item Env:SPFX_TEMPLATE_REPO_URL    # PowerShell
```

## Install, build and run

The Node version and the install command depend on the SPFx version. **Open your version below: its
page has the full steps for npm and pnpm**.

### Fixed templates

The templates on the `version/X.Y.Z` branches are what Microsoft's generator or template repo gives. Many
no longer work with a plain install, because their dependencies have moved on, so those branches list
the install options or edits that each one needs.

A `version/X.Y.Z-fix` branch has the same templates with the smallest changes that make them work: a
plain `npm install` or `pnpm install`, the build and the local server, with nothing to edit. Add `-fix` to the version:

```bash
spfx create --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.17.4-fix --template webpart-react --component-name "Hello World"
```

- The README of each `-fix` branch lists what was changed, and why. The original branches keep their
  templates unchanged.
- They are tested on the newest Node that the version allows, so use that one; the branch README names it.
- They are tested with npm, and with the newest pnpm that runs on that Node: pnpm 11 on Node 22 and
  later, pnpm 10 on Node 18.
- Every version has one except 1.24.2, which is also the latest. Its templates work with
  a plain `npm install`. With pnpm 11, the `ace-` templates need
  `pnpm install "--config.strict-dep-builds=false"`; the others need nothing.

What was tested, and every result, is in [.claude/test-results.md](.claude/test-results.md).

### Why yarn is not included

These templates are tested and documented for npm and pnpm only. Yarn 1 was tested with every version
up to 1.25.0-beta.0 in December 2026, and dropped, because there was no version where a plain `yarn install` worked
and a plain `npm install` did not:

- **1.0.0 to 1.20.0:** the install stops, because newer releases of some dependencies ask for a newer
  Node than the project uses. npm and pnpm only warn about that.
- **1.21.0 and 1.21.1:** the React templates do not build, because yarn installs two versions of
  `@types/react`.
- **1.22.0 to 1.23.2:** yarn works, and so do npm and pnpm.
- **1.24.0 and later:** yarn runs out of memory when it installs `copilot-component-react`.

If you want faster installs than npm gives, use pnpm. Yarn 2 and later were not tested.

## SPFx versions

<!-- versions:start (written by .claude/tools/sync-microsoft.js --table) -->
| SPFx | Instructions and templates | Fixed for a plain install |
|---|---|---|
| Latest | [1.24.2, the newest stable version](https://github.com/DonKirkham/spfx-cli-templates/tree/version/latest) | none |
| 1.25 | [1.25.0-beta.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.25.0-beta.0) | [1.25.0-beta.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.25.0-beta.0-fix) |
| 1.24 | [1.24.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.2), [1.24.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.1), [1.24.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.0) | [1.24.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.1-fix), [1.24.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.0-fix) |
| 1.23 | [1.23.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.23.2), [1.23.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.23.1), [1.23.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.23.0) | [1.23.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.23.2-fix), [1.23.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.23.1-fix), [1.23.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.23.0-fix) |
| 1.22 | [1.22.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.22.2), [1.22.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.22.1), [1.22.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.22.0) | [1.22.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.22.2-fix), [1.22.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.22.1-fix), [1.22.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.22.0-fix) |
| 1.21 | [1.21.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.21.1), [1.21.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.21.0) | [1.21.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.21.1-fix), [1.21.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.21.0-fix) |
| 1.20 | [1.20.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.20.0) | [1.20.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.20.0-fix) |
| 1.19 | [1.19.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.19.0) | [1.19.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.19.0-fix) |
| 1.18 | [1.18.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.18.2), [1.18.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.18.1), [1.18.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.18.0) | [1.18.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.18.2-fix), [1.18.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.18.1-fix), [1.18.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.18.0-fix) |
| 1.17 | [1.17.4](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.4), [1.17.3](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.3), [1.17.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.2), [1.17.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.1), [1.17.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.0) | [1.17.4-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.4-fix), [1.17.3-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.3-fix), [1.17.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.2-fix), [1.17.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.1-fix), [1.17.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.0-fix) |
| 1.16 | [1.16.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.16.1), [1.16.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.16.0) | [1.16.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.16.1-fix), [1.16.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.16.0-fix) |
| 1.15 | [1.15.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.15.2), [1.15.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.15.0) | [1.15.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.15.2-fix), [1.15.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.15.0-fix) |
| 1.14 | [1.14.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.14.0) | [1.14.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.14.0-fix) |
| 1.13 | [1.13.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.13.1), [1.13.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.13.0) | [1.13.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.13.1-fix), [1.13.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.13.0-fix) |
| 1.12 | [1.12.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.12.1), [1.12.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.12.0) | [1.12.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.12.1-fix), [1.12.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.12.0-fix) |
| 1.11 | [1.11.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.11.0) | [1.11.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.11.0-fix) |
| 1.10 | [1.10.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.10.0) | [1.10.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.10.0-fix) |
| 1.9 | [1.9.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.9.1) | [1.9.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.9.1-fix) |
| 1.8 | [1.8.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.2), [1.8.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.1), [1.8.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.0) | [1.8.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.2-fix), [1.8.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.1-fix), [1.8.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.0-fix) |
| 1.7 | [1.7.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.7.1), [1.7.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.7.0) | [1.7.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.7.1-fix), [1.7.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.7.0-fix) |
| 1.6 | [1.6.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.6.0) | [1.6.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.6.0-fix) |
| 1.5 | [1.5.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.5.1), [1.5.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.5.0) | [1.5.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.5.1-fix), [1.5.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.5.0-fix) |
| 1.4 | [1.4.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.4.1), [1.4.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.4.0) | [1.4.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.4.1-fix), [1.4.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.4.0-fix) |
| 1.3 | [1.3.4](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.4), [1.3.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.2), [1.3.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.1), [1.3.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.0) | [1.3.4-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.4-fix), [1.3.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.2-fix), [1.3.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.1-fix), [1.3.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.0-fix) |
| 1.2 | [1.2.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.2.0) | [1.2.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.2.0-fix) |
| 1.1 | [1.1.3](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.1.3), [1.1.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.1.1), [1.1.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.1.0) | [1.1.3-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.1.3-fix), [1.1.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.1.1-fix), [1.1.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.1.0-fix) |
| 1.0 | [1.0.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.0.2), [1.0.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.0.1), [1.0.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.0.0) | [1.0.2-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.0.2-fix), [1.0.1-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.0.1-fix), [1.0.0-fix](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.0.0-fix) |
<!-- versions:end -->

## Maintaining this repo

[MAINTAINERS.md](MAINTAINERS.md) explains how the repo is organized, how the templates are made and
tested, and where they differ from Microsoft's originals.
