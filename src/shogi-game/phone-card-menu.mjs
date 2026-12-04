import { createDisclosure } from './disclosure.mjs';

let menus = 0;

// A card action can open a menu, as the suggestion arrow does. While the card peeks its body
// is inert, so the real controls cannot be used there. This menu opens just above the action,
// in the top layer over the board, in one of two forms:
// - choices: copies of the real buttons, each forwarding to its button and closing the menu;
// - a bubble ({ element, choices, show, wide }): the owner's own element, lent to the menu
//   while it is open and returned to its place when it closes, so it keeps working after a
//   choice. While `wide()` holds it spans the card's whole row.
// Without popover support it returns null, and the action forwards to its real button as any
// other card action does.
export function createPhoneCardMenu(host, { activate, signal }) {
  const document = host.ownerDocument;
  const window = document.defaultView;
  if (typeof window?.HTMLElement?.prototype.showPopover !== 'function') return null;
  const panel = document.createElement('div');
  panel.setAttribute('data-shogi-phone-card-menu', '');
  panel.setAttribute('role', 'group');
  panel.id = `shogi-phone-card-menu-${++menus}`;
  panel.popover = 'manual';
  host.append(panel);
  const items = new Map();
  let anchor;
  let owner;
  let disclosure;
  let signature;
  let bubble;
  let seat;
  signal.addEventListener('abort', () => { owner?.abort(); lend(false); }, { once: true });

  // Choices act after the menu closes, so focus can move where the choice sends it.
  panel.addEventListener('click', event => {
    const source = items.get(event.target.closest('[data-shogi-phone-card-menu-item]'));
    if (!source) return;
    disclosure?.close();
    activate(source);
  }, { signal });
  window.addEventListener('resize', () => disclosure?.close(), { signal });
  // A lent bubble changes size as it works; the menu stays seated on its action.
  if (typeof window.ResizeObserver === 'function') {
    const resized = new window.ResizeObserver(() => { if (panel.matches(':popover-open')) place(); });
    resized.observe(panel);
    signal.addEventListener('abort', () => resized.disconnect(), { once: true });
  }

  const referenced = (element, name) => (element.getAttribute(name) ?? '').split(/\s+/).filter(Boolean)
    .map(id => document.getElementById(id)?.textContent.trim() ?? '').filter(Boolean).join(' ');
  const labelOf = source => referenced(source, 'aria-labelledby') || source.getAttribute('aria-label') || source.textContent.trim();

  function render(sources) {
    items.clear();
    panel.replaceChildren(...sources.map((source, index) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.setAttribute('data-shogi-phone-card-menu-item', '');
      const icon = source.querySelector('svg');
      if (icon) item.append(icon.cloneNode(true));
      const text = document.createElement('span');
      const label = document.createElement('span');
      label.id = `${panel.id}-${index}`;
      label.textContent = labelOf(source);
      text.append(label);
      item.setAttribute('aria-labelledby', label.id);
      const detailText = referenced(source, 'aria-describedby');
      if (detailText) {
        const detail = document.createElement('small');
        detail.id = `${label.id}-detail`;
        detail.textContent = detailText;
        text.append(detail);
        item.setAttribute('aria-describedby', detail.id);
      }
      item.append(text);
      items.set(item, source);
      return item;
    }));
  }

  // A lent bubble leaves a marker in its place and returns there.
  function lend(open) {
    if (!bubble) return;
    if (open && !seat) {
      seat = document.createComment('shogi phone card menu');
      bubble.element.before(seat);
      panel.append(bubble.element);
      bubble.show(true);
    } else if (!open && seat) {
      bubble.show(false);
      seat.replaceWith(bubble.element);
      seat = undefined;
    }
  }

  // The menu spans the action and, for a joined action, the button it continues; a wide
  // bubble spans the card's whole row, for room. The pointer (CSS) sits over the action's centre.
  function place() {
    if (!anchor) return;
    const box = anchor.getBoundingClientRect();
    const start = (anchor.hasAttribute('data-joined') && anchor.previousElementSibling) || anchor;
    const row = bubble?.wide?.() && anchor.parentElement?.getBoundingClientRect();
    const span = row ? { left: row.left, right: row.right } : { left: start.getBoundingClientRect().left, right: box.right };
    const width = Math.min(window.innerWidth - 16, Math.max(span.right - span.left, 240));
    const left = Math.max(8, Math.min(span.left, span.right - width));
    panel.style.left = `${left}px`;
    panel.style.width = `${width}px`;
    panel.style.top = `${Math.max(8, box.top - 10 - panel.offsetHeight)}px`;
    panel.style.setProperty('--shogi-menu-pointer', `${box.left + box.width / 2 - left}px`);
  }

  function show(open) {
    const showing = panel.matches(':popover-open');
    lend(open);
    if (open && !showing) panel.showPopover();
    if (open) place();
    else if (showing) panel.hidePopover();
  }

  function release() {
    if (!anchor) return;
    disclosure.close();
    owner.abort();
    anchor.removeAttribute('aria-controls');
    anchor.removeAttribute('aria-expanded');
    anchor = owner = disclosure = bubble = undefined;
    panel.replaceChildren();
    items.clear();
  }

  // Called on every card sync; rebuilds copies only when the real choices change.
  function attach(proxy, menu) {
    const lent = Array.isArray(menu) ? undefined : menu;
    if (proxy !== anchor || lent !== bubble) {
      release();
      anchor = proxy;
      bubble = lent;
      owner = new AbortController();
      disclosure = createDisclosure({ button: proxy, panel, show, signal: owner.signal,
        choices: () => bubble ? bubble.choices() : [...items.keys()], closeOnChoice: !bubble });
      proxy.setAttribute('aria-controls', panel.id);
      proxy.setAttribute('aria-expanded', 'false');
      signature = undefined;
    }
    if (bubble) return;
    const sources = menu.filter(button => !button.hidden);
    const next = sources.map(source => labelOf(source) + '\t' + referenced(source, 'aria-describedby')).join('\n');
    if (next !== signature) {
      signature = next;
      render(sources);
    }
    if (!sources.length) disclosure.close();
  }

  return {
    attach, release,
    owns: proxy => proxy === anchor,
    toggle: () => disclosure?.toggle(),
    close: () => disclosure?.close(),
    get anchor() { return anchor; },
  };
}
