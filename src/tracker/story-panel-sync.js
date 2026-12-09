// Owns the story panel's sync row: one sync action and one status line. It never
// reads or schedules saves itself. In-place actions call the save-folder service
// (save-folder-sync.js); the others route to the tracker's own sync controls.
(() => {
  // Pure: the one sync action the panel offers. `folder` is the folder service's
  // view state, or undefined where folder sync is unavailable. `inPlace` says the
  // browser can ask again for a remembered folder (the picker); dropped folders
  // must be dropped again in the tracker.
  function storyPanelSyncAction(folder, inPlace) {
    if (!folder) return 'open';
    if (folder.connected) return 'sync';
    if (folder.needsReconnect) return inPlace && folder.hasFolder ? 'reconnect' : 'reconnect-open';
    // A remembered folder is still being checked; its result decides.
    return folder.hasFolder ? 'none' : 'open';
  }

  // Pure: the status line. The folder's own result text replaces the last sync
  // time only after an action from this panel, until the panel closes.
  function storyPanelSyncStatus({ folder, lastSync, pending, showResult, format }) {
    if (pending) return pending === 'reconnect' ? 'Reconnecting…' : 'Syncing…';
    if (showResult && folder?.status) return folder.status;
    return lastSync ? `Last sync ${format(lastSync)}` : '';
  }

  const actions = {
    sync: { label: 'Sync now', name: 'Sync now from your save folder', title: 'Read your save folder now and add new checkmarks' },
    reconnect: { label: 'Reconnect', name: 'Reconnect save folder', title: 'Give this browser read access to your save folder again' },
    open: { label: 'Sync', name: 'Sync from a Kenzan save', title: 'Open Sync from a Kenzan save in the Completion tracker' },
    'reconnect-open': { label: 'Reconnect', name: 'Reconnect save folder', title: 'Open the Completion tracker to reconnect your save folder' },
  };

  function mountStoryPanelSync(panel, { folder, focusFolderControl, formatTime, signal }) {
    const button = panel.querySelector('[data-guide-sync-button]');
    const link = panel.querySelector('[data-guide-sync-link]');
    const linkLabel = link.querySelector('[data-guide-sync-link-label]');
    const status = panel.querySelector('[data-guide-sync-status]');
    const followAction = panel.querySelector('[data-guide-story-action]');
    const select = panel.querySelector('#story-objective');
    const inPlace = Boolean(folder.chooseFolder);
    const options = { signal };
    let folderState;
    let lastSync = null;
    let showResult = false;
    // Set from an in-place click until the service settles after that action.
    let pending = '';
    let settled = false;

    const visible = element => element && !element.hidden;
    const idle = state => !state?.busy && !state?.reconnecting && !state?.picking;
    function describe(element, kind) {
      const { label, name, title } = actions[kind];
      element.dataset.kind = kind;
      const text = element === link ? linkLabel : element;
      if (text.textContent !== label) text.textContent = label;
      element.setAttribute('aria-label', name);
      element.title = title;
    }

    function render() {
      const focused = document.activeElement;
      if (pending && settled && idle(folderState)) pending = '';
      const action = storyPanelSyncAction(folderState, inPlace);
      button.hidden = action !== 'sync' && action !== 'reconnect';
      link.hidden = action !== 'open' && action !== 'reconnect-open';
      if (!button.hidden) {
        describe(button, action);
        button.setAttribute('aria-disabled', String(Boolean(pending)
          || (action === 'reconnect' && !idle(folderState))));
      }
      if (!link.hidden) describe(link, action);
      const text = storyPanelSyncStatus({ folder: folderState, lastSync, pending, showResult, format: formatTime });
      status.hidden = !text;
      if (status.textContent !== text) status.textContent = text;
      // A sync control that hides itself hands focus to the panel's next useful control.
      if ((focused === button || focused === link) && focused.hidden) {
        [button, link, followAction].find(visible)?.focus({ preventScroll: true }) ?? select.focus({ preventScroll: true });
      }
    }

    async function run(kind, action) {
      pending = kind;
      settled = false;
      showResult = true;
      render();
      try { await action(); }
      finally {
        settled = true;
        if (!signal.aborted) render();
      }
    }

    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      if (button.dataset.kind === 'sync') void run('sync', folder.syncNow);
      else if (button.dataset.kind === 'reconnect') void run('reconnect', folder.reconnectFolder);
    }, options);
    link.addEventListener('click', async event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      // The router opens the tracker and its sync disclosure; then the tracker
      // focuses its own next step (reconnect, choose, drop zone or import).
      await kenzanViews.navigate(new URL(link.href));
      if (!signal.aborted) focusFolderControl();
    }, options);
    panel.addEventListener('kenzan:story-panel-close', () => {
      showResult = false;
      render();
    }, options);

    if (folder.subscribe) {
      const unsubscribe = folder.subscribe(state => {
        folderState = state;
        render();
      });
      signal.addEventListener('abort', unsubscribe, { once: true });
    } else render();

    return time => {
      if (time?.getTime() === lastSync?.getTime()) return;
      lastSync = time;
      render();
    };
  }

  if (typeof module === 'object' && module.exports) module.exports = { storyPanelSyncAction, storyPanelSyncStatus };
  else window.mountKenzanStoryPanelSync = mountStoryPanelSync;
})();
