import { createDisclosure } from './disclosure.mjs';

// The arrow beside the suggestion button opens a bubble over the controls below it. The bubble
// holds the other ways to ask the engine for help, and Deep analysis once it runs, so a choice
// leaves it open. This view owns the arrow and whether the bubble shows; the game decides
// which options apply and what each one does, and the analysis view owns its section.
export function mountMoveHelpMenu(root, { signal, onOpen, onChoose }) {
  const group = root.querySelector('[data-shogi-move-help]');
  const button = group.querySelector('[data-shogi-move-help-more]');
  const list = group.querySelector('[data-shogi-move-help-options]');
  const options = [...list.querySelectorAll('[data-shogi-move-help-option]')];
  // Opening focuses the chosen control, such as the previewed candidate, before the first one.
  const controls = () => [list.querySelector('[aria-pressed="true"]'), ...list.querySelectorAll('button')].filter(Boolean);
  const menu = createDisclosure({ button, panel: list, choices: controls, signal, closeOnChoice: false,
    show(open) { list.hidden = !open; } });

  button.addEventListener('click', () => {
    if (!menu.expanded) onOpen?.(button);
    menu.toggle();
  }, { signal });
  list.addEventListener('click', event => {
    const option = event.target.closest('[data-shogi-move-help-option]');
    if (option && !option.hidden) onChoose(option.dataset.shogiMoveHelpOption, option);
  }, { signal });

  function render({ available, options: shown = [] }) {
    if (button.hidden === available) button.hidden = !available;
    for (const option of options) {
      const hidden = !shown.includes(option.dataset.shogiMoveHelpOption);
      if (option.hidden !== hidden) option.hidden = hidden;
    }
    if (!available) menu.close();
  }

  // The phone card shows the bubble itself above its own row, where this arrow cannot be
  // reached. While it does, the card's menu owns whether the bubble shows.
  const bubble = {
    element: list,
    choices: controls,
    show(open) {
      menu.close();
      list.hidden = !open;
    },
  };

  return { button, bubble, render, close: menu.close, open: menu.open,
    get expanded() { return menu.expanded; } };
}
