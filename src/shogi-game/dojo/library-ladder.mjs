import ladder from './data/ladder-routes.mjs';
import { advanceLegalMove, legalCandidates, positionKey } from '../rules.mjs';
import prep from './copy/library/ladder-prep.mjs';

// Connected wins against the 31 ranked opponents, exported from the ranked tactics study
// (research/kenzan60/shogi-learn-ranked-tests/phase-study); every opponent has a route for each side. This module owns the route data:
// lesson identities, rows, sources, phase checkpoints, the line each Study step opens and the Prepare for an opponent order.
// Every route was replayed against the original Kenzan CPU. Text lives in copy/library/ladder-*.mjs.

// The lesson line each Study step opens, where it isn't the lesson's main line. Each is the line the
// recorded win follows, or the one closest to it: the Quick Ishida pushes that open the Third-File
// Rook wins (O10 ex-5; ex-6 where White takes the pawn on 7d and the rook takes back), Tatsugoro's
// and Daian's reply branches, and Kennosuke's bishop fork. Keyed opponent/route/phase.
// Where a move count favours another row, the teaching move decides (reviewed 2026-12-05):
// - O10 ex-6 for Nukesaku (CPU first) and Kyubei (Kiryu first): ex-5 matches one more opening move in
//   order, but both wins play White taking on 7d and the rook taking back, which only ex-6 teaches.
// - O2 main for Kantaro and Danji (CPU first), Keizo, Jinbei and Eisuke (Kiryu first): these games trade
//   the rook pawn and take back on file 2, main's lesson. Kantaro's branch ties main on Kiryu's moves in
//   order and in common, and leads only on its share of the shorter line. Danji's White does play the
//   branch's 3c3d and 2b3c, but the trade comes later and the knight takes back (1g2e) where the rook
//   safely could, as main shows.
// - O11 main for Kyubei (CPU first): the game pushes 5f5e as main does; White never plays the branch's 5c5d.
// - M11 main for Tatsugoro (Kiryu first) and Kyuhei (CPU first): White blocks with a pawn as in the
//   branch, but the branch marks the lance taking that pawn as a lost lance, and both wins take it:
//   Tatsugoro's because White's piece on 1c blocks its lance, Kyuhei's giving the lance for a tokin.
//   Main's backed lance trade doesn't contradict either game.
const quickIshida = ['ranked-03/main', 'ranked-03/cpu-first', 'ranked-06/main', 'ranked-08/cpu-first',
  'ranked-11/main', 'ranked-12/cpu-first', 'ranked-16/main', 'ranked-22/cpu-first', 'ranked-26/cpu-first',
  'ranked-27/main', 'ranked-27/cpu-first'];
const studyRows = {
  ...Object.fromEntries(quickIshida.map(route => [route + '/opening', 'ex-5'])),
  'ranked-00/cpu-first/opening': 'ex-6',
  'ranked-13/main/opening': 'ex-6',
  'ranked-09/main/opening': 'main#r2-8c8d-f7lhu6',
  'ranked-15/main/opening': 'main#r2-3c3d-1knppni',
  'ranked-20/main/midgame': 'ex-1',
};
// Study steps that open another lesson than the exported one, keyed like studyRows (reviewed 2026-12-05):
// - Houo (CPU first): O21 ex-2 in place of O2 main. White takes on 3e, the rook swings to 3h, takes back
//   with check and returns to 3h, where it later backs the pawn drops on 3d. Katō's Sleeve Rook excerpt
//   plays that trade, rook recapture and retreat in order (3f3e, 3h3e, 3e3h). O2 main trades on file 2,
//   and O21's own main and right-silver lines take back with the silver.
const studyLessons = {
  'ranked-29/cpu-first/opening': { lesson: 'O21', rowId: 'ex-2' },
};
const withStudyLines = (opponentId, route) => route.phases.map(phase => {
  const key = `${opponentId}/${route.row}/${phase.phase}`;
  return { ...phase, rowId: studyRows[key] ?? 'main', ...studyLessons[key] };
});

// Each opponent's name and rank are player-facing copy (copy/library/ladder-prep.mjs).
export const ladderOpponents = ladder.opponents.map(opponent => ({ ...opponent, name: prep[opponent.id].name, rank: prep[opponent.id].rank,
  routes: opponent.routes.map(route => ({ ...route, phases: withStudyLines(opponent.id, route) })) }));
const byOpponent = new Map(ladderOpponents.map(opponent => [opponent.id, opponent]));

export const ladderLessonId = opponentId => 'R' + opponentId.slice(-2);
export const ladderOpponent = opponentId => byOpponent.get(opponentId);
export const ladderLessonIds = ladderOpponents.map(opponent => ladderLessonId(opponent.id));

// Plies count both sides; phases count Kiryu's turns, so a CPU-first route is one ply later.
export const ladderTurnPly = (route, turn) => 2 * (turn - 1) + (route.first === 'w' ? 1 : 0);
const opponentPlies = route => route.moves.map((_, index) => index + 1)
  .filter(ply => (ply % 2 === 1) === (route.first === 'w'));
// A CPU-first route opens with the CPU's first move already on the board, like the Kenzan challenges.
const checkpoint = route => (route.first === 'w' ? 1 : 0);

export function ladderSources() {
  return ladderOpponents.flatMap(opponent => opponent.routes.map(route => ({
    // Kenzan rows render their receipt title from copy; this identifies the route record.
    title: `${opponent.id}/${route.row}`,
    url: route.evidence,
  })));
}

export function ladderManifest(sourceOffset) {
  let source = sourceOffset;
  return Object.fromEntries(ladderOpponents.map(opponent => [ladderLessonId(opponent.id), {
    topic: 'ladder',
    rows: opponent.routes.map(route => [route.row, 'kenzan', route.end, 'native-preset', checkpoint(route), [source++], null]),
    anchors: Object.fromEntries(opponent.routes.map(route => [route.row, opponentPlies(route)])),
  }]));
}

export function ladderNativeRows() {
  const rows = {};
  for (const opponent of ladderOpponents) {
    for (const route of opponent.routes) {
      rows[ladderLessonId(opponent.id) + ':' + route.row] = {
        rootSfen: route.start,
        moves: route.moves,
        outcome: route.end,
        capturesToHand: true,
        learnerSide: 'b',
        checkpoint: checkpoint(route),
        source: {
          opponentId: opponent.id,
          opponent: opponent.name,
          archive: route.evidence,
          evidence: 'original-replay',
          from: 1,
          to: route.moves.length,
        },
      };
    }
  }
  return rows;
}

// The opening, middle game and finish of a route, with the plies where each begins and ends.
export function ladderPhases(route) {
  return route.phases.map(phase => ({
    ...phase,
    startPly: ladderTurnPly(route, phase.from),
    endPly: Math.min(route.moves.length, ladderTurnPly(route, phase.to) + 1),
  }));
}

// The Library lines a route's Study steps open, in study order, then the lessons it also illustrates.
export function ladderStudies(opponentId) {
  const opponent = byOpponent.get(opponentId);
  const required = [];
  const also = [];
  for (const route of opponent.routes) {
    for (const { lesson, rowId } of route.phases) {
      if (!required.some(study => study.lesson === lesson && study.rowId === rowId)) required.push({ lesson, rowId });
    }
  }
  for (const route of opponent.routes) {
    for (const lesson of route.also) {
      if (!required.some(study => study.lesson === lesson) && !also.includes(lesson)) also.push(lesson);
    }
  }
  return { required, also };
}

// A win from the first move against the original CPU, recorded in the ladder lesson's Library record.
export const ladderWinId = (lessonId, rowId) => 'W:' + lessonId + ':' + rowId;
export function ladderBeaten(opponentId, getRecord) {
  const lessonId = ladderLessonId(opponentId);
  const { done } = getRecord(lessonId);
  return byOpponent.get(opponentId).routes.some(route => done.includes(ladderWinId(lessonId, route.row)));
}

// The retail game refuses a move that would repeat a position for the fourth time. Like retail, it
// judges a promotion by the unpromoted placement and doesn't count the starting board. Counts are
// built once per position, so checking every legal move stays cheap late in a game.
export function ladderRepetitionGuard(match) {
  const counts = new Map();
  for (const position of match.positions.slice(1)) {
    const key = positionKey(position);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  let candidates;
  return move => {
    candidates ??= new Map(Array.from(legalCandidates(match.position), legal => [legal.usi, legal]));
    const candidate = candidates.get(move);
    if (!candidate) return false;
    // A forced promotion has no legal plain move, so the placement is built from the candidate itself.
    const next = advanceLegalMove(match.position, { ...candidate, promote: false });
    return (counts.get(positionKey(next)) ?? 0) >= 3;
  };
}

// The opening lesson of the Kiryu-first route names the opponent's plan in the filter.
export const ladderPlan = opponentId => byOpponent.get(opponentId).routes[0].phases[0].lesson;

// Where a game against the opponent stands relative to the route: still on it (and in which
// phase), or off it since a given ply, with the phase the board had reached when it left.
export function ladderRouteStatus(route, moves) {
  let shared = 0;
  while (shared < moves.length && moves[shared] === route.moves[shared]) shared++;
  const phases = ladderPhases(route);
  const reached = Math.min(shared, route.moves.length);
  // The phase being played, else the next one (between phases), else the last one (after the route).
  const phase = phases.find(item => item.startPly <= reached && reached < item.endPly)
    ?? phases.find(item => item.startPly > reached) ?? phases.at(-1);
  return shared === moves.length && moves.length <= route.moves.length
    ? { onRoute: true, phase }
    : { onRoute: false, phase, leftAt: shared + 1 };
}

// The route a lesson row follows, or undefined for rows that aren't ladder routes.
export function ladderRoute(lessonId, rowId) {
  const opponent = ladderOpponents.find(item => ladderLessonId(item.id) === lessonId);
  const route = opponent?.routes.find(item => item.row === rowId);
  return route && { opponent, route };
}
