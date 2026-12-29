# What quests ask for (24 December 2026)

Part 4 of the owner's four-part prompt, and a standing rule from now on: **a quest is never gated behind a skill unrelated to it.**

**20 requirements were removed from 16 quests.** First Catch no longer asks for Carpentry 5. It asks for nothing except that Beams and Nails is done.

## How each requirement was judged

All 31 main quests, the miniquests and the 16 people's own quests were checked. Only main quests ask for skill levels. A level counts as **the quest's own** when the quest's steps are work in that skill, or hand over goods which that skill makes. Everything else is unrelated and went.

A test now applies the same rule to every quest from the game's data ([tests/quests.test.mjs](../tests/quests.test.mjs)), so a new quest cannot break it unnoticed.

## Everything removed

| Act | Quest | What it is about | Removed | Still asks for |
|---|---|---|---|---|
| 1 | **First Catch** | catching trout | **Carpentry 5** | nothing |
| 1 | A Full Table | fish and bread for a meal | Construction 5, Carpentry 5 | nothing |
| 1 | Settling In | boards, pots, cloth | Construction 8 | Carpentry 10 |
| 1 | The Open Door | cooking for neighbours | Construction 10 | Cooking 10 |
| 2 | First Harvest | wheat | Construction 10, Carpentry 10 | nothing |
| 2 | The First Boat | building a boat | Fishing 20 | Carpentry 20 |
| 2 | The Guild's Price | trading | Construction 20 | Trading 15 |
| 2 | Short Weights | trading | Construction 25 | Trading 20 |
| 3 | Nets and Sails | sailcloth and fish | Crafting 15 | nothing |
| 3 | The Harbour's Table | deep-water fish | Crafting 20 | nothing |
| 4 | Enforcers on the Road | the first caravan | Animal Care 15, Cartography 10 | nothing |
| 4 | The Caravan Must Get Through | a caravan and its defence | Animal Care 20, Cartography 15 | nothing |
| 4 | The Second Caravan | maps and a caravan | Animal Care 25 | Cartography 20 |
| 4 | Salim's Condition | the lesson, and the forest gate | Herbalism 30 | nothing |
| 5 | The Guild Reckons | the guild's accounts | Fishing 50 | Trading 50 |
| 5 | The Feast at the Masjid | cooking the feast | Construction 55 | Cooking 55 |

## Looked unrelated, judged genuine and kept

These are the ones to look at. Each can go with one word from the owner.

| Quest | Kept | Why |
|---|---|---|
| **The Hunter's Lesson** | Cooking 45 | One of its steps is to cook the meat, and it ends at Hassan's table. But any cook can cook meat, so the 45 is a choice, not a need |
| **The Town That Closed Its Gates** | Mining 50 | The great well takes 8 stone. Stone itself needs no such level |
| The Town's Own Ledger | Smithing 55, Herbalism 50 | Two of its three households ask for iron fittings and nails, and for herb tea |
| Three Doors | Carpentry 50, Farming 50 | Its households ask for planks and frames, and for wheat and dates |
| Water for the Road | Farming 35, Herbalism 20 | Its first step is to open the Oasis Road gate, which asks for Farming 25 and Herbalism 15 itself |
| The Wells Again | Farming 40, Herbalism 25 | Dates to plant and herbs for the beds are half of its work |
| The Silted Road | Carpentry 20 | It takes 6 planks to mend the road |
| The Garden Argument | Carpentry 15 | It mends a fence with 3 planks |
| The Guild's Notice | Carpentry 20 | It saws 60 planks for the boats |
| The Forge Town, The Second Fire | Mining 30 and 35 | They mine the iron that they smelt |
| Tools Before Winter | Crafting 25 | It throws 40 crucibles at the wheel |
| The Second Caravan | Cartography 20 | It draws four route maps, and a route map needs Cartography 20 |

Kept without question, because the skill is what the quest is about: Settling In (Carpentry 10), The Open Door (Cooking 10), The Silted Road (Construction 15), The First Boat (Carpentry 20), The Guild's Price and Short Weights (Trading 15 and 20), The Guild's Notice (Fishing 25), The Blocked Pass (Mining 25), The Forge Town and The Second Fire (Smithing 15 and 25), Tools Before Winter (Smithing 30), The Town That Closed Its Gates (Construction 50), Three Doors (Weaving 35), The Town's Own Ledger (Scholarship 40), The Guild Reckons (Trading 50), The Feast at the Masjid (Cooking 55).

## Quests that open a skill

First Catch opens Fishing, A Full Table opens Cooking, First Harvest opens Farming and The Hunter's Lesson opens the hunt. None of them asks for a level in the skill it opens. None did before.

## What did not change

- The order of every quest line, and every story prerequisite.
- The levels a quest asks for in its own skills.
- The four region gates: the Port road (Construction 15), the Mountain Pass (Mining 20, Smithing 12), the Oasis Road (Farming 25, Herbalism 15) and the Deep Forest (Woodcutting 20). They are gates on places, not on quests, and Quest Points gates stay as well.

## What it does to the length of the story

> **Settled by the owner, 24 December 2026: about 41 to 46 hours is the length of the main story.** The older figure of 53.5 hours no longer applies, and nothing is to be added to fill the difference.

**The main story is now about five hours shorter.** The removed levels were the hours of training that the pacing pass had put into the story.

| The timing bot, main story | Before | Now |
|---|---|---|
| A student | 42.8 h | **37.5 h** |
| A craftsman | 41.7 h | **36.7 h** |

A person takes longer than the bot. By the rule used in the pacing pass, a person needed about 47 to 52 hours before this change and needs **about 41 to 46 now**.

## One small thing that followed

Each skill's page lists what its levels bring, and never leaves ten levels empty. Six of the removed levels had been filling such a gap. In their place stand region tasks in the words they already have, marked as "A mark to aim for" like the others: Catch 60 fish in the masjid pond (Fishing 20), Bring in 60 fish on the net floats (Fishing 50), Shear 5 fleeces and Take 10 combs of honey (Animal Care 15 and 25), Gather 10 rare herbs (Herbalism 30), Hand in 5 work orders at the notice board (Construction 10). They open nothing. No new text was written.

## What was tested

- 4 new tests of the rule, run against the old data first. They named exactly the 20 requirements above.
- The timing bot played the whole game to the end, as a student and as a craftsman, with the new table.

## What only the owner's playtest can settle

**Not verified:** whether the first two acts now feel too quick for a new player, and whether anyone reaches a region gate and feels stopped there, now that the quests before it no longer build up those levels.

## 28 December 2026: Short Weights could not be started with a tap

A player had sold 60 goods to Fadi and the quest did not move.

**Why.** A tap or a click does the first thing that can be done with somebody. For Fadi and Huda, who keep shops, that was always to trade, even with a quest mark over their heads. "Talk to" stood only in the menu of a right-click or a long press. Short Weights is Fadi's own quest, so a player who only tapped him never took it on, and 60 sales counted for nothing. Its last step, telling Fadi, had the same fault. So did a step of The Guild's Notice, Huda's quest The Wells Again, two miniquests and three letters.

**Now.** While there is a word waiting with a shopkeeper (a quest mark, a letter for them, or a welcome to a guest), a tap talks to them. At any other time it opens the shop, as before. The menu still offers both, and the stall beside each of them still trades.

**Not changed.** Goods sold before the quest is taken on do not count towards its 60, as in every other quest that counts.

Four new tests in `tests/shopkeepers.test.mjs` play this by taps alone. All four fail without the fix. The earlier tests and the timing bot had asked for "Talk to" by name, which is why none of them saw it.
