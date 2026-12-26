# Region layout audit

*24 December 2026. An audit only: nothing in the game was built, moved or changed for it. What the owner then decided is in the box below, and that part is built.*

> ## What the owner decided, and what was built (24 December 2026)
>
> | Proposal | Decision | In the game now |
> |---|---|---|
> | Cooking fire at the Port | Approved | At (96.2, -7.2), beside the bank |
> | Cooking fire at the forest camp | Approved, as the camp's permanent firepit | At (6.6, -31.6), in front of the lodge |
> | Masjid bank chest to the farm gate | **Rejected.** The chest stays at the masjid | Not moved |
> | A deposit chest at the farm gate | Approved, as an extra | At (8.5, 30.6), beside the caravan post. It takes things in and gives nothing out |
> | Pass caravan stop to the bank | **Rejected.** Players keep passing Fawzi and Shakir | Not moved |
> | Prayer mats at the caravanserai | Approved | Four mats in the yard, middle at (90.2, 55), pointing north. Nothing to press |
>
> - **The deposit chest is a new kind of chest,** which the audit said the game did not have. What goes in is in every bank chest in the valley. It has no list of what you own and no Take, tabs or packs, and no quest ever sends a player to it. It is not on the map, because the map's mark for a chest promises a full bank.
> - **The mats stand 1 metre north of where the audit put them,** because the yard's south wall hid them there.
> - **No new wording.** The only new text is the name "Deposit chest". The next number is still 566.
> - Everything was added after all that stood before, so nothing else moved, no tree went, and no house changed its look. Tests hold that, and both rejections ([tests/layout.test.mjs](../tests/layout.test.mjs)).
> - **Speed on High, 1366 by 768, walking past each of the four:** 55 to 60 frames a second before, 56 to 60 after. The game never draws more than 60.
> - **The climbs:** the fires change none of them by more than 0.1 hour.
> - **Online** since 25 December 2026, in commit `9d0f1fe` of the playtest site. All 167 files it serves were compared with the build and are the same.
>
> | The Port | The forest camp |
> |---|---|
> | ![](audit/added/port.jpg) | ![](audit/added/forest.jpg) |
> | **The farm gate** | **The caravanserai yard** |
> | ![](audit/added/farm.jpg) | ![](audit/added/mats.jpg) |

## In short

- **The loops are short.** The Mountain Pass ore loop, the Oasis date loop and the Port's fish-to-bank walk are all under 12 seconds.
- **Two long walks matter most.** The Port and the Deep Forest have nowhere open to cook. Fish caught at the pier is cooked 48 to 55 m away in Town. Meat from the forest is cooked 84 to 98 m away.
- **One settlement fails part of the base test:** the Oasis has a bank and rest, but no place to pray is drawn anywhere in it.
- **Two regions have no water of their own that a person could use:** the Mountain Pass and the Port. The Deep Forest camp has none either.
- **The Mountain Pass sells nothing and buys nothing.** Its ore, bars, gems and olives go to Omar in Town, 44 m from the Pass bank.
- **The Valley has two full banks,** where your standard asks for one.

Of the 35 checks: 10 MATCH, 12 SHOULD MOVE and 13 LEAVE ALONE. Only two of the twelve move something that stands there now (the masjid chest and the Pass caravan stop). The rest add a small thing that is missing. Nothing was left as CANNOT VERIFY, but four things the build has no data for are listed at the end.

## How it was measured

- **From the build itself.** Positions come from the world as the game loads it, with every gate open. Walks use the game's own path-finding and stop where the game lets you use the thing. Six of them were then walked in the running rules and agreed to within 0.2 seconds.
- **Tiles.** The build has no tiles. It measures in metres, on a walking grid of half a metre, so I give metres. Read one metre as one tile.
- **Seconds** are at walking speed, 3.6 m a second. Running is 1.6 times faster.
- **"Nearest / average / farthest"** means over all the sources of that kind.
- **One store.** All six bank chests open the same store, so goods put in at one can be taken out at any other.
- **Trials.** Where I say *tried*, I worked out the new walk with the thing in its new place, in memory or on a scratch copy. The game was not touched.

Maps of every region as built are in [docs/layout](layout), with every position in [WHERE-EVERYTHING-IS.md](layout/WHERE-EVERYTHING-IS.md).

**An earlier pass.** You approved and I built a first layout pass on 23 December ([LAYOUT-BRIEF.md](LAYOUT-BRIEF.md)). Where a check below touches something you decided or passed over then, I say so.

---

## Every loop, measured

| Region | Loop | Nearest | Average | Farthest |
|---|---|---|---|---|
| Valley | Copper → furnace → anvil → Town bank | 62 m / 17 s | 67 m / 18 s | 71 m / 20 s |
| Valley | *of which copper → furnace* | 52 m / 14 s | | 60 m / 17 s |
| Valley | Furnace → anvil → bank (the lane alone) | 11 m / 3 s | | |
| Valley | Anvil → Omar, to sell | 9 m / 2 s | | |
| Valley | Town trees → workbench → bank | 13 m / 4 s | 24 m / 7 s | 34 m / 9 s |
| Valley | Workbench → Omar, to sell planks | 5 m / 1 s | | |
| Valley | Pond fish → bakery oven → Omar | 40 m / 11 s | 46 m / 13 s | 52 m / 15 s |
| Valley | Pond fish, raw → masjid bank | 15 m / 4 s | 19 m / 5 s | 23 m / 6 s |
| Valley | Wheat → Omar, to sell | 59 m / 16 s | 63 m / 17 s | 67 m / 19 s |
| Valley | Wheat → oven → Town bank | 69 m / 19 s | 73 m / 20 s | 77 m / 21 s |
| Valley | Wheat → nearest bank (masjid) | 44 m / 12 s | 47 m / 13 s | 49 m / 14 s |
| Valley | Flax → loom → Town bank | 49 m / 14 s | 51 m / 14 s | 55 m / 15 s |
| Valley | Wool → loom → Town bank | 80 m / 22 s | 83 m / 23 s | 85 m / 24 s |
| Valley | Milk → Omar | 82 m / 23 s | 83 m / 23 s | 85 m / 24 s |
| Valley | Herbs → kettle → masjid bank | 14 m / 4 s | 16 m / 5 s | 19 m / 5 s |
| Valley | Clay → wheel → Town bank | 83 m / 23 s | | |
| Port | Deep fish, raw → bank | 4 m / 1 s | 12 m / 3 s | 20 m / 5 s |
| Port | Deep fish, raw → Fadi | 7 m / 2 s | 14 m / 4 s | 20 m / 5 s |
| Port | Deep fish → bakery oven in Town → Omar | 56 m / 16 s | 61 m / 17 s | 63 m / 18 s |
| Port | Deep fish → bakery oven → back to Fadi | 87 m / 24 s | 91 m / 25 s | 94 m / 26 s |
| Port | Deep fish → smoking rack → Fadi (from level 45) | 31 m / 9 s | 42 m / 12 s | 51 m / 14 s |
| Port | Shells → lime kiln → bank | 18 m / 5 s | 24 m / 7 s | 31 m / 9 s |
| Port | Cargo: trade cart → order desk → bank | 31 m / 9 s | | |
| Pass | Iron → great furnace → forge → bank | 19 m / 5 s | 28 m / 8 s | 34 m / 9 s |
| Pass | Gold → great furnace → forge → bank | 15 m / 4 s | 23 m / 7 s | 32 m / 9 s |
| Pass | Silver → great furnace → forge → bank | 20 m / 6 s | 23 m / 6 s | 26 m / 7 s |
| Pass | Gems → bank | 24 m / 7 s | 27 m / 8 s | 31 m / 8 s |
| Pass | Stone → stonecutter → bank | 10 m / 3 s | 13 m / 4 s | 17 m / 5 s |
| Pass | Bank → nearest buyer of bars (Omar) | 44 m / 12 s | | |
| Pass | Fowl → cooking fire → bank | 20 m / 6 s | 23 m / 7 s | 27 m / 7 s |
| Oasis | Dates → bank | 8 m / 2 s | 13 m / 4 s | 18 m / 5 s |
| Oasis | Dates → Huda | 10 m / 3 s | 14 m / 4 s | 18 m / 5 s |
| Oasis | Gazelle → cooking fire → Huda | 31 m / 9 s | 33 m / 9 s | 35 m / 10 s |
| Oasis | Hardwood → bank | 18 m / 5 s | 23 m / 6 s | 27 m / 8 s |
| Forest | Trees → bank (four named trees) | 8 m / 2 s | 20 m / 5 s | 25 m / 7 s |
| Forest | Old oaks → bank | 20 m / 5 s | 20 m / 6 s | 21 m / 6 s |
| Forest | Old oaks → hewing trestle → bank | 22 m / 6 s | 23 m / 6 s | 25 m / 7 s |
| Forest | Game → forester's stall, raw | 8 m / 2 s | 18 m / 5 s | 24 m / 7 s |
| Forest | Game → bakery oven in Town → Omar | 91 m / 25 s | 96 m / 27 s | 104 m / 29 s |
| Forest | Rare herb → forester's stall | 36 m / 10 s | | |

---

## Cross-cutting checks

### 1. Base test: SHOULD MOVE (one addition)

| Settlement | Bank | Rest | Result |
|---|---|---|---|
| Valley | Town bank and masjid bank | Your own house, open from the first quest | Passes |
| Port | Yes | Rest House | Passes |
| Mountain Pass | Yes | Rest House and cooking fire | Passes |
| Oasis | Yes | Rest House and cooking fire | Passes, but has no place to pray: see Oasis 4 |
| Deep Forest camp | Yes | Rest House | Passes |
| The walled town in the Oasis | No | No | **Missing both** |

The walled town is a quarter of the Oasis, not a separate base. Its shop is 16 m (5 s) from the Oasis bank and 33 m (9 s) from the Rest House. I would leave it as it is. The one addition is the Oasis prayer place.

### 2. Arrivals land in the activity: SHOULD MOVE (one stop)

| Arrival | Lands | First useful things |
|---|---|---|
| New game | On the masjid road (3, 10) | Imam Yusuf, who gives the first quest, 14 m; masjid bank 15 m; market square 47 m (13 s) |
| Caravan, Town | At the stalls | Market stall 0 m, bank 4 m |
| Caravan, Port | By the trade cart | Kiln 0 m, Fadi 13 m, bank 14 m |
| Caravan, Oasis | By Huda's stall | Bank 3 m, stall 3 m |
| Caravan, walled town | Outside its gate | Marwan's stall 5 m |
| Caravan, Fields | Beside the plots | Plots 5 m |
| Caravan, Deep Forest | Just outside the gate | Rest House 8 m, bank 9 m, stall 11 m |
| **Caravan, Mountain Pass** | **2 m inside an empty gate** | **Cooking fire 19 m, bank 21 m (6 s)** |

- **What moves:** the Pass caravan post, from (46, -28) to the road's bend by the bank, about (48.6, -43.2). That ground is free. *Tried:* 3 m to the bank.
- **What it touches:** fares go by distance, so rides to and from the Pass change by a few coins. A rider would also land past Fawzi and Shakir. Caravans to the Port and the Oasis already land past Murad, Zafir and Ghalib, so it would match them, but it is your decision. No quest names this post.
- **Effort:** small.
- **New game:** LEAVE ALONE. The first quest is at the masjid, so that is where a new player's activity is.

### 3. Gates are functional: LEAVE ALONE

| Gate | What stands by it | |
|---|---|---|
| Town to Port | Rest House 8 m | Works |
| Town to the Pass | Captain Sulayman's post 5 m, caravan post | Works |
| Masjid Ground to the Deep Forest | Caravan post 1 m, bank 7 m, Rest House 8 m | Works |
| The walled town | Marwan's shop 1 m | Works |
| **Port to the Oasis** | **A road well at 5 m, but no guard, shop, bank or inn within 15 m** | **Decorative by your list** |

At the Oasis gate the stall is 17 m (5 s) in and the bank 22 m (6 s). Moving either breaks quest text, as under Oasis 2. A second shop or bank there would be new.

### 4. Water where it is used: SHOULD MOVE (small additions)

| Region | Water | Serves |
|---|---|---|
| Masjid Ground | The Old Cistern; the pond | The masjid's wudu rooms; fishing |
| Town | Town well, usable | Bakery oven 2 m, wheel 6 m, workbench 6 m |
| Town | Well by the workshop, for looks | Furnace 3 m, anvil 5 m, Umm Layla's house 9 m |
| Town | Well by Khadijah's house, for looks | The houses there, 4 m |
| Fields | The stream and the steward's channel | Plots, 6 to 13 m |
| Port | **None.** Nearest usable well is 28 m from the Rest House, in Town | Nothing |
| Mountain Pass | **None.** Nearest usable well is 57 m from the forge, in Town | Nothing |
| Oasis | North road well, middle road well, great well | Rest House 6 m; Huda 5 m; the walled town and palms 8 to 17 m |
| Oasis | Trough in the camel pen, for looks | Camels |
| Deep Forest | **None.** The stream is 14 to 17 m from the camp | Nothing |

- **What to add, all for looks and not usable:** a trough at the Pass forge, a well by the Pass Rest House, a well on the Port road by the Rest House, a trough in the Fields livestock pen, and a trough or spring at the forest camp. I checked that there is free ground for the first four. The pen has 23 to 27 m to open water now.
- **What it touches:** nothing but the ground they stand on. The game already has both shapes. No label is needed. A Sealed Letter riddle asks for a well in the market, so none should go near the square.
- **Effort:** small, for all five together.

### 5. No split chains: SHOULD MOVE (two additions)

| Chain | The long part | Verdict |
|---|---|---|
| **Forest meat → cooking** | 84 to 98 m to the bakery oven (23 to 27 s) | **Add a fire at the camp** (Forest 1) |
| **Deep fish → cooking** | 48 to 55 m to the bakery oven (13 to 15 s) | **Add a fire at the Port** (Port 3) |
| Oasis herbs → kettle | 138 to 151 m (38 to 42 s) | Leave. The herbs sell to Huda 16 to 19 m away. Fatimah's kettle is the only one |
| Hardwood → who wants it | 72 to 96 m (20 to 27 s) to the Town notice board | Leave. No shop buys it: it is for orders, the masjid and the Circle halls |
| Pelts → craft table | 73 m (20 s) from the forest bank | Leave. They sell to the forester at the camp |
| Clay → wheel | 68 m (19 s) | Leave. Lines send the player to the rocks by the cistern |
| Wool → loom | 66 to 71 m (18 to 20 s) | Leave. You passed over moving the pen |
| Copper → furnace | 52 to 60 m (14 to 17 s) | Leave. Imam Yusuf and Bilal name "the rocks by the old cistern" |
| Flax → loom → sail loft | 35 m, then 53 m (24 s) | Leave. The loom is Umm Layla's, the loft Nura's. Both are quest places |

### 6. Specialist vendors at the activity: SHOULD MOVE (one new buyer)

Omar, Fadi and Huda each buy almost everything. The six Circle counters buy nothing.

| Goods | Found in | Nearest buyer |
|---|---|---|
| **Iron, gold, silver bars, gems, olives** | **Mountain Pass** | **Omar in Town, 44 m from the Pass bank. No shop in the Pass** |
| Honey | Deep Forest | Omar, 76 m from the first hive. The forester does not buy it |
| Copper, clay | Masjid Ground | Omar in Town, the nearest settlement |
| Wheat, flax, wool, milk | Fields | Omar in Town, the nearest settlement |
| Silver ore, silver bars, shells, lime plaster, cut stone, hardwood | Pass, Port, Oasis | **Nobody, anywhere.** They serve orders, quests and buildings |

- **What to add:** an ore buyer by the Pass bank. See Mountain Pass 1.
- **Honey:** adding it to the forester's list is one line of data. It changes selling, not layout, so it is not part of this pass.

---

## The Valley

### 1. Masjid, souq, arrival, roads: LEAVE ALONE
The souq is one row of three stalls on the north side of the square, 10 m from end to end. It is not directly in front of the masjid. It is 49 m (14 s) east, across the stream, with one straight road and a bridge between them. Roads run out from both. Bringing them together means moving the whole Town: every house, routine and road, and most quest text.

### 2. One central bank: SHOULD MOVE
The Town bank (41.2, -1.5) is right: on the west edge of the square, 5 to 6 m from the nearest houses. But there is a second full bank in the masjid court (5.6, -5.4), 36 m away.

- **What moves:** the masjid chest, to the farm gate beside the caravan post, about (8.5, 30.6). That ground is free. It becomes the one farm-gate chest your standard allows.
- **Tried:** plots → bank falls from 47 m to 12 m on average. Milk and wool, 67 m to 34 m. Flax, 50 m to 22 m. Pond fish hardly changes, 19 m to 22 m. Herbs through the kettle get longer, 16 m to 47 m.
- **A limit:** the game has only one kind of chest, a full bank. A chest that only takes deposits would be a new rule, so I have not assumed one.
- **What it touches:** no quest, line or letter names this chest. Old saves lose nothing, because all chests share one store. The pace of six skills was tried: see "What the moves do to the pace".
- **Effort:** small.

### 3. Forge lane: MATCHES
Going north: furnace (42.6, 7.6), anvil (40.9, 6.2), then the bank (41.2, -1.5). The whole lane is 11 m (3 s). Bilal's workbench and the log pile are 3 to 5 m from the anvil, and a well stands 3 m from the furnace. There is no ore or charcoal store at the head of the lane, because the game has no charcoal. A heap for looks could be added.

### 4. Farming kit inside a farm gate: SHOULD MOVE (small addition)
There is no farm gate, seed shop, compost or tool shed. Planting costs no seed, so a seed shop would have nothing to sell. The crop buyer is Omar, 59 to 67 m (17 s) away. His stall is already the nearest edge of the souq to the farm road, give or take 8 m.

- **What to add:** a compost heap and a tool shed for looks, by the caravan post at the north end of the plots, with the chest from check 2. Together they read as a farm gate.
- **What it touches:** the stream, the scarecrow (a Sealed Letter ends there) and the steward's channel must stay clear.
- **Effort:** small. They would be new shapes, drawn in code. No label is needed.

### 5. River as the zoning line: LEAVE ALONE
The stream runs north to south. The masjid, the farm and the pens are on the west bank. The Town and souq are on the east bank. The main bridge is on the masjid–souq road, as it should be, and the fishing spots are on the masjid's bank. There is no watermill, because wheat goes straight to the oven. You passed over moving the pen across the river on 23 December. It made Animal Care 14.0 hours, not 13.5.

### 6. Wells in three places: MATCHES
Square (usable), workshop lane (for looks) and Khadijah's house (for looks). The Fields pen has none: see cross-cutting 4.

### 7. Houses in a quiet ring: LEAVE ALONE
Two houses are too close by your standard. Umm Layla's stands about 1 m from the anvil. The player's own house is 3 m from the square's east edge. No walk gets shorter if they move, and each has a room, a door, routines and quest steps tied to its place. Umm Layla's loom is also her quest place. There is no guesthouse at a main gate in the Valley. The Port's Rest House stands 8 m past the east gate and does that job.

---

## The Port

### 1. Four bands: LEAVE ALONE
Going inland from the water: the two piers; bank, Fadi's stall, trade cart and kiln; guild hall and sail loft; Rest House. That is the right order. Two houses break it. Salim's (101, -15) stands by the water in the first band, and Nura's (83, 13) beside her sail loft. Neither stands between a source and its bank, so moving them shortens no loop. Their rooms and routines would have to move too.

### 2. One job and one official for each pier: LEAVE ALONE
There are two piers. The north one is for fishing, with the nets and Fadi at its head. The south one is for cargo, with the cart, boat frame and kiln. Two fishing spots also lie off the south pier. Factor Hisham, Karim and the Ledger-keeper stand at the guild hall, 13 m back from the fishing pier, and at least seven quest lines say "by the guild hall". There is no ferry, so a passenger pier would have nothing to do. You passed over a third pier on 23 December.

### 3. Fish loop: SHOULD MOVE (one addition)
Fadi's fish counter is at the head of the fishing pier, and the bank chest is beside it. That half is right: 12 m (3 s) from catch to bank. But there is no open cooking place in the Port. The stove in the Rest House cannot be used. The smoking rack is in the Shore Circle's hall, which opens at level 40, and smoking needs Cooking 45 and logs.

- **What to add:** one cooking fire beside the bank, about (96.2, -7.2). It is the same thing as the fires in the Pass and the Oasis. That ground is free.
- **Tried:** catch → cook → sell falls from 61 m (17 s) to 17 m (5 s) on average.
- **What it touches:** these fires can also be rested at, so the Port gets a second rest place. The two fires we have carry the name "Cooking fire", so no new wording is needed.
- **Effort:** small.

### 4. Sail loft and shipwright: MATCHES
The loft (86.5, 9.5) is straight behind the cargo pier, and the boat frame (99, 13.5) is at the pier's root, 8 m from it. There are no warehouses for them to adjoin.

### 5. Warehouses and customs: LEAVE ALONE
There are no warehouse buildings. The guild hall does the customs office's work, with the order desk outside, 11 m from the bank. It is behind the fishing pier rather than the cargo pier. Quest text holds it there. A solid warehouse block would need the space where the kiln stands, and a Sealed Letter ends behind the kiln.

### 6. Inn and lighthouse: MATCHES
The Rest House is on the main road at the landward edge, 8 m from the gate. The lighthouse is at the harbour's north-east corner, away from both piers.

---

## The Mountain Pass

### 1. Terraces by function: SHOULD MOVE (one new buyer)
There are no terraces. The ground in the Pass is level, apart from one low rise of about a metre and a half under the bank and the cooking fire. What can be checked is the plan. The furnace, forge and stonecutter stand together, 7 to 8 m from the bank. Rocks lie on all sides of them, with a group at the far north-west. Master Uthman's house stands among the works, which your standard rules out. You saw that on 23 December and it was left, because The Second Fire opens that house.

- **What to add:** an ore buyer by the bank. Today bars go 44 m (12 s) to Omar.
- **What it touches:** this is a new shop. It needs a keeper, a price list and a name. Any new wording goes to the next placeholder export. A second place to sell bars would also change what Smithing and Mining earn, so its prices need your approval.
- **Effort:** medium.

### 2. Bank on the through-road: MATCHES
The bank (53, -46.5) is on the road's bend, 21 m (6 s) from the gate and 17 m (5 s) from the Rest House at the other end. There is no through-road: both roads end among the rocks.

### 3. Inn at the lower gate, guard at the upper: LEAVE ALONE
The Rest House is at the far end, 41 m (11 s) from the gate. There is no upper gate. The cooking fire beside the bank already gives rest 19 m from the gate. The dangerous stretch is between the gate and the bank, where Fawzi and Shakir have their fixed places. Captain Sulayman's post is on the Town side of the gate.

### 4. Bulk transport: MATCHES
A cart track runs from the north-west rocks to a tub beside the bank, and ends 6 m from the stonecutter. It is for looks.

### 5. Workshop water apart from house water: SHOULD MOVE (small addition)
There is no water in the Pass at all.

- **What to add:** a trough by the forge, about (60.6, -49.6), and a well by the Rest House, about (61.6, -60.6). Both spots are free. They are for looks.
- **Effort:** small. This is part of the water package in cross-cutting 4.

---

## The Oasis

### 1. The well at the centre: MATCHES
Since the last pass, the middle road well (90.2, 42.4) is ringed by Huda's stall at 5 m, the caravanserai at 7 m, and the Rest House and trade cart at 8 m. The bank is at 9 m. The caravan road goes past it, 15 m (4 s) from the gate. The great well is 16 m further east, by the walled town, and is not the centre.

### 2. Caravanserai at the entrance: LEAVE ALONE
It is 25 m inside the gate, not across the entrance. The compound itself is mostly right: a walled yard with a gate, the cooking fire inside it, goods and the loft in the building, the camels and their trough 6 m south of the yard. The loft is **already built**. The guest beds are in the Rest House. Quest text says the great well is "east of the caravanserai" and Huda is "at her stall by the caravanserai", and a quest cart stands beside it.

### 3. Last-chance shop: LEAVE ALONE
Huda's stall is 17 m (5 s) from the gate, with the bank chest 1 m from it, so travellers do pass both. She sells only food and drink. The game has no waterskins, rope or knives, and clothes are sold elsewhere. Adding them is new goods, not layout. If knives are ever added, they would need a word from you, because the rule is blunt weapons only.

### 4. Base test: SHOULD MOVE (one addition)
The bank and the Rest House are there. A place to pray is not. The Oasis people do pray in the caravanserai court, by their routines, but nothing there shows it. By your rule this is a defect, though only half of one.

- **What to add:** a short row of plain mats in the caravanserai yard, facing north, which is the qibla here. The south-west of the yard, about (89.5, 56), is free. There would be nothing to press and nothing to earn, and no wording.
- **What it touches:** the yard's cooking fire and a Sealed Letter spot must stay reachable. The routines can keep their present places.
- **Effort:** small.

### 5. Small shaded market, camel pen behind: MATCHES
One stall with an awning, 5 m from the well. The pen is south of the caravanserai yard, 24 m from the well.

### 6. Palms fed by the well: LEAVE ALONE
Seven palms stand 8 to 17 m around the great well, so the green does gather there. No channel shows water reaching them. There is no garden patch: the herbs Huda plants belong to the quest The Wells Again. A short channel for looks could be added later. It is worth less than anything in the list below.

---

## The Deep Forest

### 1. One clearing with a firepit: SHOULD MOVE (one addition)
The lodge, the forester's stall and the bank chest are within 4 m of each other, all on one screen. The stall buys pelts at 42 coins, the best price anywhere. There is no firepit. The lodge's stove cannot be used.

- **What to add:** one cooking fire in front of the lodge, about (6.6, -31.6). It is the same kind as the other two. That ground is free.
- **Tried:** game → cook → sell falls from 96 m (27 s) to 27 m (8 s) on average.
- **What it touches:** the nearest hunting track is 8 m away and stays clear. A tree that can be chopped stands 3 m off. The camp gets a second rest place.
- **Effort:** small.

### 2. No full bank, no market: LEAVE ALONE
There is no market. The chest is a full bank, because the game has no other kind. It looks like a chest and stands at the lodge, so it reads as a deposit chest. **Flagged as you asked:** the Timber Circle's hall stands in the forest at (-5, -47), 24 m from the gate. It is a guild building in a place meant to be sparse. I would leave it: it is where the joinery bench belongs, and it stands 18 m from the lodge.

### 3. Supplies at the trailhead, processing at the camp: LEAVE ALONE
One stall does both jobs, 12 m (3 s) from the gate. Its own description says it is "by the hut". There is no tanning rack, drying rack or fletching bench. Pelts and arrows are worked in Town. Working racks would be new mechanics. Racks for looks would promise something they do not do. Water is covered in cross-cutting 4.

### 4. One main trail with spurs: MATCHES
One road goes from the gate past the lodge to the old oaks. The camp is 8 to 13 m along a 40 m walk to the deepest node, which is between a fifth and a third of the way in.

### 5. Value rises with depth: MATCHES
From the gate: beehives 18 m, trails 21, 22 and 34 m, old oaks 28 and 31 m, rare herb 40 m. The oaks and the rare herb are the deepest, and the player passes the camp both ways. All three trails give the same game. Making the far one better would be a balance change.

---

## What the moves do to the pace

I timed the affected skills on a scratch copy, from level 1 to 99, with the two fires added and the masjid chest moved to the farm gate.

| Skill | Now | With the moves |
|---|---|---|
| Cooking | 14.1 h | 14.0 h |
| Fishing | 13.7 h | 13.7 h |
| Hunting | 14.2 h | 14.2 h |
| Farming | 14.6 h | 14.6 h |
| Herbalism | 13.6 h | 13.6 h |
| Animal Care | 13.5 h | 13.5 h |

So the fires do not disturb your pacing numbers. **One limit:** the timing bot goes to a bank only to fetch things, never to put a load away. It therefore says nothing about the farm chest. A person who banks every load would farm a little faster and brew a little slower.

---

## The five highest-value moves, in order

1. **A cooking fire at the Port,** beside the bank. Catch → cook → sell falls from 17 s to 5 s. Small.
2. **A cooking fire at the forest camp.** Game → cook → sell falls from 27 s to 8 s, and the camp gets its firepit. Small.
3. **The masjid bank chest to the farm gate.** One central bank and one farm chest, as your standard says. Plots → bank falls from 13 s to 3 s. Herbs lose 9 s. Small.
4. **The Pass caravan stop to the bank.** A rider lands 3 m from the bank, not 21 m. It passes two highwaymen, which is your decision. Small.
5. **A prayer place in the caravanserai yard.** It mends the only settlement that falls short on your base test. Small.

Just below these: the five water points (small, for looks), and an ore buyer in the Pass (medium, because it is a new shop with prices and words).

**Frame rate.** Each of these adds one to three small objects to a region. I expect no change that could be measured, but I have not measured it. I would check it when anything is built.

**Text.** None of the five needs new words. Your brief says the last number used is 539. It is now **565**, so the next export would be addendum 13, starting at **566**.

## Against the settled decisions

| Settled | In the build |
|---|---|
| Graveyard west of the masjid | Matches. Eight graves, white square headstones, an Arabic name and two Hijri dates, laid across the qibla |
| Benches are never rest stops | Matches. The only thing to do at one is sit |
| Highwaymen at five fixed points, no talk | Matches. All five are where you say, and none can be spoken to |
| No ambushes inside towns; no combat in the Old Cistern | Matches. The caravan-defence cart is 6 m from Huda's stall, but there the player starts the fight |
| Captain Sulayman at the town gate | Matches, but the name is easy to mistake. He is at the **north gate of Town**, towards the Pass. In the build, "town gate" is the gate of the walled town in the Oasis |
| Loft and record room "are to be built" | **Out of date.** Both are already built: the loft in the caravanserai, the record room at the back of the town hall |
| Deep harvest nodes: two old oaks and the rare herb | Matches |
| No quest behind an unrelated skill | Matches since today, and a test holds it |
| The bank's "choose an amount" pop-up | Not touched |

Two of today's principles pull against each other. Moving the Pass caravan stop to the activity (check 2) lets a rider miss Fawzi and Shakir, who are fixed on that road.

## What the build has no data for

- **Whether a walk feels long.** I can give seconds, not how it feels on a phone.
- **What "one screen" means on every device.** I took the camp's 4 m spread as well within one screen.
- **A passenger ferry, a jail and a watermill.** They are in the standard, but the game has nothing like them to judge.
- **The frame rate of things not yet built.**
