(() => {
  // Coliseum appearance requirements and tournament unlocks, read from a
  // gameplay save (USERDATA). The rules mirror the eligibility check 0x12d654
  // and the tournament menu check 0x12c654 in the English executable;
  // data/activities/coliseum-requirements.json names each rule's code address.
  const registryVersion = 1;
  const defaultRegistry = typeof module === 'object' && module.exports
    ? require('../../data/activities/coliseum-requirements.json') : undefined;
  const fighters = 50;
  const tournaments = 12;
  const letters = 'ABCDEFGHIJKL';
  const offsets = { flags: 0x190, won: 0x7c30, beaten: 0x7d14, lost: 0x81dc, yabusame: 0x8ba8, melon: 0x9334, jiraiya: 0x9744 };

  function hasBytes(data, offset, length) {
    return Boolean(data && typeof data.getUint16 === 'function' && Number.isInteger(data.byteLength)
      && offset >= 0 && offset + length <= data.byteLength);
  }

  // Each counter is a native u16; the game caps them at 9999.
  function readRecord(data) {
    if (!hasBytes(data, offsets.lost, fighters * tournaments * 2) || !hasBytes(data, offsets.won, tournaments * 2)) return null;
    const won = Array.from({ length: tournaments }, (_, t) => data.getUint16(offsets.won + 2 * t));
    const beaten = Array.from({ length: fighters }, (_, f) =>
      Array.from({ length: tournaments }, (_, t) => data.getUint16(offsets.beaten + 24 * f + 2 * t)));
    const lost = Array.from({ length: fighters }, (_, f) =>
      Array.from({ length: tournaments }, (_, t) => data.getUint16(offsets.lost + 24 * f + 2 * t)));
    const sum = values => values.reduce((total, value) => total + value, 0);
    const wins = sum(beaten.map(sum));
    const total = wins + sum(lost.map(sum));
    // 0x12b6e8 divides in single precision and reports 0 with no fights.
    return { won, beaten, winRate: total ? Math.fround(wins / total) : 0 };
  }

  // The eligibility checks add a fighter's 12 counters in 16 bits and test for
  // nonzero (0x12e010, 0x12e048, 0x12e0a8, 0x12e134). With the 9999 cap and at
  // most five brackets per fighter, ordinary saves never wrap.
  function beatenAnywhere(counts) {
    return (counts.reduce((total, value) => total + value, 0) & 0xffff) !== 0;
  }

  function flag(data, group, state) {
    const offset = offsets.flags + group * 32 + (state >>> 5) * 4;
    return hasBytes(data, offset, 4) ? Boolean(data.getUint32(offset) & (1 << (state & 31))) : null;
  }

  // Returns { met, current, target, kind }. met is null when the save lacks the bytes.
  function evaluate(test, data, record) {
    const count = (states, target, kind = 'count') => states.includes(null)
      ? { met: null, kind }
      : { met: states.every(Boolean), current: states.filter(Boolean).length, target, kind };
    if (Array.isArray(test.skills)) return count(test.skills.map(bit => flag(data, 344, bit)), test.skills.length);
    if (Array.isArray(test.flags)) return count(test.flags.map(([group, state]) => flag(data, group, state)), test.flags.length);
    if (Array.isArray(test.anyFlag)) {
      const states = test.anyFlag.map(([group, state]) => flag(data, group, state));
      return { met: states.includes(true) ? true : states.includes(null) ? null : false, kind: 'event' };
    }
    if (test.melonRank !== undefined) {
      if (!hasBytes(data, offsets.melon, 4)) return { met: null, kind: 'count' };
      const ranks = data.getUint32(offsets.melon);
      return count(Array.from({ length: 6 }, (_, course) => ((ranks >>> (3 * course)) & 7) >= test.melonRank), 6);
    }
    if (test.jiraiya !== undefined) {
      if (!hasBytes(data, offsets.jiraiya, 4)) return { met: null, kind: 'count' };
      const clears = data.getUint32(offsets.jiraiya);
      return count(Array.from({ length: test.jiraiya }, (_, chamber) => Boolean(clears & (1 << chamber))), test.jiraiya);
    }
    if (test.yabusame !== undefined) {
      if (!hasBytes(data, offsets.yabusame, 1)) return { met: null, kind: 'count' };
      const clears = data.getUint8(offsets.yabusame);
      return count(Array.from({ length: test.yabusame }, (_, course) => Boolean(clears & (1 << course))), test.yabusame);
    }
    if (!record) return { met: null, kind: test.winRate !== undefined ? 'rate' : test.won !== undefined ? 'wins' : 'event' };
    if (test.winRate !== undefined) {
      return { met: record.winRate >= Math.fround(test.winRate), current: record.winRate, target: test.winRate, kind: 'rate' };
    }
    if (test.won !== undefined) {
      const wins = record.won[test.won];
      return { met: wins >= test.atLeast, current: Math.min(wins, test.atLeast), target: test.atLeast, kind: 'wins' };
    }
    if (Array.isArray(test.anyWon)) return { met: test.anyWon.some(t => record.won[t] > 0), kind: 'event' };
    if (test.beatOthers !== undefined) {
      const others = record.beaten.filter((_, f) => f + 1 !== test.beatOthers);
      const defeated = others.filter(beatenAnywhere).length;
      return { met: defeated === others.length, current: defeated, target: others.length, kind: 'count' };
    }
    if (test.beat !== undefined) {
      const counts = record.beaten[test.beat - 1];
      return { met: test.in === undefined ? beatenAnywhere(counts) : counts[test.in] > 0, kind: 'event' };
    }
    if (test.greatPhoenixOpen) {
      // 0x12c654(3): the all-tournaments flag, or Chapter 10 started (or the game
      // cleared) with four Phoenix Ranking wins.
      const states = [flag(data, 321, 12), flag(data, 17, 0), flag(data, 1, 3)];
      if (states.includes(null)) return { met: null, kind: 'event' };
      const [allOpen, chapter10, cleared] = states;
      return { met: allOpen || ((chapter10 || cleared) && record.won[10] >= 4), kind: 'event' };
    }
    return { met: null, kind: 'event' };
  }

  // Never stores or combines saves. Missing bytes and unknown rules stay null.
  function readColiseumRequirements(data, registry = defaultRegistry) {
    if (registry?.version !== registryVersion || !Array.isArray(registry.fighters)) return undefined;
    const record = readRecord(data);
    const items = {};
    for (const { fighter, groups, note } of registry.fighters) {
      for (const group of groups) {
        for (const item of group.items) items[`${fighter}-${item.id}`] = evaluate(item.test, data, record);
      }
      if (note?.value) items[`${fighter}-note`] = evaluate(note.value, data, record);
    }
    // Tournament unlocks (0x12c654): keys are tournament-<letter>-<id>.
    for (const { tournament, items: unlock } of registry.unlocks ?? []) {
      for (const item of unlock) items[`tournament-${letters[tournament]}-${item.id}`] = evaluate(item.test, data, record);
    }
    const [group, state] = registry.allFightersFlag ?? [];
    const [tournamentGroup, tournamentState] = registry.allTournamentsFlag ?? [];
    return {
      version: registryVersion, allFighters: flag(data, group, state), allTournaments: flag(data, tournamentGroup, tournamentState),
      winRate: record?.winRate ?? null, items,
    };
  }

  const api = { readColiseumRequirements, registryVersion };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.kenzanColiseumRequirements = api;
})();
