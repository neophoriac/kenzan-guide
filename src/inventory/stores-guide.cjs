// Around town › Stores and sellers: the map pins' shop catalogues as a guide page.
// The stock comes only from maps/data/atlas-shop-inventory.json, the file the map pins
// read; content/stores.json chooses the shops, their order and any extra text.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { moneyText } = require('../guide/money.js');

const root = path.join(__dirname, '..', '..');
const readJSON = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8').replace(/^﻿/, ''));

// Resolve the chosen shops against the catalogues and the pins' descriptions. Every
// catalogue is either shown here or named in `elsewhere`, so a new shop cannot slip by.
function loadStores() {
  const page = readJSON('content/stores.json');
  const catalogues = readJSON('maps/data/atlas-shop-inventory.json');
  const places = ['buildings', 'services'].flatMap(kind => readJSON(`maps/data/atlas-${kind}.json`));
  const shown = new Set();
  const groups = page.groups.map(({ id, title, shops }) => ({ id, title, shops: shops.map(choice => {
    const catalogue = catalogues[choice.id];
    assert(catalogue, `Unknown store ${choice.id}`);
    assert(!shown.has(choice.id), `Store listed twice: ${choice.id}`);
    shown.add(choice.id);
    const sections = choice.sections
      ? choice.sections.map(label => {
        const section = catalogue.sections.find(entry => entry.label === label);
        assert(section, `Unknown section ${label} for ${choice.id}`);
        return section;
      })
      : catalogue.sections;
    assert(sections.length || catalogue.note, `Store ${choice.id} has nothing to show`);
    const [pin] = catalogue.places;
    const detail = catalogue.places.map(({ area, name }) => places.find(place => place.area === area && place.name === name))
      .find(place => place?.detail)?.detail;
    return { id: choice.id, name: catalogue.name, pin, detail, note: catalogue.note, text: choice.text, sections };
  }) }));
  for (const id of Object.keys(catalogues)) {
    assert(shown.has(id) !== Object.hasOwn(page.elsewhere, id), `Store ${id} must be shown or listed as elsewhere, not both`);
  }
  return { page, groups };
}

// Mon prices carry their own units ("1 ryō 5,000 mon"); other currencies name theirs in the heading.
const price = (value, currency) => value === null ? '—' : value === 0 ? 'Free'
  : currency === 'mon' ? moneyText(value) : value.toLocaleString('en');

function renderStores({ page, groups }, { escape, renderInline }) {
  // Each stock list collapses like a map pin's catalogue; the summary names the list and its size.
  const table = (shop, { label, currency, items }) => `<details class="store-stock-group">
        <summary>${escape(label)} <span>${items.length} ${items.length === 1 ? 'item' : 'items'}</span></summary>
        <div class="table-wrap" tabindex="0" role="region" aria-label="${escape(`${shop.name}: ${label}`)}">
          <table class="store-stock">
            <thead><tr><th scope="col">Item</th><th scope="col">${currency === 'mon' ? 'Price' : `Price (${escape(currency)})`}</th></tr></thead>
            <tbody>${items.map(({ name, price: value, note }) => `<tr><td>${escape(name)}${note
              ? `<small>${escape(note)}</small>` : ''}</td><td>${price(value, currency)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </details>`;
  const entry = shop => `<article class="store-entry" id="store-${escape(shop.id)}">
      <h4><a class="guide-map-link" href="#quest-map" data-map-place="${escape(`${shop.pin.area}:${shop.pin.name}`)}" title="${escape(`Show ${shop.name} on map`)}">${escape(shop.name)}</a></h4>
      ${shop.detail ? `<p>${escape(shop.detail)}</p>` : ''}
      ${shop.text ? `<p>${renderInline(shop.text)}</p>` : ''}
      ${shop.note ? `<p class="quest-meta">${escape(shop.note)}</p>` : ''}
      ${shop.sections.map(section => table(shop, section)).join('\n')}
    </article>`;
  return `<section class="supplement" id="stores-and-sellers">
    <h2>Stores and sellers</h2>
    <p>${renderInline(page.intro)}</p>
    ${groups.map(({ id, title, shops }) => `<h3 id="${escape(id)}">${escape(title)}</h3>
    ${shops.map(entry).join('\n')}`).join('\n')}
    <p>${renderInline(page.closing)}</p>
  </section>`;
}

module.exports = { loadStores, renderStores };
