// Coliseum fighter appearance requirements and tournament unlocks: renders each
// fighter's requirement cell and each tournament's unlock list from
// data/activities/coliseum-requirements.json. The save reader
// (src/tracker/save-coliseum-requirements.js) evaluates the same item IDs, and
// src/requirements/checklist-marks.js marks them (source "coliseum").
const assert = require('node:assert/strict');
const registry = require('../../data/activities/coliseum-requirements.json');
const { escape, requirementItem, requirementNote, requirementList } = require('../requirements/checklist-markup.cjs');

const letters = 'ABCDEFGHIJKL';
const join = names => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
// {A}–{L} in item text links that tournament's row.
const itemText = text => escape(text).replace(/\{([A-L])\}/g, (_, letter) =>
  `<a href="#coliseum-tournament-${letter}">${escape(registry.tournaments[letters.indexOf(letter)])} Tournament</a>`);

function renderItem(owner, item) {
  return requirementItem('coliseum', `${owner}-${item.id}`, itemText(item.text), { link: item.link });
}

// Requirements that apply in every tournament the fighter enters stay unlabelled.
function renderRequirements(entry, listed) {
  const everywhere = group => group.tournaments.length === listed.size && group.tournaments.every(t => listed.has(t));
  const groups = [...entry.groups].sort((a, b) => Number(everywhere(b)) - Number(everywhere(a)));
  const lists = groups.map((group, index) => {
    for (const t of group.tournaments) assert(listed.has(t), `${entry.name}: requirement for unlisted tournament ${letters[t]}`);
    const items = group.items.map(item => renderItem(entry.fighter, item));
    if (everywhere(group)) return requirementList(items);
    const label = `coliseum-requirements-${entry.fighter}-${index}`;
    return `<p class="requirements-label" id="${label}">${escape(join(group.tournaments.map(t => registry.tournaments[t])))}</p>`
      + requirementList(items, { labelledBy: label });
  });
  const note = entry.note ? requirementNote(escape(entry.note.text), { source: 'coliseum', key: `${entry.fighter}-note` }) : '';
  return lists.join('') + note;
}

// Fills each <td data-coliseum-requirements="N"></td> in the Fighters table.
function withColiseumRequirements(html) {
  const entries = new Map(registry.fighters.map(entry => [entry.fighter, entry]));
  const section = /(<details\b[^>]*\bid="coliseum-fighters"[^>]*>)([\s\S]*?)(<\/details>)/;
  const seen = new Set();
  const output = html.replace(section, (_, start, body, end) =>
    start + body.replace(/<tr>[\s\S]*?<\/tr>/g, row => {
      const cell = row.match(/<td data-coliseum-requirements="(\d+)"><\/td>/);
      if (!cell) return row;
      const fighter = Number(cell[1]);
      const entry = entries.get(fighter);
      assert(entry, `No Coliseum requirements for fighter ${fighter}`);
      assert.match(row, new RegExp(`data-coliseum-done="fighter-${fighter}"`), `Requirement cell ${fighter} is in another fighter's row`);
      assert(!seen.has(fighter), `Duplicate Coliseum requirements for fighter ${fighter}`);
      seen.add(fighter);
      const listed = new Set([...row.matchAll(/href="#coliseum-tournament-([A-L])"/g)].map(([, letter]) => letters.indexOf(letter)));
      // Live like the other save-driven cells, so the marks survive deferred table bodies.
      return row.replace(cell[0], `<td class="requirements-cell" data-checklist-live>${renderRequirements(entry, listed)}</td>`);
    }) + end);
  assert.deepEqual([...seen].sort((a, b) => a - b), [...entries.keys()].sort((a, b) => a - b), 'Coliseum requirement cells and data differ');
  return output;
}

// Inserts each tournament's unlock list after the First window line of
// <td data-coliseum-unlocks="X"> in the Tournaments table.
function withColiseumUnlocks(html) {
  const unlocks = new Map((registry.unlocks ?? []).map(entry => [letters[entry.tournament], entry]));
  const section = /(<details\b[^>]*\bid="coliseum-tournaments"[^>]*>)([\s\S]*?)(<\/details>\s*<details)/;
  const seen = new Set();
  const output = html.replace(section, (_, start, body, end) =>
    start + body.replace(/<tr id="coliseum-tournament-([A-L])" data-coliseum-window="([^"]+)">[\s\S]*?<\/tr>/g, (row, letter, window) => {
      const cell = row.match(/<td data-coliseum-unlocks="([A-L])">(<strong>First window ([^<]+)<\/strong>)/);
      assert(cell, `Tournament ${letter} has no unlock cell`);
      assert.equal(cell[1], letter, `Unlock cell ${cell[1]} is in tournament ${letter}'s row`);
      assert.equal(cell[3], window, `Tournament ${letter} shows a different first window`);
      assert(!seen.has(letter), `Duplicate unlock cell for tournament ${letter}`);
      seen.add(letter);
      const entry = unlocks.get(letter);
      assert(entry, `No unlock requirements for tournament ${letter}`);
      const items = entry.items.map(item => renderItem(`tournament-${letter}`, item));
      // Live like the other save-driven cells, so the marks survive deferred table bodies.
      return row.replace(cell[0], `<td class="requirements-cell" data-checklist-live>${cell[2]}`
        + requirementList(items, { label: 'Unlock requirements' }));
    }) + end);
  assert.deepEqual([...seen].sort(), [...unlocks.keys()].sort(), 'Coliseum unlock cells and data differ');
  return output;
}

module.exports = { withColiseumRequirements, withColiseumUnlocks };
