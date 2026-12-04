const movement = { title: 'Japan Shogi Association · How each piece moves', url: 'https://www.shogi.or.jp/knowledge/shogi/03.php' };
const tactics = { title: 'ShogiGame · Tactics by piece', url: 'https://shogigame.org/learn/tesuji' };
const forks = { title: 'Akiko Nakakura · Using pieces in hand to fork', url: 'https://en.i-tsu-tsu.co.jp/blog/5606' };
const play = (usi, hint, why) => ({ usi, hint, why });

function lanceReplies(from) {
  return [{
    usi: '1a2c', replyTitle: 'The knight jumps away',
    why: 'This is White’s best answer. The knight jumps off the file to 2c before the lance can take it.',
    alternatives: [{
      usi: '5a6a', replyTitle: 'What if White leaves the knight?',
      why: 'A mistake: White moves the king and leaves the knight on the open file.',
      continuation: [play(`${from}1a+`, 'Follow the clear file all the way to the target.', 'The lance slides to 1a and takes the knight. It promotes because an unpromoted lance would have no forward move from there.')],
      finish: 'Left on the open file, the knight fell to the lance. That threat is why White had to jump away.',
    }],
  }];
}

function kingReplies(from) {
  return [
    {
      usi: '7f7g+', replyTitle: 'The silver takes and gives check',
      why: 'White takes your silver and promotes, giving check. The promoted silver is on a square the gold cannot protect.',
      alternatives: [{
        usi: '8e9e', replyTitle: 'What if the gold leaves the silver?',
        why: 'White moves the gold to the edge, a mistake: it no longer guards the silver on 7f.',
        continuation: [play('7g7f', 'Which white piece lost its defender?', 'Your silver takes White’s silver on 7f. The gold is too far away to take back.')],
        finish: 'You checked the capture square again after White moved. A capture that was only a trade a turn ago now wins a silver.',
      }],
    },
    play(`${from}7g`, 'Can the king take the attacker without stepping into check?', 'The king can take the promoted silver because no white piece attacks 7g. The king can guard or capture on any neighboring square that is safe.'),
  ];
}

// These reduced boards are original exercises based on the linked techniques.
export const pieceLessons = [
  {
    id: 'P1', title: 'Silver and gold (Gin and Kin)', category: 'piece', level: 'beginner', guidedReplies: true,
    mainTitle: 'Split two pieces with a silver',
    start: 'k8/9/4rpg2/9/9/9/P3P4/9/KN7 b S 1',
    goal: 'The silver general is strong on diagonals, including the two behind it. The gold general can guard side by side. Play one example of each.',
    finish: 'Your silver reached behind both pieces, and one stayed within capture range when the other moved.',
    sources: [movement, { title: 'Japan Shogi Association · Splitting silver and other silver tactics', url: 'https://www.shogi.or.jp/column/2016/09/post_6.html' }],
    moves: [
      play('S*4b', 'Find a drop that attacks both the gold and the rook. Look behind the silver as well as in front.', 'From 4b, the silver attacks both 3c and 5c on its backward diagonals. The gold on 3c cannot move diagonally backward to take it.'),
      {
        usi: '5c5d', replyTitle: 'The rook moves away',
        why: 'White saves the rook. The silver’s other backward diagonal still reaches the gold.',
        alternatives: [{
          usi: '3c3d', replyTitle: 'The gold moves away', why: 'White saves the gold instead, which leaves the rook on the other diagonal.',
          continuation: [{
            ...play('4b5c+', 'Use the other backward diagonal to take the remaining target.', 'The silver takes the rook and promotes. It can now guard sideways like a gold.'),
            alternatives: [{ usi: '4b5c', why: 'Taking the rook without promoting wins it too. The silver keeps both of its backward diagonals.' }],
          }],
        }],
      },
      {
        ...play('4b3c+', 'Take the piece White left in place.', 'The silver steps diagonally backward to take the gold. It uses that move before promoting into a piece that moves like a gold.'),
        alternatives: [{
          usi: '4b3c', why: 'Taking the gold works without promoting. The silver keeps both of its backward diagonals.',
        }],
      },
    ],
    variations: [{
      title: 'Use a silver against a knight', start: 'k8/9/9/5p1n1/9/6P1P/9/9/8K b SP 1',
      goal: 'White’s knight could jump to either pawn. Find a square where your silver can cover both of those jumps.',
      finish: 'The silver protected both pawns from the same square. Its backward diagonals let it take back whichever way the knight jumped.',
      moves: [
        play('S*2e', 'Look just in front of White’s knight. Which piece could defend both pawns from there?',
          'The silver on 2e attacks the knight on 2d. It also covers both squares the knight can jump to, using its backward diagonals.'),
        {
          usi: '2d3f', replyTitle: 'The knight jumps inward',
          why: 'White takes the pawn on 3f. The silver can take back along the diagonal it was placed to guard.',
          alternatives: [{
            usi: '2d1f', replyTitle: 'The knight jumps to the edge',
            why: 'White takes the other pawn, on 1f. This is the silver’s other backward diagonal.',
            continuation: [play('2e1f', 'Use the diagonal that covers the edge pawn.', 'The silver takes back at the edge. It can cover both knight jumps from a single square.')],
          }],
        },
        play('2e3f', 'Use the diagonal that covers the inside pawn.', 'The silver takes back. A pawn standing on the same square could never have made this capture.'),
      ],
    }, {
      title: 'Guard a silver from the side with gold', start: 'k8/9/9/9/9/7b1/9/5S3/2KG5 b - 1',
      goal: 'White’s bishop can take the silver. Bring a gold close enough to take back along the row.',
      finish: 'The gold’s sideways step kept the bishop from taking the silver for free.',
      moves: [
        play('6i5h', 'Put the gold next to the silver so it can take back if the bishop captures.', 'The gold on 5h guards the silver on 4h along the same row. A silver could not give that sideways protection.'),
        {
          usi: '2f1e', replyTitle: 'The bishop pulls back', why: 'The silver is defended now, so White keeps the bishop and pulls it back. It stays on the diagonal to 4h. You can develop the silver while keeping the gold close.',
          alternatives: [{
            usi: '2f4h+', replyTitle: 'What if the bishop takes the defended silver?', why: 'A mistake: White takes and promotes anyway. Your gold guards the capture square, so this gives up the bishop for a silver.',
            continuation: [play('5h4h', 'Use the sideways step you set up.', 'The gold takes the promoted bishop. A defended silver can be traded for a more valuable piece here.')],
            finish: 'The bishop took a defended silver, and the gold’s sideways step won it back. That is why White pulled the bishop back instead.',
          }],
        },
        {
          ...play('4h5g', 'Where can the silver advance and stay under the gold’s guard?', 'The silver advances to 5g, which the gold guards from directly behind.'),
          alternatives: [{ usi: '4h4g', why: 'Stepping straight forward to 4g also works. The gold on 5h guards that square diagonally.' }],
        },
      ],
    }],
  },
  {
    id: 'P2', title: 'Pawn and lance (Fu and Kyō)', category: 'piece', level: 'beginner', guidedReplies: true,
    mainTitle: 'Build a threat with a protected pawn',
    start: 'k8/3B5/6s2/9/9/9/9/9/K8 b P 1',
    goal: 'Use a pawn to threaten promotion. Then find out how a lance can attack the full length of a file from a safe distance.',
    finish: 'Your pawn became a tokin, a promoted pawn that can threaten White’s silver from the side.',
    sources: [movement, tactics, { title: 'Japan Shogi Association · Lance tactics and attacking down an open file', url: 'https://www.shogi.or.jp/column/2016/09/_1_2.html' }],
    moves: [
      {
        ...play('P*4d', 'Drop the pawn one step short of promotion where your bishop can take back for it.', 'The bishop on 6b guards 4d. The pawn can advance to 4c next turn and promote.'),
        alternatives: [{
          usi: 'P*8d', why: 'Your bishop guards 8d too, through 7c, and the pawn there is also one step from promotion.',
          continuation: [],
          finish: 'Your pawn on 8d is guarded and one step from promotion. This lesson continues from the drop on 4d, where the tokin would also attack White’s silver.',
        }],
      },
      {
        usi: '9a8a', replyTitle: 'White moves the king', why: 'White spends a turn elsewhere. The promotion square is still open.',
        alternatives: [{
          usi: '3c4d', replyTitle: 'The silver takes the pawn', why: 'White trades away the pawn before it can promote, but the silver lands on your bishop’s diagonal.',
          continuation: [{
            ...play('6b4d+', 'Use the piece that guarded your pawn.', 'The bishop takes the silver and can promote because it started in the far three rows.'),
            alternatives: [{ usi: '6b4d', why: 'Taking without promoting wins the silver too. Promoting also gives the bishop one-square straight moves.' }],
          }],
          finish: 'The supported pawn still did useful work. White’s silver had to give itself up to remove it.',
        }],
      },
      play('4d4c+', 'Use the opening to give the pawn a stronger set of moves.', 'On 4c the pawn promotes to a tokin. An ordinary pawn could only move forward. The tokin can also attack the silver beside it on 3c.'),
    ],
    variations: [{
      title: 'Attack from a distance with the lance', start: '4k3n/7g1/9/9/9/9/6P2/9/4K4 b LP 1',
      goal: 'Attack the knight down an open file. Keep your lance out of reach of the gold.',
      finish: 'The lance attacked the knight from far down the file, so the knight had to jump away. A lance attacks every square up its file until a piece blocks it.',
      moves: [
        {
          ...play('L*1f', 'Use a drop down the open edge file, out of reach of the gold, where the lance stays safe if the knight jumps.',
            'The lance attacks straight forward from 1f to the knight on 1a. That range lets it stay away from the gold on 2b, and the knight’s jumps cannot reach it.'),
          alternatives: ['1d', '1g', '1h', '1i'].map(from => ({
            usi: `L*${from}`,
            why: `The lance can attack 1a from ${from} as well. The gold on 2b can only reach as far down as 1c.`,
            continuation: lanceReplies(from),
          })),
        },
        ...lanceReplies('1f'),
      ],
    }],
  },
  {
    id: 'P3', title: 'Knight and king (Kei and Gyoku)', category: 'piece', level: 'beginner', guidedReplies: true,
    mainTitle: 'Jump to a supported fork',
    start: 'k8/9/4g1s2/3p5/9/4PP3/4N4/9/K8 b - 1',
    goal: 'Find a protected landing square for your knight, then try a position where the king can help its own defenders.',
    finish: 'The knight jumped past its own pawn and had two useful targets. White’s best defence let one target guard the other, so if the gold takes back, the fork has traded your knight for a silver. Its protection on the landing square mattered more than the pieces in between.',
    sources: [movement, forks, { title: 'Japan Shogi Association · Check, blocking and king safety', url: 'https://www.shogi.or.jp/knowledge/shogi/04.php' }],
    moves: [
      play('5g4e', 'Both jumps look useful. Which landing square does your pawn protect?', 'The knight jumps over the intervening row to 4e, where your pawn on 4f guards it. From 4e it attacks the silver on 3c and the gold on 5c.'),
      {
        usi: '5c4c', replyTitle: 'The gold guards the silver', why: 'This is White’s best defence. The gold steps beside the silver so it can take back on 3c. The knight still attacks the silver.',
        alternatives: [{
          usi: '5c5b', replyTitle: 'What if the gold retreats?', why: 'A mistake: White saves the gold but leaves the silver unguarded. The knight can still jump to the other target.',
          continuation: [play('4e3c+', 'Use the jump that still takes a piece, and promote as you land.', 'The knight takes the silver on 3c, and nothing can take it back. Promoting here lets it guard nearby squares that an unpromoted knight could not reach.')],
          finish: 'White left the silver unguarded, so the fork won it outright.',
        }, {
          usi: '3c2b', replyTitle: 'What if the silver retreats?', why: 'A mistake: White saves the silver using its backward diagonal, but the gold remains in reach.',
          continuation: [play('4e5c+', 'Take the other target with the knight’s second jump, and promote as you land.', 'The knight takes the gold. Promotion makes it useful at close range, with no need for another jump here.')],
          finish: 'White pulled the silver back and left the gold in reach, so the fork won the gold.',
        }],
      },
      {
        ...play('4e3c+', 'The gold now guards the silver. Is a knight for the silver still worth it?', 'Take the silver anyway. The gold can take your knight back, but a silver is usually worth a little more than a knight, so the trade is fine for you.'),
        alternatives: [{
          usi: '4e3c', why: 'Taking without promoting makes the same trade. The gold can take back either way.',
        }],
      },
    ],
    variations: [{
      title: 'Use the king to take back safely', start: '8k/9/9/9/1g7/2s6/2S4P1/9/2K6 b - 1',
      goal: 'White’s silver threatens yours. White’s silver is defended, but your silver’s own square can be guarded by the king.',
      finish: 'Your king was close enough to take back without stepping into attack. A king is an active defender when the capture square is safe.',
      moves: [
        {
          ...play('7i7h', 'Stand close enough to defend the silver’s square. First check which squares White’s gold attacks.',
            'The king guards 7g from 7h. White’s gold on 8e guards the silver on 7f and cannot reach 7g.'),
          alternatives: ['6h', '8h'].map(from => ({
            usi: `7i${from}`,
            why: `The king can guard 7g from ${from} as well. The gold on 8e cannot reach either square.`,
            continuation: kingReplies(from),
          })),
        },
        ...kingReplies('7h'),
      ],
    }],
  },
  {
    id: 'P4', title: 'Rook and bishop (Hisha and Kaku)', category: 'piece', level: 'beginner', guidedReplies: true,
    mainTitle: 'Fork a row and a file with the rook',
    start: 'kn7/9/p4g3/4p4/3s5/9/9/9/8K b R 1',
    goal: 'Use a rook on a row and a file, then use a bishop on two diagonals. Both pieces work best here when they can attack from outside capture range.',
    finish: 'The rook threatened two pieces from the intersection of two open lines. When one moved, you could use the other line to take a piece.',
    sources: [movement, forks, tactics],
    moves: [
      {
        ...play('R*4e', 'Find where a row through White’s gold or silver meets a file through the other.',
          'From 4e the rook attacks the gold on 4c on an open file and the silver on 6e across the row. The gold is two steps away.'),
        alternatives: [{
          usi: 'R*6c', why: 'From 6c the rook can attack the same targets. This time the gold is on its row and the silver is on its file.',
          continuation: [
            {
              usi: '6e7d', replyTitle: 'The silver leaves the file', why: 'White moves the silver out of attack. The rook can still reach the gold across the row.',
              alternatives: [{
                usi: '4c3c', replyTitle: 'The gold moves away', why: 'White moves the gold farther away. It is still on the same row, and the silver is also still in reach.',
                continuation: [{
                  ...play('6c3c+', 'Follow the same row to take the gold.', 'The gold moved sideways without leaving the rook’s line. The rook takes it on 3c and promotes.'),
                  alternatives: [{ usi: '6c3c', why: 'Taking the gold without promoting wins it too. Promoting adds one-square diagonal steps.' }],
                }],
                finish: 'The gold stayed on your rook’s row when it moved, so the rook followed that row and took it.',
              }],
            },
            {
              ...play('6c4c+', 'Follow the open row to the remaining target.', 'The rook takes the gold on 4c and promotes. The dragon can use one-square diagonals as well as long straight moves.'),
              alternatives: [{ usi: '6c4c', why: 'Taking the gold without promoting wins it too. Promoting adds one-square diagonal steps.' }],
            },
          ],
        }],
      },
      {
        usi: '6e7d', replyTitle: 'The silver leaves the row', why: 'White moves the silver off the row. The rook can still travel straight to the gold.',
        alternatives: [{
          usi: '4c3c', replyTitle: 'The gold steps off the file', why: 'White saves the gold instead, which leaves the silver on the rook’s row.',
          continuation: [play('4e6e', 'Use the row now that White moved the gold.', 'The rook takes the silver across the row without changing how it moves.')],
        }],
      },
      {
        ...play('4e4c+', 'Take the piece White left on the open file.', 'The rook takes the gold and promotes to a dragon. The dragon keeps its long straight moves and gains one-square diagonal steps.'),
        alternatives: [{ usi: '4e4c', why: 'Taking the gold without promoting wins it too. Promoting adds one-square diagonal steps.' }],
      },
    ],
    variations: [{
      title: 'Fork on two diagonals with the bishop', start: '9/k2g1ppr1/9/9/9/9/P8/9/KN7 b B 1',
      goal: 'Aim at the rook and the gold from a distance. Check where White’s pawns could take a bishop that drops too close.',
      finish: 'The bishop used a diagonal to take a distant target. Promoting it adds one-square straight moves without taking away its diagonals.',
      moves: [
        play('B*4d', 'Look for the point where a diagonal through the rook meets one through the gold.', 'From 4d the bishop sees 2b through 3c and 6b through 5c. White’s pawns can take on 3c or 4c, but neither can reach this drop square.'),
        {
          usi: '2b2a', replyTitle: 'The rook leaves its diagonal', why: 'White saves the rook. The gold remains on the other diagonal.',
          alternatives: [{
            usi: '6b7b', replyTitle: 'What if the gold leaves its diagonal?', why: 'A mistake: White saves the gold, which leaves the more valuable rook on your other diagonal.',
            continuation: [{
              ...play('4d2b+', 'Follow the other diagonal to take the rook.', 'The bishop takes the rook on 2b and promotes. The pawn on 3b cannot take sideways.'),
              alternatives: [{ usi: '4d2b', why: 'Taking the rook without promoting wins it too. The pawn on 3b still cannot take sideways.' }],
            }],
          }],
        },
        {
          ...play('4d6b+', 'Follow the open diagonal to the piece that stayed.', 'The bishop takes the gold and promotes to a horse, which can also step one square straight.'),
          alternatives: [{ usi: '4d6b', why: 'Taking the gold without promoting wins it too. Promoting adds one-square straight moves.' }],
        },
      ],
    }],
  },
];

export const pieceIntros = {
  P1: {
    benefit: 'A silver can attack backward on two diagonals. A gold can defend or take back along a row.',
    watch: 'A silver trades away its backward diagonals when it promotes. Check if it will still need them.',
  },
  P2: {
    benefit: 'A supported pawn can threaten promotion. A lance can support it from far behind on the same file.',
    watch: 'Pawns and lances move forward. Check your landing square and any piece blocking the lance’s path.',
  },
  P3: {
    benefit: 'A knight can jump over pieces. Your king can help defend nearby pieces when its own square is safe.',
    watch: 'A knight cannot jump back, and its landing square can still be attacked.',
  },
  P4: {
    benefit: 'A rook controls straight lines. A bishop controls diagonals. Either can attack two loose pieces at once.',
    watch: 'A piece between attacker and target stops the line. You can often threaten a capture from farther away.',
  },
};
