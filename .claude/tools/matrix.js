// Which generator invocations produce which template, per SPFx version.
// Keys are full versions (X.Y.Z); a version that is not listed has no entry, even if another patch
// of the same minor version does.
//
// node:        Node version the generator runs under (must be installed in fnm).
// yo:          yo version compatible with that generator's yeoman-generator dependency.
// optionStyle: 'kebab' (--component-name) or 'camel' (--componentName); the generator changed.
// extraArgs:   arguments needed to stop the generator from prompting.
// currentFolder: run the generator inside the solution folder instead of passing the solution
//              name, for a generator that mishandles the name as an option.
// engines:     engines.node for the template's package.json: the Node range that SPFx version
//              supports. It replaces whatever the generator wrote, or is added if it wrote none.
// pins:        devDependencies to add or override, where a current install of the generator's own
//              set no longer builds. A new one goes in front of the entry named by `before`.
// templates:   name and category for spfx-cli, and the generator answers that produce it. A template
//              may carry its own `engines`, where it targets an older SPFx than the generator's.
'use strict';

const t = (name, category, answers) => ({ name, category, answers });
const webpart = (framework, suffix) => t(`webpart-${suffix}`, 'webpart', { componentType: 'webpart', framework });
const extension = (name, extensionType, framework) =>
  t(`extension-${name}`, 'extension', { componentType: 'extension', extensionType, ...(framework ? { framework } : {}) });
const ace = (name, aceTemplateType) => t(`ace-${name}`, 'ace', { componentType: 'adaptiveCardExtension', aceTemplateType });

const WEBPARTS_MODERN = [webpart('minimal', 'minimal'), webpart('none', 'noframework'), webpart('react', 'react')];
const EXTENSIONS_MODERN = [
  extension('application-customizer', 'ApplicationCustomizer'),
  extension('listviewcommandset', 'ListViewCommandSet'),
  extension('search-query-modifier', 'SearchQueryModifier'),
  extension('fieldcustomizer-minimal', 'FieldCustomizer', 'minimal'),
  extension('fieldcustomizer-noframework', 'FieldCustomizer', 'none'),
  extension('fieldcustomizer-react', 'FieldCustomizer', 'react'),
  extension('formcustomizer-noframework', 'FormCustomizer', 'none'),
  extension('formcustomizer-react', 'FormCustomizer', 'react')
];
const LIBRARY = t('library', 'library', { componentType: 'library' });

// Before 1.13 the generator could also target SharePoint 2016 (`onprem`) and SharePoint 2019
// (`onprem19`). Those solutions use the SPFx 1.1.0 and 1.4.1 packages, whatever the generator's
// version: a different dependency set, so separate templates, with the Node range of that SPFx.
const ENGINES_ONPREM = '>=6.9.1 <7.0.0';
const ENGINES_ONPREM19 = '>=6.9.1 <7.0.0 || >=8.9.4 <9.0.0';
const onprem = (tpl) => ({ ...tpl, name: `${tpl.name}-onprem`, answers: { ...tpl.answers, environment: 'onprem' }, engines: ENGINES_ONPREM });
const onprem19 = (tpl) => ({ ...tpl, name: `${tpl.name}-onprem19`, answers: { ...tpl.answers, environment: 'onprem19' }, engines: ENGINES_ONPREM19 });
const WEBPARTS_CLASSIC = [webpart('none', 'noframework'), webpart('react', 'react')];
const KNOCKOUT = webpart('knockout', 'knockout');
const EXTENSIONS_CLASSIC = [
  extension('application-customizer', 'ApplicationCustomizer'),
  extension('listviewcommandset', 'ListViewCommandSet'),
  extension('fieldcustomizer-noframework', 'FieldCustomizer', 'none'),
  extension('fieldcustomizer-react', 'FieldCustomizer', 'react')
];
const SEARCH_QUERY_MODIFIER = extension('search-query-modifier', 'SearchQueryModifier');
// What the generators from 1.8.2 to 1.12.1 offer for the two on-premises targets: web parts for
// both, extensions for SharePoint 2019 only.
const onPremTemplates = (webparts, extensions = EXTENSIONS_CLASSIC) => [...webparts.map(onprem), ...webparts.map(onprem19), ...extensions.map(onprem19)];
// The 1.12 generators fail on a SharePoint 2019 command set: their package lacks its template files.
const EXTENSIONS_1_12_ONPREM19 = EXTENSIONS_CLASSIC.filter((e) => e.answers.extensionType !== 'ListViewCommandSet');

const ACES_MODERN = [ace('generic-card', 'Generic'), ace('search-card', 'Search'), ace('data-visualization', 'DataVisualization')];
// 1.18 has the Generic and Search cards but not yet the data visualization card.
const ACES_1_18 = [ace('generic-card', 'Generic'), ace('search-card', 'Search')];
// Up to 1.17 the generator offered three card views instead.
const ACES_CARD_VIEWS = [ace('generic-card', 'Basic'), ace('generic-image-card', 'Image'), ace('generic-primarytext-card', 'PrimaryText')];

module.exports = {
  // From 1.22.0 the generator scaffolds Heft tooling unless given --use-gulp. These are the Heft
  // solutions, its default.
  '1.24.0': {
    node: '22.24.0', yo: '5', optionStyle: 'kebab', extraArgs: [],
    engines: '>=18.17.1 <19.0.0 || >=22.14.0 <23.0.0 || >=24.0.0 <25.0.0 || >=26.0.0 <27.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_MODERN,
      t('copilot-component-minimal', 'copilot', { componentType: 'copilotComponent', framework: 'minimal' }),
      t('copilot-component-noframework', 'copilot', { componentType: 'copilotComponent', framework: 'none' }),
      t('copilot-component-react', 'copilot', { componentType: 'copilotComponent', framework: 'react' })]
  },
  '1.23.2': {
    node: '22.24.0', yo: '5', optionStyle: 'kebab', extraArgs: [],
    engines: '>=22.14.0 < 23.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_MODERN]
  },
  '1.23.1': {
    node: '22.24.0', yo: '5', optionStyle: 'kebab', extraArgs: [],
    engines: '>=22.14.0 < 23.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_MODERN]
  },
  '1.23.0': {
    node: '22.24.0', yo: '5', optionStyle: 'kebab', extraArgs: [],
    engines: '>=22.14.0 < 23.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_MODERN]
  },
  '1.22.2': {
    node: '22.24.0', yo: '5', optionStyle: 'kebab', extraArgs: [],
    engines: '>=22.14.0 < 23.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_MODERN]
  },
  '1.22.1': {
    node: '22.24.0', yo: '5', optionStyle: 'kebab', extraArgs: [],
    engines: '>=22.14.0 < 23.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_MODERN]
  },
  '1.22.0': {
    node: '22.24.0', yo: '5', optionStyle: 'kebab', extraArgs: [],
    engines: '>=22.14.0 < 23.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_MODERN]
  },
  '1.21.1': {
    node: '22.24.0', yo: '5', optionStyle: 'kebab', extraArgs: [],
    engines: '>=22.14.0 < 23.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_MODERN]
  },
  '1.21.0': {
    node: '22.24.0', yo: '5', optionStyle: 'kebab', extraArgs: [],
    engines: '>=22.14.0 < 23.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_MODERN]
  },
  '1.20.0': {
    node: '18.20.8', yo: '5', optionStyle: 'kebab', extraArgs: [],
    engines: '>=18.17.1 <19.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_MODERN]
  },
  '1.19.0': {
    node: '18.20.8', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=18.17.1 <19.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_MODERN]
  },
  '1.18.2': {
    node: '18.20.8', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=18.17.1 <19.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_1_18]
  },
  '1.18.1': {
    node: '18.20.8', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=18.17.1 <19.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_1_18]
  },
  // The 1.18.0 generator also runs under Node 16; Node 18 is what the later 1.18 patches need.
  '1.18.0': {
    node: '18.20.8', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=16.13.0 <17.0.0 || >=18.17.1 <19.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_1_18]
  },
  '1.17.4': {
    node: '16.20.2', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0 || >=16.13.0 <17.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_CARD_VIEWS]
  },
  '1.17.3': {
    node: '16.20.2', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0 || >=16.13.0 <17.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_CARD_VIEWS]
  },
  '1.17.2': {
    node: '16.20.2', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0 || >=16.13.0 <17.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_CARD_VIEWS]
  },
  '1.17.1': {
    node: '16.20.2', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0 || >=16.13.0 <17.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_CARD_VIEWS]
  },
  '1.17.0': {
    node: '16.20.2', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0 || >=16.13.0 <17.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_CARD_VIEWS]
  },
  '1.16.1': {
    node: '16.20.2', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0 || >=16.13.0 <17.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_CARD_VIEWS]
  },
  '1.16.0': {
    node: '16.20.2', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0 || >=16.13.0 <17.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_CARD_VIEWS]
  },
  '1.15.2': {
    node: '16.20.2', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0 || >=16.13.0 <17.0.0',
    // Without it npm also installs a newer eslint, and the lint step crashes in getFirstToken.
    pins: [{ name: 'eslint', version: '8.7.0', before: 'gulp' }],
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_CARD_VIEWS]
  },
  '1.15.0': {
    node: '16.20.2', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0 || >=16.13.0 <17.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY, ...ACES_CARD_VIEWS]
  },
  // 1.14 has the minimal web part and field customizer, but not yet the form customizer.
  '1.14.0': {
    node: '14.21.3', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0',
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN.filter((e) => e.answers.extensionType !== 'FormCustomizer'), LIBRARY, ...ACES_CARD_VIEWS]
  },
  // Up to 1.13.1 the generator asks two more questions, answered here with their defaults.
  '1.13.1': {
    node: '14.21.3', yo: '4.3.1', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment', '--no-is-domain-isolated'],
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0',
    templates: [...WEBPARTS_CLASSIC, ...EXTENSIONS_CLASSIC, SEARCH_QUERY_MODIFIER, LIBRARY, ...ACES_CARD_VIEWS]
  },
  // Given --solution-name, the 1.13.0 generator writes the component beside the solution folder
  // instead of inside it and leaves its dependencies out of package.json. 1.13.1 fixed that.
  '1.13.0': {
    node: '14.21.3', yo: '4.3.1', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment', '--no-is-domain-isolated'],
    currentFolder: true,
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0',
    templates: [...WEBPARTS_CLASSIC, ...EXTENSIONS_CLASSIC, SEARCH_QUERY_MODIFIER, LIBRARY, ...ACES_CARD_VIEWS]
  },
  '1.12.1': {
    node: '14.21.3', yo: '3.1.1', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment', '--no-is-domain-isolated'],
    engines: '>=12.13.0 <13.0.0 || >=14.15.0 <15.0.0',
    templates: [...WEBPARTS_CLASSIC, ...EXTENSIONS_CLASSIC, SEARCH_QUERY_MODIFIER, LIBRARY, ...onPremTemplates(WEBPARTS_CLASSIC, EXTENSIONS_1_12_ONPREM19)]
  },
  // From here down no package declares a Node range, so `engines` follows Microsoft's
  // compatibility table, with the first LTS release of each major version.
  '1.12.0': {
    node: '12.22.12', yo: '3.1.1', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment', '--no-is-domain-isolated'],
    engines: '>=10.13.0 <11.0.0 || >=12.13.0 <13.0.0',
    templates: [...WEBPARTS_CLASSIC, ...EXTENSIONS_CLASSIC, SEARCH_QUERY_MODIFIER, LIBRARY, ...onPremTemplates(WEBPARTS_CLASSIC, EXTENSIONS_1_12_ONPREM19)]
  },
  '1.11.0': {
    node: '10.24.1', yo: '3.1.1', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment', '--no-is-domain-isolated'],
    engines: '>=10.13.0 <11.0.0',
    templates: [...WEBPARTS_CLASSIC, ...EXTENSIONS_CLASSIC, SEARCH_QUERY_MODIFIER, LIBRARY, ...onPremTemplates(WEBPARTS_CLASSIC)]
  },
  '1.10.0': {
    node: '10.24.1', yo: '3.1.1', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment', '--no-is-domain-isolated'],
    engines: '>=8.9.4 <9.0.0 || >=10.13.0 <11.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, SEARCH_QUERY_MODIFIER, LIBRARY, ...onPremTemplates([...WEBPARTS_CLASSIC, KNOCKOUT])]
  },
  '1.9.1': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment', '--no-is-domain-isolated'],
    engines: '>=8.9.4 <9.0.0 || >=10.13.0 <11.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, LIBRARY, ...onPremTemplates([...WEBPARTS_CLASSIC, KNOCKOUT])]
  },
  // The 1.8.2 generator only creates a library with --plusbeta, on the beta packages.
  '1.8.2': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment', '--no-is-domain-isolated'],
    engines: '>=8.9.4 <9.0.0 || >=10.13.0 <11.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...onPremTemplates([...WEBPARTS_CLASSIC, KNOCKOUT])]
  },
  // As on 1.8.2, the 1.8 generators only create a library on the beta packages.
  '1.8.1': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment', '--no-is-domain-isolated'],
    engines: '>=8.9.4 <9.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...onPremTemplates([...WEBPARTS_CLASSIC, KNOCKOUT])]
  },
  '1.8.0': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment', '--no-is-domain-isolated'],
    engines: '>=8.9.4 <9.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...onPremTemplates([...WEBPARTS_CLASSIC, KNOCKOUT])]
  },
  '1.7.1': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment', '--no-is-domain-isolated'],
    engines: '>=8.9.4 <9.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...onPremTemplates([...WEBPARTS_CLASSIC, KNOCKOUT])]
  },
  '1.7.0': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment', '--no-is-domain-isolated'],
    engines: '>=8.9.4 <9.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...onPremTemplates([...WEBPARTS_CLASSIC, KNOCKOUT])]
  },
  // Before 1.7 the only on-premises target is SharePoint 2016.
  '1.6.0': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment'],
    engines: '>=6.9.1 <7.0.0 || >=8.9.4 <9.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...[...WEBPARTS_CLASSIC, KNOCKOUT].map(onprem)]
  },
  '1.5.1': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment'],
    engines: '>=6.9.1 <7.0.0 || >=8.9.4 <9.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...[...WEBPARTS_CLASSIC, KNOCKOUT].map(onprem)]
  },
  '1.5.0': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'kebab', extraArgs: ['--no-skip-feature-deployment'],
    engines: '>=6.9.1 <7.0.0 || >=8.9.4 <9.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...[...WEBPARTS_CLASSIC, KNOCKOUT].map(onprem)]
  },
  '1.4.1': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: ['--no-skipFeatureDeployment'],
    engines: '>=6.9.1 <7.0.0 || >=8.9.4 <9.0.0',
    templates: [
      webpart('none', 'noframework'), webpart('react', 'react'), webpart('knockout', 'knockout'),
      extension('application-customizer', 'ApplicationCustomizer'),
      extension('listviewcommandset', 'ListViewCommandSet'),
      extension('fieldcustomizer-noframework', 'FieldCustomizer', 'none'),
      extension('fieldcustomizer-react', 'FieldCustomizer', 'react'),
      // SharePoint 2016 on-premises: a different dependency set, so separate templates.
      t('webpart-noframework-onprem', 'webpart', { componentType: 'webpart', framework: 'none', environment: 'onprem' }),
      t('webpart-react-onprem', 'webpart', { componentType: 'webpart', framework: 'react', environment: 'onprem' }),
      t('webpart-knockout-onprem', 'webpart', { componentType: 'webpart', framework: 'knockout', environment: 'onprem' })
    ]
  },
  '1.4.0': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: ['--no-skipFeatureDeployment'],
    engines: '>=6.9.1 <7.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...[...WEBPARTS_CLASSIC, KNOCKOUT].map(onprem)]
  },
  '1.3.4': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: ['--no-skipFeatureDeployment'],
    engines: '>=6.9.1 <7.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...[...WEBPARTS_CLASSIC, KNOCKOUT].map(onprem)]
  },
  '1.3.2': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: ['--no-skipFeatureDeployment'],
    engines: '>=6.9.1 <7.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...[...WEBPARTS_CLASSIC, KNOCKOUT].map(onprem)]
  },
  '1.3.1': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: ['--no-skipFeatureDeployment'],
    engines: '>=6.9.1 <7.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...[...WEBPARTS_CLASSIC, KNOCKOUT].map(onprem)]
  },
  '1.3.0': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: ['--no-skipFeatureDeployment'],
    engines: '>=6.9.1 <7.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC, ...[...WEBPARTS_CLASSIC, KNOCKOUT].map(onprem)]
  },
  // Up to 1.2.0 the generator creates for SharePoint Online whatever environment it is given, so
  // there are no on-premises templates. Extensions are still a preview here.
  '1.2.0': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: ['--no-skipFeatureDeployment'],
    engines: '>=6.9.1 <7.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC]
  },
  // The 1.1 generators always write into the current folder.
  '1.1.3': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: ['--no-skipFeatureDeployment'],
    currentFolder: true,
    engines: '>=6.9.1 <7.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT, ...EXTENSIONS_CLASSIC]
  },
  // 1.1.1 and 1.1.0 only create an extension by prompting for its type, and fail on the React ones.
  '1.1.1': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: ['--no-skipFeatureDeployment'],
    currentFolder: true,
    engines: '>=6.9.1 <7.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT]
  },
  '1.1.0': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: ['--no-skipFeatureDeployment'],
    currentFolder: true,
    engines: '>=6.9.1 <7.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT]
  },
  // 1.0 creates web parts only, and for SharePoint Online only.
  '1.0.2': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: [],
    engines: '>=6.9.1 <7.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT]
  },
  '1.0.1': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: [],
    engines: '>=6.9.1 <7.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT]
  },
  '1.0.0': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: [],
    engines: '>=6.9.1 <7.0.0',
    templates: [...WEBPARTS_CLASSIC, KNOCKOUT]
  }
};
