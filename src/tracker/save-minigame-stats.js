(() => {
  // Saved minigame counters and single-match bests beside the Completion List
  // values. Offsets are gameplay USERDATA offsets. Evidence:
  // research/kenzan60/minigame-save-records-20261211/README.md.
  function readMinigameStats(data) {
    // The gameplay-save reader validates the full USERDATA header first. This
    // bounded helper also accepts a DataView into an offset ArrayBuffer slice.
    try {
      if (Object.prototype.toString.call(data) !== '[object DataView]' || data.byteLength < 0x983c) return undefined;
      const count = offset => data.getUint32(offset, false);
      return {
        // mng_mahjong 0xadf8–0xae38 adds one as each match starts.
        mahjongMatches: count(0x9264),
        // mng_chohan 0x75a8 and mng_tintiro 0x1ac60 add one per game; these
        // play counters sit beside the cumulative points the guide already reads.
        choHanGames: count(0x935c),
        ceeLoGames: count(0x9350),
        // Each parlor module stores a finished match's score only when it beats
        // the saved one: mng_konpira 0x6874, mng_bowling 0x74c0 (normal mode),
        // mng_tousenkyo 0x16a8.
        parlorBest: { konpira: count(0x981c), tokkuri: count(0x982c), tosenkyo: count(0x9838) },
        // Main counter 4 (FUN_00106fdc): the latest performance's payout in mon.
        // FUN_00184f30 later copies it into the best (0x710c) when it is higher.
        kabukiLast: data.getInt32(0x7108, false),
      };
    } catch {
      return undefined; // A detached/unavailable buffer is not an empty record.
    }
  }

  if (typeof module === 'object' && module.exports) module.exports = { readMinigameStats };
  else window.readKenzanMinigameStats = readMinigameStats;
})();
