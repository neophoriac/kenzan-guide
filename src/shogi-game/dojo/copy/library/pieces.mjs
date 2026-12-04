// Library copy · Pieces (P1–P4).
// Authored by the designer. Wire it in without rewording. Schema and keys: ./README.md.

export default {
  P1: {
    title: 'Silver and gold (Gin and Kin)',
    goal: 'A silver steps one square diagonally or straight ahead; a gold steps one square any way but diagonally back. Compare how each attacks and defends.',
    about: {
      why: 'Silver and gold look alike but defend differently. The silver reaches backward on its diagonals; the gold guards the squares beside it.',
      watch: 'Neither moves far. Before you drop one, check what can take it on its new square.',
    },
    alsoWorks: {
      'ex-2 3 4h4g': 'The gold guards 4g too. This example steps the silver to 5g.',
      'main#r2-3c3d-2u4rwy 3 4b5c': 'Taking the rook without promoting wins it too. This example promotes, so the silver can guard sideways like a gold.',
    },
    lines: {
      main: {
        name: 'A silver forks two pieces',
        goal: 'Drop your silver where it attacks White’s rook and gold at once, from a square neither can take. Whichever one White saves, take the other.',
        moves: {
          '1 S*4b': { ask: 'Where can a silver attack both the rook on 5c and the gold on 3c from a square neither of them can take?', say: 'The silver on 4b attacks 5c and 3c with its two back diagonals. Neither the gold nor the rook can take it there.' },
          '2 5c5d': { label: 'The rook moves away', say: 'White saves the rook. The gold is still in your silver’s reach.' },
          '3 4b3c+': { ask: 'The rook escaped. What can the silver take?', say: 'The silver steps diagonally back, takes the gold and promotes.' },
        },
        finish: 'The example stops here. The silver’s back diagonals hit two pieces, and one of them fell.',
      },
      'main#r2-3c3d-2u4rwy': {
        name: 'The gold moves away',
        moves: {
          '2 3c3d': { label: 'The gold moves away', say: 'White saves the gold instead, which leaves the rook on the silver’s other diagonal.' },
          '3 4b5c+': { ask: 'The gold escaped. What can the silver take?', say: 'The silver takes the rook and promotes.' },
        },
        finish: 'The example stops here. White saved the gold, so the silver won the rook.',
      },
      'ex-1': {
        name: 'A silver against a knight',
        goal: 'Drop a silver that attacks White’s knight on 2d and covers both squares it can jump to, then take the knight wherever it lands.',
        context: 'A new position: White’s knight on 2d can jump onto either of your pawns.',
        moves: {
          '1 S*2e': { ask: 'White’s knight could jump to 1f or 3f. Where can one silver attack it and cover both?', say: 'The silver on 2e attacks the knight, and its back diagonals cover both 1f and 3f.' },
          '2 2d3f': { label: 'The knight takes on 3f', say: 'The knight jumps to 3f and takes your pawn.' },
          '3 2e3f': { ask: 'Which piece takes the knight back?', say: 'The silver takes back on 3f with its back diagonal. A pawn could never make that capture.' },
        },
        finish: 'The example stops here. One silver covered both of the knight’s jumps.',
      },
      'ex-1#r2-2d1f-fvfsip': {
        name: 'The knight jumps to the edge',
        moves: {
          '2 2d1f': { label: 'The knight takes on 1f', say: 'The knight jumps the other way and takes your pawn on 1f.' },
          '3 2e1f': { ask: 'Which piece takes the knight back?', say: 'The silver takes back on 1f with its other back diagonal.' },
        },
        finish: 'The example stops here. Whichever way the knight jumped, the silver took it.',
      },
      'ex-2': {
        name: 'A gold guards from the side',
        goal: 'Step a gold beside your silver to guard it. If White takes the silver, take back; if White backs off, advance the silver under the gold’s guard.',
        context: 'A new position: White’s bishop on 2f attacks your silver on 4h.',
        moves: {
          '1 6i5h': { ask: 'Which piece can step beside your silver and guard it?', say: 'The gold steps to 5h, right beside the silver. A gold guards sideways; a silver can’t.' },
          '2 2f1e': { label: 'The bishop pulls back', say: 'The silver is guarded now, so White keeps the bishop and pulls it back to 1e. It still aims at 4h.' },
          '3 4h5g': { ask: 'Where can the silver advance with the gold guarding it?', say: 'The silver steps to 5g, right in front of the gold, which guards it.' },
        },
        finish: 'The example stops here. Silver and gold moved forward together.',
      },
      'ex-2#r2-2f4h+-1k02aat': {
        name: 'What if the bishop takes anyway?',
        moves: {
          '2 2f4h+': { label: 'What if the bishop takes anyway?', say: 'A mistake: White’s bishop takes the silver and promotes anyway. Your gold guards the square, so this costs White the bishop.' },
          '3 5h4h': { ask: 'Which piece takes the horse?', say: 'The gold takes it. You traded a silver for a bishop.' },
        },
        finish: 'The example stops here. The gold’s sideways guard made the capture cost White its bishop.',
      },
    },
    accepted: {
      'a01 3 4b3c': 'Taking the gold without promoting works too, and the silver keeps its back diagonals.',
    },
    punish: {
      'main 1 S*4d': ['White’s gold takes your silver. On 4d it stood diagonally in front of the gold.'],
      'ex-1 1 P*2e': ['White’s knight takes your pawn on 3f. A pawn on 2e attacks the knight but guards neither pawn.'],
      'ex-2 1 7i7h': ['White’s bishop takes your silver and promotes. Nothing guarded 4h.'],
    },
  },

  P2: {
    title: 'Pawn and lance (Fu and Kyō)',
    goal: 'A pawn moves one square straight ahead; a lance moves any distance straight ahead. See what each one can do on its own file.',
    about: {
      why: 'A pawn that promotes becomes a tokin, which moves like a gold. A lance can attack a whole file from far away.',
      watch: 'A lance can only move forward. Drop it where nothing can take it.',
    },
    alsoWorks: {
      'ex-1 1 L*1g': 'That reaches the knight too, out of the gold’s reach. This example drops on 1f.',
      'ex-1 1 L*1h': 'That reaches the knight too, out of the gold’s reach. This example drops on 1f.',
      'ex-1 1 L*1i': 'That reaches the knight too, out of the gold’s reach. This example drops on 1f.',
      'main 1 P*8d': 'Your bishop guards 8d too, and it’s one step from promotion. This example drops on 4d.',
      'main#r2-3c4d-1njoxyn 3 6b4d': 'Taking without promoting wins the silver too. Promoting also gives the bishop one-square straight moves.',
    },
    lines: {
      main: {
        name: 'Promote the pawn',
        goal: 'Drop a pawn one step short of promotion, on a square your bishop guards, then push it in and promote, unless White takes it first.',
        moves: {
          '1 P*4d': { ask: 'Which drop square does your bishop protect, one step from promotion?', say: 'The pawn on 4d can step to 4c next and promote. Your bishop on 6b guards 4d.' },
          '2 9a8a': { label: 'White moves the king', say: 'White moves the king and leaves the promotion square open.' },
          '3 4d4c+': { ask: 'Push the pawn into the promotion zone. Which choice lets it attack the silver beside it?', say: 'The pawn promotes to a tokin on 4c. It now attacks the silver on 3c beside it.' },
        },
        finish: 'The example stops here. The pawn became a tokin, which can attack sideways.',
      },
      'main#r2-3c4d-1njoxyn': {
        name: 'The silver takes the pawn',
        moves: {
          '2 3c4d': { label: 'The silver takes the pawn', say: 'White’s silver takes the pawn and lands on your bishop’s diagonal.' },
          '3 6b4d+': { ask: 'The silver took the pawn. Which piece takes the silver?', say: 'Your bishop takes the silver and promotes.' },
        },
        finish: 'The example stops here. The pawn cost White a silver.',
      },
      'ex-1': {
        name: 'Attack down the file with a lance',
        goal: 'Attack White’s knight on 1a with a lance from down the open file, where neither the gold nor the knight’s jumps can reach it.',
        context: 'A new position: White’s knight sits on 1a, at the end of an open file.',
        moves: {
          '1 L*1f': { ask: 'Where can a lance attack the knight on 1a from out of the gold’s reach, and stay safe if the knight jumps?', say: 'The lance on 1f attacks all the way up the file to the knight. White’s gold on 2b can’t reach it.' },
          '2 1a2c': { label: 'The knight jumps away', say: 'White’s best answer: the knight jumps off the file to 2c before the lance can take it.' },
        },
        finish: 'The example stops here. The lance attacked from far down the file, so the knight had to run.',
      },
      'ex-1#r2-5a6a-1i8xin4': {
        name: 'What if White leaves the knight?',
        moves: {
          '2 5a6a': { label: 'What if White leaves the knight?', say: 'A mistake: White moves the king and leaves the knight on the open file.' },
          '3 1f1a+': { ask: 'The file is open. What can the lance take?', say: 'The lance runs up the file, takes the knight and must promote: on the last rank it would have no move left.' },
        },
        finish: 'The example stops here. Left on the open file, the knight fell to the lance.',
      },
      'ex-1#r2-5a6a-1iswq12': {
        name: 'What if White leaves the knight after the 1d drop?',
        moves: {
          '1 L*1d': { ask: 'Which drop square nearest the knight lets your lance attack it from out of the gold’s reach?', say: 'The lance on 1d attacks up the file to the knight. White’s gold on 2b reaches only as far as 1c.' },
          '2 5a6a': { label: 'What if White leaves the knight?', say: 'A mistake: White moves the king and leaves the knight on the open file.' },
          '3 1d1a+': { ask: 'The file is open. What can the lance take?', say: 'The lance takes the knight and must promote.' },
        },
        finish: 'The example stops here. Left on the open file, the knight fell to the lance.',
      },
    },
    accepted: {
      'a01 1 L*1d': 'Dropping the lance on 1d works too. The gold reaches only as far as 1c, and the knight’s jumps can’t reach 1d.',
    },
    punish: {
      'main 1 P*3d': ['White’s silver takes your pawn on 3d. Your bishop doesn’t guard that square.'],
      'ex-1 1 L*1c': ['White’s gold takes your lance on 1c. Dropped that close, it was in the gold’s reach.'],
    },
  },

  P3: {
    title: 'Knight and king (Kei and Gyoku)',
    goal: 'A knight jumps two squares forward and one to the side, over anything in between. A king moves one square any way. See how each one attacks and defends.',
    about: {
      why: 'A knight’s jump can’t be blocked, and it can attack two pieces at once. A king can defend too, when the square it steps onto is safe.',
      watch: 'A knight can’t move backward. Land it where it’s protected.',
    },
    lines: {
      main: {
        name: 'A knight forks two pieces',
        goal: 'Jump your knight to a protected square where it attacks two pieces at once, then take what it still reaches, even if White can take back.',
        moves: {
          '1 5g4e': { ask: 'Where can your knight land, protected, attacking two pieces?', say: 'The knight jumps over your pawns to 4e. Your pawn on 4f protects it, and it attacks the silver on 3c and the gold on 5c.' },
          '2 5c4c': { label: 'The gold guards the silver', say: 'White’s best defence: the gold steps to 4c, beside the silver, so it can take back on 3c.' },
          '3 4e3c+': { ask: 'The gold now guards the silver, but a silver is worth a little more than a knight. Which capture makes that trade?', say: 'The knight takes the silver and promotes. The gold can take it back, but a silver for a knight is a fair trade.' },
        },
        finish: 'The example stops here. White guarded one target with the other, so if the gold takes back, the fork has traded your knight for a silver.',
      },
      'main#r2-5c5b-2nwyea': {
        name: 'What if the gold retreats?',
        moves: {
          '2 5c5b': { label: 'What if the gold retreats?', say: 'A mistake: White saves the gold but leaves the silver unguarded.' },
          '3 4e3c+': { ask: 'Which piece can the knight take now? Promote as it lands.', say: 'The knight takes the silver and promotes. Nothing can take it back.' },
        },
        finish: 'The example stops here. White left the silver unguarded, so the fork won it.',
      },
      'main#r2-3c2b-2nwyea': {
        name: 'What if the silver retreats?',
        moves: {
          '2 3c2b': { label: 'What if the silver retreats?', say: 'A mistake: White pulls the silver back, but the gold is still in reach.' },
          '3 4e5c+': { ask: 'Which piece can the knight take now? Promote as it lands.', say: 'The knight takes the gold and promotes.' },
        },
        finish: 'The example stops here. White saved the silver, so the knight won the gold.',
      },
      'ex-1': {
        name: 'The king defends',
        goal: 'Guard your silver with your king without stepping into attack, then take whatever White leaves unguarded.',
        context: 'A new position: White’s silver on 7f attacks your silver on 7g, and White’s gold protects it.',
        moves: {
          '1 7i7h': { ask: 'Which king move guards your silver’s square without stepping into attack?', say: 'The king steps to 7h, right behind the silver. White’s gold can’t reach 7h.' },
          '2 7f7g+': { label: 'The silver takes', say: 'White’s silver takes yours and promotes, giving check.' },
          '3 7h7g': { ask: 'Does anything protect the promoted silver on 7g? If not, take it.', say: 'No, so your king takes it.' },
        },
        finish: 'The example stops here. The king took back safely, because nothing attacked 7g.',
      },
      'ex-1#r2-8e9e-2lvuz6': {
        name: 'What if the gold steps away?',
        moves: {
          '2 8e9e': { label: 'What if the gold steps away?', say: 'White moves the gold to 9e, a mistake: it no longer protects the silver on 7f.' },
          '3 7g7f': { ask: 'White’s silver lost its guard. What can your silver do?', say: 'Your silver takes White’s silver on 7f. The gold is too far away to take back.' },
        },
        finish: 'The example stops here. A capture that was only a trade a move ago now wins a silver.',
      },
    },
    accepted: {
      'a01 3 4e3c': 'Taking without promoting makes the same trade. The gold can take back either way.',
      'a02 1 7i6h': 'Stepping to 6h guards 7g too, and White’s gold can’t reach it.',
      'a02 3 6h7g': { ask: 'Does anything protect the promoted silver on 7g? If not, take it.', say: 'No, so your king takes it.' },
      'a03 1 7i8h': 'Stepping to 8h guards 7g too, and White’s gold can’t reach it.',
      'a03 3 8h7g': { ask: 'Does anything protect the promoted silver on 7g? If not, take it.', say: 'No, so your king takes it.' },
    },
    punish: {
      'main 1 5g6e': ['White’s pawn on 6d takes your knight. On 6e nothing protected it.'],
    },
  },

  P4: {
    title: 'Rook and bishop (Hisha and Kaku)',
    goal: 'A rook moves any distance straight; a bishop any distance diagonally. Attack two pieces at once from outside their reach.',
    about: {
      why: 'Long-range pieces are strongest where two of their lines cross. From one square they can threaten two targets.',
      watch: 'Drop them out of capture range. A rook or bishop right next to an enemy piece can simply be taken.',
    },
    alsoWorks: {
      'ex-1 3 4d6b': 'Taking the gold without promoting wins it too. Promoting adds one-square straight moves.',
      'ex-1#r2-6b7b-8dsly5 3 4d2b': 'Taking the rook without promoting wins it too. Promoting adds one-square straight moves.',
      'main 3 4e4c': 'Taking the gold without promoting wins it too. Promoting adds one-square diagonal moves.',
      'a01 3 6c4c': 'Taking the gold without promoting wins it too. Promoting adds one-square diagonal moves.',
    },
    lines: {
      main: {
        name: 'A rook forks two pieces',
        moves: {
          '1 R*4e': { ask: 'Which rook drop attacks both White’s gold and silver? Look where a rank through one crosses a file through the other.', say: 'The rook on 4e attacks the silver on 6e along the rank and the gold on 4c up the file.' },
          '2 6e7d': { label: 'The silver leaves the rank', say: 'White moves the silver off your rook’s rank, to 7d. The gold is still up your rook’s file.' },
          '3 4e4c+': { ask: 'What can the rook take now?', say: 'The rook takes the gold and promotes to a dragon.' },
        },
        finish: 'The example stops here. The rook forked two pieces from where two lines crossed.',
      },
      'main#r2-4c3c-1aeg116': {
        name: 'The gold steps aside',
        moves: {
          '2 4c3c': { label: 'The gold steps aside', say: 'White saves the gold instead, which leaves the silver on your rook’s rank.' },
          '3 4e6e': { ask: 'What can the rook take now?', say: 'The rook takes the silver along the rank.' },
        },
        finish: 'The example stops here. White saved the gold, so the rook won the silver.',
      },
      'ex-1': {
        name: 'A bishop forks two pieces',
        context: 'A new position: White’s rook and gold stand on rank b.',
        moves: {
          '1 B*4d': { ask: 'Which bishop drop attacks both the rook and the gold, out of the pawns’ reach?', say: 'The bishop on 4d attacks the rook on 2b through 3c and the gold on 6b through 5c. White’s pawns can’t reach 4d.' },
          '2 2b2a': { label: 'The rook steps away', say: 'White saves the rook. The gold is still on your bishop’s other diagonal.' },
          '3 4d6b+': { ask: 'What can the bishop take now?', say: 'The bishop takes the gold and promotes to a horse.' },
        },
        finish: 'The example stops here. The bishop forked two pieces on two diagonals.',
      },
      'ex-1#r2-6b7b-8dsly5': {
        name: 'What if the gold steps away?',
        moves: {
          '2 6b7b': { label: 'What if the gold steps away?', say: 'A mistake: White saves the gold, which leaves the more valuable rook in line.' },
          '3 4d2b+': { ask: 'What can the bishop take now?', say: 'The bishop takes the rook and promotes. The pawn on 3b can’t take sideways.' },
        },
        finish: 'The example stops here. White saved the gold, so the bishop won the rook.',
      },
    },
    accepted: {
      'a01 1 R*6c': 'Dropping on 6c works too: the gold is on its rank and the silver on its file.',
      'a01 2 6e7d': { label: 'The silver leaves the file', say: 'White moves the silver off your rook’s file, to 7d. The gold is still on your rook’s rank.' },
      'a01 3 6c4c+': { ask: 'The silver moved. What can your rook take safely?', say: 'The rook takes the gold across the rank and promotes.' },
    },
    punish: {
      'main 1 R*4d': ['White’s gold takes your rook on 4d. It was right in the gold’s reach.'],
      'ex-1 1 B*3c': ['White’s pawn takes your bishop on 3c. One square closer, it was in the pawn’s reach.'],
    },
  },
};
