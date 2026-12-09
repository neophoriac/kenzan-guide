function mountGuideSidebar(layout, topics, signal, state, navigate) {
  const sidebar = layout.querySelector('.sidebar');
  const toggle = layout.querySelector('.index-toggle');
  const drawer = setupSidebar(layout, false, null, signal, state);
  const rail = layout.querySelector('.guide-shogi-rail');
  const reopen = rail.querySelector('button');
  const dock = rail.parentElement;
  const panel = layout.querySelector('.sidebar-panel');
  const main = layout.querySelector('#guide');
  let overlay = false;
  // Each topic's section list moves inside its group's topic list.
  const sectionLists = [];
  const groups = new Map([...sidebar.querySelectorAll('[data-guide-group]')].map(group => {
    const motion = createSidebarListMotion(group.querySelector('.guide-nav-topics'));
    for (const list of group.querySelectorAll('[data-topic-sections]')) sectionLists.push({ list, motion: motion.nest(list) });
    return [group.dataset.guideGroup, { button: group.querySelector('.guide-group-heading'), motion }];
  }));
  const topicLinks = [...sidebar.querySelectorAll('[data-topic-link], [data-guide-tool]')];
  // At most one group is open; null means the reader collapsed it.
  let openGroup = state.group === undefined ? topics.registry.groups[0].id : state.group;
  // The topic whose group was last opened automatically. A collapsed group
  // stays closed until a different topic is shown, including across remounts.
  let groupTopic = state.groupTopic;
  let groupsShown = false;
  let sections = [];
  let currentSection;
  let navigating = false;
  let requestedSection;
  // False while Back/Forward or a position-preserving route restores the viewport.
  let followDestination = false;
  let arrival;
  let frame;
  const pageSize = new ResizeObserver(trackSection);

  function showOverlay(show, restoreFocus = false) {
    if (show === overlay) return;
    overlay = show;
    layout.toggleAttribute('data-shogi-sidebar-open', show);
    panel.inert = show ? false : drawer.collapsed;
    main.inert = show;
    reopen.setAttribute('aria-expanded', String(show));
    if (show) sidebar.querySelector('a[href]')?.focus({ preventScroll: true });
    else if (restoreFocus) reopen.focus({ preventScroll: true });
  }

  reopen.addEventListener('click', () => showOverlay(!overlay, true), { signal });
  window.addEventListener('pointerdown', event => {
    if (overlay && !dock.contains(event.target)) showOverlay(false, true);
  }, { signal });
  window.addEventListener('keydown', event => {
    if (!overlay || event.key !== 'Escape') return;
    event.preventDefault();
    showOverlay(false, true);
  }, { signal });

  function setCurrentSection(link) {
    if (link === currentSection) return;
    currentSection?.removeAttribute('aria-current');
    currentSection = link;
    currentSection?.setAttribute('aria-current', 'location');
  }

  // The current page's rendered sections with their viewport tops, in page order.
  function sectionTops() {
    return sections.flatMap(({ id, link }) => {
      const target = document.getElementById(id);
      if (!target || !topics.page?.contains(target) || !target.getClientRects().length) return [];
      return [{ link, top: target.getBoundingClientRect().top }];
    }).sort((a, b) => a.top - b.top);
  }

  // The section an element sits in: the last rendered section that starts at or above it.
  function sectionAt(element) {
    if (!element?.getClientRects().length) return undefined;
    const top = element.getBoundingClientRect().top + 1;
    return sectionTops().findLast(section => section.top <= top)?.link;
  }

  function markSection() {
    frame = undefined;
    if (navigating) return;
    const root = document.documentElement;
    const clearance = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 32;
    const inPage = sectionTops();
    if (arrival) {
      // Short destinations can hit the document's scroll limit before their
      // headings reach the scroll-padding line. Retain the requested row there.
      if (Math.abs(window.scrollY - arrival.scrollY) < 1 &&
          inPage.some(({ link, top }) => link === arrival.link && top < innerHeight)) return;
      arrival = undefined;
    }
    const limit = root.scrollHeight - innerHeight;
    const bottom = limit > 1 && window.scrollY >= limit - 1;
    const section = bottom ? inPage.findLast(({ top }) => top < innerHeight)
      : inPage.findLast(({ top }) => top <= clearance) ?? inPage.find(({ top }) => top < innerHeight);
    setCurrentSection(section?.link);
  }

  function trackSection() {
    if (frame === undefined) frame = requestAnimationFrame(markSection);
  }

  function beginSectionNavigation(id, { trackPosition = false } = {}) {
    navigating = true;
    arrival = undefined;
    followDestination = !trackPosition;
    requestedSection = trackPosition ? undefined : sections.find(section => section.id === id);
    if (requestedSection) setCurrentSection(requestedSection.link);
  }

  // `destination` is the element a route scrolled to inside the page, if it named one. A
  // route to a row marks the row's section, which stays current while the page stays put,
  // as a requested section does: at the document end the last heading in view may be a
  // later section.
  function finishSectionNavigation(destination) {
    navigating = false;
    const link = requestedSection?.link ?? (followDestination ? sectionAt(destination) : undefined);
    if (link) {
      setCurrentSection(link);
      arrival = { link, scrollY: window.scrollY };
    }
    requestedSection = undefined;
    followDestination = false;
    trackSection();
  }

  function closeOtherGroups(id, animate) {
    for (const [groupId, { button, motion }] of groups) {
      if (groupId === id) continue;
      button.setAttribute('aria-expanded', 'false');
      motion.set(false, { animate });
    }
  }

  function showGroup(id, animate) {
    openGroup = id;
    closeOtherGroups(id, animate);
    const group = groups.get(id);
    group?.button.setAttribute('aria-expanded', 'true');
    group?.motion.set(true, { animate });
  }

  function showSections(current, animate) {
    sections = [];
    setCurrentSection(undefined);
    arrival = undefined;
    for (const { list, motion } of sectionLists) {
      const shown = list.dataset.topicSections === current;
      motion.set(shown, { animate });
      if (shown) sections = [...list.querySelectorAll('[data-section-link]')].map(link =>
        ({ id: link.dataset.sectionLink, link }));
    }
  }

  function reflect() {
    showOverlay(false);
    const { current } = topics;
    if (current !== groupTopic) {
      groupTopic = current;
      const group = topics.registry.groups.find(group => group.topics.some(topic => topic.id === current));
      if (group) openGroup = group.id;
    }
    // Each list moves between its real heights: closing lists start before the page's section
    // links change, and the open list grows after they are in place. Section lists in an open
    // group grow and shrink themselves; in a closed group they change at once. The first
    // reflection restores the sidebar without motion.
    closeOtherGroups(openGroup, groupsShown);
    showSections(current, groupsShown);
    showGroup(openGroup, groupsShown);
    groupsShown = true;
    for (const link of topicLinks) {
      if ((link.dataset.topicLink ?? link.dataset.guideTool) === current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    pageSize.disconnect();
    if (sections.length) pageSize.observe(topics.page);
    trackSection();
  }

  sidebar.addEventListener('keydown', event => {
    if (event.key === 'Escape' && drawer.closeOnMobile()) toggle.focus();
  }, { signal });
  sidebar.addEventListener('click', event => {
    const group = event.target.closest('.guide-group-heading');
    if (group) {
      const id = group.closest('[data-guide-group]').dataset.guideGroup;
      if (id === openGroup) {
        showGroup(null, true);
        return;
      }
      // Another group shows its first page, and showing that page opens the group with the
      // page's section links already in place. Reopening the current page's group keeps the
      // reader on that page. Either way the group is open once the click is handled.
      const { topics: entries } = topics.registry.groups.find(entry => entry.id === id);
      if (!entries.some(topic => topic.id === topics.current)) {
        const url = new URL(location.href);
        url.hash = '#' + entries[0].id;
        navigate(url);
      }
      showGroup(id, true);
      return;
    }
    const link = event.target.closest('a[href]');
    if (link && !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.shiftKey && !event.altKey && !event.metaKey) {
      if (link.dataset.sectionLink) beginSectionNavigation(link.dataset.sectionLink);
      if (overlay) showOverlay(false, true);
      else drawer.closeOnMobile();
    }
  }, { signal });
  layout.addEventListener('kenzan:topic-shown', reflect, { signal });
  layout.addEventListener('toggle', event => {
    if (topics.page?.contains(event.target)) trackSection();
  }, { capture: true, signal });
  window.addEventListener('scroll', trackSection, { passive: true, signal });
  window.addEventListener('resize', trackSection, { signal });
  matchMedia('(max-width: 48rem)').addEventListener('change', () => {
    if (overlay) panel.inert = false;
  }, { signal });
  signal.addEventListener('abort', () => {
    state.group = openGroup;
    state.groupTopic = groupTopic;
    pageSize.disconnect();
    if (frame !== undefined) cancelAnimationFrame(frame);
  }, { once: true });

  return { beginSectionNavigation, finishSectionNavigation };
}
