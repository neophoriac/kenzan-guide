// Raw DEFLATE (RFC 1951) decoding for the board's routes (route-catalogue.mjs). The packed routes
// are bundled deflated (tools/game-data/pack_shogi_routes.mjs, with Node's zlib) so the board
// script stays within its size cap (user, 2026-12-09). Decoding is synchronous, so the modules
// that read the routes while loading keep doing so. It follows zlib's puff.c: canonical Huffman
// codes read a bit at a time, quick enough for the routes' few hundred kilobytes.

const LENGTH_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115,
  131, 163, 195, 227, 258];
const LENGTH_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DISTANCE_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537,
  2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const DISTANCE_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const CODE_LENGTH_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

// A canonical Huffman code from its code lengths: the number of codes of each length and the
// symbols in code order.
function huffman(lengths) {
  const counts = new Uint16Array(16);
  for (const length of lengths) counts[length] += 1;
  counts[0] = 0;
  const next = new Uint16Array(16);
  for (let length = 1; length < 16; length += 1) next[length] = next[length - 1] + counts[length - 1];
  const symbols = new Uint16Array(lengths.length);
  lengths.forEach((length, symbol) => { if (length) symbols[next[length]++] = symbol; });
  return { counts, symbols };
}

const FIXED_LITERALS = huffman(Array.from({ length: 288 },
  (_, symbol) => (symbol < 144 ? 8 : symbol < 256 ? 9 : symbol < 280 ? 7 : 8)));
const FIXED_DISTANCES = huffman(new Array(30).fill(5));

class Bits {
  constructor(bytes) {
    this.bytes = bytes;
    this.at = 0;                      // the next byte to load
    this.buffer = 0;
    this.count = 0;                   // bits in the buffer, always under 8 between reads
  }

  read(width) {
    while (this.count < width) {
      if (this.at >= this.bytes.length) throw new Error('The deflate data ends early');
      this.buffer |= this.bytes[this.at++] << this.count;
      this.count += 8;
    }
    const value = this.buffer & ((1 << width) - 1);
    this.buffer >>>= width;
    this.count -= width;
    return value;
  }

  decode({ counts, symbols }) {
    let code = 0;
    let first = 0;
    let index = 0;
    for (let length = 1; length < 16; length += 1) {
      code |= this.read(1);
      const count = counts[length];
      if (code - first < count) return symbols[index + code - first];
      index += count;
      first = (first + count) << 1;
      code <<= 1;
    }
    throw new Error('The deflate data has an invalid Huffman code');
  }

  // Drop the rest of the current byte (a stored block starts on a byte boundary).
  align() {
    this.buffer = 0;
    this.count = 0;
  }
}

/** The `size` bytes that raw DEFLATE data `bytes` (a Uint8Array) holds. Throws on bad data. */
export function inflateRaw(bytes, size) {
  const out = new Uint8Array(size);
  const bits = new Bits(bytes);
  let at = 0;
  const put = byte => {
    if (at >= size) throw new Error('The deflate data holds more than expected');
    out[at++] = byte;
  };

  const stored = () => {
    bits.align();
    const start = bits.at;
    if (start + 4 > bytes.length) throw new Error('The deflate data ends early');
    const length = bytes[start] | (bytes[start + 1] << 8);
    if ((length ^ 0xffff) !== (bytes[start + 2] | (bytes[start + 3] << 8))) {
      throw new Error('The deflate data has a corrupt stored block');
    }
    if (start + 4 + length > bytes.length) throw new Error('The deflate data ends early');
    for (let i = 0; i < length; i += 1) put(bytes[start + 4 + i]);
    bits.at = start + 4 + length;
  };

  const dynamicCodes = () => {
    const literalCount = bits.read(5) + 257;
    const distanceCount = bits.read(5) + 1;
    const codeLengthCount = bits.read(4) + 4;
    if (literalCount > 286 || distanceCount > 30) throw new Error('The deflate data has too many codes');
    const codeLengths = new Uint8Array(19);
    for (let i = 0; i < codeLengthCount; i += 1) codeLengths[CODE_LENGTH_ORDER[i]] = bits.read(3);
    const lengthCode = huffman(codeLengths);
    const lengths = new Uint8Array(literalCount + distanceCount);
    for (let i = 0; i < lengths.length;) {
      const symbol = bits.decode(lengthCode);
      if (symbol < 16) {
        lengths[i++] = symbol;
        continue;
      }
      let value = 0;
      let repeat;
      if (symbol === 16) {
        if (i === 0) throw new Error('The deflate data repeats a code length before the first');
        value = lengths[i - 1];
        repeat = 3 + bits.read(2);
      } else {
        repeat = symbol === 17 ? 3 + bits.read(3) : 11 + bits.read(7);
      }
      if (i + repeat > lengths.length) throw new Error('The deflate data has too many code lengths');
      lengths.fill(value, i, i + repeat);
      i += repeat;
    }
    return [huffman(lengths.subarray(0, literalCount)), huffman(lengths.subarray(literalCount))];
  };

  const codes = (literals, distances) => {
    for (;;) {
      const symbol = bits.decode(literals);
      if (symbol < 256) {
        put(symbol);
        continue;
      }
      if (symbol === 256) return;
      const lengthIndex = symbol - 257;
      if (lengthIndex >= LENGTH_BASE.length) throw new Error('The deflate data has an invalid length code');
      const length = LENGTH_BASE[lengthIndex] + bits.read(LENGTH_EXTRA[lengthIndex]);
      const distanceIndex = bits.decode(distances);
      if (distanceIndex >= DISTANCE_BASE.length) throw new Error('The deflate data has an invalid distance code');
      const distance = DISTANCE_BASE[distanceIndex] + bits.read(DISTANCE_EXTRA[distanceIndex]);
      if (distance > at) throw new Error('The deflate data refers back before its start');
      for (let i = 0; i < length; i += 1) put(out[at - distance]);
    }
  };

  let last = 0;
  while (!last) {
    last = bits.read(1);
    const type = bits.read(2);
    if (type === 0) stored();
    else if (type === 1) codes(FIXED_LITERALS, FIXED_DISTANCES);
    else if (type === 2) codes(...dynamicCodes());
    else throw new Error('The deflate data has an invalid block type');
  }
  if (at !== size) throw new Error('The deflate data holds less than expected');
  return out;
}
