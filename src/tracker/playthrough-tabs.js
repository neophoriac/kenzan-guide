(() => {
  // The tracker's playthrough tabs. kenzanPlaythrough owns the mode; this view
  // only shows it. The notice, inside the tracker card, explains a switch a save
  // made and offers Premium New Game when a save suggests it. resync() re-reads
  // a connected save folder.
  function mountPlaythroughTabs(root, { notice, signal, resync = () => {} } = {}) {
    const playthrough = window.kenzanPlaythrough;
    if (!root || !notice || !playthrough) return;
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const message = notice.querySelector('[data-playthrough-message]');
    const accept = notice.querySelector('[data-playthrough-accept]');
    const dismiss = notice.querySelector('[data-playthrough-dismiss]');
    const label = id => playthrough.modes.find(mode => mode.id === id)?.label ?? id;
    const holds = clue => `${clue.item} before Chapter ${clue.beforeChapter}`;
    const selectedTab = () => tabs.find(tab => tab.getAttribute('aria-selected') === 'true') ?? tabs[0];

    function noticeText(current) {
      if (!current) return '';
      if (current.kind === 'suggest') return `This save looks like Premium New Game: it has ${holds(current.clue)}.`;
      if (current.to === 'adventure') return `Switched to Kyoto Adventure for this Kyoto Adventure save. Your ${label(current.from)} checkmarks are kept.`;
      if (current.to === 'premium') return `Switched to Premium New Game: this story save has ${holds(current.clue)}.`;
      return 'Switched to First playthrough for this story save. Choose Premium New Game if it’s from a replay.';
    }

    // A control that hides itself hands focus to the selected tab.
    function keepFocus(action) {
      const hadFocus = notice.contains(document.activeElement);
      action();
      if (hadFocus && !notice.contains(document.activeElement)) selectedTab().focus({ preventScroll: true });
    }

    // When very large text makes the row scroll, keep the open tab in view
    // without scrolling the page, and fade the edge that has more tabs.
    const list = root.querySelector('[role="tablist"]');
    function showMore() {
      const max = list.scrollWidth - list.clientWidth;
      root.dataset.more = max <= 1 ? 'none'
        : list.scrollLeft <= 1 ? 'end' : list.scrollLeft >= max - 1 ? 'start' : 'both';
    }
    function revealSelected() {
      if (list.scrollWidth > list.clientWidth) {
        const tab = selectedTab();
        const start = tab.offsetLeft - list.offsetLeft;
        const end = start + tab.offsetWidth;
        if (start < list.scrollLeft) list.scrollLeft = start;
        else if (end > list.scrollLeft + list.clientWidth) list.scrollLeft = end - list.clientWidth;
      }
      showMore();
    }
    const resize = new ResizeObserver(revealSelected);
    for (const element of [list, ...tabs]) resize.observe(element);
    signal?.addEventListener('abort', () => resize.disconnect(), { once: true });
    list.addEventListener('scroll', showMore, { passive: true, signal });

    function render({ mode, notice: current }) {
      for (const tab of tabs) {
        const selected = tab.dataset.playthroughTab === mode;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
      }
      revealSelected();
      root.dataset.playthrough = mode;
      const text = noticeText(current);
      if (message.textContent !== text) message.textContent = text;
      notice.dataset.state = current ? current.kind : 'none';
      accept.hidden = current?.kind !== 'suggest';
      dismiss.hidden = !current;
    }

    // Arrow keys move between tabs; Enter, Space or a click opens one.
    function moveFocus(event) {
      const index = tabs.indexOf(event.target.closest('[role="tab"]'));
      if (index < 0) return;
      const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      tabs[(next + tabs.length) % tabs.length].focus();
    }

    for (const tab of tabs) {
      tab.addEventListener('click', () => playthrough.set(tab.dataset.playthroughTab), { signal });
      tab.addEventListener('keydown', moveFocus, { signal });
    }
    accept.addEventListener('click', () => keepFocus(() => {
      playthrough.set('premium');
      resync();
    }), { signal });
    dismiss.addEventListener('click', () => keepFocus(() => playthrough.dismissNotice()), { signal });
    const unsubscribe = playthrough.subscribe(render);
    signal?.addEventListener('abort', unsubscribe, { once: true });
  }

  window.mountPlaythroughTabs = mountPlaythroughTabs;
})();
