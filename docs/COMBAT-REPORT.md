# The new moves in a fight: what was built (24 December 2026)

This is step 2 of the owner's combat prompt, with the nine proposals in [COMBAT-AUDIT.md](COMBAT-AUDIT.md), the game's own way: the player holds, and only the other side presses. Who wins, what a loss costs, the four sparring strengths, the daily limit and the 0.8-second rhythm are as they were.

## The controls

| Move | Keyboard | Mouse or finger |
|---|---|---|
| Hold your ground, and a steady hold when it is on the beat | Space | The large button, in the middle |
| Heavy hold | E | The button to its right |
| Brace | Q | The button to its left |
| Eat, Yield, Flee | none, as before | The row below: food on the left, Yield and Flee on the right |

- A button acts when the finger lands, not when it lifts, so that a beat can be hit.
- Yield moved from the left to the right, so that it is never under the thumb that braces.
- Outside a fight, E and Q still turn the view. In a fight nobody walks, so the joystick is put away, as before.
- With a bow there is no heavy hold and no steady hold. The brace works.

## What each move does

| | Number | |
|---|---|---|
| Steady hold | 25% more nerve | The hold lands within 150 milliseconds either side of the beat. The button's edge lights up for exactly that long |
| Heavy hold | 1.75 times the nerve | Same 0.8-second wait. **Until the next ordinary hold, any press costs double.** The Resolve bar has a dashed red edge and "×2" for as long as that lasts |
| Heavy hold straight after a steady one | 1.75 × 1.25 | |
| Brace | The next press costs half | It lasts 0.8 seconds and puts the next hold off by 0.8 seconds |
| A foe's heavy press | Costs double | Braced, it costs the same as an ordinary press |
| The warning | 0.8 seconds | The foe draws back, a red sign with a closing ring shows by its name, and two quick knocks sound |

**Which presses are heavy.** The count is fixed for each kind of foe and never rolled.

| Foe | Pattern |
|---|---|
| Raiders, the five highwaymen and the captain | Every 4th |
| Guild enforcers | Every 3rd |
| Wolves | The 4th and the 5th of every five |
| Boar | The 1st, as it charges, then every 5th after it |

There is no `Math.random` in any of it. The nerve a hold takes still comes from the game's own fixed sequence, as before.

## Settled while building

| Question | What the game does |
|---|---|
| Would fast tapping hit every beat? | No. A tap well before the beat spoils that beat's steady hold, so hammering the button gives ordinary holds only. A second tap within 0.2 seconds of a hold is forgiven |
| May the player brace while the button is still filling? | Yes, at any moment. Otherwise some warnings would come when nothing can be done about them. It always costs one whole beat |
| Would bracing slow Attack down? | It did: 15.7 hours. See the next part |

## The hours

XP is paid on the ordinary part of a hold only, as approved. The bot then took 14.0 hours playing plainly, 15.7 bracing every heavy press and 16.0 using every move, because each brace costs a hold. Two changes brought all of it back into the range:

1. **A braced heavy press teaches Attack and Strength** what the hold it replaced would have taught.
2. **Fighting pays 3 to 5% more XP.** In `data/web/pace.json`, Attack and Strength went from 24 and 153 to 23.3 and 148.4, and Defence from 1.9 and 24.2 to 1.8 and 23. A lower number pays more. The game-wide dial was not touched, so no other skill changed.

| From 1 to 99, on Standard | Before | Holding plainly | Bracing heavy presses | Using every move well |
|---|---|---|---|---|
| Attack, and Strength with it | 13.5 h | **13.6 h** | **12.9 h** | **13.0 h** |
| Defence | 13.4 h | **13.9 h** | **13.0 h** | **12.5 h** |

These are the bot's hours. It never mistimes a beat, so a person will be somewhere between the columns.

## The captain's yard

After the first lesson, Captain Sulayman's list has three drills: steady hold, heavy hold and brace. In each one, only the move being taught moves him. They pay half XP under the same daily limit, and Resolve comes back at the end. They are for a staff, a cudgel or bare hands, not the bow.

His three lines are placeholders, 561 to 563. The names on the buttons and in his list are 564 and 565. All five are in `PLACEHOLDER-LINES-ADDENDUM-12.docx`.

## On small screens

- The foe's name and the red sign look for the nearest free place, so that messages, the map, the fight box and the player's head never cover them, and the sign is drawn over the rising numbers.
- During a fight on a phone, the tracker folds to its first line and only the newest message shows.
- On the smallest phones with large text, the tracker waits until the fight is over and a message shows three lines. The Valley Record keeps the latest messages in full.

## Checked

- **All 292 tests pass,** with 22 new ones for the moves, the patterns, the warnings and the drills. Six full playthroughs are among them.
- **By finger and by key,** on the real page: 20 checks of the moves, and 82 of everything the joystick and the interface did before. A simulated finger that follows the light lands a steady hold every time; hammering never does. (In one run with four browsers open at once, two of the joystick checks failed, because the page was slow enough for a drag to count as a long press. Run again with less load, twice each, both passed.)
- **The warning is never covered,** at five sizes of screen with ordinary and with large text, while messages show.
- **The whole story,** played with real clicks: 51 of 51 steps at 1366×768 by mouse and at 390×844 by finger, with no errors.
- **The frame rate has not changed.** In a running fight, at High on the owner's laptop, on battery: 58.4 pictures a second with the new moves and 58.9 before, from four readings each, taken in turn. Single readings lay between 55 and 62 both times. The new rules and the sign cost less than a tenth of a millisecond a picture.

Pictures are in `docs/audit/combat`.

## What only a playtest can settle

None of this has been tried by a person, or on a real phone.

- **Whether the beat can be read and hit with a thumb.**
- **Whether 150 milliseconds is fair on a slow phone.** At 20 frames a second it is about three pictures either side.
- **Whether bracing feels worth a hold.** For most foes it is a small saving; it matters most against wolves and enforcers, and straight after a heavy hold.
- **How the warning sounds** through a phone's speaker, and whether it is seen in time.
- **The iPhone.** Everything here was checked in Edge, with simulated fingers.

Each number is one entry under `moves` in `data/web/roads.json`, so any of them can be changed after a playtest without touching the code.
