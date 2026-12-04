const prepareGoldDrop = {
  usi: '4d4c',
  hint: 'Picture the gold checking from directly in front of the king. Where can your silver move so the king cannot capture that gold?',
  why: 'The gold needs a guard on 5b, directly in front of the king. Try moving the silver to 4c. From there it guards 5b diagonally. Moving to 3c would leave the silver too far away.',
  alternatives: [
    { usi: '4d4c+', why: 'The silver also guards 5b if you promote on 4c. A promoted silver moves like a gold, and a gold can still step diagonally forward to 5b.' },
  ],
};
const prepareFromCenter = 'From 5c the silver guards 5b straight ahead. It also covers 4b and 6b, so the king has to escape along the back row. If it does, the gold can follow with mate on the square directly in front of it.';
const checkAlongEdge = {
  usi: 'L*1e',
  hint: 'The lance can check from anywhere along a clear column. Look for a drop far enough from the king that it cannot capture the lance.',
  why: 'Try dropping the lance on 1e. It attacks along the edge, and the king is too far away to take it. An adjacent drop on 1c lets the king capture it. Your silver covers 2b, leaving the king two diagonal escapes. A gold on 2b first also mates, since the king’s only exit is then 1c and the lance follows, but holding the gold lets it answer either escape.',
  alternatives: ['1d', '1f', '1g', '1h', '1i'].map(square => ({
    usi: `L*${square}`,
    why: 'The lance checks along the edge from outside the king’s reach. With 2b covered by your silver, White still has the same two escapes, 2a and 2c.',
  })),
};
const kingComesForward = {
  usi: '1b2c',
  replyTitle: 'The king moves toward you',
  why: 'White comes diagonally toward your side. Your silver cannot move sideways, so the king can stand right beside it. Look for a square the silver guards diagonally behind itself.',
  continuation: [{
    usi: 'G*2d',
    hint: 'Your silver protects a square directly in front of the king. Can the gold check from there and cover the remaining exits?',
    why: 'Put the gold on 2d, directly in front of the king, where your silver guards it. A gold on 3b would have to attack diagonally backward to reach the king on 2c. From 2d, your gold can check and cover the nearby exits.',
  }],
  finish: 'The king came toward you, so your gold had to follow it. The silver stops the king from taking the gold, and the lance still seals off the edge.',
};

export const endgameLessons = [
  {
    id: 'E1',
    title: 'Trap the king with a gold',
    category: 'endgame',
    level: 'beginner',
    start: '4k4/9/5S3/9/9/9/9/9/1K7 b G 1',
    goal: 'White’s king is against the edge. Find the square where your gold can surround it and your silver can guard the gold.',
    finish: 'That is checkmate. The king is under attack and White has no move that can save it. A gold directly in front of the king is a pattern worth remembering.',
    moves: [
      {
        usi: 'G*5b',
        hint: 'A gold can attack both of the king’s sideways exits at once. Can you find a drop that does this while the silver guards the gold?',
        why: 'Place the gold from your hand on 5b, right in front of the king. That is called a drop. Your silver guards the gold, and the gold covers both sides of the king. A gold one square over on 4b would give check too, but the king could run to 6a.',
      },
    ],
  },
  {
    id: 'E2',
    title: 'Block a rook with a defended piece',
    category: 'endgame',
    level: 'beginner',
    start: '7k1/9/9/9/1r7/9/9/P1P6/LKG6 b S 1',
    goal: 'A rook attacks your king along an open column. Look for a place to block where a second defender can take the rook if it comes closer.',
    finish: 'Your block was defended, so taking it would have cost White the rook. White kept the rook and moved it off the column.',
    moves: [
      {
        usi: 'S*8h',
        hint: 'Where can your silver block the rook’s column on a square you can defend? Could one of your pieces take the rook if it captures the blocker?',
        why: 'Block the rook with your silver on 8h, one square in front of your king. Your gold and king can both take back on 8h. A block farther up on 8g leaves the silver beyond the reach of both defenders.',
        alternatives: [
          {
            usi: '7i8h',
            why: 'Your gold can block on 8h too. From the square behind it, your king can capture the rook if it takes the gold, and your silver stays in hand.',
            continuation: [
              { usi: '8e4e', why: 'White keeps the rook and swings it to the fourth column. Taking the gold would only lose the rook to your king.' },
            ],
            finish: 'Your king defended the gold’s block, so White kept the rook. Blocking with the gold also keeps the silver in your hand.',
          },
        ],
      },
      {
        usi: '8e4e', replyTitle: 'The rook moves away',
        why: 'Taking the silver would cost White the rook, so White keeps it and swings it to the fourth column.',
        alternatives: [{
          usi: '8e8h+', replyTitle: 'What if the rook takes the silver?',
          why: 'A mistake: White tries to break through by taking the silver. The rook promotes to a dragon and attacks your king again, but it has landed within reach of your defenders.',
          continuation: [{
            usi: '7i8h',
            hint: 'The promoted rook is in range of your defenders. Can you remove it in one move?',
            why: 'Take the dragon with your gold. The silver drew the rook close enough for a short-range piece to capture it.',
            alternatives: [
              { usi: '8i8h', why: 'Your king can take the dragon itself. White has no piece guarding it, so stepping forward to capture is safe.' },
            ],
          }],
          finish: 'Your king is safe, and the captured rook is yours to play from your hand on a later turn.',
        }],
      },
    ],
  },
  {
    id: 'E3',
    title: 'Prepare a mate one move ahead',
    category: 'endgame',
    level: 'intermediate',
    start: '4k4/9/p8/5S3/9/9/9/9/1K7 b G 1',
    goal: 'You want to drop a gold directly in front of White’s king. For now the king could take it. Find a way to guard the landing square first.',
    finish: 'Moving the silver created a mating threat, called tsumero. Before deciding whether a threat forces a mate, look at all the king’s possible replies.',
    moves: [
      {
        ...prepareGoldDrop,
        alternatives: [
          ...prepareGoldDrop.alternatives,
          { usi: '4d5c', why: 'The silver on 5c protects 5b and covers both diagonal exits, 4b and 6b.', finish: prepareFromCenter },
          { usi: '4d5c+', why: 'On 5c a promoted silver still protects 5b, 4b, and 6b. White’s king can only move sideways along the back row.', finish: prepareFromCenter },
        ],
      },
      { usi: '9c9d', why: 'White advances a distant pawn. This leaves the king in place and gives you the turn you need. A defender who spotted your plan could have moved the king away.' },
      {
        usi: 'G*5b',
        hint: 'White’s king stayed put. Find the gold drop your silver just made safe, and check that it covers both sideways escapes.',
        why: 'Drop the gold on 5b, directly in front of the king. It checks and covers the exits on both sides. A gold dropped off to one side would leave an exit open. The silver now guards 5b if the king tries to take it.',
      },
    ],
    variations: [
      {
        title: 'The king escapes early',
        finish: 'White has answered the threat. From here you have no move that gives immediate mate. Before committing a piece from your hand, check where the king can run.',
        moves: [
          prepareGoldDrop,
          { usi: '5a6b', why: 'White spots your plan and steps away from the back row. If you still drop the gold on 5b, the king can run another step toward the center, to 6c.' },
        ],
      },
    ],
  },
  {
    id: 'E4',
    title: 'Follow the king’s escape',
    category: 'endgame',
    level: 'intermediate',
    start: '9/8k/6S2/9/9/9/9/9/1K7 b GL 1',
    goal: 'Use a lance to drive the king off the edge column. Keep your gold in hand until you know which escape square the king chooses.',
    finish: 'The king had two escapes from the lance. If it had chosen 2c, a gold on 2d would have finished instead. Your silver guards both possible landing squares for the gold.',
    moves: [
      checkAlongEdge,
      {
        usi: '1b2a',
        replyTitle: 'The king retreats to the back row',
        why: 'White runs diagonally to the back row and gets out of the lance’s reach. The edge now helps you because the king has no room to retreat farther.',
        alternatives: [kingComesForward],
      },
      {
        usi: 'G*3b',
        hint: 'The lance covers the edge. Can you give check with a gold your silver guards and cut off the king’s escape toward the center?',
        why: 'On 3b the gold checks diagonally and your silver guards it. The gold covers 3a and 2b while the lance cuts off the edge. A drop directly in front on 2b also works because your silver guards that square too.',
        alternatives: [
          { usi: 'G*2b', why: 'This gold also gives mate. It attacks the king straight ahead and covers both sides of the back row. Your silver guards the gold on 2b.' },
        ],
      },
    ],
    variations: [
      {
        title: 'The king escapes toward your side',
        finish: kingComesForward.finish,
        moves: [checkAlongEdge, kingComesForward, ...kingComesForward.continuation],
      },
    ],
  },
  {
    id: 'E5',
    title: 'Finish the chase with a promoted bishop',
    category: 'endgame',
    level: 'advanced',
    start: '6k2/9/1p4B2/9/9/9/9/9/1K7 b GL 1',
    goal: 'Give the king one escape at a time. Keep track of your bishop as the king approaches the corner. Promoting it will give you a new way to attack.',
    finish: 'Each check left White just one escape until the last. The bishop’s new sideways step delivered mate, and the lance protected it from capture.',
    moves: [
      {
        usi: 'G*4b',
        hint: 'Find a gold drop that checks, stays within the bishop’s protection, and closes the king’s escape toward the center.',
        why: 'Drop the gold on 4b, where your bishop can protect it. The gold checks and covers 3b, the king’s exit toward the center. A gold on 4a would let the king step to 3b.',
      },
      { usi: '3a2a', why: 'White slides along the back row. Your bishop guards the gold and also covers 2b, so the king cannot capture the attacker or step forward to safety.' },
      {
        usi: 'L*2c',
        hint: 'A lance can check up the king’s column. Trace the bishop’s diagonal to the corner and leave that path open when you drop the lance.',
        why: 'Drop the lance on 2c, leaving 2b empty. From there it checks up the column while your bishop covers the corner along the diagonal through 2b. A lance on 2b would block that diagonal and let the king reach 1a.',
        alternatives: ['2d', '2e', '2f', '2g', '2h', '2i'].map(square => ({
          usi: `L*${square}`,
          why: 'Your lance checks up the column and leaves 2b free. The bishop still covers 1a, so White has to move to 1b.',
        })),
      },
      { usi: '2a1b', why: 'White steps diagonally onto the edge. The lance keeps the king off its old column and the bishop covers the corner square. This is White’s last escape.' },
      {
        usi: '3c2b+',
        hint: 'Where could your lance guard the bishop? From that square, think about which version of the bishop can attack a king at its side.',
        why: 'Move the bishop to 2b and promote it. Your lance guards 2b, and a promoted bishop, called a horse, attacks one square sideways from there. The king on 1b is directly beside it, so an ordinary bishop would miss.',
      },
    ],
  },
  {
    id: 'E6',
    title: 'Remove the support behind a mating threat',
    category: 'endgame',
    level: 'advanced',
    start: '7k1/9/9/9/9/9/P2s5/9/3RK4 b g 1',
    goal: 'White has a gold in hand and a silver guarding the square in front of your king. Use the rook to remove the silver before the gold lands.',
    finish: 'You stopped the immediate mate by taking away the piece that protected the gold’s landing square. Look for that defender whenever a drop threatens your king.',
    moves: [
      {
        usi: '6i6g',
        hint: 'Find the piece that would guard White’s gold drop. Can your rook remove that defender?',
        why: 'Take the silver on 6g. It guards 5h, where White could drop a gold in front of your king. Once the silver is gone, your king can take the gold. Stopping the rook on 6h instead would put it right in front of the silver, which could take it with check.',
      },
      {
        usi: '2a2b', replyTitle: 'Keep the gold in hand',
        why: 'Without the silver, a gold on 5h would only be captured, so White keeps it in hand and moves the king.',
        alternatives: [{
          usi: 'G*5h', replyTitle: 'What if White drops the gold anyway?',
          why: 'A mistake: White tries the planned gold drop anyway. It still attacks your king, but the silver that would have guarded the gold is gone.',
          continuation: [{
            usi: '5i5h',
            hint: 'The gold has given check. Look for anything that still guards its square before deciding how to answer.',
            why: 'Take the gold with your king. It is safe to capture an attacking piece when no enemy piece guards the square it stands on.',
          }],
          finish: 'Without the silver behind it, the gold drop only gave your king a free piece.',
        }],
      },
    ],
  },
  {
    id: 'E7',
    title: 'Deliver mate with a pawn push',
    category: 'endgame',
    level: 'intermediate',
    start: '6G1k/9/7SP/9/9/9/9/9/1K7 b - 1',
    goal: 'The king is in the corner. Your silver and gold already guard the ways out. Find the piece on the board that can give the final check.',
    finish: 'Shogi allows a pawn already on the board to move forward and give immediate mate. Dropping a pawn from your hand to give immediate mate is illegal.',
    moves: [
      {
        usi: '1c1b',
        hint: 'The king’s exits are already covered. Look for a way to give check with a piece that one of your other pieces can protect.',
        why: 'Push the pawn to 1b, directly in front of the king. It checks from there, and your silver protects it and covers 2b. Your gold covers 2a, the last exit along the back row.',
        alternatives: [
          { usi: '1c1b+', why: 'Your pawn can also promote as it advances. It still attacks the king straight ahead, and the silver protects it from capture.' },
          {
            usi: '2c1b+',
            why: 'Your silver can also mate on 1b if it promotes. The pawn guards it and your gold covers 2a. Promotion gives it the sideways step that covers 2b. An ordinary silver leaves that exit open.',
            finish: 'Your promoted silver trapped the king. Try the pawn push to 1b to see the lesson’s other pattern. A pawn on the board can advance to give immediate mate. A pawn drop that gives immediate mate is illegal.',
          },
        ],
      },
    ],
  },
];
