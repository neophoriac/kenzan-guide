import { takeBackName } from './take-back.mjs';

const plural = count => `${count} Take Back${count === 1 ? '' : 's'}`;

// Retail message 13 defaults to declining; message 14, after the CPU's winning move, to Take Back.
// The board, its message and the uses-left dots already show the situation, so the dialog
// only asks. Its description repeats the situation for screen readers.
function dialogCopy(kind, { remaining, outcome }) {
  const title = 'Use a Take Back?';
  const after = `You’ll have ${plural(remaining - 1)} left.`;
  if (kind === 'loss') {
    const loss = outcome === 'checkmate' ? 'Checkmate.' : 'You have no legal move.';
    return {
      title,
      text: `${loss} Take Back removes the CPU’s move and your move before it. ${after} If you accept the loss, the CPU wins.`,
      decline: 'Accept loss', preferred: 'accept',
    };
  }
  return {
    title,
    text: `This removes the CPU’s reply and your move before it. ${after}`,
    decline: 'No', preferred: 'decline',
  };
}

/** The Take Back control with its uses-left dots, the reason it is unavailable, and the confirmation it opens. */
export function mountTakeBackView(root, { signal, onActivate }) {
  const button = root.querySelector('[data-shogi-take-back]');
  const dots = button.querySelector('[data-shogi-take-back-dots]');
  const reason = root.querySelector('[data-shogi-take-back-reason]');
  const explanation = root.querySelector('[data-shogi-take-back-explain]');
  const dialog = root.querySelector('[data-shogi-take-back-dialog]');
  const title = dialog.querySelector('[data-shogi-take-back-title]');
  const text = dialog.querySelector('[data-shogi-take-back-text]');
  const accept = dialog.querySelector('[data-shogi-take-back-accept]');
  const decline = dialog.querySelector('[data-shogi-take-back-decline]');
  let settle;
  let opener;
  let asking;

  // An unavailable Take Back stays focusable, so activating it can explain why.
  button.addEventListener('click', () => onActivate(), { signal });

  /** `explain` shows the reason after an unavailable Take Back was activated, in its own status. */
  function render({ visible, allowance = 0, remaining = 0, available = false, reason: why = '', explain = false }) {
    button.hidden = !visible;
    const shown = visible && explain && !available ? why : '';
    if (explanation.textContent !== shown) explanation.textContent = shown;
    if (!visible) return;
    [...dots.children].forEach((dot, index) => dot.toggleAttribute('data-filled', index < remaining));
    button.setAttribute('aria-label', takeBackName(allowance, remaining));
    button.setAttribute('aria-disabled', String(!available));
    if (available) button.removeAttribute('title');
    else button.title = why;
    if (reason.textContent !== why) reason.textContent = why;
  }

  function respond(answer) {
    const resolve = settle;
    // A loss offer left for later can be reopened from the Take Back control.
    const target = answer === 'later' && button.getClientRects().length ? button : opener;
    settle = undefined;
    opener = undefined;
    asking = undefined;
    if (dialog.open) dialog.close();
    if (answer !== 'dismissed' && target?.isConnected && target.getClientRects().length) target.focus({ preventScroll: true });
    resolve?.(answer);
  }

  // Escape, Back or a close from elsewhere declines the ordinary question. On the loss offer,
  // declining would end the match, so only Accept loss does that; dismissing leaves it open.
  const dismissed = () => asking === 'loss' ? 'later' : 'decline';
  accept.addEventListener('click', () => respond('accept'), { signal });
  decline.addEventListener('click', () => respond('decline'), { signal });
  dialog.addEventListener('keydown', event => {
    // Keep Escape from also clearing board input underneath.
    if (event.key === 'Escape') event.stopPropagation();
  }, { signal });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    respond(dismissed());
  }, { signal });
  // A stale close event after a new question opened is ignored.
  dialog.addEventListener('close', () => { if (!dialog.open && settle) respond(dismissed()); }, { signal });

  /**
   * Ask to take back. Resolves to accept or decline; to later when the loss offer is
   * dismissed and stays open; or to dismissed when the board closes.
   */
  function ask(kind, details) {
    if (settle) return Promise.resolve('dismissed');
    asking = kind;
    const copy = dialogCopy(kind, details);
    title.textContent = copy.title;
    text.textContent = copy.text;
    decline.textContent = copy.decline;
    const preferred = copy.preferred === 'accept' ? accept : decline;
    accept.toggleAttribute('data-preferred', preferred === accept);
    decline.toggleAttribute('data-preferred', preferred === decline);
    opener = root.ownerDocument.activeElement;
    const answer = new Promise(resolve => { settle = resolve; });
    dialog.showModal();
    preferred.focus({ preventScroll: true });
    return answer;
  }

  function dismiss() {
    if (settle || dialog.open) respond('dismissed');
  }

  signal.addEventListener('abort', dismiss, { once: true });
  return {
    button, dots, render, ask, dismiss,
    get asking() { return Boolean(settle); },
    /** The shown reason for an unavailable Take Back, or null. */
    get explanation() { return explanation.textContent ? explanation : null; },
  };
}
