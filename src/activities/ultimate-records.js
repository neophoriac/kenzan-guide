(() => {
  // Text for the Ultimate Match "Saved record" cells, from readUltimateRecords.
  function formatFrames(frames) {
    // The game counts match time in 60 Hz frames. Truncate each component,
    // like the guide's other saved times, instead of rounding the total.
    const minutes = Math.floor(frames / 3600);
    const seconds = Math.floor(frames / 60) % 60;
    const hundredths = Math.floor((frames % 60) * 100 / 60);
    return `${minutes}:${String(seconds).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
  }

  function resultText(measure, result) {
    if (!Number.isSafeInteger(result) || result < 0) return '';
    switch (measure) {
      case 'remaining': return `${formatFrames(result)} remaining`;
      case 'time': return `Finished in ${formatFrames(result)}`;
      case 'health': return `${result}% health`;
      case 'tips': return `${result.toLocaleString('en')} ryō in tips`;
      case 'damage': return `${result.toLocaleString('en')} damage`;
      default: return ''; // Clear=S matches store no result.
    }
  }

  function ultimateRecordText(record) {
    if (!record) return '—';
    if (record.status === 'none') return 'Not played';
    if (record.status === 'failed') return 'Not cleared yet';
    if (record.status !== 'cleared') return 'Record unavailable';
    const rank = record.rank === 4 ? 'S rank' : `Best rank: ${record.rank} of 4`;
    const result = resultText(record.measure, record.result);
    return result ? `${rank} · ${result}` : rank;
  }

  function mountUltimateRecords(root = document) {
    // Capture cells before the checklist loader detaches closed tables.
    const cells = [...root.querySelectorAll('[data-ultimate-record]')];
    return snapshot => {
      const records = snapshot?.ultimate;
      for (const cell of cells) cell.textContent = ultimateRecordText(records?.[cell.dataset.ultimateRecord]);
    };
  }

  if (typeof module === 'object' && module.exports) module.exports = { ultimateRecordText, mountUltimateRecords, formatFrames };
  else window.mountKenzanUltimateRecords = mountUltimateRecords;
})();
