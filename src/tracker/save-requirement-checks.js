(() => {
  // Evaluates every requirement checklist registry against one gameplay save.
  // Returns { <source>: { items: { <key>: { met, current, target, kind } } } }.
  // Never stores or combines saves; missing bytes and unknown rules stay null.
  const node = typeof module === 'object' && module.exports;
  const readColiseumRequirements = node
    ? require('./save-coliseum-requirements.js').readColiseumRequirements : window.kenzanColiseumRequirements?.readColiseumRequirements;
  const registryVersion = 1;
  // Gameplay save: scenario flags and the Jiraiya record. System save: Ultimate
  // Match records, 8 bytes each from 0x39 (byte 0 is the rank, 4 = S; 0 = none).
  // keyItems: the gameplay save's key item bit field (Valuables), one bit per item_s.bin index.
  // scalars: signed 16-bit scenario counters, index i at 0x4290 + 2i (palanquin rides are 6, cats returned 308).
  const offsets = { flags: 0x190, jiraiya: 0x9744, ultimate: 0x39, keyItems: 0x70d8, scalars: 0x4290 };
  // Item pools, as in save-crafting.js: one copy per 4-byte record. Carried first, then storage.
  const carriedPools = [[0x4814, 15], [0x4850, 1000]];
  const storagePool = [0x58f0, 500];

  function hasBytes(data, offset, length) {
    return Boolean(data && typeof data.getUint32 === 'function' && Number.isInteger(data.byteLength)
      && offset >= 0 && offset + length <= data.byteLength);
  }

  function flag(data, group, state) {
    const offset = offsets.flags + group * 32 + (state >>> 5) * 4;
    return hasBytes(data, offset, 4) ? Boolean(data.getUint32(offset) & (1 << (state & 31))) : null;
  }

  function carried(data, ids, storage = false) {
    const wanted = new Set(ids);
    let count = 0;
    for (const [offset, size] of storage ? [...carriedPools, storagePool] : carriedPools) {
      if (!hasBytes(data, offset, size * 4)) return null;
      for (let index = 0; index < size; index++) if (wanted.has(data.getUint16(offset + index * 4))) count += 1;
    }
    return count;
  }

  // With atLeast, progress counts toward that minimum ("0 of 1"), not the list length.
  const count = (states, atLeast = states.length, kind = 'count') => {
    if (states.includes(null)) return { met: null, kind };
    const current = states.filter(Boolean).length;
    return { met: current >= atLeast, current: Math.min(current, atLeast), target: atLeast, kind };
  };
  const reaches = (current, target, kind) => current === null || current === undefined
    ? { met: null, kind } : { met: current >= target, current, target, kind };

  // context: { done: Set of save-sync progress keys, mon, level, yujo, questMilestones }.
  function evaluate(test, data, context) {
    const done = key => context.done ? context.done.has(key) : null;
    // Met when any listed test is met, such as an item or the money to buy it.
    if (Array.isArray(test.anyOf)) {
      const states = test.anyOf.map(part => evaluate(part, data, context).met);
      return { met: states.includes(true) ? true : states.includes(null) ? null : false, kind: 'event' };
    }
    if (test.quest !== undefined) return { met: done(`kenzan-guide:done:${test.quest}`), kind: 'event' };
    if (Array.isArray(test.quests)) return count(test.quests.map(id => done(`kenzan-guide:done:${id}`)), test.atLeast);
    if (test.coliseumFighters !== undefined) {
      return count(Array.from({ length: test.coliseumFighters }, (_, f) => done(`kenzan-guide:coliseum-done:fighter-${f + 1}`)));
    }
    // Chapter N's start flag (CHAnn_開始) is state 0 of scenario group N + 7.
    if (test.chapter !== undefined) return { met: flag(data, test.chapter + 7, 0), kind: 'event' };
    if (test.flag) return { met: flag(data, ...test.flag), kind: 'event' };
    // Jiraiya chamber clears: the low seven bits of the packed record word, as in save-training-records.js.
    if (Array.isArray(test.jiraiyaCleared)) {
      const packed = hasBytes(data, offsets.jiraiya, 4) ? data.getUint32(offsets.jiraiya) : null;
      const states = test.jiraiyaCleared.map(index => packed === null ? null : Boolean(packed & (1 << index)));
      return states.length === 1 ? { met: states[0], kind: 'event' } : count(states);
    }
    if (test.flagClear) {
      const set = flag(data, ...test.flagClear);
      return { met: set === null ? null : !set, kind: 'event' };
    }
    if (Array.isArray(test.flags)) return count(test.flags.map(([group, state]) => flag(data, group, state)), test.atLeast);
    if (test.money !== undefined) return reaches(context.mon, test.money, 'money');
    if (test.level !== undefined) return reaches(context.level, test.level, 'level');
    // storage: true also counts the storage box, for items the game reads from either place.
    if (Array.isArray(test.carried)) {
      // each: true counts how many of the listed items are held, one of each.
      if (test.each === true) {
        return count(test.carried.map(id => {
          const held = carried(data, [id], test.storage === true);
          return held === null ? null : held > 0;
        }));
      }
      return { ...reaches(carried(data, test.carried, test.storage === true), test.atLeast ?? 1, 'held'), target: test.atLeast ?? 1 };
    }
    if (test.hearts !== undefined) {
      // The gauge holds 20 hearts once all of a yujo's limits are lifted.
      const hearts = context.yujo?.[test.hearts]?.hearts;
      return reaches(hearts, 20, 'hearts');
    }
    // A yujo record step from save-sync.js readYujo, such as 'final-talk'.
    if (Array.isArray(test.yujoStep)) {
      const [slug, step] = test.yujoStep;
      const value = context.yujo?.[slug]?.steps?.[step];
      return { met: typeof value === 'boolean' ? value : null, kind: 'event' };
    }
    if (test.scalar !== undefined) {
      const at = offsets.scalars + 2 * test.scalar;
      return reaches(hasBytes(data, at, 2) ? data.getInt16(at) : null, test.atLeast ?? 1, test.kind ?? 'tally');
    }
    // Met when any listed key item is held, such as a painting or the artwork that replaces it.
    if (Array.isArray(test.keyItems)) {
      const states = test.keyItems.map(index => hasBytes(data, offsets.keyItems + (index >>> 3), 1)
        ? Boolean(data.getUint8(offsets.keyItems + (index >>> 3)) & (1 << (index & 7))) : null);
      return { met: states.includes(true) ? true : states.includes(null) ? null : false, kind: 'event' };
    }
    if (Array.isArray(test.ultimateCleared)) {
      const states = test.ultimateCleared.map(index => {
        const at = offsets.ultimate + 8 * index;
        if (!hasBytes(data, at, 1)) return null;
        const rank = data.getUint8(at);
        // The menu's clear test (0x3693d8) accepts ranks 1-4; 0 is unplayed and 5 a failed attempt.
        return rank > 5 ? null : rank >= 1 && rank <= 4;
      });
      return states.length === 1 ? { met: states[0], kind: 'event' } : count(states);
    }
    if (Array.isArray(test.milestoneCounter)) {
      const [quest, id] = test.milestoneCounter;
      return reaches(context.questMilestones?.quests?.[quest]?.counters?.[id]?.value ?? null, test.atLeast, 'tally');
    }
    return { met: null, kind: 'event' };
  }

  function readSubstories(data, registry, context) {
    const items = {};
    for (const { quest, items: list } of registry.quests) {
      for (const item of list) if (item.test) items[`${quest}-${item.id}`] = evaluate(item.test, data, context);
    }
    return { items };
  }

  // Registries keyed by entry: { entries: [{ key, items }] }.
  function readEntries(data, registry, context) {
    const items = {};
    for (const { key, items: list } of registry.entries) {
      for (const item of list) if (item.test) items[`${key}-${item.id}`] = evaluate(item.test, data, context);
    }
    return { items };
  }

  const readers = { substories: readSubstories, training: readEntries, revelations: readEntries, ultimate: readEntries, 'weapon-stock': readEntries, sideshows: readEntries, restaurant: readEntries };

  // context.save is 'gameplay' (default) or 'system'; each registry names the
  // save it reads ("save", default gameplay), so one file never answers another's checks.
  function readRequirementChecks(data, registries, context = {}) {
    if (!registries) return undefined;
    const save = context.save ?? 'gameplay';
    const checks = {};
    if (registries.coliseum && save === 'gameplay') checks.coliseum = readColiseumRequirements?.(data, registries.coliseum);
    for (const [source, read] of Object.entries(readers)) {
      const registry = registries[source];
      if (registry?.version === registryVersion && (registry.save ?? 'gameplay') === save) checks[source] = read(data, registry, context);
    }
    return checks;
  }

  if (node) module.exports = { readRequirementChecks, evaluate };
  else window.readKenzanRequirementChecks = readRequirementChecks;
})();
