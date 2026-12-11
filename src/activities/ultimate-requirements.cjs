// Ultimate Match unlocks: replaces each match's Unlock cell with a requirement
// checklist from data/requirements/ultimate.json, and adds the System save
// status line. The save reader (src/tracker/save-requirement-checks.js)
// evaluates the same item keys from the system save, and
// src/requirements/checklist-marks.js marks them (source "ultimate").
const assert = require('node:assert/strict');
const registry = require('../../data/requirements/ultimate.json');
const { requirementItem, requirementList, requirementSnapshot } = require('../requirements/checklist-markup.cjs');
const { linkedText } = require('../requirements/entry-requirements.cjs');
const firstGroup = '<details class="collectible-group" id="ultimate-melee">';

function withUltimateRequirements(html) {
  assert.equal(registry.save, 'system', 'Ultimate Match checks read the system save');
  for (const { key, cell, items } of registry.entries) {
    const row = html.match(new RegExp(`(<tr id="ultimate-${key}"><th scope="row">([^<]*)</th><td>[\\s\\S]*?</td>)<td>([^<]*)</td>`));
    assert(row, `Missing Ultimate Match row ${key}`);
    assert.equal(row[3], cell, `The Unlock cell of ${key} changed; regenerate data/requirements/ultimate.json`);
    const list = requirementList(items.map(item => requirementItem('ultimate', `${key}-${item.id}`, linkedText(item.text))),
      { label: `${row[2]} unlock requirements` });
    html = html.replace(row[0], `${row[1]}<td class="requirements-cell" data-checklist-live>${list}</td>`);
  }
  assert.equal(html.split(firstGroup).length, 2, 'Expected one Melee group');
  return html.replace(firstGroup, `${requirementSnapshot('ultimate', 'each match’s unlock requirements', { save: 'system' })}\n  ${firstGroup}`);
}

module.exports = { withUltimateRequirements };
