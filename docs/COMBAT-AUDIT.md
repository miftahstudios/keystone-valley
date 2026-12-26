# Combat improvements, step 1: the audit

> **Answered and built.** The owner chose to keep the game's way, with the nine proposals below. What was built, with every number, is in [COMBAT-REPORT.md](COMBAT-REPORT.md). This page stays as it was written before that.

The owner's prompt of 24 December 2026 asks for the audit first, and says: "If any addition below contradicts what the audit finds, stop and report it instead of improvising." It does contradict, in six places. **Nothing in combat has been changed.** Each place has a proposal below, waiting for the owner's answer.

Found in: `src/core/fight.js`, `src/core/road.js`, `data/Design/combat.json`, `data/web/roads.json`, `src/ui/ui.js`.

## How a fight works today

**The player's moves**

| Move | Keyboard | Mouse or finger |
|---|---|---|
| Hold your ground (with a bow: Loose an arrow) | Space | The large button in the fight box |
| Yield | none | Button |
| Flee, where a load can be lost | none | Button |
| Eat | none | Up to seven foods in the fight box |

Space is the only key a fight listens to. Nobody can walk during a fight, by keys or by the thumb joystick.

**Two different bars**

- **Nerve is the foe's.** Each hold that gets past the foe's guard takes 6 to 11 nerve, more with Strength and the weapon. At 0 the foe gives up.
- **Resolve is the player's.** Each press by the foes takes 2 to 5 Resolve, less with Defence and armour, by 60% at most. At 0 the player yields.
- **Resolve comes back** from food, herb tea, rest and the Valley Lantern. Nothing in a fight gives it back except eating.

**The rhythm**

- A hold is one tap and lands at once. **The 0.8 seconds is the wait after it**, shown by the button filling. A tap before it is full does nothing.
- The foes press together, **once every 1.6 seconds, however many they are**. At the caravan the gap shortens wave by wave, down to 0.8 seconds.

**Each kind of foe**

| Foe | Nerve | How it behaves |
|---|---|---|
| Raider, and the five highwaymen | 30, and 60 to 200 | Walks up, stops 2.7 metres away, presses on the shared 1.6-second clock |
| Enforcer | 42 | The same |
| Wolf | 24 | The same |
| Boar | 34 | The same |
| Captain Sulayman, sparring | 40, 90, 160, 260 | The same |

They differ only in nerve, guard and looks. A press has no movement of its own on the screen, only the number that rises and a small shake of the view.

**The time it takes:** Attack from 1 to 99 was last measured at 13.5 hours.

## Where the prompt and the game disagree

| | The prompt says | The game does |
|---|---|---|
| 1 | The player presses, and a press drains the enemy | The player only holds, and **the hold** wears the enemy down. Presses belong to the foes |
| 2 | Holds build Resolve | Nothing in a fight builds Resolve but food |
| 3 | A hold is completed after 0.8 seconds | A hold lands at once, and the 0.8 seconds comes after it |
| 4 | Buttons work alongside the joystick | The joystick is put away in a fight, because nobody walks in one |
| 5 | Heavy presses drain more, and Attack stays inside 12 to 14 hours | XP is paid for each point of nerve taken, so more nerve in the same time shortens Attack |
| 6 | The bow stays as it stands | The bow uses the same hold, so a stronger hold would change the bow too |

## The proposals

**1. Keep the game's own words and direction.** The prompt's "press" becomes a second kind of hold. The existing hold stays as it is. The new one is the heavy hold. The other way is to rebuild combat so that holds build Resolve and the player presses. That would change every fight, the frozen numbers and the captain's first lesson, and it would have the player attack, where the design says nobody strikes first.

**2. Steady hold: 25% more nerve.** It replaces "builds extra Resolve". No Resolve comes from holding, so food keeps its worth.

- The beat is the moment the button is full. The window is **150 milliseconds either side**.
- A tap up to 150 milliseconds early is kept and lands on the beat, so holds still never come faster than one every 0.8 seconds.
- A heavy hold straight after a steady one also takes 25% more.
- The button's edge pulses once on the beat.

**3. Heavy hold: 1.75 times the nerve of a hold.** It uses the same 0.8-second wait. Until the next ordinary hold lands, any press costs the player double Resolve.

**4. Brace.** It takes the place of one hold. For 0.8 seconds, a press costs half.

**5. The foes' heavy presses: double an ordinary press, on a fixed count.** One breath (0.8 seconds) before, the foe draws back and an icon shows on its panel.

| Foe | Which presses are heavy | Resolve lost if never braced | If every one is braced |
|---|---|---|---|
| Highwayman, raider, the captain | Every 4th | 25% more than today | The same as today |
| Enforcer | Every 3rd | 33% more | The same |
| Wolves | The 4th and 5th of every five, one after the other | 40% more | The same |
| Boar | The first, as it charges, then every 5th after | 20% more | The same |

A player who braces each time loses what they lose today. Bracing costs a hold, so those fights last a little longer. No group in the game mixes two kinds, so one count serves the whole group.

**6. XP is paid on the ordinary part only.** The extra nerve from steady and heavy holds pays no XP. A minute of fighting then teaches about what it does today, whichever moves are used, and Attack should stay near 13.5 hours. The bot would measure it twice, playing plainly and playing well, and both must land between 12 and 14 hours. Without this, a player who times everything well would take up to 1.7 times the nerve per minute and fall out of the range.

**7. The bow stays exactly as it is.** No steady or heavy hold with it. Bracing works, because it is a stance.

**8. The controls.**

| Move | Keyboard | Finger |
|---|---|---|
| Hold | Space, as today | The large button, as today |
| Heavy hold | E | A button to its right |
| Brace | Q | A button to its left |

E and Q turn the view outside a fight and do nothing in one today. Yield, Flee and food stay as they are.

**9. The captain's yard.** Three drills, one for each addition, open after the first lesson. They pay like any spar: half XP, under the same daily limit. His new lines would be numbered placeholders in the next list.

**Kept as it stands:** who wins and loses what, escorts (a heavy press unsettles the person walking with you no more than an ordinary one), the four sparring strengths, the daily limit, and the game's fixed way of rolling (never `Math.random`).

**What only a playtest can settle:** whether the beat can be read and hit with a thumb, whether 150 milliseconds is fair on a slow phone, and whether bracing feels worth a hold.
