// Sideshow tickets: replaces each show's Orders needed cell with a meal-count
// checklist from data/requirements/sideshows.json, and adds the save status line.
// The save reader (src/tracker/save-requirement-checks.js) evaluates the same item
// keys, and src/requirements/checklist-marks.js marks them (source "sideshows").
const assert = require('node:assert/strict');
const registry = require('../../data/requirements/sideshows.json');
const { requirementSnapshot } = require('../requirements/checklist-markup.cjs');
const { entryRequirements } = require('../requirements/entry-requirements.cjs');

const requirements = entryRequirements('sideshows', registry);
const group = '<details class="collectible-group" id="sideshow-checklist">';

function withSideshowRequirements(html) {
  for (const { key, cell } of registry.entries) {
    const row = html.match(new RegExp(`(<tr id="manual-sideDone-sideshow-viewed-${key}"><th scope="row">([^<]*)</th><td>[^<]*</td>)<td>([^<]*)</td>`));
    assert(row, `Missing sideshow row ${key}`);
    assert.equal(row[3], cell, `The Orders needed cell of ${key} changed; regenerate data/requirements/sideshows.json`);
    html = html.replace(row[0], `${row[1]}<td class="requirements-cell" data-checklist-live>${requirements.render(key, `${row[2]} ticket`)}</td>`);
  }
  assert.equal(html.split(group).length, 2, 'Expected one sideshow table');
  return html.replace(group, `${requirementSnapshot('sideshows', 'your meal counts')}\n  ${group}`);
}

module.exports = { withSideshowRequirements };
