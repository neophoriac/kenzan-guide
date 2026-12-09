// The guide's recorded routes (data/shogi/routes.json) store each start's lines compactly, and this
// module reads them back. tools/game-data/shogi_route_lines.py is the same format in Python: the
// route importer writes the file with it, and the coverage tools read it.
//
// In memory a start's `lines` is an array of { moves, end, evidence }, in the routes' order:
// shortest first, then by their moves (compareMoves), with "unverified" lines last.
//
// In the file a routes object with a `compactLines` key stores each start's lines sorted by their
// moves alone, one string each, so neighbours share their openings:
// * `N: MOVES`: the first N moves of the string above it (0 for the first), then MOVES (USI moves,
//   separated by spaces);
// * the line has the `end` and `evidence` given in `compactLines`, unless the string ends
//   ` | END EVIDENCE`.
// A routes object without that key (an older release's file, or a pinned copy) stores its lines
// as they are, and expandRoutes returns it unchanged.

export const COMPACT_FORMAT = 1;
export const COMPACT_ABOUT = 'Each start\'s lines are stored sorted by their moves, one string each. "N: MOVES" begins '
  + 'with the first N moves of the string above it and continues with MOVES (USI). A line has the end and evidence '
  + 'given here unless its string ends " | END EVIDENCE". src/shogi-game/route-lines.mjs (expandRoutes) gives the '
  + 'lines back as {moves, end, evidence}, shortest first.';
// routes.json's groups of matches. `story`, the Chapter 10 old man's match, is present only once
// it has a route.
export const ROUTE_GROUPS = Object.freeze(['challenges', 'opponents', 'story']);
const DEFAULT_OUTCOME = { end: 'resignation', evidence: 'native-search' };
const RECORD = /^(\d+):((?: [^ |]+)*)(?: \| ([^ ]+) ([^ ]+))?$/;

// Move lists in dictionary order, move by move; a list sorts before its own continuations.
export function compareMoves(a, b) {
  for (let i = 0; i < a.length && i < b.length; i += 1) {
    if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  }
  return a.length - b.length;
}

// The routes' order of a start's lines: verified before "unverified", then shortest first, then compareMoves.
export function compareLines(a, b) {
  return (a.end === 'unverified') - (b.end === 'unverified') || a.moves.length - b.moves.length
    || compareMoves(a.moves, b.moves);
}

// How many first moves two move lists share.
export function sharedMoves(a, b) {
  let shared = 0;
  while (shared < a.length && shared < b.length && a[shared] === b[shared]) shared += 1;
  return shared;
}

// A start's lines sorted by their moves alone; throws on a repeated line.
export function linesByMoves(lines) {
  const sorted = [...lines].sort((a, b) => compareMoves(a.moves, b.moves));
  sorted.forEach((line, i) => {
    if (i && !compareMoves(sorted[i - 1].moves, line.moves)) throw new Error(`A route line repeats: ${line.moves.join(' ')}`);
  });
  return sorted;
}

// The routes with every start's lines changed by `change`, in each group the routes have.
export const mapStarts = (routes, change) => ({
  ...routes,
  ...Object.fromEntries(ROUTE_GROUPS.filter(group => group in routes).map(group => [group, routes[group].map(entry => ({
    ...entry, starts: entry.starts.map(start => ({ ...start, lines: change(start.lines) })),
  }))])),
});

function compactLines(lines, outcome) {
  let previous = [];
  return linesByMoves(lines).map(line => {
    const keys = Object.keys(line).sort().join();
    if (keys !== 'end,evidence,moves') throw new Error(`A route line has fields ${keys}`);
    if ([line.end, line.evidence, ...line.moves].some(word => !word || /[ |]/.test(word))) {
      throw new Error(`A route line cannot be written compactly: ${JSON.stringify(line)}`);
    }
    const shared = sharedMoves(previous, line.moves);
    previous = line.moves;
    const rest = line.moves.slice(shared).map(move => ` ${move}`).join('');
    const tail = line.end === outcome.end && line.evidence === outcome.evidence ? '' : ` | ${line.end} ${line.evidence}`;
    return `${shared}:${rest}${tail}`;
  });
}

function expandLines(records, outcome) {
  let previous = [];
  return records.map(record => {
    const parts = RECORD.exec(record);
    if (!parts || Number(parts[1]) > previous.length) throw new Error(`Bad compact route line: ${record}`);
    const moves = [...previous.slice(0, Number(parts[1])), ...parts[2].split(' ').slice(1)];
    previous = moves;
    return { moves, end: parts[3] ?? outcome.end, evidence: parts[4] ?? outcome.evidence };
  }).sort(compareLines);
}

// Routes with lines as objects -> the stored form (see above).
export function compactRoutes(routes) {
  if ('compactLines' in routes) throw new Error('The routes are already compact');
  const { version, ...rest } = routes;
  const compactLinesKey = { format: COMPACT_FORMAT, about: COMPACT_ABOUT, ...DEFAULT_OUTCOME };
  return mapStarts({ version, compactLines: compactLinesKey, ...rest }, lines => compactLines(lines, DEFAULT_OUTCOME));
}

// The stored form -> routes with lines as objects, in the routes' order. Routes without
// `compactLines` are returned as they are.
export function expandRoutes(routes) {
  if (!('compactLines' in routes)) return routes;
  const { compactLines: format, ...rest } = routes;
  if (format?.format !== COMPACT_FORMAT) throw new Error('Unknown compact routes format');
  return mapStarts(rest, records => expandLines(records, format));
}
