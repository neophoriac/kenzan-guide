// Retail Kenzan Take Back for named Free Play matches: the preset allowance,
// the uses left, the CPU state that survives a Take Back, and when it applies.
// Native continuation: docs/research/shogi-native.md#take-back

import { isCpuContinuation } from './native/continuation.mjs';
export { isCpuContinuation, isLegacyCpuContinuation, MAX_CPU_CONTINUATION_LENGTH } from './native/continuation.mjs';

export const TAKE_BACK_LIMIT = 3;

// The named-match initializer 0x0ccb4 reads the Shift-JIS field at 0x30c of the
// installed preset. なし gives no Take Backs; every other value gives three. The
// Chapter 10 story match (story-01 and story-02, both test01.bin) has あり.
const WITHOUT_TAKE_BACKS = new Set([
  'challenge-01', 'challenge-05', 'challenge-11', // touha0000, touha0004, touha0010
  'ranked-27', 'ranked-28', 'ranked-29', 'ranked-30', // kyokumen0027–kyokumen0030
]);
const NAMED_PRESET = /^(?:challenge-(?:0[1-9]|1[01])|ranked-(?:[0-2]\d|30)|story-0[12])$/;

/** Uses for a named preset, or null when the match has no retail Take Back. */
export function takeBackAllowance(presetId) {
  if (typeof presetId !== 'string' || !NAMED_PRESET.test(presetId)) return null;
  return WITHOUT_TAKE_BACKS.has(presetId) ? 0 : TAKE_BACK_LIMIT;
}

/**
 * One named match's Take Back count and the CPU state from its latest accepted search.
 * A new match or Restart creates a new session, which refills the allowance.
 */
export class TakeBackSession {
  #allowance;
  #remaining;
  #continuation;
  #branch = 0;
  #lossOffer = false;

  constructor(allowance, { remaining = allowance, continuation = null } = {}) {
    if (!Number.isInteger(allowance) || allowance < 0 || allowance > TAKE_BACK_LIMIT) {
      throw new RangeError('Invalid Take Back allowance');
    }
    if (!Number.isInteger(remaining) || remaining < 0 || remaining > allowance) {
      throw new RangeError('Invalid number of Take Backs left');
    }
    if (continuation !== null && !isCpuContinuation(continuation)) throw new TypeError('Invalid CPU continuation');
    this.#allowance = allowance;
    this.#remaining = remaining;
    this.#continuation = continuation;
  }

  get allowance() { return this.#allowance; }
  get remaining() { return this.#remaining; }
  /** The state after the latest completed, accepted CPU search, or null before one. */
  get continuation() { return this.#continuation; }
  /** Changes with each rewind, so the worker never extends a discarded branch. */
  get branch() { return this.#branch; }
  get lossOfferPending() { return this.#lossOffer; }

  /** Record the CPU state behind a reply the match has accepted. */
  acceptSearch(continuation) {
    if (continuation !== null && !isCpuContinuation(continuation)) throw new TypeError('Invalid CPU continuation');
    this.#continuation = continuation;
  }

  /** Spend one use after the board has rewound. The CPU continuation is unchanged. */
  spend() {
    if (!this.#remaining) throw new Error('No Take Backs left');
    this.#remaining--;
    this.#branch++;
    this.#lossOffer = false;
  }

  /** Undo leaves the allowance alone and only keeps a search for a reply still on the board. */
  rewindForUndo({ removedReply }) {
    if (removedReply) this.#continuation = null;
    this.#branch++;
    this.#lossOffer = false;
  }

  openLossOffer() { this.#lossOffer = true; }

  declineLossOffer() { this.#lossOffer = false; }
}

/**
 * Whether Kiryu can take back now, with the reason when he cannot.
 * `activity` names guide input that holds the turn: analysis, suggestion,
 * checking, promotion or holding (a selected piece).
 */
export function takeBackStatus({ allowance, remaining, outcome, cpuTurn, pairReady, activity }) {
  const unavailable = reason => ({ available: false, reason });
  if (!allowance) return unavailable('No Take Backs in this match.');
  if (outcome) return unavailable('The match is over.');
  if (!remaining) return unavailable('No Take Backs left.');
  if (cpuTurn) return unavailable('Available after the CPU moves.');
  if (!pairReady) return unavailable('Available after the CPU replies to your move.');
  if (activity === 'analysis') return unavailable('Stop the analysis first.');
  if (activity === 'suggestion') return unavailable('Wait for the suggestion.');
  if (activity === 'checking') return unavailable('Wait for the move check.');
  if (activity === 'promotion') return unavailable('Choose Promote or Keep first.');
  if (activity === 'holding') return unavailable('Deselect the piece first.');
  return { available: true, reason: '' };
}

/** The retail loss offer needs a use and a completed pair after the CPU's winning move. */
export function canOfferTakeBack({ remaining, outcome, pairReady }) {
  return remaining > 0 && pairReady && outcome?.winner === 'w' &&
    (outcome.reason === 'checkmate' || outcome.reason === 'no-legal-move');
}

export function takeBackName(allowance, remaining) {
  return allowance ? `Take Back, ${remaining} of ${allowance} left` : 'Take Back, none in this match';
}
