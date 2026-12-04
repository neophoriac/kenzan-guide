import { moveLabel } from './board-view.mjs';
import { setSquareText } from './square-reference.mjs';

const scoreNumber = new Intl.NumberFormat('en', { signDisplay: 'exceptZero', maximumFractionDigits: 0 });

function estimatedScore(score) {
  if (!Number.isFinite(score?.value)) return '';
  if (score.type === 'mate') {
    const side = score.value > 0 ? 'Mate' : 'Mated';
    return score.distanceUnknown ? side : `${side} in ${Math.abs(score.value)}`;
  }
  return score.type === 'cp' ? scoreNumber.format(score.value) : '';
}

const scoreTone = score => !Number.isFinite(score?.value) || score.value === 0 ? '' : score.value > 0 ? 'up' : 'down';

function setText(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function setHidden(element, hidden) {
  if (element.hidden !== hidden) element.hidden = hidden;
}

// Deep analysis runs and reports inside the suggestion bubble. This view owns that section:
// the search's progress and Stop, the candidate moves as they arrive, the one-line preview
// of a chosen move with its neighbours, and where keyboard focus goes when a control hides.
// The game owns the search, the chosen move and what each command does.
export function mountHintAnalysis(root, { signal, onStop, onSelect, onAgain }) {
  const get = name => root.querySelector(`[data-shogi-analysis${name ? '-' + name : ''}]`);
  const section = get('');
  const button = root.querySelector('[data-shogi-deep-analysis]');
  const spinner = get('spinner');
  const heading = get('heading');
  const detail = get('detail');
  const previous = get('previous');
  const next = get('next');
  const all = get('list');
  const again = get('again');
  const dismiss = get('close');
  const feedback = get('notice');
  const list = get('lines');
  const foot = get('foot');
  const live = get('live');
  const document = root.ownerDocument;
  let rows = new Map();
  let displayedResult;
  let compact = false;
  let last = {};

  button.addEventListener('click', () => onStop(), { signal });
  again.addEventListener('click', () => onAgain(), { signal });
  list.addEventListener('click', event => {
    const move = event.target.closest('[data-shogi-analysis-move]')?.dataset.shogiAnalysisMove;
    if (!rows.has(move)) return;
    // A finished list folds to the chosen move, so the board stays in view.
    if (!last.searching) compact = true;
    onSelect(move);
  }, { signal });
  for (const [control, step] of [[previous, -1], [next, 1]]) {
    control.addEventListener('click', () => {
      const moves = [...rows.keys()];
      const target = moves[moves.indexOf(last.selected) + step];
      if (target) onSelect(target);
    }, { signal });
  }
  all.addEventListener('click', () => {
    compact = false;
    render(last);
    rows.get(last.selected)?.control.focus({ preventScroll: true });
  }, { signal });

  function createRow(move) {
    const item = document.createElement('li');
    const control = document.createElement('button');
    const label = document.createElement('span');
    const estimate = document.createElement('span');
    control.type = 'button';
    control.dataset.shogiAnalysisMove = move;
    label.className = 'shogi-analysis-move';
    estimate.className = 'shogi-analysis-score';
    control.append(label, estimate);
    item.append(control);
    return { item, control, label, estimate };
  }

  function showResult(result) {
    if (displayedResult === result) return;
    if (result?.position !== displayedResult?.position) compact = false;
    displayedResult = result;
    const next = new Map();
    for (const { move, score } of result?.lines ?? []) {
      const row = rows.get(move) ?? createRow(move);
      setSquareText(row.label, moveLabel(result.position, move), true);
      setText(row.estimate, estimatedScore(score));
      row.estimate.dataset.tone = scoreTone(score);
      setHidden(row.estimate, !row.estimate.textContent);
      next.set(move, row);
    }
    for (const [move, row] of rows) {
      if (!next.has(move)) row.item.remove();
    }
    Array.from(next.values()).forEach(({ item }, index) => {
      const current = list.children[index];
      if (item !== current) list.insertBefore(item, current ?? null);
    });
    rows = next;
  }

  // A control that hides while focused hands focus to the nearest useful one.
  function keepFocus(focused) {
    if (!focused || !section.contains(focused) || (focused.isConnected && !focused.closest('[hidden]'))) return;
    const candidates = [rows.get(last.selected)?.control, rows.values().next().value?.control,
      next, previous, all, button, again, dismiss];
    candidates.find(control => control?.isConnected && !control.closest('[hidden]'))?.focus({ preventScroll: true });
  }

  function render(state = {}) {
    const { available, searching, result, selected, error, notice, progress = '' } = state;
    last = state;
    const focused = document.activeElement;
    showResult(available || searching ? result : undefined);
    if (!rows.has(selected)) compact = false;
    const folded = compact && !searching;
    for (const [move, row] of rows) {
      const pressed = String(move === selected);
      if (row.control.getAttribute('aria-pressed') !== pressed) row.control.setAttribute('aria-pressed', pressed);
    }
    const message = available || searching ? error || notice || '' : '';
    const moves = [...rows.keys()];
    const index = moves.indexOf(selected);
    if (searching) {
      setText(heading, 'Comparing moves…');
      setText(detail, progress);
    } else if (folded) {
      const line = result.lines[index];
      setSquareText(heading, `${index === 0 ? '★ ' : ''}${moveLabel(result.position, selected)}`, true);
      const estimate = estimatedScore(line?.score);
      setText(detail, [estimate, `move ${index + 1} of ${moves.length}`].filter(Boolean).join(' · '));
    } else {
      setText(heading, rows.size ? 'Candidate moves' : 'Deep analysis');
      setText(detail, rows.size && result?.engineName ? `Engine estimates · ${result.engineName}` : '');
    }
    setHidden(detail, !detail.textContent);
    setHidden(spinner, !searching);
    setHidden(button, !searching);
    setHidden(previous, !folded || index <= 0);
    setHidden(next, !folded || index >= moves.length - 1);
    setHidden(all, !folded);
    setHidden(again, Boolean(searching) || folded || !available);
    setHidden(dismiss, Boolean(searching) || folded);
    setText(feedback, message);
    setHidden(feedback, !message || folded);
    setHidden(list, !rows.size || folded);
    setHidden(foot, !rows.size || folded);
    const visible = Boolean(searching || rows.size || message);
    setHidden(section, !visible);
    keepFocus(focused);
    const ready = rows.size === 1 ? 'One candidate move ready.' : `${rows.size} candidate moves ready.`;
    setText(live, searching ? 'Analyzing candidate moves.' : message || (rows.size ? ready : ''));
    return visible;
  }

  return { button, render, get visible() { return !section.hidden; } };
}
