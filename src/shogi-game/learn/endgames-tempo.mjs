const matePreparation = {
  title: 'Japan Shogi Association East Mikawa branch · Preparing for mate',
  url: 'https://higashimikawashibu.jimdofree.com/%E8%A9%B0%E3%81%BF%E3%81%AE%E5%89%8D%E3%81%AE%E6%BA%96%E5%82%99/',
};
const attackSpeed = {
  title: 'Daisuke Nakagawa, International Shogi Forum · Comparing attack speeds',
  url: 'https://isf.shogi.or.jp/en/event/y2021/entry-368.html',
};
const sasakiSaitoRecord = {
  title: 'Japan Shogi Association · 2026 JT Cup semifinal, full game record',
  url: 'https://prtimes.jp/main/html/rd/p/000000232.000044150.html',
};
const sasakiSaitoVideo = {
  title: 'JT Cup · Official Sasaki–Saitō game video',
  url: 'https://www.youtube.com/watch?v=wnCI2zq4D3k',
};
const leftEscape = {
  usi: '7c8b',
  hint: 'Your rook protects the row just in front of the king. Which square on that row lets the promoted pawn check and cover the king’s only sideways exit?',
  why: 'Move the promoted pawn to 8b. It attacks the king diagonally, covers 8a, and is protected by the rook. The king has no square left.',
};

function quietRookReplies(file) {
  const cornerMate = {
    ...leftEscape,
    alternatives: [{
      usi: `${file}b8b+`,
      why: 'A promoted rook on 8b checks diagonally and cuts off the exit along file 8. The promoted pawn protects it on 8b.',
    }],
  };
  const centralMates = [{
    usi: `${file}b7b+`,
    why: 'Promote the rook on 7b. Its new diagonal steps cover both sideways escapes, and the promoted pawn keeps the king from capturing the rook.',
  }];
  if (file <= 5) centralMates.push(
    {
      usi: `${file}b${file}a`,
      why: 'The rook checks along the back row from outside the king’s reach. Your promoted pawn covers all three escapes from 6b to 8b.',
    },
    {
      usi: `${file}b${file}a+`,
      why: 'The promoted rook still checks along the back row. Your promoted pawn covers the adjoining rank, so this also gives mate.',
    },
  );

  const replies = [{
    usi: '8a9a',
    replyTitle: 'The king retreats into the corner',
    why: 'White moves away from the rook and tries to escape into the corner. The edge leaves the king one sideways exit, on 8a.',
  }, cornerMate];
  replies[0].alternatives = [{
    usi: '8c7e',
    replyTitle: 'White jumps the knight',
    why: 'The knight moves toward your side of the board. It has left the king on 8a, so now the check must hit that square and cover both sides of it.',
    continuation: [{
      ...cornerMate,
      hint: 'The king stayed put. Where can your promoted pawn check from directly in front and cover both neighboring back-rank squares?',
      why: 'Move the promoted pawn to 8b, directly in front of the king. It guards both diagonals, and the rook keeps White from capturing it.',
      alternatives: [{
        usi: `${file}b8b+`,
        why: 'The rook checks straight ahead and its promoted diagonal steps cover both exits on the back row. The promoted pawn guards the rook on 8b.',
      }],
    }],
    finish: 'The knight jump left the king where it was. You finished directly in front of it, on the rank the rook was already guarding.',
  }];
  if (file !== 7) replies[0].alternatives.push({
    usi: '8a7a',
    replyTitle: 'The king heads toward the center',
    why: 'White tries the other direction. Your attack must shift with the king and close both sideways exits.',
    continuation: [{
      usi: '7c7b',
      hint: 'The king stepped toward the center. Where can your promoted pawn check from directly in front and cover both neighboring back-rank squares?',
      why: 'Move the promoted pawn directly in front of the king. From 7b it guards both back-row exits on 6a and 8a, and your rook guards 7b.',
      alternatives: centralMates,
    }],
    finish: 'Checkmate. Your rook and promoted pawn covered the king’s escape squares.',
  });
  return replies;
}

function bishopExchange(square) {
  const captureGold = {
    usi: `${square}8h`,
    hint: 'Your king is in check. Use the piece you put in place to deal with a gold drop here.',
    why: 'Take the gold with the bishop. The knight can take back, and then it uses up its jump and lands beside your king.',
  };
  if (square === '3c') captureGold.alternatives = [{
    usi: '3c8h+',
    why: 'Take the gold and promote. Promotion is optional on this move, and the same defence works if the knight takes your promoted bishop.',
  }];
  return [
    captureGold,
    {
      usi: '7f8h+',
      why: 'White jumps to 8h, captures the bishop, and promotes. A knight that arrives on this rank must promote. It now moves like a gold and checks your king.',
    },
    {
      usi: '8i8h',
      hint: 'The promoted knight is checking you at close range. What protects it now?',
      why: 'Take the promoted knight with your king. The attacker’s gold is gone, leaving the knight undefended.',
    },
  ];
}

const knightPromotion = {
  usi: '7f6h+',
  replyTitle: 'White promotes away from your king',
  why: 'White improves the knight but gives you a full turn. The diagonal from your bishop to 2b is still clear.',
  continuation: [{
    usi: 'G*2b',
    hint: 'There is no check to answer. Look for the drop your bishop prepared next to White’s king.',
    why: 'Put the gold on 2b. It attacks the king and both squares to either side of it. Your bishop protects the gold from capture.',
  }],
  finish: 'You gave mate before White could turn the promoted knight into a new threat. Because White did not give check or stop your threat, you had time to finish.',
};

function bishopReplies(square) {
  const alternatives = [knightPromotion];
  if (square !== '3c') alternatives.unshift({
    usi: 'G*3c',
    replyTitle: 'White blocks the attacking diagonal',
    why: 'The gold interrupts your bishop’s line to 2b. Your own gold would no longer be safe there.',
    continuation: [{
      usi: `${square}3c+`,
      hint: 'Can the bishop remove the blocker from a square that still guards your original drop?',
      why: 'Take the gold on 3c. The bishop can still guard 2b from here, and promoting adds a short sideways move. White’s gold is now in your hand.',
      alternatives: [{
        usi: `${square}3c`,
        why: 'Taking the gold without promoting also reopens the diagonal to 2b. Your bishop still has the same diagonal reach.',
      }],
    }],
    finish: 'White used a gold to block your bishop. You gained that gold in hand and restored the mating threat. It is White’s turn to respond.',
  });
  return [
    {
      usi: 'G*8h',
      replyTitle: 'White drops the gold with check',
      why: 'White goes ahead with the same attack. The knight still protects the checking gold, so your king cannot take it.',
      alternatives,
    },
    ...bishopExchange(square),
  ];
}

export const tempoEndgames = [
  {
    id: 'E16',
    title: 'Set an unavoidable mate (Hisshi)',
    category: 'endgame',
    level: 'intermediate',
    guidedReplies: true,
    mainTitle: 'Hisshi practice position',
    start: '1k7/9/1n+P6/9/9/9/9/9/7K1 b R 1',
    goal: 'Keep your rook in line with the squares your promoted pawn can reach, and give White a turn. Can you arrange a mate against every escape?',
    finish: 'You left White a turn but no way out. Shogi players call an unavoidable threat of mate hisshi. Here, every legal defence leaves a mate in one.',
    sources: [matePreparation],
    moves: [
      {
        usi: 'R*5b',
        hint: 'An early check from directly in front of the king gives it room to run. Find a quiet, safe rook drop that guards all three squares directly ahead of your promoted pawn.',
        why: 'Drop the rook on the second rank, for example on 5b. It guards all three squares your promoted pawn can reach on the rank ahead of it. An immediate check from 8b lets the king slip to 9a, where you have no mate next turn. A rook on 9b would be within reach of the king.',
        alternatives: [1, 2, 3, 4, 6, 7].map(file => ({
          usi: `R*${file}b`,
          why: file === 7
            ? 'The rook controls the second rank here too. It also attacks the back rank on file 7, so White cannot escape in that direction.'
            : 'From here, the rook still guards the squares that the promoted pawn can use to follow the king.',
          continuation: quietRookReplies(file),
        })),
      },
      ...quietRookReplies(5),
    ],
  },
  {
    id: 'E17',
    title: 'Stop their mate and threaten yours',
    category: 'endgame',
    level: 'intermediate',
    guidedReplies: true,
    mainTitle: 'Attack and defence practice position',
    start: '7k1/9/9/9/9/2n6/9/9/1K7 b BGg 1',
    goal: 'White could mate you with a gold dropped in front of your king, where the knight protects it. Find a bishop drop that answers that threat and helps you threaten mate at the other end.',
    finish: 'The same bishop guarded your king and supported your attack. White spent its gold and knight, and your king removed the last attacker.',
    sources: [attackSpeed, matePreparation],
    moves: [
      {
        usi: 'B*7g',
        hint: 'Trace the diagonal between the square White wants for its gold and the square you want for yours. Can you drop the bishop safely and guard both squares?',
        why: 'Put the bishop on the diagonal it shares with both targets. From 7g it can take a gold dropped on 8h and it protects 2b for your own gold. Watch how White responds.',
        alternatives: ['3c', '4d', '5e', '6f', '9i'].map(square => ({
          usi: `B*${square}`,
          why: 'The bishop can see both drop squares from here too. Your king has an answer to the gold attack, and your own gold has a protected landing square.',
          continuation: bishopReplies(square),
        })),
      },
      ...bishopReplies('7g'),
    ],
  },
  {
    id: 'E18',
    title: 'Use checks to gain time',
    category: 'endgame',
    level: 'advanced',
    guidedReplies: true,
    start: 'lr5nl/6g2/3k3pp/3ppp1n1/pp2G3P/2p3B2/PP1P1Ps1K/3+n1s3/LN5RL b B2S2P2g3p 101',
    goal: 'Play as Yūki Sasaki at move 101. If White had the turn, it could force mate with two gold drops on the edge. Give checks to buy time and look for a move that helps your king as well.',
    finish: 'Sasaki captured the rook and Saitō resigned. The bishop on 5b still guards the edge of the board, so White can no longer complete the two-gold mate it threatened at the start.',
    historical: {
      players: 'Yūki Sasaki – Shintarō Saitō',
      event: '47th JT Cup semifinal · 26 September 2026',
      learnerSide: 'b',
      sources: [sasakiSaitoRecord, sasakiSaitoVideo],
    },
    moves: [
      {
        usi: '3f5d',
        hint: 'White’s first gold drop would leave you one retreat and set up the second drop for mate. For now, force White to answer a check. Can your bishop take a pawn and attack the king in the same move?',
        why: 'Take the pawn on 5d. The bishop attacks the king on 6c diagonally, so White has to move its king before it can use either gold in hand.',
      },
      {
        usi: '6c7c',
        why: 'Saitō moves sideways to 7c, out of the bishop’s attack. Both golds are still in hand, and the threat to your king remains.',
      },
      {
        usi: 'P*7d',
        hint: 'You need another check. Can a pawn from your hand make White choose between taking it and moving the king away?',
        why: 'Put a pawn in front of the king on 7d. The king can take this pawn, so the drop is a legal check. Its purpose is to draw the king toward you while keeping White busy.',
      },
      {
        usi: '7c7d',
        why: 'Saitō takes the pawn. The king is one row nearer, opening a diagonal from your hand toward the king that can also run back toward your own edge.',
      },
      {
        usi: 'B*5b',
        hint: 'Look for a bishop drop that checks and, in the opposite direction, can reach the square White wants for the first gold.',
        why: 'Drop the bishop on 5b. In one direction it checks the king on 7d. In the other it guards 1f, so if White later drops the gold there your bishop can take it.',
      },
      {
        usi: '7d8d',
        replyTitle: 'Recorded · The king escapes to 8d',
        why: 'Saitō steps away from the bishop’s diagonal. Your new bishop still guards 1f, so the original gold drop can no longer force mate.',
        alternatives: [{
          usi: 'G*6c',
          replyTitle: 'Practice · Block with a gold',
          why: 'In this practice line, White can stop the check by placing one of its two golds between the bishop and king. Can you take it while keeping the bishop at 5b on guard?',
          continuation: [{
            usi: '5d6c+',
            hint: 'Two bishops can reach the blocking gold. Use the one whose move lets the other keep guarding the edge.',
            why: 'Take the gold with the bishop from 5d. Promoting closes another king escape on 7c. The bishop on 5b stays ready to take a gold dropped on 1f.',
            alternatives: [{
              usi: '5d6c',
              why: 'The capture still gives check and leaves the 5b bishop in place. Without promoting, you give White the extra escape on 7c.',
            }],
          }],
          finish: 'In this practice line, you won the blocking gold and kept the bishop on guard. The recorded game continued with the king stepping to 8d.',
        }],
      },
      {
        usi: '5d8a+',
        hint: 'The threat to your king is covered for now. Look for a major piece on the first bishop’s diagonal.',
        why: 'Take the rook on 8a and promote. A promoted bishop is called a horse. You can spend this turn on the capture because the other bishop is ready to answer a gold drop at 1f.',
        alternatives: [{
          usi: '5d8a',
          why: 'Taking the rook without promoting also leaves the bishop on 5b guarding the edge. Sasaki promoted in the game and his bishop gained a one-square move in each straight direction.',
          finish: 'You captured the rook and kept the defense in place. In the game, Sasaki promoted on this square and Saitō resigned.',
        }],
      },
    ],
  },
];
