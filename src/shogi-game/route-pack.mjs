// The guide's recorded routes (data/shogi/routes.json) packed for the Shogi board bundle, and
// unpacked exactly. routes.json stays the readable source; the board ships the packed copy
// (data/shogi/routes-packed.json, written by tools/game-data/pack_shogi_routes.mjs). The dojo's
// own copy (data/shogi/dojo-routes.json) is packed the same way.
//
// Packed, the file keeps every field of the routes except that each start's `lines` (an array of
// { moves, end, evidence }) becomes one string. Its records are the lines sorted by their moves
// (route-lines.mjs compareMoves), separated by a space, so neighbours share their openings; a
// record is `shared,outcome,moves`:
//   - shared: how many of its first moves it shares with the record before it (0 for the first);
//   - outcome: the index of its [end, evidence] pair in the file's `packedLines.outcomes`;
//   - moves: the rest of its moves, two characters each (origin, then destination), followed by
//     `+` when the move promotes.
// * origin: a board square 0..80 ((file - 1) * 9 + rank index), or 81..87 for a drop of
//   P L N S G B R; destination: a board square. Each is one character of ALPHABET.
// Unpacked, the lines come back in the routes' order (route-lines.mjs compareLines). A start whose
// lines were in another order begins with `=i,j,...`: the records' indices in that order.
// So a line costs about two bytes per move it does not share with the line before it.

import { compareLines, linesByMoves, mapStarts, sharedMoves } from './route-lines.mjs';

export const PACKED_FORMAT = 2;
// Printable ASCII without the JSON escapes and this format's separators (space , +).
const ALPHABET = [...Array(94)].map((_, i) => String.fromCharCode(0x21 + i))
  .filter(character => !'"+,\\'.includes(character)).join('');
const DROPS = 'PLNSGBR';
const RANKS = 'abcdefghi';
const MOVE = /^(?:([1-9])([a-i])|([PLNSGBR])\*)([1-9])([a-i])(\+?)$/;

const squareIndex = (file, rank) => (Number(file) - 1) * 9 + RANKS.indexOf(rank);
const squareName = index => `${Math.floor(index / 9) + 1}${RANKS[index % 9]}`;

function packMove(move) {
  const parts = MOVE.exec(move);
  if (!parts) throw new Error(`Cannot pack move ${move}`);
  const [, fromFile, fromRank, drop, toFile, toRank, promote] = parts;
  if (drop && promote) throw new Error(`A drop cannot promote: ${move}`);
  const origin = drop ? 81 + DROPS.indexOf(drop) : squareIndex(fromFile, fromRank);
  return ALPHABET[origin] + ALPHABET[squareIndex(toFile, toRank)] + promote;
}

function unpackMoves(text) {
  const moves = [];
  for (let at = 0; at < text.length;) {
    const origin = ALPHABET.indexOf(text[at]);
    const target = ALPHABET.indexOf(text[at + 1]);
    if (origin < 0 || origin > 87 || target < 0 || target > 80) throw new Error(`Bad packed move at ${at}`);
    at += 2;
    const promote = text[at] === '+';
    if (promote) at += 1;
    moves.push((origin < 81 ? squareName(origin) : DROPS[origin - 81] + '*') + squareName(target) + (promote ? '+' : ''));
  }
  return moves;
}

function packLines(lines, outcomeIndex) {
  const byMoves = linesByMoves(lines);
  let previous = [];
  const records = byMoves.map(line => {
    const keys = Object.keys(line).sort().join();
    if (keys !== 'end,evidence,moves') throw new Error(`A route line has fields ${keys}`);
    const shared = sharedMoves(previous, line.moves);
    previous = line.moves;
    return `${shared},${outcomeIndex(line)},${line.moves.slice(shared).map(packMove).join('')}`;
  });
  const routesOrder = [...byMoves].sort(compareLines);
  if (lines.some((line, i) => line !== routesOrder[i])) {
    const index = new Map(byMoves.map((line, i) => [line, i]));
    records.unshift(`=${lines.map(line => index.get(line)).join(',')}`);
  }
  return records.join(' ');
}

function unpackLines(text, outcomes) {
  if (!text) return [];
  let records = text.split(' ');
  const order = records[0].startsWith('=') ? records[0].slice(1).split(',').map(Number) : null;
  if (order) records = records.slice(1);
  let previous = [];
  const byMoves = records.map(record => {
    const [shared, outcome, rest] = record.split(',');
    if (rest === undefined || Number(shared) > previous.length || !outcomes[Number(outcome)]) {
      throw new Error(`Bad packed line ${record}`);
    }
    const moves = [...previous.slice(0, Number(shared)), ...unpackMoves(rest)];
    previous = moves;
    const [end, evidence] = outcomes[Number(outcome)];
    return { moves, end, evidence };
  });
  if (!order) return byMoves.sort(compareLines);
  if (order.length !== byMoves.length || new Set(order).size !== order.length || order.some(i => !byMoves[i])) {
    throw new Error('Bad packed line order');
  }
  return order.map(i => byMoves[i]);
}

// routes.json -> the packed object (see above).
export function packRoutes(routes) {
  if ('packedLines' in routes) throw new Error('The routes are already packed');
  const outcomes = [];
  const outcomeIndex = ({ end, evidence }) => {
    let index = outcomes.findIndex(([e, v]) => e === end && v === evidence);
    if (index < 0) index = outcomes.push([end, evidence]) - 1;
    return index;
  };
  const packed = mapStarts(routes, lines => packLines(lines, outcomeIndex));
  return { packedLines: { format: PACKED_FORMAT, outcomes }, ...packed };
}

// The packed object -> exactly the routes.json object it was packed from.
export function unpackRoutes(packed) {
  const { packedLines, ...routes } = packed;
  if (packedLines?.format !== PACKED_FORMAT) throw new Error('Unknown packed routes format');
  return mapStarts(routes, text => unpackLines(text, packedLines.outcomes));
}
