// Renders each substory card's Requires row as a requirement checklist from
// data/requirements/substories.json. The save reader
// (src/tracker/save-requirement-checks.js) evaluates the same item keys, and
// src/requirements/checklist-marks.js marks them (source "substories").
const assert = require('node:assert/strict');
const registry = require('../../data/requirements/substories.json');
const { escape, requirementItem, requirementNote, requirementList } = require('../requirements/checklist-markup.cjs');

const entries = new Map(registry.quests.map(entry => [entry.quest, entry]));

// {#N} links substory N with its name, {#N short} with its number alone;
// [text](#anchor) links within the guide.
function itemText(text, quests) {
  return escape(text)
    .replace(/\{#(\d{1,3})( short)?\}/g, (_, number, short) => {
      const quest = quests.get(Number(number));
      assert(quest, `Requirement text links unknown substory #${number}`);
      return `<a href="#quest-${quest.id}" data-prerequisite>#${quest.id}${short ? '' : ` ${escape(quest.name)}`}</a>`;
    })
    .replace(/\[([^\]]+)\]\((#[\w:-]+)\)/g, (_, label, href) => `<a href="${href}">${label}</a>`);
}

function textOf(item) {
  if (item.text) return item.text;
  assert(item.test?.quest, `Substory requirement ${item.id} needs text`);
  return `Finish {#${item.test.quest}}`;
}

// Returns the Requires row's content for quest id, or undefined without an entry.
// extra is HTML placed after the checklist, such as a Browse list of quests.
function renderSubstoryRequirements(id, quests, extra = '') {
  const entry = entries.get(id);
  if (!entry) return undefined;
  const tested = entry.items.filter(item => item.test);
  const marked = tested.map(item => requirementItem('substories', `${id}-${item.id}`, itemText(textOf(item), quests),
    { untilFinished: item.untilFinished === true }));
  const notes = entry.items.filter(item => item.note).map(item => requirementNote(itemText(item.note, quests)));
  const untilFinished = tested.every(item => item.untilFinished === true);
  return (marked.length ? requirementList(marked, { label: 'Requirements', untilFinished }) : '') + notes.join('') + extra;
}

// True when every part of quest id's Requires row lapses once it is finished: only
// untilFinished checks, with no notes. The caller adds no extra content to such a row.
function substoryRequirementsUntilFinished(id) {
  const items = entries.get(id)?.items ?? [];
  return items.length > 0 && items.every(item => item.test && item.untilFinished === true);
}

// Every substory the registry names, for checks against the source text.
function linkedSubstories(id) {
  const entry = entries.get(id);
  if (!entry) return [];
  const ids = entry.items.flatMap(item => [
    ...(item.test?.quest ? [item.test.quest] : []), ...(item.test?.quests ?? []),
    ...[...(item.text ?? item.note ?? '').matchAll(/\{#(\d{1,3})(?: short)?\}/g)].map(match => Number(match[1])),
  ]);
  return [...new Set(ids)].sort((a, b) => a - b);
}

module.exports = { renderSubstoryRequirements, substoryRequirementsUntilFinished, linkedSubstories, substoryRequirementIds: [...entries.keys()] };
