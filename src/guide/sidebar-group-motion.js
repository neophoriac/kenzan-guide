// Opens and closes one guide-sidebar group's topic list. The list grows and
// shrinks so readers can see which group moved. At rest a closed list keeps the
// hidden attribute, so its links leave the tab order and the accessibility tree.
function createSidebarGroupMotion(panel) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const closed = { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 };
  let open = !panel.hidden;
  let animation;

  function frame(opacity) {
    const style = getComputedStyle(panel);
    return { height: style.height, paddingTop: style.paddingTop, paddingBottom: style.paddingBottom, opacity };
  }

  function settle() {
    animation = undefined;
    panel.removeAttribute('data-moving');
    panel.hidden = !open;
  }

  // Lists that are not rendered (a closed drawer, the first paint) change at once.
  function set(next, { animate = true } = {}) {
    if (next === open) return;
    open = next;
    const rendered = animate && typeof panel.animate === 'function' && panel.parentElement?.getClientRects().length > 0;
    // An interrupted change continues from where the list is now.
    const from = rendered && !panel.hidden ? frame(Number(getComputedStyle(panel).opacity)) : closed;
    animation?.cancel();
    settle();
    if (!rendered) return;
    if (reducedMotion.matches) {
      if (open) animation = panel.animate({ opacity: [0, 1] }, { duration: 120 });
      return;
    }
    panel.hidden = false;
    const to = open ? frame(1) : closed;
    panel.setAttribute('data-moving', '');
    // A list can be hundreds of pixels tall. An even ease keeps every frame's step small
    // (the guide's sharp ease-out covered half the height in the first frame), and one
    // duration lets a closing and an opening list move together.
    animation = panel.animate([from, to], { duration: 240, easing: 'ease' });
    animation.onfinish = settle;
  }

  return { set };
}
