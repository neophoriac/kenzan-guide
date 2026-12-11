// Shared markup for read-only requirement checklists. Each marked item carries
// data-requirement="<source>:<key>"; src/requirements/checklist-marks.js marks
// it from requirementChecks[source].items[key] after a save read. Callers pass
// item HTML they have already escaped and linked.
const assert = require('node:assert/strict');

const escape = value => String(value).replace(/[&<>"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);
// The substory index's round status mark: a circle, plus a check once met.
const statusIcon = `<svg class="chapter-quest-status" viewBox="0 0 16 16" aria-hidden="true">
  <circle cx="8" cy="8" r="6.25"/><path d="m4.75 8 2.15 2.25 4.35-4.5"/>
</svg>`;
const keyPattern = /^[a-z][a-z0-9-]*:[\w-]+$/;
const value = '<span class="requirement-value" data-requirement-value hidden></span>';

function requirementKey(source, key) {
  const full = `${source}:${key}`;
  assert.match(full, keyPattern, `Invalid requirement key ${full}`);
  return full;
}

// Checks marked untilFinished (money, items or stock on hand) can lapse once their entry is
// done. checklist.css hides them inside an element with data-requirement-finished, which
// the page sets from the entry's Finished state.
const untilFinishedAttribute = untilFinished => untilFinished ? ' data-requirement-until-finished' : '';

// One marked item. link is [href, text] for a help link on its own line.
function requirementItem(source, key, html, { link, untilFinished } = {}) {
  const help = link ? `<a class="requirement-link" href="${escape(link[0])}">${escape(link[1])}</a>` : '';
  return `<li class="requirement" data-requirement="${escape(requirementKey(source, key))}" data-status="unknown"${untilFinishedAttribute(untilFinished)}>${statusIcon}<span class="requirement-body"><span class="sr-only" data-requirement-status>Not checked: </span>${html}${value}${help}</span></li>`;
}

// A note without a mark. With a key, it shows the save's value beside the text.
function requirementNote(html, { source, key } = {}) {
  const marked = key === undefined ? '' : ` data-requirement="${escape(requirementKey(source, key))}"`;
  return `<p class="requirements-note"${marked}>${html}${marked ? value : ''}</p>`;
}

// untilFinished hides the whole list on a finished entry, for lists of such checks only.
function requirementList(items, { label, labelledBy, untilFinished } = {}) {
  const name = labelledBy ? ` aria-labelledby="${escape(labelledBy)}"` : label ? ` aria-label="${escape(label)}"` : '';
  return `<ul class="requirements" role="list"${name}${untilFinishedAttribute(untilFinished)}>${items.join('')}</ul>`;
}

// The line under a section intro that says whether a save has been read. The
// marks module rewrites it after a read; subject finishes "… to check <subject>."
// save names the save file the checks come from.
function requirementSnapshot(source, subject, { save = 'gameplay', override, overrideText, className = 'collectible-intro' } = {}) {
  const extra = override ? ` data-requirement-override="${escape(override)}" data-requirement-override-text="${escape(overrideText)}"` : '';
  return `<p class="${escape(className)} requirements-snapshot" data-requirement-snapshot="${escape(source)}" data-requirement-subject="${escape(subject)}" data-requirement-save="${escape(save)}"${extra}>`
    + `<a href="#save-sync">Sync or import a ${escape(save)} save</a> to check ${escape(subject)}.</p>`;
}

module.exports = { escape, statusIcon, requirementItem, requirementNote, requirementList, requirementSnapshot, untilFinishedAttribute };
