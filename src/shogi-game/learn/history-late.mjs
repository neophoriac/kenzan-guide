export const lateHistoricalLessons = [
  {
    id: 'H6', title: 'Open a file beside two corner castles', category: 'midgame', level: 'intermediate',
    start: 'ln4snk/2r3gsl/p2p1gbp1/2p1ppp1p/1p7/2PPPPP1P/PPB3SP1/4R1GSL/LN4GNK w - 46',
    goal: 'Both kings sit in opposite corners of the same column, tucked behind guards in a castle called Anaguma. You play Fujii. Sugai has just shifted his rook from the seventh column to the center. How can you open the column he left?',
    finish: 'Both players now have a rook in hand, ready to enter the board on an empty square. Your pawn on 5d made that trade possible. The kings stayed in their castles while the fight shifted from one column to another. Fujii later won the game and retained the title.',
    moves: [
      {
        usi: '7d7e',
        hint: 'Sugai’s rook left a column open to attack. Which pawn could you offer to clear a path for your own rook?',
        why: 'Advance the pawn in front of your rook. Sugai can take it, but your rook would then have a clear path to his pawn. His own rook has left this column.',
      },
      {
        usi: '7f7e',
        hint: 'Sugai accepts the offer and gains a pawn in hand. His rook stays in the center.',
        why: 'Sugai takes your pawn and gains a pawn in hand. His pawn now stands directly in front of your rook, far from the rook he moved to the center.',
      },
      {
        usi: '7b7e',
        hint: 'Look down the column you just opened. Can you recover the pawn and threaten a more valuable piece at the same time?',
        why: 'Take the pawn with your rook. Look down the newly opened column. Your rook now attacks Sugai’s bishop through the empty square between them.',
      },
      { usi: '5f5e', why: 'Sugai answers with a threat of his own. He pushes the center pawn toward yours. His rook stands behind that pawn, ready to join the fight as soon as the column opens.' },
      {
        usi: '7e5e',
        hint: 'Look for a way to trade rooks on the center column. Which piece could you keep in reserve to finish the trade?',
        why: 'Use your rook to take the center pawn on 5e. Your pawn on 5d guards that square and can take back after Sugai’s rook captures. Taking with the pawn first would change the trade.',
      },
      { usi: '5h5e', why: 'Sugai sends his rook straight up the open column to capture yours. He now holds a rook that he can place elsewhere, even if you capture the one on the board.' },
      {
        usi: '5d5e',
        hint: 'Sugai has taken your rook. Look for the piece you kept in reserve that can finish the trade.',
        why: 'Take his rook with the pawn you kept on 5d. You now hold a rook too. On a later turn you can place it on an empty square and attack from a new direction.',
      },
    ],
    historical: {
      players: 'Tatsuya Sugai – Sōta Fujii', event: '8th Eiō, Game 4, second replay · 28 May 2023', learnerSide: 'w',
      sources: [
        { title: 'Official replay, moves 45–52', url: 'http://live.shogi.or.jp/eiou/kifu/8/eiou202305280103.html' },
        { title: 'Japan Shogi Association on the two castles and the pawn break', url: 'https://kifulog.shogi.or.jp/eiou/2023/05/20-c2a0.html' },
      ],
    },
  },
  {
    id: 'H7', title: 'Escape a horse check and turn the attack around', category: 'endgame', level: 'advanced',
    start: 'l5knl/2p1+S1g2/p3+Bp1p1/2P3p1p/1L2sP3/1S4P1P/PPNPK1b2/9/5G2L w RGS2N4Prgp 124',
    goal: 'The players traded bishops early. Nagase now has a horse, a promoted bishop, checking your king along a diagonal. His own king is exposed in the middle. Play Fujii’s escape, then use your silver to support a pawn drop against that king.',
    finish: 'The horse check sent your king to safety while Nagase’s king came under repeated checks. After the game, Nagase pointed to a gold drop on 4b instead of the horse check. That was his analysis. The horse check and your king’s escape were played in the game. Fujii won and held all eight major titles.',
    moves: [
      {
        usi: '3a2b',
        hint: 'Your king is in check along a diagonal. Look toward the edge for a square protected by your gold, with room to escape if Nagase checks again.',
        why: 'Take your king off the horse’s diagonal to 2b. Your gold on 3b guards that square. If Nagase checks again with a silver on 3a, your king still has room to escape to 1b.',
      },
      { usi: 'N*3h', why: 'Nagase uses the turn to defend his exposed king. From 3h his knight guards 4f. Your bishop had threatened to land and promote there, giving check along the diagonal to his king.' },
      {
        usi: 'P*5f',
        hint: 'Nagase’s knight is ready for a bishop attack. Can a piece from your hand give check where your silver can protect it?',
        why: 'Keep your bishop in place. Drop a pawn directly in front of Nagase’s king instead. The pawn gives check, and the silver behind it guards it. The king cannot take the pawn.',
      },
      { usi: '5g6h', why: 'Nagase steps diagonally back out of the pawn’s reach. His king is safe from this check, but the row beside it is open all the way to the far edge.' },
      {
        usi: 'R*9h',
        hint: 'The king has fled to an open row. Can you drop a rook that checks along it from beyond the king’s reach?',
        why: 'Drop the rook on 9h. It checks along the open row from outside the king’s reach. A rook right beside the king on 7h could be captured. A drop on 8h also gives the long-range check and leaves 7h open for the knight to block.',
        alternatives: [{ usi: 'R*8h', why: 'The rook is still outside the king’s reach on 8h. It checks through 7h, where a knight can still block it. Your pawn remains ready for the next check.' }],
      },
      { usi: 'N*7h', why: 'Nagase places his remaining knight between rook and king. That blocks the rook’s straight line and lets his king stay on 6h.' },
      {
        usi: '5f5g+',
        hint: 'The knight has blocked your rook. Can you change how another piece moves so it can check the king diagonally?',
        why: 'Now advance your pawn and promote it. An ordinary pawn could only attack straight ahead. The promoted pawn can also attack one square diagonally forward, giving check to the king on 6h.',
      },
    ],
    historical: {
      players: 'Takuya Nagase – Sōta Fujii', event: '71st Ōza, Game 4 · 11 October 2023', learnerSide: 'w',
      sources: [
        { title: 'Official replay, moves 123–130 · 第71期王座戦五番勝負 第4局 · 主催：日本経済新聞社、日本将棋連盟', url:'http://live.shogi.or.jp/ouza/kifu/71/ouza202310110101.html' },
        { title: 'Professional analysis of the horse check and gold drop', url: 'https://kifulog.shogi.or.jp/ouza/2023/10/post-8041.html' },
        { title: 'Nagase and Fujii on the turning point', url: 'https://kifulog.shogi.or.jp/ouza/2023/10/post-bb10.html' },
      ],
    },
  },
];
