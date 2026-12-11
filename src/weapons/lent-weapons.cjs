const assert = require('node:assert/strict');

// Weapons the game only lends become standalone tree nodes. They borrow the
// native artwork, stats and kind already extracted for every item-mapped
// weapon, and carry no checklist key, recipe or upgrade link.
const kindLabels = { 1: 'Katana', 2: 'Kodachi', 8: 'Greatsword' };

function buildLentWeapons({ lent, artwork, stats, pairs, force, linkHTML }) {
  const images = new Map(artwork.weapons.map(item => [item.id, item]));
  const statsById = new Map(stats.weapons.map(weapon => [weapon.id, weapon]));
  const kinds = new Map(pairs.weapons.map(weapon => [weapon.id, weapon.native.kind]));
  const classes = new Map(force.kinds.map(entry => [entry.kind, entry.forceClass]));
  const weapons = lent.weapons.map(entry => {
    const image = images.get(entry.id), stat = statsById.get(entry.id), kind = kinds.get(entry.id);
    assert(image && !image.completion && image.itemId === entry.itemId && image.name === entry.name,
      `Missing lent weapon artwork: ${entry.id}`);
    assert(stat && !stat.completion && stat.itemId === entry.itemId && stat.name === entry.name
      && Number.isInteger(stat.attack) && Number.isInteger(stat.force) && stat.speed.label,
    `Missing lent weapon stats: ${entry.id}`);
    assert(kindLabels[kind] && classes.get(kind), `Unexpected lent weapon kind: ${entry.id}`);
    assert(lent.activities[entry.activity], `Unknown lending activity: ${entry.id}`);
    return { id: entry.id, key: null, lent: true, itemId: entry.itemId, name: entry.name,
      category: `Lent weapon · ${kindLabels[kind]}`, image: image.src, description: entry.description,
      source: linkHTML(entry.lentHtml), offers: [], selling: null,
      stats: { attack: stat.attack, force: stat.force, speed: stat.speed.label }, forceClass: classes.get(kind),
      parent: null, children: [], root: entry.id, recipe: null };
  });
  assert.equal(new Set(weapons.map(weapon => weapon.id)).size, weapons.length, 'Duplicate lent weapon');
  const families = weapons.map(weapon => ({ id: weapon.id, name: weapon.name, category: 'Lent weapons',
    ids: [weapon.id], lent: true }));
  return { weapons, families };
}

module.exports = { buildLentWeapons };
