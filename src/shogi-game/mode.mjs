const modes = new Set(['challenge', 'ranked', 'story', 'practice', 'dojo']);

export function resolveShogiMode(mode) {
  if (mode === 'learn') return 'dojo';
  if (mode === 'free') return 'practice';
  return modes.has(mode) ? mode : undefined;
}
