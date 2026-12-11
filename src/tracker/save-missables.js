// Reads the save facts the Missable page uses, such as whether Kiryu has spoken to
// Komaki about Shibusawa (KOMAKI:84) or returned a cat in #58 (SUB084:6–10).
// Each fact is true when any of its scenario flags is set. Missing bytes stay null;
// nothing is stored and no guide checkmark changes.
(() => {
  const scenarioOffset = 0x190;
  const groupBytes = 32;
  const groupCount = 520;

  function readMissables(data, registry) {
    if (!Array.isArray(registry?.facts)) return undefined;
    const flag = pair => {
      const [group, bit] = Array.isArray(pair) ? pair : [];
      if (!Number.isInteger(group) || group < 0 || group >= groupCount || !Number.isInteger(bit) || bit < 0 || bit >= 256) return null;
      const offset = scenarioOffset + group * groupBytes + (bit >>> 5) * 4;
      if (!data || offset + 4 > data.byteLength) return null;
      return Boolean(data.getUint32(offset) & (1 << (bit & 31)));
    };
    return Object.fromEntries(registry.facts.map(({ id, any }) => {
      const values = Array.isArray(any) ? any.map(flag) : [null];
      return [id, values.includes(true) ? true : values.includes(null) ? null : false];
    }));
  }

  if (typeof module === 'object' && module.exports) module.exports = { readMissables };
  else window.readKenzanMissables = readMissables;
})();
