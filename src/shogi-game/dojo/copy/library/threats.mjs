// Library copy · Threat of mate (Z1–Z17).
// Authored by the designer. Wire it in without rewording. Schema and keys: ./README.md.
// Each lesson is one position from a Kisei or Ōza tournament game, the winner's threat of mate (a move
// that isn't check but leaves a checking mate for the next turn) and, where the game went on, the
// recorded reply. Each ask was checked against every legal move at its position: only the game
// move fits it, except at Z17, where the unpromoted rook threatens the same mate and alsoWorks
// recognizes it. docs/research/shogi-library-tsumero-candidates.md records the screen.

export default {
  Z3: {
    title: 'Habu covers the last escape square',
    goal: 'You play Black, as Yoshiharu Habu against Taichi Nakamura. Without giving check, threaten mate in one.',
    record: { black: 'Yoshiharu Habu', white: 'Taichi Nakamura', event: 'Challenger final of the 60th Ōza tournament, July 20, 2012' },
    about: {
      why: 'A threat of mate, tsumero in Japanese, is a move that isn’t check but leaves a mate for your next turn. Habu’s pieces already surround the king on 3b, and one more piece is enough.',
      watch: 'Count the king’s escape squares after the check you want to give. A drop that covers the last one makes the threat.',
    },
    lines: {
      main: {
        name: 'Habu’s threat',
        moves: {
          '1 N*1e': { ask: 'Without giving check, which drop lets your dragon mate next move?', say: 'A knight from your hand drops on 1e. It covers 2c, the only square the king could reach after a dragon check from 3a.' },
        },
        finish: 'Nakamura resigned here. If White does nothing, your dragon moves to 3a and mates: your silver guards it, and your knights cover 2c and 4c.',
      },
    },
  },

  Z7: {
    title: 'Habu attacks a king on the edge',
    goal: 'You play Black, as Yoshiharu Habu against Masayuki Toyoshima. Without giving check, threaten mate in one.',
    record: { black: 'Yoshiharu Habu', white: 'Masayuki Toyoshima', event: 'Game 1 of the 62nd Ōza title match, September 4, 2014' },
    about: {
      why: 'A threat can be worth giving up material. Toyoshima’s king on 1c has little room to run.',
      watch: 'Before you count material, count what each piece near the king guards.',
    },
    lines: {
      main: {
        name: 'Habu’s threat',
        moves: {
          '1 8a9b': { ask: 'Without giving check, which capture threatens mate in one?', say: 'Your dragon takes the rook on 9b. Now it can slide along rank b to 2b for mate, guarded by your silver on 3a.' },
          '2 9a9b': { say: 'Toyoshima’s lance takes your dragon. Each of you now holds a rook.' },
        },
        finish: 'The game excerpt stops here. White’s rook no longer stands on rank b. Habu dropped his own rook on 2a next and won the game.',
      },
    },
  },

  Z6: {
    title: 'Watanabe closes in on an exposed king',
    goal: 'You play White, as Akira Watanabe against Masayuki Toyoshima. Without giving check, threaten mate in one.',
    record: { black: 'Masayuki Toyoshima', white: 'Akira Watanabe', event: 'Game 4 of the 90th Kisei title match, July 9, 2019' },
    about: {
      why: 'Toyoshima’s king has come up to 5g, near your dragon and horse. Watanabe finds a capture that also threatens mate.',
      watch: 'A threat that costs a piece can still pay, if you win material back. Count the trades before you decide.',
    },
    lines: {
      main: {
        name: 'Watanabe’s threat',
        moves: {
          '1 8i8h': { ask: 'Without giving check, which capture threatens mate in one?', say: 'Your dragon takes the gold on 8h. From there it can slide along rank h to 4h, next to the king, for mate.' },
          '2 8a8h': { say: 'Toyoshima’s dragon runs down file 8 and takes yours.' },
        },
        finish: 'The game excerpt stops here. Your silver on 7i takes back on 8h and promotes, so you win the rook back and keep the gold. Watanabe won the game.',
      },
    },
  },

  Z8: {
    title: 'Itō finds two mates at once',
    goal: 'You play White, as Takumi Itō against Sōta Fujii. Without giving check, threaten mate in one.',
    record: { black: 'Sōta Fujii', white: 'Takumi Itō', event: 'Game 2 of the 73rd Ōza title match, September 18, 2025' },
    about: {
      why: 'Fujii’s king has come up to 5e, far from its castle and close to your horse and rook.',
      watch: 'A piece you capture goes to your hand. Ask what it could do there next move.',
    },
    lines: {
      main: {
        name: 'Itō’s threat',
        moves: {
          '1 3h4g': { ask: 'Without giving check, which capture threatens two different mates in one?', say: 'Your horse takes the silver on 4g. Next move the horse could check from 5f for mate, and so could the silver you just won, dropped on 6f.' },
          '2 5d6c': { say: 'Fujii’s horse takes the pawn on 6c and leaves 5d. His king can now step there against either of those checks.' },
        },
        finish: 'The game excerpt stops here. Neither mate works now, because the king can step to 5d. Itō kept checking, and Fujii resigned after three more moves.',
      },
    },
  },

  Z12: {
    title: 'Toyoshima traps the king on the back rank',
    goal: 'You play Black, as Masayuki Toyoshima against Yoshiharu Habu. Without giving check, threaten mate in one.',
    record: { black: 'Masayuki Toyoshima', white: 'Yoshiharu Habu', event: 'Game 3 of the 89th Kisei title match, June 30, 2018' },
    about: {
      why: 'Habu’s king on 6a has few squares left, and your pieces already stand close to it.',
      watch: 'After your move, check every square the king could escape to, and which of your pieces guards it.',
    },
    lines: {
      main: {
        name: 'Toyoshima’s threat',
        moves: {
          '1 2d4b+': { ask: 'Without giving check, which capture threatens mate in one?', say: 'Your bishop takes the gold on 4b and promotes. As a horse it also guards 5b, so a gold drop on 7b or 5b would be mate.' },
          '2 S*7g': { say: 'Habu drops a silver on 7g with check.' },
        },
        finish: 'The game excerpt stops here. You must answer the check first. Toyoshima took the silver with his pawn and went on to win the game.',
      },
    },
  },

  Z13: {
    title: 'Saitō corners Nakamura’s king',
    goal: 'You play Black, as Shintarō Saitō against Taichi Nakamura. Without giving check, threaten mate in one.',
    record: { black: 'Shintarō Saitō', white: 'Taichi Nakamura', event: 'Game 1 of the 66th Ōza title match, September 4, 2018' },
    about: {
      why: 'Nakamura’s king is pressed against the edge on 9b, with few defenders beside it.',
      watch: 'A piece dropped next to the king needs support. Check which squares your pieces guard after the move.',
    },
    lines: {
      main: {
        name: 'Saitō’s threat',
        moves: {
          '1 7a7c+': { ask: 'Without giving check, which capture threatens mate in one with the piece it wins?', say: 'Your rook takes the gold on 7c and promotes. The dragon guards 8b, so dropping that gold on 8b would be mate.' },
          '2 8f8g+': { say: 'Nakamura’s pawn takes your gold on 8g and promotes, checking your king.' },
        },
        finish: 'The game excerpt stops here. You must answer the check first. Saitō took the tokin with his silver and went on to win the game.',
      },
    },
  },

  Z17: {
    title: 'Fujii attacks the king in the middle',
    goal: 'You play White, as Sōta Fujii against Takuya Nagase. Without giving check, threaten mate in one.',
    record: { black: 'Takuya Nagase', white: 'Sōta Fujii', event: 'Game 4 of the 71st Ōza title match, October 11, 2023' },
    about: {
      why: 'This game is also in “Fujii escapes the horse check”, which ends one move before this position. Nagase’s king stands on 5g, and you hold a gold.',
      watch: 'A piece dropped next to the king needs support, and the king’s escapes must be covered.',
    },
    lines: {
      main: {
        name: 'Fujii’s threat',
        moves: {
          '1 9h7h+': { ask: 'Without giving check, which capture threatens mate in one?', say: 'Your rook takes the knight on 7h and promotes. A gold drop on 5f would now be mate, guarded by your silver on 5e.' },
          '2 G*4g': { say: 'Nagase drops a gold on 4g. It guards 5f, so your gold can’t land there safely.' },
        },
        finish: 'The game excerpt stops here. Fujii kept attacking and won the game, taking the Ōza title and with it all eight major titles.',
      },
    },
    alsoWorks: {
      'main 1 9h7h': 'Keeping the rook unpromoted threatens the same gold drop on 5f, and the rook guards rank h just as well. Fujii promoted.',
    },
  },

  Z4: {
    title: 'Fujii finds a safe drop',
    goal: 'You play Black, as Sōta Fujii against Takumi Itō. Without giving check, threaten mate in one.',
    record: { black: 'Sōta Fujii', white: 'Takumi Itō', event: 'Game 4 of the 73rd Ōza title match, October 7, 2025' },
    about: {
      why: 'Itō’s king is on 3a, on the back rank, with your silver already on 4a beside it.',
      watch: 'A pinned piece can’t leave the line between the attacker and its king, even to capture.',
    },
    lines: {
      main: {
        name: 'Fujii’s threat',
        moves: {
          '1 G*4c': { ask: 'Without giving check, which drop threatens mate in one with a piece White can’t take?', say: 'Your gold drops on 4c. The silver on 4b can’t take it, because your horse on 6d would then check the king along the diagonal. If White ignores the threat, your silver takes the knight on 3b and promotes for mate.' },
        },
        finish: 'Itō resigned here. The gold guards 3b. If White ignores the threat, the gold takes the knight there for mate, or the silver takes it and promotes. An unpromoted silver would let the king escape to 2b.',
      },
    },
  },

  Z5: {
    title: 'Saitō sets up a mate on the back rank',
    goal: 'You play Black, as Shintarō Saitō against Yoshiharu Habu. Without giving check, threaten mate in one.',
    record: { black: 'Shintarō Saitō', white: 'Yoshiharu Habu', event: 'Game 3 of the 88th Kisei title match, July 1, 2017' },
    about: {
      why: 'Habu’s king is on 7a, and your dragon on 4a faces it along the top rank. Only White’s gold on 6a stands between them.',
      watch: 'A piece that blocks a check to its own king is pinned. It can’t leave the line, even to capture.',
    },
    lines: {
      main: {
        name: 'Saitō’s threat',
        moves: {
          '1 G*5b': { ask: 'Without giving check, which drop threatens mate in one with a piece White can’t take?', say: 'Your gold drops on 5b and guards 6a. White’s gold on 6a can’t take it: your dragon pins it against the king. If White ignores the threat, the dragon takes on 6a for mate.' },
          '2 7g8h': { say: 'Habu’s horse takes your silver on 8h with check.' },
        },
        finish: 'The game excerpt stops here. Once your silver takes the horse, the dragon still threatens mate on 6a. Saitō won the game.',
      },
    },
  },

  Z11: {
    title: 'Nagase attacks a boxed-in king',
    goal: 'You play White, as Takuya Nagase against Toshiaki Kubo. Without giving check, threaten mate in one.',
    record: { black: 'Toshiaki Kubo', white: 'Takuya Nagase', event: 'Game 5 of the 68th Ōza title match, October 14, 2020' },
    about: {
      why: 'Kubo’s king on 3i is boxed in by its own pieces and by your silvers and bishop. Several moves threaten mate here, and one of them wins by force.',
      watch: 'If Black can take a dropped piece, ask whether that stops the mate. Check what guards the square before you drop it.',
    },
    lines: {
      main: {
        name: 'Nagase’s threat',
        moves: {
          '1 N*3f': { ask: 'Without giving check, which drop threatens mate in one with a piece Black can’t take?', say: 'Your knight drops on 3f, where nothing can take it. Next move it could take the lance on 2h and promote for mate. Your promoted silver on 3g could also take the lance for mate.' },
          '2 3h3g': { say: 'Kubo’s pawn takes your promoted silver on 3g.' },
        },
        finish: 'The game excerpt stops here. You now have a forced mate in seven, starting with the knight jumping to 4h and promoting with check. Nagase played it, and Kubo resigned.',
      },
    },
  },

  Z1: {
    title: 'Habu strikes at a thinly guarded king',
    goal: 'You play White, as Yoshiharu Habu against Toshiyuki Moriuchi. Without giving check, threaten mate in three.',
    record: { black: 'Toshiyuki Moriuchi', white: 'Yoshiharu Habu', event: 'Game 1 of the 85th Kisei title match, June 2, 2014' },
    about: {
      why: 'Moriuchi’s king on 4i has few defenders, and you hold a gold.',
      watch: 'If Black can take your threatening piece, ask whether that stops the mate and what it costs. Check what guards the square you land on.',
    },
    lines: {
      main: {
        name: 'Habu’s threat',
        moves: {
          '1 4f5g': { ask: 'Without giving check, which capture threatens mate in three, where Black can’t take your piece back?', say: 'Your horse takes the silver on 5g, where nothing can take it. Now you hold a gold and a silver.' },
        },
        finish: 'Moriuchi resigned here. If Black does nothing, a gold drop on 3i checks, the king’s only move is to 5i, and a silver drop on 6h, guarded by your horse, is mate.',
      },
    },
  },

  Z2: {
    title: 'Fujii’s threat survives the block',
    goal: 'You play White, as Sōta Fujii against Takuya Nagase. Without giving check, threaten mate in three.',
    record: { black: 'Takuya Nagase', white: 'Sōta Fujii', event: 'Game 2 of the 93rd Kisei title match, June 15, 2022' },
    about: {
      why: 'Nagase’s king on 6i is near your tokin on 4g, and you hold two golds. Black can try to block, so the best threat still works after the block.',
      watch: 'Check what your piece guards after the move, not just what it captures.',
    },
    lines: {
      main: {
        name: 'Fujii’s threat',
        moves: {
          '1 5f6g+': { ask: 'Without giving check, which capture threatens mate in three and also guards 6h, in front of Black’s king?', say: 'Your bishop takes the pawn on 6g and promotes. As a horse it also guards 6h. Black can still block on 7h, but then a gold drop on 6h, guarded by the horse, starts a new mate.' },
        },
        finish: 'Nagase resigned here. If Black does nothing, your tokin checks from 5h, the king’s only move is to 7i, and a gold drop on 7h, guarded by the horse, is mate.',
      },
    },
  },

  Z9: {
    title: 'Fujii closes in on the corner',
    goal: 'You play White, as Sōta Fujii against Akira Watanabe. Without giving check, threaten mate in three.',
    record: { black: 'Akira Watanabe', white: 'Sōta Fujii', event: 'Game 2 of the 91st Kisei title match, June 28, 2020' },
    about: {
      why: 'This game is also in “Fujii guards a gold with a silver from hand”. This position comes 21 moves after that lesson ends, near the end of the game. Watanabe’s king is on 9h, at the edge of the board.',
      watch: 'Look at the checks you’d like to give next move, and at the pieces that stop them.',
    },
    lines: {
      main: {
        name: 'Fujii’s threat',
        moves: {
          '1 6g7g': { ask: 'Without giving check, which move threatens mate in three?', say: 'Your promoted knight takes the silver on 7g, the piece that guarded 8h. Next move your pawn could promote on 8h with check, the king would have to step to 9g, and the promoted knight would mate from 8g.' },
          '2 8i7g': { say: 'Watanabe’s knight takes your promoted knight.' },
        },
        finish: 'The game excerpt stops here. The knight capture removed the mate threat, but Fujii kept attacking with drops, and Watanabe resigned after three more moves.',
      },
    },
  },

  Z10: {
    title: 'Nagase hunts the runaway king',
    goal: 'You play Black, as Takuya Nagase against Toshiaki Kubo. Without giving check, threaten mate in three.',
    record: { black: 'Takuya Nagase', white: 'Toshiaki Kubo', event: 'Game 1 of the 68th Ōza title match, September 3, 2020' },
    about: {
      why: 'Kubo’s king has run up the board to 8d, and your gold on 9a waits behind it. You have only pawns in hand.',
      watch: 'When your hand lacks the piece a mate needs, look for a capture that supplies it.',
    },
    lines: {
      main: {
        name: 'Nagase’s threat',
        moves: {
          '1 5a6b': { ask: 'Without giving check, which capture wins the piece you need for a mate in three?', say: 'Your dragon takes the gold on 6b. Next move a gold drop on 9e would check, the king would have to step to 9c, and your gold on 9a would mate from 9b.' },
          '2 L*9d': { say: 'Kubo drops a lance on 9d, which guards 9e. The gold drop there no longer mates.' },
        },
        finish: 'The game excerpt stops here. Nagase took the bishop on 6d with his dragon next, and Kubo resigned four moves later.',
      },
    },
  },

  Z16: {
    title: 'Habu attacks the king in the open',
    goal: 'You play Black, as Yoshiharu Habu against Toshiyuki Moriuchi. Without giving check, threaten mate in three.',
    record: { black: 'Yoshiharu Habu', white: 'Toshiyuki Moriuchi', event: 'Game 2 of the 85th Kisei title match, June 21, 2014' },
    about: {
      why: 'Moriuchi’s king has come out to 3e, with a gold on 4e and a silver on 5e nearby. Your hand is empty.',
      watch: 'Several moves here threaten mate. Prefer the one that also wins material.',
    },
    lines: {
      main: {
        name: 'Habu’s threat',
        moves: {
          '1 6f5e': { ask: 'Without giving check, which capture threatens mate in three?', say: 'Your gold takes the silver on 5e. Next move your horse could take the gold on 4e with check, the king would have to step to 2e, and that gold, dropped on 1f, would mate.' },
          '2 4d5e': { say: 'Moriuchi’s bishop takes your gold on 5e with check.' },
        },
        finish: 'The game excerpt stops here. You must answer the check first. Habu took the bishop with his horse and went on to win the game.',
      },
    },
  },

  Z14: {
    title: 'Habu sets up a mate in five',
    goal: 'You play White, as Yoshiharu Habu against Takuya Nagase. Without giving check, threaten mate in five.',
    record: { black: 'Takuya Nagase', white: 'Yoshiharu Habu', event: 'Game 5 of the 87th Kisei title match, August 1, 2016' },
    about: {
      why: 'Nagase’s king on 3h has a rook beside it and few other defenders. Your pieces look far away, but one of them can reach the king’s side of the board.',
      watch: 'In a longer threat, every check must hold against every reply. Count the king’s answers after each one.',
    },
    lines: {
      main: {
        name: 'Habu’s threat',
        moves: {
          '1 9c5g': { ask: 'Without giving check, which move threatens mate in five?', say: 'Your horse takes the gold on 5g. Next move a silver drop on 2i would check. If the king steps to 3g, a gold drop on 3h mates. If the rook takes the silver, a gold drop on 4g checks, the king has to step to 4i, and the horse mates from 4h.' },
          '2 G*5h': { say: 'Nagase drops a gold on 5h, attacking your horse.' },
        },
        finish: 'The game excerpt stops here. The gold drop removed the mate threat. Habu kept attacking and won the game.',
      },
    },
  },

  Z15: {
    title: 'Fujii’s quiet start to a mate in five',
    goal: 'You play White, as Sōta Fujii against Takayuki Yamasaki. Without giving check, threaten mate in five.',
    record: { black: 'Takayuki Yamasaki', white: 'Sōta Fujii', event: 'Game 1 of the 95th Kisei title match, June 6, 2024' },
    about: {
      why: 'Yamasaki’s king on 7i sits behind a gold and a silver. A long threat can start with a small move.',
      watch: 'Several drops also threaten mate here. Compare them with a threat made by a piece already on the board.',
    },
    lines: {
      main: {
        name: 'Fujii’s threat',
        moves: {
          '1 8e8f': { ask: 'Without giving check or dropping a piece, which move threatens mate in five?', say: 'Your pawn takes the pawn on 8f and now faces the silver on 8g. Next move a silver drop on 8h would start a mate in five.' },
          '2 5e4c+': { say: 'Yamasaki’s knight takes your gold on 4c and promotes, checking your king.' },
        },
        finish: 'The game excerpt stops here. You must answer the check first, and once your silver takes the knight back, the mate threat is gone. Yamasaki resigned five moves after the excerpt ends.',
      },
    },
  },
};
