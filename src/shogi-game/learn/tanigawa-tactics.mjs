// Game records and analysis by Koji Tanigawa, translated by Richard Sams.
const chapters = {
  five: {
    title: 'Koji Tanigawa, Lightning Speed Endgame Technique · A Blind Spot on a Straight Line',
    url: 'https://www2.teu.ac.jp/gamelab/shogi/TANIGAWABOOK/chapter5.html',
  },
  nine: {
    title: 'Koji Tanigawa, Lightning Speed Endgame Technique · Going Back to the Middlegame',
    url: 'https://www2.teu.ac.jp/gamelab/SHOGI/TANIGAWABOOK/chapter9.html',
  },
  thirteen: {
    title: 'Koji Tanigawa, Lightning Speed Endgame Technique · Basic Endgame Strength',
    url: 'https://www2.teu.ac.jp/gamelab/shogi/TANIGAWABOOK/chapter13.html',
  },
};

const kioGame = {
  players: 'Koji Tanigawa vs Michio Takahashi',
  event: '13th Kio title match, game 2 (1988)',
  learnerSide: 'b',
  sources: [chapters.five],
};

const play = (usi, hint, why) => ({ usi, hint, why });
const reply = (usi, why) => ({ usi, why });

export const advancedMiddlegames = [
  {
    id: 'M21',
    title: 'Retreat a bishop to stop a rook invasion',
    category: 'midgame',
    level: 'advanced',
    guidedReplies: true,
    start: 'ln3k1nl/4gsg2/p1p2p1p1/1p2p3p/9/2PPPP1b1/PPS1G1S1P/1KG6/LN5NL w RSPrb3p 62',
    goal: 'Play White. Find the bishop retreat that keeps a rook out of your camp, then compare two ways Black might try to get in anyway.',
    finish: 'Your bishop made the rook land farther from your king. After blocking it, you could use your spare bishop to put pressure on a knight.',
    historical: {
      players: 'Michio Takahashi vs Koji Tanigawa',
      event: '28th Oi title match, game 4 (1987)',
      learnerSide: 'w',
      sources: [chapters.nine],
    },
    moves: [
      play('2f7a', 'The silver is attacking your bishop. Black has a rook in hand and wants to drop it on 8b, where it can take your knight and promote. Which retreat would guard that drop square?',
        'From 7a your bishop controls 8b diagonally. Black would have to give up the rook if it dropped there immediately. The other retreats leave 8b open.'),
      {
        usi: 'R*6a',
        replyTitle: 'Recorded game · Rook check on 6a',
        why: 'Takahashi gives check from farther away. He can still bring in his rook if he makes you spend your own rook on defense.',
        alternatives: [{
          usi: 'S*7b',
          replyTitle: 'Postgame analysis · Silver attacks the bishop',
          why: 'The silver attacks your bishop. Retreat again and Black can use the rook drop on 8b you just prevented.',
          continuation: [
            play('P*3f', 'Moving the bishop gives up control of 8b. Can a pawn attack the silver on 3g while your bishop stays on guard?',
              'Drop a pawn on 3f. You can lose the bishop in this line and still interrupt Black’s attack by capturing and promoting the pawn on the other side.'),
            reply('7b7a', 'Black takes your bishop and keeps the silver unpromoted. From 7a it can still move diagonally backward to 6b in one turn.'),
            play('3f3g+', 'Take the other silver with your pawn. How does promotion help once it reaches the far side?',
              'The pawn takes the silver on 3g and promotes. It can now move like a gold, so it can attack sideways or step backward as well as forward.'),
            reply('R*8b', 'With the bishop gone, Black finally drops the rook on 8b and threatens your knight.'),
            play('P*6a', 'You cannot prevent every capture. Find a pawn drop that stops Black’s silver on 7a from advancing diagonally to 6b.',
              'The pawn on 6a can take the silver if it goes to 6b. Holding off that second attacker makes losing the knight on 8a less dangerous.'),
          ],
          finish: 'You traded the bishop for time and put a pawn in the silver’s way. Black’s rook can still take the knight, but the silver cannot freely join it.',
        }],
      },
      play('R*5a', 'Block the rook check between the attacker and your king. The interposing piece should itself threaten the attacking rook.',
        'The rook on 5a blocks the check from 6a and attacks the other rook. Black has to decide whether to move it, trade it or defend it.'),
      reply('6a6e+', 'Black moves its rook out of danger and promotes. The promoted rook can still move like a rook and can also step one square diagonally.'),
      play('B*3h', 'Your king is out of check. Look for a way to put your second bishop to work by targeting the knight on 2i.',
        'Drop the bishop on 3h to attack 2i. Black still has an active rook. Your bishop gives you something to gain if Black spends its next move somewhere else.'),
    ],
  },
  {
    id: 'M22',
    title: 'Bring the last knight into play',
    category: 'midgame',
    level: 'advanced',
    guidedReplies: true,
    mainTitle: 'Postgame analysis · Develop the knight',
    start: 'l7l/1r4gk1/2npp1gp1/p1pbssp1p/1p5P1/P2PPPP1P/1P3SS2/2G2GK2/LN5RL b BNPnp 65',
    goal: 'Your king has a gold and two silvers around it. Improve your least active piece and see how to handle a pawn attack near both kings.',
    finish: 'Your knight was ready to act while the king kept its defenders. White opened a fight near both kings. The position still had chances for both sides.',
    historical: kioGame,
    moves: [
      play('8i7g', 'Most of your pieces have useful jobs already. Which knight is still on its starting square? Look for a jump that brings it closer to the fight.',
        'The knight reaches 7g, where it can jump toward 6e or cover 8e. You can improve it now without moving a piece that already protects your king.'),
      reply('3d3e', 'White offers a pawn trade on 3e. Tanigawa studied this counterattack because it opens the area in front of both kings.'),
      play('3f3e', 'White has offered a pawn and your pawn can take it. Try the capture, then watch which gap White uses.',
        'Take the pawn on 3e. Black gains a pawn in hand, and moving off 3f leaves a square where White can later drop a pawn.'),
      reply('P*4e', 'White drops a pawn just in front of yours. A silver is already aimed at that square, ready to take back if you capture.'),
      play('4f4e', 'Take the dropped pawn to see how White brings the silver into the attack.',
        'Your pawn captures on 4e. White’s silver can take it from 5d and aim straight down the open file toward your camp.'),
      reply('5d4e', 'White takes back with the silver and brings it onto the open file in front of your king’s defenders.'),
      play('P*4f', 'Use a pawn from your hand to make the silver move or capture a pawn before it can come closer to your king.',
        'The pawn on 4f attacks the silver and is backed by your silvers on 3g and 4g. White now looks to the neighboring file.'),
      reply('P*3f', 'White drops on 3f, attacking the silver that guards your king. This is the position Tanigawa used to weigh the risks of the counterattack.'),
    ],
    variations: [{
      title: 'Recorded game · Move the gold toward your king',
      goal: 'Try Tanigawa’s move from the game. See how White switches the point of attack while you bring the knight out later.',
      finish: 'The gold eventually had to turn back to take a promoted pawn. White brought the rook into 8h and promoted. In his analysis, Tanigawa preferred getting the knight out first.',
      moves: [
        play('7h6g', 'Try the plan used in the game. Which move brings your left gold closer to the king and the fight?',
          'Moving the gold to 6g brings it closer to your king. It no longer covers 8g, so look out for the pawn opposite that square.'),
        reply('8e8f', 'White advances the pawn on the side where your gold just stopped defending 8g.'),
        play('N*4e', 'Try attacking White’s gold while White is preparing the pawn capture.',
          'The knight dropped on 4e attacks the gold on 3c. In the game White moved the gold. Try the same drop directly from the starting position of the main line to see how White could take the knight.'),
        reply('3c4c', 'White keeps the gold and steps off the knight’s attack.'),
        play('8i7g', 'Get the knight off its starting square before the eighth-file pawn reaches your camp.',
          'The knight can jump toward 6e from 7g. Moving it also takes it away from the file White’s rook is about to enter.'),
        reply('8f8g+', 'White takes and promotes the pawn. Your gold is now too far away to take back on 8g.'),
        play('7g6e', 'Jump the knight forward and clear a path for your gold to reach a pawn that comes across.',
          'The jump gives the knight more influence in the center and vacates 7g. Your gold will be able to capture the promoted pawn if it moves there.'),
        reply('8g7g', 'White moves the promoted pawn sideways to 7g, opening the rook’s path.'),
        play('6g7g', 'Recapture the promoted pawn with the gold that you moved toward your king earlier.',
          'The gold takes the pawn on 7g, but taking it here leaves 8h open for the rook.'),
        reply('8b8h+', 'White’s rook runs down the open file and promotes inside your camp.'),
      ],
    }],
  },
];

export const advancedEndgames = [
  {
    id: 'E19',
    title: 'Drop a knight while your rook is under attack',
    category: 'endgame',
    level: 'advanced',
    guidedReplies: true,
    start: 'l1+P+B3kl/4g+b3/p1s1ppgpp/9/2n6/1Pp1SP3/P3PG2P/1S+n3g2/L3K2RL b RSN3Pn3p 89',
    goal: 'White’s gold is threatening to take your rook and gain a rook drop against your king. Find a knight drop that keeps your own mating attack alive.',
    finish: 'You moved the promoted bishop off 6a. If White takes the rook on 2i now, you have a rook check from 6a and can keep White from using the captured rook to mate you.',
    historical: {
      players: 'Koji Tanigawa vs Teruichi Aono',
      event: 'A-class ranking league (1987)',
      learnerSide: 'b',
      sources: [chapters.thirteen],
    },
    moves: [
      play('N*3d', 'Keep White’s king near the back rank and make the square in front of it dangerous. Your knight can guard that square from two ranks away, even if White takes your rook.',
        'Drop the knight on 3d to cover 2b. If White takes the rook without addressing that threat, a rook drop on 2b gives check while the knight protects it.'),
      {
        usi: '3c3b',
        replyTitle: 'Recorded game · Gold steps back',
        why: 'Aono brings the gold closer to the king. A rook check from 2b is harder to use when a gold can capture that rook from 3b.',
        alternatives: [{
          usi: '3c3d',
          replyTitle: 'Analysis · Gold takes the knight',
          why: 'The gold removes your knight and its control of 2b. Moving away from 3c has also exposed it to a rook that reaches 2c.',
          continuation: [
            play('2i2c+', 'Save the threatened rook with a move that forces White to answer. The pawn in the rook’s file can be captured with promotion.',
              'Take the pawn on 2c and promote. The promoted rook gives check down the file and can now step diagonally to 3d, where White’s gold stands.'),
            reply('P*2b', 'White blocks the check with a pawn. The other gold is still on 3h, where it was threatening to take your rook.'),
            play('2c3d', 'Use the new diagonal step you gained by promoting. What can you take now that the check has been blocked?',
              'The promoted rook steps to 3d and takes the gold that captured your knight. It also looks straight down the file toward the other gold on 3h.'),
          ],
          finish: 'Moving the rook out with check let you recover the gold on 3d. The gold left on 3h has to deal with the rook instead of capturing it.',
        }, {
          usi: '3h2i',
          replyTitle: 'Analysis · Gold takes the rook',
          why: 'White wins the rook and can threaten mate with it next turn. Your knight guards 2b, so you can answer first with a rook drop of your own.',
          continuation: [
            play('R*2b', 'Your knight is still guarding a square right next to the king. Use a rook there to give check.',
              'Drop the rook on 2b. The king cannot take it because the knight on 3d is covering it.'),
            reply('2a3a', 'White’s king steps sideways off the rook’s file.'),
            play('2b4b+', 'Use the rook’s long sideways move to take a defender. Promotion can keep the king in check from a diagonal.',
              'The rook captures the promoted bishop on 4b and promotes. Its new diagonal step attacks the king on 3a.'),
            reply('5b4b', 'White takes the promoted rook with a gold. You are left with a bishop in hand from the capture, and you still have the silver and knight.'),
            play('S*2b', 'Find a check with the silver on the square your knight still covers.',
              'The silver on 2b checks diagonally and the knight prevents the king from capturing it.'),
            reply('3a3b', 'The king steps to 3b. Your silver covers 2a, where you can give a bishop check.'),
            play('B*2a', 'Use the bishop you captured. Find a diagonal check close to the king that your silver can guard.',
              'Drop the bishop on 2a. The silver on 2b guards it, and the bishop attacks diagonally along 3b.'),
            reply('3b4a', 'White’s king steps away to 4a. Its gold is between the king and your knight.'),
            play('3d4b+', 'Take that gold with your knight. Keep the check going by choosing the promotion that gives it a forward step.',
              'The knight takes the gold on 4b and promotes. It checks the king on 4a by moving like a gold.'),
            reply('4a4b', 'The king takes the promoted knight. You still have the gold you captured, and your bishop and silver remain in place.'),
            play('G*5b', 'Find a gold drop that gives check from the side and is protected by your promoted bishop.',
              'The gold on 5b gives check to the king beside it. Your promoted bishop on 6a guards the gold and the rest of your pieces cover the escape squares.'),
          ],
          finish: 'Checkmate. While your knight was protecting the first drop square, you could make every move a check. White never got a turn to use the rook it captured.',
        }],
      },
      play('6a5b', 'Take a defender with the promoted bishop. Look at the square your bishop leaves behind and what you could drop there if White takes your rook.',
        'The bishop takes the gold on 5b and frees 6a. A rook dropped on 6a would give check if White’s king stayed on the back rank and White took your rook on 2i.'),
    ],
  },
  {
    id: 'E20',
    title: 'Check the king’s escape before calling it mate',
    category: 'endgame',
    level: 'advanced',
    guidedReplies: true,
    start: 'l7l/6gk1/3ppg1p1/p1p3p1p/3PPNsP1/P4P2P/2G2+rSK1/2P6/6g1L b R2BS2NLsn4p 103',
    goal: 'Follow the attack that won the game, then test the king step that both players missed.',
    finish: 'Takahashi resigned after the rook drop. This was the game result. Try his earlier king escape to see how much the attack depended on the gold taking the knight.',
    historical: kioGame,
    moves: [
      play('S*3c', 'You will test Tanigawa’s attack. Find a silver drop that gives check and draws the gold on 4c toward your knight.',
        'Drop the silver on 3c. It attacks the king on 2b diagonally. When the gold on 4c takes it, your knight can jump in.'),
      reply('4c3c', 'Takahashi takes the silver with the gold from 4c. White still has another gold on 3b.'),
      play('4e3c+', 'Take the gold. Think about what the promoted knight controls and which direction a king can still move if White leaves it on the board.',
        'The knight takes the gold and promotes to give check. It controls the next square sideways and the three squares in front. The far edge is still more than one square away.'),
      {
        usi: '3b3c',
        replyTitle: 'Recorded game · Gold takes the knight',
        why: 'Takahashi takes the promoted knight. That frees 3b and leaves his king on the same rank as your planned rook check.',
        alternatives: [{
          usi: '2b1c',
          replyTitle: 'Postgame analysis · King escapes to the edge',
          why: 'The king steps off the rook’s planned line onto 1c. The checks you planned no longer work. Try a check on the edge to see which defender is waiting there.',
          continuation: [{
            ...play('R*1b', 'Test a rook drop on the edge that checks from the square between the king and lance.',
              'The rook checks on 1b but lands directly in front of White’s lance. White did not have that defense against the planned rook drop on 5b.'),
            alternatives: [{
              usi: '3c2c',
              why: 'The promoted knight checks by moving close enough to attack the king on 1c. White’s gold can reach it too.',
              continuation: [reply('3b2c', 'The gold takes the promoted knight and the king stays safe on the edge.')],
              finish: 'The step to 1c gave White’s king room to escape the planned finish. Before calculating a mate after a capture, check where the king can go by itself.',
            }],
          }, reply('1a1b', 'The lance takes the rook. The king’s move changed which pieces could answer a check.')],
          finish: 'The step to 1c gave White’s king room to escape the planned finish. Before calculating a mate after a capture, check where the king can go by itself.',
        }],
      },
      play('R*5b', 'The king stayed on 2b. Which rook drop checks it along that rank from beyond the reach of the gold?',
        'Drop the rook on 5b. The space left by the gold on 3b gives the rook a line to the king, and the gold on 3c is too far away to take the rook.'),
    ],
  },
];

export const advancedTacticIntros = {
  M21: {
    benefit: 'Retreating to a square that guards an enemy drop buys time when you have more material but the less sheltered king.',
    insight: 'Before comparing safe squares for a retreat, check which threats you still need the piece to cover after it moves.',
  },
  M22: {
    benefit: 'When your king’s defenders already cover each other, a quiet move with an idle piece can improve your position without weakening the shelter.',
    insight: 'Compare two plans from one position. Moving the gold brings it closer to your king but leaves the other side open for a rook attack.',
  },
  E19: {
    benefit: 'A threat that still works after a major capture can be more useful than saving the piece under attack.',
    watch: 'Look at which pieces a capture puts into the other player’s hand. White needs the rook to make the strongest threat against your king.',
  },
  E20: {
    insight: 'Taking back is only one way to get out of check. Test the king’s escape squares even when a recapture looks obvious and your planned finish looks convincing.',
  },
};

export const advancedTacticReplies = [
  {
    id: 'M21', prefix: '', move: '2f4d', reply: 'R*8b',
    why: 'The bishop escapes the silver, but it no longer guards 8b. Black drops a rook there, one move from capturing your knight and promoting.',
    continuation: [
      { move: 'R*5i', why: 'White tries to race the attack with a rook drop beside Black’s king.' },
      { move: '8b8a+', why: 'Black takes your knight and promotes. Now the rook can give diagonal checks too, and Black has a knight in hand for another attack.' },
    ],
  },
  {
    id: 'M22', prefix: '', move: 'N*4e', reply: '5d4e',
    why: 'White takes the knight with a silver. Threatening the gold with the drop assumed it would move, but the silver already guarded 4e.',
    continuation: [
      { move: '4f4e', why: 'Your pawn recaptures the silver. White still has the captured knight in hand.' },
      { move: 'P*4f', why: 'White attacks the silver that helps shield your king.' },
      { move: '4g4f', why: 'Your silver takes the pawn and steps away from where it was guarding.' },
      { move: 'N*5d', why: 'White drops the captured knight on 5d. It attacks your silver on 4f, so the pieces around your king have to keep responding.' },
    ],
  },
  {
    id: 'E19', prefix: '', move: 'P*2b', reply: '2a2b',
    why: 'The king takes the pawn. It is on the second rank now, off the line you would need for a rook check from 6a.',
    continuation: [
      { move: '6a5b', why: 'Your promoted bishop takes the gold and clears 6a for a rook drop, but that drop would no longer check White’s king.' },
      { move: '3h2i', why: 'White takes the rook. Without the check from 6a, you cannot force the reply that would have stopped White from threatening your king with it.' },
    ],
  },
];
