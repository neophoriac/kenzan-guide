// Owns the loaded copies of every piece face in the visible artwork. The board creates a
// new image when a square changes form, and a face it has not shown yet (a promotion, a
// piece facing the other way) would otherwise stay blank until its first download.
// Holding the decoded images keeps them available for the rest of the page's life.
const kept = new WeakMap();

export function warmPieceArtwork(document, urls) {
  const window = document?.defaultView;
  if (!window || !urls.length) return;
  let images = kept.get(document);
  if (!images) kept.set(document, images = new Map());
  const missing = urls.filter(url => !images.has(url));
  if (!missing.length) return;
  for (const url of missing) images.set(url, undefined);
  // The faces on the board load first; the rest follow when the page is idle.
  const later = window.requestIdleCallback ?? (callback => window.setTimeout(callback, 250));
  later(() => {
    for (const url of missing) {
      const image = new window.Image();
      image.decoding = 'async';
      image.fetchPriority = 'low';
      image.src = url;
      images.set(url, image);
      image.decode().catch(() => images.delete(url));
    }
  }, { timeout: 2000 });
}
