import { cpuContinuationFormat } from './continuation.mjs';

// The client serializes this closed function into a classic Blob worker
// so it also runs when the guide is opened from disk.
export function nativeRankedWorker(checkpoints = cpuContinuationFormat()) {
  let engine;
  let activeId;
  let gameKey;
  let played = [];
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const movePattern = /^(?:[1-9][a-i][1-9][a-i]\+?|[PLNSGBR]\*[1-9][a-i])$/;

  function searchMove(record) {
    const square = byte => `${byte >> 4}${String.fromCharCode(96 + (byte & 15))}`;
    const from = record >>> 24;
    const type = (record >>> 8) & 15;
    const to = square((record >>> 16) & 255);
    const origin = from ? square(from) : `${" PLNSGBR"[type]}*`;
    const move = origin + to + ((record & 255) ? "+" : "");
    return movePattern.test(move) ? move : undefined;
  }

  function reportProgress(slices, value, depthOrLimit, totalDepth, phase, candidate, best) {
    // Cached payloads report either a percentage or a completed depth pair.
    if (totalDepth === undefined) {
      const legacy = depthOrLimit === undefined
        ? { rootPercent: value } : { depth: value, totalDepth: depthOrLimit };
      self.postMessage({ id: activeId, type: "progress", slices, ...legacy });
      return;
    }
    const searchPhase = phase === 2 ? "preliminary" : phase === 4 ? "evaluating" : undefined;
    const currentMove = searchPhase && searchMove(candidate);
    const bestMove = searchPhase && searchMove(best);
    self.postMessage({ id: activeId, type: "progress", slices, rootPercent: value, depth: depthOrLimit,
      totalDepth, searchPhase, currentMove, bestLine: bestMove ? [bestMove] : undefined });
  }

  function result() {
    const address = engine.shogi_result();
    const limit = Math.min(address + 2048, engine.memory.buffer.byteLength);
    const bytes = new Uint8Array(engine.memory.buffer, address, limit - address);
    const terminator = bytes.indexOf(0);
    if (terminator < 0) throw new Error("Unterminated ranked CPU result");
    return decoder.decode(bytes.subarray(0, terminator));
  }

  function requireSuccess(status) {
    if (status < 0) throw new Error(result() || "Original ranked CPU failed");
    return status;
  }

  async function inflate(base64) {
    if (typeof DecompressionStream !== "function") {
      throw new Error("This browser cannot open the packed ranked CPU");
    }
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).arrayBuffer();
  }

  async function initialize(payload) {
    const [wasm, program] = await Promise.all(payload.map(inflate));
    const module = await WebAssembly.compile(wasm);
    const imports = {
      guide: {
        progress: reportProgress,
        fatal(address, length) {
          const message = new Uint8Array(engine.memory.buffer, address, length);
          throw new Error(decoder.decode(message));
        },
      },
      // WASI's runtime may initialize the standard descriptors. The engine
      // receives its data from the payload and has no filesystem.
      wasi_snapshot_preview1: {
        environ_get() { return 0; },
        environ_sizes_get(count, size) {
          const view = new DataView(engine.memory.buffer);
          view.setUint32(count, 0, true);
          view.setUint32(size, 0, true);
          return 0;
        },
        fd_close() { return 0; },
        fd_prestat_get() { return 8; },
        fd_prestat_dir_name() { return 8; },
        fd_seek() { return 70; },
        fd_write(_descriptor, vectors, count, written) {
          const view = new DataView(engine.memory.buffer);
          let length = 0;
          for (let i = 0; i < count; i++) length += view.getUint32(vectors + i * 8 + 4, true);
          view.setUint32(written, length, true);
          return 0;
        },
        proc_exit(code) { throw new Error(`Ranked CPU exited with status ${code}`); },
      },
    };
    const instance = await WebAssembly.instantiate(module, imports);
    engine = instance.exports;
    engine._initialize();
    const address = engine.shogi_program_buffer(program.byteLength);
    if (!address) throw new Error("The ranked CPU rejected the program image");
    new Uint8Array(engine.memory.buffer, address, program.byteLength).set(new Uint8Array(program));
    requireSuccess(engine.shogi_load());
  }

  function writeMove(usi) {
    const move = encoder.encode(usi);
    const address = engine.shogi_move_buffer();
    new Uint8Array(engine.memory.buffer, address, move.byteLength).set(move);
    return move.byteLength;
  }

  function apply(usi) {
    requireSuccess(engine.shogi_apply(writeMove(usi)));
    played.push(usi);
  }

  function continuationSize() {
    return engine.shogi_continuation_size?.() ?? checkpoints.legacyBytes;
  }

  function continuationBytes(count = continuationSize()) {
    return new Uint8Array(engine.memory.buffer, engine.shogi_continuation_buffer(), count);
  }

  // The opaque Take Back continuation: the CPU state after its latest accepted search.
  function restoreContinuation(bytes) {
    if (typeof engine.shogi_restore_continuation !== "function") {
      throw new Error("The ranked CPU assets lack Take Back support");
    }
    if (bytes.length > continuationSize()) throw new Error("The ranked CPU assets cannot restore this checkpoint");
    continuationBytes(bytes.length).set(bytes);
    requireSuccess(engine.shogi_restore_continuation(bytes.length));
  }

  function readContinuation() {
    if (typeof engine.shogi_save_continuation !== "function") return undefined;
    requireSuccess(engine.shogi_save_continuation());
    return checkpoints.encode(continuationBytes().slice());
  }

  async function sync({
    opponentId, profile, sfen, history, starts, seed, restoreSeed, initialPosition, searchSide = "w",
    continuation, branch = 0,
  }) {
    if (!Array.isArray(history) || !history.every(move => typeof move === "string" && movePattern.test(move))) {
      throw new Error("Invalid ranked move history");
    }
    if (starts !== "b" && starts !== "w") throw new Error("Invalid first side for ranked practice");
    if (searchSide !== "b" && searchSide !== "w") throw new Error("Invalid Kenzan CPU search side");
    if (continuation !== undefined && !checkpoints.isValid(continuation)) {
      throw new Error("Invalid Kenzan CPU continuation");
    }
    if (!Number.isInteger(branch) || branch < 0) throw new Error("Invalid Kenzan CPU branch");
    const { id, depth, variant, resignation, randomThreshold } = profile;
    const values = [id, depth, resignation, variant, randomThreshold];
    if (!values.every(Number.isInteger)) throw new Error("Invalid ranked opponent settings");
    // A Take Back starts a new branch. The same moves can then follow different CPU state.
    const key = [opponentId, ...values, starts, seed, initialPosition?.bytes, initialPosition?.noCapturedHand, branch].join("/");
    const newGame = key !== gameKey;
    const isExtension = played.length <= history.length && played.every((move, index) => move === history[index]);
    const reset = newGame || !isExtension;
    if (reset) {
      const parameters = [...values, starts === "w" ? 1 : 0, seed];
      if (initialPosition) {
        const { bytes, noCapturedHand } = initialPosition;
        if (!(bytes instanceof Uint8Array) || bytes.length !== 121 || typeof noCapturedHand !== "boolean") {
          throw new Error("Invalid Kenzan CPU starting board");
        }
        const address = engine.shogi_position_buffer();
        new Uint8Array(engine.memory.buffer, address, bytes.length).set(bytes);
        requireSuccess(engine.shogi_reset_position(...parameters, Number(noCapturedHand)));
      } else {
        requireSuccess(engine.shogi_reset(...parameters));
      }
      gameKey = key;
      played = [];
      if (Number.isInteger(restoreSeed)) engine.shogi_set_seed(restoreSeed);
    }
    if (reset && continuation !== undefined) {
      const bytes = await checkpoints.decode(continuation);
      const checkpointPly = checkpoints.restorePly(bytes, history.length);
      // Rebuild the retained board first. A Kiryu move placed since that point
      // must use the restored evaluator and board tally when it is committed.
      for (const move of history.slice(0, checkpointPly)) apply(move);
      restoreContinuation(bytes);
    }
    for (const move of history.slice(played.length)) apply(move);
    requireSuccess(engine.shogi_position());
    if (sfen !== result()) throw new Error("The ranked CPU board differs from the practice board");
  }

  function previewMove(move) {
    if (typeof move !== "string" || !movePattern.test(move)) throw new Error("Invalid ranked move notation");
    if (typeof engine.shogi_preview_move !== "function") throw new Error("The ranked CPU assets lack retail move checks");
    const status = requireSuccess(engine.shogi_preview_move(writeMove(move)));
    const reason = [null, "repetition", "perpetual-check"][status];
    if (reason === undefined) throw new Error("Unrecognized ranked move check");
    return reason;
  }

  function search(request) {
    if (request.searchSide === "b") return engine.shogi_suggest();
    if (request.retailRepetition !== true) return engine.shogi_search();
    if (typeof engine.shogi_search_retail !== "function") throw new Error("The ranked CPU assets lack retail move checks");
    return engine.shogi_search_retail();
  }

  self.onmessage = async ({ data }) => {
    const { id, request, payload, operation } = data;
    activeId = id;
    try {
      if (!engine) await initialize(payload);
      await sync(request);
      if (operation === "preview") {
        self.postMessage({ id, type: "preview", reason: previewMove(request.move) });
        return;
      }
      const status = requireSuccess(search(request));
      if (status === 1) {
        self.postMessage({ id, type: "result", move: null });
        return;
      }
      const move = result();
      played.push(move);
      const continuation = request.retailRepetition === true ? await readContinuation() : undefined;
      self.postMessage({ id, type: "result", move, seed: engine.shogi_seed() >>> 0, continuation });
    } catch (error) {
      self.postMessage({ id, type: "error", message: error?.message || String(error) });
    }
  };
}
