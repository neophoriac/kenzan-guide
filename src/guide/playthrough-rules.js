// Which browser progress belongs to one playthrough, and how each playthrough's
// copy is named. Stateless: playthrough.js owns the active playthrough.
(() => {
  // short labels the tracker's tabs when the tracker is narrow.
  const modes = Object.freeze([
    Object.freeze({ id: 'first', label: 'First playthrough', short: 'First' }),
    Object.freeze({ id: 'premium', label: 'Premium New Game', short: 'Premium' }),
    Object.freeze({ id: 'adventure', label: 'Kyoto Adventure', short: 'Adventure' }),
  ]);
  const defaultMode = 'first';
  // Checkmarks, per-run answers and the story objective. Settings, themes, Shogi,
  // Atlas pins, the save folder and its last sync time stay shared.
  const progressPrefixes = Object.freeze([
    'kenzan-guide:done:', 'kenzan-guide:side-done:', 'kenzan-guide:training-done:',
    'kenzan-guide:coliseum-done:', 'kenzan-guide:revelation-done:', 'kenzan-guide:milestone-manual:',
    'kenzan-guide:pickup-answer:', 'kenzan-atlas:collected:',
  ]);
  const progressKeys = new Set(['kenzan-guide:story-window']);
  const storedPrefix = 'kenzan-playthrough:';

  const isMode = id => modes.some(mode => mode.id === id);
  const isProgressKey = key => progressKeys.has(key) || progressPrefixes.some(prefix => key.startsWith(prefix));

  // The first playthrough keeps the original key names, so existing progress needs no migration.
  function storedKey(mode, key) {
    return mode === defaultMode || !isProgressKey(key) ? key : `${storedPrefix}${mode}:${key}`;
  }

  // The key a stored key stands for in `mode`, or null when it belongs to another playthrough.
  function logicalKey(mode, stored) {
    if (stored.startsWith(storedPrefix)) {
      const rest = stored.slice(storedPrefix.length);
      const at = rest.indexOf(':');
      return at > 0 && rest.slice(0, at) === mode ? rest.slice(at + 1) : null;
    }
    return mode !== defaultMode && isProgressKey(stored) ? null : stored;
  }

  // Kyoto Adventure is marked in the save. A story or clear save cannot be
  // Adventure, so it leaves Adventure for Premium New Game when the save shows
  // carried-over gear, and for the first playthrough otherwise. Premium New Game
  // has no marker, so a story save never leaves the first playthrough by itself.
  function playthroughForSave(current, storyMode, premiumClue = false) {
    if (storyMode === 'adventure') return 'adventure';
    if (current === 'adventure' && ['story', 'clear', 'unknown'].includes(storyMode)) {
      return premiumClue ? 'premium' : defaultMode;
    }
    return current;
  }

  const api = { modes, defaultMode, isMode, isProgressKey, storedKey, logicalKey, playthroughForSave };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.kenzanPlaythroughRules = api;
})();
