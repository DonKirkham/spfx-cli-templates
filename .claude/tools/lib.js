'use strict';

// The pnpm major to use on a Node major: always the newest pnpm that runs on that Node. From the
// `engines.node` of each pnpm major: 11 needs Node 22.13, 10 and 9 need 18.12, 8 needs 16.14,
// 7 needs 14.6, 6 needs 12.17, 5 and 4 need 10, 3 needs 8.15, 2 needs 6. When a new pnpm major comes
// out, add it here: `npm view pnpm@<major> engines.node`.
const pnpmMajorFor = (node) => (node >= 22 ? 11 : node >= 18 ? 10 : node >= 16 ? 8 : node >= 14 ? 7 : node >= 12 ? 6 : node >= 10 ? 5 : node >= 8 ? 3 : 2);

module.exports = { pnpmMajorFor };
