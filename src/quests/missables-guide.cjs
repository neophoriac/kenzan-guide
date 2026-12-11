const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Owns the Missable quests and rewards page: one entry per thing to do, grouped by
// its story deadline. Entries name goal controls that other checklists own
// (missable-checklist.js only reads them), so the page adds no checkmarks of its own.
// An entry may also name save flags (`save`), read by save-missables.js into the
// tab's save snapshot. The build fails when something marked missable elsewhere has
// no entry here.

const statusIcon = `<svg class="chapter-quest-status" viewBox="0 0 16 16" aria-hidden="true">
  <circle cx="8" cy="8" r="6.25"/><path d="m4.75 8 2.15 2.25 4.35-4.5"/>
</svg>`;

// Each goal kind resolves to one control rendered by its owning checklist.
const goalMarkers = {
  quest: id => `id="quest-${id}"`,
  training: key => `data-training-entry="${key}"`,
  revelation: id => `id="revelation-${id}"`,
  side: key => `data-side-done="${key}"`,
  collectible: id => `data-collectible-collected="${id}"`,
};

function loadMissables() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, '../../content/missables.json'), 'utf8'));
}

// Expands generated goal sets. `quest-set:outside-gion` stands for every quest
// outside Gion that no other entry in the same group already lists.
function expandMissables(data, { quests, gionQuests }) {
  return data.groups.map(group => {
    const listed = new Set(group.entries.flatMap(entry => [
      ...(entry.goals ?? []), ...(entry.quest ? [`quest:${entry.quest}`] : [])]));
    return { ...group, entries: group.entries.map(entry => {
      const quest = entry.quest && quests.get(entry.quest);
      assert(!entry.quest || quest, `Unknown missable quest #${entry.quest}`);
      const goals = (entry.goals ?? (quest ? [`quest:${entry.quest}`] : [])).flatMap(token => token === 'quest-set:outside-gion'
        ? [...quests.keys()].filter(id => !gionQuests.has(id) && !listed.has(`quest:${id}`)).map(id => `quest:${id}`)
        : [token]);
      return { ...entry, goals, title: entry.title ?? quest.name, number: entry.quest,
        href: entry.href ?? (quest ? `#quest-${entry.quest}` : undefined) };
    }) };
  });
}

function assertCoverage(groups, { gionQuests, storyCutoffs, missableOutcomes, trainingRules, trainingRevelations, missableRevelations }) {
  const tokens = new Set(groups.flatMap(group => group.entries.flatMap(entry => entry.goals)));
  for (const token of tokens) {
    const [kind] = token.split(':', 1);
    assert(goalMarkers[kind], `Unknown missable goal ${token}`);
  }
  const quests = new Set(groups.flatMap(group => group.entries.flatMap(entry => [
    ...entry.goals.filter(token => token.startsWith('quest:')).map(token => Number(token.slice(6))),
    ...(entry.number ? [entry.number] : []), ...(entry.covers ?? [])])));
  for (const id of [...gionQuests, ...Object.keys(storyCutoffs).map(Number), ...Object.keys(missableOutcomes).map(Number)]) {
    assert(quests.has(id), `Missable page has no entry for quest #${id}`);
  }
  for (const [key, rule] of Object.entries(trainingRules)) {
    if (rule.closes !== undefined || rule.continuation) assert(tokens.has(`training:${key}`), `Missable page has no entry for training ${key}`);
  }
  for (const id of missableRevelations) {
    const taughtBy = [...trainingRevelations].filter(([, revelation]) => revelation === id).map(([key]) => `training:${key}`);
    assert([`revelation:${id}`, `collectible:revelation-picture-${id}`, ...taughtBy].some(token => tokens.has(token)),
      `Missable page has no entry for Revelation ${id}`);
  }
}

// The facts save-missables.js reads: each is true when any of its flags is set.
function missableSaveRegistry(groups) {
  const facts = groups.flatMap(group => group.entries.filter(entry => entry.save)).map(({ save }) => {
    assert(/^[a-z][a-z\d-]*$/.test(save.id) && Array.isArray(save.flags) && save.flags.length, `Invalid missable save fact ${save.id}`);
    for (const pair of save.flags) {
      assert(Array.isArray(pair) && pair.length === 2 && pair.every(Number.isInteger) && pair[0] >= 0 && pair[0] < 520
        && pair[1] >= 0 && pair[1] < 256, `Invalid flag in missable save fact ${save.id}`);
    }
    return { id: save.id, any: save.flags };
  });
  assert.equal(new Set(facts.map(fact => fact.id)).size, facts.length, 'Duplicate missable save fact');
  return { facts };
}

// Every goal must name a control that its owner actually rendered.
function assertMissableGoals(markup, groups) {
  for (const token of new Set(groups.flatMap(group => group.entries.flatMap(entry => entry.goals)))) {
    const [kind, ...rest] = token.split(':');
    assert(markup.includes(goalMarkers[kind](rest.join(':'))), `Missable goal ${token} has no control in the guide`);
  }
}

function renderMissables(groups, data, { escape, renderInline }) {
  const renderEntry = ({ title, number, href, window, goals, save, text }) => {
    const name = `${number ? `<span class="quest-number">#${number}</span> ` : ''}${escape(title)}`;
    const tracked = goals.length > 0 || Boolean(save);
    return `<li class="missable-entry"${tracked ? ` data-missable-goals="${escape(JSON.stringify(goals))}"` : ''}${save
      ? ` data-missable-save="${escape(save.id)}"` : ''}>
      ${tracked ? statusIcon : '<span aria-hidden="true"></span>'}
      <div>
        <h4>${href ? `<a href="${escape(href)}">${name}</a>` : name}${goals.length > 1
          ? ' <span class="missable-count" data-missable-count></span>' : ''}${save
          ? ' <span class="missable-source" data-missable-source hidden>From your save</span>' : ''}${save && !goals.length
          ? ' <a class="missable-sync" href="#save-sync" data-missable-sync>Sync a save to check</a>' : ''}${tracked && goals.length < 2
          ? '<span class="sr-only" data-missable-status></span>' : ''}</h4>
        <p>${window ? `<strong class="window-code">${escape(window)}</strong> · ` : ''}${renderInline(text)}</p>
      </div>
    </li>`;
  };
  return `<section class="supplement" id="missable-quests-and-rewards">
    <h2>Missable quests and rewards</h2>
    <p>${renderInline(data.intro)}</p>
    ${groups.map(({ id, window, title, lead, entries }) => `<div class="missable-group" data-missable-group>
      <h3 id="${escape(id)}">${window ? `<span class="missable-window">${escape(window)}</span> ` : ''}${escape(title)}</h3>
      <p>${renderInline(lead)}</p>
      <ul class="missable-list">${entries.map(renderEntry).join('\n')}</ul>
      <p class="missable-empty" data-missable-empty hidden>Everything here is finished.</p>
    </div>`).join('\n')}
    <p>${renderInline(data.closing)}</p>
  </section>`;
}

module.exports = { loadMissables, expandMissables, assertCoverage, assertMissableGoals, missableSaveRegistry, renderMissables };
