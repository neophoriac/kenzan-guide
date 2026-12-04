const SVG = 'http://www.w3.org/2000/svg';
const CELL_WIDTH = 100;
const CELL_HEIGHT = 110;
const profiles = new Map([
  // Fit the contact darkening by replaying the frame with and without pieces.
  // Both offsets are in board units, as in the other fitted profiles.
  ['kiwami-3', { blur: '31.35', opacity: .137, toward: '0 4.3', away: '0 -4.3' }],
  // Fit the wood darkening in the Remastered frame's before/after ASSAO captures.
  // Offsets are in cell units and depend on which way the piece points on screen.
  ['yakuza-3', { blur: '2.9', opacity: .049, toward: '.08 -.25', away: '.17 1.07' }],
  // Ishin's replay has close, faint occlusion beside the lit bevel.
  ['ishin', { blur: '1.6', opacity: .042, dx: -.35 }],
]);
const mounts = new WeakMap();
let nextFilter = 0;

function svg(document, tag, attributes = {}) {
  const element = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

function createLayer(board, profile) {
  const document = board.ownerDocument;
  const id = `shogi-piece-shadow-${++nextFilter}`;
  const layer = svg(document, 'svg', {
    'aria-hidden': 'true', 'data-shogi-piece-shadows': '',
    viewBox: '0 0 900 990', preserveAspectRatio: 'none',
  });
  const defs = svg(document, 'defs');
  const filter = svg(document, 'filter', {
    id, filterUnits: 'userSpaceOnUse', x: -100, y: -100, width: 1100, height: 1190,
  });
  filter.append(svg(document, 'feGaussianBlur', { in: 'SourceAlpha', stdDeviation: profile.blur }));
  if (profile.dx) filter.append(svg(document, 'feOffset', { dx: profile.dx }));
  defs.append(filter);
  const silhouettes = svg(document, 'g', { filter: `url(#${id})`, opacity: profile.opacity });
  layer.append(defs, silhouettes);
  board.append(layer);
  return { layer, silhouettes, profile };
}

export function updateBoardPieceShadows(root) {
  for (const refresh of mounts.get(root) ?? []) refresh();
}

export function mountBoardPieceShadows(board, root, squares, facingAttribute, signal) {
  if (!root || signal.aborted) return () => {};
  const refreshers = mounts.get(root) ?? new Set();
  mounts.set(root, refreshers);
  let surface;
  const images = new Map();
  function clear() {
    surface?.layer.remove();
    surface = undefined;
    images.clear();
  }
  function refresh() {
    const profile = profiles.get(root.getAttribute('data-shogi-piece-artwork'));
    if (surface && surface.profile !== profile) clear();
    if (!profile) return;
    surface ??= createLayer(board, profile);
    for (const [index, square] of squares.entries()) {
      const piece = square.hasAttribute('data-shogi-occupied') && square.firstElementChild;
      let silhouette = images.get(index);
      if (!piece) {
        silhouette?.remove();
        images.delete(index);
        continue;
      }
      const x = (index % 9) * CELL_WIDTH;
      const y = Math.floor(index / 9) * CELL_HEIGHT;
      if (!silhouette) {
        silhouette = svg(board.ownerDocument, 'image', { x, y, width: CELL_WIDTH, height: CELL_HEIGHT });
        surface.silhouettes.append(silhouette);
        images.set(index, silhouette);
      }
      const source = piece.getAttribute('src');
      if (silhouette.getAttribute('href') !== source) silhouette.setAttribute('href', source);
      const facingAway = piece.hasAttribute(facingAttribute);
      const offset = facingAway ? profile.away : profile.toward;
      const transforms = [];
      if (offset) transforms.push(`translate(${offset})`);
      if (facingAway) transforms.push(`rotate(180 ${x + CELL_WIDTH / 2} ${y + CELL_HEIGHT / 2})`);
      const transform = transforms.join(' ');
      if (silhouette.getAttribute('transform') !== transform) silhouette.setAttribute('transform', transform);
    }
  }
  refreshers.add(refresh);
  signal.addEventListener('abort', () => {
    clear();
    refreshers.delete(refresh);
    if (!refreshers.size) mounts.delete(root);
  }, { once: true });
  return refresh;
}
