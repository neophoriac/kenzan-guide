const savedDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'short', timeStyle: 'medium' });

export function mountFreePlaySaveView({ root, saves, opponentName, getGame, restoreGame, signal }) {
  const save = root.querySelector('[data-shogi-save]');
  const trigger = root.querySelector('summary');
  const select = root.querySelector('select');
  const load = root.querySelector('[data-shogi-load-save]');
  const remove = root.querySelector('[data-shogi-remove-save]');
  const status = root.querySelector('[data-shogi-save-status]');
  let slots = [];
  let listError;
  let refusal = '';

  // A blocked Save stays focusable, so activating it can explain why, as Take Back does.
  function renderSave() {
    const why = saves.blockReason(getGame());
    if (why) {
      save.setAttribute('aria-disabled', 'true');
      save.title = why;
      return;
    }
    save.removeAttribute('aria-disabled');
    save.removeAttribute('title');
    // Once saving is possible again, its earlier refusal no longer applies.
    if (refusal && status.textContent === refusal) status.textContent = '';
    refusal = '';
  }

  function buttons() {
    const slot = slots.find(game => game.id === select.value);
    select.title = slot ? select.selectedOptions[0].textContent : '';
    load.disabled = !slot || slot.unavailable;
    remove.disabled = !slot;
    select.disabled = !slots.length;
  }

  function list(selectedId = select.value) {
    try {
      slots = saves.list();
      if (status.textContent === listError) status.textContent = '';
      listError = undefined;
    } catch (error) {
      slots = [];
      listError = error.message;
      status.textContent = listError;
    }
    select.replaceChildren(...slots.map(slot => {
      const label = slot.unavailable ? 'Unreadable saved game'
        : `${savedDate.format(slot.savedAt)} · ${opponentName(slot.opponentId)} · ${slot.moveCount} ${slot.moveCount === 1 ? 'move' : 'moves'}`;
      return new Option(label, slot.id);
    }));
    if (!slots.length) select.append(new Option('No saved games', ''));
    if (slots.some(slot => slot.id === selectedId)) select.value = selectedId;
    buttons();
  }

  root.addEventListener('toggle', () => { if (root.open) list(); }, { signal });
  select.addEventListener('change', buttons, { signal });
  save.addEventListener('click', () => {
    const why = saves.blockReason(getGame());
    if (why) {
      status.textContent = refusal = why;
      return;
    }
    try {
      const slot = saves.save(getGame());
      list(slot.id);
      status.textContent = 'Game saved in this browser.';
    } catch (error) { status.textContent = error.message; }
  }, { signal });
  load.addEventListener('click', () => {
    try {
      const game = saves.load(select.value);
      restoreGame(game);
      status.textContent = game.cpuStateIncomplete
        ? 'Saved game loaded. The CPU may respond differently because this save lacks its full search state.'
        : 'Saved game loaded.';
    } catch (error) { status.textContent = error.message; }
  }, { signal });
  remove.addEventListener('click', () => {
    try {
      saves.remove(select.value);
      status.textContent = 'Saved game deleted.';
      list();
      (slots.length ? select : save).focus();
    } catch (error) { status.textContent = error.message; }
  }, { signal });

  /** Show or hide the saves, and keep Save's blocked state current. Called on every board refresh. */
  return function render(visible) {
    renderSave();
    if (root.hidden === !visible) return;
    root.hidden = !visible;
    status.textContent = '';
    if (!visible) {
      if (root.contains(document.activeElement)) trigger.blur();
      root.open = false;
    }
  };
}
