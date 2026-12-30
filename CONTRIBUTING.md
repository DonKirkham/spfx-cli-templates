# Contributing

Thank you for helping. This page says where a report or a change goes, and what a pull request needs.
How the repo is organized, in full, is in [MAINTAINERS.md](MAINTAINERS.md).

## Report a problem

[Open an issue](https://github.com/DonKirkham/spfx-cli-templates/issues/new/choose). The form asks for:

- The SPFx version and the template, such as 1.21.1 and `webpart-react`.
- The command you ran, and the full error.
- Your Node version, and npm or pnpm with its version.
- Your operating system.

First check the README of the version's branch, linked from the
[table of versions](README.md#spfx-versions): it names the Node version to use and the install command.

## Where a change goes

| Change | Pull request against |
|---|---|
| A template of a released version | `version/X.Y.Z`, such as `version/1.21.1` |
| A template of the prerelease | `version/next` |
| The documents and the tools | `main` |

- **A template is never changed on `main`.** `main` has no templates: each version has a branch of its
  own, and the CLI downloads that branch.
- **The same fault in several versions is one pull request per version.**
- **The tags** such as `version/latest` and `version/1.21` are moved by a maintainer after the merge.

## What a template change may be

The templates here are what Microsoft's generator or template repo gives, plus the smallest change that
makes a plain `npm install` or `pnpm install`, the build and the local server work today.

- **Accepted:** a correction of the template's own fault, a pin of a package that breaks the build, a
  package that the template uses but does not declare, a settings file such as `pnpm-workspace.yaml`.
- **Not accepted:** newer dependencies, a newer Node range, a replacement for a deprecated API,
  reformatting, or new features. A version's templates stay what that version of SPFx gave.
- **A fault in Microsoft's own template** of 1.25.0 or later is best reported to
  [SharePoint/spfx](https://github.com/SharePoint/spfx) too, so that it is fixed at the source.

## Fix a template

1. **Fork the repo with all its branches**: untick "Copy the `main` branch only". Then clone your fork.
2. **Branch off the version:**

   ```bash
   git switch -c fix-1.21.1-what-it-fixes origin/version/1.21.1
   ```

3. **Change the template** in `templates/`: every template that has the fault, and nothing else. Keep
   the line endings of each file as they are; many files have CRLF.
4. **Update the examples.** `examples/` has the project that each template gives, and it must match the
   templates. The tool is on `main`, so use a second checkout of it:

   ```bash
   git worktree add ../spfx-cli-templates-main origin/main
   SPFX="$(npm root -g)/@microsoft/spfx-cli/bin/spfx"
   node ../spfx-cli-templates-main/.claude/tools/examples.js --update templates examples "$SPFX"
   ```

   Commit what it changes. For 1.0.0 to 1.1.3, read
   [the note on line endings](MAINTAINERS.md#examples) first.
5. **Test with npm and with pnpm**, on the Node version that the branch README names: create a project
   from your branch, install, build, and start the local server.

   ```bash
   spfx create --local-source ./templates --template webpart-react --component-name "Hello World" --target-dir ../test-project
   ```

   [Test with npm and pnpm](MAINTAINERS.md#test-with-npm-and-pnpm) describes the tool that does this for
   all templates of a version.
6. **Edit `README.md` on the branch:** under "What was changed", say which templates, why, and what the
   change is. The README of [1.24.1](https://github.com/DonKirkham/spfx-cli-templates/tree/version/1.24.1#what-was-changed)
   shows the form.
7. **Open the pull request against the version's branch**, not against `main`. Say what you tested: the
   Node version, npm and pnpm with their versions, and the templates.

## A pull request

- **A maintainer approves and merges it.** Nobody else can push to `main` or to a version branch.
- **Keep it to one subject**, and say why the change is needed.
- **No file names with spaces.** Use hyphens.

## License

A contribution to the tools, the documents or the fixes is under the MIT license of this repo: see
[LICENSE](LICENSE). The templates themselves are Microsoft's work, as the
[README](README.md#license) explains.
