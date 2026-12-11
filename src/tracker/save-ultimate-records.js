(() => {
  // Ultimate Match records in the system save (FIXED). Evidence:
  // research/kenzan60/ultimate-match-results-20261211/README.md.
  const ultimateGroups = Object.freeze([['melee', 10], ['duel', 5], ['challenge', 10], ['rebirth', 4], ['ultimate', 4]]);
  const ultimateKeys = Object.freeze(ultimateGroups.flatMap(([group, count]) =>
    Array.from({ length: count }, (_, index) => `${group}-${index + 1}`)));
  // What each match's saved result measures, from its ultimate.bin record
  // (grading type and "Grading Criteria" label), in save order:
  // remaining = time left in 60 Hz frames, time = clear time in 60 Hz frames,
  // health = % health left, tips = ryō, damage = damage dealt, clear = Clear=S (stores 0).
  const ultimateMeasures = Object.freeze([
    'remaining', 'remaining', 'remaining', 'remaining', 'remaining', 'time', 'time', 'time', 'health', 'time',
    'health', 'health', 'health', 'health', 'clear',
    'time', 'time', 'tips', 'remaining', 'time', 'time', 'time', 'damage', 'time', 'remaining',
    'time', 'time', 'time', 'clear',
    'time', 'time', 'time', 'clear',
  ]);

  function readUltimateRecords(data) {
    // The system-save reader checks the 0x0800033c header first. This bounded
    // helper also accepts a DataView into an offset ArrayBuffer slice.
    try {
      if (Object.prototype.toString.call(data) !== '[object DataView]' || data.byteLength < 0x38 + 8 * ultimateKeys.length) return undefined;
      // Record i is 8 bytes at 0x38 + 8i: +1 best rank (0 not played, 1-4
      // cleared with 4 = S, 5 failed), +4 big-endian result. The result
      // handler 0x36a4f4 writes both only when a run earns a higher rank.
      return Object.fromEntries(ultimateKeys.map((key, index) => {
        const rank = data.getUint8(0x39 + 8 * index);
        const result = data.getInt32(0x3c + 8 * index, false);
        const status = rank === 0 ? 'none' : rank === 5 ? 'failed' : rank <= 4 ? 'cleared' : 'unavailable';
        return [key, { rank: status === 'cleared' ? rank : null, result: status === 'cleared' ? result : null,
          measure: ultimateMeasures[index], status }];
      }));
    } catch {
      return undefined; // A detached/unavailable buffer is not an empty record.
    }
  }

  if (typeof module === 'object' && module.exports) module.exports = { readUltimateRecords, ultimateKeys, ultimateMeasures };
  else window.readKenzanUltimateRecords = readUltimateRecords;
})();
