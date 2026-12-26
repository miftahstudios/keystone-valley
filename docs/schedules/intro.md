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
