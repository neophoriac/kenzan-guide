// Library copy · Middle game (M1–M22, H1, H2, H4, H6).
// Authored by the designer. Wire it in without rewording. Schema and keys: ./README.md.

export default {
  M1: {
    title: 'Lure a defender away',
    goal: 'Attack the gold that guards White’s bishop on 6c. Whichever piece White saves, you win the other.',
    about: {
      why: 'A piece is only as safe as its defenders. Pull the defender away, and the piece it guarded falls.',
      watch: 'Taking the bishop at once fails: the gold takes your rook. Lure the gold first.',
    },
    lines: {
      main: {
        name: 'The gold takes the pawn',
        moves: {
          '1 P*5d': { ask: 'Which square lets a pawn attack the gold that guards the bishop?', say: 'The pawn on 5d attacks the gold on 5c.' },
          '2 5c5d': { label: 'The gold takes the pawn', say: 'The gold takes the pawn. From 5d it can’t reach 6c, because a gold can’t step diagonally backward.' },
          '3 6h6c+': { ask: 'The bishop has lost its defender. Which piece takes it?', say: 'Your rook takes the bishop with check and promotes to a dragon. Nothing can take it back.' },
        },
        finish: 'The example stops here. Luring the gold away won the bishop.',
      },
      'main#r2-6a7b-1sjemy6': {
        name: 'The king defends',
        moves: {
          '2 6a7b': { label: 'The king steps aside', say: 'White’s king steps off your rook’s file to 7b, where it also guards the bishop. The gold stays where it was.' },
          '3 5d5c+': { ask: 'The bishop has a second defender now. Which piece did White leave under attack? Take it.', say: 'Your pawn takes the gold and promotes. If White’s pawn on 5b takes back, you’ve traded a pawn for a gold.' },
        },
        finish: 'The example stops here. White defended the bishop, so your pawn won the gold instead.',
      },
    },
    accepted: {
      'a01 3 5d5c': 'Taking the gold without promoting wins it too.',
      'a02 3 6h6c': 'Taking the bishop without promoting wins it too.',
    },
    punish: {
      'main 1 6h6c+': ['The gold takes your dragon. The bishop was defended, so the capture cost you your rook. Lure the gold away first.'],
      'main 1 6h6c': ['The gold takes your rook. The bishop was defended, so the capture cost you your rook. Lure the gold away first.'],
    },
  },

  M2: {
    title: 'Fork two pieces with a silver',
    goal: 'If your silver is in hand, drop it where it attacks White’s gold and rook at once, where neither can take it. Then win whichever piece White can’t save.',
    about: {
      why: 'A fork attacks two targets at once. To save both pieces, White needs a single move that answers both threats.',
      watch: 'Make sure the forking piece is safe. A silver on 4f also attacks both, but the gold can take it there.',
    },
    lines: {
      main: {
        name: 'The rook guards the gold',
        moves: {
          '1 S*4d': { ask: 'Where can a silver attack both the gold and the rook without being taken?', say: 'The silver on 4d attacks the rook on 3e and the gold on 5e with its two back diagonals.' },
          '2 3e4e': { label: 'The rook guards the gold', say: 'White’s best defence: the rook steps to 4e, out of the silver’s reach. It guards the gold and attacks your silver.' },
          '3 4d5e': { ask: 'Your silver is attacked, and the rook now guards the gold. What can you still win?', say: 'The silver takes the gold. The rook can take your silver back, but you still trade a silver for a gold.' },
        },
        finish: 'The example stops here. The rook got away, but the fork still won the gold. If the rook takes back, you have traded a silver for a gold.',
      },
      'main#r2-3e3b-1675r4': {
        name: 'What if the rook retreats?',
        moves: {
          '2 3e3b': { label: 'What if the rook retreats?', say: 'A mistake: White pulls the rook back to 3b. Nothing guards the gold, and it’s still in your silver’s reach.' },
          '3 4d5e': { ask: 'The rook escaped. What’s left to take?', say: 'The silver takes the gold, and the gold goes into your hand.' },
        },
        finish: 'The example stops here. The fork won the gold for free.',
      },
      'main#r2-5e4e-1675r4': {
        name: 'What if the gold guards the rook?',
        goal: 'Fork White’s gold and rook with a silver drop. If the gold then guards the rook, weigh the trade before you retreat.',
        moves: {
          '2 5e4e': { label: 'What if the gold guards the rook?', say: 'A mistake: White’s gold steps to 4e. It guards the rook from beside it and attacks your silver, but the rook is still in reach.' },
          '3 4d3e': { ask: 'Your silver is attacked, and the gold now guards the rook. Which trade favors you?', say: 'The silver takes the rook. The gold can take your silver back, but a rook for a silver is a good trade.' },
        },
        finish: 'The example stops here. The gold guarded the rook, but the fork still won it. If the gold takes back, you have traded a silver for a rook.',
      },
      'main#r2-5e5f-1675r4': {
        name: 'What if the gold runs forward?',
        moves: {
          '2 5e5f': { label: 'What if the gold runs forward?', say: 'A mistake: White moves the gold to 5f. It’s safe there, but the rook is left unguarded.' },
          '3 4d3e': { ask: 'The gold escaped. What’s left to take?', say: 'The silver takes the rook, the bigger prize.' },
        },
        finish: 'The example stops here. White saved the gold, so the fork won the rook.',
      },
    },
    punish: {
      'main 1 S*4f': ['White’s gold takes your silver on 4f. A fork only works when the forking piece is safe.'],
      'main#r2-5e4e-1675r4 3 4d3c': ['White’s rook takes your silver. The square 3c is on the rook’s file.'],
    },
  },

  M3: {
    title: 'Discovered check',
    goal: 'Move the silver off your bishop’s diagonal so the bishop gives check, and use the same move to attack the rook.',
    about: {
      why: 'In a discovered check, the piece that moves isn’t the one giving check. White must deal with the check first, so the moved piece’s own threat often lands.',
      watch: 'Choose a square where the silver also blocks the rook. From 3c, White could block the check with the rook on 4d.',
    },
    lines: {
      main: {
        name: 'Uncover the check from 4c',
        moves: {
          '1 4d4c': { ask: 'Which square uncovers the bishop’s check and attacks the rook?', say: 'The silver steps to 4c. Your bishop now checks the king, the silver attacks the rook on 4b, and it also stops the rook from coming down to 4d to block.' },
          '2 7a8a': { say: 'White’s king steps off the diagonal. The rook is left behind.' },
          '3 4c4b+': { ask: 'White answered the check. What can the silver take now?', say: 'The silver takes the rook and promotes.' },
        },
        finish: 'The example stops here. The discovered check won the rook.',
      },
    },
    accepted: {
      'a01 1 4d4c+': 'Promoting on 4c works too. The bishop still checks, and the promoted silver still attacks the rook.',
      'a01 3 4c4b': { ask: 'White answered the check. What can your promoted silver take?', say: 'It takes the rook.' },
      'a02 1 4d3c': 'Stepping to 3c also uncovers the check and attacks the rook. It gives White an extra defense, though: the rook could block on 4d.',
      'a02 3 3c4b+': { ask: 'White moved the king instead of blocking. What can the silver take?', say: 'The silver takes the rook and promotes.' },
      'a03 3 3c4b': 'Taking the rook without promoting works too.',
      'a04 1 4d3c+': 'Promoting on 3c also uncovers the check and attacks the rook, but the rook could block on 4d.',
      'a04 3 3c4b': { ask: 'White moved the king instead of blocking. What can your promoted silver take?', say: 'It takes the rook.' },
      'a05 3 4c4b': 'Taking the rook without promoting works too.',
    },
  },

  M4: {
    title: 'Turn a spare pawn into a tokin',
    goal: 'Drop a pawn one step short of the promotion zone. Next move it can step in and promote on a square your bishop protects.',
    about: {
      why: 'A promoted pawn, a tokin, moves like a gold. If it’s captured, your opponent gets back only a pawn.',
      watch: 'A pawn dropped straight into the far three ranks arrives unpromoted. Drop it one rank short, then push it in.',
    },
    lines: {
      main: {
        name: 'Drop, push and promote',
        moves: {
          '1 P*6d': { ask: 'Which drop lets a pawn step into the promotion zone next move, onto a square your bishop guards?', say: 'The pawn on 6d can step to 6c and promote next. Your bishop on 3f guards 6c.' },
          '2 2a1b': { say: 'White spends its move stepping the king toward the corner.' },
          '3 6d6c+': { ask: 'Push the pawn into the promotion zone. Which choice lets it attack the gold?', say: 'The pawn promotes to a tokin on 6c. It attacks the gold on 5b, and your bishop protects it.' },
        },
        finish: 'The example stops here. A spare pawn became a protected tokin next to White’s gold.',
      },
    },
  },

  M5: {
    title: 'Skewer with a lance',
    goal: 'Use your lance to check the king, so the rook behind it is left exposed.',
    about: {
      why: 'A skewer attacks a valuable piece with another standing behind it on the same line. When the front piece moves, the one behind falls.',
      watch: 'Drop the lance at a distance. Right next to the king, on 6f, the king just takes it.',
    },
    lines: {
      main: {
        name: 'Check from 6g',
        moves: {
          '1 L*6g': { ask: 'Where can a lance check the king along file 6 without being taken?', say: 'The lance checks from 6g. The king can’t reach it there, and the rook stands behind the king on the same file.' },
          '2 6e5d': { label: 'The king steps to 5d', say: 'The king steps off file 6 to 5d. It can take back on 6c from there, but the rook is left behind on the file.' },
          '3 6g6c+': { ask: 'The king moved. What can the lance reach now?', say: 'The lance runs up the file, takes the rook and promotes. The king can take it back, but a lance for a rook is a good trade.' },
        },
        finish: 'The example stops here. The skewer won the rook. If the king takes back, you have traded a lance for a rook.',
      },
      'main#r2-6e5f-1vuni4o': {
        name: 'What if the king steps to 5f?',
        moves: {
          '2 6e5f': { label: 'What if the king steps to 5f?', say: 'A mistake: the king steps off file 6, away from its rook. From 5f it can’t reach 6c to take back.' },
          '3 6g6c+': { ask: 'The king moved. What can the lance reach now?', say: 'The lance runs up the file, takes the rook and promotes. The king is too far away to take back.' },
        },
        finish: 'The example stops here. The king stepped too far from its rook, so the skewer won it outright.',
      },
    },
    alsoWorks: {
      'main#r2-6e5f-1vuni4o 3 6g6c': 'Taking the rook without promoting works too. The king can’t take back either way.',
    },
    accepted: {
      'a01 1 L*6h': 'Dropping on 6h checks from a safe distance too.',
      'a01 3 6h6c+': { ask: 'The king moved. What can the lance reach now?', say: 'The lance runs up the file, takes the rook and promotes.' },
      'a02 3 6h6c': 'Taking the rook without promoting works too.',
      'a03 1 L*6i': 'Dropping on 6i works too. A lance reaches as far as its file is open.',
      'a03 3 6i6c+': { ask: 'The king moved. What can the lance reach now?', say: 'The lance runs all the way up the file, takes the rook and promotes.' },
      'a04 3 6i6c': 'Taking the rook without promoting works too.',
      'a05 3 6g6c': 'Taking the rook without promoting works too.',
    },
    punish: {
      'main 1 L*6f': ['The king takes your lance. Right next to the king, nothing protected it.'],
    },
  },

  M6: {
    title: 'Block a check with a guarded pawn',
    goal: 'A dragon checks your king along the back rank. Block it with a pawn on a square you can defend.',
    about: {
      why: 'Any block stops the check for now. If the block is unguarded, the dragon can take it and check again; a guarded block lets you take back.',
      watch: 'Only 6i works. Your gold guards it, and the pawn guards the gold in turn. Your pawns on files 7 to 9 rule out a pawn on 7i, and a pawn on 5i or 4i blocks once but can’t be defended.',
    },
    lines: {
      main: {
        name: 'Block on 6i',
        moves: {
          '1 P*6i': { ask: 'Which block on the back rank can your gold defend?', say: 'The pawn blocks on 6i. If the dragon takes it, your gold takes back.' },
          '2 3i2i': { label: 'White pulls the dragon back', say: 'White keeps the dragon and pulls it back along the row. Taking the pawn would put it on 6i, where your gold on 6h could take it.' },
        },
        finish: 'The example stops here. The pawn and gold now guard each other, and the check is over.',
      },
      'main#r2-3i6i-1glskme': {
        name: 'What if the dragon takes the pawn?',
        moves: {
          '2 3i6i': { label: 'What if the dragon takes the pawn?', say: 'A mistake: the dragon takes the pawn anyway and checks again, directly behind your gold.' },
          '3 6h6i': { ask: 'The dragon stands on a square your gold guards. Which piece takes it?', say: 'The gold steps back and takes the dragon. A captured piece loses its promotion, so you now hold a rook.' },
        },
        finish: 'The example stops here. The defended block won the dragon.',
      },
    },
    punish: {
      'main 1 P*4i': ['The dragon takes the pawn and checks again. Nothing of yours can reach 4i, and blocking with the gold on 6i would only lose it with checkmate.'],
      'main 1 P*5i': ['The dragon takes the pawn and checks again. Nothing of yours can reach 5i, and blocking with the gold on 6i would only lose it with checkmate.'],
      'main 1 6h6i': ['The dragon takes the gold, and that’s checkmate. Nothing guarded 6i, and your pawns on files 7 to 9 rule out a pawn block on 7i.'],
    },
  },

  M7: {
    title: 'Knight fork',
    goal: 'Jump your knight to a square where it attacks the king and the rook at once.',
    about: {
      why: 'A knight fork is hard to see coming: the knight jumps over pieces and attacks in an unusual shape.',
      watch: 'Don’t promote on the first jump. A promoted knight moves like a gold and loses its fork.',
    },
    lines: {
      main: {
        name: 'Fork from 5c',
        moves: {
          '1 6e5c': { ask: 'From which square could the knight attack both 4a and 6a?', say: 'The knight jumps to 5c and stays unpromoted. It checks the king on 4a and attacks the rook on 6a.' },
          '2 4a5a': { label: 'The king steps beside its rook', say: 'The king steps out of check to 5a, beside its rook, so it can take back on 6a. The rook is still in reach.' },
          '3 5c6a+': { ask: 'What can the knight take now?', say: 'The knight takes the rook and has to promote: on the last rank it would have no move left. The king can take back, but a knight for a rook is a good trade.' },
        },
        finish: 'The example stops here. Keeping the knight unpromoted made the fork possible, and it won the rook. If the king takes back, you have traded a knight for a rook.',
      },
      'main#r2-4a3a-1mbilvk': {
        name: 'What if the king steps to 3a?',
        moves: {
          '2 4a3a': { label: 'What if the king steps to 3a?', say: 'A mistake: the king escapes the check on the side away from its rook. From 3a it can’t take back on 6a.' },
          '3 5c6a+': { ask: 'The king moved away. What can the knight take now?', say: 'The knight takes the rook and has to promote: on the last rank it would have no move left. Nothing can take it back.' },
        },
        finish: 'The example stops here. The king stepped away from its rook, so the fork won it outright.',
      },
    },
    punish: {
      'main 1 6e5c+': ['Promoted, the knight moves like a gold: no check, no fork. White’s rook steps to 5a and attacks it. Leave the knight unpromoted so it can jump again.'],
    },
  },

  M8: {
    title: 'Capture past a pinned defender',
    goal: 'Take White’s bishop. The silver that seems to guard it is pinned and can’t take back.',
    about: {
      why: 'A pinned piece can’t leave the line between the attacker and its king, so it can’t defend anything off that line.',
      watch: 'Once the king steps aside, the pin is gone. Take the freed silver before it gets away.',
    },
    lines: {
      main: {
        name: 'Take the bishop, then the silver',
        moves: {
          '1 3e4d': { ask: 'The bishop on 4d looks protected by the silver on 5c. Can that silver really take back? If not, take the bishop.', say: 'Your silver takes the bishop. White’s silver can’t take back: leaving 5c would expose its king to your rook.' },
          '2 5a6a': { say: 'The king steps off file 5. The silver is free again, but you move first.' },
          '3 4d5c+': { ask: 'The pin is gone. Which piece can you take before it escapes?', say: 'Your silver takes the silver on 5c and promotes. Your rook guards the square.' },
        },
        finish: 'The example stops here. The pinned silver couldn’t defend, and then it couldn’t escape.',
      },
    },
    accepted: {
      'a01 3 4d5c': 'Taking without promoting wins the silver too. Your rook still guards 5c.',
      'a02 3 5h5c+': 'Your rook can take the silver too, and promote. The silver on 4d protects it.',
      'a03 3 5h5c': 'Taking with the rook unpromoted also wins the silver. The silver on 4d protects it.',
    },
  },

  M9: {
    title: 'Joining pawn (Tsugifu)',
    goal: 'Push your rook pawn and use pawns from your hand to pull White’s pawn down the file. Then drop one behind it where it can promote.',
    about: {
      why: 'A pawn can’t move backward. Each time White’s pawn takes, it ends up farther from home and can no longer guard the squares behind it.',
      watch: 'Count the defenders of 2c before you push. If the gold steps to 3b, it can take on 2c, so keep your rook behind the pawn.',
    },
    lines: {
      main: {
        name: 'White keeps taking',
        moves: {
          '1 2e2d': { ask: 'Which move offers your pawn to White’s pawn on 2c?', say: 'The pawn steps to 2d and attacks the pawn on 2c.' },
          '2 2c2d': { say: 'White takes. Its pawn has come one square toward you.' },
          '3 P*2e': { ask: 'Where can you drop a pawn right in front of White’s pawn again?', say: 'You drop a pawn on 2e. If White takes again, its pawn comes one more square forward.' },
          '4 2d2e': { label: 'White takes again', say: 'White takes again. Its pawn now stands on 2e and can’t move back to guard 2d.' },
          '5 P*2d': { ask: 'Where can your last pawn drop behind White’s pawn and threaten to promote?', say: 'The pawn on 2d threatens to step to 2c and promote. White’s pawn can’t turn around, and the gold on 3a doesn’t cover 2c.' },
        },
        finish: 'The example stops here. Your pawn is one step from promoting, and White still has a move to answer.',
      },
      'main#r4-3a3b-c4sdni': {
        name: 'The gold guards 2c',
        goal: 'Pull White’s pawn down file 2. When White’s gold guards 2c instead, win back a pawn on 2d with your rook behind it.',
        moves: {
          '4 3a3b': { label: 'The gold steps to 3b', say: 'White leaves its pawn on 2d and moves the gold to 3b, where it guards 2c.' },
          '5 2e2d': { ask: 'White’s pawn on 2d stands in front of yours, with your rook behind it. Which capture wins it back?', say: 'Your pawn takes on 2d, with the rook behind it. If you push on to 2c later, the gold can take, and your rook can take back.' },
        },
        finish: 'The example stops here. You won back a pawn and kept your rook behind it. Watch the gold before pushing into its reach.',
      },
    },
  },

  M10: {
    title: 'Focal pawn (Shōten no fu)',
    goal: 'Drop a pawn where three White pieces can take it. Whichever one takes, something else comes loose.',
    about: {
      why: 'A focal pawn lands on a square several defenders share. Whichever piece takes it either leaves something else open or blocks another defender’s line.',
      watch: 'Read which line changed after the capture. The right follow-up is different every time. The knight capture costs White the least.',
    },
    lines: {
      main: {
        name: 'The knight takes',
        moves: {
          '1 P*3c': { ask: 'Which square can White’s rook, bishop and knight all take on?', say: 'The pawn on 3c attacks the rook. The rook, the bishop and the knight can each take it.' },
          '2 2a3c': { label: 'The knight takes', say: 'The knight takes the pawn, White’s least costly capture. Now it stands between White’s rook and the silver on 3d.' },
          '3 2d3d': { ask: 'The knight now blocks White’s rook. What can your rook take without being taken back?', say: 'Your rook takes the silver on 3d. The knight on 3c stops the rook from taking back.' },
        },
        finish: 'The example stops here. The knight blocked its own rook, and the silver fell.',
      },
      'main#r2-3b3c-1g22tqd': {
        name: 'What if the rook takes?',
        moves: {
          '2 3b3c': { label: 'What if the rook takes?', say: 'A mistake: the rook takes and leaves rank b, so it no longer guards the bishop on 2b.' },
          '3 2d2b+': { ask: 'The rook left the bishop. What can your rook take? Promote as you take it.', say: 'Your rook takes the bishop and promotes. White’s rook on 3c can’t take back diagonally, and the dragon’s diagonal step attacks it.' },
        },
        finish: 'The example stops here. The rook’s capture left the bishop undefended.',
      },
      'main#r2-2b3c-1g22tqd': {
        name: 'What if the bishop takes?',
        moves: {
          '2 2b3c': { label: 'What if the bishop takes?', say: 'A mistake: the bishop takes the pawn and clears file 2 in front of your rook.' },
          '3 2d2a+': { ask: 'The bishop left file 2. How far can your rook go? Promote as you take.', say: 'Your rook runs to 2a, takes the knight, promotes and gives check. White’s rook on 3b can’t reach 2a, and the dragon’s diagonal step attacks it.' },
        },
        finish: 'The example stops here. The bishop’s capture opened the file all the way to the back rank.',
      },
    },
    punish: {
      'main 1 2d2b': ['White’s rook takes back on 2b. The bishop was guarded, so you traded your rook for it. Drop the pawn first.'],
      'main 1 2d2b+': ['White’s rook takes your dragon on 2b. The bishop was guarded, so you traded your rook for it. Drop the pawn first.'],
      'main 1 2d3d': ['White’s rook takes back on 3d. The silver was guarded too. Drop the pawn first.'],
    },
  },

  M11: {
    title: 'Edge attack: back the lance first',
    goal: 'Open the edge file for your lance, with your knight ready to take back on 9e.',
    about: {
      why: 'An edge attack uses the lance’s long reach. Line up support first, so the trades end in your favor.',
      watch: 'Count the pieces that can take back on each square before you advance.',
    },
    lines: {
      main: {
        name: 'The lances trade',
        moves: {
          '1 9f9e': { ask: 'Which pawn opens the edge file for your lance?', say: 'The edge pawn pushes to 9e. If White takes, your lance’s file opens.' },
          '2 9d9e': { say: 'White takes on 9e.' },
          '3 9i9e': { ask: 'Which piece takes back up the open file?', say: 'The lance takes on 9e. Your knight on 8g also covers 9e, so the lance isn’t lost for nothing.' },
          '4 9a9e': { label: 'White’s lance trades', say: 'White’s lance comes down the file and takes yours.' },
          '5 8g9e': { ask: 'Which piece takes back on 9e?', say: 'The knight takes White’s lance. The lances traded, and your knight now stands on the edge.' },
        },
        finish: 'The example stops here. Your knight finished the trade on the edge.',
      },
      'main#r4-P*9c-v336s9': {
        name: 'White blocks with a pawn',
        goal: 'Open the edge file for your lance. When White blocks with a pawn, bring your rook behind the lance before you take.',
        moves: {
          '4 P*9c': { label: 'White drops a pawn on 9c', say: 'White drops a pawn on 9c, in front of its lance. If your lance takes it, White’s lance takes back, out of your knight’s reach.' },
          '5 8h9h': { ask: 'Add support behind the lance before you take. Which piece could run up the file and take back after a trade?', say: 'The rook moves to 9h, behind your lance. If the lances trade on 9c, the rook can run up the file and take back.' },
        },
        finish: 'The example stops here. Your rook backs the lance before you push further.',
      },
    },
    punish: {
      'main#r4-P*9c-v336s9 5 9e9c': ['White’s lance takes yours on 9c. Your knight can’t reach that far, so you gave a lance for a pawn.'],
      'main#r4-P*9c-v336s9 5 9e9c+': ['White’s lance takes your promoted lance on 9c. Your knight can’t reach that far, so you gave a lance for a pawn.'],
    },
  },

  M12: {
    title: 'Held-back pawn (Hikae no fu)',
    goal: 'White’s pawn is about to promote on 8g. Drop a pawn one square back, on 8h, so you can take the tokin.',
    about: {
      why: 'A pawn dropped directly in front of an enemy pawn just gets taken. Held one square back, it waits to take whatever arrives.',
      watch: 'If White’s silver comes up to support the promotion, your pawn alone isn’t enough. Bring a gold to back it.',
    },
    lines: {
      main: {
        name: 'White promotes at once',
        moves: {
          '1 P*8h': { ask: 'White’s pawn on 8f wants to promote on 8g. Where can a pawn wait to take it?', say: 'The pawn on 8h leaves 8g empty and guards it.' },
          '2 8f8g+': { label: 'White promotes', say: 'White promotes on 8g. Its silver is too far back to help.' },
          '3 8h8g': { ask: 'Which piece takes the tokin?', say: 'Your pawn takes the tokin.' },
        },
        finish: 'The example stops here. The held-back pawn took the tokin as soon as it appeared.',
      },
      'main#r2-7e7f-1hzka3b': {
        name: 'White’s silver comes up',
        goal: 'White’s pawn is about to promote on 8g. Drop a pawn one square back, on 8h. When White’s silver comes up instead, guard 8g once more before the trade.',
        moves: {
          '2 7e7f': { label: 'White’s silver comes up', say: 'White brings the silver to 7f. Now if the pawn promotes and you take, the silver takes back.' },
          '3 6h7h': { ask: 'Which piece can safely cover 8g before the trade?', say: 'The gold steps to 7h and guards 8g. If the silver ever takes there, the gold takes it.' },
        },
        finish: 'The example stops here. Your gold now backs the pawn, so a trade on 8g works in your favor.',
      },
    },
  },

  M13: {
    title: 'Distant bishop drop (Tōmi no kaku)',
    goal: 'You play Black, as Yasumitsu Sato. Drop your bishop far from the fight to aim at a loose silver, then bring another attacker forward under your rook’s guard.',
    record: { black: 'Yasumitsu Sato', white: 'Tetsuro Itodani', event: 'First round of the 43rd JT Cup, June 25, 2022' },
    about: {
      why: 'A bishop dropped far away still reaches the front along an open diagonal, and it’s hard for the opponent to chase.',
      watch: 'White can defend the silver with its rook. Then step your silver up to 7d to attack 6c again, and the silvers trade.',
    },
    alsoWorks: {
      't-pawn-advance 3 3f6c': 'Taking without promoting wins the silver too. This example promotes, which adds one-square straight moves.',
      'ex-1 5 7f7c': 'Not promoting works too: White captures it on the next move either way. The line promoted.',
    },
    lines: {
      main: {
        name: 'Sato’s game',
        moves: {
          '1 B*3f': { ask: 'Which bishop drop reaches White’s silver on 6c from as far away as possible?', say: 'The bishop on 3f aims at the silver on 6c along the diagonal through 4e and 5d.' },
          '2 8b6b': { say: 'Itodani brings the rook to 6b, behind the silver. Now taking the silver would cost your bishop.' },
          '3 7e7d': { ask: 'Add another attacker on 6c. Which piece steps forward where your rook protects it?', say: 'Your silver steps to 7d and attacks 6c too. If White’s silver takes it, your rook takes back.' },
          '4 6c7d': { say: 'White’s silver takes yours on 7d.' },
          '5 7f7d': { ask: 'Which piece takes back?', say: 'Your rook takes back. Each side has won a silver.' },
          '6 S*6c': { say: 'Itodani drops the silver back on 6c. It attacks your rook, and the rook on 6b guards it.' },
          '7 7d7f': { ask: 'Your rook is attacked. Where can it go, stay on file 7 and guard your center pawn?', say: 'The rook steps back to 7f, still on file 7. Along rank f it now guards your pawn on 5f.' },
          '8 5e5f': { say: 'Itodani’s pawn takes yours on 5f. Next move it can promote.' },
          '9 P*7d': { ask: 'Your rook stands on file 7. Which pawn drop just outside the promotion zone has your rook protecting it as it pushes toward promotion?', say: 'Your pawn on 7d can push to 7c and promote. If White’s silver takes it on 7d first, your rook takes back.' },
        },
        finish: 'The game excerpt stops here. Your bishop still eyes 6c, and your pawn is ready to push. Watch White’s pawn on 5f, which can promote next move.',
      },
      't-pawn-advance': {
        name: 'White pushes the center pawn instead',
        goal: 'In this teaching example White pushes its center pawn instead. Drop your bishop far from the fight to aim at the loose silver.',
        shares: { line: 'main', through: 1 },
        moves: {
          '2 5e5f': { say: 'In this example White pushes the center pawn instead. It takes your pawn and threatens to promote, but the rook stays away from the silver.' },
          '3 3f6c+': { ask: 'The silver on 6c is still unguarded. Take it.', say: 'The bishop takes the silver and promotes. White’s rook on 8b can’t reach 6c.' },
        },
        finish: 'The example stops here. The distant bishop won the silver, but White’s pawn on 5f can promote on its next move.',
      },
      'ex-1': {
        name: 'A silver drop instead of the pawn',
        goal: 'Try the published alternative: drop a silver that attacks White’s rook, draw the rook out with a pawn, trade rooks and win the silver that loses its guard.',
        context: 'Starts at move 45, where Sato dropped a pawn on 7d in the game. This published analysis tries a silver drop instead.',
        moves: {
          '1 S*7a': { ask: 'Which protected silver drop attacks White’s rook on 6b with a backward step?', say: 'The silver on 7a attacks the rook on 6b with its back diagonal.' },
          '2 6b7b': { say: 'White’s rook slides to 7b, onto your rook’s file.' },
          '3 P*7c': { ask: 'Which pawn drop attacks the rook, with your own rook behind it?', say: 'The pawn on 7c attacks the rook. Your rook on 7f backs it up.' },
          '4 7b7c': { say: 'White’s rook takes the pawn.' },
          '5 7f7c+': { ask: 'Trade rooks. Which piece takes on 7c?', say: 'Your rook takes White’s rook and promotes.' },
          '6 8a7c': { say: 'White’s knight takes your dragon. White’s rook has left 6b, so the silver on 6c is unguarded.' },
          '7 3f6c+': { ask: 'The silver lost its guard. Which piece takes it and grows stronger as it does?', say: 'The bishop takes the silver and promotes.' },
          '8 3a2b': { say: 'White’s king steps toward its gold.' },
          '9 7a8b': { ask: 'Your unpromoted silver can step diagonally backward. Where does it safely attack the knight on 7c?', say: 'The silver steps back to 8b and attacks the knight on 7c.' },
          '10 5f5g+': { say: 'White’s center pawn promotes. Trading rooks didn’t stop it.' },
        },
        finish: 'This excerpt from the published analysis ends here. You won the silver, but White’s pawn still promoted.',
      },
    },
    punish: {
      'main 3 3f6c': ['White’s rook takes your bishop on 6c. With the rook on 6b, the silver is guarded.'],
      'main 3 3f6c+': ['White’s rook takes your horse on 6c. With the rook on 6b, the silver is guarded.'],
    },
  },

  M14: {
    title: 'Meet an invading rook with a rook drop',
    goal: 'Block White’s rook on your back rank with a rook drop your king and gold cover. If White trades, take back so no safe rook drop checks you and hits your knight.',
    about: {
      why: 'Blocking a rook with a rook offers a trade. If the trade happens on a square you guard, you can take back.',
      watch: 'After a rook trade, both sides hold a rook. Before you take back, check where White could drop it.',
    },
    alsoWorks: {
      'main#r2-1i1f+-x37mc8 3 8i9g': 'Jumping to 9g develops the knight too. This example jumps to 7g, which keeps two jumps for later instead of one.',
    },
    lines: {
      main: {
        name: 'White trades rooks',
        moves: {
          '1 R*6i': { ask: 'Where can your rook block the back rank on a square two of your pieces guard?', say: 'The rook drops on 6i, right behind the gold and beside the king. It blocks the line to your knight and lance.' },
          '2 1i6i+': { label: 'White trades rooks', say: 'White takes your rook and promotes, beside your king and right behind your gold.' },
          '3 5h6i': { ask: 'Two pieces can take the dragon, and White will hold a rook afterward. Which capture leaves White no safe drop that checks your king and hits your knight at once?', say: 'The king takes it. If the gold had taken, a rook drop on 8h would check the king on 5h and attack the knight too. A drop on 7i could still do both, but your king would simply take it.' },
        },
        finish: 'The example stops here. The rooks traded on a square you guarded, and your knight and lance are safe.',
      },
      'main#r2-1i1f+-x37mc8': {
        name: 'White pulls the rook back',
        goal: 'Block White’s rook on your back rank with a rook drop. If White’s rook leaves instead of trading, develop the piece it was attacking.',
        moves: {
          '2 1i1f+': { label: 'White pulls back and promotes', say: 'White declines the trade. Its rook steps up to 1f and promotes, leaving your back rank.' },
          '3 8i7g': { ask: 'Your back rank is safe for now. Bring the piece White’s rook was attacking into play. Where does it go?', say: 'The knight jumps to 7g, where it has two jumps for later.' },
        },
        finish: 'The example stops here. White kept its rook, and you used the time to develop your knight.',
      },
    },
    punish: {
      'main 1 R*7i': ['White’s rook takes yours on 7i and promotes. Your gold can’t reach 7i, so the dragon stays on your back rank.'],
      'main 1 8i7g': ['White’s rook takes your lance on 9i and promotes. Moving the knight opened the rest of the back rank.'],
    },
  },

  M15: {
    title: 'Trap an advancing silver (Gin-basami)',
    goal: 'Tempt White’s silver forward with a pawn. Once its retreats are covered, trap it with a pawn drop your pieces guard.',
    about: {
      why: 'A silver moves forward well but can’t step sideways or straight back. Your pawns and silvers, and even White’s own pawn, can box it in.',
      watch: 'If White pulls the silver back before the trap closes, take the free pawn instead.',
    },
    alsoWorks: {
      'main 7 5g6f': 'Taking with your silver on 5g works too. The line took with the bishop, which keeps both silvers close to your king.',
      'main 7 6g6f': 'Taking with your silver on 6g works too. The line took with the bishop, which keeps both silvers close to your king.',
    },
    lines: {
      main: {
        name: 'The silver takes the bait',
        moves: {
          '1 6f6e': { ask: 'Which pawn push attacks White’s silver and offers it a pawn to take?', say: 'The pawn pushes to 6e and attacks the silver. White’s silver can take it.' },
          '2 6d6e': { label: 'The silver takes the pawn', say: 'The silver takes on 6e. Behind it, White’s own pawn on 5d fills one of its two retreat squares.' },
          '3 7f7e': { ask: 'White’s own pawn blocks one of the silver’s ways back. Which capture covers the other?', say: 'Your pawn takes on 7e and now covers 7d. With 5d blocked by White’s pawn, the silver has no safe retreat.' },
          '4 9c9d': { label: 'White waits on the edge', say: 'White pushes a pawn on the edge. Its own pawn on 5d still stands in the silver’s way.' },
          '5 P*6f': { ask: 'Close the trap. Where does a pawn drop attack the silver, on a square your pieces guard?', say: 'The pawn on 6f attacks the silver. Your silvers and bishop guard 6f, and your silvers also guard 5f and 7f, the silver’s other forward squares.' },
          '6 6e6f': { say: 'The silver takes the pawn, but it lands on a square your pieces guard.' },
          '7 8h6f': { ask: 'Which piece takes the silver?', say: 'Your bishop takes it, and both silvers stay close to your king.' },
        },
        finish: 'The example stops here. White’s own pawn and yours cut off the silver’s retreat, and your silvers covered its advance, so it was trapped.',
      },
      'main#r4-5d5e-1h8xrbs': {
        name: 'White frees a retreat',
        goal: 'Tempt White’s silver forward with a pawn and cover its retreats. If White opens a way back for the silver, look for what the opening gives you.',
        moves: {
          '4 5d5e': { label: 'White frees a retreat', say: 'White pushes its pawn from 5d to 5e. The silver can now retreat to 5d, so a pawn drop would no longer trap it.' },
          '5 8h5e': { ask: 'The trap no longer works. Which capture of the pawn also attacks White’s rook?', say: 'Your bishop takes the pawn on 5e. From there it also attacks White’s rook on 8b through 6d and 7c.' },
        },
        finish: 'The example stops here. White saved the silver’s retreat, but it cost a pawn and left the rook under attack.',
      },
      'main#r2-6d5c-g3240s': {
        name: 'The silver pulls back',
        goal: 'If the silver is still on 6d, challenge it with a pawn. Once it retreats, take the pawn it no longer guards.',
        moves: {
          '2 6d5c': { label: 'The silver retreats', say: 'White sees the trap and pulls the silver back to 5c.' },
          '3 7f7e': { ask: 'The silver got away. Which pawn can you win for free instead?', say: 'Your pawn takes the pawn on 7e. The silver no longer guards it.' },
        },
        finish: 'The example stops here. White saved the silver, and you won a pawn.',
      },
    },
  },

  M16: {
    title: 'Offer a silver to open a bishop check',
    goal: 'Offer your silver so White’s silver lands where your bishop can attack it. Then drop the bishop with check and take White’s silver.',
    about: {
      why: 'A check has to be answered first. Here the checking bishop also attacks a silver, so you win it next move.',
      watch: 'Both sides have a bishop in hand. If White refuses the trade, look for another check.',
    },
    lines: {
      main: {
        name: 'White takes the silver',
        moves: {
          '1 4f4e': { ask: 'Which silver move invites White’s silver to take and attacks a pawn too?', say: 'Your silver steps to 4e, where White’s silver on 5d can take it.' },
          '2 5d4e': { label: 'White takes the silver', say: 'White’s silver takes yours on 4e. It now stands where a bishop on 6c could attack it.' },
          '3 B*6c': { ask: 'Which bishop drop checks the king and attacks the silver?', say: 'The bishop on 6c checks the king through 5b and attacks the silver on 4e.' },
          '4 6a5b': { label: 'The gold blocks', say: 'White blocks the check with its gold on 5b. The bishop’s other diagonal is still open.' },
          '5 6c4e+': { ask: 'The check is answered. What can your bishop take safely? Promote your bishop to a horse as you take.', say: 'The bishop takes the silver and promotes to a horse.' },
        },
        finish: 'The example stops here. The check bought the time to take the silver.',
      },
      'main#r2-5d6c-s6soho': {
        name: 'What if White refuses the trade?',
        goal: 'Offer your silver to White’s silver. If White refuses and pulls back, find another way to check the king.',
        moves: {
          '2 5d6c': { label: 'What if White pulls the silver back?', say: 'A mistake: White refuses the trade and pulls the silver back to 6c, the square your bishop wanted.' },
          '3 2i2a+': { ask: 'The bishop drop is gone. Which rook move promotes and gives check?', say: 'The rook runs up the open file and promotes on 2a. The dragon checks the king along the top row.' },
        },
        finish: 'The example stops here. White kept its silver, but your rook promoted with check.',
      },
      'main#r4-4a3a-1jl9zml': {
        name: 'The king steps aside',
        moves: {
          '4 4a3a': { label: 'The king steps away', say: 'White’s king steps off the diagonal instead. The silver on 4e is still in reach.' },
          '5 6c4e+': { ask: 'The check is answered. What can your bishop take safely? Promote your bishop to a horse as you take.', say: 'The bishop takes the silver and promotes to a horse.' },
        },
        finish: 'The example stops here. White answered the check another way, and the silver still fell.',
      },
    },
  },

  M17: {
    title: 'Silver in front of a knight (Keitō no gin)',
    goal: 'White’s knight is about to jump into your camp. Drop a silver in front of it that covers both of its landing squares.',
    about: {
      why: 'A knight facing a silver is stuck: the silver attacks it head-on and covers both of its jumps.',
      watch: 'Make sure the silver is protected. Here your pawn on 5g guards it.',
    },
    lines: {
      main: {
        name: 'The knight jumps to 4g',
        moves: {
          '1 S*5f': { ask: 'Where can a silver attack the knight and cover both of its jumps?', say: 'The silver on 5f attacks the knight, its back diagonals cover 4g and 6g, and your pawn protects it.' },
          '2 5e4g+': { label: 'The knight jumps to 4g', say: 'The knight jumps to 4g and promotes. It now threatens your bishop on 3h.' },
          '3 5f4g': { ask: 'Which piece takes the promoted knight?', say: 'Your silver takes it. You now have a knight in hand.' },
        },
        finish: 'The example stops here. The silver caught the knight where it landed.',
      },
      'main#r2-5e6g+-b5w083': {
        name: 'The knight jumps to 6g',
        moves: {
          '2 5e6g+': { label: 'The knight jumps to 6g', say: 'The knight jumps to 6g and promotes. It now threatens your rook on 7h.' },
          '3 5f6g': { ask: 'Which piece takes the promoted knight?', say: 'Your silver takes it on 6g. The same drop covered this side too.' },
        },
        finish: 'The example stops here. One silver drop covered both of the knight’s jumps.',
      },
    },
    accepted: {
      'a01 3 3h4g': 'Your bishop can take the knight too.',
    },
    finishes: {
      a01: 'The example stops here. The silver covered the landing square, and your bishop took the knight.',
    },
  },

  M18: {
    title: 'Move the target before the pawn promotes',
    goal: 'White’s pawn is marching toward your bishop on 8h. Move the bishop first, then meet the pawn with your gold and rook.',
    about: {
      why: 'If the target is gone when the pawn promotes, the promotion does much less. Moving the bishop also opens file 8 for your rook.',
      watch: 'White may switch to attacking your bishop with a silver drop. Keep the bishop out of reach.',
    },
    lines: {
      main: {
        name: 'White pushes the pawn',
        moves: {
          '1 8h6f': { ask: 'Your bishop stands in the pawn’s path. Where can it go and stay safe?', say: 'The bishop moves to 6f. It’s out of the pawn’s path, and your rook on 8i now sees up file 8.' },
          '2 8e8f': { label: 'White pushes the pawn', say: 'White pushes the pawn to 8f, with its rook behind it.' },
          '3 7i7h': { ask: 'Which piece can add a second guard on 8g, where the pawn will promote, while your rook stays put?', say: 'The gold steps to 7h and guards 8g. Your rook on 8i guards it too.' },
          '4 8f8g+': { say: 'The pawn promotes on 8g.' },
          '5 7h8g': { ask: 'Which capture of the tokin leaves your rook guarding the piece that takes?', say: 'The gold takes it, and your rook still guards the gold. If White’s rook takes on 8g, your rook takes back.' },
        },
        finish: 'The example stops here. The bishop escaped the pawn’s path, and your gold took the tokin with the rook behind it.',
      },
      'main#r2-S*7e-1sox3v9': {
        name: 'White drops a silver',
        goal: 'Move your bishop out of the pawn’s path, and keep it safe when White attacks it with a silver drop.',
        moves: {
          '2 S*7e': { label: 'White drops a silver', say: 'White drops a silver on 7e. It attacks your bishop, and the gold on 6d guards it.' },
          '3 6f5g': { ask: 'Your bishop is attacked. Which one-step retreat puts it out of reach of both the silver and the pawn on 7f?', say: 'The bishop steps back to 5g, out of reach of the silver and the pawn. Your rook still sees up file 8.' },
        },
        finish: 'The example stops here. White switched to a silver drop, and your bishop stayed safe.',
      },
    },
  },

  M19: {
    title: 'Answer a threat with a threat',
    goal: 'If White’s pawn attacks your silver, don’t retreat: attack White’s silver on 3f with your bishop, and take it if White takes yours.',
    about: {
      why: 'Answering a threat with your own threat can win back whatever you lose, or force your opponent to defend instead.',
      watch: 'If White saves its silver instead of taking yours, use the time to save yours.',
    },
    lines: {
      main: {
        name: 'White takes your silver',
        moves: {
          '1 7h6i': { ask: 'Which bishop move attacks White’s silver on 3f?', say: 'The bishop drops back to 6i. Its diagonal now reaches the silver on 3f.' },
          '2 5e5f': { label: 'The pawn takes your silver', say: 'White’s pawn takes your silver.' },
          '3 6i3f': { ask: 'What can your bishop take now?', say: 'The bishop takes White’s silver, so each side now has a silver in hand. Keep an eye on the pawn on 5f, one step from promoting.' },
        },
        finish: 'The example stops here. You lost a silver and won one back.',
      },
      'main#r2-3f3g+-16cenav': {
        name: 'White saves its silver',
        goal: 'Attack White’s silver with your bishop instead of retreating. If White’s silver escapes, move your own silver where nothing can attack it.',
        moves: {
          '2 3f3g+': { label: 'White’s silver steps away', say: 'White moves its silver off your bishop’s diagonal and promotes it on 3g. Your silver is still attacked.' },
          '3 5f4e': { ask: 'Now save your own silver. Where can no White piece attack it?', say: 'The silver steps to 4e, out of reach of every White piece.' },
        },
        finish: 'The example stops here. Your threat bought the time to save your silver.',
      },
    },
    accepted: {
      'a01 3 5f6e': 'The silver steps to 6e instead. No White piece can reach it there either.',
    },
  },

  M20: {
    title: 'Keep the gold beside your king',
    goal: 'The knight on 4g checks your king. Take it with the piece you can spare, and keep your gold beside the king.',
    about: {
      why: 'Which piece captures matters. In Kubo’s game the gold took back, so White got no silver to drop. Here the reason is different: the defender that stays behind stops the next attack.',
      watch: 'The knight on 1f backs up a rook landing on 2h. Keep the gold on 3h so it covers that square, and take with the silver.',
    },
    lines: {
      main: {
        name: 'White keeps the rook out',
        moves: {
          '1 4h4g': { ask: 'Two pieces can take the knight. Which one can you spare?', say: 'The silver takes the knight. Your gold stays on 3h, covering 2h.' },
          '2 2b7b': { label: 'White keeps the rook out', say: 'The gold still guards 2h, so White keeps the rook out of your camp and moves it across.' },
        },
        finish: 'The example stops here. The gold you kept beside the king kept the rook out.',
      },
      'main#r2-2b2h+-1eq72g': {
        name: 'What if the rook comes in on 2h?',
        moves: {
          '2 2b2h+': { label: 'What if the rook comes in on 2h?', say: 'A mistake: White’s rook comes down to 2h, promotes and gives check. The knight on 1f protects it, so your king can’t take it.' },
          '3 3h2h': { ask: 'Which piece takes the dragon?', say: 'The gold takes it. This is why the gold stayed beside the king.' },
          '4 1f2h+': { say: 'White’s knight takes your gold and promotes, giving check again.' },
          '5 3i2h': { ask: 'Nothing protects the promoted knight now. Which piece takes it?', say: 'Your king takes it, and this run of checks is over.' },
        },
        finish: 'The example stops here. The gold you kept beside the king stopped the rook, and you won a rook and a knight for it.',
      },
    },
  },

  M21: {
    title: 'Retreat the bishop to stop a rook drop',
    goal: 'You play White, as Koji Tanigawa. When Black’s silver attacks your bishop, retreat it to keep Black’s rook off 8b. If the rook checks instead, block it.',
    record: { black: 'Michio Takahashi', white: 'Koji Tanigawa', event: 'Game 4 of the 28th Ōi title match, 1987' },
    about: {
      why: 'When a piece is attacked, look for a retreat that also defends. A bishop guarding the drop square stops an invasion before it starts.',
      watch: 'This is from game 4 of the 1987 Ōi title match. The second line is Tanigawa’s own published analysis of another try for Black.',
    },
    lines: {
      main: {
        name: 'Tanigawa’s game',
        moves: {
          '1 2f7a': { ask: 'Black wants to drop a rook on 8b and take your knight. Which bishop retreat guards 8b?', say: 'The bishop drops all the way back to 7a, where it guards 8b.' },
          '2 R*6a': { say: 'Takahashi drops the rook on 6a instead, checking your king from farther away.' },
          '3 R*5a': { ask: 'Which drop blocks the check and also attacks the rook?', say: 'Your rook drop on 5a blocks the check and attacks Black’s rook.' },
          '4 6a6e+': { say: 'Black’s rook escapes down the file to 6e and promotes.' },
          '5 B*3h': { ask: 'Your king is safe. Where can your spare bishop attack the knight on 2i from a square Black can’t take?', say: 'The bishop drop on 3h attacks the knight on 2i.' },
        },
        finish: 'The game excerpt stops here. The bishop retreat kept Black’s rook off 8b, and your second bishop went straight to work.',
      },
      'a-silver-drop': {
        name: 'Black attacks the bishop again',
        goal: 'Black attacks your bishop again with a silver. Keep the bishop guarding 8b, counterattack with pawns and keep Black’s silver from joining the rook.',
        shares: { line: 'main', through: 1 },
        moves: {
          '2 S*7b': { say: 'In this published analysis Black drops a silver on 7b to attack your bishop again. A retreat that gives up control of 8b would let the rook drop there.' },
          '3 P*3f': { ask: 'Leave the bishop where it guards 8b. Can a pawn attack the silver on 3g instead?', say: 'Your pawn on 3f attacks the silver on 3g.' },
          '4 7b7a': { say: 'Black’s silver takes your bishop and stays unpromoted.' },
          '5 3f3g+': { ask: 'Take the other silver. Which choice makes the capturing pawn stronger in Black’s camp?', say: 'Your pawn takes the silver on 3g and promotes to a tokin.' },
          '6 R*8b': { say: 'With your bishop gone, Black drops the rook on 8b. It attacks your knight.' },
          '7 P*6a': { ask: 'You can’t save everything. Which pawn drop keeps the silver on 7a from stepping out safely, from a square Black can’t take?', say: 'Your pawn on 6a guards 6b, so the silver can’t step there safely.' },
        },
        finish: 'This excerpt from the published analysis ends here. You traded the bishop for a silver and some time. Black’s rook can still take the knight, but the silver can’t easily join it.',
      },
    },
    punish: {
      'main 1 2f4d': [
        'Black drops the rook on 8b. From 4d your bishop doesn’t guard that square.',
        'You drop a rook of your own on 5i.',
        'Black’s rook takes your knight on 8a and promotes. Retreat the bishop to 7a, where it guards 8b.',
      ],
      'a-silver-drop 1 2f4d': [
        'Black drops the rook on 8b. From 4d your bishop doesn’t guard that square.',
        'You drop a rook of your own on 5i.',
        'Black’s rook takes your knight on 8a and promotes. Retreat the bishop to 7a, where it guards 8b.',
      ],
    },
  },

  M22: {
    title: 'Bring the last knight into play',
    goal: 'You play Black, as Koji Tanigawa. Bring your knight out from 8i, take the pawns White offers, then attack the silver with a pawn drop.',
    record: { black: 'Koji Tanigawa', white: 'Michio Takahashi', event: 'Game 2 of the 13th Kiō title match, 1988' },
    about: {
      why: 'A piece still on its starting square has little to do. Before starting a fight, give every piece an active job.',
      watch: 'The first line is Tanigawa’s published postgame analysis. The second is what Tanigawa played in game 2 of the 1988 Kiō title match against Michio Takahashi.',
    },
    lines: {
      main: {
        name: 'Tanigawa’s analysis: develop the knight',
        moves: {
          '1 8i7g': { ask: 'Which jump develops a piece from your back rank while keeping it safe?', say: 'The knight jumps to 7g. From there it can jump to 6e or 8e later.' },
          '2 3d3e': { say: 'White offers a pawn on 3e, opening the area in front of both kings.' },
          '3 3f3e': { ask: 'White offers a pawn. Take it?', say: 'Your pawn takes on 3e.' },
          '4 P*4e': { say: 'White drops a pawn on 4e. It attacks your pawn on 4f, and White’s silver on 5d backs it.' },
          '5 4f4e': { ask: 'White’s pawn attacks yours on 4f. Take it?', say: 'Your pawn takes on 4e.' },
          '6 5d4e': { say: 'White’s silver takes back on 4e, closer to your king.' },
          '7 P*4f': { ask: 'Use a pawn from your hand. Where does it attack the silver?', say: 'Your pawn on 4f attacks the silver on 4e.' },
          '8 P*3f': { say: 'White drops a pawn on 3f. It attacks your silver on 3g, which protects your gold on 4h.' },
        },
        finish: 'This excerpt from the published analysis ends here. Your knight is in play, and the fight has reached both kings.',
      },
      'ex-1': {
        name: 'Tanigawa’s game: the gold first',
        goal: 'In the game Tanigawa moved his gold first and the knight came out late. Attack with a knight from your hand meanwhile, then see what the delay cost.',
        moves: {
          '1 7h6g': { ask: 'In the game, Tanigawa first brought the left gold toward the king. Which move is it, guarding the pawns in front of it?', say: 'The gold steps to 6g, closer to your king.' },
          '2 8e8f': { say: 'White pushes its pawn to 8f. Your gold no longer guards 8g.' },
          '3 N*4e': { ask: 'Which knight drop attacks White’s gold and a pawn too?', say: 'Your knight drop on 4e attacks the gold on 3c.' },
          '4 3c4c': { say: 'White’s gold steps aside to 4c.' },
          '5 8i7g': { ask: 'The pawn will reach your camp soon. Which knight still needs to come out toward the center?', say: 'The knight jumps to 7g.' },
          '6 8f8g+': { say: 'White’s pawn takes on 8g and promotes. Your gold is too far away to take back.' },
          '7 7g6e': { ask: 'Where can the knight jump next to attack two things?', say: 'The knight jumps forward to 6e.' },
          '8 8g7g': { say: 'White’s tokin steps sideways to 7g, opening file 8 for its rook.' },
          '9 6g7g': { ask: 'Which piece takes the tokin?', say: 'The gold takes it on 7g.' },
          '10 8b8h+': { say: 'White’s rook runs down the open file to 8h and promotes inside your camp.' },
        },
        finish: 'The game excerpt stops here. White’s rook got into your camp. In the postgame analysis, Tanigawa preferred bringing the knight out first.',
      },
    },
    punish: {
      'main 1 N*4e': [
        'White’s silver takes your knight.',
        'Your pawn takes the silver back.',
        'White drops a pawn on 4f, right in front of your castle.',
        'Your silver takes it.',
        'White drops a knight on 5d. The trades opened lines in front of your king. In the postgame analysis, Tanigawa preferred getting the knight on 8i out first.',
      ],
      'ex-1 1 N*4e': [
        'White’s silver takes your knight.',
        'Your pawn takes the silver back.',
        'White drops a pawn on 4f, right in front of your castle.',
        'Your silver takes it.',
        'White drops a knight on 5d. The trades opened lines in front of your king. In the postgame analysis, Tanigawa preferred getting the knight on 8i out first.',
      ],
    },
  },

  H1: {
    title: 'Habu’s silver sacrifice',
    goal: 'You play Black, as Yoshiharu Habu against Hifumi Kato. Drop a silver where it seems to give itself away. If White takes it, keep checking until mate.',
    record: { black: 'Yoshiharu Habu', white: 'Hifumi Kato', event: '38th NHK Cup, 1989' },
    about: {
      why: 'A sacrifice can be a trap. Here, taking the silver leaves White’s king open to a bishop drop.',
      watch: 'This is a celebrated move. The two published lines show what happens if White takes the silver.',
    },
    lines: {
      main: {
        name: 'Habu’s game',
        moves: {
          '1 S*5b': { ask: 'Where can a silver drop, as close to the king as possible, that both the gold and the rook could take?', say: 'The silver drops on 5b. If the gold or the rook takes it, a bishop drop on 1d checks the king. The silver also attacks the gold on 6a.' },
          '2 3b4b': { say: 'Kato leaves the silver alone and steps the king off the diagonal from 1d.' },
          '3 5b6a': { ask: 'The king moved. What’s the most valuable piece the silver can take?', say: 'The silver takes the gold on 6a and stays unpromoted, so it can still step back diagonally toward the king.' },
        },
        finish: 'The game excerpt stops here. Kato moved the king, and the silver won a gold.',
      },
      'a-rook-accepts': {
        name: 'If the rook takes',
        shares: { line: 'main', through: 1 },
        moves: {
          '2 8b5b': { say: 'In this published line the rook takes the silver. The king is still on the diagonal from 1d.' },
          '3 B*1d': { ask: 'The king is on the diagonal. Which bishop drop checks it with one empty square between them, from a square White can’t take?', say: 'The bishop drop on 1d checks the king through 2c.' },
          '4 N*2c': { say: 'White blocks with a knight drop on 2c.' },
          '5 1d2c+': { ask: 'Take the blocking piece and leave your lance where it is. Which choice also keeps the king from stepping to 2b?', say: 'The bishop takes the knight and promotes to a horse, giving check again.' },
          '6 3b3a': { say: 'The king steps back to 3a.' },
          '7 S*2b': { ask: 'Which silver drop checks and attacks the knight, with the horse protecting it?', say: 'The silver drop on 2b checks the king, and your horse on 2c protects it.' },
          '8 5b2b': { say: 'White’s rook slides across and takes the silver. It lands right in front of your horse.' },
          '9 G*4a': { ask: 'Drop a gold beside the king. Which square leaves it only one escape?', say: 'The gold on 4a checks, and your horse guards it. The king’s only escape is 2a, behind the rook.' },
          '10 3a2a': { say: 'The king steps to 2a, its only square.' },
          '11 2c2b': { ask: 'Finish it. Which piece takes the rook?', say: 'The horse takes the rook on 2b, protected by your lance on 2g. Checkmate.' },
        },
        finish: 'Checkmate. This published analysis shows what taking with the rook would have cost.',
      },
      'a-gold-accepts': {
        name: 'If the gold takes',
        shares: { line: 'main', through: 1 },
        moves: {
          '2 6a5b': { say: 'In this published line the gold takes the silver. The king is still on the diagonal from 1d.' },
          '3 B*1d': { ask: 'Which bishop drop checks the king with one empty square between them, from a square White can’t take?', say: 'The bishop drop on 1d checks the king through 2c.' },
          '4 3b4b': { label: 'The king steps toward the center', say: 'The king steps off the diagonal to 4b.' },
          '5 G*4a': { ask: 'Your bishop’s diagonal now reaches 4a. Which drop mates?', say: 'The gold drop on 4a, protected by the bishop, is checkmate.' },
        },
        finish: 'Checkmate. The bishop and gold together punish the gold capture.',
      },
      'a-gold-accepts#r4-3b3a-hzp40w': {
        name: 'If the gold takes and the king steps back',
        moves: {
          '4 3b3a': { label: 'The king steps back', say: 'The king steps back to 3a instead.' },
          '5 G*4a': { ask: 'Which gold drop mates, with the bishop guarding it?', say: 'The gold drop on 4a is checkmate. Your bishop guards it from 1d.' },
        },
        finish: 'Checkmate. Whichever way the king moved, the gold drop on 4a finished it.',
      },
    },
    alsoWorks: {
      'main 3 5b6a+': 'Promoting wins the gold too. The game kept the silver unpromoted, so it could still step back diagonally toward the king.',
      'a-gold-accepts#r4-3b3a-hzp40w 5 G*3b': 'A gold drop on 3b also mates here. The published analysis plays the gold on 4a.',
    },
    punish: {
      'main 1 S*4a': ['The king takes the silver on 4a. Nothing protected it there.'],
      'a-rook-accepts 1 S*4a': ['The king takes the silver on 4a. Nothing protected it there.'],
      'a-gold-accepts 1 S*4a': ['The king takes the silver on 4a. Nothing protected it there.'],
    },
  },

  H2: {
    title: 'Fujii makes a pawn dangerous to take',
    goal: 'You play Black, as Sōta Fujii against Yasuhiro Masuda. Drop a pawn that White can take only at a cost, then pin, take and drop until your pawn promotes.',
    record: { black: 'Sōta Fujii', white: 'Yasuhiro Masuda', event: '30th Ryūō tournament, June 26, 2017' },
    about: {
      why: 'A pawn that can’t safely be taken stays on the board as an attacker. Here, taking it pulls a gold off the square your bishop needs.',
      watch: 'This is from the 2017 Ryūō tournament, during Fujii’s record winning streak. The second line is the published analysis of the gold taking the pawn.',
    },
    lines: {
      main: {
        name: 'Fujii’s game',
        moves: {
          '1 P*2b': { ask: 'Which pawn drop attacks a knight, where taking it costs White its guard on 3a?', say: 'The pawn on 2b attacks the knight on 2a. If the gold on 3b takes it, the gold stops guarding 3a, and your bishop on 7e can land there.' },
          '2 2a3c': { say: 'Masuda moves the knight out of the pawn’s way to 3c, where the gold guards it.' },
          '3 2d3c+': { ask: 'The knight landed next to your silver. Take it?', say: 'Your silver takes the knight and promotes. The gold will take back, but you keep the knight in hand.' },
          '4 3b3c': { say: 'The gold takes your silver. Now it stands on the diagonal from 1e to the king on 5a.' },
          '5 B*1e': { ask: 'Which bishop drop pins the gold to its king?', say: 'The bishop drop on 1e pins the gold: it can’t leave the diagonal without exposing the king.' },
          '6 4h5i': { say: 'Masuda strikes back: the gold on 4h takes your rook on 5i with check.' },
          '7 6h5i': { ask: 'Which capture of the checking gold keeps your king and both bishops in place?', say: 'The silver on 6h takes it. Your king and both bishops stay where they are.' },
          '8 4c3b': { say: 'Masuda brings the silver behind the pinned gold.' },
          '9 N*5c': { ask: 'Drop the captured knight where your other knight protects it. Where?', say: 'The knight on 5c is protected by your knight on 6e. It can jump to either side of the king.' },
          '10 5b4c': { say: 'Masuda moves the other gold to 4c, to help defend the pinned gold.' },
          '11 2b2a+': { ask: 'Your pawn on 2b has one step left. How does it promote?', say: 'The pawn steps to 2a and promotes. The tokin attacks the lance on 1a, though White’s silver on 3b can take it first.' },
        },
        finish: 'The game excerpt stops here. The pawn nobody could safely take has become a tokin beside White’s defenses.',
      },
      'ex-1': {
        name: 'If the gold takes the pawn',
        goal: 'Draw White’s gold to 2b with a pawn drop, then promote your bishop on 3a to attack the gold and knight.',
        moves: {
          '1 P*2b': { ask: 'Which pawn drop attacks a knight, where taking it costs White its guard on 3a?', say: 'The pawn on 2b attacks the knight on 2a.' },
          '2 3b2b': { say: 'In this published analysis the gold takes the pawn. It has stopped guarding 3a.' },
          '3 7e3a+': { ask: 'The gold has moved. Which piece on the board can promote, attacking both the gold and the knight?', say: 'The bishop runs down the diagonal to 3a and promotes. It attacks the gold that took your pawn.' },
        },
        finish: 'This excerpt from the published analysis ends here. White won a pawn, but your horse is behind its defenses.',
      },
    },
    alsoWorks: {
      'main 3 2d3c': 'Taking the knight without promoting works too. In the game the silver took on 3c and promoted; after the gold takes back, the position is the same.',
    },
    punish: {
      'main 1 7e3a+': ['The gold on 3b takes your horse. It still guards 3a. Drop the pawn first.'],
      'ex-1 1 7e3a+': ['The gold on 3b takes your horse. It still guards 3a. Drop the pawn first.'],
      'main 5 B*2d': ['The gold takes your bishop on 2d. One square farther away, on 1e, the bishop pins the gold instead.'],
    },
  },

  H4: {
    title: 'Fujii guards a gold with a silver from hand',
    goal: 'You play White, as Sōta Fujii against Akira Watanabe. Guard your attacked gold with a silver drop, block Black’s rook with a pawn, then attack Black’s castle.',
    record: { black: 'Akira Watanabe', white: 'Sōta Fujii', event: 'Game 2 of the 91st Kisei title match, June 28, 2020' },
    about: {
      why: 'A defender dropped from hand can hold a position together without moving anything else. Here a silver protects the gold.',
      watch: 'This is from game 2 of the 2020 Kisei title match. After the game, Watanabe said a gold move to 3b had been the expected reply.',
    },
    lines: {
      main: {
        name: 'Fujii’s game',
        moves: {
          '1 S*3a': { ask: 'Your gold on 2b is attacked. Which silver drop protects it, out of the bishop’s reach?', say: 'The silver on 3a protects the gold on 2b. If the bishop takes, the silver takes back.' },
          '2 6i7i': { say: 'Watanabe steps the king to 7i.' },
          '3 P*4f': { ask: 'Black’s rook on 4i aims up file 4. Which pawn drop blocks it under your gold’s protection?', say: 'The pawn on 4f blocks the rook’s line, and your gold on 4e protects it.' },
          '4 3e3d': { say: 'Watanabe’s pawn takes on 3d, closer to your king.' },
          '5 8e8f': { ask: 'Attack the pawn beside Black’s king. Which pawn pushes?', say: 'Your pawn pushes to 8f and attacks the pawn on 8g.' },
          '6 8g8f': { say: 'Black’s pawn takes yours. It can’t turn back to cover 8g.' },
          '7 P*8g': { ask: 'Black’s pawn just left a gap behind it. What’s the cheapest piece you can drop into it?', say: 'The pawn on 8g covers 8h, a square Black’s king might need. If the gold takes it, the gold leaves the king.' },
        },
        finish: 'The game excerpt stops here. The silver held your back rank, and the pawn on 8g presses Black’s king.',
      },
    },
    punish: {
      'main 1 9c9d': ['Black’s bishop takes your gold on 2b and promotes. Nothing protected the gold.'],
    },
  },

  H6: {
    title: 'Open a file beside two corner castles',
    goal: 'You play White, as Sōta Fujii against Tatsuya Sugai. Both kings sit in corner castles, and Sugai’s rook has just left file 7. Open file 7.',
    record: { black: 'Tatsuya Sugai', white: 'Sōta Fujii', event: 'Game 4 of the 8th Eiō title match (its second replay), May 28, 2023' },
    about: {
      why: 'When an opponent’s rook leaves a file, that file can become yours. A pawn push invites the trade that opens it.',
      watch: 'This is from the 2023 Eiō title match. Keep the pawn on 5d where it is: it finishes the rook trade.',
    },
    lines: {
      main: {
        name: 'Fujii’s game',
        moves: {
          '1 7d7e': { ask: 'Black’s rook has left file 7. Which pawn opens it for your rook?', say: 'Your pawn pushes to 7e. If Black takes, your rook gets an open file.' },
          '2 7f7e': { say: 'Sugai takes your pawn.' },
          '3 7b7e': { ask: 'Which piece takes back up the file?', say: 'Your rook takes on 7e. It now attacks the bishop on 7g down the open file.' },
          '4 5f5e': { say: 'Sugai pushes the center pawn toward yours, with the rook on 5h behind it.' },
          '5 7e5e': { ask: 'How can you trade rooks on file 5, with a piece in reserve to finish the trade?', say: 'Your rook takes the pawn on 5e. Your pawn on 5d guards that square.' },
          '6 5h5e': { say: 'Sugai’s rook takes yours.' },
          '7 5d5e': { ask: 'Which piece finishes the trade?', say: 'Your pawn takes Sugai’s rook. Now both sides have a rook in hand.' },
        },
        finish: 'The game excerpt stops here. The pawn you kept on 5d made the rook trade work, and both kings are still in their castles.',
      },
    },
    punish: {
      'main 5 7e7g+': ['The knight on 8i takes your dragon on 7g. Your rook could take the bishop, but the knight guards that square.'],
    },
  },
};
