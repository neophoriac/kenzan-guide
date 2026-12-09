// Completion stamps: the red "Complete" stamp on tracker rows whose checklist is finished.
// This owner shows or hides each row's stamp and gives a row that finishes during the visit one
// stamp-down. The tracker reports counts; completion-stamps.css draws the stamp and its motion,
// and each tracker theme places it in its rows.
function isChecklistComplete(done, total) {
  return total > 0 && done === total;
}

// roots: elements that contain stamps, listened to for the end of a stamp-down.
function createCompletionStamps(roots, signal) {
  // Rows already finished when the tracker first counts show their stamp without motion.
  let settled = false;
  const finishStampDown = ({ target }) => {
    if (target.classList?.contains('completion-stamp')) target.removeAttribute('data-stamp-new');
  };
  for (const root of roots) root.addEventListener('animationend', finishStampDown, { signal });

  return {
    // stamp: a row's .completion-stamp; its parent row carries data-checklist-complete for layout.
    set(stamp, done, total) {
      const complete = isChecklistComplete(done, total);
      const row = stamp.parentElement;
      if (row.hasAttribute('data-checklist-complete') === complete) return;
      row.toggleAttribute('data-checklist-complete', complete);
      stamp.hidden = !complete;
      // A hidden stamp keeps this mark until it is first seen, so the stamp-down plays when it shows.
      stamp.toggleAttribute('data-stamp-new', complete && settled);
    },
    settle() {
      settled = true;
    },
  };
}
