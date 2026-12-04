import pieces from './copy/library/pieces.mjs';
import openings from './copy/library/openings.mjs';
import castles from './copy/library/castles.mjs';
import middle from './copy/library/middle.mjs';
import endgame from './copy/library/endgame.mjs';
import kenzan from './copy/library/kenzan.mjs';
import classics from './copy/library/classics.mjs';
import threats from './copy/library/threats.mjs';
import ladderA from './copy/library/ladder-a.mjs';
import ladderB from './copy/library/ladder-b.mjs';
import ladderC from './copy/library/ladder-c.mjs';
import ladderD from './copy/library/ladder-d.mjs';
import sources from './copy/library/sources.mjs';
import ladderPrep from './copy/library/ladder-prep.mjs';
import { hasLibraryPrefix } from './library-itinerary.mjs';

export const libraryCopy = { ...pieces, ...openings, ...castles, ...middle, ...endgame, ...kenzan, ...classics, ...threats,
  ...ladderA, ...ladderB, ...ladderC, ...ladderD };

// The goal of a route's phase, shown when a game against the opponent leaves the route.
export const ladderGoal = (opponentId, rowId, phase) => ladderPrep[opponentId]?.routes[rowId]?.goals[phase];
export const ladderPrepCopy = opponentId => ladderPrep[opponentId];

// A line's own goal when its plan differs from the lesson's. A row without one takes the
// nearest goal up its itinerary parent chain (reply rows, routes continued from routes).
export function libraryLineGoal(copy, lesson, line) {
  for (let row = line; row; row = lesson.lines[row.parentRowId]) {
    const goal = copy.lines[row.rowId]?.goal;
    if (goal) return goal;
  }
  return copy.goal;
}
export const libraryGoals = copy => [copy.goal, ...Object.values(copy.lines).map(line => line.goal).filter(Boolean)];

// Every text a lesson can put on the instruction card, so the layout can reserve room for the tallest:
// its goals, and the ask each learner move shows on the card as the move comes up.
export function libraryTasks(copy) {
  const moves = [...Object.values(copy.lines).flatMap(line => Object.values(line.moves)), ...Object.values(copy.accepted ?? {})];
  return [...libraryGoals(copy), ...moves.map(text => text?.ask).filter(Boolean)];
}

export const librarySourceTitle = ({ title, url }) => sources.titles[url] ?? title;
export const libraryRecordYear = record => record?.event.match(/\b\d{4}\b/)?.[0];

const moveKey = (ply, move) => `${ply} ${move}`;
const acceptedText = (copy, pathId, key) => copy?.accepted?.[`${pathId} ${key}`];

function withExplanation(text, base) {
  return typeof text === 'string' ? { ask: base?.ask, say: text, label: base?.label } : text ?? base;
}

export function lineMoveCopy(lesson, row, ply, move = row.moves[ply - 1]) {
  if (!move || move !== row.moves[ply - 1]) return undefined;
  const lines = libraryCopy[lesson.id]?.lines;
  const key = moveKey(ply, move);
  const text = lines?.[row.rowId];
  // A row's own text wins, even on a ply inside its declared `shares` range.
  if (text?.moves[key]) return text.moves[key];

  const preferred = text?.shares && ply <= text.shares.through ? text.shares.line : row.parentRowId;
  const prefix = row.moves.slice(0, ply);
  // A reply can inherit an earlier ply from a sibling after their shared path
  // has already left the parent. Match the start and every move through this ply.
  for (const candidate of [lesson.lines[preferred], ...Object.values(lesson.lines)]) {
    if (!candidate || candidate === row) continue;
    const borrowed = lines?.[candidate.rowId]?.moves[key];
    if (borrowed && candidate.rootSfen === row.rootSfen && candidate.capturesToHand === row.capturesToHand &&
        candidate.learnerSide === row.learnerSide && candidate.leadIn.length === row.leadIn.length &&
        hasLibraryPrefix(candidate.leadIn, row.leadIn) && hasLibraryPrefix(candidate.moves, prefix)) return borrowed;
  }
}

export function pathMoveCopy(lesson, row, path, ply) {
  const move = (path?.moves ?? row.moves)[ply - 1];
  const base = lineMoveCopy(lesson, row, ply, move);
  if (!path) return base;
  const copy = libraryCopy[lesson.id];
  const key = moveKey(ply, move);
  const own = acceptedText(copy, path.pathId, key);
  if (own || ply >= path.ply) return withExplanation(own, base);

  // A later accepted choice may follow an earlier accepted choice. Match the
  // full prefix in this line family before borrowing its explanation.
  const prefix = path.moves.slice(0, ply);
  for (const earlier of lesson.accepted ?? []) {
    if (earlier.ply > ply || lesson.lines[earlier.rowId].familyRowId !== row.familyRowId ||
        !prefix.every((move, index) => earlier.moves[index] === move)) continue;
    const inherited = acceptedText(copy, earlier.pathId, key);
    if (inherited) return withExplanation(inherited, base);
  }
  return base;
}

// The ask the card shows for the learner move at `ply`, and the move it leads to, which
// the hints and Play it show. An accepted alternative's entry only explains that alternative, so at
// its fork the card keeps the ask and move of the route the path left there: the row, when the path
// has followed it so far, or else the earlier accepted path it shares that history with. A path
// nested in an earlier one meets that earlier fork rewound, so the same applies there. The session
// accepts the route's move in both cases (library-session.mjs, `play`).
export function libraryStep(lesson, row, path, ply) {
  const ask = pathMoveCopy(lesson, row, path, ply)?.ask;
  if (ask) return { ask, move: (path?.moves ?? row.moves)[ply - 1] };
  if (!path) return undefined;
  const history = path.moves.slice(0, ply - 1);
  if (hasLibraryPrefix(row.moves, history)) return libraryStep(lesson, row, undefined, ply);
  const earlier = lesson.accepted.find(candidate => candidate.ply < path.ply &&
    lesson.lines[candidate.rowId].familyRowId === row.familyRowId && hasLibraryPrefix(candidate.moves, history) &&
    candidate.moves[ply - 1] !== path.moves[ply - 1]);
  return earlier && libraryStep(lesson, lesson.lines[earlier.rowId], earlier, ply);
}

// An accepted path that ends on a different board has its own finish; otherwise the row's.
export const libraryFinish = (copy, row, path) => (path && copy.finishes?.[path.pathId]) ?? copy.lines[row.rowId].finish;

export function punishmentCopy(lesson, punishment) {
  const { rowId, ply, move } = punishment;
  return libraryCopy[lesson.id]?.punish?.[`${rowId} ${moveKey(ply, move)}`];
}

export function alsoWorksCopy(lesson, alternative) {
  const { rowId, pathId, ply, move } = alternative;
  return libraryCopy[lesson.id]?.alsoWorks?.[`${pathId ?? rowId} ${moveKey(ply, move)}`];
}
