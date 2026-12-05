// Owns the top-bar story chip and its panel. The panel's select is the guide's
// only objective control: guide.js applies its value, and kenzanStoryFollow owns
// following. This owner only shows that state and opens or closes the panel.
function mountStoryObjective(root, storyData, follower, signal) {
  const chip = root.querySelector('[data-guide-story-chip]');
  const value = chip.querySelector('[data-guide-story-value]');
  const clockValue = chip.querySelector('[data-guide-story-clock]');
  const follow = chip.querySelector('[data-guide-story-follow]');
  const followText = follow.querySelector('[data-guide-story-follow-text]');
  const panel = root.querySelector('[data-guide-story-panel]');
  const select = panel.querySelector('#story-objective');
  const status = panel.querySelector('#story-follow-help');
  const action = panel.querySelector('[data-guide-story-action]');
  const options = { signal };

  function setOpen(open, { returnFocus = false } = {}) {
    if (panel.hidden === !open) return;
    panel.hidden = !open;
    chip.setAttribute('aria-expanded', String(open));
    if (!open && returnFocus) chip.focus({ preventScroll: true });
  }

  function refresh() {
    const checkpoint = storyData.checkpoints[select.value];
    const label = checkpoint?.code ?? 'All';
    const clock = checkpoint?.clock ? ` · ${storyClockName(checkpoint.clock)}` : '';
    if (value.textContent !== label) value.textContent = label;
    if (clockValue.textContent !== clock) clockValue.textContent = clock;
    const { enabled, visible, waiting } = follower.state();
    follow.hidden = !enabled;
    follow.dataset.state = waiting ? 'waiting' : 'live';
    const followLabel = waiting ? 'Waiting for save' : 'Following save';
    if (followText.textContent !== followLabel) followText.textContent = followLabel;
    const message = visible ? follower.message() : '';
    status.hidden = !message;
    if (status.textContent !== message) status.textContent = message;
    const actionLabel = enabled ? 'Stop following' : 'Use & follow';
    action.hidden = !enabled && !follower.saved();
    action.dataset.kind = enabled ? 'stop' : 'follow';
    if (action.textContent !== actionLabel) action.textContent = actionLabel;
  }

  chip.addEventListener('click', () => setOpen(panel.hidden), options);
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.hidden) return;
    event.preventDefault();
    setOpen(false, { returnFocus: true });
  }, options);
  root.addEventListener('focusout', ({ relatedTarget }) => {
    if (relatedTarget && !root.contains(relatedTarget)) setOpen(false);
  }, options);
  document.addEventListener('pointerdown', event => {
    if (!panel.hidden && !root.contains(event.target)) setOpen(false);
  }, { capture: true, signal });
  action.addEventListener('click', () => {
    if (follower.state().enabled) follower.pause();
    else follower.followSave();
    refresh();
    if (action.hidden) select.focus({ preventScroll: true });
  }, options);
  select.addEventListener('change', refresh, options);
  document.addEventListener('kenzan:quest-filter', refresh, options);
  const unsubscribe = follower.subscribe(refresh);
  signal.addEventListener('abort', unsubscribe, { once: true });
  refresh();
  return { close: () => setOpen(false) };
}
