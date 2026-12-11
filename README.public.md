[![Like a Dragon: Kenzan! Side Content Guide](assets/kenzan-readme-hero.png)](https://neophoriac.github.io/kenzan-guide/)

**Version {{VERSION}}.** A free fan guide to the side content of *Like a Dragon: Kenzan!*, written for the English translation patch. It covers all 140 substories and everything on the in-game Completion List, with an interactive map, progress tracking from your own save and a complete shogi trainer.

**[Open the guide](https://neophoriac.github.io/kenzan-guide/)** · [Interactive map](https://neophoriac.github.io/kenzan-guide/#quest-map) · [Standalone map](https://neophoriac.github.io/kenzan-guide/map.html) · [Shogi](https://neophoriac.github.io/kenzan-guide/#shogi-game)

Everything runs in your browser. There is nothing to install and no account to make, and your progress stays on your device. The guide works on phones too.

This project was built with AI assistance while playing the English translation.

## Substories and the interactive map

[![A substory step on the interactive map: the quest card beside its pins in Gion](assets/readme/map.webp)](https://neophoriac.github.io/kenzan-guide/#quest-map?quest=2&step=1)

- **Walkthroughs for all 140 substories**, step by step, with their requirements, timing windows and rewards, plus a list of missable quests and rewards.
- **Set your story objective once.** Lists hide what you can't reach yet, say how many entries they hide and why, and can show them in place. The guide can also follow your save's story progress for you.
- **An interactive map of Gion, Rakugai and beyond.** Each quest step sits on a lettered pin, and you can step through a quest on the map. Layers show buildings, landmarks, save points, palanquins, Revelations, travel routes and location photos, along with collectibles such as locker keys, turtles and one-time pickups.
- **Search the whole guide** for quests, items, weapons and places, and share a link to any quest step or place on the map.

## Track your completion

[![The completion tracker in the Kenzan Classic theme](assets/readme/tracker.webp)](https://neophoriac.github.io/kenzan-guide/#completion-tracker)

- **One tracker for 981 goals**: the nine categories of the in-game Completion List, from food and drink to Heat Actions and weapons, plus the guide's own checklists for substories, collectibles, locker keys, training, tournaments and sideshow performances. Choose which checklists count.
- **Two tracker themes.** Guide Classic is clean and readable. Kenzan Classic recreates the game's own menus, with silver rails, green rows and the twin dragons.
- **Checklists** for training, inventions, collectibles, yūjo routes, Revelations and the Hozoin Coliseum.

### Import your progress

Import a Kenzan `USERDATA` file from RPCS3, or connect its `savedata` folder for read-only auto-sync in desktop Chrome or Edge.

For a save copied from a PS3, choose the save folder or its ZIP containing both `USERDATA` and `PARAM.PFD`. The guide decrypts it locally and shows a progress preview first.

The guide never uploads or edits your save files. Progress, preferences and the pins you add to the map are stored in your browser. Browsers can clear stored data (Safari after 7 days without a visit), so keep a copy of your pins with **Export** under **My pins**. **Apply checkmarks** adds the completion marks it recognizes and keeps the checks you already made.

## Shogi: play, learn and practice

[![A Dojo Library lesson: the question above the board, a hint arrow on the board and the goal beside it](assets/readme/shogi-lesson.webp)](https://neophoriac.github.io/kenzan-guide/#shogi-game)

- **Play the game's own CPU.** The guide runs Kenzan's original 2008 shogi CPU in your browser, with the original settings for all 11 challenges and all 31 ranked opponents. Free play adds two modern engines, YaneuraOu with Suisho Petite and Fairy-Stockfish, for stronger games and move suggestions. It also offers Lesserpyon, a simple 2007 engine by Yasuhiro Ike, the programmer credited for Kenzan's CPU, and the closest public relative of that CPU. Free play also has Take Back and saved games.
- **Winning routes** for all 11 challenges and every ranked opponent, each proven against the original CPU.
- **The Dojo Course** teaches shogi from your first move to Kenzan's challenges: 198 exercises in 12 chapters. Clearing chapters raises your Path rank from 12-kyu to 1-dan, and **Skip ahead** lets experienced players test out of what they already know.
- **The Dojo Library** holds 161 step-by-step lessons on openings, castles, the middle game, endgames, threats of mate, classic games, Kenzan's own challenges and every ranked opponent. Each move asks a question. **Hint** first lights the squares that matter, then shows the move. Follow a plan, browse by topic or practice one tactic.
- **Prepare for an opponent.** For each ranked opponent, whether you move first or the CPU does, study the lessons its recorded win uses, rehearse that win move by move, then play the original CPU.
- **Five board and piece sets** in the styles of Kenzan, Yakuza 2, Yakuza 3 Remastered, Ishin! Remake and Yakuza Kiwami 3, with optional piece colors by type and English piece names on hover.

<p>
  <a href="https://neophoriac.github.io/kenzan-guide/#shogi-game"><img src="assets/readme/shogi-path.webp" alt="The Dojo Course's Path, with your rank and the first chapters" height="380"></a>
  <a href="https://neophoriac.github.io/kenzan-guide/#shogi-game"><img src="assets/readme/shogi-phone.webp" alt="A ranked-opponent lesson on a phone, with the hint arrow on the board" height="380"></a>
</p>

## Weapons and references

[![A weapon upgrade tree with the path to the selected weapon traced in gold](assets/readme/weapons.webp)](https://neophoriac.github.io/kenzan-guide/#weapon-tools)

- **All 227 completion weapons**: 17 upgrade trees and 35 standalone weapons drawn from the game's 175 blacksmith recipes, with the game's own weapon pictures and effects. Each weapon shows its base Attack, Force and Speed, recipe and fee, shop prices and sell value.
- **My weapons** lists the weapons in your save, with copies and equipment sets. **Compare weapons** sets two side by side, and **Dual-sword stance** works out any pairing of 84 katana and 54 kodachi.
- **Forging materials**: where to find the 45 materials and 21 books the blacksmith recipes use, and which weapons need each one.
- **References** for items, valuables, armor, accessories and turtle food, with their uses, sources and in-game artwork.

## Minigames and more

- **My turtles** reads your racing turtles from your save, with every saved stat explained. The experimental **race planner** simulates a race to help you choose a turtle. Its results are estimates, so real races can differ.
- Pages for training, inventions, yūjo, the Coliseum, minigames and gear, each with Previous and Next links through the guide.
- Light and dark themes, and controls sized for phones.

## Read the source

The [guide source](src/), [turtle race simulator](simulation/turtle-racing/) and their reference tables are available for reading. [SOURCE.md](SOURCE.md) explains the layout, the reference checker and the separate authoring dependencies.

- [PS3 import notes](docs/research/save-import-ps3.md): validation, key unwrapping and decryption, including the separate PFD-header checks used by a full PFD verifier.
- [The engines behind the board](docs/research/shogi-engines-in-the-guide.md): each shogi engine in the guide, what it needs and its license.
- [How Kenzan chooses a move](docs/research/shogi-how-kenzan-chooses-a-move.md) and [the original ranked CPU](docs/research/shogi-native.md): how the game's CPU searches and how the guide runs it.
- [Finding winning routes](docs/research/shogi-finding-winning-routes.md) and [ranked Shogi tactics](docs/research/shogi-ranked-learn.md): how the shortest wins against every challenge and ranked opponent were found and proven against the game's CPU, and a beginner-friendly plan for each ranked opponent.

## Credits

Thanks to the guide authors and translation team who made this project possible.

- Patrick Coffman (ThePatrick) for his walkthroughs. [GameFAQs](https://gamefaqs.gamespot.com/ps3/943326-ryu-ga-gotoku-kenzan/faqs/52464) · [Scribd](https://www.scribd.com/document/480711319/Ry%C5%AB-ga-Gotoku-Kenzan-sub-story-guide)
- KHHSubs for substory routes, maps, and references. [KHHSubs’ Kenzan guide](https://www.khhsubs.com/kenzan/)
- Aeris for the Japanese side content guides. [Aeris’ commission guide](https://coool.noor.jp/aeris/ryu3/kake01.html)
- The English translation team for bringing Kenzan to English-speaking players. [English translation patch](https://www.moddb.com/mods/ry-ga-gotoku-kenzan-english-translation-patch)
- The authors of [YaneuraOu](https://github.com/yaneurao/YaneuraOu), Suisho Petite, [Fairy-Stockfish](https://github.com/fairy-stockfish/Fairy-Stockfish) and Lesserpyon, whose engines play in the Shogi section. [The engines behind the board](docs/research/shogi-engines-in-the-guide.md) lists their licenses.

Map, weapon, item and shogi artwork comes from SEGA's Like a Dragon games. Like a Dragon: Kenzan! is by SEGA.
