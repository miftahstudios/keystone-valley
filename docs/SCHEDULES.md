# Daily routines

Step 5 of the character, minimap, interiors and schedules work. The owner approved every routine on 23 December 2026, and they are now in the game. The game reads them from `data/web/days.json`; the rules are in `src/core/day.js`.

## What was decided

1. **The routines**, person by person, below.
2. **The prayer times.** The game had none. It now has fixed times that fit its sun, which always rises at 06:00 and sets at 20:00.
3. **How prayer is shown.** People walk to the masjid, stand in quiet rows and then leave. The player has nothing to do, there is nothing to earn, and no words are spoken. Sisters have their own side.
4. **Rain.** The game had none. It now rains every fifth day from 14:00 to 18:00, everywhere but the Oasis. It is seen and heard, and changes only where people stand. It is set by the calendar, so nothing is rolled.
5. **Night.** Every home is shut from 22:00 to 05:30, including homes that are open to you by day. There are fewer houses than people, so some share a door at night, sisters with sisters and brothers with brothers. Public buildings stay open. This changed two rules in the audit, which said that nobody goes behind a door you cannot open, and that an opened door never shuts again. By day both still hold.
6. **Masters in the circle halls.** Before, once the story was told, five people moved into their halls and stayed there day and night. They now spend part of the day there instead. Salim moves to the Port for good.

## In the game

| Rain in the square | Jumu'ah in the courtyard, before the hall is mended | Jumu'ah in the hall |
|---|---|---|
| ![Rain](figures/days/rain-desktop.jpg) | ![Courtyard](figures/days/jumuah-courtyard.jpg) | ![Hall](figures/days/jumuah-hall.jpg) |

| Somebody with a quest comes to the door at night | The full map | On a phone |
|---|---|---|
| ![Door](figures/days/knock-at-night.jpg) | ![Map](figures/days/map-desktop.jpg) | ![Phone](figures/days/rain-phone.jpg) |

Time the graphics chip needs for a frame on High at 1920 by 1350, before and after: square 18.8 and 18.6 ms, courtyard 16.6 and 17.2 ms, behind the houses 19.6 and 19.2 ms. The differences are smaller than the wobble between runs.

## The day

| | Time |
|---|---|
| Fajr | 05:00 |
| Midday prayer (Jumu'ah every seventh day) | 13:00 |
| ^Asr | 16:30 |
| Maghrib | 20:00, at sunset |
| Night prayer | 21:30 |

One game hour is one real minute, so a whole day is 24 minutes. People on a journey walk at half the player's speed. From the Town square to the masjid takes them about half an hour of game time, or half a real minute.

People near the masjid go there for each prayer, and many from Town join them for Maghrib. Everyone else stops work where they are for twenty minutes.

## How the layers fit together

The first of these that applies wins:

1. A feast, an evening call at your door, or a night as your guest.
2. A quest that needs the person (see below).
3. A change that the story has brought.
4. Jumu'ah, a caravan day or rain.
5. The ordinary day.

One exception to your order: a story change never cancels Jumu'ah, only moves where it is held. Otherwise Karim's all-day post at the guild hall would keep him from it.

- **Finding people.** Anyone with a quest to give, or needed by a quest you have taken, keeps to their usual place from 06:00 to 21:00. They skip outings and caravan days, and leave it only for prayers and rain. In rain the map dot shows where they are.
- **At night,** if a quest needs someone who has gone in, you can knock and they come to the door.
- **Anyone you speak to or walk up to waits,** as now. If a place is locked or cannot be reached, the person stays where they were.
- **Nobody is a statue.** At each place they still wander a few steps, as they do today.
- **Stalls keep trading** at every hour, even when the owner is elsewhere, so nothing gets slower to earn. The one exception is Jumu'ah: stalls close from 12:15 to 14:15 on that day, two real minutes.

## The masjid as it is restored

| Stage done | Daily prayers | Jumu'ah |
|---|---|---|
| None | In the courtyard, by the leaning fence | In the courtyard |
| 1 Fence and gate | In the courtyard, in full rows | In the courtyard |
| 2 Roof | Inside, in the front rows under the new beams | In the courtyard |
| 3 Domes | Inside, in the whole hall. Imam Yusuf also uses the study room | In the courtyard |
| 4 Minaret | Inside. Bilal, Hassan, Omar, Hamza and Idris now come for ^Asr too | In the courtyard |
| 5 Cistern and ablution court | The full masjid | Inside, with people from the Port, the Pass and the Oasis |

- **Stage 5 also adds an evening study circle** in the hall after Maghrib, ending at 21:20. Shaykh Abdullah leads it with Imam Yusuf. Bilal, Zaynab, Aisha and Idris stay for it. What is taught is not shown or invented.
- **Rain on a Jumu'ah,** once in 35 days: people gather in the hall if it is open.
- Where the tables say "courtyard" for a prayer, read the place from this table.

## What needs new words

All are placeholders from 400, in the new addendum with the door messages: a knock at night, a home shut for the night, a stall closed for Jumu'ah, Yasir away with the caravan, and the first rain. No one gets new speeches about their routine.

## Where the routines come from

Some habits are already in the game's own lines, and I kept them: Hamza walks the east road some evenings, Zaynab walks the town every day, Shaykh Abdullah is at the masjid at any hour, Umm Layla and Abu Omar share the watering, and Uthman's forge has "bright iron by night". The rest is my proposal from each person's trade.

House letters are the ones in [the audit](INTERIORS-AUDIT.md). Who sleeps where assumes its lock list, which is also waiting for approval.

The lost travellers of the weekly event have no routine, since finding them is the task. The animals stay as they are.

# The masjid

## Imam Yusuf

| From | Place | Doing |
|---|---|---|
| 04:45 | Masjid courtyard | Fajr with those who come |
| 05:45 | Masjid courtyard | Sweeps the court; Maroosh supervises |
| 08:00 | Beside the masjid | At his usual place, for anyone who needs him |
| 12:45 | Masjid courtyard | Midday prayer |
| 13:30 | Courtyard bench | Eats |
| 14:15 | Beside the masjid | At his usual place |
| 16:15 | Masjid courtyard | ^Asr |
| 17:00 | Pond bank | Walks down to Salim |
| 18:00 | Beside the masjid | At his usual place |
| 19:45 | Masjid courtyard | Maghrib |
| 20:30 | Beside the masjid | Talks with whoever has stayed |
| 21:20 | Masjid courtyard | The night prayer |
| 22:00 | Masjid hall | In for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Masjid hall | In the doorway of the hall; inside once New Keys is done |
| Jumu'ah | 12:00 to 14:15 | Masjid courtyard | Makes ready, then leads Jumu'ah |
| Masjid stage 3 | 17:00 to 18:00 | Masjid study room | In the study room, in place of the walk to the pond |
| The Lending Shelf done | 14:15 to 16:15 | Masjid study room | At the shelf anybody may borrow from |
| Masjid stage 5 | 20:30 to 21:20 | Masjid hall | The evening study circle |

## Shaykh Abdullah, teacher

Salim says he is at the masjid at any hour, so he hardly leaves it.

| From | Place | Doing |
|---|---|---|
| 04:45 | Masjid courtyard | Fajr |
| 05:45 | East side of the masjid | Reads in the early light |
| 08:00 | East side of the masjid | Receives anyone who comes to learn |
| 12:45 | Masjid courtyard | Midday prayer |
| 13:30 | Courtyard bench | Eats with Imam Yusuf |
| 14:15 | East side of the masjid | Receives anyone who comes to learn |
| 16:15 | Masjid courtyard | ^Asr |
| 17:00 | East side of the masjid | Receives anyone who comes to learn |
| 19:45 | Masjid courtyard | Maghrib |
| 20:30 | East side of the masjid | Sits with those who stay |
| 21:20 | Masjid courtyard | The night prayer |
| 22:00 | Masjid hall | In for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Masjid hall | In the hall doorway; inside once New Keys is done |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Jumu'ah |
| Story told and the Circle of Letters open to you | 09:00 to 11:30 | Circle of Letters | Teaches in the Circle. Today he would stay there for good |
| Masjid stage 5 | 20:30 to 21:20 | Masjid hall | Leads the evening study circle |

## Fatimah, herbalist

| From | Place | Doing |
|---|---|---|
| 06:00 | Herb beds by the masjid | Picks while the leaves are wet |
| 08:00 | Her kettle, west of the masjid | Brews and gives out tea |
| 12:50 | Masjid courtyard | Midday prayer, at the sisters' side |
| 13:30 | Her kettle, west of the masjid | Brews |
| 16:30 | Herb beds by the masjid | Waters the young plants |
| 17:30 | Her kettle, west of the masjid | Brews |
| 19:45 | Masjid courtyard | Maghrib, at the sisters' side |
| 20:30 | House B, by the tailor | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Masjid hall | Dries herbs in the hall doorway; inside once New Keys is done |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Jumu'ah, at the sisters' side |
| Masjid stage 5 (cistern restored) | 06:00 to 08:00 | Old cistern | Cistern round: draws the morning's water there |
| The Winter Shelf done | 09:30 to 11:00 | Town square | Every other day: carries remedies to the square with Zaynab |

## Salim, fisher

| From | Place | Doing |
|---|---|---|
| 04:45 | Masjid courtyard | Fajr |
| 05:40 | Pond dock | Fishes at first light |
| 08:00 | Pond bank | Mends lines, and teaches |
| 12:45 | Masjid courtyard | Midday prayer |
| 13:30 | Pond bank | Eats on the bank |
| 14:15 | Pond bank | Mends lines, and teaches |
| 16:15 | Masjid courtyard | ^Asr |
| 17:00 | Pond dock | Fishes the evening rise |
| 19:45 | Masjid courtyard | Maghrib |
| 20:30 | House A, west Town | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | | No change | Stays out. Rain does not trouble a fisher, and the fish like it. |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Jumu'ah |
| Port open and First Boat done | 09:00 to 15:30 | South dock | Two days a week: at the Port with the boat |
| Story told and the Shore Circle open to you | All day | Shore Circle | Works at the Port: dawn on the dock, day in the Circle, night in House I. This is when House I becomes his |

# Town

## Bilal, carpenter

| From | Place | Doing |
|---|---|---|
| 06:15 | Log pile | Sorts the day's timber |
| 07:30 | His workbench | Works |
| 12:50 | His workbench | Stops for the midday prayer |
| 13:15 | Market | Eats at Hassan's table |
| 14:00 | His workbench | Works |
| 16:30 | His workbench | Stops for ^Asr |
| 16:50 | His workbench | Works |
| 18:45 | Town square | Puts tools away, and talks |
| 19:20 | Masjid courtyard | Maghrib |
| 20:30 | House A, west Town | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Under the red market awning | Under the awning with the small work |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Jumu'ah |
| Every masjid stage, the day it is finished | 09:00 to 12:00 | Masjid courtyard | Looks the new work over |
| Three Good Beams done | 18:30 to 19:20 | Masjid courtyard | Goes early, to look up at the roof |
| Masjid stage 5 | 20:30 to 21:20 | Masjid hall | Stays for the study circle |

## Khadijah, baker

| From | Place | Doing |
|---|---|---|
| 05:15 | Bakery oven | Lights the oven; first loaves |
| 08:00 | Bakery oven | Bakes and sells |
| 12:50 | Bakery oven | Stops for the midday prayer |
| 13:10 | Bakery oven | Bakes and sells |
| 15:00 | Town well | Fetches water, and talks |
| 15:45 | Bakery oven | Second baking |
| 18:30 | Town square | Takes the last bread round |
| 19:50 | House B, by the tailor | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 15:00 to 18:00 | Bakery oven | Stays at the oven, under its hood, and leaves out the well |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Oven banked. Jumu'ah, at the sisters' side |
| Settling In done | 15:00 to 15:45 | East end of Town | Some days she walks as far as your gate, not the well |
| Her Grandmother's Box done | 19:15 to 19:50 | Her loom | Sits a while with Umm Layla |

## Hassan, cook

| From | Place | Doing |
|---|---|---|
| 06:30 | Pond bank | Buys the morning's catch from Salim |
| 07:30 | Market | Cooks |
| 12:50 | Market | Stops for the midday prayer |
| 13:10 | Market | Serves the midday table |
| 15:00 | Bakery oven | At the oven with Khadijah's bread |
| 16:00 | Market | Cooks for the evening |
| 18:00 | Market | Serves the evening table |
| 19:20 | Masjid courtyard | Maghrib |
| 20:30 | Market | Clears up |
| 21:30 | House A, west Town | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Market | Keeps the table going under the market awning |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Jumu'ah; the midday table is late |
| Port open | 06:30 to 09:30 | North dock | Two mornings a week he buys at the Port dock, not the pond |
| Hunter's Lesson done | 18:00 to 19:20 | Market | Cooks game once a week |

## Captain Sulayman, captain of the guard

He spars only at the gate and in the yard beside it.

| From | Place | Doing |
|---|---|---|
| 06:00 | North gate of Town | Opens the watch at the north gate |
| 09:00 | Sparring ground, by the north gate | On the sparring ground, for whoever comes |
| 12:50 | Sparring ground, by the north gate | Stops for the midday prayer |
| 13:10 | Market | Eats at Hassan's table |
| 13:50 | North gate of Town | On watch at the north gate |
| 16:30 | North gate of Town | Stops for ^Asr |
| 16:50 | Sparring ground, by the north gate | On the sparring ground, for whoever comes |
| 19:00 | Masjid courtyard | Maghrib |
| 20:10 | North gate of Town | Evening watch at the north gate |
| 21:30 | House A, west Town | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Under the red market awning | Keeps his watch from under the red awning |
| Jumu'ah | 12:10 to 14:15 | Masjid courtyard | Jumu'ah |
| Masjid stage 4 | 16:00 to 16:55 | Masjid courtyard | ^Asr at the masjid |
| Masjid stage 5 | 20:35 to 21:20 | Masjid hall | Stays for the study circle |

## Omar, merchant

| From | Place | Doing |
|---|---|---|
| 06:45 | His stall | Sets out the stall |
| 08:00 | His stall | Trades |
| 12:50 | His stall | Stops for the midday prayer |
| 13:10 | His stall | Trades |
| 16:30 | His stall | Stops for ^Asr |
| 16:50 | His stall | Trades |
| 18:30 | Market | Counts up, and eats at Hassan's table |
| 19:20 | Masjid courtyard | Maghrib |
| 20:30 | House A, west Town | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | | No change | Stays under his own awning. |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Stall closed. Jumu'ah |
| Port open | 10:00 to 15:00 | Port counter | One Port day a week, at Fadi's counter |
| The Honest Bushel done | 08:00 to 09:00 | Town square | Once a week he fills the measure in the open |
| Story told and the Market Circle open to you | 14:00 to 16:30 | Market Circle | Afternoons in the Circle. Today he would stay there for good |

## Hamza, builder

| From | Place | Doing |
|---|---|---|
| 06:00 | Town anvil | At the town anvil |
| 08:00 | East end of Town | At his usual place, with the road plans |
| 12:50 | East end of Town | Stops for the midday prayer |
| 13:10 | Market | Eats at Hassan's table |
| 14:00 | East end of Town | At his usual place |
| 16:30 | East end of Town | Stops for ^Asr |
| 16:50 | East end of Town | At his usual place |
| 19:10 | Masjid courtyard | Maghrib |
| 20:40 | House A, west Town | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Tailor's stand | Under the tailor's awning, watching where the water runs |
| Jumu'ah | 12:10 to 14:15 | Masjid courtyard | Jumu'ah |
| The Silted Road done | 17:30 to 18:50 | East road | Walks the east road. He says himself that he does this some evenings |
| Masjid stage 5 (cistern restored) | 09:00 to 11:00 | Old cistern | Once a week: cistern round, checks the stonework |
| The Cold Forge done | 09:00 to 15:00 | Pass forge | One day a week with Uthman at the Pass |

## Umm Layla, weaver

| From | Place | Doing |
|---|---|---|
| 06:30 | Her loom | Sets the loom |
| 08:00 | Her loom | Weaves |
| 12:50 | Her loom | Stops for the midday prayer |
| 13:10 | Her loom | Weaves |
| 15:30 | Bakery oven | Fetches bread, and talks |
| 16:15 | Her loom | Sews |
| 19:50 | House C, by the loom | In for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | House C, by the loom | In her doorway with the sewing; inside once her house is open to you |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Jumu'ah, at the sisters' side |
| The Garden Argument done | 16:15 to 19:00 | The shared garden fence | Two evenings a week she waters the shared garden with her father. Both of them mention it |
| A Cloth for the Long Table done | 15:30 to 16:15 | Market | Looks in on the long table |

## Sakina, potter

She lives in the Fields with Tariq and works in Town.

| From | Place | Doing |
|---|---|---|
| 06:30 | House E, Fields | Leaves the house |
| 06:45 | Her wheel, by the bakery | Walks to Town and wets the clay |
| 08:30 | Her wheel, by the bakery | At the wheel |
| 12:50 | Her wheel, by the bakery | Stops for the midday prayer |
| 13:10 | Her wheel, by the bakery | At the wheel |
| 16:00 | Bakery oven | Fires pots beside the bakery |
| 17:30 | Her wheel, by the bakery | Finishes the day's pots |
| 18:45 | House E, Fields | Walks home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | House B, by the tailor | Under the eaves of House B with her pots |
| Jumu'ah | 12:10 to 14:15 | Masjid courtyard | Jumu'ah, at the sisters' side |
| The Even Dozen done | 16:00 to 17:30 | His stall | Once a week she sets her pots out at Omar's stall |

## Zaynab, healer

She says she walks the town every day.

| From | Place | Doing |
|---|---|---|
| 06:30 | North side of the square | Packs her basket |
| 07:30 | Town well | First round: the well and the bakery |
| 09:30 | Her loom | The loom and the west houses |
| 11:00 | North side of the square | At her usual place |
| 12:50 | North side of the square | Stops for the midday prayer |
| 13:10 | North side of the square | At her usual place |
| 15:00 | Her kettle, west of the masjid | Walks to Fatimah for remedies |
| 17:00 | East end of Town | Last round: the east end |
| 18:15 | North side of the square | At her usual place |
| 19:15 | Masjid courtyard | Maghrib, at the sisters' side |
| 20:30 | House B, by the tailor | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Library | Sees people in the library |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Jumu'ah, at the sisters' side |
| Port open | 09:30 to 14:30 | Rest House, Port | One Port day a week, at the Rest House |
| Masjid stage 5 | 20:30 to 21:20 | Masjid hall | Stays for the study circle |

## Aisha, bookbinder

| From | Place | Doing |
|---|---|---|
| 07:00 | Library | Opens the shutters |
| 08:00 | Beside the library | Binds and mends |
| 12:50 | Beside the library | Stops for the midday prayer |
| 13:10 | Beside the library | Binds and mends |
| 15:30 | Her loom | Fetches cloth from Umm Layla |
| 16:20 | Beside the library | Binds and mends |
| 18:30 | Library | Puts the books away |
| 19:50 | House C, by the loom | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Library | Works inside the library |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Jumu'ah, at the sisters' side |
| The Missing Quire done | 09:00 to 11:00 | Library | Reads aloud from the mended book |
| Masjid stage 5 | 19:50 to 21:20 | Masjid hall | Comes to the study circle, then home |

## Umm Maryam, librarian

| From | Place | Doing |
|---|---|---|
| 07:30 | Library | Opens the library |
| 08:30 | Library yard, study desk | At the study desk |
| 12:50 | Library yard, study desk | Stops for the midday prayer |
| 13:10 | Library yard, study desk | At the study desk |
| 16:00 | Library | Shelves the day's returns |
| 17:00 | Library yard, study desk | At the study desk |
| 19:00 | Library | Closes up |
| 19:50 | House C, by the loom | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Library | Inside, at the reading table |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Jumu'ah, at the sisters' side |
| Three Sealed Letters finished | 19:00 to 19:40 | Town square | Some evenings she passes the letter box |

## Idris, surveyor

| From | Place | Doing |
|---|---|---|
| 07:00 | Library yard, map table | At the map table |
| 09:00 | North survey post | Takes the morning bearing |
| 10:15 | Library yard, map table | Draws |
| 12:50 | Library yard, map table | Stops for the midday prayer |
| 13:10 | Library yard, map table | Draws |
| 16:30 | Library yard, map table | Stops for ^Asr |
| 16:50 | Town square | Paces the square with his cord |
| 17:40 | Library yard, map table | Draws |
| 19:10 | Masjid courtyard | Maghrib |
| 20:40 | House A, west Town | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Library | Charts inside the library |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Jumu'ah |
| All six posts surveyed | 09:00 to 10:15 | Library yard, map table | Stays at the table to draw the finished map |
| Masjid stage 5 | 20:40 to 21:20 | Masjid hall | Stays for the study circle |

## The barber

| From | Place | Doing |
|---|---|---|
| 08:00 | Barber's chair | At the chair |
| 12:50 | Barber's chair | Stops for the midday prayer |
| 13:10 | Barber's chair | At the chair |
| 18:30 | Market | Eats at Hassan's table |
| 20:00 | House A, west Town | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Market | Under the market awning. The chair still works |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Jumu'ah |

## The tailor

| From | Place | Doing |
|---|---|---|
| 08:00 | Tailor's stand | At her stand |
| 12:50 | Tailor's stand | Stops for the midday prayer |
| 13:10 | Tailor's stand | At her stand |
| 18:45 | House B, by the tailor | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | | No change | Stays under her own awning. |
| Jumu'ah | 12:15 to 14:15 | Masjid courtyard | Jumu'ah, at the sisters' side |

# The Fields

## Abu Khalid, farmer

| From | Place | Doing |
|---|---|---|
| 05:45 | The far rows | Waters the far rows before the heat |
| 08:00 | Farm plots | At the plots |
| 12:50 | Farm plots | Stops for the midday prayer |
| 13:10 | Farm plots | Rests in the shade of the scarecrow |
| 14:30 | Farm plots | At the plots |
| 16:30 | Farm plots | Stops for ^Asr |
| 16:50 | The far rows | The far rows again |
| 18:30 | Farm plots | Looks over the day's work |
| 19:30 | House F, south Fields | Walks home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | House E, Fields | Under the eaves of House E, pleased about the rain |
| Jumu'ah | 12:00 to 14:30 | Masjid courtyard | Jumu'ah |
| Oasis Road open | 09:00 to 15:00 | North road well | One day a week he looks to the road wells and palms |
| The Far Row done | 16:50 to 18:30 | Sheep pasture | The far rows are in hand, so he goes to the sheep |

## Tariq, woodcutter

| From | Place | Doing |
|---|---|---|
| 06:00 | His trees, west Fields | Among his trees |
| 12:50 | His trees, west Fields | Stops for the midday prayer |
| 13:10 | House E, Fields | Eats on the step |
| 14:00 | His trees, west Fields | Among his trees |
| 16:30 | His trees, west Fields | Stops for ^Asr |
| 16:50 | Sheep pasture | Sees to the pasture fence and the animals |
| 18:45 | House E, Fields | Meets Sakina on the step, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | House E, Fields | In his doorway, sharpening; inside once the house is open to you |
| Jumu'ah | 12:00 to 14:30 | Masjid courtyard | Jumu'ah |
| Deep Forest open | 08:00 to 15:00 | The old oaks, Deep Forest | Two days a week in the Deep Forest |
| Story told and the Timber Circle open to you | 09:00 to 15:00 | Timber Circle | Those forest days are spent in the Circle. Today he would stay there for good |

## Abu Omar, gardener

| From | Place | Doing |
|---|---|---|
| 06:15 | His garden | Weeds |
| 08:00 | His garden | In his garden |
| 12:50 | His garden | Stops for the midday prayer |
| 13:10 | House F, south Fields | Rests out of the heat, on his step |
| 14:30 | His garden | In his garden |
| 18:00 | The shared garden fence | Leans on the fence |
| 19:15 | House F, south Fields | In for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | House F, south Fields | In his doorway; inside once the house is open to you |
| Jumu'ah | 11:45 to 14:45 | Masjid courtyard | Jumu'ah. It is a long walk, so he sets off early |
| The Garden Argument done | 16:15 to 19:15 | The shared garden fence | Two evenings a week he waters with his daughter |

# The Port

## Fadi, port trader

| From | Place | Doing |
|---|---|---|
| 06:30 | North dock | Sees the boats in |
| 08:00 | Port counter | At the counter |
| 12:50 | Port counter | Stops for the midday prayer |
| 13:10 | Port counter | At the counter |
| 16:30 | Port counter | Stops for ^Asr |
| 16:50 | Port counter | At the counter |
| 18:30 | Guild hall | Takes the day-book to the guild hall |
| 19:30 | Rest House, Port | The Rest House, for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | | No change | Stays under his own awning. |
| Jumu'ah | 12:45 to 13:45 | Rest House, Port | Counter closed. The Port gathers at the Rest House, until the masjid is whole |
| Short Weights done | 18:30 to 19:30 | Port counter | Leaves the day-book open on the counter for anyone to read |
| A Net for Two done | 17:30 to 18:30 | North dock | At the nets with Salim |
| Masjid stage 5 | 11:30 to 15:30 | Masjid courtyard | Comes to the masjid for Jumu'ah |

## Karim, guild man

| From | Place | Doing |
|---|---|---|
| 07:30 | Outside the guild hall | Outside the guild hall |
| 12:50 | Outside the guild hall | Stops for the midday prayer |
| 13:10 | Guild hall | Eats inside, alone |
| 14:00 | Outside the guild hall | Outside the guild hall |
| 16:30 | Outside the guild hall | Stops for ^Asr |
| 16:50 | Outside the guild hall | Outside the guild hall |
| 18:30 | North dock | Stands at the end of the dock |
| 19:40 | House H, Port | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Guild hall | Inside the guild hall |
| Jumu'ah | 12:45 to 13:45 | Rest House, Port | Gathers with the Port |
| The Hollow Weight done | 08:00 to 18:30 | Guild hall | Takes a post in the guild hall, at the scales, where everyone can see them |
| The Hollow Weight done | 18:30 to 19:40 | Port counter | Eats with Fadi. He no longer stands on the dock alone |
| Karim made his peace, and Port open | 10:00 to 15:00 | His stall | One day a week with his nephew Omar in Town |
| Karim leaves the valley | All day | Outside the guild hall | No routine: Factor Hisham takes his place, as now |
| Masjid stage 5 | 11:30 to 15:30 | Masjid courtyard | Comes to the masjid for Jumu'ah |

## Factor Hisham, guild factor

Only if Karim has left.

| From | Place | Doing |
|---|---|---|
| 08:00 | Outside the guild hall | Outside the guild hall |
| 12:50 | Outside the guild hall | Stops for the midday prayer |
| 13:10 | Guild hall | At the ledgers |
| 14:30 | Outside the guild hall | Outside the guild hall |
| 18:00 | Guild hall | In for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Guild hall | Inside the guild hall |
| Jumu'ah | 12:45 to 13:45 | Rest House, Port | Gathers with the Port |
| Masjid stage 5 | 11:30 to 15:30 | Masjid courtyard | Comes to the masjid for Jumu'ah |

## The Ledger-keeper

| From | Place | Doing |
|---|---|---|
| 08:00 | Ledger desk, Port | At the desk |
| 12:50 | Ledger desk, Port | Stops for the midday prayer |
| 13:10 | Ledger desk, Port | At the desk |
| 18:30 | Guild hall | Files the day's pages, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Guild hall | Inside the guild hall. The desk outside can still be used |
| Jumu'ah | 12:45 to 13:45 | Rest House, Port | Gathers with the Port |
| Masjid stage 5 | 11:30 to 15:30 | Masjid courtyard | Comes to the masjid for Jumu'ah |

## Nura, sailmaker

| From | Place | Doing |
|---|---|---|
| 06:30 | South dock | Looks over last night's sails |
| 08:00 | Sail loft | At the loft |
| 12:50 | Sail loft | Stops for the midday prayer |
| 13:10 | Sail loft | At the loft |
| 15:30 | Port counter | Buys thread |
| 16:15 | Sail loft | At the loft |
| 18:30 | South dock | Watches the boats |
| 19:40 | House J, by the sail loft | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | House J, by the sail loft | Splices in her doorway; inside once her house is open to you |
| Jumu'ah | 12:45 to 13:45 | Rest House, Port | Gathers with the Port, at the sisters' side |
| Nets and Sails done | 06:30 to 08:00 | North dock | Fits the new sails on the north dock |
| The Plane She Learned With done | 15:30 to 16:15 | South dock | Works on the boat frame |
| Masjid stage 5 | 11:30 to 15:30 | Masjid courtyard | Comes to the masjid for Jumu'ah |

# The Pass

## Master Uthman, forge-master

| From | Place | Doing |
|---|---|---|
| 07:00 | Pass forge | Sweeps a forge that has no work |
| 12:50 | Pass forge | Stops for the midday prayer |
| 13:10 | Pass cook fire | Eats at the cook fire |
| 14:00 | Pass forge | At the forge |
| 16:30 | Pass forge | Stops for ^Asr |
| 16:50 | Pass forge | At the forge |
| 19:00 | Pass cook fire | Sits by the fire |
| 20:15 | House K, Pass | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | 14:00 to 18:00 | Forge workroom | In the forge workroom |
| Jumu'ah | 12:45 to 13:45 | Pass forge | Prays at the forge, until the masjid is whole |
| The Forge Town done | 07:00 to 12:50 | Great furnace | Mornings at the great furnace, now that it burns |
| The Second Fire done | 19:00 to 21:30 | Pass forge | Works on into the dark: "bright iron by night" |
| Story told and the Smiths' Circle open to you | 14:00 to 16:30 | Smiths' Circle | Afternoons in the Circle. Today he would stay there for good |
| Masjid stage 5 | 11:30 to 15:30 | Masjid courtyard | Comes to the masjid for Jumu'ah |

# The Oasis

## Yasir, caravan master

| From | Place | Doing |
|---|---|---|
| 05:30 | Caravanserai | Sees to the pack animals |
| 08:00 | By the trade cart, Oasis | By the trade cart |
| 12:50 | By the trade cart, Oasis | Stops for the midday prayer |
| 13:10 | Caravanserai | Eats in the court |
| 14:15 | By the trade cart, Oasis | By the trade cart |
| 16:30 | By the trade cart, Oasis | Stops for ^Asr |
| 16:50 | North road well | Walks the road to the well and back |
| 18:15 | By the trade cart, Oasis | By the trade cart |
| 20:00 | Caravanserai | In for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | | No change | It does not rain on the Oasis Road. |
| Jumu'ah | 12:45 to 13:45 | Caravanserai | The Oasis gathers in the caravanserai court, until the masjid is whole |
| Caravan day | 06:00 to 20:00 | Out of the valley, by the south road | Leaves the valley with the caravan at dawn, and is back by sunset. Every seventh day, three days after Jumu'ah |
| The Caravan Must Get Through done | Caravan day | Out of the valley, by the south road | The caravan days begin. Before this he has no caravan to take |
| The Lead Bell done | 05:30 to 08:00 | Caravanserai | The bell is on the first camel, and it is heard before he is seen |
| Masjid stage 5 | 11:30 to 15:30 | Masjid courtyard | Comes to the masjid for Jumu'ah |

## Huda, stallkeeper

| From | Place | Doing |
|---|---|---|
| 06:30 | Caravanserai | Does the caravanserai's accounts |
| 08:00 | Her stall | At the stall |
| 12:50 | Her stall | Stops for the midday prayer |
| 13:10 | Her stall | At the stall |
| 16:30 | Her stall | Stops for ^Asr |
| 16:50 | Her stall | At the stall |
| 19:00 | Caravanserai | Closes the accounts |
| 20:00 | Rest House, Oasis | The Rest House, sisters' side, for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | | No change | It does not rain on the Oasis Road. |
| Jumu'ah | 12:45 to 13:45 | Caravanserai | Stall closed. Gathers in the caravanserai court, at the sisters' side |
| The Wells Again done | 17:30 to 19:00 | North road well | Once a week she writes up the wells |
| Masjid stage 5 | 11:30 to 15:30 | Masjid courtyard | Comes to the masjid for Jumu'ah |

## Marwan, town elder

| From | Place | Doing |
|---|---|---|
| 07:00 | His stall, closed town | At his stall |
| 12:50 | His stall, closed town | Stops for the midday prayer |
| 13:10 | His stall, closed town | At his stall |
| 16:30 | His stall, closed town | Stops for ^Asr |
| 16:50 | His stall, closed town | At his stall |
| 20:00 | House N, closed town | Home, and in for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | | No change | It does not rain on the Oasis Road. |
| Jumu'ah | 12:45 to 13:45 | His stall, closed town | Prays in the closed town. Once its gate is open he joins the caravanserai |
| The closed town opens | 18:00 to 20:00 | The great well | Evenings at the great well |
| Three Doors done | 09:00 to 10:30 | The doorsteps of the closed town | Goes from door to door each morning |
| Thirty Years of Dust done | 17:00 to 18:00 | House N, closed town | Shows people the white room |
| Masjid stage 5 | 11:30 to 15:30 | Masjid courtyard | Comes to the masjid for Jumu'ah |

## Road hand 1

The two road hands appear once the closed town opens.

| From | Place | Doing |
|---|---|---|
| 07:30 | Oasis road, north | Mends the north stretch |
| 12:50 | Oasis road, north | Stops for the midday prayer |
| 13:10 | North road well | Eats at the well |
| 14:00 | Oasis road, north | Mends the north stretch |
| 18:30 | House N, closed town | Walks home to the town, for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | | No change | It does not rain on the Oasis Road. |
| Jumu'ah | 12:30 to 14:00 | Caravanserai | Joins the caravanserai |
| Caravan day | 06:00 to 20:00 | Out of the valley, by the south road | Goes with Yasir as his hand |
| Masjid stage 5 | 11:30 to 15:30 | Masjid courtyard | Comes to the masjid for Jumu'ah |

## Road hand 2

| From | Place | Doing |
|---|---|---|
| 07:30 | Oasis road, south | Mends the south stretch |
| 12:50 | Oasis road, south | Stops for the midday prayer |
| 13:10 | Caravanserai | Eats at the caravanserai |
| 14:00 | Oasis road, south | Mends the south stretch |
| 18:30 | House N, closed town | Walks home to the town, for the night |

| When | Hours | Place | Doing |
|---|---|---|---|
| Rain | | No change | It does not rain on the Oasis Road. |
| Jumu'ah | 12:30 to 14:00 | Caravanserai | Joins the caravanserai |
| Masjid stage 5 | 11:30 to 15:30 | Masjid courtyard | Comes to the masjid for Jumu'ah |
