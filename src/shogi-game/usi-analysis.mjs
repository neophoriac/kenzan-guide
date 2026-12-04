// Collects a USI engine's ranked lines (MultiPV). Each time a depth completes a full,
// distinct set, `onLines` receives it, so a caller can show candidates as they arrive.
export function collectUsiAnalysis(count, onLines) {
  let depth = -1;
  let current = new Map();
  let complete;

  function observe(line) {
    if (typeof line !== 'string' || !line.startsWith('info ') || line.startsWith('info string ')) return;
    const reportedDepth = Number(/\bdepth (\d+)(?=\s|$)/.exec(line)?.[1]);
    const rank = Number(/\bmultipv (\d+)(?=\s|$)/.exec(line)?.[1] ?? 1);
    const score = /\bscore (cp|mate) ([+-]?\d+|[+-])(?=\s|$)/.exec(line);
    const move = /\bpv (\S+)/.exec(line)?.[1];
    if (!Number.isSafeInteger(reportedDepth) || reportedDepth < depth || rank < 1 || rank > count || !score || !move) return;
    // An engine can print a second set at the same depth as it stops. Start
    // again at rank one, even if its score is only a bound.
    if (reportedDepth > depth || rank === 1) {
      depth = reportedDepth;
      current = new Map();
    }
    if (/\b(?:lowerbound|upperbound)\b/.test(line)) return;
    const [, type, measured] = score;
    const distanceUnknown = type === 'mate' && (measured === '+' || measured === '-');
    const value = distanceUnknown ? (measured === '+' ? 1 : -1) : Number(measured);
    if (!Number.isSafeInteger(value)) return;
    current.set(rank, { move, score: distanceUnknown ? { type, value, distanceUnknown } : { type, value }, depth });
    if (current.size === count) {
      const distinct = ordered(current);
      if (distinct.length === count) {
        complete = distinct;
        onLines?.(complete);
      }
    }
  }

  function ordered(entries) {
    const byMove = new Map();
    for (const [, line] of [...entries].sort((a, b) => a[0] - b[0])) {
      if (!byMove.has(line.move)) byMove.set(line.move, line);
    }
    return [...byMove.values()];
  }

  return { observe, lines: () => complete ?? ordered(current) };
}
