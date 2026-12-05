(() => {
  // Ranked Matches ladder order. Entry N names the guide's shogi-rank-N checklist key.
  const shogiRankNames = Object.freeze([
    '10th Kyu', '9th Kyu', '8th Kyu', '7th Kyu', '6th Kyu', '5th Kyu', '4th Kyu', '3rd Kyu', '2nd Kyu', '1st Kyu',
    '1st Dan', '2nd Dan', '3rd Dan', '4th Dan', '5th Dan', '6th Dan', '7th Dan', '8th Dan', '9th Dan', '10th Dan',
    'Shogi King',
  ]);
  // Narikin's 31 opponents in native taikyoku/kyokumen order. Opponent i's win
  // is SHOGI scenario state i + 1. Each Kyu rank has two opponents; each Dan
  // rank and Shogi King have one.
  const shogiOpponents = Object.freeze([
    'Nukesaku', 'Kantaro', 'Ofu', 'Torachiyo', 'Tarosuke', 'Iwahiko', 'Ennosuke', 'Heikichi', 'Shinemon', 'Tatsugoro',
    'Keizo', 'Kyuhei', 'Gonzaemon', 'Kyubei', 'Keikichi', 'Daian', 'Kameshiro', 'Eizaemon', 'Ihei', 'Jinbei',
    'Kennosuke', 'Yujiro', 'Fujihiko', 'Danji', 'Oyuki', 'Zenzaburo', 'Kotetsu', 'Mankichi', 'Eisuke', 'Houo', 'Seio',
  ].map((name, index) => Object.freeze({ name, state: index + 1, rank: index < 20 ? (index >> 1) + 1 : index - 9 })));
  const firstMenuReach = 3; // 8th Kyu

  // The save records each ranked opponent's win and no separate player rank.
  // Kiryu's rank is the highest rank he has beaten, as beating Seio makes him
  // Shogi King. Narikin's menu (main executable 0x336270) lists opponents up
  // to two ranks above that rank, never below 8th Kyu. `won(state)` reports
  // one SHOGI scenario flag from the save.
  function readShogiRank(won) {
    const beaten = shogiOpponents.filter(({ state }) => won(state));
    const highest = Math.max(0, ...beaten.map(({ rank }) => rank));
    const reach = Math.max(firstMenuReach, Math.min(shogiRankNames.length, highest + 2));
    const beatenByRank = {};
    for (const { name, rank } of beaten) (beatenByRank['shogi-rank-' + rank] ??= []).push(name);
    return {
      rank: highest ? shogiRankNames[highest - 1] : null,
      opponentsBeaten: beaten.length,
      opponentCount: shogiOpponents.length,
      menuReach: shogiRankNames[reach - 1],
      beatenByRank,
    };
  }

  if (typeof module === 'object' && module.exports) module.exports = { readShogiRank, shogiRankNames, shogiOpponents };
  else window.readKenzanShogiRank = readShogiRank;
})();
