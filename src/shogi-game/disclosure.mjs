// A button that shows and hides a set of choices. The disclosure owns whether the choices are
// open: opening moves focus to the first available choice, and Escape, a press elsewhere, Tab
// out or a control marked `data-shogi-dismiss` closes them. By default a choice closes them
// too; a panel that keeps working after a choice (`closeOnChoice: false`) stays open. The
// caller owns how the choices appear (`show`) and what each one does.
export function createDisclosure({ button, panel, choices, show, signal, closeOnChoice = true }) {
  const document = button.ownerDocument;
  let expanded = false;
  const within = node => Boolean(node) && (button.contains(node) || panel.contains(node));

  function set(value) {
    if (expanded === value) return;
    expanded = value;
    button.setAttribute('aria-expanded', String(value));
    show(value);
  }

  // Closing from inside the choices returns focus to the button that opened them.
  function close({ focus = false } = {}) {
    if (!expanded) return;
    const inside = panel.contains(document.activeElement);
    set(false);
    if ((focus || inside) && button.isConnected && !button.hidden) button.focus({ preventScroll: true });
  }

  function open() {
    set(true);
    choices().find(choice => !choice.closest('[hidden]'))?.focus({ preventScroll: true });
  }

  function toggle() {
    if (expanded) close({ focus: true });
    else open();
  }

  // A choice closes the set before its own handler runs.
  panel.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (!control || !expanded) return;
    if (control.closest('[data-shogi-dismiss]')) close({ focus: true });
    else if (closeOnChoice) set(false);
  }, { signal });
  // Escape closes the choices before any other Escape handling sees it.
  const escape = event => {
    if (!expanded || event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    close({ focus: true });
  };
  button.addEventListener('keydown', escape, { signal });
  panel.addEventListener('keydown', escape, { signal });
  document.addEventListener('pointerdown', event => {
    if (expanded && !within(event.target)) set(false);
  }, { signal });
  for (const element of [button, panel]) {
    element.addEventListener('focusout', event => {
      if (expanded && event.relatedTarget && !within(event.relatedTarget)) set(false);
    }, { signal });
  }

  return { open, close, toggle, get expanded() { return expanded; } };
}
