(() => {
  // Marks every requirement checklist item (data-requirement="<source>:<key>")
  // from the last save read, including items inserted after that read. The marks are read-only: they never change Done
  // checks, completion totals or filters. Markup: src/requirements/checklist-markup.cjs.
  const statusText = { met: 'Met: ', unmet: 'Not met: ', unknown: 'Not checked: ' };
  const numbers = new Intl.NumberFormat('en');
  const moneyText = typeof module === 'object' && module.exports ? require('../guide/money.js').moneyText : window.kenzanMoneyText;

  // Floors rather than rounds, so 79.96% never reads as 80%.
  function percent(rate) {
    return `${(Math.floor(rate * 1000) / 10).toLocaleString(undefined, { maximumFractionDigits: 1 })}%`;
  }

  // Each result is { met, current, target, kind }; met is null when unchecked.
  function valueText(result) {
    if (!result || result.met === null || result.current === undefined || result.current === null) return '';
    const current = numbers.format(result.current);
    switch (result.kind) {
      // The save's current values, with no "you had" or "yours" wording.
      case 'rate': return percent(result.current);
      case 'wins': return `${current} of ${numbers.format(result.target)} wins`;
      case 'money': return moneyText(result.current);
      case 'held': return `${current} held`;
      case 'level': return `level ${current}`;
      case 'hearts': return `${current} of ${numbers.format(result.target)} hearts`;
      // A running total that can pass its target, such as street encounters.
      case 'tally': return `${current} so far`;
      // Restaurant meals, which keep counting after the ticket.
      case 'orders': return result.current >= result.target ? `${current} orders` : `${current} of ${numbers.format(result.target)} orders`;
      default: return `${current} of ${numbers.format(result.target)}`;
    }
  }

  function saveTime(doc, stamp) {
    if (typeof stamp !== 'string' || !Number.isFinite(Date.parse(stamp))) return null;
    const time = doc.createElement('time');
    time.dateTime = stamp;
    time.textContent = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(stamp));
    return time;
  }

  function snapshotLine(element, snapshot, checks) {
    const doc = element.ownerDocument;
    const { requirementSubject: subject, requirementSave: save = 'gameplay', requirementOverride: override } = element.dataset;
    const fragment = doc.createDocumentFragment();
    if (!checks) {
      const link = doc.createElement('a');
      link.href = '#save-sync';
      link.textContent = `Sync or import a ${save} save`;
      fragment.append(link, ` to check ${subject}.`);
    } else {
      fragment.append(`Requirement checks: ${snapshot.source || (save === 'system' ? 'System save' : 'Gameplay save')}`);
      const time = saveTime(doc, snapshot.observedAt);
      if (time) fragment.append(', read ', time);
      fragment.append('.');
      if (override && checks[override] === true) fragment.append(element.dataset.requirementOverrideText);
    }
    element.replaceChildren(fragment);
  }

  // snapshots: { gameplay, system }, each { requirementChecks, source, observedAt } or undefined.
  // Marks what root holds at each update, then marks checklists that lazy
  // sections and reopened tables insert later, so no element is retained.
  function mountRequirementChecklists(root = document) {
    let displayed;
    let observer;

    function markLine(element) {
      const save = element.dataset.requirementSave || 'gameplay';
      const snapshot = save === 'system' ? displayed.system : displayed.gameplay;
      snapshotLine(element, snapshot, snapshot?.requirementChecks?.[element.dataset.requirementSnapshot]);
    }

    function markItem(element) {
      const [source, ...rest] = element.dataset.requirement.split(':');
      const checks = displayed.gameplay?.requirementChecks?.[source] ?? displayed.system?.requirementChecks?.[source];
      const result = checks?.items?.[rest.join(':')];
      const status = element.querySelector('[data-requirement-status]');
      if (status) {
        const state = result?.met === true ? 'met' : result?.met === false ? 'unmet' : 'unknown';
        element.dataset.status = state;
        status.textContent = statusText[state];
      }
      const value = element.querySelector('[data-requirement-value]');
      const text = valueText(result);
      if (value) {
        value.textContent = text;
        value.hidden = !text;
      }
    }

    function mark(scope) {
      if (scope.matches?.('[data-requirement-snapshot]')) markLine(scope);
      if (scope.matches?.('[data-requirement]')) markItem(scope);
      for (const element of scope.querySelectorAll('[data-requirement-snapshot]')) markLine(element);
      for (const element of scope.querySelectorAll('[data-requirement]')) markItem(element);
    }

    function watch() {
      if (observer || typeof MutationObserver !== 'function') return;
      observer = new MutationObserver(records => {
        for (const record of records) {
          for (const node of record.addedNodes) if (node.nodeType === 1) mark(node);
        }
      });
      observer.observe(root.documentElement ?? root, { childList: true, subtree: true });
    }

    const update = (snapshots = {}) => {
      const { gameplay, system } = snapshots;
      if (displayed && displayed.gameplay === gameplay && displayed.system === system) return;
      displayed = { gameplay, system };
      mark(root);
      watch();
    };
    // Stops marking inserted content; the page keeps the updater for its lifetime.
    update.disconnect = () => {
      observer?.disconnect();
      observer = undefined;
    };
    return update;
  }

  if (typeof module === 'object' && module.exports) module.exports = { mountRequirementChecklists, valueText, percent };
  else window.mountKenzanRequirementChecklists = mountRequirementChecklists;
})();
