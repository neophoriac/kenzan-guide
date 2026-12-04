export const attackMiddlegames = [
  {
    id: 'M13', title: 'A distant bishop drop (Tōmi no kaku)', category: 'midgame', level: 'advanced',
    guidedReplies: true,
    start: 'ln1g2knl/1r3sg2/pp1s1p+bp1/3p2p2/1PS1p3p/2R1P4/P1NP1PPPP/2G3SK1/L4G1NL b BPp 37',
    goal: 'You play Sato. Drop a bishop far from the fight to pressure a loose silver, then see how Itodani’s defense changes what you can take.',
    finish: 'In the game the bishop kept pressure on 6c while the rook and silver worked on file 7. Sato continued by aiming for pawn promotion. Itodani had his own pawn about to promote and went on to win.',
    moves: [
      {
        usi: 'B*3f',
        hint: 'Look for an unguarded silver. Can you attack it from a distance while keeping your bishop away from the fighting on file 7?',
        why: 'Drop your bishop on 3f. It sees the silver on 6c along the open diagonal through 4e and 5d. The rook on 8b cannot take the bishop if you capture the silver next.',
      },
      {
        usi: '8b6b', replyTitle: 'Recorded · Guard the silver with the rook',
        why: 'Itodani brings his rook behind the silver. Now capturing the silver with your bishop would expose it to a rook recapture.',
        alternatives: [{
          usi: '5e5f', replyTitle: 'Practice · Push the center pawn instead',
          why: 'In this practice line Itodani pushes the center pawn immediately. It takes your pawn and threatens promotion, but the rook stays away from the silver.',
          continuation: [{
            usi: '3f6c+',
            hint: 'The rook stayed on its old file. Check whether the silver can still be taken safely, and see what happens when your bishop enters the far three ranks.',
            why: 'Take the silver and promote. The rook is still on 8b and has no line to 6c. Your bishop has become a horse and gained one-square straight moves.',
            alternatives: [{ usi: '3f6c', why: 'Taking without promoting wins the silver too. Promoting would add one-square straight moves.' }],
          }],
          finish: 'The distant drop wins the unguarded silver in this practice line. Before continuing a real game, check the center pawn’s promotion threat.',
        }],
      },
      {
        usi: '7e7d',
        hint: 'A direct bishop capture would lose the bishop. Try a cheaper attacker that can put pressure on the same silver and draw it onto your rook’s file.',
        why: 'Advance your silver in front of your rook. It attacks 6c from 7d. If Itodani trades silvers on 7d, your rook can take back.',
      },
      { usi: '6c7d', why: 'Itodani takes your silver and avoids a bishop capture on 6c. His silver now stands directly in front of your rook.' },
      {
        usi: '7f7d',
        hint: 'Your silver drew the defender onto the rook’s file. Recover it with the piece that kept the line covered.',
        why: 'Take back with the rook. Each side received a silver, and your rook advanced two squares.',
      },
      { usi: 'S*6c', why: 'Itodani drops his captured silver back on 6c. It attacks your rook diagonally and stays guarded by his rook on 6b.' },
      {
        usi: '7d7f',
        hint: 'Get the rook out of the silver’s reach while keeping it on the file you just opened.',
        why: 'Withdraw the rook to 7f. It stays on file 7 and can guard a pawn dropped farther ahead.',
      },
      { usi: '5e5f', why: 'Itodani takes in the center and threatens to promote that pawn on his next turn.' },
      {
        usi: 'P*7d',
        hint: 'There is a race for promotion. Look for a pawn drop that your rook can support on the open file.',
        why: 'Drop in front of the rook. The pawn can advance and promote on 7c. If the enemy silver takes on 7d, your rook can take back.',
      },
    ],
    mainTitle: 'Recorded · Put pressure on the silver and file 7',
    variations: [{
      title: 'Analysis · Challenge the rook with a silver drop',
      start: 'ln1g2knl/3r1sg2/pp1s1p+bp1/3p2p2/1P6p/2R1p1B2/P1NP1PPPP/2G3SK1/L4G1NL b SP2p 45',
      goal: 'Compare Sato’s pawn drop with an alternative analyzed by Osamu Nakamura. Can White keep its own attack after a rook trade?',
      finish: 'The rook trade opened the bishop’s capture, but White’s center pawn still promoted. Nakamura judged this alternate line favorable for Itodani.',
      moves: [
        {
          usi: 'S*7a',
          hint: 'Can you add a threat high on the open file that also attacks White’s rook?',
          why: 'Drop your silver on 7a. It attacks the rook on 6b diagonally backward.',
        },
        { usi: '6b7b', why: 'White slides the rook out of attack and onto the file your rook is using.' },
        {
          usi: 'P*7c',
          hint: 'The rooks now face each other. Which cheap piece can you offer to pull White’s rook closer?',
          why: 'Drop a pawn directly in front of the rook. Your rook is behind the pawn and can take back if White captures.',
        },
        { usi: '7b7c', why: 'White takes the pawn, inviting an exchange of rooks on a square the knight guards.' },
        {
          usi: '7f7c+',
          hint: 'Take the rook with the piece you kept on the file. Look for the piece White can use to recapture.',
          why: 'Use your rook to take on 7c and promote. The exchange leaves you a rook in hand even if White takes the promoted rook next.',
        },
        { usi: '8a7c', why: 'The knight jumps to take back. White now has a rook in hand too, and the rook no longer guards the silver on 6c.' },
        {
          usi: '3f6c+',
          hint: 'Trace the bishop’s diagonal again. The rook that guarded its target has been traded. Can the capture make your bishop stronger too?',
          why: 'Take the silver and promote. The bishop can now use straight steps as well as diagonals.',
        },
        { usi: '3a2b', why: 'White moves the king toward its gold guard. The center pawn remains ready to promote.' },
        {
          usi: '7a8b',
          hint: 'Find a way to bring the silver away from the back rank. Its backward diagonal is still available.',
          why: 'The unpromoted silver steps backward diagonally to 8b. Promoting would have taken away that silver move.',
        },
        { usi: '5f5g+', why: 'White promotes the center pawn. The rook trade did not stop this threat, so White can counterattack even after losing the silver.' },
      ],
    }],
    historical: {
      players: 'Yasumitsu Sato – Tetsuro Itodani', event: '43rd JT Cup, first round · 25 June 2022', learnerSide: 'b',
      sources: [
        { title: 'Japan Shogi Association match release and full record', url: 'https://prtimes.jp/main/html/rd/p/000000091.000044150.html' },
        { title: 'Mynavi commentary on the distant bishop and the defensive horse', url: 'https://book.mynavi.jp/shogi/detail/id=130899' },
      ],
    },
  },
  {
    id: 'M14', title: 'Meet an invading rook with a rook drop', category: 'midgame', level: 'beginner',
    guidedReplies: true,
    start: '6k2/9/9/9/9/9/9/3GK4/LN6r b R 1',
    goal: 'An enemy rook attacks your back rank. Use the rook in your hand to protect two pieces, on a square your king and gold already guard.',
    finish: 'You exchanged rooks on a square your king and gold guarded. The knight and lance survived, and both sides have a rook in hand again. Check for new drop squares after an exchange.',
    sources: [{ title: 'Shogi Jotatsu · Dropping a rook in your own camp, diagrams 7–9', url: 'https://shogi-joutatsu.com/archives/1541' }],
    moves: [
      {
        usi: 'R*6i',
        hint: 'Moving the knight would leave the lance exposed. Where can you place a rook on the back rank, on a square two of your pieces guard?',
        why: 'Drop the rook just behind the gold on 6i. That interrupts the line to both the knight and the lance. Your king and gold both guard that square, so either can capture a rook that trades there.',
      },
      {
        usi: '1i6i+', replyTitle: 'Trade rooks on the back rank',
        why: 'White takes your rook and promotes. The capture lands beside your king and directly behind your gold, so the promoted rook is still vulnerable.',
        alternatives: [{
          usi: '1i1f+', replyTitle: 'Retreat and keep the rook',
          why: 'White keeps its rook and promotes while leaving the back rank. The line toward your knight and lance is gone.',
          continuation: [{
            usi: '8i7g',
            hint: 'The two pieces are safe for now. Can you develop the knight and keep the rook guarding the back row?',
            why: 'Jump the knight to 7g, where it has two future jumps instead of one. Your rook still guards the back rank.',
            alternatives: [{
              usi: '8i9g', why: 'Jumping to 9g develops the knight too. On the edge it has only one jump left, to 8e, while 7g keeps two.',
            }],
          }],
          finish: 'When White declines the trade, both rooks stay on the board. The back rank is safe for the moment, and you used the time to develop your knight.',
        }],
      },
      {
        usi: '5h6i',
        hint: 'Two of your pieces can take the promoted rook, and White will have a rook to drop afterward. Which capture leaves White no safe drop that hits your king and your knight at once?',
        why: 'Take back with the king. If the gold took instead, your king would stay on 5h, where a rook drop on 8h would check it along the row and attack the knight too. With the king on 6i, the gold on 6h still stands in front of it.',
      },
    ],
  },
  {
    id: 'M15', title: 'Trap an advancing silver (Gin-basami)', category: 'midgame', level: 'intermediate',
    guidedReplies: true,
    start: 'ln7/1r3k3/p2p2p2/3sp4/1pp6/2PPP4/PP1SS4/1BG6/LN1K5 b - 1',
    goal: 'White’s silver may come forward to capture a pawn. Use the surrounding squares, and White’s own pawn, to make that advance costly.',
    finish: 'You caught the silver by controlling its options before attacking it. White’s own pawn and yours shut off its backward diagonals, and your silvers covered the three squares in front of it.',
    sources: [{ title: 'Mynavi · Placement theory and the silver trap, diagrams 20–22', url: 'https://book.mynavi.jp/shogi/detail/id=146571' }],
    moves: [
      {
        usi: '6f6e',
        hint: 'Offer the silver a pawn it can take. Look for a push that attacks it and would bring it forward in front of your silvers.',
        why: 'Push the sixth-file pawn to 6e. It attacks the silver. If the silver captures, it lands in front of your silvers, with White’s own pawn on 5d behind it.',
      },
      {
        usi: '6d6e', replyTitle: 'Take the offered pawn',
        why: 'White takes the pawn with a straight step. The silver cannot step sideways or straight back.',
        alternatives: [{
          usi: '6d5c', replyTitle: 'Decline and pull back the silver',
          why: 'White sees the danger and moves the silver out of reach while it still has a free square.',
          continuation: [{
            usi: '7f7e',
            hint: 'The silver escaped the trap. Which pawn can you win for free?',
            why: 'Take the advanced pawn on 7e. The silver no longer guards it, and your pawn on 6e keeps its place in the center.',
          }],
          finish: 'White kept the silver by declining the offer. You gained a pawn on file 7 and held space in the center.',
        }],
      },
      {
        usi: '7f7e',
        hint: 'The silver can retreat only diagonally backward, and White’s own pawn already blocks 5d. Which capture covers the other retreat square?',
        why: 'Take on 7e. The pawn now covers 7d, and White’s pawn on 5d blocks the other diagonal, so the silver has no safe retreat.',
      },
      {
        usi: '9c9d', replyTitle: 'Wait on the edge',
        why: 'White advances on the edge. This practice reply leaves the silver in the same position, with White’s own pawn still on 5d behind it, so you can finish the trap.',
        alternatives: [{
          usi: '5d5e', replyTitle: 'Free a retreat for the silver',
          why: 'White pushes its own pawn out of 5d. The silver can now retreat there, so a pawn drop on 6f would no longer trap it.',
          continuation: [{
            usi: '8h5e',
            hint: 'The trap no longer works. What did the pawn push leave open along your bishop’s diagonal?',
            why: 'Take the pawn with the bishop. On 5e it also attacks White’s rook on 8b through 6d and 7c.',
          }],
          finish: 'White kept a retreat for the silver, but the pawn push cost a pawn and left the rook under attack.',
        }],
      },
      {
        usi: 'P*6f',
        hint: 'The retreats are covered. Can you use the pawn you just took to attack the silver from a square your pieces guard?',
        why: 'Drop the pawn on 6f directly in front of the silver. Your silvers guard 6f and the two other squares in front of the silver, your bishop guards 6f as well, and your pawn on 7e covers 7d.',
      },
      { usi: '6e6f', why: 'The silver takes the pawn. It has removed the attacker, but your pieces still guard the square.' },
      {
        usi: '8h6f',
        hint: 'Which piece takes the silver?',
        why: 'Take with the bishop. Both silvers stay close to your king, and the bishop comes out on the diagonal toward White’s camp. The captured silver enters your hand and can be dropped later.',
        alternatives: [
          { usi: '6g6f', why: 'Taking with the silver on 6g also wins the silver. Taking with the bishop keeps both silvers close to your king.' },
          { usi: '5g6f', why: 'Taking with the silver on 5g also wins the silver. Taking with the bishop keeps both silvers close to your king.' },
        ],
      },
    ],
  },
  {
    id: 'M16', title: 'Offer a silver to open a bishop check', category: 'midgame', level: 'advanced',
    guidedReplies: true,
    start: '3g1k3/9/9/4s1p2/9/5S3/9/9/2K4R1 b Bb 1',
    goal: 'Both sides have a bishop in hand. Invite a capture that makes a useful checking diagonal, and look for another way to check if White refuses.',
    finish: 'The check bought time for the bishop to take the silver and promote. Your promoted bishop attacks along the diagonals and can also step one square straight.',
    sources: [{ title: 'Mynavi · An example from Yūya Nagaoka’s book on Bishop Exchange', url: 'https://book.mynavi.jp/shogi/blog/detail/id=36470' }],
    moves: [
      {
        usi: '4f4e',
        hint: 'Can your silver tempt White’s silver to land on a diagonal where a bishop drop could check the king and take back?',
        why: 'Advance the silver to 4e. If White takes it, White’s silver ends up on the diagonal through 5d and 6c. The same bishop drop can also see the king through 5b.',
      },
      {
        usi: '5d4e', replyTitle: 'Accept the silver trade',
        why: 'White takes the silver and lands on the bishop’s future diagonal. There is still time for your bishop to enter with check before taking the silver.',
        alternatives: [{
          usi: '5d6c', replyTitle: 'What if White refuses the trade?',
          why: 'A mistake: White moves the silver back to 6c. That takes away your bishop-drop square, but it also leaves the silver away from the king’s side of the board.',
          continuation: [
            {
              usi: '2i2a+',
              hint: 'White’s silver now stands on 6c, so the bishop drop is off the table. Your rook has an open file. Can it promote and check the king at the same time?',
              why: 'Run the rook up the file and promote on 2a. The new dragon checks the king along the top row, and none of White’s pieces can take it, so White has to spend its next move answering the check.',
            },
          ],
          finish: 'White kept its silver on 6c. Your rook used the open file to promote with check.',
        }],
      },
      {
        usi: 'B*6c',
        hint: 'Find a bishop drop that reaches both the king and the silver on different diagonals. Check which square White can use to block.',
        why: 'Drop on 6c. The bishop gives check toward 4a and still aims at 4e. White needs to answer the check before it can move the silver.',
      },
      {
        usi: '6a5b', replyTitle: 'Block the check with the gold',
        why: 'White moves the gold into the checking line. The other diagonal, from your bishop to the silver, is still open.',
        alternatives: [{
          usi: '4a3a', replyTitle: 'Save the king by moving away',
          why: 'White steps the king off the diagonal and keeps the gold where it was. The silver on 4e is still in reach.',
          continuation: [{
            usi: '6c4e+',
            hint: 'Take the silver along the open diagonal and promote your bishop to a horse. It started in the promotion zone.',
            why: 'Capture the silver and promote. A horse keeps the bishop’s long diagonals and adds one-square straight steps.',
          }],
        }],
      },
      {
        usi: '6c4e+',
        hint: 'Take the silver along the open diagonal and promote your bishop to a horse. It is starting in the promotion zone, so it can promote even when it moves out.',
        why: 'Capture the silver and promote. The bishop started on rank c, which lets it promote on this move even though it lands outside the far three ranks.',
      },
    ],
  },
];
