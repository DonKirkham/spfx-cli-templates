// Two input sets with nothing in common. Text that differs between the two generator runs is
// parameter-derived; text that is identical is literal. Values are chosen so that no casing of
// one parameter is a substring of another parameter or of likely boilerplate.
'use strict';
exports.INPUT_SETS = {
  a: { solutionName: 'alpha-solution-one', componentName: 'Zeta Quark', componentDescription: 'First sample description text' },
  b: { solutionName: 'beta-solution-two', componentName: 'Omega Flux Nine', componentDescription: 'Second sample description text' }
};
