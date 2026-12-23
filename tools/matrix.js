// Which generator invocations produce which template, per SPFx minor version.
// `args` are passed to `yo @microsoft/sharepoint`; `category` is the spfx-cli template category.
'use strict';

const HEFT_ERA_NAMES = [
  { name: 'webpart-minimal', category: 'webpart', args: ['--component-type', 'webpart', '--framework', 'minimal'] },
  { name: 'webpart-noframework', category: 'webpart', args: ['--component-type', 'webpart', '--framework', 'none'] },
  { name: 'webpart-react', category: 'webpart', args: ['--component-type', 'webpart', '--framework', 'react'] },
  { name: 'extension-application-customizer', category: 'extension', args: ['--component-type', 'extension', '--extension-type', 'ApplicationCustomizer'] },
  { name: 'extension-listviewcommandset', category: 'extension', args: ['--component-type', 'extension', '--extension-type', 'ListViewCommandSet'] },
  { name: 'extension-search-query-modifier', category: 'extension', args: ['--component-type', 'extension', '--extension-type', 'SearchQueryModifier'] },
  { name: 'extension-fieldcustomizer-minimal', category: 'extension', args: ['--component-type', 'extension', '--extension-type', 'FieldCustomizer', '--framework', 'minimal'] },
  { name: 'extension-fieldcustomizer-noframework', category: 'extension', args: ['--component-type', 'extension', '--extension-type', 'FieldCustomizer', '--framework', 'none'] },
  { name: 'extension-fieldcustomizer-react', category: 'extension', args: ['--component-type', 'extension', '--extension-type', 'FieldCustomizer', '--framework', 'react'] },
  { name: 'extension-formcustomizer-noframework', category: 'extension', args: ['--component-type', 'extension', '--extension-type', 'FormCustomizer', '--framework', 'none'] },
  { name: 'extension-formcustomizer-react', category: 'extension', args: ['--component-type', 'extension', '--extension-type', 'FormCustomizer', '--framework', 'react'] },
  { name: 'library', category: 'library', args: ['--component-type', 'library'] },
  { name: 'ace-generic-card', category: 'ace', args: ['--component-type', 'adaptiveCardExtension', '--aceTemplateType', 'Generic'] },
  { name: 'ace-search-card', category: 'ace', args: ['--component-type', 'adaptiveCardExtension', '--aceTemplateType', 'Search'] },
  { name: 'ace-data-visualization', category: 'ace', args: ['--component-type', 'adaptiveCardExtension', '--aceTemplateType', 'DataVisualization'] }
];

module.exports = {
  // Node version (fnm) each generator runs under, and yo major version it needs.
  '1.21': { node: '22', yo: '5', templates: HEFT_ERA_NAMES }
};
