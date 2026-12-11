(() => {
  // Text for the "Saved record" cells of In-game minigame records, keyed by
  // data-minigame-result. The save summary comes from readMinigameSummary.
  const parlorGames = ['tokkuri', 'konpira', 'karuta', 'tosenkyo'];
  const masteryTotals = [['yabusame', 4], ['melon', 6], ['waterfall', 5], ['scarecrow', 12], ['jiraiya', 7]];
  const points = value => value.toLocaleString('en') + ' points';
  const counted = (count, one, many) => `${count.toLocaleString('en')} ${count === 1 ? one : many}`;
  // Append a saved counter only when the game has counted something.
  const withCount = (text, count, one, many) =>
    Number.isSafeInteger(count) && count > 0 ? `${text} · ${counted(count, one, many)}` : text;

  function ryo(value) {
    // Kabuki payouts are saved in mon; 10,000 mon make one ryō.
    const mon = Math.abs(value) % 10000;
    return `${value < 0 ? '−' : ''}${Math.floor(Math.abs(value) / 10000).toLocaleString('en')} ryō`
      + (mon ? ` ${mon.toLocaleString('en')} mon` : '');
  }

  function kabukiText(best, last) {
    if (!Number.isSafeInteger(last) || last <= 0) return `Best: ${ryo(best)}`;
    return `Best: ${ryo(best)} · Last performance: ${ryo(last)}`;
  }

  function minigameResultText(record) {
    if (!record) return {};
    const { scores, attempted, mastered, stats } = record;
    const entries = {
      'turtle-racing': `${record.turtleRacesWon} of 63 races won`,
      shogi: `${record.shogiChallengesWon} of 11 challenges won · ${record.shogiKing ? 'Shogi King' : 'Seio victory pending'}`,
      mahjong: attempted.mahjong
        ? withCount(points(scores['mahjong-50000']), stats?.mahjongMatches, 'match started', 'matches started') : '—',
      'koi-koi': attempted['koi-koi'] ? [3, 6, 9, 12].map(rounds =>
        `${rounds} rounds · ${points(scores['koi-koi-' + rounds])}`).join(' / ') : '—',
      'cho-han': attempted['cho-han']
        ? withCount(points(scores['cho-han-200000']), stats?.choHanGames, 'game played', 'games played') : '—',
      'cee-lo': attempted['cee-lo']
        ? withCount(points(scores['cee-lo-200000']), stats?.ceeLoGames, 'game played', 'games played') : '—',
      kabuki: attempted.kabuki ? kabukiText(scores['kabuki-1000'], stats?.kabukiLast) : '—',
    };
    for (const [game, total] of masteryTotals) entries[game] = `${mastered[game]} of ${total} mastery targets met`;
    for (const game of parlorGames) {
      const beaten = `${record.victories.filter(key => key.startsWith('minigame-' + game + '-')).length} of 4 opponents beaten`;
      // Iroha Karuta keeps no score. A zero best means no finished match was saved.
      const best = stats?.parlorBest?.[game];
      entries[game] = best > 0 ? `${beaten} · Best score: ${best.toLocaleString('en')}`
        : best === 0 && attempted[game] ? `${beaten} · No saved score` : beaten;
    }
    return entries;
  }

  if (typeof module === 'object' && module.exports) module.exports = { minigameResultText };
  else window.kenzanMinigameResultText = minigameResultText;
})();
