import { BOARD_HEIGHT, BOARD_WIDTH } from './yakuza2-gpu.mjs';

const CELL_ASPECT = BOARD_HEIGHT / BOARD_WIDTH;
const HAND_MODEL_FIT = .94;
const READY = 'data-shogi-webgpu-hand-ready';
const RENDERED = 'data-shogi-webgpu-hand-image';
const HAND_IMAGE = '.shogi-hand-piece:not([hidden]) > img[data-piece-art]';
const IN_FLIGHT = '[data-shogi-webgpu-origin], [data-shogi-webgpu-flight-source]';

function makeTray(hand) {
  const host = hand.parentElement;
  let canvas;
  let surface;

  function detach() {
    hand.removeAttribute(READY);
    surface?.dispose();
    canvas?.remove();
    surface = canvas = undefined;
    return [];
  }

  function draw(gpu, appearanceFor, facingAway, board) {
    const handRect = hand.getBoundingClientRect();
    const left = handRect.left + hand.clientLeft;
    const top = handRect.top + hand.clientTop;
    const width = hand.clientWidth;
    const height = hand.clientHeight;
    if (!width || !height) return detach();

    const entries = [];
    for (const image of hand.querySelectorAll(HAND_IMAGE)) {
      if (image.matches(IN_FLIGHT)) continue;
      // The fallback image can extend past a square phone button. Use the
      // button's slot for the mesh so the tray clips only scrolled pieces.
      const rect = image.parentElement.getBoundingClientRect();
      if (rect.width && rect.height && rect.right > left && rect.left < left + width &&
          rect.bottom > top && rect.top < top + height) entries.push({ image, rect });
    }
    if (!entries.length) return detach();

    // Fit the native aspect ratio inside the shared hand cell size.
    const first = entries[0].rect;
    // Leave room inside the slot for the extra projection of bevels at
    // the edges of the board camera, including clipped phone trays.
    const cellWidth = HAND_MODEL_FIT * Math.min(first.width, first.height / CELL_ASPECT);
    const boardWidth = BOARD_WIDTH * cellWidth;
    const boardHeight = BOARD_HEIGHT * cellWidth;
    const midX = left + width / 2;
    const midY = top + height / 2;
    // Keep the board's perspective in the trays. Moving the projection and the
    // pieces by the same amount keeps them anchored in their existing slots.
    const centerX = board?.width ? (midX - board.left - board.width / 2) * boardWidth / board.width : 0;
    const centerY = board?.height ? (midY - board.top - board.height / 2) * boardHeight / board.height : 0;
    const pieces = entries.map(({ image, rect }) => ({
      form: image.dataset.pieceArt,
      x: (rect.left + rect.width / 2 - midX + centerX) / cellWidth,
      y: (rect.top + rect.height / 2 - midY + centerY) / cellWidth,
      away: image.hasAttribute(facingAway),
      ...appearanceFor(image.dataset.pieceArtSide, image.dataset.type),
    }));

    try {
      if (!surface) {
        canvas = hand.ownerDocument.createElement('canvas');
        canvas.setAttribute('data-shogi-webgpu-hand', '');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.hidden = true;
        host.append(canvas);
        surface = gpu.createSurface(canvas);
      }
      const hostRect = host.getBoundingClientRect();
      Object.assign(canvas.style, {
        left: `${left - hostRect.left - host.clientLeft}px`,
        top: `${top - hostRect.top - host.clientTop}px`,
        width: `${width}px`,
        height: `${height}px`,
      });
      if (!surface.draw(pieces, { width, height, boardWidth, boardHeight, centerX, centerY })) return detach();
      canvas.hidden = false;
      hand.setAttribute(READY, '');
      return entries.map(({ image }) => image);
    } catch { return detach(); }
  }

  return { draw, detach };
}

export function mountHandWebGpu(hands, window, dataAttribute, signal, board) {
  if (signal.aborted) return { render() {} };
  const trays = hands.map(makeTray);
  const facingAway = dataAttribute('facing-away');
  let rendered = new Set();
  let appearance;
  let gpu;
  let frame;

  function markImages(images) {
    for (const image of rendered) if (!images.has(image)) image.removeAttribute(RENDERED);
    for (const image of images) if (!rendered.has(image)) image.setAttribute(RENDERED, '');
    rendered = images;
  }

  function redraw() {
    frame = undefined;
    const boardRect = board?.getBoundingClientRect();
    // A viewpoint change can move buttons between trays. Reconcile all images
    // after drawing both trays, so a moved button has one current owner.
    markImages(new Set(trays.flatMap(tray => tray.draw(gpu, appearance, facingAway, boardRect))));
  }

  function schedule() {
    if (gpu && frame === undefined) frame = window.requestAnimationFrame(redraw);
  }

  function reset() {
    if (frame !== undefined) window.cancelAnimationFrame(frame);
    frame = gpu = undefined;
    for (const tray of trays) tray.detach();
    markImages(new Set());
  }

  const sizes = new window.ResizeObserver(schedule);
  for (const hand of hands) {
    sizes.observe(hand);
    hand.addEventListener('scroll', schedule, { passive: true, signal });
  }
  if (board) sizes.observe(board);
  signal.addEventListener('abort', () => {
    sizes.disconnect();
    reset();
  }, { once: true });

  return {
    render(nextGpu, nextAppearance) {
      if (signal.aborted) return;
      if (gpu !== nextGpu) reset();
      if (!nextGpu) return;
      gpu = nextGpu;
      appearance = nextAppearance;
      schedule();
    },
  };
}
