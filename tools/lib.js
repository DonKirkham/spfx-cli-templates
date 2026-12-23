'use strict';
const fs = require('fs');
const path = require('path');

const GUID_RE = /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/g;
// Generator bookkeeping and CLI bookkeeping: not part of the project a user builds.
const SKIPPED_FILES = new Set(['.yo-rc.json', '.spfx-scaffold.jsonl']);

function walk(root, dir = root, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(root, p, out);
    else if (!SKIPPED_FILES.has(e.name)) out.push(path.relative(root, p).split(path.sep).join('/'));
  }
  return out.sort();
}

function isBinary(buf) {
  return buf.subarray(0, 8000).includes(0);
}

function guidsIn(root) {
  const found = new Set();
  for (const rel of walk(root)) {
    for (const m of rel.match(GUID_RE) || []) found.add(m.toLowerCase());
    const buf = fs.readFileSync(path.join(root, rel));
    if (!isBinary(buf)) for (const m of buf.toString('utf8').match(GUID_RE) || []) found.add(m.toLowerCase());
  }
  return found;
}

/**
 * Finds the three GUIDs the CLI knows how to generate, by where they sit in a scaffolded project.
 */
function readKnownGuids(root) {
  const ids = {};
  const solution = JSON.parse(fs.readFileSync(path.join(root, 'config/package-solution.json'), 'utf8')).solution;
  ids.solutionId = solution.id.toLowerCase();
  if (solution.features && solution.features[0]) ids.featureId = solution.features[0].id.toLowerCase();
  const manifests = walk(root).filter((f) => f.endsWith('.manifest.json'));
  if (manifests.length !== 1) throw new Error(`Expected one component manifest in ${root}, found ${manifests.length}`);
  // Manifests contain comments, so read the id with a pattern, not a JSON parser.
  const m = fs.readFileSync(path.join(root, manifests[0]), 'utf8').match(/"id":\s*"([0-9a-fA-F-]{36})"/);
  ids.componentId = m[1].toLowerCase();
  return ids;
}

function casings(componentName) {
  const words = componentName.split(/\s+/);
  const pascal = words.map((w) => w[0].toUpperCase() + w.slice(1)).join('');
  return {
    raw: componentName,
    pascal,
    camel: pascal[0].toLowerCase() + pascal.slice(1),
    hyphen: words.map((w) => w.toLowerCase()).join('-')
  };
}

// The matrix entry for a full SPFx version (X.Y.Z). A two-part version is rejected, not guessed at.
function configFor(version) {
  if (!/^\d+\.\d+\.\d+$/.test(version || '')) throw new Error(`Expected a full SPFx version X.Y.Z, got "${version}"`);
  const config = require('./matrix')[version];
  if (!config) throw new Error(`No matrix entry for ${version}`);
  return config;
}

module.exports = { GUID_RE, walk, isBinary, guidsIn, readKnownGuids, casings, configFor };
