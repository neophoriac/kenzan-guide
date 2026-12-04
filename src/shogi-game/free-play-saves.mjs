import { ShogiMatch } from './match.mjs';
import { getOutcome, positionKey } from './rules.mjs';
import { isCpuContinuation, isLegacyCpuContinuation, MAX_CPU_CONTINUATION_LENGTH } from './take-back.mjs';

export const FREE_PLAY_SAVE_PREFIX = 'kenzan-guide:shogi:free-play:';
// Version 3 can store a full CPU checkpoint. Version 2 stored 16 bytes.
const VERSION = 3;
const VERSIONS = [1, 2, VERSION];
const LIMIT = 12;
const MAX_PLIES = 2048;
const MAX_LEGACY_SAVE_LENGTH = 1024 + MAX_PLIES * 8;
const MAX_SAVE_LENGTH = MAX_LEGACY_SAVE_LENGTH + MAX_CPU_CONTINUATION_LENGTH;
const SLOT_ID = /^[a-z0-9]+-[a-z0-9]+$/;

function readBrowserStorage() {
  return globalThis.localStorage;
}

function withStorage(getStorage, message, operation) {
  try {
    return operation(getStorage());
  } catch (cause) {
    throw new Error(message, { cause });
  }
}

function savedKeys(storage) {
  const keys = [];
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    if (key?.startsWith(FREE_PLAY_SAVE_PREFIX) && SLOT_ID.test(key.slice(FREE_PLAY_SAVE_PREFIX.length))) keys.push(key);
  }
  return keys;
}

function slotKey(id) {
  if (typeof id !== 'string' || !SLOT_ID.test(id)) throw new Error('Choose a saved game first.');
  return FREE_PLAY_SAVE_PREFIX + id;
}

function isTakeBackRecord(value, version) {
  if (value === undefined) return true;
  if (version === 1 || !value || typeof value !== 'object' ||
      !Number.isInteger(value.remaining) || value.remaining < 0) return false;
  const isContinuation = version === 2 ? isLegacyCpuContinuation : isCpuContinuation;
  return value.continuation === null || isContinuation(value.continuation);
}

function isSave(value) {
  return VERSIONS.includes(value?.version) && isTakeBackRecord(value.takeBack, value.version) &&
    Number.isSafeInteger(value.savedAt) && value.savedAt > 0 && value.savedAt <= 8.64e15 &&
    typeof value.opponentId === 'string' && /^[a-z0-9-]{1,80}$/.test(value.opponentId) &&
    ['b', 'w'].includes(value.first) && Number.isInteger(value.level) && value.level >= 1 && value.level <= 10 &&
    Number.isInteger(value.seed) && value.seed >= 0 && value.seed <= 0xffffffff &&
    typeof value.start === 'string' && value.start.length <= 512 && typeof value.capturesToHand === 'boolean' &&
    typeof value.resigned === 'boolean' && Array.isArray(value.moves) && value.moves.length <= MAX_PLIES &&
    value.moves.every(move => typeof move === 'string' && move.length >= 4 && move.length <= 5);
}

function parseRecord(raw) {
  try {
    if (raw.length > MAX_SAVE_LENGTH) throw new Error('Save is too large');
    const record = JSON.parse(raw);
    if (!isSave(record)) throw new Error('Invalid save record');
    if (record.version < VERSION && raw.length > MAX_LEGACY_SAVE_LENGTH) throw new Error('Save is too large');
    return record;
  } catch (cause) {
    throw new Error('Could not read this saved game.', { cause });
  }
}

function metadata(id, { opponentId, first, level, moves, savedAt }) {
  return { id, opponentId, first, level, moveCount: moves.length, savedAt };
}

function verifyStart(resolveStart, { opponentId, first, start, capturesToHand }) {
  const expected = resolveStart(opponentId, first);
  if (!expected || start !== expected.sfen || capturesToHand !== (expected.capturesToHand ?? true)) {
    throw new Error('This saved game’s starting position is unavailable in this guide.');
  }
  return expected;
}

/**
 * Named matches keep their Take Backs. A version 1 save predates them, so it
 * resumes with the preset's full allowance and without the CPU's search state:
 * its board is exact, and the CPU starts again from the match's starting seed.
 */
function restoreTakeBack(record, { takeBackAllowance = null }) {
  if (takeBackAllowance === null) {
    if (record.takeBack !== undefined) throw new Error('Take Backs saved for a match without them');
    return undefined;
  }
  if (record.version === 1) return { remaining: takeBackAllowance, continuation: null };
  const { remaining, continuation } = record.takeBack ?? {};
  if (!Number.isInteger(remaining) || remaining > takeBackAllowance) throw new Error('Invalid Take Backs left');
  return { remaining, continuation };
}

function hasIncompleteCpuState(record, takeBack, allowance) {
  if (!takeBack) return false;
  if (isLegacyCpuContinuation(takeBack.continuation)) return true;
  const firstCpuMove = record.first === 'b' ? 2 : 1;
  return takeBack.continuation === null &&
    (record.resigned || record.moves.length >= firstCpuMove || takeBack.remaining < allowance);
}

function restoreMatch(record, { retailRepetition = false }) {
  const match = new ShogiMatch(record.start, { capturesToHand: record.capturesToHand, retailRepetition });
  // Older ranked saves already contain accepted moves. Replay those moves and
  // use the current opponent's rules to continue from the restored position.
  const occurrences = retailRepetition ? null : new Map();
  for (const move of record.moves) {
    if (occurrences) {
      const key = positionKey(match.position);
      const count = (occurrences.get(key) ?? 0) + 1;
      if (count >= 4 && match.outcome) throw new Error('Move after a finished game');
      occurrences.set(key, count);
    }
    match.play(move);
  }
  if (record.resigned) {
    const outcome = retailRepetition ? getOutcome(match.position) : match.outcome;
    if (match.position.turn !== 'w' || outcome) throw new Error('Invalid CPU resignation');
    match.resignCpu();
  }
  return match;
}

export function createFreePlaySaves({ resolveStart, getStorage = readBrowserStorage }) {
  function read(operation) {
    return withStorage(getStorage, 'Could not read saved games from this browser.', operation);
  }

  function list() {
    const entries = read(storage => savedKeys(storage).map(key => [key.slice(FREE_PLAY_SAVE_PREFIX.length), storage.getItem(key)]));
    return entries.filter(([, raw]) => raw !== null).map(([id, raw]) => {
      try {
        const record = parseRecord(raw);
        restoreTakeBack(record, verifyStart(resolveStart, record));
        return metadata(id, record);
      } catch {
        return { id, unavailable: true };
      }
    }).sort((left, right) => (right.savedAt ?? 0) - (left.savedAt ?? 0));
  }

  function save(game) {
    const { opponentId, first, level, seed, match, takeBack } = game;
    const blocked = blockReason(game);
    if (blocked) throw new Error(blocked);
    if (match.moves.length > MAX_PLIES) throw new Error('This game is too long to save.');
    const savedAt = Date.now();
    const record = {
      version: VERSION, savedAt, opponentId, first, level, seed,
      start: match.start, capturesToHand: match.position.capturesToHand,
      moves: [...match.moves], resigned: Boolean(match.resigned),
      ...(takeBack && { takeBack: { remaining: takeBack.remaining, continuation: takeBack.continuation } }),
    };
    if (!isSave(record)) throw new Error('Could not save these game settings.');
    const start = verifyStart(resolveStart, record);
    try {
      restoreTakeBack(record, start);
    } catch (cause) {
      throw new Error('Could not save these game settings.', { cause });
    }
    if (read(storage => savedKeys(storage).length) >= LIMIT) throw new Error(`Remove a saved game to make room. You can keep up to ${LIMIT}.`);
    const id = `${savedAt.toString(36)}-${Math.floor(Math.random() * Number.MAX_SAFE_INTEGER).toString(36)}`;
    withStorage(getStorage, 'Could not save this game in the browser.', storage => storage.setItem(slotKey(id), JSON.stringify(record)));
    return metadata(id, record);
  }

  function load(id) {
    const key = slotKey(id);
    const raw = read(storage => storage.getItem(key));
    if (raw === null) throw new Error('This saved game is no longer available.');
    const record = parseRecord(raw);
    const start = verifyStart(resolveStart, record);
    let match;
    try {
      match = restoreMatch(record, start);
    } catch (cause) {
      throw new Error('Could not restore the moves in this saved game.', { cause });
    }
    let takeBack;
    try {
      takeBack = restoreTakeBack(record, start);
    } catch (cause) {
      throw new Error('Could not restore the Take Backs in this saved game.', { cause });
    }
    const { opponentId, first, level, seed } = record;
    const cpuStateIncomplete = hasIncompleteCpuState(record, takeBack, start.takeBackAllowance);
    return { opponentId, first, level, seed, match,
      ...(takeBack && { takeBack }), ...(cpuStateIncomplete && { cpuStateIncomplete }) };
  }

  function remove(id) {
    const key = slotKey(id);
    withStorage(getStorage, 'Could not remove this saved game from the browser.', storage => storage.removeItem(key));
  }

  return { limit: LIMIT, list, save, load, remove, blockReason };
}

/**
 * Why this game cannot be saved yet, or an empty string. A record cannot hold an
 * unanswered loss offer, so it would reload as the CPU's win. The offer is pending
 * from the CPU's mating move until Kiryu answers it.
 */
function blockReason({ takeBack }) {
  return takeBack?.lossOfferPending ? 'Save after you answer the Take Back offer.' : '';
}
