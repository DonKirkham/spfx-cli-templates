# SPFx 1.24.0 original templates, from the Yeoman generator

Templates for [`@microsoft/spfx-cli`](https://www.npmjs.com/package/@microsoft/spfx-cli), made from the output of Microsoft's Yeoman generator, `@microsoft/generator-sharepoint@1.24.0`. A project created from one of them has the files that the generator creates for the same answers.

- **These are the original templates.** Nothing was changed to make an install or a build work.
- **They have not been tested** with npm or pnpm.
- **`--spfx-version` does not reach this branch**, because the CLI only looks under `version/`. Use a clone with `--local-source`:

```bash
git clone --branch version2/1.24.0 https://github.com/DonKirkham/spfx-cli-templates
spfx create --local-source spfx-cli-templates/templates --template webpart-react --library-name my-solution --component-name "Hello World"
```

## Templates

- `ace-data-visualization`
- `ace-generic-card`
- `ace-search-card`
- `copilot-component-minimal`
- `copilot-component-noframework`
- `copilot-component-react`
- `extension-application-customizer`
- `extension-fieldcustomizer-minimal`
- `extension-fieldcustomizer-noframework`
- `extension-fieldcustomizer-react`
- `extension-formcustomizer-noframework`
- `extension-formcustomizer-react`
- `extension-listviewcommandset`
- `extension-search-query-modifier`
- `library`
- `webpart-minimal`
- `webpart-noframework`
- `webpart-react`

## Examples

`examples/` has the project that each template gives, one folder per template, as Microsoft's repo has. They were created with the inputs of Microsoft's own template test, and with `SPFX_CI_MODE=1`, so that the GUIDs are the same on every run. A change to a template shows up there as a change to a project.

## Where they come from

Each template was made from two runs of the generator with unrelated answers, and then checked: `spfx create` with the same answers gives the generator's files, byte for byte, but for the GUIDs and `.yo-rc.json`. [docs/HowWeBuiltThis.md](https://github.com/DonKirkham/spfx-cli-templates/blob/main/docs/HowWeBuiltThis.md) describes the method.
