# Trees that could not be chopped (24 December 2026)

Part 3 of the owner's four-part prompt. **Every tree in the valley can now be chopped.** Until now, 145 of them could not.

## What the audit found

Every tree the page draws was listed and tried through the same path the F key uses.

| Trees inside the valley | Before | Now |
|---|---|---|
| Trees with a chop action (22 trees, 2 old oaks, 3 hardwoods) | 27, all working | 27, all working |
| Date palms and olive trees with a Pick action | working, for Farming | unchanged |
| **Trees that looked the same and did nothing** | **145** | **0** |

Of the 145, **100 are broadleaf trees, the same model as the trees that could be chopped**, and 45 are pines.

**The cause was one thing for all of them: missing registration.** The valley has two kinds of tree. The 27 were placed by hand, with an entry in the list of things the rules know. The other 145 come from two generators that dress the ground: the scatter of each region, and the two lines of trees between the Masjid Ground and the Deep Forest. Their places were known, the ground under them was closed to walking, and they were drawn. But they were never entered in the rules' list. F, a click, a tap, the long-press menu and the sparkle all read that list, so none of them ever reached these trees.

No tree failed for any other reason: no wrong data and no tree that was registered but out of reach.

## The fix

The generators now register each tree as they make it, as a tree like any other. There is no list of repaired trees, so a tree added to a region later is covered too. Each one gives 5 Logs, asks for a hatchet, falls to a stump and grows back.

- The valley looks the same. The same trees stand in the same places.
- The ground anyone can walk on is the same. A test compares it.
- 37 of these trees are drawn with a second, smaller stem beside the main one. It is part of the same tree and falls with it.

## Two decisions for the owner to know

**1. The pines are choppable.** They are a different model from the choppable trees, and nothing in the game ever chopped a pine. The prompt allows such a tree to stay scenery only if it reads clearly as scenery. A pine in the middle of a forest does not, so all 45 give Logs like the rest. No tree was left as scenery inside the valley.

**2. A felled tree of these grows back after two hours of the game's own clock.** This is the owner's decision of 24 December 2026. It was built as two hours of real play before, and is corrected.

- One hour of the game's clock is one minute of play, so the wait is **two minutes**.
- It follows the clock and not the seconds. Whoever rests by a fire, at an inn or at home finds the trees grown again.
- The 22 old trees keep their 14 seconds. Loading a save brings every tree back, as it always has.
- The number is `wild_tree.regrow_hours` in [data/web/design.json](../data/web/design.json).

**What it does to the climbs.** More wood close at hand shortens the skills that use it. Timed by the bot, from level 1 to 99:

| Hours from 1 to 99 | Walking, two hours of play | Walking, **now** | Always running, before | Always running, **now** |
|---|---|---|---|---|
| Carpentry | 12.5 | **8.1** | 9.2 | **6.6** |
| Construction | 11.2 | **10.1** | 9.3 | **8.1** |
| Trading | 13.2 | **12.4** | 10.8 | **9.9** |
| Woodcutting | 13.5 | **13.4** | 13.4 | **11.1** |

- **Settled by the owner, 25 December 2026: this stays as it is.** Carpentry takes about 8 hours for a player who walks, below the 12 to 14 hours set for one climb, and that is accepted. Construction was already below and falls a little further. The other two stay inside it.
- Cooking, Crafting, Weaving, Fishing, Hunting and Smithing were timed walking, and moved by 0.1 hour at most.
- The main story takes the bot 36.8 hours as a student and 35.9 as a craftsman. It was 37.5 and 36.7.
- No experience was changed to make up for it.

## Trees nobody can reach

398 more trees stand on the hills beyond the edge of the map. They are the same models. The nearest is 2.1 metres from any place where a player can stand, and a tree is chopped from within 0.95 metres, so nobody can walk up to one. They are the view, and were left alone.

## The complete list

All 145 trees that failed, by place. The numbers are positions in metres: first to the east, then to the south, from the middle point of the map by the masjid.

| Where | Broadleaf, the model that can be chopped elsewhere | Pine |
|---|---|---|
| The Deep Forest | **47**: (-20.0, -30.0) (20.0, -44.0) (-10.0, -66.0) (8.0, -68.0) (-21.0, -62.0) (21.0, -66.0) (0.0, -30.0) (-14.0, -56.0) (16.0, -64.0) (18.0, -52.3) (0.5, -40.4) (-17.2, -26.9) (-8.1, -62.5) (-7.7, -30.6) (-21.8, -54.4) (-17.5, -70.8) (13.5, -54.8) (-7.4, -65.8) (-2.5, -69.3) (21.7, -63.2) (12.2, -61.7) (-19.3, -68.6) (-15.2, -52.8) (3.4, -55.7) (-0.4, -35.3) (-8.3, -68.7) (-22.5, -31.8) (-1.7, -64.6) (-17.7, -57.6) (-18.0, -41.6) (11.9, -28.5) (-12.6, -26.1) (21.8, -50.5) (-3.4, -28.2) (16.2, -38.3) (20.1, -59.3) (-22.8, -27.9) (10.8, -55.3) (10.6, -68.7) (-21.4, -45.7) (-1.9, -47.0) (19.7, -36.7) (1.0, -68.4) (15.4, -47.3) (20.9, -33.2) (-21.7, -57.5) (-14.1, -69.6) | **29**: (7.6, -54.6) (-12.7, -35.4) (-13.6, -66.3) (20.9, -68.7) (-10.0, -57.8) (8.7, -29.3) (13.9, -33.3) (21.5, -29.3) (18.2, -41.7) (0.8, -44.8) (-3.1, -32.9) (9.1, -42.2) (-18.8, -52.9) (-11.4, -30.5) (-17.0, -38.9) (-11.6, -61.7) (-7.1, -58.6) (-4.1, -59.7) (-6.2, -55.3) (18.0, -67.3) (5.2, -67.5) (-13.8, -46.1) (-13.2, -50.7) (-8.1, -27.1) (-22.6, -66.9) (-20.9, -39.4) (-14.8, -41.0) (-3.5, -51.4) (6.6, -63.0) |
| The Masjid Ground | **14**: (18.6, 14.4) (-20.8, -11.4) (18.4, -14.2) (21.8, 6.3) (-22.5, -8.5) (-11.5, 19.9) (-19.6, -7.5) (-22.3, 10.1) (-21.7, 17.2) (5.6, 16.3) (-20.8, -19.6) (-2.8, 5.9) (-20.0, 11.7) (8.3, 19.0) | **0** |
| The Town | **7**: (45.5, 22.4) (29.2, 11.6) (54.7, -19.4) (65.7, 19.0) (66.3, -5.2) (28.6, 20.1) (48.0, 20.1) | **0** |
| The Fields | **16**: (59.6, 66.4) (38.4, 45.3) (14.5, 64.8) (39.0, 48.2) (29.3, 36.9) (25.1, 48.6) (50.6, 47.3) (-3.6, 67.0) (64.7, 70.7) (61.7, 69.4) (58.0, 33.6) (49.0, 42.3) (42.5, 56.9) (45.8, 61.3) (54.5, 36.9) (43.4, 63.9) | **0** |
| The Mountain Pass | **0** | **7**: (29.5, -28.8) (56.5, -28.1) (48.2, -63.8) (56.7, -70.6) (54.4, -41.3) (42.0, -53.7) (43.5, -51.0) |
| The two lines of trees between the Masjid Ground and the Deep Forest | **16**: (-21.7, -24.9) (-19.9, -24.1) (-16.0, -24.2) (-14.6, -24.8) (-11.3, -24.7) (-9.2, -24.3) (-6.1, -24.4) (-4.6, -24.5) (-0.6, -24.4) (8.2, -24.9) (9.9, -24.1) (13.6, -24.2) (15.0, -24.8) (18.1, -24.7) (20.1, -24.3) (23.1, -24.4) | **9**: (-23.1, -24.1) (-17.8, -24.9) (-13.2, -24.2) (-7.5, -24.6) (-2.7, -24.6) (6.8, -24.1) (11.9, -24.9) (16.3, -24.2) (21.8, -24.6) |

## What was tested

- 5 tests of the rules ([tests/trees.test.mjs](../tests/trees.test.mjs)). One walks to **each of the 172 choppable trees** in turn, uses it and waits for wood in the pack. The two old oaks start with a fight, as they did before.
- On the real page ([tests/touch.mjs](../tests/touch.mjs), part `trees`): every stem the page draws belongs to a tree the rules know, and F, a click and a tap chop one of them.
- Frame rate: the work of drawing is the same. At four places the page drew 35, 43, 31 and 46 thousand triangles before, and 35, 43, 31 and 47 thousand after.

## What only the owner's playtest can settle

**Not verified:** whether two minutes of stump feels right, and whether so many choppable trees make the Deep Forest feel generous or crowded with choices. F still picks the nearest thing.

## Pictures

| Chopping a pine in the Deep Forest | The line of trees north of the Masjid Ground |
|---|---|
| ![](audit/trees/forest.jpg) | ![](audit/trees/line.jpg) |
