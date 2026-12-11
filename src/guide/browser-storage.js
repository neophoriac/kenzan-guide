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
