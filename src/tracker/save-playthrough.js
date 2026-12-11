(() => {
  // Premium New Game leaves no marker in the save. These items carry over from
  // clear data, and a first playthrough cannot hold them before the chapter
  // named here (research/kenzan60/postgame-carryover-20261211/CODEX-PNG-REPORT.md).
  const premiumClues = Object.freeze([
    // Chapter 5 cave pickup; the Rakugai Arms Dealer sells it from Chapter 7.
    Object.freeze({ item: 609, name: 'Cast-Iron Kanabo', beforeChapter: 5 }),
    // Chapter 7 Tsuruya kitchen.
    Object.freeze({ item: 245, name: 'Tuna Sashimi', beforeChapter: 7 }),
  ]);
  const acquiredOffset = 0x68d8;

  // A clue needs a verified story chapter; clear data, Adventure and unknown positions give none.
  function readPremiumClue(data, story) {
    if (story?.mode !== 'story' || !Number.isInteger(story.chapter)) return null;
    for (const { item, name, beforeChapter } of premiumClues) {
      if (story.chapter >= beforeChapter) continue;
      const offset = acquiredOffset + (item >>> 5) * 4;
      if (offset + 4 > data.byteLength) continue;
      if ((data.getUint32(offset) >>> (item & 31)) & 1) return { item: name, beforeChapter };
    }
    return null;
  }

  if (typeof module === 'object' && module.exports) module.exports = { readPremiumClue, premiumClues };
  else window.readKenzanPremiumClue = readPremiumClue;
})();
