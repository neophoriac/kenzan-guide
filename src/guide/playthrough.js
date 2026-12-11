// Owns the active playthrough: which copy of the checkmarks the guide shows.
// playthrough-rules.js decides which keys belong to a playthrough;
// browser-storage.js applies the key scope this owner installs.
(() => {
  const rules = window.kenzanPlaythroughRules;
  const storage = window.kenzanStorage;
  const key = 'kenzan-guide:playthrough';
  const listeners = new Set();
  let mode = rules.defaultMode;
  // What the tracker should explain: a switch a save caused, or a Premium New Game suggestion.
  let notice = null;

  function readSaved() {
    try {
      const saved = storage.getItem(key);
      return rules.isMode(saved) ? saved : rules.defaultMode;
    } catch {
      return rules.defaultMode;
    }
  }

  function install(next) {
    mode = next;
    storage.useKeyScope(next === rules.defaultMode ? undefined : {
      stored: name => rules.storedKey(next, name),
      logical: stored => rules.logicalKey(next, stored),
    });
  }

  function snapshot() { return { mode, notice }; }

  function announce() {
    const state = snapshot();
    for (const listener of listeners) listener(state);
    document.dispatchEvent(new CustomEvent('kenzan:playthrough', { detail: state }));
  }

  // cause: 'choice' for the reader's own pick, 'save' when a synced save settled it.
  function set(next, cause = 'choice', clue = null) {
    if (!rules.isMode(next)) return false;
    const previous = mode;
    if (next !== previous) {
      // Browser storage keeps an unsaved choice pending and retries it with the rest.
      storage.setItem(key, next);
      install(next);
    }
    notice = cause === 'save' && next !== previous ? { kind: 'switched', from: previous, to: next, clue } : null;
    announce();
    return true;
  }

  // Called with each gameplay save the guide reads, before its checkmarks are added.
  function observeSave(storyMode, clue = null) {
    if (!storyMode) return;
    const next = rules.playthroughForSave(mode, storyMode, Boolean(clue));
    if (next !== mode) {
      set(next, 'save', clue);
      return;
    }
    const suggest = mode === rules.defaultMode && storyMode === 'story' && clue;
    if (suggest) {
      notice = { kind: 'suggest', to: 'premium', clue };
      announce();
    } else if (notice?.kind === 'suggest') {
      notice = null;
      announce();
    }
  }

  function dismissNotice() {
    if (!notice) return;
    notice = null;
    announce();
  }

  const initial = readSaved();
  if (initial !== rules.defaultMode) install(initial);

  // Another tab changed the playthrough: show the same checkmarks here.
  window.addEventListener('storage', event => {
    if (event.key !== key) return;
    const next = readSaved();
    if (next === mode) return;
    install(next);
    notice = null;
    announce();
  });

  window.kenzanPlaythrough = {
    modes: rules.modes,
    get mode() { return mode; },
    get notice() { return notice; },
    set, observeSave, dismissNotice,
    subscribe(listener) {
      listeners.add(listener);
      listener(snapshot());
      return () => listeners.delete(listener);
    },
  };
})();
