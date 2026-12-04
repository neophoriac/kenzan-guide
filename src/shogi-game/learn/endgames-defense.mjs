// E12 begins from a recorded game. E13–E15 use original reduced boards.
export const defenseEndgames = [
  {
    id: 'E12',
    title: 'Tanigawa’s king escape keeps the attack alive',
    category: 'endgame',
    level: 'advanced',
    guidedReplies: true,
    start: '1n2+B+P2l/lpkr5/2sp1p3/PgP2g3/2pPp1ppp/1g2S4/1P3PSPP/2K1r1G2/LN5NL b BSNPp 113',
    goal: 'Get out of the rook check while keeping the knight in hand for an attack on Nakahara’s king.',
    finish: 'You followed the game through Tanigawa’s first check after the escape. The knight stayed in hand. Tanigawa used it later to join the attack.',
    historical: {
      players: 'Koji Tanigawa vs Makoto Nakahara',
      event: '46th Meijin title match, game 4 (1988)',
      learnerSide: 'b',
      sources: [{ title: 'Koji Tanigawa, Lightning Speed Endgame Technique, chapter 3-5', url: 'https://www2.teu.ac.jp/gamelab/shogi/TANIGAWABOOK/chapter16.html' }],
    },
    moves: [
      {
        usi: '7h6i',
        hint: 'Get off the rook’s row without spending a piece from your hand. Look at what happens if the rook takes your silver and promotes. Which king step stays out of that next check?',
        why: 'Step to 6i. It gets you off the rook’s row and threatens the unguarded rook. From 6g you would also threaten it, but after taking the silver the promoted rook would check you diagonally. From 6i you keep the knight in hand and can attack immediately.',
      },
      {
        usi: '5h5f+',
        replyTitle: 'Recorded game · Take the silver',
        why: 'Nakahara takes the silver and promotes his rook. The capture does not check your king, so you have a turn to renew your attack.',
        alternatives: [{
          usi: '5h3h+',
          replyTitle: 'Analysis · Take the gold',
          why: 'Tanigawa also considers the capture on 3h. The promoted rook takes your gold, and your king on 6i is still out of check. Try the same immediate check against White.',
          continuation: [{
            usi: '7d7c+',
            hint: 'Your knight is still in hand. Can a pawn already on the board give check first?',
            why: 'Push the pawn to 7c and promote. It checks the king on 7b and its new sideways move cuts off the escape to 8c. This continuation illustrates the idea after the alternative capture.',
          }],
          finish: 'Taking the gold gave White a different piece in hand, and the same pawn check was still available. This practice line stops at the point where you win back a turn to attack.',
        }],
      },
      {
        usi: '7d7c+',
        hint: 'Look for a check near White’s king. A pawn already in place can attack by promoting.',
        why: 'Promote the pawn on 7c. It checks the king on 7b and can move sideways to cover the escape to 8c. The knight you saved is still available when you need another attacker.',
      },
    ],
  },
  {
    id: 'E13',
    title: 'Escape the mating net before the check',
    category: 'endgame',
    level: 'beginner',
    guidedReplies: true,
    start: '7gk/9/9/9/8P/4R4/2s1P4/9/K8 b Pg 1',
    goal: 'White can drop a gold beside your king. Move early enough to give the king a way out.',
    finish: 'Your king left the corner before the gold arrived, so the drop on 8h no longer mates. White kept the gold in hand.',
    sources: [
      { title: 'Japan Shogi Association Eastern Mikawa branch on escaping before the king is forced to move', url: 'https://higashimikawashibu.jimdofree.com/%E6%A0%BC%E8%A8%80/' },
      { title: 'Daisuke Nakagawa’s endgame lesson for the International Shogi Forum', url: 'https://isf.shogi.or.jp/en/event/y2021/entry-368.html' },
    ],
    moves: [
      {
        usi: '9i9h',
        hint: 'Picture a gold on the square guarded by the silver, diagonally next to your king. Which way could you make space to run before the gold appears?',
        why: 'Move up the edge to 9h. If the gold then drops on 8h, your king can continue to 9g. Moving sideways along the back row to 8i leaves your king in the gold’s reach with no escape.',
      },
      {
        usi: '1a1b',
        replyTitle: 'Keep the gold in hand',
        why: 'With your king on 9h, a gold on 8h would no longer mate, so White keeps the gold in hand and moves its own king.',
        alternatives: [{
          usi: 'G*8h',
          replyTitle: 'What if White drops a gold next to the king?',
          why: 'White drops the gold anyway. It gives check from beside your king, and the silver guards it. Like every gold, it can’t step diagonally backward.',
          continuation: [{
            usi: '9h9g',
            hint: 'Keep following the edge until you get beyond the squares the gold attacks.',
            why: 'Step to 9g. From 8h the gold cannot attack diagonally backward, and the silver is too far away. This square was one step from 9h and two steps from the starting corner.',
          }],
          finish: 'The king already stood one square up the edge when the gold arrived. That made the next square on the edge reachable in one move.',
        }],
      },
    ],
  },
  {
    id: 'E14',
    title: 'Block a check and check back',
    category: 'endgame',
    level: 'intermediate',
    guidedReplies: true,
    start: '9/4r4/9/9/9/9/9/7k1/4K4 b R 1',
    goal: 'Stop the rook’s check with a drop that also makes White answer a check.',
    finish: 'Your rook served as both a shield and an attacker. Taking the shield let your king capture White’s rook.',
    sources: [
      { title: 'Japan Shogi Association on ways to answer a check', url: 'https://www.shogi.or.jp/knowledge/shogi/04.php' },
      { title: 'Koji Tanigawa on using checks to escape a mating threat', url: 'https://www2.teu.ac.jp/gamelab/shogi/TANIGAWABOOK/chapter12.html' },
    ],
    moves: [
      {
        usi: 'R*5h',
        hint: 'Your rook can block on several squares. Find the one that puts it on the same row as the other king.',
        why: 'Drop your rook on 5h. It cuts off the check along the fifth file, and from 5h it attacks White’s king across the h row. This is a countercheck, a check that also gets your own king out of check.',
      },
      {
        usi: '5b5h+',
        replyTitle: 'Capture the blocking rook',
        why: 'White takes your rook and promotes. That gets White out of check and puts your own king in check again.',
        alternatives: [{
          usi: '2h3i',
          replyTitle: 'Move the king out of the way',
          why: 'White steps off the h row. The checking rook on 5b is still on the same file as your rook.',
          continuation: [{
            usi: '5h5b+',
            hint: 'The king moved instead of taking. Look straight up the file where you blocked.',
            why: 'Take the opposing rook and promote. You get a rook in hand and your own rook stays on the board.',
            alternatives: [{
              usi: '5h5b',
              why: 'Capturing without promoting also removes the threat and wins the rook. Promotion would give your rook an extra one-square diagonal move in each direction.',
            }],
          }],
          finish: 'The countercheck forced White’s king to dodge or White’s rook to capture. When the king moved, you could win the attacking rook without trading your own.',
        }],
      },
      {
        usi: '5i5h',
        hint: 'White’s promoted rook is right next to your king. Check who guards it before deciding whether to take it.',
        why: 'Capture with your king. White’s king is too far away to guard the rook on 5h. The rooks are exchanged, leaving each of you with a rook in hand.',
      },
    ],
  },
  {
    id: 'E15',
    title: 'Cover two gold drops with a horse',
    category: 'endgame',
    level: 'advanced',
    guidedReplies: true,
    start: '8k/9/9/4+B4/9/9/s8/9/K8 b g 1',
    goal: 'A gold drop on 8h, protected by White’s silver, would mate. Bring your promoted bishop back to stop it while still covering 9h.',
    finish: 'From 8g your horse could defend either drop square. In the eighth-file line, you traded it for a gold and silver and cleared the immediate threat.',
    sources: [
      { title: 'Japan Shogi Association on the promoted bishop’s movement', url: 'https://www.shogi.or.jp/knowledge/shogi/03.php' },
      { title: 'Japan Shogi Association Eastern Mikawa branch on bringing the horse back to defend', url: 'https://higashimikawashibu.jimdofree.com/%E6%A0%BC%E8%A8%80/' },
    ],
    moves: [
      {
        usi: '5d8g',
        hint: 'White’s silver supports both nearby gold drops. A horse can move diagonally like a bishop and take a one-square step straight ahead, back or sideways. Find a retreat that puts both moves to work.',
        why: 'Pull the horse back to 8g. It covers 8h with its one-square step and 9h by using its bishop diagonal. Stopping earlier on 7f would cover 9h and leave 8h open for mate.',
        alternatives: [{
          usi: '5d9h',
          why: 'Standing on 9h prevents a gold drop there. Your horse can still step sideways to capture a gold on 8h. White’s silver can take the horse directly from here.',
          continuation: [
            { usi: '9g9h+', why: 'White exchanges the silver for your horse and promotes. White keeps the gold in hand for later.' },
            {
              usi: '9i9h',
              hint: 'The promoted silver checks from right in front of your king. Can any White piece on the board protect it?',
              why: 'Take the promoted silver with your king. You stopped the immediate attack, at the cost of trading a horse for a silver. The gold is still in White’s hand.',
            },
          ],
          finish: 'Occupying the edge square also stopped the gold drops. From 8g, your horse can cover both squares from outside the silver’s reach.',
        }],
      },
      {
        usi: 'G*8h',
        replyTitle: 'Drop on the eighth file',
        why: 'White drops diagonally next to your king. The silver guards 8h, so taking the gold directly with your king would be illegal.',
        alternatives: [{
          usi: 'G*9h',
          replyTitle: 'Drop on the edge',
          why: 'White drops straight in front of your king. The silver also guards this gold, so use the other move your horse covers.',
          continuation: [
            {
              usi: '8g9h',
              hint: 'Follow the diagonal from your horse to the edge square.',
              why: 'Capture the gold using the bishop’s diagonal move. The horse removes the check and can be exchanged for the silver if it takes.',
            },
            { usi: '9g9h+', why: 'White’s silver takes the horse straight ahead and promotes. The promoted silver checks from right in front of your king.' },
            {
              usi: '9i9h',
              hint: 'Check whether White has another board piece close enough to guard the promoted silver.',
              why: 'Take the promoted silver with your king. White has no piece guarding it, so the two attackers are now out of your camp.',
            },
          ],
          finish: 'The horse’s diagonal covered the edge, and its short step covered the other drop. That mix of moves makes it a strong piece to bring back when the king needs help.',
        }],
      },
      {
        usi: '8g8h',
        hint: 'A regular bishop could not take straight back along the file. Use what your horse gains from promotion.',
        why: 'Take the gold with the horse’s one-square step. Even though the silver guards the gold, White has to spend another turn to capture the horse.',
      },
      { usi: '9g8h+', why: 'White’s silver takes the horse diagonally forward and promotes. The promoted silver gives check, but nothing guards it now.' },
      {
        usi: '9i8h',
        hint: 'The last attacker is within the king’s reach. Is it still guarded?',
        why: 'Take the promoted silver with your king. The gold and silver are now in your hand, and the immediate attack is over.',
      },
    ],
  },
];

