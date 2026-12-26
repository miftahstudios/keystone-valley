# Region layout: as built, with the audit and brief

## As built (23 December 2026)

The owner approved everything recommended: V1, V2, V3, V6, P1, M1, M2, O1 to O4 and F1 to F3. All fourteen are in the game. V4 (graveyard) was built on 23 December 2026 from the owner's instructions: eight graves in two rows, white square headstones with an Arabic name and the Islamic dates of birth and death, and nothing else. Each grave lies across the qibla, which is north here, with the head to the east. V5 (pen across the bridge) and P2 (third pier) were left out.

| Region | What changed |
|---|---|
| Valley | The two drowned farm plots are on dry ground at the west end of their rows. The furnace and anvil have changed places. A planted strip stands west of the bank. Two wells, for looks only, stand by the workshop and by Khadijah's house |
| Port | The bank chest is at the landward end of the fishing pier |
| Pass | A cart track runs from the west rocks to a tub beside the bank. The road is wider at the bend and at the bank |
| Oasis | The road well is in the middle. The bank chest is out of the well, by the caravanserai's east wall. The caravanserai has a walled yard with a gate to the east. A pen with two camels stands south of it |
| Deep Forest | The stall stands against the lodge under one roof. The bank chest is out of the wall |

**A correction to the brief below.** It said the furnace and anvil swap had been tried. It had not: only Hamza's standing spot had moved in the trial. It is built and measured now. Smithing 1 to 99 is 13.2 h, as before.

**Checked**

- All 187 tests pass, six full playthroughs among them. The routine test that failed in the trial passes without a fix: it was the pen (V5) that caused it, and the pen was not moved.
- The whole story was played on the page with real clicks: 51 of 51 steps, 832 clicks, no errors.
- None of the 135 decorative trees moved.
- An old save whose player stands where something now is wakes on open ground beside it.
- Pace, 1 to 99: Fishing 13.7 h (was 13.6), Hunting 14.2 h (was 14.1), Smithing 13.2 h and Farming 13.6 h (both unchanged).
- Not checked: a real phone, and the exact cost in drawing speed.

**How it is kept.** The moves have their own list in `data/web/regions.json` (`layout`), and the new objects another (`scenery`, drawn by `src/world3d/scenery.js`). Taking a line out puts that thing back. `tests/layout.test.mjs` guards the places.

The maps below now show the regions as built.

---

# The audit and brief, as approved

*Written before anything was moved, so "today" means before the build.*

Every proposal has a number, so each can be approved or refused on its own. Every building, node and quest spot, with its position, is in [layout/WHERE-EVERYTHING-IS.md](layout/WHERE-EVERYTHING-IS.md).

The moves marked **tried** were made on a separate copy of the game and tested there. Costs marked *estimate* were not measured.

## In short

| Region | Fits the rule today? | Move | Add | Refuse |
|---|---|---|---|---|
| The Valley | Mostly | Two drowned farm plots; furnace and anvil swap | Planted strip, two wells, graveyard | The farm as a whole, ore rocks |
| The Port | Mostly | Bank | Third pier | Guild hall, kiln, sail loft, fishing spots |
| The Mountain Pass | Yes, apart from scattered ore | Nothing | Cart track, wider bend | Ore rocks, shrine |
| The Oasis | Least of the five | Well and bank | Yard wall, camel pen | Caravanserai, Huda's stall, great well |
| The Deep Forest | Mostly | Stall and bank | Lean-to roof | Trestle, hives, trails |

**Three faults found, worth fixing whatever is decided:**

- **Fields:** two of the eight farm plots lie under the stream, where they cannot be seen. Two more sit on the road.
- **Oasis:** the bank chest stands inside the kerb of the road well.
- **Deep Forest:** the bank chest is sunk into the corner of the Rest House and can hardly be seen.

## Costs that every move shares

1. **The decorative trees must be fixed in place first.** Today they are placed around whatever stands there. In the trial, moving thirteen things (five of them animals) shifted 21 of the 135 trees, and one then blocked a hunting track. A small change to the code stops this. With it, no tree moved.
2. **Each move passed the routines, hunting and ground tests by itself.** With all of them together, one routine test failed: Umm Maryam and Idris stood on the same spot for almost ten minutes. That would be fixed during the build.
3. **It changes numbers in the position files.** No reward, price, level or line of dialogue changes.
4. **Not yet tried:** the whole story played through with the moves in, old saves whose player stands where something now is, and every item marked "add".
5. **Speed and download:** too small to notice (*estimate*). At most about ten new objects in any region.

## 1. The Valley

This covers the masjid ground, the Town and the Fields.

![Town](layout/town.svg)

![Fields](layout/fields.svg)

![Masjid ground](layout/masjid.svg)

**Today.** The masjid and its court are the hub, with their own bank chest. The Town bank is already on the west edge of the market square, on the side facing the masjid. The furnace is 2 m from the anvil, and the anvil 9 m from the bank. The town well is 2 m from the bakery oven. The streets follow no grid.

| No. | What | Next to | Cost |
|---|---|---|---|
| V1 | **Move:** furnace and anvil change places | Order becomes furnace, anvil, bank, walking north | **Tried.** Hamza's spot at the anvil moves too. Smithing 1 to 99 stays 13.2 h. This is for looks and order only |
| V2 | **Add:** a planted strip on the west side of the Town bank | Between the bank and the road from the masjid | Planting only. The letter box and notice board stay |
| V3 | **Add:** two wells, one by the workshop and one by Khadijah's house | Houses and workshop | Scenery only, not usable. The letter riddle about a well still means the one in the market |
| V4 | **Add:** a graveyard | West of the masjid's study room, 5 by 4 m | There is none today. How it should look, and which way it faces, is for the owner to say |
| V5 | **Optional move:** the livestock pen across the south bridge | East bank of the stream | **Tried.** It works, but Animal Care 1 to 99 goes from 13.5 to 14.0 h, because the walk is longer. I advise against it |
| V6 | **Move:** the two plots under the stream, to the west end of the same rows | Abu Khalid's other plots | **Tried.** All the quick tests pass and Farming 1 to 99 stays 13.6 h. The two plots on the road would stay, or the road could be drawn round them |

**Refused**

- **The farm as a whole.** North of the Town there is no room for them: nothing of that size is free. There is room south-east of the Town, but the quest Water for the Road sends the player to "his fields, south of the masjid". A Sealed Letter ends at the scarecrow, and the steward's water channel is built to the plots.
- **The copper rocks, stone and clay by the cistern.** Imam Yusuf and Bilal send the player to "the rocks by the old cistern". Copper therefore stays 50 m from the furnace, and the Valley's ore is never truly on the lane.

**Missing for the farm kit:** there is no compost and no tool store in the game. They would be new objects, so I have not proposed them.

## 2. The Port

![Port](layout/port.svg)

**Today.** The bands are nearly right: two piers, then the bank, stall, cart and kiln, then the guild hall and sail loft, with the Rest House furthest inland. The two piers are parallel and 12 m apart. The lighthouse is already at the edge.

The buildings already give each pier a job. The north one is the fishing pier, with the net floats, Fadi's counter and the Shore Circle's smoking rack. The south one is the cargo pier, with the boat frame, trade cart, kiln and sail loft.

| No. | What | Next to | Cost |
|---|---|---|---|
| P1 | **Move:** the bank chest, 6 m towards the water | The landward end of the fishing pier | **Tried.** From the nearest fishing spot it is 14 m, not 20. Fishing 1 to 99 hardly changes: 13.6 h before, 13.7 h after |
| P2 | **Add:** a third pier, 12 m south of the second | The south end of the harbour, for passengers | New ground to walk on, with nothing to do there. It fits, just inside the water's edge |

**Refused**

- **The guild hall as customs on the cargo pier.** At least seven quest lines say "by the guild hall", and four people or desks stand at it. There is also no free space for a building that size at the pier unless the kiln goes.
- **The lime kiln.** A letter riddle ends behind it, and a Port task names the builders' mark near it.
- **The sail loft and boat frame.** They are quest places, and already behind the right pier.
- **Two fishing spots at the cargo pier.** They are nodes, so the south pier keeps two jobs.
- **Salim's house** stands by the water, among the piers. No quest needs it there, but its room and its owner's routine would have to move with it. I would leave it.

**Not proposed:** a jail, because there is none in the game. A cooking range at the fishing pier is new gameplay, which this pass rules out.

## 3. The Mountain Pass

![Pass](layout/pass.svg)

**Today.** This is the best fit. The bank is on the bend of the road. The great furnace, pass forge and stonecutter are all within 8 m of it. There is no plaza. The west road climbs to a group of iron, gold, silver and gem rocks. The Rest House is at the quiet far end.

| No. | What | Next to | Cost |
|---|---|---|---|
| M1 | **Add:** a cart track from the west rocks to the bank | Along the west road | Scenery only. It has to go round one rock on the road |
| M2 | **Add:** a wider bend in the road | The bank | Ground painting only |

**Refused**

- **Gathering all the ore at the top.** The rocks are nodes. I tried moving the stray iron rock near the Smiths' Circle up to the west group. It ended 24 m from the furnace instead of 14, so the chain got longer.
- **A shrine.** The owner's own rules allow no altars, and a shrine would be read as one. I advise none.
- **Master Uthman's house.** It stands among the works, not on a quiet terrace. The quest The Second Fire opens it, and its room and his routine would have to move too. It can be done, but I would leave it.

## 4. The Oasis

![Oasis](layout/oasis.svg)

**Today.** This region is furthest from the rule. The settlement runs along the road, with no centre. There is a bank, but it is inside the well. The shop is in the middle, not at the gate. Trade carts already stand in the middle and at the east end.

| No. | What | Next to | Cost |
|---|---|---|---|
| O1 | **Move:** the south road well, 3 m east | Between the Rest House, caravanserai and Huda's stall, so that they ring it | **Tried.** It is a quest well, and both of its quests still point to it |
| O2 | **Move:** the bank chest, out of the well | The east wall of the caravanserai | **Tried.** It is 4 m from Huda's stall, not 8, but 25 m from the gate, not 18 |
| O3 | **Add:** a walled yard with a gate | The caravanserai's south door | Walls only. The cooking fire and a letter spot would be inside it and must stay reachable |
| O4 | **Add:** a camel pen | South of the yard, well away from any well | Scenery only. The game has no grown camels today, so they would be drawn new |

**Refused**

- **The caravanserai at the gate.** The great well is "east of the caravanserai" and Huda is "at her stall by the caravanserai", both in quest text. A letter and a quest cart depend on its place too.
- **Huda's stall at the gate,** for the same reason.
- **The great well.** The Town That Closed Its Gates is about mending it, and a letter ends there.
- **The trade cart at the north gate.** The Caravan Must Get Through places its cart by the caravanserai.

**Needs a different kind of approval**, because it is new gameplay and not layout: a second bank chest or deposit chest at the gate, a last-chance shop there, and a caravan stop there. A second chest is the only way to have a bank both at the gate and in the settlement.

**A place to pray:** a quiet mat with nothing to do and nothing to earn would fit the owner's rules. An altar would not. This is the owner's decision.

**Garden:** there is none inside the settlement, so nothing is wrong today. There is no free ground for a 14 by 12 m one outside it.

## 5. The Deep Forest

![Forest](layout/forest.svg)

**Today.** No town. The camp is 13 m inside the gate, about a quarter of the way in. The old oaks and the far trail lie deeper.

| No. | What | Next to | Cost |
|---|---|---|---|
| F1 | **Move:** the forester's stall | Against the east wall of the Rest House | **Tried.** All hunting tracks stay clear. Hunting 1 to 99 stays 14.1 h |
| F2 | **Move:** the bank chest, 1 m west, out of the wall | The front corner of the Rest House, by the trail | **Tried** |
| F3 | **Add:** a lean-to roof over the stall | Joined to the Rest House, so that it reads as one lodge | Scenery only |

**Refused**

- **Supplies at the trailhead.** The stall's own description says it is "by the hut". That also agrees with one lodge.
- **The hewing trestle at the camp.** A letter map ends beside it.
- **The beehives and trails.** They are nodes. One hive is the answer to a riddle, and the hunting tracks were laid for these exact spots.

**Not proposed:** a camp fire with processing racks, because the forest has neither and they would be new gameplay. The stall already buys pelts, so there is no separate fur buyer to house.

## What I would approve

V1, V2, V3, V6, P1, M1, M2, O1 to O4, and F1 to F3. V4 needs the owner's instructions first. I would leave out V5 and P2.

If only one thing is done, make it V6, O1, O2 and F2: they mend the faults.
