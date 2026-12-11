// Money text for every amount the guide prints. The game keeps money in mon
// and its HUD counts 10,000 mon as one ryō (FUN_00184e6c divides the money
// total by 10,000), so amounts read the same way: "1 ryō 5,000 mon", "4 ryō",
// "700 mon". Build modules require it; the browser gets it from the guide shell.
(() => {
  const monPerRyo = 10000;
  const english = new Intl.NumberFormat('en').format;

  // Pure: whole mon to text. `format` formats each number (the toolbar passes
  // the reader's locale). Zero reads "0 mon"; callers that mean "no charge"
  // say Free themselves.
  function moneyText(mon, format = english) {
    const amount = Math.abs(mon);
    const ryo = Math.floor(amount / monPerRyo);
    const rest = amount % monPerRyo;
    const parts = [ryo && `${format(ryo)} ryō`, (rest || !ryo) && `${format(rest)} mon`].filter(Boolean);
    return (mon < 0 ? '−' : '') + parts.join(' ');
  }

  if (typeof module === 'object' && module.exports) module.exports = { moneyText, monPerRyo };
  else window.kenzanMoneyText = moneyText;
})();
