# How the Kenzan CPU chooses a move

*About Shogi · Kenzan CPU*

Every computer opponent in Kenzan’s shogi minigame, from Nukesaku at 10th kyu to Seio, the Shogi King, and including the 11 challenge matches, is run by the same program. The game stores each opponent as a small record that holds a starting position and a handful of settings, and the program reads those settings to decide how far ahead to look, which openings to favor and how unpredictable to be. This tab explains how that program chooses a move and what each setting does, so you can see why Kantaro plays like a beginner and Houo plays like a master. The Fine tune controls in the guide’s settings are the same dials the game itself uses.

A few terms first. A **half-move** is one move by one side, so a full turn for both sides is two half-moves. The **search** is the CPU’s process of trying moves and imagining the replies, and a **branch** is one line of moves it is examining. Shogi notation calls the two sides **Black** and **White**, whatever the pieces look like. Kiryu plays Black, at the bottom of the board. Squares are named by **file** (column) and **rank** (row). Files are numbered 9 to 1 from left to right as Kiryu sees the board, and ranks are lettered a to i from top to bottom. On the standard board, White’s rook therefore starts on 8b, its bishop on 2b and its pawns on rank c (some challenges start from a different position), and `3c3d` means the pawn on 3c moves one square forward to 3d.

## What runs inside the guide

The guide runs the original move-choosing program from Kenzan’s Shogi module. Its PS3 code is translated into **WebAssembly**, a compact program format that web browsers run at close to native speed, and it runs in a **worker**, a background task that lets it think without freezing the page. The guide sends the full move history so the CPU can recognize repeated positions. As play continues the worker applies just the new moves. After Undo or a change of line, it replays from the starting board. While searching, the CPU can compare a proposed position with earlier ones where the same side was to move. It also checks for a sequence of repeated checks. The rules for continuing or ending a match are explained under Repetition during a match.

The guide uses it in three places:

- **General CPU.** The opponent in free play, when you choose Kenzan CPU in Shogi Settings. Difficulty level and Fine tune control it.
- **Move suggestions.** Hints for your own moves, when you choose Kenzan CPU there. The same controls apply.
- **Named ranked opponents.** Playing a ranked opponent such as Houo uses that opponent’s own installed settings, so the Fine tune controls do not apply.

## Where the program comes from

Sega didn’t write Kenzan’s shogi CPU from scratch. The staff roll credits Usapyon Software Studio and Yasuhiro Ike for program cooperation, and the Shogi module itself names one of its eleven AIs USAPYON. Ike is a computer shogi programmer. His **engine**, a program that plays shogi, is called Usapyon, and it has entered computer shogi tournaments since 2001, and in 2007 he published Lesserpyon, a simpler engine written for people learning to program shogi.

Comparing Kenzan’s code with Ike’s public releases shows the family resemblance. Kenzan uses the same **board layout** (how the program stores the squares in memory) and **move tables** (prepared lists of where each piece can move) as Lesserpyon, and nearly the same **square values** for golds and silvers: the bonus a piece gets for the square it stands on. Its values for unpromoted pieces on the board match Usapyon’s tournament releases from 2002 onward. Sega’s version then went its own way, with new values for pawns in hand and for promoted pawns, lances and knights, its own search limits and the eleven AIs described below.

An earlier form of the same engine is already on the Japanese PS2 release of Yakuza 2 from July 2007, and Yakuza 3 keeps Kenzan’s version. Kenzan’s CPU is therefore one stage of an engine that runs through several Yakuza games. Which version of Ike’s code Sega started from is still unknown. You can play Lesserpyon in the guide too. The Engines tab explains how it differs.

## From the board to a decision

On its turn the CPU works through four steps.

1. **It reads the formation.** Before searching, the CPU classifies the board using where the rooks stand, how the pawns are placed and whether the bishops have been exchanged. That classification picks tables of square values, which say how much the CPU likes a king, gold or silver on each square, and it keeps those tables for the whole turn.
2. **It searches in rounds.** It looks one half-move ahead, then starts over looking two ahead, and keeps deepening until it has finished the depth you set. Programmers call this **iterative deepening**. Later rounds can use the previous round’s best line to decide which moves to try early.
3. **It examines the likeliest moves first.** Depending on the stage of the search, a move that worked earlier, the leading line from earlier rounds and captures on the square where the last move landed can be tried early. The rest are ordered by a quick estimate called an ordering score. Once the CPU has a reasonable move in hand, it can stop examining the lowest-ranked candidates, and it can drop a branch as soon as that branch is already worse than a move it has found. Cutting work short like this is called **pruning**.
4. **It scores each branch and keeps the best.** Each candidate is judged by assuming the other side replies as well as it can, and so on down the branch. This is the **minimax** idea: each side is assumed to pick the move that is best for itself. The highest score takes the lead, and if two moves tie, the CPU keeps the one it examined first.

## How it scores a position

When a branch ends, the CPU gives the position a score from the point of view of the side to move, where higher is better. A position that is good for one side is equally bad for the other, so as the search works back up the branch it flips the score’s sign at each reply: +500 for one side counts as −500 for the other. The score adds up five ingredients:

- **Material.** Every piece on the board and in each hand has a value, listed in the table below.
- **Square values.** Each piece gets a bonus or penalty for the square it stands on. The formation tables described under AI rate squares for kings, golds and silvers, and other pieces use separate placement rules.
- **The best immediate exchange.** An exchange is a capture followed by possible recaptures. The CPU finds the single square where an exchange would gain the most and adds a weighted share of that gain. Style sets the weight.
- **King-relative placement.** Later in the game, pieces are also valued by where they stand in relation to each king. Style changes this too.
- **The AI’s bonus.** A small bonus or penalty attached to the move the CPU is thinking of playing now, the first move of the branch. It carries down that candidate’s branch, and the CPU can recalculate it if it revisits the move in a later round.

Checkmate is the main exception, and repetition and continuous checks can also return special scores. If the side to move is in check and has no legal escape at the end of a branch, the CPU scores the position as a mate, −999,999 for the side that has been mated, which is far beyond any count of material.

| Piece | On the board | Promoted | In hand (first) | In hand (second) |
| --- | --: | --: | --: | --: |
| Pawn | 100 | 400 | 155 | 125 |
| Lance | 501 | 802 | 660 | 620 |
| Knight | 602 | 803 | 800 | 760 |
| Silver | 803 | 904 | 980 | 900 |
| Gold | 904 | — | 1,080 | 1,000 |
| Bishop | 1,305 | 1,556 | 1,450 | 1,400 |
| Rook | 1,506 | 1,707 | 1,560 | 1,550 |
| King | 19,999 | — | — | — |

These are the program’s internal numbers, and the absolute values matter, because the CPU compares scores against fixed thresholds such as the resignation limits below. A rook is worth about fifteen pawns and a bishop about thirteen, and a piece in hand, whether the first or second copy, is worth more than the same unpromoted piece on the board. The second copy is worth slightly less than the first. Capturing an unpromoted bishop when you have none in hand, in a game where captured pieces go to your hand to be dropped later, removes 1,305 from the other side’s total and adds 1,450 to the CPU’s hand, a swing of 2,755 before square values. A captured piece goes to hand as its unpromoted type, so compare hand values with unpromoted board pieces.

## The settings

| Control | Values | What it changes |
| --- | --- | --- |
| Difficulty level | 1–6, default 6 | Sets the AI level, with Seio’s AI (USAPYON), Normal style and blunder rate Off |
| Fine tune: AI | USAPYON to HURIANA (1–11) | Which opening habits and formation preferences it has |
| Fine tune: AI level | 1–6 | How far ahead the CPU looks |
| Fine tune: Style | Normal, Attack, Defend | How much the best exchange counts, and how squares near the kings are valued |
| Fine tune: Blunder rate | Off (0), 1–15 | How often it overlooks an attack hidden behind another piece while ordering moves |
| Resigns | Never, Early, Late | Part of each named opponent’s preset: when it gives up. The Kenzan CPU you tune never resigns |

The names come from the **debug menu**, a hidden developer menu left in Kenzan’s Shogi code. The L3 menu in the RPCS3 settings patch uses the same ones (RPCS3 is the PS3 emulator). The game writes them 思考 (AI), 思考レベル (AI level), 性格 (Style, literally “personality”), 見落とし頻度 (Blunder rate, literally “how often it overlooks”) and 投了 (Resigns).

General CPU and Move suggestions keep separate values. On a fresh setup, both use the search settings of Seio, the Shogi King. Your choices are saved with the guide’s preferences, and a saved value outside the allowed range falls back to the default.

### Difficulty level

Level *n* sets the AI level to *n* and keeps the other three settings fixed. Level 6 matches Seio’s four search settings. The selectable CPU keeps voluntary resignation disabled.

### AI level

The AI level is the search depth: the most half-moves the CPU searches down a branch. It is a maximum because pruning, described earlier, can end a branch sooner.

| AI level | What the CPU looks at | Opponents that use it |
| --- | --- | --- |
| 1 | Its own move | Nukesaku, Kantaro |
| 2 | Its move and one reply | Iwahiko, Shinemon |
| 3 | Two of its moves and one reply | Keizo, Kyubei |
| 4 | Two moves per side | Daian, Jinbei |
| 5 | Three of its moves and two replies | Yujiro, Mankichi |
| 6 | Three moves per side | Houo, Seio |

At depth 1 the CPU searches no opponent reply. It only estimates possible recaptures on a single square, using the exchange estimate described above, and depth 2 is where it starts searching a reply. Deeper searches take longer. When the Kenzan CPU drives General CPU or suggestions, the guide waits up to 62 seconds for a move before falling back to another engine, while a named ranked opponent never falls back.

### AI

Each AI is a rule set with two jobs. It adds small bonuses and penalties to particular moves the CPU could play now, and it decides which formation tables the CPU uses. The bonuses are small next to material, since a pawn is worth 100, so they can decide between moves that look nearly equal, and a strong capture or a mate can outweigh them. The squares below are White’s actual squares, and they are not mirrored when the CPU plays Black. JORYU also has separate rules for playing Black. Several names describe what the rules do: NAKABISHA is a central rook, ANAGUMA and HURIANA (a ranging-rook Anaguma, where the rook first swings away from its starting side of the board) tuck the king into a corner, and HIDARIMINO is the Left Mino castle that Houo’s description names.

- **1 · USAPYON: an early rook swing.** Through half-move 7, moving the rook from the eighth file to the fourth (`8b4b`) can earn +10, but only when a separate random draw lands on two of its four possible values. Very early pawn pushes on the third and fourth files can also earn +15 and +12. *Used by Tarosuke, Shinemon, Gonzaemon, Kotetsu, Seio and Challenge 2.*
- **2 · MASUDA: a third-file rook.** Pawn pushes `3c3d` and `4c4d` earn +15 and +12, and swinging the rook to the third file (`8b3b`) earns +10. When a Black pawn stands on 2e, moving the bishop from 2b to 3c earns +20 and moving it back loses 20. *Used by Ennosuke, Kyubei and Mankichi.*
- **3 · TANIGAWA: an eighth-file pawn advance.** The pawn pushes `8c8d`, `8d8e` and `8e8f` earn +15, +10 and +15, and each earns its bonus even after the rook has left that file. *Used by Tatsugoro, Keikichi, Zenzaburo and Challenge 5.*
- **4 · NAKABISHA: a fifth-file rook.** Swinging the rook to the fifth file (`8b5b`) earns +10, and other departures from 8b lose 5, and leaving the rook on 8b loses 10. These rook bonuses apply only in positions where the CPU’s rules actually check the rook, not on every move. It always uses formation table 12 for White. *Used by Ofu and Daian.*
- **5 · JORYU: a fourth-file rook.** Swinging the rook from 8b to 4b earns +10, 8b3b scores 0, other departures from 8b lose 5, and leaving the rook on 8b loses 10, again only where its rules check the rook. The specific pawn pushes from 3c to 3d and from 4c to 4d are rewarded as in MASUDA, with no move-count cutoff, and its formation table depends on where the rooks stand. When it plays Black it favors `7g7f` (+15) and `6g6f` (+12). *Used by Kameshiro.*
- **6 · JIJII: early pawn pushes.** `3c3d` and `4c4d` earn +20 each, and `2c2d` loses 10. It also has a shortcut that cuts its ordinary candidates to three at one early step of the search, although the moves it tries first anyway (see step 3 above) are checked separately. *Used by Nukesaku, Eizaemon and Challenge 1.*
- **7 · HABU: TANIGAWA plus randomness.** It uses TANIGAWA’s eighth-file bonuses, and it also gives other eligible White pawn moves a random bonus from 0 to 11 at any point in the game. An eligible move is an unpromoted White pawn moved on the board, including a capture, and not a pawn dropped from hand. *Used by Keizo, Ihei and Eisuke.*
- **8 · JOSIKOUSEI: random pawn bonuses.** Every eligible pawn move gets its own random bonus from 0 to 11, throughout the game. An eligible move is an unpromoted White pawn moved on the board, captures included. Kantaro’s first move shows the effect. He chooses between nine pawn pushes, each with its own random bonus, and his silver move `3a4b`, which scores a fixed 5. Each pawn push scores 1 plus its random bonus, and the silver wins ties because it is tried first, so a pawn beats it only with a bonus of 5 or more. The silver therefore plays when no pawn’s bonus reaches 5, so Kantaro can open ten different ways. Our tests observed all ten, nine pawn pushes and one silver move, but how often each appears on a real PS3 hasn’t been measured. *Used by Kantaro and Jinbei.*
- **9 · ANAGUMA: an Anaguma castle.** An Anaguma is a deep corner shelter for the king. It rewards `3c3d` (+15) and `4c4d` (+12), penalizes `4d4e` (−10) and a knight leaving 2a (−20), and rewards the bishop moving 2b to 3c (+10) while penalizing the move back (−10). Once the king stands on 2b, the lance move `1a1b` earns +10. It always uses formation table 10 for White. *Used by Kennosuke, Danji and Challenges 6 and 8.*
- **10 · HIDARIMINO: formation chosen by the position.** It picks its formation table from the current board instead of using a fixed one. Its move bonuses are small: +5 for moving White’s pawn off 3c, and −10 for moving a pawn off 2d or 3d. *Used by Iwahiko, Heikichi, Yujiro, Oyuki, Houo and Challenges 3, 4, 7, 9, 10 and the Final Challenge.*
- **11 · HURIANA: a back-corner king.** It always uses formation table 9 for White, which rewards a White king that has moved toward the corner: −10 at 5a, −5 at 6b, 0 at 7b, +5 at 8b and +20 at 9a. It also rewards `3c3d` (+15) and `4c4d` (+12), and it has conditional bonuses for some rook, pawn and king moves. *Used by Torachiyo, Kyuhei and Fujihiko.*

USAPYON, MASUDA, NAKABISHA, JORYU, JIJII and HURIANA also have bonuses that depend on a Black pawn standing on 2e, with amounts that differ by AI.

**Formation tables.** A formation table rates where the CPU’s king, gold and silver stand, and the AI decides which table applies to which kind of board. USAPYON, MASUDA, TANIGAWA, JORYU, HABU and JOSIKOUSEI share the same tables. NAKABISHA always uses table 12, JIJII table 8, ANAGUMA table 10 and HURIANA table 9 for White, while HIDARIMINO chooses from its own set depending on the position.

Here is why that matters. In the openings we measured, Houo’s quiet gold move `4a3b` got +10 from table 6 when the CPU sorted its candidates, and −10 from table 11. Houo uses table 6 when both rooks are still on their home files, Kiryu has pushed the second-file pawn and the other formation conditions hold, and it uses table 11 when Kiryu swings the rook to files six to nine while Houo’s rook stays home. That 20-point swing is four times the +5 pawn bonus, so the way Kiryu sets up can change how Houo values its own pieces.

### Style

Style sets how much the best exchange counts at the end of a branch. If one move threatens two squares, the exchange estimate counts only the larger threat. A deeper search can examine how the opponent might answer either threat. The weight depends on whether the depth being searched is odd or even. An odd depth ends a branch on the CPU’s own move, and an even depth ends it on the opponent’s reply.

| Style | Even depths | Odd depths |
| --- | :-: | :-: |
| Normal | ¾ | ¾ |
| Attack | 1½ | ⅔ |
| Defend | ⅔ | 1½ |

At an odd depth of 3, for instance, Attack counts the best exchange at ⅔ of its value and Defend counts it at 1½ times its value. In one depth-1 test of Houo’s position, capturing a bishop and promoting looked worth about +3,006 before square values, but a recapture was possible, and Defend’s heavy weight on that threat pulled the total to roughly −1,500.

Attack and Defend also change how the CPU values squares around the kings. That part of the score is anchored to where each king stands when the search starts. It is zero before half-move 20, grows steadily after that and reaches full weight at half-move 60. Attack scales the contribution near its own king to ¾ and changes a fixed 100-point adjustment near the opposing king to 80. Defend does the same with the roles swapped, scaling the opposing king’s contribution and changing the adjustment for its own king. Normal leaves both alone.

### Blunder rate

On every search the CPU draws a random number from 0 to 15. If the draw is below the blunder rate, it skips an extra check for attacks hidden behind another piece, such as a rook lined up behind a pawn, while it sorts the candidate moves. So a setting of *n* skips the check on *n* of the 16 possible draws: none at 0, one at 1, eight at 8 and 15 at 15. The order changes only where that check would have affected it. That is the overlooking the game’s name refers to: the CPU can miss such an attack while it sorts its moves, not while it scores them.

Skipping the check changes only the order in which moves are examined, and it never adds a random bonus to a move’s score. Order still matters, because a tie goes to the move examined first, and because the CPU can cut a branch short before it reaches the moves that come later. A higher blunder rate therefore gives the order more chances to change, which can matter when two moves are close.

The blunder rate is not the only source of randomness. USAPYON draws a separate rook bonus through half-move 7, and HABU and JOSIKOUSEI draw pawn bonuses throughout the game, so a blunder rate of Off does not always mean no randomness.

### Resigns

| Setting | The CPU resigns when | Examples |
| --- | --- | --- |
| Never | Never | Yujiro, Challenge 10, the Kenzan CPU you tune |
| Early | Its score is below −3,000, or below −2,000 and more than 1,500 worse than on its previous turn | Nukesaku, Kantaro |
| Late | Its score is below −5,000, or below −3,000 and more than 2,000 worse than on its previous turn | Houo, Seio |

For scale, −3,000 is about the value of two rooks. In one Houo game the move `1c2d` changed its score from −4 to −3,174, which is below −3,000 and a drop of about 3,170, so it resigned. The one exception is a search result of exactly −999,999, the score for being checkmated. Then the CPU does not resign. It plays a move while it still has a legal one, and the game’s own checkmate check ends the match. In an older Houo game we checked, Houo played on after his search returned that score, because he still had a legal move.

## Two opponents side by side

| Setting | Kantaro (10th kyu, “Weak but defensively strong”) | Houo (10th dan, “Defensive master, uses Left Mino castle”) |
| --- | :-: | :-: |
| AI | JOSIKOUSEI | HIDARIMINO |
| AI level | 1 | 6 |
| Style | Defend | Defend |
| Blunder rate | 15 | Off (0) |
| Resigns | Early | Late |

Houo looks up to six half-moves ahead, three turns for each side, while Kantaro sees little beyond his own next move. Kantaro is also unpredictable in two ways, since a blunder rate of 15 lets him skip the extra ordering check on 15 of 16 possible draws, which can change his move order, and JOSIKOUSEI gives his pawn moves random bonuses. Houo has no random bonus at all. Both play the Defend style, which fits their descriptions. Houo’s description names the Left Mino castle, his AI, HIDARIMINO, is named after it, and its formation tables respond to how Kiryu sets up the board.

## What the CPU can and cannot see

- **It stops at its horizon.** The **horizon** is the edge of what the CPU can see: the end of a branch at its search depth. There the CPU scores the position as it stands. It does not keep searching captures or checks beyond its depth, so it relies on the exchange estimate to notice a recapture at the edge of its view. Checkmate is the exception, because it recognizes a mate at the boundary.
- **It skips low-ranked candidates.** Once it has a usable score, either of two cutoffs can stop its ordinary pass through the candidates: an ordering score below −100, or a count limit that shrinks the farther down the branch the CPU is. The limit allows up to 61 ordinary candidates at first, then 33, then 25, and 17 from then on. (The code counts from zero, so it stores these limits as 60, 32, 24 and 16.) These limits are the same at every difficulty, apart from JIJII’s separate shortcut. The moves it tries first anyway are checked separately. The **score window**, the range of scores still worth exploring, narrows as the CPU finds better moves and can cut branches sooner.
- **A bonus rarely decides alone.** Against Kiryu’s `2g2f`, Houo chose `4a3b` at depths 1 and 2 and switched to `3c3d` at depths 3 to 6, even though the pawn move already had its +5 bonus at the shallow depths. A deeper search can overturn a shallow impression, so an AI’s bonus alone cannot predict the reply.

## Why the same position can get different replies

Several things can change the CPU’s answer to the same visible board. Two games can reach it through different move histories, which matters for repetition. The random bonuses of USAPYON, HABU and JOSIKOUSEI differ from draw to draw, and the blunder-rate draw changes the order in which moves are examined. Timing is a further possible factor, because the search can pause when the game’s time slice ends and resume later (see Thinking time below). When we ran one position under two different simulated clocks, the work was split differently across slices, but the final reply was the same for the seed we tested. Whether a real console’s timing alone can change a reply is still open.

The random draws start from a **seed**, a starting value for the CPU’s random numbers. In one Challenge 10 position, after Kiryu’s 16th move and with the clock held fixed, seeds 0 to 5 made the CPU play `1g2g` and seeds 6 to 15 made it play `3d3e`.

## Thinking time and the progress bar

In the game, the Shogi module’s controller, the code that runs the match, gives the CPU a **time slice**, a short burst of search work, each time the game updates while the CPU is thinking. A slice normally runs until about 80 milliseconds have passed. The CPU checks the clock at certain points in the search, pauses when it reaches the threshold, and resumes where it left off on the next update. A move can take several slices.

The bar tracks how far the CPU has worked through its candidate moves for the current pass. A preliminary pass can take up the first 10%, and the main pass fills the rest as the CPU works down its list. When the CPU starts looking a move further ahead, it starts a new pass and the bar can drop back. A candidate with many replies to check can hold the bar at the same percentage for a while. The guide labels the depth alongside the bar. Turn on **Show engine search details** in Shogi settings to see the current candidate and best move so far when the original search reports them. The guide’s worker uses a simulated clock instead of the PS3’s real one, so its slices, and the bar’s pace, can differ from the game’s.

## Opening books

An **opening book** is a set of prepared move sequences. If the current board matches a position in one of those sequences, an engine with book lookup enabled can pick a stored continuation. Kenzan ships 12 such files. The code that sets up each match asks for one for 24 of the 31 ranked opponents and 10 of the 11 challenges.

Two values control a book. The **pointer** is the memory address where the game loaded the book file, and the **count** says how many of its records the search should look through. The code that attaches a book sets the pointer and leaves the count alone, and every place we found in the code that writes the count sets it to zero. A count of zero makes the search skip the book. In RPCS3, Iwahiko had the game’s *sentejoseki.bin* book loaded and a count of zero in every sample, including while he was thinking. Nukesaku reached the book check with no book attached and a count of zero. In a controlled test we supplied a positive count ourselves, which turned the book on and changed a reply. We have yet to find an ordinary match that turns book lookup on.

## Repetition during a match

Imagine you’re both playing cautiously and moving only your kings.

1. You move your king one square to the right.
2. The CPU moves its king one square to the left.
3. You move your king back.
4. The CPU moves its king back.

Now the board looks exactly like it did four moves ago, and it’s your turn again. If you both keep choosing those same moves, you keep coming back to that same board. That’s the loop.

It can happen when moving back feels safest for both sides and neither wants to risk an attack. You can break the loop by moving your king somewhere else or playing a different piece. Kenzan’s repetition rule kicks in when the same position comes up for the fourth time.

When Kiryu picks a destination, Kenzan first works out the position the move would create without promotion, a **preview**. If that preview would be the fourth occurrence of that position in the move history, the game rejects it. The initial setup is excluded from the count. The game also runs a separate check for repeated checking moves. A repeat in the unpromoted preview can block the move even when promotion would create a fresh position.

- **The CPU’s move creates the fourth occurrence.** The move goes through and Kiryu gets another turn. He can leave the loop with a move that passes the preview.
- **Kiryu’s promotion creates the fourth occurrence.** If the unpromoted preview passes, the game offers promotion and plays the chosen move. The CPU checks the existing position before playing its reply. If the repetition is still in the history, it discards the reply and concedes.

We checked both cases in RPCS3. We set up the game’s move history so the position had already occurred three times, let a real player move or CPU move create the fourth occurrence, and restored the history after seeing what the game decided. Separately, we replayed a game through the original code using only legal moves until the promoted position repeated, and the CPU conceded as described.

In the guide, Free play against a named ranked opponent uses these checks. General CPU and recorded routes use the guide’s usual rules, which count the setup position and end a fourfold repetition (the same position four times) as a draw or a loss for the side that kept giving check.
