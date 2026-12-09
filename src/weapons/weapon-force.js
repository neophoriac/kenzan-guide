/* What weapon Force does in combat, worded from data/weapons/weapon-force.json.
 * Build time: forceClassMembers() groups the weapons by native class.
 * Browser: renderForceRules() and pairForceNote() word the shared explanation.
 * Pure functions only; no DOM, storage or save access. */
(function (root) {
  'use strict';

  var GROUP_PHRASES = {
    Katana: 'a katana on its own', Kodachi: 'a kodachi on its own', Odachi: 'odachi',
    'Three Ancient Swords': 'the Three Ancient Swords', Shichishito: 'Shichishito',
    'Cursed Weapons': 'cursed weapons', Clubs: 'clubs', 'Special Weapons': 'special weapons'
  };
  var STYLE_PHRASES = { unarmed: 'bare hands', dualSwords: 'dual swords' };

  // The Compare weapons groups: katana and kodachi by native kind, then checklist categories.
  function groupOf(weapon, kind) {
    if (kind === 1) return 'Katana';
    if (kind === 2) return 'Kodachi';
    return weapon.category.indexOf('Odachi') === 0 ? 'Odachi' : weapon.category;
  }

  function list(items) {
    return items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];
  }

  /* Returns { high: [...], middle: [...], low: [...] } phrases in guide order.
   * A group whose weapons all share a class is named once; a split group names
   * its minority weapons and gives the majority as "group except ...". */
  function forceClassMembers(force, weapons) {
    var byId = {};
    force.weapons.forEach(function (entry) { byId[entry.id] = entry; });
    var groups = [];
    var groupIndex = {};
    weapons.forEach(function (weapon) {
      var entry = byId[weapon.id];
      if (!entry) throw new Error('No Force class for ' + weapon.id);
      var key = groupOf(weapon, entry.kind);
      if (!GROUP_PHRASES[key]) throw new Error('No Force wording for weapon group ' + key);
      if (!(key in groupIndex)) { groupIndex[key] = groups.length; groups.push({ key: key, weapons: [] }); }
      groups[groupIndex[key]].weapons.push({ name: weapon.name, forceClass: entry.forceClass });
    });
    var members = {};
    force.classes.forEach(function (forceClass) { members[forceClass.id] = []; });
    members[force.styles.unarmed.forceClass].push(STYLE_PHRASES.unarmed);
    groups.forEach(function (group) {
      var counts = {};
      group.weapons.forEach(function (weapon) { counts[weapon.forceClass] = (counts[weapon.forceClass] || 0) + 1; });
      var classes = Object.keys(counts);
      if (classes.length === 1) {
        members[classes[0]].push(GROUP_PHRASES[group.key]);
      } else {
        var majority = classes.sort(function (a, b) { return counts[b] - counts[a]; })[0];
        var others = group.weapons.filter(function (weapon) { return weapon.forceClass !== majority; });
        others.forEach(function (weapon) { members[weapon.forceClass].push('the ' + weapon.name); });
        members[majority].push(GROUP_PHRASES[group.key] + ' except ' + list(others.map(function (weapon) { return 'the ' + weapon.name; })));
      }
      if (group.key === 'Katana') members[force.styles.dualSwords.forceClass].push(STYLE_PHRASES.dualSwords);
    });
    return members;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  /* The shared "What Force does" disclosure. `marker` names the pane that owns its open state. */
  function renderForceRules(force, options) {
    var rules = force.rules;
    var classes = force.classes.map(function (forceClass) {
      return forceClass.label + ': ' + escapeHTML(list(force.members[forceClass.id])) + '.';
    }).join(' ');
    return '<details class="weapon-pair-rules weapon-force-rules" data-weapon-force-rules="' + escapeHTML(options.marker) + '"'
      + (options.open ? ' open' : '') + '><summary>What Force does</summary><div>'
      + '<p>Force never changes how much damage a hit deals. The game uses it only when a weapon hit meets a guard, or when two attacks meet.</p><ul>'
      + '<li><strong>Weapon class comes first.</strong> ' + classes + ' The higher class wins, so Force only counts between equal classes.</li>'
      + '<li><strong>Breaking a guard.</strong> The guard breaks when the attacker’s Force total is at least ' + rules.guardBreakMargin + ' higher than the guard’s.</li>'
      + '<li><strong>Clashes.</strong> When both fighters’ attacks are active and meet, totals less than ' + rules.clashRecoilBelow
      + ' apart make the fighter being struck recoil. Otherwise the hit only goes through if the attacker’s total is at least ' + rules.guardBreakMargin + ' higher.</li>'
      + '<li><strong>Totals.</strong> Attacking: weapon Force + the move’s own Force (many moves have none) + a tenth of character power. Guarding: weapon Force + '
      + rules.guardTerm + ' + a tenth of character power. So a weapon’s Force also makes your own guard harder to break.</li>'
      + '<li><strong>Exceptions.</strong> Some attacks always break guards, some enemies can’t be guard-broken, and a few special states outrank every weapon. Swordsman Training Mail drops the wearer’s attacking total to 1; guarding isn’t affected.</li>'
      + '</ul></div></details>';
  }

  /* One sentence placing dual swords among the other classes. */
  function pairForceNote(force) {
    var dual = force.styles.dualSwords.forceClass;
    var label = force.classes.filter(function (forceClass) { return forceClass.id === dual; })[0].label.toLowerCase();
    var peers = force.members[dual].filter(function (phrase) { return phrase !== STYLE_PHRASES.dualSwords; });
    return 'Paired Force is the value dual swords use for guard breaks and clashes. Dual swords are in the '
      + label + ' weapon class with ' + list(peers) + ', so this value competes directly with their Force.';
  }

  var api = { forceClassMembers: forceClassMembers, renderForceRules: renderForceRules,
    pairForceNote: pairForceNote };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.kenzanWeaponForce = api;
}(typeof window !== 'undefined' ? window : null));
