# Audit: buildings, characters and map

Step 1 of the character, minimap and interiors work. Nothing in the game has been changed. The public list and the lock list below are proposals and wait for the owner's approval.

## Decisions for the owner

1. **Public list:** eight more buildings always open (section 2).
2. **Lock list:** eleven homes, each with the person and the condition that opens it (section 3).
3. **Visiting the home of someone of the other gender.** Overnight guests are already limited to the player's own gender. Proposed here: the room can be entered by anyone who has earned it, but the resident is inside only for a player of their own gender. For anyone else they stay at their usual place outside. Tariq and Sakina are husband and wife, so they receive everyone together.
4. **The lighthouse.** It stands in deep water and nobody can walk to it. Proposed: leave it as a landmark. Entering it would need a causeway or a boat trip, which is new design.
5. **The cloth-worker's house** in the closed town belongs to nobody who has a name in the game. Proposed: it opens, furnished, with nobody inside, until the owner names someone.

## 1. Every building

### Already have an interior: 13 rooms

All are walked into where they stand. There is no loading and no separate scene, so the player always leaves at the exact spot they entered.

| Room | Opens when |
|---|---|
| Masjid prayer hall | New Keys is done |
| Masjid study room | The masjid reaches stage 3 |
| Brothers' washroom, sisters' washroom | Each is built; by gender |
| Your house | You hold the house key |
| Store Room, Guest Room | You build them |
| Six circle halls: Smiths, Timber, Shore, Field, Letters, Market | You reach the entry level in one of the hall's skills |

![The rooms today](audit/interiors-now.jpg)

The two washrooms show as grass above because they were not built in that save. Built, they look like this:

![Washrooms built](audit/washrooms.jpg)

There is also the Old Cistern, which is a separate underground place with 21 chambers.

### Scenery only: 20 buildings

![The twenty buildings](audit/buildings-outside.jpg)

Letters match the picture and the lists below. N is hidden behind the town wall in its picture. Eighteen of these, including the library and the guild hall, are the same size: 4.9 by 4.1 m. The caravanserai is 6.8 by 4.8 m and the lighthouse is a round tower. The circle halls and the player's house are slightly larger, 5.5 by 4.5 m.

**Proposed:** keep the outside sizes as they are. Five buildings (A, C, D, P, R) would run into a cart, loom, table, rock or bank chest if they grew.

Stalls, forges, the bakery oven, the sail loft, the barber's chair and the tailor's stand are open-air and are not counted as buildings.

## 2. Proposed public list: always open

"Always open" means no Regard and no quest. Places in later regions still wait for their region's gate.

| | Building | Who is inside for part of the day | Furnishing |
|---|---|---|---|
| | The masjid | As now | As now; see "Faults found" |
| | The player's house | As now | As now |
| | The six circle halls | As now, with their existing level rule | As now |
| D | Library | Aisha, Umm Maryam, Idris | Shelves, reading tables, a children's corner, copying desk |
| G | Guild Hall | Karim (or Factor Hisham), the Ledger-keeper | Long table, scales, ledgers, sample goods |
| L | Pass, east house: the forge's workroom | Master Uthman | Tool racks, a cold bench, iron stock, a drawing table |
| O | Rest House, Port | Nobody fixed | Beds behind screens, a table, a stove |
| P | Rest House, Pass | Nobody fixed | The same, with firewood and heavy blankets |
| Q | Rest House, Oasis | Nobody fixed | The same, with water jars and floor cushions |
| R | Rest House, Forest | Nobody fixed | The same, with timber and drying racks |
| S | Caravanserai | Yasir and Huda | Court, pack saddles, a long mat for meals, water jars |

Resting still happens only at rest houses and at home. Benches stay for sitting.

## 3. Proposed lock list

The thresholds are the existing Regard steps: 20 Known, 45 Trusted, 75 Close. Which person owns which house is **my proposal**: only C, E, J and K follow clearly from where people already stand.

| | Building | Person | Opens at | Why this one |
|---|---|---|---|---|
| B | House by the tailor | Khadijah | Regard 20 | She already speaks of her house; the oven is close by |
| C | House by the loom | Umm Layla | Regard 20 | She stands at its door and sews at home |
| J | House by the sail loft | Nura | Regard 20 | Beside her loft at the Port |
| A | House, west Town | Bilal | Regard 45 | Near his bench; serves as his workshop |
| E | House, Fields | Tariq and Sakina | Regard 45 with either | Nearest house to Tariq and the orchard |
| I | Port, east house | Salim | Regard 45 | By the beach. He is inside only after he moves to the Port |
| N | Closed town, wide house | Marwan | Regard 45 | Beside his post |
| H | Port, west house | Karim | Regard 75 | The most guarded person in the story. If he leaves, it stays open only to a player who had already reached 75 |
| F | House, south Fields | Abu Omar | The Garden Argument is done | He has no Regard; it is the nearest house to him |
| K | Pass, west house | Master Uthman | The Second Fire is done | He has no Regard; beside his forge |
| M | Closed town, cloth-worker's house | Nobody named | Three Doors is done | You have helped at that doorstep |

That accounts for all twenty: eight public, eleven locked, and the lighthouse.

**People with Regard who get no room of their own:** Imam Yusuf (the masjid is his place), Fatimah, Omar, Hamza and Abu Khalid. Aisha has the library and Yasir the caravanserai. There are fewer houses than people, and I have not added buildings.

### Rules I would build with the locks

- **A door never closes again** once it has opened for a player. The [schedule proposal](SCHEDULES.md) suggests one exception: homes are shut at night.
- **Nobody goes behind a door the player cannot open.** Many of these people give quests. If Umm Layla went indoors before the player reached Regard 20, her quest could not be started.
- **A person stays at their usual place** while a quest step, evening call or Regard scene needs them there.
- **A save inside a newly locked room** lets the player walk out. The lock applies only to entering. Today the game would push them outside on loading.
- **Door messages** name what is missing. They are new placeholder lines from 400, in a separate file, so the addendum now being written is not touched.

### How people move today

There are no schedules. Each person has one home spot from the world map and one drift distance, between 1 and 4 metres, in `data/npc_wander.json`. Every few seconds they pick a nearby point and walk to it at 0.7 m a second, day and night. They stop when spoken to, visited or walked up to.

Only these things move anyone further:

- evening calls at the player's door;
- overnight guests;
- five masters (Uthman, Tariq, Salim, Shaykh Abdullah and Omar), who move into their circle halls for good once the story is told and the hall is open to the player;
- Karim leaving, when Factor Hisham takes his counter;
- the feast at the masjid.

They have never needed to find a route across the valley, since nobody leaves their own few metres. The player's route-finder can be reused for them.

**What the schedule step needs that the game does not have yet:**

| Needed | Today |
|---|---|
| Days and a clock | Yes: days are counted and each has 24 hours |
| Jumu'ah | Yes: every seventh day, for the weekly events |
| Prayer times | None. The five times would be new, fixed or following the sun |
| Rain | None. The game has no weather at all. A rain variant needs rain that is seen and heard, and a rule for when it falls |
| Caravan days | None. Yasir and Huda never leave |
| A person going indoors | No. Being indoors is only checked for the player and guests |

The complete routine for each person is in [SCHEDULES.md](SCHEDULES.md), waiting for approval.

## 4. Characters today

![Player and ten people](audit/characters-now.jpg)

![Faces, and the creator's heads](audit/faces-now.jpg)

![The creator's clothing](audit/creator-options-now.jpg)

- **How they are built.** Every figure is made in code as one mesh on 18 bones. There are no model files and no image textures. The code is in `src/world3d/people.js`.
- **How the creator hooks in.** `src/world3d/looks.js` turns each choice into a short list of parts and colours, and the same builder makes the player, all NPCs and the dialogue portraits. New models can keep that list, so saves and NPC data need no change.
- **Choices for brothers:** 4 hair styles, 3 headwear, 4 facial hair, 3 tops, 2 legwear.
- **Choices for sisters:** 3 hijab styles, 3 tops, 2 legwear.
- **Choices for both:** 6 skin tones, 3 hand options, 3 shoe sizes.
- **Colours:** 12 cloth, 10 hijab, 7 hair, 6 leather.

**Against the example image,** ours fall short in these ways:

- Everyone shares one face and one body. People differ only by colour, clothes and beard.
- Heads and hands are small, shoulders are narrow, and arms hang like tubes.
- Eyes are large and round, with little brow, cheek or jaw.
- Cloth has no folds, weave, seams or cuffs to speak of.
- Some choices are hard to tell apart already: full and short beard, wrapped hijab and underscarf, and kufi and cap.

The modesty rules stay exactly as they are.

## 5. The map today

![Minimap at desktop width](audit/minimap-desktop.jpg)

![Minimap at phone width](audit/minimap-phone.jpg)

![Full map](audit/full-map.jpg)

| Asked for | Today |
|---|---|
| Icons for the masjid, shops, guild hall, posts and home | None. Buildings are plain brown blocks; the masjid is blue-grey and rest houses are green |
| Dots for NPCs | Yes: cream, or larger and green when they have a quest |
| Quest target marker | One yellow dot, for the tracked quest only |
| Which way the player faces | A white arrowhead, too small to read on a phone |
| Full map matches the minimap | Yes, the same drawing with region names added. No icons and no legend |

## 6. Frame rate before the work

High setting, 1920 by 1350 pixels, on this computer: whole game frames run as fast as it can finish them, four seconds each.

| View | Frames a second | Typical frame | Slowest 1 in 20 |
|---|---|---|---|
| Town square | 35.8 | 21.7 ms | 68.5 ms |
| Behind the player, on the town road | 37.0 | 22.1 ms | 61.7 ms |
| Masjid court | 40.3 | 19.9 ms | 59.4 ms |

This is one run of each. I will compare the finished work with the same three views.

## 7. Faults found on the way

- **Eight of the ten masjid additions are never drawn.** The shoe racks, plain rugs, wall lanterns, mihrab niche, minbar, sisters' section, hall carpet and hanging lamps can be built and paid for, but the hall stays bare. The old 2D version drew them, and they were lost in the move to 3D. Only the two washrooms appear. I propose fixing this as part of step 4.

![The hall with all ten additions built](audit/masjid-hall-all-additions.jpg)

- **Umm Layla stands partly inside the wall of house C.** I propose moving her about half a metre when that house gets its door.
