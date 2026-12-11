// Owns the top-bar story chip and its panel. The panel's select is the guide's
// only objective control: guide.js applies its value, and kenzanStoryFollow owns
// following. This owner only shows that state and opens or closes the panel.
// The panel's sync row belongs to the save reader (tracker/story-panel-sync.js);
// closing the panel announces `kenzan:story-panel-close` on the panel for it.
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
    if (open) return;
    panel.dispatchEvent(new CustomEvent('kenzan:story-panel-close'));
    if (returnFocus) chip.focus({ preventScroll: true });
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
    // A finished story holds the filter like a wait, but nothing is pending.
    const followLabel = waiting === 'ended' ? 'Story complete' : waiting ? 'Waiting for save' : 'Following save';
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
  // A link in the panel leads elsewhere in the guide (the tracker's sync
  // controls); following it in this tab closes the panel.
  panel.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (event.target.closest('a[href]')) setOpen(false);
  }, options);
  action.addEventListener('click', () => {
    if (follower.state().enabled) follower.pause();
    else follower.followSave();
    refresh();
    if (!action.hidden) return;
    const next = [...panel.querySelectorAll('[data-guide-story-actions] > :is(button, a)')].find(control => !control.hidden);
    (next ?? select).focus({ preventScroll: true });
  }, options);
  select.addEventListener('change', refresh, options);
  document.addEventListener('kenzan:quest-filter', refresh, options);
  const unsubscribe = follower.subscribe(refresh);
  signal.addEventListener('abort', unsubscribe, { once: true });
  refresh();
  return { close: () => setOpen(false) };
}
