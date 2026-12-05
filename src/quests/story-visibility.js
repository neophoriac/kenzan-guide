// Stateless story-window rules for the guide's filters and hidden-entry notices.
// Each *HiddenReason function returns null while an entry is open at the
// checkpoint, or { kind, text } naming why the objective hides it.
const storyCodeCache = new WeakMap();
const storyClockNames = { day: 'Day', evening: 'Evening', night: 'Night' };
const storySegmentReason = Object.freeze({ kind: 'segment', text: 'Not during this story segment' });
const storyReasonPhrases = [
  ['opens', 'not open yet'],
  ['closed', 'closed'],
  ['clock', 'at another time of day'],
  ['segment', 'not during this story segment'],
];

function storyCheckpointCode(story, order) {
  let codes = storyCodeCache.get(story);
  if (!codes) {
    codes = new Map();
    for (const { order: value, code } of Object.values(story.checkpoints)) {
      if (!codes.has(value)) codes.set(value, code);
    }
    storyCodeCache.set(story, codes);
  }
  return codes.get(order) ?? `${Math.floor(order / 100)}-${order % 100}`;
}

function storyClockName(clock) {
  return storyClockNames[clock] ?? '';
}

function storyOpensReason(code) {
  return { kind: 'opens', text: `Opens at ${code}` };
}

function storyClockReason(clocks) {
  const names = clocks.map(storyClockName).filter(Boolean);
  const list = names.length > 1
    ? `${names.slice(0, -1).join(', ')} and ${names.at(-1).toLowerCase()}` : names[0] ?? 'Another time of day';
  return { kind: 'clock', text: `${list} only` };
}

function questStoryHiddenReason(story, id, checkpoint) {
  if (!checkpoint || questStoryAvailability(story, id, checkpoint) !== null) return null;
  const rule = story.quests[id];
  const { order, clock } = checkpoint;
  if (order < rule.first) return storyOpensReason(storyCheckpointCode(story, rule.first));
  if (!clock) return storySegmentReason;
  if (rule.last !== null && order > rule.last) {
    return { kind: 'closed', text: `Closed after ${storyCheckpointCode(story, rule.last)}` };
  }
  if (rule.gion && order >= story.gionCloses) {
    return { kind: 'closed', text: `Gion closed at ${storyCheckpointCode(story, story.gionCloses)}` };
  }
  return storyClockReason(rule.clocks ?? []);
}

function trainingStoryMatches(rule, checkpoint) {
  if (!checkpoint) return true;
  const { order, clock, code } = checkpoint;
  if (order < rule.first || (rule.closes && order >= rule.closes)) return false;
  if (rule.storyOnly?.includes(code)) return true;
  return Boolean(clock) && (!rule.clocks || rule.clocks.includes(clock))
    && (!rule.freeRoamFrom || order >= rule.freeRoamFrom);
}

function trainingStoryHiddenReason(story, rule, checkpoint) {
  if (trainingStoryMatches(rule, checkpoint)) return null;
  const { order, clock } = checkpoint;
  if (order < rule.first) return storyOpensReason(storyCheckpointCode(story, rule.first));
  if (rule.closes && order >= rule.closes) return { kind: 'closed', text: `Closed at ${storyCheckpointCode(story, rule.closes)}` };
  if (!clock) return storySegmentReason;
  if (rule.clocks && !rule.clocks.includes(clock)) return storyClockReason(rule.clocks);
  return storyOpensReason(storyCheckpointCode(story, rule.freeRoamFrom));
}

// Checklist rows name their first and closing checkpoints by id.
function windowStoryHiddenReason(story, firstId, closesId, checkpoint) {
  if (!checkpoint) return null;
  const first = story.checkpoints[firstId];
  const closes = story.checkpoints[closesId];
  if (first && checkpoint.order < first.order) return storyOpensReason(first.code);
  if (closes && checkpoint.order >= closes.order) return { kind: 'closed', text: `Closed at ${closes.code}` };
  return null;
}

// Tournaments need free roam at or after their first checkpoint.
function coliseumStoryHiddenReason(story, firstId, checkpoint) {
  const first = story.checkpoints[firstId];
  if (!first || !checkpoint) return null;
  if (checkpoint.order < first.order) return storyOpensReason(first.code);
  return checkpoint.clock ? null : storySegmentReason;
}

// Counts entries per guide topic. An entry the user's own filters hide counts
// as filtered even when the story would hide it too, because Show cannot reveal it.
function createStoryTally() {
  const topics = new Map();
  return {
    topics,
    add(topic, reason, filtered = false) {
      if (!topic || (!reason && !filtered)) return;
      let entry = topics.get(topic);
      if (!entry) topics.set(topic, entry = { reasons: {}, filtered: 0 });
      if (filtered) entry.filtered += 1;
      else entry.reasons[reason.kind] = (entry.reasons[reason.kind] ?? 0) + 1;
    },
  };
}

function storyHiddenSummary(reasons) {
  const parts = storyReasonPhrases.filter(([kind]) => reasons[kind]);
  if (parts.length === 1) return parts[0][1];
  return parts.map(([kind, phrase]) => `${reasons[kind]} ${phrase}`).join(', ');
}

if (typeof module === 'object' && module.exports) {
  module.exports = { storyCheckpointCode, storyClockName, questStoryHiddenReason, trainingStoryMatches,
    trainingStoryHiddenReason, windowStoryHiddenReason, coliseumStoryHiddenReason, createStoryTally, storyHiddenSummary };
}
