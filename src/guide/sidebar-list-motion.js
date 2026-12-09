// Opens and closes one guide-sidebar list: a group's topic list, or the section list
// nested under a topic. The list grows and shrinks so readers can see what moved. At rest
// a closed list keeps the hidden attribute, so its links leave the tab order and the
// accessibility tree. `nest(list)` makes the motion for a list inside this one; the two
// coordinate so an outer list that opens always ends at its contents' final height.
// Callers pass only the panel; `outer` is the link that nest() gives a nested list.
function createSidebarListMotion(panel, outer) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const closed = { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 };
  const duration = 240;
  // Each nested list's hold(): see below.
  const holds = [];
  let open = !panel.hidden;
  let animation;
  let launch = 0;

  function frame(opacity) {
    const style = getComputedStyle(panel);
    return { height: style.height, paddingTop: style.paddingTop, paddingBottom: style.paddingBottom, opacity };
  }

  const current = () => frame(Number(getComputedStyle(panel).opacity));
  const moving = () => panel.hasAttribute('data-moving');

  function settle() {
    animation = undefined;
    panel.removeAttribute('data-moving');
    panel.hidden = !open;
  }

  // The running change's speed in pixels per millisecond, from the last 16ms of its motion.
  // A change redirected again before its first frame keeps the speed it started with.
  function speed() {
    const time = animation?.currentTime;
    const step = Math.min(16, time);
    if (!(step > 0)) return launch;
    animation.currentTime = time - step;
    const before = parseFloat(getComputedStyle(panel).height);
    animation.currentTime = time;
    return (parseFloat(getComputedStyle(panel).height) - before) / step;
  }

  // `velocity` continues a change that is already moving that way.
  function move(from, velocity = 0) {
    panel.hidden = false;
    // An opening list measures its destination with every moving nested list at its own
    // destination; those lists then continue from where they were.
    const resume = open ? holds.flatMap(hold => hold()) : [];
    const to = open ? frame(1) : closed;
    for (const play of resume) play();
    panel.setAttribute('data-moving', '');
    // A list can be hundreds of pixels tall. An even ease keeps every frame's step small
    // (the guide's sharp ease-out covered half the height in the first frame), and one
    // duration lets a closing and an opening list move together. A redirected change
    // starts at its current speed: the curve's first control point sets the starting slope
    // (ease is cubic-bezier(.25, .1, .25, 1)), so the list does not stall mid-motion.
    const slope = velocity * duration / (parseFloat(to.height) - parseFloat(from.height));
    const easing = slope > .4 ? `cubic-bezier(.25, ${Math.min(slope / 4, 1).toFixed(3)}, .25, 1)` : 'ease';
    animation = panel.animate([from, to], { duration, easing });
    animation.onfinish = settle;
    launch = velocity;
  }

  // Called by the outer list: puts this list at its destination for a measurement and
  // returns how to continue the change from where it was.
  function hold() {
    if (!moving()) return [];
    const from = current();
    const velocity = speed();
    animation.cancel();
    panel.hidden = !open;
    return [() => move(from, velocity)];
  }

  // Called by a nested list that starts moving: an opening list heads for the new height.
  function retarget() {
    if (!open || !moving()) return;
    const from = current();
    const velocity = speed();
    animation.cancel();
    move(from, velocity);
  }

  // Lists that are not rendered (a closed drawer or outer list, the first paint) change at once.
  function set(next, { animate = true } = {}) {
    if (next === open) return;
    open = next;
    const rendered = animate && typeof panel.animate === 'function' && panel.parentElement?.getClientRects().length > 0;
    // An interrupted change continues from where the list is now.
    const from = rendered && !panel.hidden ? current() : closed;
    animation?.cancel();
    settle();
    if (!rendered) return;
    if (reducedMotion.matches) {
      if (open) animation = panel.animate({ opacity: [0, 1] }, { duration: 120 });
      return;
    }
    move(from);
    outer?.retarget();
  }

  function nest(list) {
    return createSidebarListMotion(list, { retarget, adopt: hold => holds.push(hold) });
  }

  outer?.adopt(hold);
  return { set, nest };
}
