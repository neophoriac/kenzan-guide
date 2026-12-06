import artworkSets from '../../data/shogi/artwork-sets.json' with { type: 'json' };
import { updateBoardWebGpu } from './board-webgpu.mjs';
import { updateBoardPieceShadows } from './board-piece-shadows.mjs';
import { warmPieceArtwork } from './artwork-warmup.mjs';

export const DEFAULT_ARTWORK = 'kenzan';
export const shogiArtworkSets = artworkSets;
const setsById = new Map(artworkSets.map(set => [set.id, set]));
const assets = typeof SHOGI_ARTWORK_ASSETS === 'object' ? SHOGI_ARTWORK_ASSETS : {};
const visibleSettings = new WeakMap();

export const shogiArtworkSet = id => setsById.get(id);
export const boardArtworkUrl = id => assets[id]?.board ?? 'assets/shogi/board.webp';
export const supportsSideFinish = settings => shogiArtworkSet(settings.pieceArtwork)?.sideFinishes === true;
export const effectivePieceColors = settings => settings.pieceColors === 'sides' && !supportsSideFinish(settings) ? 'off' : settings.pieceColors;
export const isArtworkPreference = name => ['boardArtwork', 'pieceArtwork', 'pieceLabels', 'pieceColors'].includes(name);

export function pieceArtworkUrl(form, side, settings, away = false) {
  const set = assets[settings?.pieceArtwork ?? DEFAULT_ARTWORK];
  const variant = (settings?.pieceLabels ?? true) ? 'labeled' : 'plain';
  const colors = settings && effectivePieceColors(settings);
  const finish = colors === 'sides' ? set?.bySide?.[side] : colors === 'types' ? set?.byType : undefined;
  const source = finish ?? set;
  const faces = (away ? source?.away?.[variant] : undefined) ?? source?.[variant];
  return faces?.[form] ?? `assets/shogi/${form}.webp`;
}

// Every face these settings can show: each form, for either side, facing either way.
export function pieceArtworkUrls(settings) {
  const forms = Object.keys(assets[settings.pieceArtwork ?? DEFAULT_ARTWORK]?.labeled ?? {});
  const urls = new Set();
  for (const form of forms) {
    for (const side of ['b', 'w']) {
      for (const away of [false, true]) urls.add(pieceArtworkUrl(form, side, settings, away));
    }
  }
  return [...urls];
}

export function applyPieceArtwork(root, image) {
  const form = image.getAttribute('data-piece-art');
  const side = image.getAttribute('data-piece-art-side');
  const facing = image.getAttribute('data-facing-away') ?? image.getAttribute('data-dojo-facing-away');
  const url = pieceArtworkUrl(form, side, visibleSettings.get(root), facing != null);
  if (image.getAttribute('src') !== url) image.src = url;
}

export function applyShogiArtwork(root, settings) {
  visibleSettings.set(root, settings);
  const board = shogiArtworkSet(settings.boardArtwork);
  if (board.id === DEFAULT_ARTWORK) {
    root.style.removeProperty('--shogi-board-artwork');
    root.style.removeProperty('--shogi-board-frame');
  } else {
    const frame = assets[board.id]?.frame ?? 'assets/shogi/board-frame.webp';
    root.style.setProperty('--shogi-board-artwork', `url("${boardArtworkUrl(board.id)}")`);
    root.style.setProperty('--shogi-board-frame', `url("${frame}")`);
  }
  const hand = assets[board.id]?.hand;
  if (hand) root.style.setProperty('--shogi-hand-artwork', `url("${hand}")`);
  else root.style.removeProperty('--shogi-hand-artwork');
  root.toggleAttribute('data-shogi-custom-board', board.id !== DEFAULT_ARTWORK);
  root.setAttribute('data-shogi-board-artwork', board.id);
  root.setAttribute('data-shogi-piece-artwork', settings.pieceArtwork);
  root.toggleAttribute('data-shogi-native-grid', Boolean(board.paintedGrid));
  root.setAttribute('data-shogi-piece-colors', effectivePieceColors(settings));
  for (const image of root.querySelectorAll('img.shogi-piece[data-piece-art]')) {
    applyPieceArtwork(root, image);
  }
  warmPieceArtwork(root.ownerDocument, pieceArtworkUrls(settings));
  updateBoardWebGpu(root, settings);
  updateBoardPieceShadows(root);
}
