import { canFocus } from './focus.mjs';
import { isShogiGamePage } from './lesson-layout.mjs';
import { closeShogiPhoneCardWithin } from '../phone-card.mjs';

export function mountBoardMoment(pane, signal) {
  if (!isShogiGamePage(pane)) return;
  const document = pane.ownerDocument;
  const game = pane.closest('[data-shogi-game]');
  const layer = document.createElement('div');
  const blocked = new Set();
  const headingId = pane.hasAttribute('data-dojo-library-lesson') ? 'dojo-library-moment' : 'dojo-course-moment';
  layer.setAttribute('role', 'dialog');
  layer.setAttribute('aria-modal', 'true');
  layer.setAttribute('aria-labelledby', headingId);
  // A click on the scrim or the card's text keeps focus in the dialog, so Escape still reaches it.
  layer.tabIndex = -1;
  layer.hidden = true;
  pane.querySelector('.shogi-board-bezel').append(layer);
  const describedBy = new Set();
  let dismiss;
  let activeHeading;

  function buttons() {
    return [...layer.querySelectorAll('button')].filter(button =>
      button.getAttribute('aria-disabled') !== 'true' && canFocus(button));
  }

  function focusPrimary() {
    if (layer.hidden) return false;
    const controls = buttons();
    const target = controls.find(button => button.hasAttribute('data-dojo-primary'))
      ?? controls[0] ?? activeHeading;
    target?.focus({ preventScroll: true });
    return Boolean(target);
  }

  function hide() {
    if (layer.hidden) return;
    layer.hidden = true;
    activeHeading.removeAttribute('id');
    activeHeading.removeAttribute('tabindex');
    activeHeading = undefined;
    dismiss = undefined;
    undescribe();
    for (const element of blocked) element.inert = false;
    blocked.clear();
  }

  function undescribe() {
    layer.removeAttribute('aria-describedby');
    for (const element of describedBy) element.removeAttribute('id');
    describedBy.clear();
  }

  // The page's live regions sit in the inert rail while a moment shows, so the dialog itself is described by
  // its visible outcome text and a screen reader reads it as focus enters. An open card shown again with
  // updated text is described afresh.
  function describe(elements) {
    undescribe();
    const shown = element => element && layer.contains(element) && !element.closest('[hidden]') && element.textContent.trim();
    const ids = elements.filter(shown).map((element, index) => {
      if (!element.id) {
        element.id = `${headingId}-text-${index + 1}`;
        describedBy.add(element);
      }
      return element.id;
    });
    if (ids.length) layer.setAttribute('aria-describedby', ids.join(' '));
  }

  function show(kind, content, heading, onDismiss, description = []) {
    if (!layer.hidden && layer.firstElementChild === content) {
      describe(description);
      return;
    }
    hide();
    activeHeading = heading;
    heading.id = headingId;
    heading.tabIndex = -1;
    layer.dataset.dojoBoardMoment = kind;
    layer.replaceChildren(content);
    dismiss = onDismiss;
    // On a phone a moment can open from the expanded controls; they collapse first so the moment can take focus.
    closeShogiPhoneCardWithin(game);
    layer.hidden = false;
    describe(description);
    for (let node = layer; node !== game; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling === node || sibling.inert || sibling.hasAttribute('aria-live') || sibling.getAttribute('role') === 'status') continue;
        sibling.inert = true;
        blocked.add(sibling);
      }
    }
    focusPrimary();
  }

  layer.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    if (key === 'escape') {
      event.preventDefault();
      event.stopPropagation();
      dismiss?.();
    }
    if (key !== 'tab') return;
    const controls = buttons();
    const edge = event.shiftKey ? controls[0] : controls.at(-1);
    if (edge && event.target !== edge && controls.includes(event.target)) return;
    event.preventDefault();
    (event.shiftKey ? controls.at(-1) : controls[0])?.focus();
  }, { signal });
  // A click on the inert page beside the moment lands on an ancestor; focus stays in the dialog so Escape still works.
  game.addEventListener('mousedown', event => {
    if (!layer.hidden && !layer.contains(event.target)) event.preventDefault();
  }, { signal });
  signal.addEventListener('abort', hide, { once: true });
  return { show, hide, focusPrimary, get active() { return !layer.hidden; } };
}
