// Which generator invocations produce which template, per SPFx version.
// Keys are full versions (X.Y.Z); a version that is not listed has no entry, even if another patch
// of the same minor version does.
//
// node:        Node version the generator runs under (must be installed in fnm).
// yo:          yo version compatible with that generator's yeoman-generator dependency.
// optionStyle: 'kebab' (--component-name) or 'camel' (--componentName); the generator changed.
// extraArgs:   arguments needed to stop the generator from prompting.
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

module.exports = {
  '1.21.1': {
    node: '22.23.3', yo: '5', optionStyle: 'kebab', extraArgs: [],
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY,
      ace('generic-card', 'Generic'), ace('search-card', 'Search'), ace('data-visualization', 'DataVisualization')]
  },
  '1.15.2': {
    node: '16.20.1', yo: '4.3.1', optionStyle: 'kebab', extraArgs: [],
    templates: [...WEBPARTS_MODERN, ...EXTENSIONS_MODERN, LIBRARY,
      ace('generic-card', 'Basic'), ace('generic-image-card', 'Image'), ace('generic-primarytext-card', 'PrimaryText')]
  },
  '1.4.1': {
    node: '10.24.1', yo: '2.0.6', optionStyle: 'camel', extraArgs: ['--no-skipFeatureDeployment'],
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
