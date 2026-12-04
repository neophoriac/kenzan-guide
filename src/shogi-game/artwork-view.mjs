import { boardArtworkUrl, pieceArtworkUrl, shogiArtworkSet } from './artwork.mjs';
import { placeArtworkWindow } from './artwork-window-layout.mjs';

// Owns the Board & pieces strip and its window: open state, placement, and artwork samples.
// The window is a manual popover so the scrolling settings panel cannot clip it. It stays in
// the settings' DOM, so the toolbar's focus rules treat it as inside the settings.
// Dismissal contract with the toolbar (toolbar.mjs): while the window is open, the strip's
// aria-expanded is "true", and the toolbar leaves the first outside press to this window.
// Escape anywhere in the settings closes only this window while it is open.
export function mountShogiArtworkPicker(root, signal) {
  const picker = root.querySelector('[data-shogi-artwork-picker]');
  const panel = root.querySelector('.shogi-preference-panel');
  const strip = picker.querySelector('[data-shogi-artwork-open]');
  const popup = picker.querySelector('[data-shogi-artwork-window]');
  const selection = picker.querySelector('[data-shogi-artwork-selection]');
  const boardSamples = [...picker.querySelectorAll('[data-shogi-artwork-board]')];
  const pieceSamples = [...picker.querySelectorAll('[data-shogi-artwork-piece]')];
  const topLayer = typeof popup.showPopover === 'function';
  if (!topLayer) {
    popup.removeAttribute('popover');
    popup.hidden = true;
  }
  const isOpen = () => strip.getAttribute('aria-expanded') === 'true';
  // Settings hidden under the covering window, made inert so Tab cannot reach them.
  let covered = [];

  function viewport() {
    const visual = window.visualViewport;
    return visual
      ? { left: visual.offsetLeft, top: visual.offsetTop, width: visual.width, height: visual.height }
      : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  }

  // Everything in the settings panel except the window itself: its siblings at each level, the
  // prompt and the strip.
  function coverTargets() {
    const targets = [];
    for (let node = picker; node && node !== panel; node = node.parentElement) {
      for (const sibling of node.parentElement?.children ?? []) if (sibling !== node) targets.push(sibling);
    }
    for (const child of picker.children) if (child !== popup) targets.push(child);
    return targets;
  }

  function setCovered(cover) {
    if (cover === Boolean(covered.length)) return;
    if (cover) {
      covered = coverTargets().filter(element => !element.inert);
      for (const element of covered) element.inert = true;
    } else {
      for (const element of covered) element.inert = false;
      covered = [];
    }
  }

  function apply(box) {
    popup.dataset.placement = box.placement;
    popup.style.left = `${box.left}px`;
    popup.style.top = `${box.top}px`;
    popup.style.width = `${box.width}px`;
    popup.style.maxHeight = `${box.maxHeight}px`;
    popup.style.height = box.height === undefined ? '' : `${box.height}px`;
  }

  const measure = () => ({ strip: strip.getBoundingClientRect(), panel: panel.getBoundingClientRect(), viewport: viewport() });
  // The strip's arrow points where the window will open: left beside the settings, or right over them.
  function aim() {
    if (root.open && !isOpen()) strip.dataset.placement = placeArtworkWindow(measure()).placement;
  }

  function position() {
    aim();
    if (!isOpen()) return;
    const input = measure();
    // Placement and width decide the content height; measure it, then settle the top edge.
    apply(placeArtworkWindow(input));
    popup.style.height = '';
    popup.style.maxHeight = '';
    const box = placeArtworkWindow({ ...input, height: popup.scrollHeight });
    apply(box);
    strip.dataset.placement = box.placement;
    setCovered(box.placement === 'cover');
  }

  function setOpen(open, { focus = true } = {}) {
    if (open === isOpen()) return;
    strip.setAttribute('aria-expanded', String(open));
    if (open) {
      if (topLayer) popup.showPopover();
      else popup.hidden = false;
      position();
      if (focus) (popup.querySelector('[data-shogi-preference="boardArtwork"]:checked') ?? popup.querySelector('[data-shogi-artwork-close]')).focus();
      return;
    }
    setCovered(false);
    if (topLayer) { if (popup.matches(':popover-open')) popup.hidePopover(); }
    else popup.hidden = true;
    if (focus) strip.focus();
    aim();
  }

  strip.addEventListener('click', () => setOpen(!isOpen()), { signal });
  popup.querySelector('[data-shogi-artwork-close]').addEventListener('click', () => setOpen(false), { signal });
  // Escape anywhere in the settings closes only the window; the settings stay open.
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !isOpen()) return;
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
  }, { signal });
  // A press outside closes only the window. If focus was in the window, it returns to the strip
  // unless the press moved focus somewhere else on purpose.
  document.addEventListener('pointerdown', event => {
    if (!isOpen() || !(event.target instanceof Node) || popup.contains(event.target) || strip.contains(event.target)) return;
    const hadFocus = popup.contains(document.activeElement);
    setOpen(false, { focus: false });
    if (!hadFocus) return;
    setTimeout(() => {
      const active = document.activeElement;
      if (!signal.aborted && root.open && (!active || active === document.body || !active.isConnected)) strip.focus();
    }, 0);
  }, { signal });
  // Opening the settings re-aims the arrow: the viewport may have changed while they were closed.
  root.addEventListener('toggle', () => { if (root.open) aim(); else setOpen(false, { focus: false }); }, { signal });
  // Any scroll can move the settings (the page, the panel, or an ancestor): capture them all.
  for (const [target, type, options] of [[window, 'resize'], [window.visualViewport, 'resize'], [window.visualViewport, 'scroll'],
    [document, 'scroll', { capture: true }]]) {
    target?.addEventListener(type, position, { signal, passive: true, ...options });
  }
  signal.addEventListener('abort', () => setOpen(false, { focus: false }), { once: true });

  const showImage = (image, url) => { if (image.getAttribute('src') !== url) image.src = url; };
  return function render(settings) {
    const board = shogiArtworkSet(settings.boardArtwork);
    const pieces = shogiArtworkSet(settings.pieceArtwork);
    aim();
    selection.textContent = `${board.name} board · ${pieces.name} pieces`;
    for (const image of boardSamples) {
      showImage(image, boardArtworkUrl(image.dataset.shogiArtworkBoard || board.id));
    }
    for (const image of pieceSamples) {
      const pieceArtwork = image.dataset.shogiArtworkSet || pieces.id;
      showImage(image, pieceArtworkUrl(image.dataset.shogiArtworkPiece, 'b', { ...settings, pieceArtwork }));
    }
  };
}
