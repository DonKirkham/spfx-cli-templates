// Which generator invocations produce which template, per SPFx version.
// Keys are full versions (X.Y.Z); a version that is not listed has no entry, even if another patch
// of the same minor version does.
//
// node:        Node version the generator runs under (must be installed in fnm).
// yo:          yo version compatible with that generator's yeoman-generator dependency.
// optionStyle: 'kebab' (--component-name) or 'camel' (--componentName); the generator changed.
// extraArgs:   arguments needed to stop the generator from prompting.
// engines:     engines.node for the template's package.json: the Node range that SPFx version
//              supports. It replaces whatever the generator wrote, or is added if it wrote none.
// pins:        devDependencies to add or override, where a current install of the generator's own
//              set no longer builds. A new one goes in front of the entry named by `before`.
// templates:   name and category for spfx-cli, and the generator answers that produce it.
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

const ACES_MODERN = [ace('generic-card', 'Generic'), ace('search-card', 'Search'), ace('data-visualization', 'DataVisualization')];
// 1.18 has the Generic and Search cards but not yet the data visualization card.
const ACES_1_18 = [ace('generic-card', 'Generic'), ace('search-card', 'Search')];
// Up to 1.17 the generator offered three card views instead.
const ACES_CARD_VIEWS = [ace('generic-card', 'Basic'), ace('generic-image-card', 'Image'), ace('generic-primarytext-card', 'PrimaryText')];

module.exports = {
  // From 1.22.0 the generator scaffolds Heft tooling unless given --use-gulp. These are the Heft
  // solutions, its default.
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
  }
};
