// Where the Board & pieces window goes. Stateless: rectangles in, a fixed-position box out.
// Beside the settings when the visible space to their left fits the window; otherwise over them.
export const ARTWORK_WINDOW = Object.freeze({ gap: 16, edge: 8, sideMin: 480, sideMax: 576, lift: 6 });

/**
 * @param {{ strip: DOMRect, panel: DOMRect, viewport: { left?: number, top: number, width: number, height: number }, height?: number }} input
 *   `viewport` is the visible (visual) viewport in layout-viewport coordinates, so pinch zoom and
 *   panning are respected. `height` is the window's natural content height, once known.
 * @returns {{ placement: 'side' | 'cover', left: number, top: number, width: number, maxHeight: number, height?: number }}
 */
export function placeArtworkWindow({ strip, panel, viewport, height = 0 }) {
  const { gap, edge, sideMin, sideMax, lift } = ARTWORK_WINDOW;
  const viewLeft = (viewport.left ?? 0) + edge;
  const viewRight = (viewport.left ?? 0) + viewport.width - edge;
  const viewTop = viewport.top + edge;
  const viewBottom = viewport.top + viewport.height - edge;
  const room = Math.min(panel.left, viewRight + gap) - gap - viewLeft;
  if (room >= sideMin) {
    const width = Math.min(sideMax, room);
    const maxHeight = Math.max(0, viewBottom - viewTop);
    // Line up with the strip, then move up only as far as the window needs to stay on screen.
    const top = Math.max(viewTop, Math.min(strip.top - lift, viewBottom - Math.min(height, maxHeight)));
    return { placement: 'side', left: Math.min(panel.left, viewRight + gap) - gap - width, top, width, maxHeight };
  }
  // Cover the part of the settings panel that is on screen, never past the visible edges.
  const left = Math.max(panel.left, viewLeft - edge);
  const width = Math.max(0, Math.min(panel.right, viewRight + edge) - left);
  const top = Math.max(panel.top, viewTop);
  const coverHeight = Math.max(0, Math.min(panel.bottom, viewBottom) - top);
  return { placement: 'cover', left, top, width, maxHeight: coverHeight, height: coverHeight };
}
