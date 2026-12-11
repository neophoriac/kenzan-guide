// Restaurant menus: replaces the Requirement cell of each conditional order with a
// checklist from data/requirements/restaurant.json. The save reader
// (src/tracker/save-requirement-checks.js) evaluates the same item keys, and
// src/requirements/checklist-marks.js marks them (source "restaurant").
const assert = require('node:assert/strict');
const registry = require('../../data/requirements/restaurant.json');
const { entryRequirements } = require('../requirements/entry-requirements.cjs');

const requirements = entryRequirements('restaurant', registry);
const names = { 'ultimate-fried-udon': 'Ultimate Fried Udon' };

function withRestaurantRequirements(html) {
  for (const { key, cell } of registry.entries) {
    const name = names[key];
    assert(name, `Unknown restaurant order ${key}`);
    const before = `<th scope="row">${name}</th><td>`;
    const row = html.match(new RegExp(`${before}([^<]*)</td><td>${cell.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</td>`));
    assert(row, `The Requirement cell of ${key} changed; regenerate data/requirements/restaurant.json`);
    assert.equal(html.split(row[0]).length, 2, `Expected one ${name} row`);
    html = html.replace(row[0], `${before}${row[1]}</td><td class="requirements-cell" data-checklist-live>${requirements.render(key, name)}</td>`);
  }
  return html;
}

module.exports = { withRestaurantRequirements };
