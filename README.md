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
- `--spfx-version` is the full version, such as `1.21.1`, or a minor, such as `1.21`, for its newest stable version.
  For on-premises SharePoint it can be `sp2016` (SPFx 1.1.0), `sp2019` (1.4.1) or `spse` (Subscription Edition, 1.4.1). See [SPFx versions](#spfx-versions).
  Without it, the CLI uses the [`version/latest`](https://github.com/DonKirkham/spfx-cli-templates/tree/version/latest) tag, which is on the newest stable version. Prereleases are never used unless you ask for one: by its version, or with `--spfx-version next` for the newest version of all.
- `--template` is the name of a template of that version. To list them, with or without
  `--spfx-version`:

  ```bash
  spfx list-templates --template-url https://github.com/DonKirkham/spfx-cli-templates --spfx-version 1.21.1
  ```

- Leave out `--package-manager`. With it, the CLI installs the dependencies under its own Node
  version, which may not be the one the project needs.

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
Without `--spfx-version` they use the `version/latest` tag.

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

The templates start from what Microsoft's generator or template repo gives. Many of those no longer
work with a plain install, because their dependencies have moved on. So the templates here carry the
smallest changes that make them work: a plain `npm install` or `pnpm install`, the build and the local
server, with nothing to edit.

- The README of each version branch lists what was changed, and why, and links to the templates
  without the changes. [docs/fixes.md](docs/fixes.md) has the changes of all versions in one place.
- For the templates without the changes, add `-original` to the version: `--spfx-version 1.23.2-original`.
- They are tested on the newest Node that the version allows, so use that one; the branch README names it.
- They are tested with the npm that comes with that Node, and with the newest pnpm that runs on it:
  pnpm 11 on Node 22 and later, pnpm 10 on Node 18. The one exception is Node 6, for SharePoint 2016:
  its npm 3 cannot unpack some of the packages, so npm 6 was installed in its place.

What was tested, and every result, is in [.claude/test-results.md](.claude/test-results.md).

### Examples

Each version branch has an `examples/` folder beside `templates/`, with the project that each template
gives: [the examples of the latest version](https://github.com/DonKirkham/spfx-cli-templates/tree/version/latest/examples).
Look there to see what a template creates before you run it, or to compare two versions.

- They are created with the inputs of the template test in Microsoft's repo,
  [SharePoint/spfx](https://github.com/SharePoint/spfx), which keeps its examples the same way.
- A change to a template changes its example in the same pull request, so the two always match.
- The `-original` tags have the templates only.

## SPFx versions

<!-- versions:start (written by .claude/tools/sync-microsoft.js --table) -->
| SPFx | Instructions and templates |
|---|---|
| Latest | [1.24.2, the newest stable version](https://github.com/DonKirkham/spfx-cli-templates/tree/version/latest) |
| Next | [1.25.0-beta.0, the newest version, prereleases included](https://github.com/DonKirkham/spfx-cli-templates/tree/version/next) |
| 1.25 | [1.25.0-beta.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.25.0-beta.0) |
| 1.24 | [1.24.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.2), [1.24.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.1), [1.24.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.0) |
| 1.23 | [1.23.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.23.2), [1.23.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.23.1), [1.23.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.23.0) |
| 1.22 | [1.22.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.22.2), [1.22.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.22.1), [1.22.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.22.0) |
| 1.21 | [1.21.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.21.1), [1.21.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.21.0) |
| 1.20 | [1.20.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.20.0) |
| 1.19 | [1.19.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.19.0) |
| 1.18 | [1.18.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.18.2), [1.18.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.18.1), [1.18.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.18.0) |
| 1.17 | [1.17.4](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.4), [1.17.3](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.3), [1.17.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.2), [1.17.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.1), [1.17.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.17.0) |
| 1.16 | [1.16.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.16.1), [1.16.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.16.0) |
| 1.15 | [1.15.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.15.2), [1.15.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.15.0) |
| 1.14 | [1.14.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.14.0) |
| 1.13 | [1.13.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.13.1), [1.13.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.13.0) |
| 1.12 | [1.12.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.12.1), [1.12.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.12.0) |
| 1.11 | [1.11.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.11.0) |
| 1.10 | [1.10.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.10.0) |
| 1.9 | [1.9.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.9.1) |
| 1.8 | [1.8.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.2), [1.8.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.1), [1.8.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.8.0) |
| 1.7 | [1.7.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.7.1), [1.7.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.7.0) |
| 1.6 | [1.6.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.6.0) |
| 1.5 | [1.5.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.5.1), [1.5.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.5.0) |
| 1.4 | [1.4.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.4.1), [1.4.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.4.0) |
| 1.3 | [1.3.4](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.4), [1.3.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.2), [1.3.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.1), [1.3.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.3.0) |
| 1.2 | [1.2.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.2.0) |
| 1.1 | [1.1.3](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.1.3), [1.1.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.1.1), [1.1.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.1.0) |
| 1.0 | [1.0.2](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.0.2), [1.0.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.0.1), [1.0.0](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.0.0) |
<!-- versions:end -->

## Report a problem or contribute

A template that does not install, build or run is a bug here: [open an issue](https://github.com/DonKirkham/spfx-cli-templates/issues/new/choose)
with the SPFx version, the template, and the error. To fix one yourself, see
[CONTRIBUTING.md](CONTRIBUTING.md): a fix is a pull request against the branch of its version, not
against `main`.

## Maintaining this repo

- [MAINTAINERS.md](MAINTAINERS.md) explains how the repo is organized, how new versions are taken from
  Microsoft and tested, and how to fix a template: by pull request against its version branch.
- [docs/fixes.md](docs/fixes.md) lists every change made to the original templates, for all versions.
- [docs/generator-conversion.md](docs/generator-conversion.md) records how the templates for 1.0.0 to 1.24.2 were made
  from Microsoft's Yeoman generator, and how those first fixes were applied.

## License

- **The tools, the documentation and the fixes to the templates** are under the MIT license: see
  [LICENSE](LICENSE).
- **The templates are Microsoft's work**, not this repo's:
  - **1.25.0 and later, prereleases included,** start as copies of the templates in [SharePoint/spfx](https://github.com/SharePoint/spfx),
    which are under the MIT license. Each of those branches has Microsoft's license in `templates/LICENSE`.
  - **1.24.2 and older** were made from the output of Microsoft's Yeoman generator,
    `@microsoft/generator-sharepoint`, which Microsoft distributes under the
    [SharePoint Framework license terms](https://aka.ms/spfx/license). Each of those branches says so in
    `NOTICE.md`.

This repo is not affiliated with Microsoft or endorsed by it.
