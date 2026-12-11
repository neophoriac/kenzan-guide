// One tab-wide view of browser progress, including changes that could not be saved.
// This never replaces the browser's Storage prototype or writes gameplay save files.
(() => {
  const remembered = new Map();
  const pending = new Map();
  const mergers = new Map();
  const listeners = new Set();
  let unavailable = false;
  let scheduled = false;
  let lastControl;
  // An optional key scope maps the names callers use to the names kept in
  // localStorage (playthrough.js installs one). Pending writes and the read
  // cache use the stored names, so a write made under one scope stays there.
  let scope;
  const storedName = key => scope ? scope.stored(String(key)) : String(key);
  // The caller's name for a stored key, or null when the scope hides it.
  const callerName = key => scope ? scope.logical(key) : key;

  function snapshot() { return { pending: pending.size, unavailable }; }
  function changed() {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      const state = snapshot();
      for (const listener of listeners) listener(state);
      document.dispatchEvent(new CustomEvent('kenzan:storage-state', { detail: state }));
    });
  }
  function readStored(key) {
    try { return localStorage.getItem(String(key)); }
    catch (error) {
      if (!unavailable) { unavailable = true; changed(); }
      throw error;
    }
  }
  function getItem(name) {
    const key = storedName(name);
    if (pending.has(key)) return pending.get(key);
    try {
      const value = readStored(key);
      remembered.set(key, value);
      return value;
    } catch {
      return remembered.get(key) ?? null;
    }
  }
  function write(key, value, recoverableValue = value) {
    const recovering = pending.has(key);
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body && !active.closest('#browser-storage-notice')) lastControl = active;
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      pending.set(key, recoverableValue);
      remembered.set(key, recoverableValue);
      unavailable = true;
      changed();
      return false;
    }
    pending.delete(key);
    remembered.set(key, value);
    unavailable = false;
    changed();
    const name = callerName(key);
    if (recovering && name !== null) {
      queueMicrotask(() => window.dispatchEvent(new StorageEvent('storage', { key: name, newValue: value })));
    }
    return true;
  }
  function retry() {
    for (const [key, value] of [...pending]) {
      try {
        const merge = mergers.get(callerName(key) ?? key);
        const next = merge ? merge(readStored(key), value) : value;
        write(key, next, value);
      } catch {
        unavailable = true;
      }
    }
    if (!pending.size) {
      try { localStorage.getItem('kenzan-guide:storage-health'); unavailable = false; }
      catch { unavailable = true; }
    }
    changed();
    return snapshot();
  }
  // Changing the scope changes what every key reads, so views reload as after a bulk change.
  function useKeyScope(next) {
    scope = next ?? undefined;
    window.dispatchEvent(new StorageEvent('storage', { key: null }));
  }
  window.kenzanStorage = {
    getItem,
    setItem: (key, value) => write(storedName(key), String(value)),
    removeItem: key => write(storedName(key), null),
    readStored: key => readStored(storedName(key)),
    isPending: key => pending.has(storedName(key)),
    registerMerge: (key, merge) => { mergers.set(String(key), merge); },
    discardPending(key) {
      if (pending.delete(storedName(key))) changed();
    },
    invalidate: key => { remembered.delete(storedName(key)); },
    retry,
    useKeyScope,
    get pendingCount() { return pending.size; },
    subscribe(listener) {
      listeners.add(listener);
      listener(snapshot());
      return () => listeners.delete(listener);
    },
  };
  // Another tab's change to a scoped key arrives under its stored name. Repeat
  // it under the caller's name; the repeat maps to no other name, so it ends there.
  window.addEventListener('storage', event => {
    if (!scope || event.key === null) return;
    const name = scope.logical(event.key);
    if (name !== null && name !== event.key) {
      window.dispatchEvent(new StorageEvent('storage', { key: name, newValue: event.newValue, oldValue: event.oldValue }));
    }
  });
  window.addEventListener('beforeunload', event => {
    if (!pending.size) return;
    event.preventDefault();
    event.returnValue = '';
  });

  window.mountKenzanStorageNotice = (host = document) => {
    const root = host.id === 'browser-storage-notice' ? host : host.querySelector('#browser-storage-notice');
    if (!root) return () => {};
    const page = document.documentElement;
    page.dataset.kenzanStorageNotice = '';
    const status = root.querySelector('[data-storage-status]');
    const retryButton = root.querySelector('[data-storage-retry]');
    function revealFocus() {
      if (root.hidden) return;
      const active = document.activeElement;
      if (!(active instanceof HTMLElement) || active === document.body || root.contains(active) || active.closest('dialog[open]')) return;
      const visible = active.closest('label') ?? active;
      const box = visible.getBoundingClientRect();
      const banner = root.getBoundingClientRect();
      if (box.width && box.height && box.bottom > banner.top && box.top < banner.bottom + 4) {
        window.scrollBy({ top: box.top - banner.bottom - 4, behavior: 'instant' });
      }
    }
    function measure() {
      const height = root.hidden ? 0 : Math.ceil(root.getBoundingClientRect().height);
      page.style.setProperty('--storage-notice-height', `${height}px`);
      revealFocus();
    }
    const size = new ResizeObserver(measure);
    size.observe(root);
    function focusAfterRecovery() {
      if (!root.contains(document.activeElement)) return;
      const usable = element => element?.isConnected && element.getClientRects().length
        && getComputedStyle(element).visibility !== 'hidden' && !element.matches(':disabled') && !element.closest('[hidden], [inert]');
      const target = usable(lastControl) ? lastControl : document.querySelector('#atlas-map') ?? document.querySelector('#completion-title');
      if (usable(target)) target.focus({ preventScroll: true });
    }
    const unsubscribe = window.kenzanStorage.subscribe(({ pending: count, unavailable: blocked }) => {
      const visible = count > 0 || blocked;
      if (!visible) focusAfterRecovery();
      root.hidden = !visible;
      const text = count
        ? `${count} ${count === 1 ? 'change is' : 'changes are'} not saved. Your changes are kept only in this tab. Retry saving before you reload or close it.`
        : 'Browser storage is unavailable. Checkmarks and settings may not survive a reload. Retry before leaving this page.';
      if (visible && status.textContent !== text) status.textContent = text;
      measure();
    });
    const onRetry = () => {
      const state = retry();
      if (!state.pending && !state.unavailable) {
        queueMicrotask(() => window.dispatchEvent(new StorageEvent('storage', { key: null })));
      }
    };
    retryButton.addEventListener('click', onRetry);
    document.addEventListener('focusin', revealFocus);
    return () => {
      unsubscribe();
      size.disconnect();
      retryButton.removeEventListener('click', onRetry);
      document.removeEventListener('focusin', revealFocus);
      page.style.removeProperty('--storage-notice-height');
      delete page.dataset.kenzanStorageNotice;
    };
  };
})();

// Which browser progress belongs to one playthrough, and how each playthrough's
// copy is named. Stateless: playthrough.js owns the active playthrough.
(() => {
  // short labels the tracker's tabs when the tracker is narrow.
  const modes = Object.freeze([
    Object.freeze({ id: 'first', label: 'First playthrough', short: 'First' }),
    Object.freeze({ id: 'premium', label: 'Premium New Game', short: 'Premium' }),
    Object.freeze({ id: 'adventure', label: 'Kyoto Adventure', short: 'Adventure' }),
  ]);
  const defaultMode = 'first';
  // Checkmarks, per-run answers and the story objective. Settings, themes, Shogi,
  // Atlas pins, the save folder and its last sync time stay shared.
  const progressPrefixes = Object.freeze([
    'kenzan-guide:done:', 'kenzan-guide:side-done:', 'kenzan-guide:training-done:',
    'kenzan-guide:coliseum-done:', 'kenzan-guide:revelation-done:', 'kenzan-guide:milestone-manual:',
    'kenzan-guide:pickup-answer:', 'kenzan-atlas:collected:',
  ]);
  const progressKeys = new Set(['kenzan-guide:story-window']);
  const storedPrefix = 'kenzan-playthrough:';

  const isMode = id => modes.some(mode => mode.id === id);
  const isProgressKey = key => progressKeys.has(key) || progressPrefixes.some(prefix => key.startsWith(prefix));

  // The first playthrough keeps the original key names, so existing progress needs no migration.
  function storedKey(mode, key) {
    return mode === defaultMode || !isProgressKey(key) ? key : `${storedPrefix}${mode}:${key}`;
  }

  // The key a stored key stands for in `mode`, or null when it belongs to another playthrough.
  function logicalKey(mode, stored) {
    if (stored.startsWith(storedPrefix)) {
      const rest = stored.slice(storedPrefix.length);
      const at = rest.indexOf(':');
      return at > 0 && rest.slice(0, at) === mode ? rest.slice(at + 1) : null;
    }
    return mode !== defaultMode && isProgressKey(stored) ? null : stored;
  }

  // Kyoto Adventure is marked in the save. A story or clear save cannot be
  // Adventure, so it leaves Adventure for Premium New Game when the save shows
  // carried-over gear, and for the first playthrough otherwise. Premium New Game
  // has no marker, so a story save never leaves the first playthrough by itself.
  function playthroughForSave(current, storyMode, premiumClue = false) {
    if (storyMode === 'adventure') return 'adventure';
    if (current === 'adventure' && ['story', 'clear', 'unknown'].includes(storyMode)) {
      return premiumClue ? 'premium' : defaultMode;
    }
    return current;
  }

  const api = { modes, defaultMode, isMode, isProgressKey, storedKey, logicalKey, playthroughForSave };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.kenzanPlaythroughRules = api;
})();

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

const guideAppearance = (() => {
  const key = 'kenzan-guide:appearance';
  const root = document.documentElement;
  const device = window.matchMedia('(prefers-color-scheme: dark)');
  const storage = window.kenzanStorage;
  const normalize = value => value === 'light' || value === 'dark' ? value : 'system';
  let preference = normalize(storage.getItem(key));

  function apply() {
    root.dataset.guideTheme = preference === 'system' ? (device.matches ? 'dark' : 'light') : preference;
  }

  apply();
  device.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key !== null && event.key !== key) return;
    preference = normalize(storage.getItem(key));
    apply();
  });

  function mount(buttons, signal) {
    const isDark = () => root.dataset.guideTheme === 'dark';
    const update = () => {
      for (const button of buttons) button.setAttribute('aria-pressed', String(isDark()));
    };
    update();
    device.addEventListener('change', update, { signal });
    window.addEventListener('storage', update, { signal });
    function toggle() {
      preference = isDark() ? 'light' : 'dark';
      apply();
      update();
      storage.setItem(key, preference);
    }
    for (const button of buttons) button.addEventListener('click', toggle, { signal });
  }

  return { mount };
})();

