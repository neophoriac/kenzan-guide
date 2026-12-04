// This factory is serialized with the native Blob worker for file:// support.
export function cpuContinuationFormat() {
  const rawTag = 'ktb1-raw:';
  const gzipTag = 'ktb1:';
  const legacyBytes = 16;
  const byteLength = 278600;
  const maxEncodedLength = 372000;
  const base64Length = 4 * Math.ceil(byteLength / 3);
  const base64 = /^[A-Za-z0-9+/]+={0,2}$/;
  const isLegacy = value => typeof value === 'string' && /^[0-9a-f]{32}$/.test(value);

  function isValid(value) {
    if (typeof value !== 'string' || value.length > maxEncodedLength) return false;
    if (isLegacy(value)) return true;
    const raw = value.startsWith(rawTag);
    if (!raw && !value.startsWith(gzipTag)) return false;
    const encoded = value.slice(raw ? rawTag.length : gzipTag.length);
    return encoded.length % 4 === 0 && (!raw || encoded.length === base64Length) && base64.test(encoded);
  }

  function toBase64(bytes) {
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    }
    return btoa(binary);
  }

  function fromBase64(encoded) {
    return Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
  }

  async function encode(bytes) {
    if (bytes.length === legacyBytes) {
      return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    }
    if (bytes.length !== byteLength) throw new Error('Unsupported Kenzan CPU state format');
    if (typeof CompressionStream === 'function') {
      const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
      const compressed = new Uint8Array(await new Response(stream).arrayBuffer());
      if (compressed.length < bytes.length) return gzipTag + toBase64(compressed);
    }
    return rawTag + toBase64(bytes);
  }

  async function decode(value) {
    if (!isValid(value)) throw new Error('Invalid Kenzan CPU continuation');
    if (isLegacy(value)) {
      return Uint8Array.from({ length: legacyBytes }, (_, index) => parseInt(value.slice(2 * index, 2 * index + 2), 16));
    }
    if (value.startsWith(rawTag)) {
      const bytes = fromBase64(value.slice(rawTag.length));
      if (bytes.length !== byteLength) throw new Error('Invalid Kenzan CPU checkpoint size');
      return bytes;
    }
    const compressed = fromBase64(value.slice(gzipTag.length));
    const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
    const reader = stream.getReader();
    const bytes = new Uint8Array(byteLength);
    let offset = 0;
    try {
      while (true) {
        const { done, value: chunk } = await reader.read();
        if (done) break;
        if (offset + chunk.length > bytes.length) {
          await reader.cancel();
          throw new Error('Invalid Kenzan CPU checkpoint size');
        }
        bytes.set(chunk, offset);
        offset += chunk.length;
      }
    } finally {
      reader.releaseLock();
    }
    if (offset !== bytes.length) throw new Error('Invalid Kenzan CPU checkpoint size');
    return bytes;
  }

  // The checkpoint follows a completed CPU turn. At most one newly committed
  // Kiryu move can follow the matched retained prefix before this request.
  function restorePly(bytes, historyLength) {
    if (bytes.length === legacyBytes) return historyLength;
    const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (header.getUint32(16) !== 0x4b544231) throw new Error('Invalid Kenzan CPU checkpoint header');
    const savedPly = header.getUint32(20);
    const pairs = header.getUint32(28);
    const upper = Math.min(historyLength, savedPly);
    const ply = upper - ((savedPly - upper) & 1);
    if (savedPly >= 512 || pairs > 3 || pairs * 2 > savedPly ||
        ply < 0 || ply < savedPly - 2 * pairs || historyLength - ply > 1) {
      throw new Error('The saved CPU checkpoint does not match this move history');
    }
    return ply;
  }

  return { legacyBytes, maxEncodedLength, isLegacy, isValid, encode, decode, restorePly };
}

export const {
  isLegacy: isLegacyCpuContinuation,
  isValid: isCpuContinuation,
  maxEncodedLength: MAX_CPU_CONTINUATION_LENGTH,
} = cpuContinuationFormat();
