const path = require('node:path');

// The Dojo Library asset, loaded on demand by the board it was built with.
const shogiLibraryAsset = 'assets/shogi-library.js';

// The board's loader names its Library by two literals (dojo/library-loader.mjs): the sibling file,
// used when the board knows its own URL, and the page-relative path. Publication can fingerprint the
// Library and point the board at that file, so a retained board keeps loading the Library it was built with.
function pointBoardAtLibrary(board, libraryUrl) {
  const sibling = path.posix.basename(shogiLibraryAsset);
  const literals = [[shogiLibraryAsset, libraryUrl], [sibling, path.posix.basename(libraryUrl)]];
  return literals.reduce((text, [from, to]) => {
    const quoted = JSON.stringify(from);
    if (text.split(quoted).length !== 2) throw new Error(`Expected one ${quoted} in the Shogi board`);
    return text.replace(quoted, JSON.stringify(to));
  }, board);
}

const publishedBoard = /^assets\/shogi-board\.[0-9a-f]{16}\.js$/;
const publishedLibrary = /^assets\/shogi-library(?:\.[0-9a-f]{16})?\.js$/;
const libraryLiteral = /"(assets\/shogi-library(?:\.[0-9a-f]{16})?\.js)"/g;

// The Library a published board loads: its page-relative literal, fixed or fingerprinted.
function libraryOfBoard(board) {
  const libraries = new Set([...board.matchAll(libraryLiteral)].map(([, library]) => library));
  if (libraries.size > 1) throw new Error('Expected one Library in the Shogi board');
  return [...libraries][0];
}

// The previous release's boards and Libraries to leave out of the next one. A board and its Library
// work only as a pair, so a board goes when `withdraw(text)` flags it or the Library it loads, and a
// Library, whether listed in `assets` or loaded by a listed board, goes when no kept board loads it.
// `readAsset(file)` returns a previous-release file's text, or undefined if it's absent.
function withdrawnPairs(assets, readAsset, withdraw) {
  const flagged = file => {
    const text = file && readAsset(file);
    return text !== undefined && withdraw(text);
  };
  const boards = assets.filter(asset => publishedBoard.test(asset)).map(board => {
    const text = readAsset(board);
    if (text === undefined) throw new Error('Missing retained Shogi board ' + board);
    return { board, library: libraryOfBoard(text) };
  });
  const withdrawn = new Set(boards.filter(({ board, library }) => flagged(board) || flagged(library)).map(({ board }) => board));
  const kept = new Set(boards.filter(({ board }) => !withdrawn.has(board)).map(({ library }) => library));
  const libraries = [...boards.map(({ library }) => library), ...assets.filter(asset => publishedLibrary.test(asset))];
  for (const library of libraries) if (library && !kept.has(library)) withdrawn.add(library);
  return withdrawn;
}

module.exports = { libraryOfBoard, pointBoardAtLibrary, publishedBoard, shogiLibraryAsset, withdrawnPairs };
