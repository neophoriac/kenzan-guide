// Owns the guide header's player stats: level, experience toward the next level
// and money from the latest save read. The save reader (save-sync.js) owns the
// snapshot and calls update(); this view only draws it and places its element.
// Wider screens keep it at the start of the sticky toolbar. Phones put it in the
// page just below the toolbar, so it shows at the top and scrolls away with it.
(() => {
  const phoneLayout = '(max-width: 48rem)';
  const numbers = new Intl.NumberFormat();
  const moneyText = typeof module === 'object' && module.exports ? require('../guide/money.js').moneyText : window.kenzanMoneyText;

  // Pure: the header text for a snapshot, or undefined when the save gives none.
  function playerStats(snapshot, format = numbers.format) {
    const mon = snapshot?.crafting?.mon;
    const money = Number.isInteger(mon) ? moneyText(mon, format) : '';
    const playerLevel = snapshot?.playerLevel;
    if (!playerLevel) return money ? { money } : undefined;
    const { level, totalXp, next } = playerLevel;
    const xp = next ? `${format(next.earned)} / ${format(next.needed)} XP` : 'Max level';
    return {
      money,
      level: String(level),
      xp,
      progress: next ? { value: next.earned, max: next.needed } : { value: 1, max: 1 },
      progressLabel: next ? `Experience toward level ${level + 1}` : 'Maximum level reached',
      details: `${xp} · ${format(totalXp)} total XP`,
    };
  }

  function mountPlayerStats(root, toolbar, signal) {
    const level = root.querySelector('[data-guide-player-level]');
    const levelValue = level.querySelector('[data-guide-player-level-value]');
    const bar = level.querySelector('progress');
    const xp = level.querySelector('[data-guide-player-xp]');
    const money = root.querySelector('[data-guide-player-money]');
    const moneyValue = money.querySelector('[data-guide-player-mon]');
    const phone = window.matchMedia(phoneLayout);
    let displayed = {};

    function place() {
      if (phone.matches) {
        if (toolbar.nextElementSibling !== root) toolbar.after(root);
      } else if (toolbar.firstElementChild !== root) toolbar.prepend(root);
    }
    place();
    phone.addEventListener('change', place, { signal });

    const setText = (element, text) => { if (element.textContent !== text) element.textContent = text; };
    return snapshot => {
      if (snapshot === displayed) return;
      displayed = snapshot;
      const stats = playerStats(snapshot);
      root.hidden = !stats;
      if (!stats) return;
      level.hidden = !stats.level;
      money.hidden = !stats.money;
      setText(moneyValue, stats.money);
      if (!stats.level) return;
      setText(levelValue, stats.level);
      setText(xp, stats.xp);
      bar.max = stats.progress.max;
      bar.value = stats.progress.value;
      bar.setAttribute('aria-label', stats.progressLabel);
      level.title = stats.details;
    };
  }

  if (typeof module === 'object' && module.exports) module.exports = { playerStats };
  else window.mountKenzanPlayerStats = mountPlayerStats;
})();
