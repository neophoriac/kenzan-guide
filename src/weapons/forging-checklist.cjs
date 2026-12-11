// The blacksmith recipe history. The game hides it from the Completion List, but
// the Stats screen's Completion Total counts it (research/kenzan60/
// stats-completion-total-20261211). One row per recipe, keyed by the weapon it
// makes; save sync reads the same recipe order (tools/game-data/extract_save_sync.py).
const assert = require('node:assert/strict');
const data = require('../../data/weapons/weapon-upgrades.json');

const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const mon = new Intl.NumberFormat('en-US');
const list = items => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
const forgedKey = weapon => `forged-${weapon.id}`;

function recipeText(recipe, base) {
  const from = `<a href="#${base.key}">${escape(base.name)}</a>`;
  const cost = `${mon.format(recipe.cost)} mon`;
  if (recipe.kind === 'temper') return `Temper ${from} for ${cost}.`;
  const materials = recipe.materials.map(({ name, count }) => escape(name) + (count > 1 ? ` ×${count}` : ''));
  const books = recipe.books.map(({ name }) => `<a href="#collectibles-collection-reward">${escape(name)}</a>`);
  return `Forge from ${from} for ${cost} with ${list(materials)}.${books.length ? ` Needs ${list(books)}.` : ''}`;
}

function renderForgingChecklist() {
  const byId = new Map(data.weapons.map(weapon => [weapon.id, weapon]));
  const recipes = [...data.recipes].sort((a, b) => byId.get(a.to).order - byId.get(b.to).order);
  assert(recipes.length === 175 && new Set(recipes.map(recipe => recipe.to)).size === 175, 'Unexpected blacksmith recipe coverage');
  assert(recipes.every(recipe => byId.has(recipe.from) && byId.has(recipe.to)), 'A blacksmith recipe names an unknown weapon');
  // Categories follow the Weapons checklist: the order each first appears in.
  const byCategory = new Map();
  for (const recipe of recipes) {
    const { category } = byId.get(recipe.to);
    if (!byCategory.has(category)) byCategory.set(category, { category, recipes: [] });
    byCategory.get(category).recipes.push(recipe);
  }
  const groups = [...byCategory.values()];
  const tempers = recipes.filter(recipe => recipe.kind === 'temper').length;
  const rows = group => group.recipes.map(recipe => {
    const weapon = byId.get(recipe.to);
    const name = escape(weapon.name);
    return `<tr id="${forgedKey(weapon)}"><th scope="row"><a href="?weapon=${encodeURIComponent(weapon.id)}#weapon-upgrade-trees" data-weapon-tree-select="${weapon.id}">${name}</a></th><td>${recipeText(recipe, byId.get(recipe.from))}</td><td>
      <label class="quest-check"><input type="checkbox" autocomplete="off" data-side-done="${forgedKey(weapon)}" aria-label="Mark ${name} made at the blacksmith"></label>
    </td></tr>`;
  }).join('\n');
  return `<section data-side-checklist class="supplement" id="blacksmith-forging" aria-labelledby="blacksmith-forging-title">
  <h2 id="blacksmith-forging-title">Blacksmith forging</h2>
  <p class="quest-meta" data-side-progress role="status" tabindex="-1"></p>
  <p>The game keeps a hidden record of the <strong>${recipes.length} recipes</strong> you make at the <a href="#quest-map" data-map-place="st_rakugaicho:Blacksmith">Rakugai Blacksmith</a>. It isn’t on the Completion List, but the Completion Total on Tatsuya’s Stats screen counts it, so it makes up almost a quarter of that total.</p>
  <p>Make each recipe once: <strong>${tempers} tempers</strong> upgrade a weapon into the next one in its tree, and <strong>${recipes.length - tempers} forges</strong> make a new weapon from a base weapon and materials, often with a <a href="#collectibles-collection-reward">crafting book</a>. Only the blacksmith counts here. Buying or finding a weapon checks it off in <a href="#weapon-completion">Weapons</a> but not on this list. For ingredient locations, see <a href="#weapon-materials">Forging materials</a>.</p>
  ${groups.map((group, index) => `<details class="collectible-group" id="blacksmith-forging-group-${index + 1}">
  <summary>${escape(group.category)} · ${group.recipes.length} ${group.recipes.length === 1 ? 'recipe' : 'recipes'}</summary>
  <div class="table-wrap" tabindex="0" role="region" aria-label="${escape(group.category)} recipes">
  <table><thead><tr><th scope="col">Weapon made</th><th scope="col">Recipe</th><th scope="col">Done</th></tr></thead>
  <tbody>${rows(group)}</tbody></table></div>
  </details>`).join('\n  ')}
</section>`;
}

// The page follows the Weapons checklist in the content, as its own topic.
function withForgingChecklist(html) {
  const marker = '<section data-side-checklist class="supplement" id="ability-completion"';
  assert.equal(html.split(marker).length, 2, 'Missing blacksmith forging insertion point');
  return html.replace(marker, () => renderForgingChecklist() + '\n\n' + marker);
}

module.exports = { renderForgingChecklist, withForgingChecklist };
