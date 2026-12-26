# Audit fixes, the owner's lines, the falcon and the action button (25 December 2026)

The build is version **1.0.0**. Two things were not done as asked: the file named in A9 stays, because the game needs it, and the README's status line waits for the owner's word.

## Part A: the audit fixes

| Item | What changed | Where |
|---|---|---|
| **A1** Tests and docs | The public repository now holds the tests, the tools they need and every report that the data, the tests or the tools name. The README has the commands. The counts are at the end of this page | `tests/`, `tools/`, `docs/`, `package.json`, put together by `tools/public.mjs` |
| **A2** Keys | Every action with a key can be given another, by key position. A key that is taken is named, and the player swaps the two or chooses again. No action is left without a key. One button puts everything back. Each place that shows a key shows the present one | `src/ui/keys.js`, `src/ui/keyboard.js`, `src/ui/panels.js` |
| **A3** Combat beat | Standard (0.8s) or Slower (1.2s). The hold, its window, the presses and the warnings all stretch by the same amount. Damage, Resolve, XP and outcomes are the same on both. A change begins with the next fight | `src/core/fight.js`, `src/core/game.js` |
| **A4** Settings on the front page | The same Settings window as in the game | `src/ui/front.js` |
| **A5** Played time | Counts real time in the world, with talk, windows and the map. Only the front page and the pause menu are left out. A save keeps what it had | `src/core/played.js` |
| **A6** Clock in the opening | The clock stands still until the pages are finished or skipped. The same goes for two other scenes told in pages: **the evening calls** and **the feast**. Ordinary talk is unchanged | `src/core/game.js` |
| **A7** Colours | See below | `src/ui/rank.js`, `src/ui/icons.js`, `src/ui/chrome.js`, `src/ui/ui.js` |
| **A8** Frame rate | "Show frame rate" under Picture, off at first | `src/ui/ui.js` |
| **A9** Vendor file | **Not deleted.** The file is in use: lines 6 and 7 of `vendor/three/three.module.js` import `./three.core.js`. Without it the game does not start. A test now says so | `tests/launch.test.mjs` |
| **A10** Credits and version | Credits open from the front page and from the pause menu. The version is in `src/version.js` and `package.json`, and a test holds the two together | `src/ui/credits.js`, `src/version.js` |

### A7: what was checked for deuteranopia

**Changed, because only the colour told them apart:**

- **Equipment tiers:** one to six small notches on the picture of the item.
- **Foes' guard:** one to four bars under the number, as well as green, yellow, orange and red.
- **The cistern's map:** squares for works to mend, triangles for marks to read, stripes for roofs that drop stone, and words that say so. ([picture](figures/launch/cistern-map.jpg))
- **Needs:** ✓ or ✗ in front of what is met or missing.
- **Item pictures:** the almanac, the atlas, the ledger and the herb bundle now have different shapes.

**Checked and left alone:**

- **The gold destination mark and the green flag** differ in shape and in movement, and stay far apart in colour.
- **The metals' own colours** were not changed. Iron and steel are close, which is why the notches were added.
- **Clothes** have 32 pairs of cloaks and 52 pairs of work clothes that look close. Each always has its name beside it.
- **The dots on the maps, the hunt's panel and the furniture outline** already differ by shape or by words.

## Part B: the owner's lines

- **B1.** Shaykh Abdullah's lesson carries the corrected wording, brought in from `docs/OWNER-LINES-2026-12-25.docx` by `tools/import-lines.mjs`.
- **B2.** The seven lines for the snares and the captain's drills are in. **No placeholder mark reaches the player anywhere.** The marks for the falcon's words are kept in the data, and the game shows plain stand-in words until the owner has written hers. A test looks for a mark in every text the player can meet.

## Part C: the falcon

**The quest** opens after The Hunter's Lesson and asks for no level in anything. The falconer stands at the Deep Forest camp. The player first asks Shaykh Abdullah for the ruling; its words are the owner's to write (599).

| Lesson | What the player does |
|---|---|
| 1. Returns when sent | Sends it to a near mark, a far one and the near one again. Calls it when it looks to the glove |
| 2. Heeds a reprimand | Sends it four times. When it turns toward the wrong mark, calls it off before it gets there. A true flight is left alone |
| 3. Does not eat the catch | Sends it at a hare in the open and calls it back. Takes the hare, feeds the falcon by hand, then slaughters the hare |
| 4. Consistently | A flight, two call-offs and a catch in one row. One mistake begins the row again |

![A lesson on a phone](figures/launch/falcon-lesson.jpg)

**Afterwards** the falcon is the player's. The player names it, up to 18 letters. It rides on the glove, or stays on a perch at the house. It eats raw meat, hare or bird from the hand once a day. Unfed, the right moments are six tenths as long. It never dies, flies off or is lost.

**Hunting with it** is at the Deep Forest's three trails. The player judges the release and the recall. Hares and forest birds cross by a fixed table. Hare and bird meat can be cooked, eaten and sold. A hunting level of 99 makes the right moments half as long again. No outcome is rolled.

**On a small screen** the view leans toward the mark or the game, so that both stay in the picture.

**The save** is now version 7. An older save gains the falcon's place and loses nothing.

### The pace

Hours of Hunting from 1 to 99, played by the test's own player:

| Way | Hours | Settled on 23 and 24 December |
|---|---|---|
| The bow | 14.2 | 14.2 |
| Waiting only | 14.7 | 14.8 |
| The falcon beside the bow | 14.1 | new |

- **Two of the falcon's own numbers were changed** so that it does not outrun the bow: the wait before the first animal (1 to 3 seconds) and how far off it starts (7 to 9 metres). Before that it gave 13.8 hours.
- **Nothing of the settled ways was touched.**
- **At the trails alone,** at levels 50 and 90, it gives about 3% more XP an hour than the bow: 17,200 against 16,700.
- **The test's player never misses.** An unfed falcon costs it almost nothing, and people will feel it more.

### For the owner to write

`docs/PLACEHOLDER-LINES-ADDENDUM-14.docx`, **583 to 658**. It is with the owner and not in the public repository.

| Numbers | What they are |
|---|---|
| 583 to 586 | The falconer's name, the falcon as a thing, the quest's name, the place |
| 587 to 593 | The journal's text |
| 594 to 598 | The falconer's greeting, the offer, yes, no, and the reminder to ask the shaykh |
| **599** | **The ruling, from the owner's library** |
| 600 to 609 | The lessons, the praise after them, the gift, and what he says later |
| 610 to 619 | What the game says when a moment is missed or met |
| 620 to 629 | Feeding, the perch, the naming, and the falcon as a way to hunt |
| 630 to 648 | The buttons and the short lines of the hunt |
| 649 to 657 | The perch, hare and bird, raw and cooked |
| 658 | The falconer's day, to approve |

## Part D: the action button

**One place decides:** `deed()` in `src/ui/deed.js`. The key, the line and the button all ask it, and a test holds them to it. What the key does, and in which order, is as before.

| | Where | Size |
|---|---|---|
| **The line** (keyboard and mouse) | Centred, just above the Resolve bar | 34 pixels high |
| **The button**, upright phone | Right side, above the Resolve bar | 84 pixels |
| **The button**, phone on its side, tablet, touch laptop | Right side, above the ribbon | 92 pixels, or 72 on the smallest phones |

![The line on a desktop](figures/launch/action-desktop.jpg)

![The button on a phone](figures/launch/action-phone.jpg)

![Nothing to do: the button goes quiet in its place](figures/launch/action-phone-idle.jpg)

![A phone on its side](figures/launch/action-phone-side.jpg)

- **It appears with the first touch** and then stays for the session. Mouse and keyboard play never shows it.
- **It can be pressed with one thumb while the other walks.**
- **The words are the ones the pointer already shows:** "Chop: Tree", "Talk to Captain Sulayman". No new words were needed.
- **Hidden** in talk, fights, windows, photos, placing furniture, sleep and during a hunt, which has its own buttons in the same corner.
- **No picture exists yet for these, so they show a plain gold dot:** opening a gate, the cistern's stairs, going up, the marks to read, things found below, draining, the falcon's perch and feeding it.
- **Speed on High:** no difference could be measured. The published build and this one ran at 18.0 and 17.6 frames a second each, turn about, with the laptop on battery. On battery this laptop is far below 60 with either build.

**Only a real phone can settle:** whether the thumb reaches the button in comfort, and whether its words can be read at a glance.

## Words written for the screens

These name buttons and settings, and are here for the owner to check. None is game content.

- **Keys:** "Choose a key to change it, then press the new one. Choose it again to leave it as it is." "Press a key" · "… is already “…”. Change the two over, or choose another key." · "Those two cannot change places. Choose another key." · "Change them over" · "Choose another key" · "Leave it" · "… belongs to the browser. Press another key." · "The two keys have changed places." · "Every key is as it was." · "Reset controls to defaults" · "Keyboard" · "Mouse and touch" · and the names of the actions in `src/ui/keys.js`
- **Combat beat:** "Standard (0.8s)" · "Slower (1.2s)" · "The slower beat is the same fight at a gentler pace: nothing in it is easier or harder. A change begins with your next fight."
- **Picture and reading:** "Show frame rate" · "Hide frame rate" · "… fps" · "High contrast also makes the edges of things plainer."
- **Front page and credits:** "Settings" · "Credits" · "Back to Settings" · "Close" · "Version 1.0.0" · "Made with" · "three.js, which draws the valley. It is used under the MIT licence:"
- **The cistern's map:** "Gold squares: works to mend. Green triangles: marks to read. Orange stripes: roofs that drop stone. Blue across a passage: water."
- **The falcon's lessons:** "… of …", for how far the lesson has come

## For the owner to decide

1. **The README's status line** still says "In playtest". Which word should stand there?
2. **The wiki** does not know the falcon, the new settings or the action button yet. It has to be made again from the game.

## Checks

| Check | Result |
|---|---|
| `npm test`, from a fresh clone of the public repository | **468 tests, 468 passed, 0 failed, 0 skipped** |
| of those, the rules: `npm run test:quick` | 462 of 462 |
| of those, whole games from a new save to the end | 6 of 6, one for each class. They ran just before the last edits, which touched no file of the game: only this page, the README, the commands and one more test |
| `node tests/touch.mjs`, real touches, clicks and keys on the page | 265 checks, all good. Two failed at first while three browsers ran together, and passed when that part ran alone |
| `node tests/ride.mjs`, the opening on the page | 43 checks, all good, in three of its seven parts |
| The action line and button, at seven sizes of screen | No faults |

**The build that was online before this** (`9d0f1fe`), with the tests as they were then: 385 of 385 passed. The whole games were not played again on it.

**Tests that were changed, and why.** Those older tests, run on the new build, give 380 passed and 5 failed. All five asked for something that this work was meant to change:

- `lines`: 346 of the owner's lines became 353, and no line given out before the falcon waits any more.
- `moves`: the captain's three drills were expected to be placeholders. They are now expected to be the owner's words.
- `layout`: the falconer's camp is allowed to be new. A second test holds that nothing else has moved for it.
- `people`: every small quest has a remark that somebody makes about it later. The falconer's quest has none, because none was asked for.
- `wiki`: a quest may have no coins as its reward.
