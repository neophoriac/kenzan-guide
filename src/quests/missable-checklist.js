// Marks the Missable page's entries from checkmarks other checklists own. Each
// entry lists goal tokens; `controlFor` (from guide.js) resolves a token to its
// owner's checkbox. Some entries also name a save fact, which the save reader puts
// in the tab's dated snapshot (save-missables.js). This module only reads both and
// never saves progress. Returns the snapshot update the save sync calls.
function mountMissableChecklist(page, controlFor, hideCompleted, signal) {
  if (!page) return () => {};
  let facts = null;
  const entries = [...page.querySelectorAll('[data-missable-goals]')].map(entry => ({
    entry,
    goals: JSON.parse(entry.dataset.missableGoals).map(token => {
      const control = controlFor(token);
      if (!control) throw new Error(`Missable goal ${token} has no checkbox`);
      return control;
    }),
    fact: entry.dataset.missableSave,
    count: entry.querySelector('[data-missable-count]'),
    status: entry.querySelector('[data-missable-status]'),
    source: entry.querySelector('[data-missable-source]'),
    sync: entry.querySelector('[data-missable-sync]'),
  }));
  const groups = [...page.querySelectorAll('[data-missable-group]')].map(group => ({
    entries: [...group.querySelectorAll('.missable-entry')],
    empty: group.querySelector('[data-missable-empty]'),
  }));

  function refresh() {
    for (const { entry, goals, fact, count, status, source, sync } of entries) {
      const done = goals.filter(goal => goal.checked).length;
      const checked = goals.length > 0 && done === goals.length;
      // true or false once a save is read; null or undefined while it's unknown.
      const saved = fact ? facts?.[fact] : undefined;
      const finished = checked || saved === true;
      const unknown = Boolean(fact) && !goals.length && typeof saved !== 'boolean';
      entry.toggleAttribute('data-missable-finished', finished);
      if (count) count.textContent = `${done} of ${goals.length} finished`;
      if (source) source.hidden = !(saved === true && !checked);
      if (sync) sync.hidden = !unknown;
      // Entries without a visible count announce their status.
      if (status) status.textContent = finished ? ' Finished' : unknown ? ' Not checked yet' : ' Not finished';
      const hidden = hideCompleted.checked && finished;
      // Hide completed is the nearby control that just removed the focused entry.
      if (hidden && entry.contains(document.activeElement)) hideCompleted.focus({ preventScroll: true });
      entry.hidden = hidden;
    }
    for (const { entries: items, empty } of groups) empty.hidden = items.some(item => !item.hidden);
  }

  // Owners update their checkboxes before these events reach the document:
  // direct changes bubble here after the owner's own listener, and storage
  // reloads end with the owner's progress or filter event.
  for (const type of ['change', 'kenzan:quest-filter', 'kenzan:ability-progress', 'kenzan:collectible-progress', 'kenzan:side-progress']) {
    document.addEventListener(type, refresh, { signal });
  }
  refresh();
  // The save sync keeps its last snapshot after a disconnect, so the facts stay too.
  return snapshot => {
    if (signal?.aborted) return;
    facts = snapshot?.missables ?? null;
    refresh();
  };
}
