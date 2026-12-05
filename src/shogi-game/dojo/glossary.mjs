import { canFocus, focusLessonControl } from './focus.mjs';

export function mountDojoGlossary(root, { signal }) {
  const document = root.ownerDocument;
  const trigger = root.querySelector('[data-shogi-glossary-open]');
  const dialog = root.querySelector('[data-dojo-glossary-dialog]');
  const closeButton = dialog.querySelector('[data-dojo-glossary-close]');
  const closeSubscriptions = new Set();
  let shown = false;
  let opener;
  let restore = true;
  let backdropPress = false;

  // The public controls stop working once this mount's signal aborts; a later mount owns the dialog then.
  function openGlossary(source = trigger) {
    if (signal.aborted || dialog.open) return false;
    backdropPress = false;
    opener = source;
    restore = true;
    shown = true;
    dialog.showModal();
    focusLessonControl(closeButton);
    return true;
  }

  function closeGlossary({ restoreFocus = true } = {}) {
    if (signal.aborted || !shown || !dialog.open) return false;
    restore = restoreFocus;
    dialog.close();
    return true;
  }

  // Each opening is closed once: a close queued by an earlier mount of the same dialog is ignored here.
  dialog.addEventListener('close', () => {
    if (dialog.open || !shown) return;
    shown = false;
    const previous = opener;
    opener = undefined;
    if (restore && canFocus(previous)) focusLessonControl(previous);
    for (const subscription of [...closeSubscriptions]) {
      if (closeSubscriptions.has(subscription)) subscription.listener();
    }
  }, { signal });
  trigger.addEventListener('click', () => openGlossary(), { signal });
  root.addEventListener?.('click', event => {
    const source = event.target.closest('[data-dojo-glossary-open]');
    if (source) openGlossary(source);
  }, { signal });
  closeButton.addEventListener('click', () => closeGlossary(), { signal });
  function onBackdrop({ target, clientX, clientY }) {
    if (target !== dialog) return false;
    const { top, right, bottom, left } = dialog.getBoundingClientRect();
    return clientX < left || clientX >= right || clientY < top || clientY >= bottom;
  }
  dialog.addEventListener('pointerdown', event => { backdropPress = onBackdrop(event); }, { signal });
  dialog.addEventListener('click', event => {
    if (backdropPress && onBackdrop(event)) closeGlossary();
    backdropPress = false;
  }, { signal });

  // A mode runs work it held while the Glossary covered it once the dialog closes, after focus returns to the
  // opener. The listener is removed when the caller's signal aborts.
  function onClose(listener, { signal: until } = {}) {
    if (signal.aborted || until?.aborted) return () => {};
    const remove = () => {
      closeSubscriptions.delete(subscription);
      until?.removeEventListener('abort', remove);
    };
    const subscription = { listener, remove };
    closeSubscriptions.add(subscription);
    until?.addEventListener('abort', remove, { once: true });
    return remove;
  }

  // Teardown closes the dialog only if this mount opened it, without restoring focus, and drops every subscription.
  signal.addEventListener('abort', () => {
    for (const subscription of [...closeSubscriptions]) subscription.remove();
    if (shown && dialog.open) dialog.close();
    shown = false;
    opener = undefined;
  }, { once: true });
  return { openGlossary, closeGlossary, isGlossaryOpen: () => dialog.open, onClose };
}
