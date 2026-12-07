// Names from Kenzan's own Shogi debug menu, in the English the RPCS3 settings
// patch's L3 menu uses. Each array is indexed by the native value.

// 思考 (AI): the game's names for its 11 CPU rule sets, 1-11.
export const KENZAN_AI_NAMES = Object.freeze([
  null, 'USAPYON', 'MASUDA', 'TANIGAWA', 'NAKABISHA', 'JORYU', 'JIJII', 'HABU',
  'JOSIKOUSEI', 'ANAGUMA', 'HIDARIMINO', 'HURIANA'
]);

// 性格 (Style): how the CPU weighs exchanges and squares near the kings, 0-2.
export const KENZAN_STYLE_NAMES = Object.freeze(['Normal', 'Attack', 'Defend']);

// Option text for a fine-tune select; `key` is the engine's tuning key.
export function kenzanTuningOptionLabel(key, value) {
  if (key === 'profile') return KENZAN_AI_NAMES[value] ?? String(value);
  if (key === 'variant') return KENZAN_STYLE_NAMES[value] ?? String(value);
  if (key === 'randomThreshold' && value === 0) return 'Off (0)';
  return String(value);
}
