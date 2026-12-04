// Threat-of-mate positions (tsumero) from Kisei and Ōza tournament games. Each start is one position
// from the official record the Japan Shogi Association publishes, and each line shows only the
// winner's threat and, where the game went on, the recorded reply. Both titles' record-use
// guidelines allow this with the credit lines kept in the sources: Kisei records for
// non-commercial use after the game, Ōza records for up to three diagrams a game with at most
// ten moves of text. Every threat was replayed with the guide's rules: it is not check, and if
// ignored it allows a checking mate of the stated length. Every other move that fits a hint was
// checked against it (docs/research/shogi-library-tsumero-candidates.md). Ids follow that note's
// numbering; the array is in teaching order, from mates in one to mates in five.
// Each title ends with the credit line the guideline asks for. The Kisei became the Hulic Cup Kisei from its 89th term.
const kisei = (term, game, url) => ({
  title: `Japan Shogi Association, ${term} Kisei title match, game ${game} record · 第${parseInt(term)}期` +
    `${parseInt(term) >= 89 ? 'ヒューリック杯' : ''}棋聖戦五番勝負 第${game}局 · 主催：産経新聞社、日本将棋連盟`,
  url,
});
const ouza = (term, game, url) => ({
  title: `Japan Shogi Association, ${term} Ōza title match, game ${game} record · 第${parseInt(term)}期王座戦五番勝負 第${game}局` +
    ' · 主催：日本経済新聞社、日本将棋連盟',
  url,
});

export const threatGames = [
  {
    id: 'Z3', title: 'Habu covers the last escape square', category: 'endgame', level: 'intermediate',
    start: 'ln2+R4/2g1pSk1l/p1pp4p/2r3gp1/4N1p2/5P3/PPSPP3P/2GK2G2/L+p6L b N4P2b2sn 93',
    goal: 'You play Black, as Yoshiharu Habu against Taichi Nakamura. Without giving check, threaten mate in one.',
    finish: 'Nakamura resigned here. If White does nothing, your dragon moves to 3a and mates: your silver guards it, and your knights cover 2c and 4c.',
    moves: [
      { usi: 'N*1e', hint: 'Which drop lets your dragon mate next move?', why: 'A knight from your hand drops on 1e. It covers 2c, the only square the king could reach after a dragon check from 3a.' },
    ],
    historical: {
      players: 'Yoshiharu Habu – Taichi Nakamura', event: '60th Ōza, challenger final · 20 July 2012', learnerSide: 'b',
      sources: [{ title: 'Japan Shogi Association, 60th Ōza challenger final record · 第60期王座戦挑戦者決定戦 · 主催：日本経済新聞社、日本将棋連盟', url:'http://live.shogi.or.jp/ouza/kifu/60/ouza201207200101.html' }],
    },
  },
  {
    id: 'Z7', title: 'Habu attacks a king on the edge', category: 'endgame', level: 'intermediate',
    start: 'l+R4S1l/r8/3G2g1k/1pN1ppppp/9/P1PpP1+bPP/1PSG5/1K1G4L/LN1ss4 b N2Pbn3p 105',
    goal: 'You play Black, as Yoshiharu Habu against Masayuki Toyoshima. Without giving check, threaten mate in one.',
    finish: 'The game excerpt stops here. White’s rook no longer stands on rank b. Habu dropped his own rook on 2a next and won the game.',
    moves: [
      { usi: '8a9b', hint: 'Which capture threatens mate in one?', why: 'Your dragon takes the rook on 9b. Now it can slide along rank b to 2b for mate, guarded by your silver on 3a.' },
      { usi: '9a9b', why: 'Toyoshima’s lance takes your dragon. Each of you now holds a rook.' },
    ],
    historical: {
      players: 'Yoshiharu Habu – Masayuki Toyoshima', event: '62nd Ōza, Game 1 · 4 September 2014', learnerSide: 'b',
      sources: [ouza('62nd', 1, 'http://live.shogi.or.jp/ouza/kifu/62/ouza201409040101.html')],
    },
  },
  {
    id: 'Z6', title: 'Watanabe closes in on an exposed king', category: 'endgame', level: 'intermediate',
    start: 'l+R3lknl/5ggp1/p2+PNs2p/2n1pppP1/B8/2P1PSP2/3PK1N1P/1G7/1+rsS1+b2L w G4Pp 110',
    goal: 'You play White, as Akira Watanabe against Masayuki Toyoshima. Without giving check, threaten mate in one.',
    finish: 'The game excerpt stops here. Your silver on 7i takes back on 8h and promotes, so you win the rook back and keep the gold. Watanabe won the game.',
    moves: [
      { usi: '8i8h', hint: 'Which capture threatens mate in one?', why: 'Your dragon takes the gold on 8h. From there it can slide along rank h to 4h, next to the king, for mate.' },
      { usi: '8a8h', why: 'Toyoshima’s dragon runs down file 8 and takes yours.' },
    ],
    historical: {
      players: 'Masayuki Toyoshima – Akira Watanabe', event: '90th Kisei, Game 4 · 9 July 2019', learnerSide: 'w',
      sources: [kisei('90th', 4, 'http://live.shogi.or.jp/kisei/kifu/90/kisei201907090101.html')],
    },
  },
  {
    id: 'Z8', title: 'Itō finds two mates at once', category: 'endgame', level: 'intermediate',
    start: 'l2+N2s1l/4+N1ps1/3p1p3/p3+B2kp/4KP3/1P4r1P/P1P2S3/2G3+b2/LN6g w RSNL2P2g6p 112',
    goal: 'You play White, as Takumi Itō against Sōta Fujii. Without giving check, threaten mate in one.',
    finish: 'The game excerpt stops here. Neither mate works now, because the king can step to 5d. Itō kept checking, and Fujii resigned after three more moves.',
    moves: [
      { usi: '3h4g', hint: 'Which capture threatens two different mates in one?', why: 'Your horse takes the silver on 4g. Next move the horse could check from 5f for mate, and so could the silver you just won, dropped on 6f.' },
      { usi: '5d6c', why: 'Fujii’s horse takes the pawn on 6c and leaves 5d. His king can now step there against either of those checks.' },
    ],
    historical: {
      players: 'Sōta Fujii – Takumi Itō', event: '73rd Ōza, Game 2 · 18 September 2025', learnerSide: 'w',
      sources: [ouza('73rd', 2, 'http://live.shogi.or.jp/ouza/kifu/73/ouza202509180101.html')],
    },
  },
  {
    id: 'Z12', title: 'Toyoshima traps the king on the back rank', category: 'endgame', level: 'intermediate',
    start: 'l2k2p2/1+N3g1p1/2nppp3/pp5B1/2GnS2+r1/P8/1P1P1P2+l/1KP1GL3/L3S4 b SN6Prbgs 133',
    goal: 'You play Black, as Masayuki Toyoshima against Yoshiharu Habu. Without giving check, threaten mate in one.',
    finish: 'The game excerpt stops here. You must answer the check first. Toyoshima took the silver with his pawn and went on to win the game.',
    moves: [
      { usi: '2d4b+', hint: 'Which capture threatens mate in one?', why: 'Your bishop takes the gold on 4b and promotes. As a horse it also guards 5b, so a gold drop on 7b or 5b would be mate.' },
      { usi: 'S*7g', why: 'Habu drops a silver on 7g with check.' },
    ],
    historical: {
      players: 'Masayuki Toyoshima – Yoshiharu Habu', event: '89th Kisei, Game 3 · 30 June 2018', learnerSide: 'b',
      sources: [kisei('89th', 3, 'http://live.shogi.or.jp/kisei/kifu/89/kisei201806300101.html')],
    },
  },
  {
    id: 'Z13', title: 'Saitō corners Nakamura’s king', category: 'endgame', level: 'intermediate',
    start: 'l1R4nl/k2+SG4/2g6/p1n5p/1PP2b3/PpSsP1p1P/1G1B5/1K2Sr3/LN6L b 6Pgn3p 139',
    goal: 'You play Black, as Shintarō Saitō against Taichi Nakamura. Without giving check, threaten mate in one.',
    finish: 'The game excerpt stops here. You must answer the check first. Saitō took the tokin with his silver and went on to win the game.',
    moves: [
      { usi: '7a7c+', hint: 'Which capture threatens mate in one with the piece it wins?', why: 'Your rook takes the gold on 7c and promotes. The dragon guards 8b, so dropping that gold on 8b would be mate.' },
      { usi: '8f8g+', why: 'Nakamura’s pawn takes your gold on 8g and promotes, checking your king.' },
    ],
    historical: {
      players: 'Shintarō Saitō – Taichi Nakamura', event: '66th Ōza, Game 1 · 4 September 2018', learnerSide: 'b',
      sources: [ouza('66th', 1, 'http://live.shogi.or.jp/ouza/kifu/66/ouza201809040101.html')],
    },
  },
  {
    id: 'Z17', title: 'Fujii attacks the king in the middle', category: 'endgame', level: 'intermediate',
    start: 'l6nl/2p1+S1gk1/p3+Bp1p1/2P3p1p/1L2sP3/1S4P1P/PPNPK1b2/r1N3N2/5G2L w RGS5Pg 132',
    goal: 'You play White, as Sōta Fujii against Takuya Nagase. Without giving check, threaten mate in one.',
    finish: 'The game excerpt stops here. Fujii kept attacking and won the game, taking the Ōza title and with it all eight major titles.',
    moves: [
      {
        usi: '9h7h+', hint: 'Which capture threatens mate in one?', why: 'Your rook takes the knight on 7h and promotes. A gold drop on 5f would now be mate, guarded by your silver on 5e.',
        alternatives: [{ usi: '9h7h', why: 'Keeping the rook unpromoted threatens the same gold drop on 5f, and the rook guards rank h just as well. Fujii promoted.' }],
      },
      { usi: 'G*4g', why: 'Nagase drops a gold on 4g. It guards 5f, so your gold can’t land there safely.' },
    ],
    historical: {
      players: 'Takuya Nagase – Sōta Fujii', event: '71st Ōza, Game 4 · 11 October 2023', learnerSide: 'w',
      sources: [ouza('71st', 4, 'http://live.shogi.or.jp/ouza/kifu/71/ouza202310110101.html')],
    },
  },
  {
    id: 'Z4', title: 'Fujii finds a safe drop', category: 'endgame', level: 'intermediate',
    start: 'l4Sknl/2p2sn2/3p3g1/p2+B1pp1p/5P1pP/P1P3P2/2KS1S3/2G1G2R1/L+r6L b GNbn6p 99',
    goal: 'You play Black, as Sōta Fujii against Takumi Itō. Without giving check, threaten mate in one.',
    finish: 'Itō resigned here. The gold guards 3b. If White ignores the threat, the gold takes the knight there for mate, or the silver takes it and promotes. An unpromoted silver would let the king escape to 2b.',
    moves: [
      { usi: 'G*4c', hint: 'Which drop threatens mate in one with a piece White can’t take?', why: 'Your gold drops on 4c. The silver on 4b can’t take it, because your horse on 6d would then check the king along the diagonal. If White ignores the threat, your silver takes the knight on 3b and promotes for mate.' },
    ],
    historical: {
      players: 'Sōta Fujii – Takumi Itō', event: '73rd Ōza, Game 4 · 7 October 2025', learnerSide: 'b',
      sources: [ouza('73rd', 4, 'http://live.shogi.or.jp/ouza/kifu/73/ouza202510070101.html')],
    },
  },
  {
    id: 'Z5', title: 'Saitō sets up a mate on the back rank', category: 'endgame', level: 'intermediate',
    start: 'l1kg1+R2l/2g6/1Gs1p3p/1ppps4/p5p2/2P6/PP+bn4P/LS7/KNS4+rL b G2N2Pb5p 87',
    goal: 'You play Black, as Shintarō Saitō against Yoshiharu Habu. Without giving check, threaten mate in one.',
    finish: 'The game excerpt stops here. Once your silver takes the horse, the dragon still threatens mate on 6a. Saitō won the game.',
    moves: [
      { usi: 'G*5b', hint: 'Which drop threatens mate in one with a piece White can’t take?', why: 'Your gold drops on 5b and guards 6a. White’s gold on 6a can’t take it: your dragon pins it against the king. If White ignores the threat, the dragon takes on 6a for mate.' },
      { usi: '7g8h', why: 'Habu’s horse takes your silver on 8h with check.' },
    ],
    historical: {
      players: 'Shintarō Saitō – Yoshiharu Habu', event: '88th Kisei, Game 3 · 1 July 2017', learnerSide: 'b',
      sources: [kisei('88th', 3, 'http://live.shogi.or.jp/kisei/kifu/88/kisei201707010101.html')],
    },
  },
  {
    id: 'Z11', title: 'Nagase attacks a boxed-in king', category: 'endgame', level: 'intermediate',
    start: 'ln1gs2n1/r4lkg1/pp1P+N2p1/4ppp2/B1p6/7P1/P2Gs1+s1P/5PPLs/L3PGKb1 w R3Pnp 108',
    goal: 'You play White, as Takuya Nagase against Toshiaki Kubo. Without giving check, threaten mate in one.',
    finish: 'The game excerpt stops here. You now have a forced mate in seven, starting with the knight jumping to 4h and promoting with check. Nagase played it, and Kubo resigned.',
    moves: [
      { usi: 'N*3f', hint: 'Which drop threatens mate in one with a piece Black can’t take?', why: 'Your knight drops on 3f, where nothing can take it. Next move it could take the lance on 2h and promote for mate. Your promoted silver on 3g could also take the lance for mate.' },
      { usi: '3h3g', why: 'Kubo’s pawn takes your promoted silver on 3g.' },
    ],
    historical: {
      players: 'Toshiaki Kubo – Takuya Nagase', event: '68th Ōza, Game 5 · 14 October 2020', learnerSide: 'w',
      sources: [ouza('68th', 5, 'http://live.shogi.or.jp/ouza/kifu/68/ouza202010140101.html')],
    },
  },
  {
    id: 'Z1', title: 'Habu strikes at a thinly guarded king', category: 'endgame', level: 'advanced',
    start: 'lR4s1l/1pg6/p1k1+Ppn1p/2sp5/6GpP/1G3+bP2/PPpPS1SP1/9/LN3K1NL w RN3Pbgp 106',
    goal: 'You play White, as Yoshiharu Habu against Toshiyuki Moriuchi. Without giving check, threaten mate in three.',
    finish: 'Moriuchi resigned here. If Black does nothing, a gold drop on 3i checks, the king’s only move is to 5i, and a silver drop on 6h, guarded by your horse, is mate.',
    moves: [
      { usi: '4f5g', hint: 'Which capture threatens mate in three, where Black can’t take your piece back?', why: 'Your horse takes the silver on 5g, where nothing can take it. Now you hold a gold and a silver.' },
    ],
    historical: {
      players: 'Toshiyuki Moriuchi – Yoshiharu Habu', event: '85th Kisei, Game 1 · 2 June 2014', learnerSide: 'w',
      sources: [kisei('85th', 1, 'http://live.shogi.or.jp/kisei/kifu/85/kisei201406020101.html')],
    },
  },
  {
    id: 'Z2', title: 'Fujii’s threat survives the block', category: 'endgame', level: 'advanced',
    start: 'l5G1R/3+L4n/p3p1sgk/2p2Nppp/PL7/2P1b1P2/NPSP1+p3/5p2R/L2K5 w B2SNP2g4p 138',
    goal: 'You play White, as Sōta Fujii against Takuya Nagase. Without giving check, threaten mate in three.',
    finish: 'Nagase resigned here. If Black does nothing, your tokin checks from 5h, the king’s only move is to 7i, and a gold drop on 7h, guarded by the horse, is mate.',
    moves: [
      { usi: '5f6g+', hint: 'Which capture threatens mate in three and also guards 6h, in front of Black’s king?', why: 'Your bishop takes the pawn on 6g and promotes. As a horse it also guards 6h. Black can still block on 7h, but then a gold drop on 6h, guarded by the horse, starts a new mate.' },
    ],
    historical: {
      players: 'Takuya Nagase – Sōta Fujii', event: '93rd Kisei, Game 2 · 15 June 2022', learnerSide: 'w',
      sources: [kisei('93rd', 2, 'http://live.shogi.or.jp/kisei/kifu/93/kisei202206150101.html')],
    },
  },
  {
    id: 'Z9', title: 'Fujii closes in on the corner', category: 'endgame', level: 'advanced',
    start: 'l4ksnl/7g1/p2ppr1pp/6P2/3G1g3/PP2P4/1pS+n1+p2P/K8/LN2GR2L w BSN5Pbsp 86',
    goal: 'You play White, as Sōta Fujii against Akira Watanabe. Without giving check, threaten mate in three.',
    finish: 'The game excerpt stops here. The knight capture removed the mate threat, but Fujii kept attacking with drops, and Watanabe resigned after three more moves.',
    moves: [
      { usi: '6g7g', hint: 'Which move threatens mate in three?', why: 'Your promoted knight takes the silver on 7g, the piece that guarded 8h. Next move your pawn could promote on 8h with check, the king would have to step to 9g, and the promoted knight would mate from 8g.' },
      { usi: '8i7g', why: 'Watanabe’s knight takes your promoted knight.' },
    ],
    historical: {
      players: 'Akira Watanabe – Sōta Fujii', event: '91st Kisei, Game 2 · 28 June 2020', learnerSide: 'w',
      sources: [kisei('91st', 2, 'http://live.shogi.or.jp/kisei/kifu/91/kisei202006280101.html')],
    },
  },
  {
    id: 'Z10', title: 'Nagase hunts the runaway king', category: 'endgame', level: 'advanced',
    start: 'G3+R4/3g1p3/1gn4p1/1kpb1Pp1p/1p5P1/1PPpp1P1P/LSN2L3/1SS1P3+n/K1G2r1NL b 2Pbslp 171',
    goal: 'You play Black, as Takuya Nagase against Toshiaki Kubo. Without giving check, threaten mate in three.',
    finish: 'The game excerpt stops here. Nagase took the bishop on 6d with his dragon next, and Kubo resigned four moves later.',
    moves: [
      { usi: '5a6b', hint: 'Which capture wins the piece you need for a mate in three?', why: 'Your dragon takes the gold on 6b. Next move a gold drop on 9e would check, the king would have to step to 9c, and your gold on 9a would mate from 9b.' },
      { usi: 'L*9d', why: 'Kubo drops a lance on 9d, which guards 9e. The gold drop there no longer mates.' },
    ],
    historical: {
      players: 'Takuya Nagase – Toshiaki Kubo', event: '68th Ōza, Game 1 · 3 September 2020', learnerSide: 'b',
      sources: [ouza('68th', 1, 'http://live.shogi.or.jp/ouza/kifu/68/ouza202009030101.html')],
    },
  },
  {
    id: 'Z16', title: 'Habu attacks the king in the open', category: 'endgame', level: 'advanced',
    start: 'ln7/1r2P2n1/3+P4l/4+Bb1pp/ppS1sgk2/3G2pN1/PP1S1g1PL/1KG5R/LN7 b s8p 129',
    goal: 'You play Black, as Yoshiharu Habu against Toshiyuki Moriuchi. Without giving check, threaten mate in three.',
    finish: 'The game excerpt stops here. You must answer the check first. Habu took the bishop with his horse and went on to win the game.',
    moves: [
      { usi: '6f5e', hint: 'Which capture threatens mate in three?', why: 'Your gold takes the silver on 5e. Next move your horse could take the gold on 4e with check, the king would have to step to 2e, and that gold, dropped on 1f, would mate.' },
      { usi: '4d5e', why: 'Moriuchi’s bishop takes your gold on 5e with check.' },
    ],
    historical: {
      players: 'Yoshiharu Habu – Toshiyuki Moriuchi', event: '85th Kisei, Game 2 · 21 June 2014', learnerSide: 'b',
      sources: [kisei('85th', 2, 'http://live.shogi.or.jp/kisei/kifu/85/kisei201406210101.html')],
    },
  },
  {
    id: 'Z14', title: 'Habu sets up a mate in five', category: 'endgame', level: 'advanced',
    start: 'l5knl/2r3g2/+b3+Ns3/p1ppppppp/7l1/P3PPP1P/1P1SG3+B/6K2/1N3R2L w 2GSNs4p 98',
    goal: 'You play White, as Yoshiharu Habu against Takuya Nagase. Without giving check, threaten mate in five.',
    finish: 'The game excerpt stops here. The gold drop removed the mate threat. Habu kept attacking and won the game.',
    moves: [
      { usi: '9c5g', hint: 'Which move threatens mate in five?', why: 'Your horse takes the gold on 5g. Next move a silver drop on 2i would check. If the king steps to 3g, a gold drop on 3h mates. If the rook takes the silver, a gold drop on 4g checks, the king has to step to 4i, and the horse mates from 4h.' },
      { usi: 'G*5h', why: 'Nagase drops a gold on 5h, attacking your horse.' },
    ],
    historical: {
      players: 'Takuya Nagase – Yoshiharu Habu', event: '87th Kisei, Game 5 · 1 August 2016', learnerSide: 'w',
      sources: [kisei('87th', 5, 'http://live.shogi.or.jp/kisei/kifu/87/kisei201608010101.html')],
    },
  },
  {
    id: 'Z15', title: 'Fujii’s quiet start to a mate in five', category: 'endgame', level: 'advanced',
    start: 'ln5+P+B/1r3k3/2p1pg3/p2p2sgp/1pP1N4/PP2PP+s1P/1S1P5/2G3r2/LNK5L w BL2Pgsn2p 84',
    goal: 'You play White, as Sōta Fujii against Takayuki Yamasaki. Without giving check, threaten mate in five.',
    finish: 'The game excerpt stops here. You must answer the check first, and once your silver takes the knight back, the mate threat is gone. Yamasaki resigned five moves after the excerpt ends.',
    moves: [
      { usi: '8e8f', hint: 'Without dropping a piece, which move threatens mate in five?', why: 'Your pawn takes the pawn on 8f and now faces the silver on 8g. Next move a silver drop on 8h would start a mate in five.' },
      { usi: '5e4c+', why: 'Yamasaki’s knight takes your gold on 4c and promotes, checking your king.' },
    ],
    historical: {
      players: 'Takayuki Yamasaki – Sōta Fujii', event: '95th Kisei, Game 1 · 6 June 2024', learnerSide: 'w',
      sources: [kisei('95th', 1, 'http://live.shogi.or.jp/kisei/kifu/95/kisei202406060101.html')],
    },
  },
];

export const threatIntros = {
  Z1: { benefit: 'A threat is stronger when the threatening piece can’t be taken.', watch: 'If Black can take the threatening piece, ask whether that stops the mate and what it costs.' },
  Z2: { benefit: 'The best threat still works after the defender’s natural block.', watch: 'Check what your piece guards after the move, not only what it captures.' },
  Z3: { benefit: 'One quiet drop that covers the last escape square can turn a planned check into mate.', watch: 'Count the king’s escape squares after the check you want to give.' },
  Z4: { benefit: 'A pinned defender cannot leave its line to take a dropped piece.', watch: 'Before dropping beside a defender, check whether it is free to capture.' },
  Z5: { benefit: 'A piece that blocks a check to its own king is pinned and cannot leave the line to capture.', watch: 'A supporting drop must survive the reply, or the threat disappears.' },
  Z6: { benefit: 'A capture that also threatens mate gains material and time together.', watch: 'A threat that costs a piece can still pay, if you win material back.' },
  Z7: { benefit: 'A threat can be worth giving up material.', watch: 'Before you count material, count what each piece near the king guards.' },
  Z8: { benefit: 'A threat with two different mates is harder to meet than a threat with one.', watch: 'A piece you capture goes to your hand and can deliver the second mate.' },
  Z9: { benefit: 'Removing one defender can turn a quiet position into a mate threat.', watch: 'Look at the checks you’d like to give next move, and at the pieces that stop them.' },
  Z10: { benefit: 'When your hand lacks the piece a mate needs, a capture can supply it.', watch: 'The defender can answer a drop mate by guarding the drop square.' },
  Z11: { benefit: 'A dropped piece the defender can’t take makes a threat that is hard to meet.', watch: 'Check what guards the square before you drop a piece next to the king’s camp.' },
  Z12: { benefit: 'A piece that guards the king’s last escape can turn a drop into mate.', watch: 'Check every square the king could escape to after your move.' },
  Z13: { benefit: 'A capture can supply the piece a drop mate needs.', watch: 'A piece dropped next to the king needs support. Check which squares your pieces guard after the move.' },
  Z14: { benefit: 'A piece far from the king can join the attack in one move.', watch: 'In a longer threat, every check must hold against every reply.' },
  Z15: { benefit: 'A small move can prepare a sacrifice that mates against every reply.', watch: 'Several drops also threaten mate here. Compare them with a threat made by a piece already on the board.' },
  Z16: { benefit: 'Taking the defender beside the king can leave a mate that uses the piece you win next.', watch: 'Several moves threaten mate here. Prefer the one that also wins material.' },
  Z17: { benefit: 'A capture near the king can set up a supported drop.', watch: 'A piece dropped next to the king needs support, and the king’s escapes must be covered.' },
};
