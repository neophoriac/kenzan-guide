import { mountBoardMoment } from './board-moment.mjs';
import { ui } from './copy/index.mjs';
import { createDojoIcon } from './icons.mjs';
import { renderRankPlate } from './rank-plate.mjs';

export function mountCourseMoments(pane, { signal, onContinue, onCloseDone, onPath, onNextChapter }) {
  const board = mountBoardMoment(pane, signal);
  if (!board) return;
  const document = pane.ownerDocument;
  const create = (tag, text) => {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    return element;
  };
  const card = () => {
    const element = create('div');
    element.setAttribute('data-dojo-moment-card', '');
    return element;
  };
  const action = (label, icon, handle, primary) => {
    const element = create('button');
    element.type = 'button';
    element.toggleAttribute('data-dojo-primary', Boolean(primary));
    element.append(createDojoIcon(document, icon), create('span', label));
    element.addEventListener('click', handle, { signal });
    return element;
  };
  const done = card();
  const doneTitle = pane.querySelector('[data-dojo-done-title]');
  const slots = ['instruction-copy', 'done-note', 'actions', 'chapter-suggested-opponent'].map(hook => {
    const control = pane.querySelector(`[data-dojo-${hook}]`);
    const marker = document.createComment(hook);
    control.before(marker);
    return { control, marker };
  });

  function hide() {
    board.hide();
    if (done.children.length) {
      for (const { control, marker } of slots) marker.after(control);
    }
  }

  // The hanko and Mastered label lead Lesson complete when the lesson's last puzzle brought mastery.
  const masteryStamp = create('div');
  masteryStamp.setAttribute('data-dojo-done-mastery', '');
  const doneHanko = create('span');
  doneHanko.setAttribute('data-dojo-moment-hanko', '');
  doneHanko.setAttribute('aria-hidden', 'true');
  doneHanko.lang = 'ja';
  const masteryLabel = create('span', ui.lesson.doneStamp);
  masteryStamp.append(doneHanko, masteryLabel);
  // Lesson complete is described by its visible outcome; the board moment skips the hidden ones.
  const doneDescription = [masteryLabel,
    ...['done-steps-left', 'chapter-done', 'tally', 'without-help', 'done-note'].map(hook => pane.querySelector(`[data-dojo-${hook}]`))];

  function showDone(mastery) {
    for (const { control } of slots) if (control.parentElement !== done) done.append(control);
    if (mastery) {
      doneHanko.textContent = mastery.seal;
      done.prepend(masteryStamp);
    } else masteryStamp.remove();
    done.toggleAttribute('data-dojo-mastered', Boolean(mastery));
    board.show('done', done, doneTitle, () => {
      hide();
      onCloseDone();
    }, doneDescription);
  }

  function showMastery({ seal, skill, remaining = 0 }) {
    const content = card();
    const stamp = create('span', seal);
    stamp.setAttribute('data-dojo-moment-hanko', '');
    stamp.setAttribute('aria-hidden', 'true');
    stamp.lang = 'ja';
    const pips = create('div');
    pips.setAttribute('data-dojo-moment-pips', '');
    pips.setAttribute('aria-hidden', 'true');
    pips.append(create('i'), create('i'), create('i'));
    const heading = create('h5', ui.lesson.masteryHeading);
    const next = () => {
      hide();
      onContinue();
    };
    const body = create('p', ui.lesson.mastered({ skill }));
    content.append(stamp, heading, body, pips);
    const more = remaining > 0 && create('p', ui.lesson.masteryMore({ count: remaining }));
    if (more) {
      more.setAttribute('data-dojo-moment-more', '');
      content.append(more);
    }
    content.append(action(ui.lesson.continue, 'next', next, true));
    board.show('mastery', content, heading, next, [body, more]);
  }

  function showRankUp({ cleared, chapter, nextChapter }, mastery) {
    const copy = ui.lesson.rankUp;
    const content = card();
    const heading = create('h5', copy.heading({ rank: ui.path.rank.name({ cleared }) }));
    const body = create('p', (cleared === 12 ? copy.top : copy.body)({ chapter }));
    content.append(heading, body, renderRankPlate(document, cleared));
    // Moving on is the main path forward; The Path stays as the secondary way out.
    if (nextChapter) {
      content.append(action(copy.nextChapter({ chapter: nextChapter.title }), 'next', () => onNextChapter(nextChapter.id), true));
    }
    content.append(action(copy.back, 'path', onPath, !nextChapter));
    board.show('rank', content, heading, () => showDone(mastery), [body]);
  }

  return { showDone, showMastery, showRankUp, hide, focusPrimary: board.focusPrimary,
    get active() { return board.active; } };
}
