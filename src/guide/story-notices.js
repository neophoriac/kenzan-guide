// Owns which guide topics reveal entries the story objective hides, and the one
// notice in the shared filter bar that counts them. Filter owners report tallies
// from createStoryTally() and ask isRevealed(); this owner never touches their rows.
function mountStoryNotices(layout, topics, objectiveCode, signal, onChange) {
  const notice = layout.querySelector('#story-hidden-notice');
  const text = notice.querySelector('[data-story-notice-text]');
  const toggle = notice.querySelector('[data-story-notice-toggle]');
  const storageKey = 'kenzan-guide:story-reveal';
  const reports = new Map();
  const revealed = new Set(readRevealed());

  // Revealing lasts for this tab only, so a fresh visit starts from the objective.
  function readRevealed() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      return Array.isArray(saved) ? saved.filter(topic => typeof topic === 'string') : [];
    } catch {
      return [];
    }
  }

  function writeRevealed() {
    try {
      if (revealed.size) sessionStorage.setItem(storageKey, JSON.stringify([...revealed]));
      else sessionStorage.removeItem(storageKey);
    } catch {
      // Revealing still works until the page is reloaded.
    }
  }

  function currentTopic() {
    return topics.page?.dataset.guideTopic ?? '';
  }

  function render() {
    const topic = currentTopic();
    const reasons = {};
    let story = 0;
    let filtered = 0;
    for (const tally of reports.values()) {
      const entry = tally.get(topic);
      if (!entry) continue;
      filtered += entry.filtered;
      for (const [kind, count] of Object.entries(entry.reasons)) {
        reasons[kind] = (reasons[kind] ?? 0) + count;
        story += count;
      }
    }
    const shown = revealed.has(topic);
    const code = objectiveCode();
    const storyText = !story ? ''
      : shown ? `Showing ${story} not available at ${code}, each marked with the reason.`
        : `${story} hidden at ${code}: ${storyHiddenSummary(reasons)}.`;
    const filterText = !filtered ? '' : `${filtered} ${story ? 'more ' : ''}hidden by your filters.`;
    const message = [storyText, filterText].filter(Boolean).join(' ');
    notice.hidden = !message;
    if (text.textContent !== message) text.textContent = message;
    const hadFocus = document.activeElement === toggle;
    toggle.hidden = !story;
    const label = shown ? 'Hide them' : 'Show them';
    if (toggle.textContent !== label) toggle.textContent = label;
    if (hadFocus && toggle.hidden) topics.page?.querySelector('.guide-topic-header h1')?.focus({ preventScroll: true });
  }

  toggle.addEventListener('click', () => {
    const topic = currentTopic();
    if (!topic) return;
    if (revealed.has(topic)) revealed.delete(topic);
    else revealed.add(topic);
    writeRevealed();
    onChange();
    render();
  }, { signal });
  layout.addEventListener('kenzan:topic-shown', render, { signal });

  return {
    isRevealed: topic => revealed.has(topic),
    report(source, tally) {
      reports.set(source, tally.topics);
      render();
    },
  };
}

// Marks a checklist row that is shown only because its topic is revealed, and
// puts the reason under the row's name. Passing no reason clears the mark.
function markStoryRow(row, reason) {
  row.toggleAttribute('data-story-revealed', Boolean(reason));
  let badge = row.querySelector(':scope > :first-child > .story-reason');
  if (!reason) {
    if (badge) badge.hidden = true;
    return;
  }
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'story-reason';
    row.cells[0]?.append(badge);
  }
  badge.hidden = false;
  if (badge.textContent !== reason.text) badge.textContent = reason.text;
}

// The guide topic that owns an element, read once while it is still attached.
function storyTopicOf(element) {
  return element?.closest('[data-guide-topic]')?.dataset.guideTopic ?? '';
}
