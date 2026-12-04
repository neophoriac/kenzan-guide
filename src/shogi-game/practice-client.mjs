import { legalMoves, toSfen } from './rules.mjs';
import { analyzePracticePositionAsync, choosePracticeMoveAsync } from './practice-search.mjs';
import { createLishogiEngine, LishogiStartupError, supportsLishogi } from './lishogi-engine.mjs';
import { createPetiteEngine } from './petite-engine.mjs';
import { createFairyEngine, supportsFairy } from './fairy-engine.mjs';
import { createKenzanEngine, supportsKenzan, supportsKenzanPosition } from './kenzan-engine.mjs';
import { createLesserpyonEngine } from './lesserpyon-engine.mjs';
import { ShogiWorkerStartupError, supportsShogiWorker } from './worker-engine.mjs';
import { BUILT_IN_NAME, FAIRY_NAME, KENZAN_NAME, LESSERPYON_NAME, LISHOGI_NAME, PETITE_NAME } from './engine-names.mjs';

export const DEEP_ANALYSIS_MS = 8000;
export const DEEP_ANALYSIS_COUNT = 3;

const FAIRY = { id: 'fairy', name: FAIRY_NAME, create: createFairyEngine, supports: supportsFairy };
const PETITE = { id: 'petite', name: PETITE_NAME, create: createPetiteEngine, supports: supportsShogiWorker, canResign: true };
const LISHOGI = { id: 'lishogi', name: LISHOGI_NAME, create: createLishogiEngine, supports: supportsLishogi, canResign: true };
const KENZAN = { id: 'kenzan', name: KENZAN_NAME, create: createKenzanEngine, supports: supportsKenzan };
const LESSERPYON = { id: 'lesserpyon', name: LESSERPYON_NAME, create: createLesserpyonEngine, supports: supportsShogiWorker };
const ENGINES = [LISHOGI, PETITE, FAIRY, KENZAN, LESSERPYON];
const AUTOMATIC_DIFFICULTY = [
  { timeMs: 150, fairySkill: -9, fairyDepth: 5 },
  { timeMs: 250, fairySkill: -5, fairyDepth: 5 },
  { timeMs: 350, fairySkill: -1, fairyDepth: 5 },
  { timeMs: 500, fairySkill: 3, fairyDepth: 7 },
  { timeMs: 650 },
  { timeMs: 800 },
  { timeMs: 1000 },
  { timeMs: 1500 },
  { timeMs: 2000 },
  { timeMs: 3000 },
];

function runWorker(position, options) {
  const { signal, history = [], onProgress, onLines, ...search } = options;
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([SHOGI_PRACTICE_WORKER], { type: 'text/javascript' }));
    let worker;
    let timer;
    let settled = false;
    function finish(error, move) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      worker?.terminate();
      URL.revokeObjectURL(url);
      if (error) reject(error);
      else resolve(move);
    }
    const abort = () => finish(signal.reason);
    try {
      worker = new Worker(url);
      worker.addEventListener('message', ({ data }) => {
        if (settled || data.id !== 1) return;
        if (data.progress) onProgress?.(data.progress);
        else if (data.candidates) onLines?.(data.candidates);
        else finish(data.error ? new Error(data.error) : null, options.analysisCount ? data.lines : data.move);
      });
      worker.addEventListener('error', event => {
        event.preventDefault();
        finish(new Error('The Shogi practice worker could not start.'));
      });
      worker.addEventListener('messageerror', () => finish(new Error('Could not read the practice move.')));
      signal?.addEventListener('abort', abort, { once: true });
      timer = setTimeout(() => finish(new Error('The practice CPU took too long.')), 12000);
      worker.postMessage({ id: 1, sfen: toSfen(position), capturesToHand: position.capturesToHand,
        history: history.map(toSfen), reportProgress: Boolean(onProgress), reportLines: Boolean(onLines), ...search });
    } catch (error) {
      finish(error);
    }
  });
}

async function chooseFallbackMove(position, options) {
  options.signal?.throwIfAborted();
  try {
    return await runWorker(position, options);
  } catch {
    options.signal?.throwIfAborted();
    return choosePracticeMoveAsync(position, options);
  }
}

async function analyzeFallbackPosition(position, options) {
  options.signal?.throwIfAborted();
  let lines;
  try {
    lines = await runWorker(position, options);
  } catch {
    options.signal?.throwIfAborted();
    lines = await analyzePracticePositionAsync(position, options);
  }
  options.signal?.throwIfAborted();
  return lines;
}

/** Route general practice and hints, retaining the automatic fallback chain. */
export function createPracticeEngine({ automaticFreePlay = false } = {}) {
  const preferPetite = new URLSearchParams(globalThis.location?.search).get('shogi-engine') === 'petite';
  const yaneuraOu = preferPetite ? [PETITE, LISHOGI] : [LISHOGI, PETITE];
  const standard = [...yaneuraOu, FAIRY];
  const beginner = [FAIRY, ...yaneuraOu];
  const unavailable = new Set();
  let active;

  function engineOptions() {
    return [
      { id: 'auto', label: 'Automatic', available: true },
      ...ENGINES.map(engine => ({ id: engine.id, label: engine.name, available: engine.supports() })),
      { id: 'built-in', label: BUILT_IN_NAME, available: true },
    ];
  }

  function automaticDifficulty(preference, level) {
    return automaticFreePlay && preference === 'auto' ? AUTOMATIC_DIFFICULTY[level - 1] : undefined;
  }

  function candidates(position, preference, { start, analysis = false, difficulty } = {}) {
    if (preference === 'built-in') return [];
    const automatic = position.capturesToHand
      ? difficulty?.fairySkill === undefined ? standard : beginner
      : [FAIRY];
    const selected = ENGINES.find(engine => engine.id === preference);
    const compatible = selected === KENZAN ? !analysis && supportsKenzanPosition(position, start)
      : selected === LESSERPYON ? !analysis && position.capturesToHand
      : position.capturesToHand || selected === FAIRY;
    const list = selected && compatible
      ? new Set([selected, ...automatic])
      : automatic;
    return Array.from(list).filter(engine => !unavailable.has(engine) && engine.supports());
  }

  function fallbackName(preference) {
    return preference === 'built-in' ? BUILT_IN_NAME : `${BUILT_IN_NAME} (fallback)`;
  }

  function preferredEngine(position, preference = 'auto', { start, level, analysis = false } = {}) {
    const difficulty = analysis ? undefined : automaticDifficulty(preference, level);
    return candidates(position, preference, { start, analysis, difficulty })[0]?.name ?? fallbackName(preference);
  }

  function closeEngine() {
    const previous = active;
    active = undefined;
    previous?.engine.dispose();
  }

  function acquireEngine(engine) {
    if (active?.descriptor !== engine) {
      closeEngine();
      active = { descriptor: engine, engine: engine.create() };
    }
    return active;
  }

  function releaseOnAbort(attempt, signal) {
    if (!signal) return;
    // Drop the cancelled adapter before a replacement request can reuse it.
    const release = () => { if (active === attempt) closeEngine(); };
    signal.addEventListener('abort', release, { once: true });
    return () => signal.removeEventListener('abort', release);
  }

  async function chooseMove({ position, start, moves, history, level, suggest, seed, signal, onEngine, onProgress,
    preference = 'auto', tuning }) {
    signal?.throwIfAborted();
    const difficulty = suggest ? undefined : automaticDifficulty(preference, level);
    const skill = suggest ? 20 : Math.round((level - 1) * 20 / 9);
    const depth = skill === 20 ? 0 : 1 + Math.round(skill * 15 / 19);
    const legal = legalMoves(position);
    for (const engine of candidates(position, preference, { start, difficulty })) {
      let attempt;
      let detachAbort;
      onEngine?.(engine.name);
      signal?.throwIfAborted();
      try {
        attempt = acquireEngine(engine);
        detachAbort = releaseOnAbort(attempt, signal);
        const fairy = engine === FAIRY ? difficulty : undefined;
        const move = await attempt.engine.chooseMove({ position, start, moves, skill, fairySkill: fairy?.fairySkill,
          depth: fairy?.fairyDepth ?? depth, timeMs: difficulty?.timeMs,
          tuning, seed, signal, onProgress });
        signal?.throwIfAborted();
        if (legal.includes(move) || (move === null && !suggest && engine.canResign)) return move;
      } catch (error) {
        if (engine === LESSERPYON && error instanceof ShogiWorkerStartupError) unavailable.add(engine);
        // Unavailable and invalid engines leave the same position for the next attempt.
      } finally {
        detachAbort?.();
      }
      if (attempt && active === attempt) closeEngine();
      signal?.throwIfAborted();
      if (engine !== KENZAN && engine !== LESSERPYON) unavailable.add(engine);
    }
    closeEngine();
    onEngine?.(fallbackName(preference));
    return chooseFallbackMove(position, { history, level: suggest ? 10 : level, seed, signal, onProgress });
  }

  async function analyzePosition({ position, start, moves, history, preference = 'auto', seed, signal,
    timeMs = 1000, count = DEEP_ANALYSIS_COUNT, engineId, onEngine, onProgress, onLines }) {
    signal?.throwIfAborted();
    if (!Number.isInteger(timeMs) || timeMs < 100 || timeMs > DEEP_ANALYSIS_MS ||
        !Number.isInteger(count) || count < 1 || count > DEEP_ANALYSIS_COUNT) {
      throw new RangeError(`Shogi analysis requires 100–${DEEP_ANALYSIS_MS} ms and one to ${DEEP_ANALYSIS_COUNT} lines.`);
    }
    const legal = new Set(legalMoves(position));
    const multiPv = Math.min(count, legal.size);
    if (!multiPv) throw new Error('The position has no legal move to analyze.');
    const available = candidates(position, engineId ?? preference, { start, analysis: true });
    // Candidates reach the caller as each depth completes; only legal moves pass.
    const reportLines = onLines && (lines => {
      const legalLines = lines.filter(line => legal.has(line.move));
      if (legalLines.length && !signal?.aborted) onLines(legalLines);
    });
    for (const engine of available) {
      if (engineId && engine.id !== engineId) continue;
      let attempt;
      let detachAbort;
      onEngine?.(engine.name);
      signal?.throwIfAborted();
      try {
        attempt = acquireEngine(engine);
        detachAbort = releaseOnAbort(attempt, signal);
        const lines = (await attempt.engine.analyzePosition({ position, start, moves, skill: 20, depth: 0,
          timeMs, multiPv, signal, onProgress, onLines: reportLines })).filter(line => legal.has(line.move));
        signal?.throwIfAborted();
        if (lines.length) return { engineId: engine.id, engineName: engine.name, lines };
      } catch (error) {
        // A missing engine cannot answer hints either. A scoring failure only
        // affects this request, and the next engine starts its own score list.
        if (error instanceof ShogiWorkerStartupError || error instanceof LishogiStartupError) unavailable.add(engine);
      } finally {
        detachAbort?.();
      }
      if (attempt && active === attempt) closeEngine();
      signal?.throwIfAborted();
    }
    if (engineId && engineId !== 'built-in') throw new Error('The selected engine could not analyze this position.');
    closeEngine();
    const engineName = fallbackName(preference);
    onEngine?.(engineName);
    const lines = await analyzeFallbackPosition(position, {
      history, level: 10, seed, signal, maxMs: timeMs, analysisCount: multiPv, onProgress, onLines: reportLines,
    });
    if (!lines.length) throw new Error('The built-in engine could not analyze this position.');
    return { engineId: 'built-in', engineName, lines };
  }

  function dispose() {
    closeEngine();
    unavailable.clear();
  }

  return { chooseMove, analyzePosition, preferredEngine, engineOptions, dispose };
}
