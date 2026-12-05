(() => {
  // Kiryu's ranked standing in Minigames › Shogi › Ranked Matches: one board
  // panel under the heading, and a note on each ladder row where he has won.
  // Everything stays hidden until a gameplay save has been read, so a missing
  // save never reads as unranked.
  function shogiRankText(record) {
    if (!record) return null;
    const { rank, opponentsBeaten, opponentCount, menuReach } = record;
    const tally = `${opponentsBeaten} of ${opponentCount} opponents beaten`;
    if (rank === 'Shogi King') return { title: 'Kiryu is Shogi King', detail: `${tally} · Ranked matches are now free` };
    const next = menuReach === 'Shogi King' ? 'Seio unlocked' : `Ranked menu reaches ${menuReach}`;
    if (!rank) return { title: 'Kiryu is unranked', detail: `No ranked wins yet · ${next}` };
    return { title: `Kiryu is ${rank}`, detail: `${tally} · ${next}` };
  }

  function beatenText(names) {
    return names?.length ? 'Beat ' + names.join(' and ') : '';
  }

  function mountShogiRank(root = document) {
    // Capture the ladder notes before the checklist owner detaches closed tables.
    const panel = root.querySelector('[data-shogi-rank]');
    const title = panel?.querySelector('[data-shogi-rank-title]');
    const detail = panel?.querySelector('[data-shogi-rank-detail]');
    const notes = [...root.querySelectorAll('[data-shogi-beaten]')];
    return snapshot => {
      const record = snapshot?.minigames?.shogiRank;
      const text = shogiRankText(record);
      if (panel) {
        panel.hidden = !text;
        if (text && title.textContent !== text.title) title.textContent = text.title;
        if (text && detail.textContent !== text.detail) detail.textContent = text.detail;
      }
      for (const note of notes) {
        const value = beatenText(record?.beatenByRank[note.dataset.shogiBeaten]);
        note.hidden = !value;
        if (note.textContent !== value) note.textContent = value;
      }
    };
  }

  if (typeof module === 'object' && module.exports) module.exports = { shogiRankText, beatenText, mountShogiRank };
  else window.mountKenzanShogiRank = mountShogiRank;
})();
