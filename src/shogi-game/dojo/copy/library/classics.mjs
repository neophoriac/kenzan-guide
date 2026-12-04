// Library copy · Classic mate problems (T1–T15).
// Authored by the designer. Wire it in without rewording. Schema and keys: ./README.md.
// All are published Edo-period tsume. In tsume the attacker has no king, so the board shows
// yours in a far corner, where no line reaches it. White holds every piece that is neither on
// the board nor in your hand. T3–T14 were added after the 3 December 2026 re-screen, and T15
// on 4 December (shogi-library-gate-2.md). Each ask was checked against every legal check at
// its position. Only the book move fits it, except where the other promotion choice works just
// as well (T5 ply 11, T7 plies 9 and 11, T13 ply 9, T15 ply 7); alsoWorks recognizes those.

export default {
  T1: {
    title: 'Zukō No. 92: clear the file for the lance',
    goal: 'Mate in 13. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Kanju presented Shōgi Zukō to the shogun in 1755. Here three of your pieces are given up one after another, each check moving a defender or the king, until your lance on 3g can run up the empty file.',
      watch: 'White holds every piece not on the board, so a check from a distance can be blocked by a drop. Your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 2c2b+': { ask: 'Which check gives up a piece to both the king and a pawn, and drags the king off 3a?', say: 'Your lance promotes on 2b with check. The pawn on 2a could take it too; the book’s line takes it with the king.' },
          '2 3a2b': { say: 'The king takes the lance and leaves 3a.' },
          '3 4c1c+': { ask: 'Which check sacrifices a piece on the edge to draw their silver off its post?', say: 'Your rook promotes on 1c with check, right beside the king.' },
          '4 2d1c': { say: 'The silver takes the dragon and leaves 2d.' },
          '5 1d2c+': { ask: 'Which long-range piece can now check from a square your knight guards, saving the knight’s jump for later?', say: 'Your bishop promotes on 2c with check.' },
          '6 2b1a': { say: 'The king retreats into the corner.' },
          '7 2c3c': { ask: 'Which horse move checks along the diagonal and keeps the king in the corner?', say: 'The horse checks from 3c along the diagonal to 1a.' },
          '8 2a2b': { say: 'Their pawn steps to 2b and blocks the diagonal.' },
          '9 3e2c': { ask: 'Which piece can check the cornered king from 2c?', say: 'Your knight jumps to 2c with check.' },
          '10 1a2a': { say: 'The king steps to 2a, its only square.' },
          '11 3c4c': { ask: 'Your lance on 3g waits behind the horse. Which diagonal check clears its file?', say: 'The horse moves off file 3 to 4c and checks along the diagonal to 2a.' },
          '12 5d4c': { say: 'Their horse takes yours. File 3 is now open from 3g to 3a.' },
          '13 3g3a+': { ask: 'Which piece can use the open file to give mate?', say: 'Your lance runs to 3a and promotes, next to the king.' },
        },
        finish: 'Checkmate. The sacrifices drew the king off 3a and the silver off 2d, and the last one cleared file 3 for the lance.',
      },
    },
  },

  T2: {
    title: 'Musō No. 77: three golds to draw the king out',
    goal: 'Mate in 11. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Sōkan III presented Shōgi Musō to the shogun in 1734. Here all three golds you drop and both your horses are captured, and each capture moves a defender or the king where the final gold can mate.',
      watch: 'You start with three golds in hand, and White holds every other piece not on the board. Your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 G*7h': { ask: 'Their knight on 8f guards the king. Which gold drop checks and lures it away?', say: 'A gold from your hand checks on 7h.' },
          '2 8f7h+': { say: 'The knight takes the gold and promotes. It has left 8f.' },
          '3 G*7g': { ask: 'Which unprotected drop checks again from beside the king, on its rank?', say: 'A second gold checks on 7g.' },
          '4 7h7g': { say: 'The promoted knight takes it.' },
          '5 4i7f': { ask: 'Which long piece can reach 7f with check?', say: 'Your horse slides from 4i to 7f with check.' },
          '6 8g7f': { say: 'The king takes the horse and moves up to 7f.' },
          '7 G*8f': { ask: 'Which drop checks and sacrifices a piece to draw their tokin off the edge along its rank?', say: 'Your last gold from hand checks on 8f.' },
          '8 9f8f': { say: 'The tokin takes the gold.' },
          '9 6d6e': { ask: 'Which check draws the king to 6e?', say: 'Your other horse checks from 6e.' },
          '10 7f6e': { say: 'The king takes the horse.' },
          '11 5g6f': { ask: 'Which piece can step next to the king and give mate?', say: 'Your gold steps up to 6f with check.' },
        },
        finish: 'Checkmate. Each sacrifice moved a defender or the king, until a gold that never left the board could finish.',
      },
    },
  },

  T3: {
    title: 'Zukō No. 7: make the rook block its own king',
    goal: 'Mate in 13. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Kanju presented Shōgi Zukō to the shogun in 1755. Every piece you give up on the edge file is taken by White’s rook, which climbs until it blocks its own king’s escape.',
      watch: 'You start with a bishop, a gold, three silvers and a knight in hand. White holds every other piece not on the board, so a check from a distance can be blocked by a drop. Your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 S*8b': { ask: 'Which silver drop gives check where only the king can take it?', say: 'A silver from your hand checks from 8b.' },
          '2 7a8b': { say: 'The king takes the silver and comes out to 8b.' },
          '3 N*7d': { ask: 'Which knight drop checks where no White piece can take it?', say: 'A knight from your hand checks from 7d.' },
          '4 8b8c': { say: 'The king steps to 8c.' },
          '5 S*9d': { ask: 'Which silver drop checks right next to White’s rook on the edge?', say: 'A silver from your hand checks from 9d.' },
          '6 9e9d': { say: 'Their rook takes the silver and moves up to 9d.' },
          '7 S*9b': { ask: 'Which silver drop checks and invites the rook further up the edge?', say: 'Your last silver checks from 9b.' },
          '8 9d9b': { say: 'The rook takes it and climbs to 9b.' },
          '9 8d9c+': { ask: 'Which check by the bishop already on the board lands on the edge, where the rook can take it?', say: 'Your bishop promotes on 9c with check and leaves 8d empty.' },
          '10 9b9c': { say: 'The rook takes the horse and comes back down to 9c.' },
          '11 B*9b': { ask: 'Which bishop drop checks from the square White’s rook just left?', say: 'A bishop from your hand checks from 9b.' },
          '12 9c9b': { say: 'The rook takes it and is back on 9b, one of the king’s escape squares.' },
          '13 G*8d': { ask: 'Which gold drop, guarded by a knight, gives mate?', say: 'Your gold drops on 8d, guarded by your knight on 7f.' },
        },
        finish: 'Checkmate. Four sacrifices on the edge file pulled White’s rook up to 9b, where it blocks its own king’s escape.',
      },
    },
  },

  T4: {
    title: 'Zukō No. 29: two discovered checks',
    goal: 'Mate in 15. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Kanju presented Shōgi Zukō to the shogun in 1755. Twice a piece steps aside so the long piece behind it can check, and your knights do the rest.',
      watch: 'You start with a bishop and three knights in hand. White holds every other piece not on the board, and your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 8g9f': { ask: 'Which one-step horse move uncovers your dragon’s check and takes a piece?', say: 'Your horse takes the tokin on 9f, and your dragon checks up file 8.' },
          '2 8d7c': { say: 'The king steps to 7c.' },
          '3 N*6e': { ask: 'Which knight drop checks on a square their rook can reach?', say: 'A knight from your hand checks from 6e.' },
          '4 6i6e': { say: 'Their rook takes the knight and comes up to 6e.' },
          '5 N*8e': { ask: 'Which knight drop checks the king from the other side?', say: 'Another knight checks from 8e.' },
          '6 7c7d': { say: 'The king steps to 7d.' },
          '7 8e9c': { ask: 'Which knight move uncovers your horse’s check, lands away from the king and stays unpromoted?', say: 'Your knight jumps to 9c, and your horse checks along the opened diagonal. The knight stays unpromoted on purpose: a promoted knight would guard 8c, and against another defense that would turn a pawn drop the solution needs into an illegal pawn-drop mate.' },
          '8 7d7c': { say: 'The king steps back to 7c.' },
          '9 8h8d': { ask: 'Which dragon check gives up the dragon without capturing anything?', say: 'Your dragon checks from 8d.' },
          '10 7c8d': { say: 'The king takes the dragon.' },
          '11 B*7c': { ask: 'Which bishop drop checks from right beside the king?', say: 'A bishop from your hand checks from 7c.' },
          '12 8d7c': { say: 'The king takes the bishop.' },
          '13 P*7d': { ask: 'Which pawn drop gives check? A dropped pawn may check, as long as it doesn’t mate.', say: 'A pawn from your hand checks from 7d.' },
          '14 7c8d': { say: 'The king steps to 8d.' },
          '15 N*7f': { ask: 'Which knight drop gives mate?', say: 'Your last knight drops on 7f with check.' },
        },
        finish: 'Checkmate. Two discovered checks and three sacrifices walked the king back to 8d, and the last knight from your hand mates there.',
      },
    },
  },

  T5: {
    title: 'Zukō No. 33: draw the king off the edge',
    goal: 'Mate in 15. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Kanju presented Shōgi Zukō to the shogun in 1755. Your rook and horse are given up to move the knight and lance guarding the edge, and a tokin finishes.',
      watch: 'You start with nothing in hand, so every check comes from the board until you capture something. Your king in the corner takes no part.',
    },
    alsoWorks: {
      'main 11 4c6a': 'Checking without promoting also mates in the same number of moves, with the bishop promoting later. The book promotes here.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 8d8e': { ask: 'Which rook check is guarded by your horse?', say: 'Your rook checks from 8e, guarded by your horse.' },
          '2 9e9d': { say: 'The king takes your silver on 9d.' },
          '3 8e8c': { ask: 'Which rook move opens your horse’s diagonal, takes a pawn and stays unpromoted?', say: 'Your rook takes the pawn on 8c, and your horse checks along the opened diagonal. The rook stays unpromoted on purpose: as a dragon it would later guard 8d, and against another defense that would turn a pawn drop the solution needs into an illegal pawn-drop mate.' },
          '4 9d9e': { say: 'The king steps back to 9e.' },
          '5 4i8e': { ask: 'Which horse check, guarded by your rook, offers the horse to a knight?', say: 'Your horse comes all the way to 8e with check.' },
          '6 9c8e': { say: 'Their knight takes the horse and leaves 9c.' },
          '7 8c9c': { ask: 'Which rook check lands on the square their knight just left, without promoting?', say: 'Your rook checks down file 9 from 9c. It stays unpromoted so that it doesn’t guard 8d: if White blocked on 9d instead of capturing, a pawn drop the solution needs would otherwise be an illegal pawn-drop mate.' },
          '8 9a9c': { say: 'Their lance takes the rook.' },
          '9 P*9f': { ask: 'Which pawn drop gives check? It is legal because the king can still escape.', say: 'The pawn you won checks from 9f.' },
          '10 9e9d': { say: 'The king steps to 9d.' },
          '11 4c6a+': { ask: 'Which distant bishop move gives check?', say: 'Your bishop promotes on 6a and checks along the diagonal to 9d.' },
          '12 9d8d': { say: 'The king steps to 8d.' },
          '13 6a8c': { ask: 'Which horse check lands next to the king on its file?', say: 'Your horse checks from 8c.' },
          '14 8d7e': { say: 'The king escapes by taking your knight on 7e.' },
          '15 6d6e': { ask: 'Which tokin move gives mate?', say: 'Your tokin steps to 6e, beside the king.' },
        },
        finish: 'Checkmate. Your horse drew the knight off the edge, your rook pulled the lance down it, and the tokin that waited on 6d finishes.',
      },
    },
  },

  T6: {
    title: 'Zukō No. 44: strip the king’s defenders',
    goal: 'Mate in 15. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Kanju presented Shōgi Zukō to the shogun in 1755. Your sacrifices remove White’s horse and dragon and pull the new dragon away, until a gold can step up for mate.',
      watch: 'You start with two golds and a knight in hand. White holds every other piece not on the board, and your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 5h4h': { ask: 'Which check also captures a piece?', say: 'Your horse takes theirs on 4h and checks along the diagonal.' },
          '2 2f2g': { say: 'The king steps to 2g.' },
          '3 G*2f': { ask: 'Which gold drop checks where their dragon can take it?', say: 'A gold from your hand checks from 2f.' },
          '4 2e2f': { say: 'Their dragon takes the gold.' },
          '5 4h2f': { ask: 'Which check captures their dragon?', say: 'Your horse takes the dragon on 2f with check.' },
          '6 2g2f': { say: 'The king takes your horse.' },
          '7 N*3h': { ask: 'Which knight drop checks where their rook can take it?', say: 'A knight from your hand checks from 3h.' },
          '8 3i3h+': { say: 'Their rook takes the knight and promotes on 3h.' },
          '9 B*3e': { ask: 'Which bishop drop checks where their new dragon can take it only by climbing file 3 past the king’s rank?', say: 'A bishop from your hand checks from 3e.' },
          '10 3h3e': { say: 'Their dragon climbs to 3e and takes it.' },
          '11 R*3f': { ask: 'Which rook drop checks from beside the king, on the dragon’s file?', say: 'A rook from your hand checks from 3f.' },
          '12 2f2g': { say: 'The king steps back to 2g.' },
          '13 G*3h': { ask: 'Which gold drop checks from the rank below the king, guarded by your rook?', say: 'Your last gold checks from 3h.' },
          '14 2g3f': { say: 'The king takes your rook on 3f.' },
          '15 3h3g': { ask: 'Which gold move gives mate?', say: 'Your gold steps up to 3g, right below the king.' },
        },
        finish: 'Checkmate. Each sacrifice removed or moved a defender, and the gold that checked from 3h steps up to finish.',
      },
    },
  },

  T7: {
    title: 'Zukō No. 79: open file 4',
    goal: 'Mate in 13. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Kanju presented Shōgi Zukō to the shogun in 1755. Two rooks and two golds are given up to pull the knight, horse and lance out of place, until your bishop and last gold can mate.',
      watch: 'You start with a rook and two golds in hand. Taking their dragon gives you a second rook. Your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 3f4f': { ask: 'Which check captures their dragon?', say: 'Your gold takes the dragon on 4f with check.' },
          '2 5d4f': { say: 'Their knight takes the gold and leaves 5d.' },
          '3 R*5b': { ask: 'Which rook drop checks down the open file where their horse can take it?', say: 'A rook from your hand checks down file 5 from 5b.' },
          '4 3d5b': { say: 'Their horse takes the rook on 5b.' },
          '5 R*5c': { ask: 'Which rook drop checks down the file where their horse can take it again?', say: 'Your second rook checks from 5c.' },
          '6 5f4g': { say: 'The king steps aside to 4g.' },
          '7 G*5h': { ask: 'Which gold drop checks where their knight can take it?', say: 'A gold from your hand checks from 5h.' },
          '8 4f5h+': { say: 'Their knight takes the gold and promotes, leaving file 4 open.' },
          '9 5c4c+': { ask: 'Which rook move checks down the opened file?', say: 'Your rook moves to 4c and promotes, checking down file 4.' },
          '10 4b4c': { say: 'Their lance takes the dragon.' },
          '11 3b1d+': { ask: 'Which bishop move gives check from a distance?', say: 'Your bishop promotes on 1d and checks along the diagonal.' },
          '12 4g5f': { say: 'The king steps back to 5f.' },
          '13 G*5e': { ask: 'Which gold drop gives mate?', say: 'Your last gold drops on 5e.' },
        },
        finish: 'Checkmate. Two rooks and two golds moved the knight, horse, lance and king, and the bishop and your last gold finish together.',
      },
    },
    alsoWorks: {
      'main 9 5c4c': 'Keeping the rook unpromoted works just as well: against every defense, mate takes the same number of moves. The book promotes.',
      'main 11 3b1d': 'Keeping the bishop unpromoted works just as well: against every defense, mate takes the same number of moves. The book promotes.',
    },
  },

  T8: {
    title: 'Musō No. 1: one gold makes four captures',
    goal: 'Mate in 11. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Sōkan III presented Shōgi Musō to the shogun in 1734, and this is its first problem. One White gold takes four of your pieces in turn, and the last capture pulls it away from the square where your final gold mates.',
      watch: 'You start with two golds, a silver and a knight in hand. White holds every other piece not on the board, and your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 3d4b+': { ask: 'Which knight on the board can promote with check?', say: 'Your knight jumps to 4b and promotes with check.' },
          '2 5b4b': { say: 'Their gold on 5b takes it.' },
          '3 G*3c': { ask: 'Which gold drop checks where their rook and gold can both capture it?', say: 'A gold from your hand checks from 3c.' },
          '4 4b3c': { say: 'The same gold takes it on 3c.' },
          '5 S*4d': { ask: 'Which silver drop checks on the king’s file?', say: 'A silver from your hand checks from 4d.' },
          '6 3c4d': { say: 'The gold takes again, on 4d.' },
          '7 2d3c': { ask: 'Which dragon check lands right beside the king on its rank?', say: 'Your dragon checks from 3c.' },
          '8 4c3c': { say: 'The king takes the dragon.' },
          '9 N*4e': { ask: 'Which knight drop checks where their gold can take it?', say: 'A knight from your hand checks from 4e.' },
          '10 4d4e': { say: 'The gold takes a fourth time and leaves 4d.' },
          '11 G*3d': { ask: 'Which gold drop gives mate?', say: 'Your last gold drops on 3d, guarded by your knight on 2f.' },
        },
        finish: 'Checkmate. One White gold took four of your pieces and ended on 4e, where it no longer guards 3d.',
      },
    },
  },

  T9: {
    title: 'Musō No. 38: draw the defenders off their posts',
    goal: 'Mate in 13. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Sōkan III presented Shōgi Musō to the shogun in 1734. Your silvers, knight and bishop are given up to draw White’s golds and knight off their posts, and your horse brings the king back to 3d.',
      watch: 'You start with a silver and a knight in hand. White holds every other piece not on the board, and your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 S*2e': { ask: 'Which silver drop checks where their gold on the edge can take it?', say: 'A silver from your hand checks from 2e.' },
          '2 1d2e': { say: 'Their gold on 1d takes it.' },
          '3 4f3e': { ask: 'Which silver move gives check?', say: 'Your silver steps to 3e with check.' },
          '4 3f3e': { say: 'Their gold on 3f takes it.' },
          '5 N*4f': { ask: 'Which knight drop checks from the square your silver left?', say: 'A knight from your hand checks from 4f.' },
          '6 3e4f': { say: 'The gold takes the knight and leaves 3e.' },
          '7 7a3e+': { ask: 'Which bishop check promotes where their knight can take it?', say: 'Your bishop sweeps down to 3e and promotes with check.' },
          '8 2c3e': { say: 'Their knight takes the horse and leaves 2c.' },
          '9 1e2e': { ask: 'Which horse check also captures?', say: 'Your horse takes the gold on 2e with check.' },
          '10 3d2c': { say: 'The king steps to 2c, the square its knight left.' },
          '11 2e3d': { ask: 'Which horse check leaves the horse unguarded, so the king can take it by stepping toward the center?', say: 'Your horse checks from 3d, where nothing of yours guards it.' },
          '12 2c3d': { say: 'The king takes the horse.' },
          '13 G*2d': { ask: 'Which gold drop gives mate?', say: 'A gold from your hand drops on 2d, guarded by your knight on 1f.' },
        },
        finish: 'Checkmate. The sacrifices drew White’s golds and knight off their posts, and the gold you won mates beside the king.',
      },
    },
  },

  T10: {
    title: 'Musō No. 47: the silver steps back twice',
    goal: 'Mate in 13. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Sōkan III presented Shōgi Musō to the shogun in 1734. Both dragons are given up to draw out the horse and the king, and your silver checks twice by stepping diagonally back.',
      watch: 'You start with a bishop and a silver in hand. A silver can step diagonally backward, which a gold cannot. Your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 S*5e': { ask: 'Which silver drop checks where their horse can take it?', say: 'A silver from your hand checks from 5e.' },
          '2 7c5e': { say: 'Their horse takes it on 5e.' },
          '3 8d6d': { ask: 'Which check offers your dragon on 8d to their horse?', say: 'Your dragon from 8d checks down file 6 from 6d.' },
          '4 5e6d': { say: 'Their horse takes it on 6d.' },
          '5 4d5e': { ask: 'Which dragon check steps right next to the king without capturing?', say: 'Your other dragon steps to 5e, next to the king.' },
          '6 6f5e': { say: 'The king takes the dragon.' },
          '7 3c4d': { ask: 'Which silver move checks by stepping diagonally back?', say: 'Your silver steps diagonally back to 4d with check.' },
          '8 5e6f': { say: 'The king steps back to 6f.' },
          '9 4d5e': { ask: 'Which silver move checks with another step diagonally back?', say: 'Your silver steps back again, to 5e.' },
          '10 6f5e': { say: 'The king takes the silver.' },
          '11 B*3c': { ask: 'Which bishop drop checks from two squares up the diagonal, keeping your lance’s file open?', say: 'A bishop from your hand checks from 3c.' },
          '12 5e5d': { say: 'The king steps to 5d.' },
          '13 3c4d+': { ask: 'Which bishop move promotes and gives mate?', say: 'Your bishop promotes on 4d, beside the king and guarded by your lance on 4h.' },
        },
        finish: 'Checkmate. Both dragons and both silvers were given up to move the horse and the king, and the bishop from your hand finishes.',
      },
    },
  },

  T11: {
    title: 'Musō No. 55: walk the king off the edge',
    goal: 'Mate in 11. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Sōkan III presented Shōgi Musō to the shogun in 1734. Your silver, bishop and rook are given up to walk the king off the edge to 7e, where a gold guarded by your knight mates.',
      watch: 'You start with a gold and a knight in hand. White holds every other piece not on the board, and your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 9h9g': { ask: 'Which silver check lands where White’s pawn on 8f can’t take it?', say: 'Your silver steps up to 9g with check.' },
          '2 9f8e': { say: 'The king escapes by taking your pawn on 8e.' },
          '3 9g9f': { ask: 'Which silver move checks without capturing anything?', say: 'Your silver steps up again, to 9f.' },
          '4 8e9f': { say: 'The king takes it and goes back to 9f.' },
          '5 6e7d': { ask: 'Which bishop check offers the bishop to their gold?', say: 'Your bishop checks from 7d along the diagonal.' },
          '6 7c7d': { say: 'Their gold takes the bishop and leaves 7c.' },
          '7 N*8h': { ask: 'Which knight drop checks from a square nothing can capture?', say: 'A knight from your hand checks from 8h.' },
          '8 9f8e': { say: 'The king steps to 8e.' },
          '9 7g7e': { ask: 'Which rook move checks and gives up the rook?', say: 'Your rook moves up to 7e with check.' },
          '10 8e7e': { say: 'The king takes the rook.' },
          '11 G*7f': { ask: 'Which gold drop gives mate?', say: 'A gold from your hand drops on 7f, guarded by your knight on 8h.' },
        },
        finish: 'Checkmate. Your silver, bishop and rook were all given up to walk the king off the edge, and the knight on 8h guards the final gold.',
      },
    },
  },

  T12: {
    title: 'Musō No. 74: walk the king out of its corner',
    goal: 'Mate in 15. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Sōkan III presented Shōgi Musō to the shogun in 1734. Both your dragons and a run of drops are given up, and the king is walked out of its corner from 1h to 4f.',
      watch: 'You start with a bishop, gold, silver and lance in hand. White holds every other piece not on the board, and your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 B*2g': { ask: 'Which bishop drop checks from next to the king, on a square your dragon and knight both guard?', say: 'A bishop from your hand checks from 2g.' },
          '2 1h2h': { say: 'The king takes your pawn on 2h.' },
          '3 L*2i': { ask: 'Which lance drop checks from right below the king?', say: 'A lance from your hand checks from 2i.' },
          '4 1i2i': { say: 'Their promoted lance takes it.' },
          '5 6g3g': { ask: 'Which dragon sweeps across to check from beside the king?', say: 'Your dragon slides along the rank to 3g with check.' },
          '6 2h3g': { say: 'The king takes the dragon.' },
          '7 4d4f': { ask: 'Which dragon check captures their horse?', say: 'Your other dragon takes the horse on 4f with check.' },
          '8 3g4f': { say: 'The king takes this dragon too.' },
          '9 S*5e': { ask: 'Which silver drop checks with its backward diagonal, out of reach of the pawn on 3d?', say: 'A silver from your hand checks from 5e.' },
          '10 4f5e': { say: 'The king takes the silver.' },
          '11 B*6f': { ask: 'Which bishop drop checks where both their tokin and their gold can capture it?', say: 'A bishop from your hand checks from 6f.' },
          '12 5f6f': { say: 'Their tokin takes the bishop and leaves 5f.' },
          '13 6c5d+': { ask: 'Which silver move checks only if it promotes?', say: 'Your silver steps back to 5d and promotes. It now moves like a gold and guards 5e.' },
          '14 5e4f': { say: 'The king steps to 4f.' },
          '15 G*4g': { ask: 'Which gold drop gives mate?', say: 'Your gold drops on 4g, guarded by your knight on 3i.' },
        },
        finish: 'Checkmate. Both dragons and a run of drops walked the king across to 4f, and the gold guarded by your knight on 3i finishes.',
      },
    },
  },

  T13: {
    title: 'Musō No. 78: the bishop follows the king',
    goal: 'Mate in 13. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Sōkan III presented Shōgi Musō to the shogun in 1734. Your bishop checks four times in a row by stepping after the king, until your rook can win the gold that gives mate.',
      watch: 'You start with only a rook in hand, and the gold you win becomes your last drop. Your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 3f4g': { ask: 'Which bishop move checks by stepping back?', say: 'Your bishop steps back to 4g with check.' },
          '2 3h2g': { say: 'The king takes your pawn on 2g.' },
          '3 4g3f': { ask: 'Which bishop move checks by going back where it came from?', say: 'Your bishop returns to 3f with check.' },
          '4 2g3h': { say: 'The king steps back to 3h.' },
          '5 3f2g': { ask: 'Which bishop check steps onto the square the king just left?', say: 'Your bishop steps to 2g with check.' },
          '6 3h4g': { say: 'The king steps to 4g.' },
          '7 2g3h': { ask: 'Which bishop check again lands on the square the king just left?', say: 'Your bishop follows to 3h with check.' },
          '8 4g3h': { say: 'The king takes the bishop.' },
          '9 3b3g+': { ask: 'Which rook check captures their gold?', say: 'Your rook runs down file 3, takes the gold and promotes.' },
          '10 3h3g': { say: 'The king takes the dragon.' },
          '11 R*4g': { ask: 'Which rook drop checks from beside the king on its rank, on the side of your silvers?', say: 'A rook from your hand checks from 4g.' },
          '12 3g4g': { say: 'The king takes the rook.' },
          '13 G*4h': { ask: 'Which gold drop gives mate?', say: 'The gold you won drops on 4h, guarded by your silver on 5g.' },
        },
        finish: 'Checkmate. Your bishop stepped after the king four times, your rook won the gold, and that gold mates.',
      },
    },
    alsoWorks: {
      'main 9 3b3g': 'Keeping the rook unpromoted works just as well: when the king takes it, the position is the same either way, and the same mate follows. The book promotes.',
    },
  },

  T14: {
    title: 'Musō No. 86: start with a double check',
    goal: 'Mate in 15. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Sōkan III presented Shōgi Musō to the shogun in 1734. The first move checks with two pieces at once. Then your silver, gold, dragon and horse are given up to bring the king to 5g.',
      watch: 'You start with two golds in hand. Against a double check the king must move, because no block or capture stops both. Your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 2e4g': { ask: 'Which bishop move gives check with both the bishop and your rook?', say: 'Your bishop checks from 4g, and moving it opens file 2 for your rook. This is a double check.' },
          '2 2i3i': { say: 'The king steps to 3i. Against a double check, the king must move.' },
          '3 2a2i+': { ask: 'Which rook check runs to the end of its file and promotes?', say: 'Your rook runs down to 2i and promotes with check.' },
          '4 3i4h': { say: 'The king steps to 4h.' },
          '5 6f5g': { ask: 'Which silver move checks by stepping diagonally back?', say: 'Your silver steps diagonally back to 5g with check.' },
          '6 4h5g': { say: 'The king takes the silver.' },
          '7 1b5f+': { ask: 'Which long bishop move checks only if it promotes?', say: 'Your bishop sweeps down to 5f and promotes, right next to the king.' },
          '8 5g4h': { say: 'The king steps back to 4h.' },
          '9 G*4i': { ask: 'Which gold drop checks on the king’s file, where their dragon can take it?', say: 'A gold from your hand checks from 4i.' },
          '10 6i4i': { say: 'Their dragon takes the gold.' },
          '11 2i3i': { ask: 'Which dragon check moves along the bottom rank toward their dragon without capturing?', say: 'Your dragon steps to 3i with check.' },
          '12 4i3i': { say: 'Their dragon takes yours.' },
          '13 5f5g': { ask: 'Which horse check steps next to the king?', say: 'Your horse steps to 5g, next to the king.' },
          '14 4h5g': { say: 'The king takes the horse.' },
          '15 G*5h': { ask: 'Which gold drop gives mate?', say: 'Your last gold drops on 5h, guarded by your bishop on 4g.' },
        },
        finish: 'Checkmate. The double check started the king’s walk, and the bishop that gave it guards the final gold.',
      },
    },
  },

  T15: {
    title: 'Zukō No. 85: clear your own pieces out of the way',
    goal: 'Mate in 15. Every move you make must be check, and White replies as in the published solution.',
    about: {
      why: 'Itō Kanju presented Shōgi Zukō to the shogun in 1755. Your knight on 5e and rook on 4d stand in your own way. Each is given up after a pawn drop lures their bishop, and the gold you win finishes.',
      watch: 'You start with a rook and three pawns in hand. White holds every other piece not on the board, and your king in the corner takes no part.',
    },
    lines: {
      main: {
        name: 'The published solution',
        moves: {
          '1 P*5d': { ask: 'Which check with your cheapest piece draws their bishop off 6e?', say: 'A pawn from your hand checks from 5d, where their bishop can take it.' },
          '2 6e5d': { say: 'Their bishop takes the pawn and leaves 6e.' },
          '3 5e4c+': { ask: 'Which knight check promotes on a square your rook guards?', say: 'Your knight jumps to 4c and promotes with check. Your rook guards it.' },
          '4 5d4c': { say: 'Their bishop takes it.' },
          '5 P*5d': { ask: 'Which check with your cheapest piece lures their bishop again?', say: 'Another pawn checks from 5d.' },
          '6 4c5d': { say: 'The bishop takes the pawn and goes back to 5d.' },
          '7 4d4c+': { ask: 'Which check by your rook on 4d gives it up beside the king, on its rank?', say: 'Your rook moves to 4c and promotes with check.' },
          '8 5c4c': { say: 'The king takes the dragon.' },
          '9 R*5c': { ask: 'Which rook drop checks from the square the king just left?', say: 'A rook from your hand checks from 5c.' },
          '10 6b5c': { say: 'Their gold takes the rook.' },
          '11 P*4d': { ask: 'Which check offers their gold your cheapest piece?', say: 'Your last pawn checks from 4d.' },
          '12 5c4d': { say: 'The gold takes the pawn.' },
          '13 3e4d': { ask: 'Which silver check takes their gold?', say: 'Your silver takes the gold on 4d with check. The gold goes to your hand.' },
          '14 4c3d': { say: 'The king steps to 3d, its only move.' },
          '15 G*3e': { ask: 'Which gold drop gives mate?', say: 'The gold you won drops on 3e, guarded by your silver on 4d.' },
        },
        finish: 'Checkmate. Two pawn drops lured the bishop so your knight and rook could be given up, and the gold you won mates.',
      },
    },
    alsoWorks: {
      'main 7 4d4c': 'Keeping the rook unpromoted works just as well: against every defense, mate takes the same number of moves. The book promotes.',
    },
  },
};
