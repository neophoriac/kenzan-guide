// Renders requirement checklists from a registry keyed by entry:
// { entries: [{ key, items: [{ id, text, test } | { note }] }] }. Item and note text may
// link within the guide with [label](#anchor). The save reader
// (src/tracker/save-requirement-checks.js readEntries) evaluates the same item keys,
// `${key}-${id}`, and src/requirements/checklist-marks.js marks them under `source`.
const assert = require('node:assert/strict');
const { escape, requirementItem, requirementNote, requirementList } = require('./checklist-markup.cjs');

const linkPattern = /\[([^\]]+)\]\((#[\w:-]+)\)/g;

// Escapes text and turns [label](#anchor) into in-guide links.
function linkedText(text) {
  return escape(text).replace(linkPattern, (_, label, href) => `<a href="${href}">${label}</a>`);
}

function entryRequirements(source, registry) {
  const entries = new Map(registry.entries.map(entry => [entry.key, entry]));
  for (const { key, items } of registry.entries) assert(items.some(item => item.test), `${source} requirement ${key} has nothing to mark`);

  // Returns the checklist and its notes for key, or undefined when that part has nothing to
  // mark. part selects items with that part, such as 'materials'; without it, items with none.
  function render(key, name, { part, label = `${name} requirements` } = {}) {
    const entry = entries.get(key);
    const items = entry?.items.filter(item => item.part === part) ?? [];
    const tested = items.filter(item => item.test);
    const marked = tested.map(item => {
      assert(item.text, `${source} requirement ${key}-${item.id} needs text`);
      return requirementItem(source, `${key}-${item.id}`, linkedText(item.text), { untilFinished: item.untilFinished === true });
    });
    if (!marked.length) return undefined;
    const notes = items.filter(item => item.note).map(item => requirementNote(linkedText(item.note)));
    return requirementList(marked, { label, untilFinished: tested.every(item => item.untilFinished === true) }) + notes.join('');
  }

  // Every in-guide anchor the registry links, for checks against the built page.
  function links() {
    return [...new Set(registry.entries.flatMap(({ items }) => items.flatMap(item =>
      [...(item.text ?? item.note ?? '').matchAll(/\]\(#([\w:-]+)\)/g)].map(match => match[1]))))];
  }

  return { render, links, keys: [...entries.keys()] };
}

module.exports = { entryRequirements, linkedText };
