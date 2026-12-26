# Hunting phase 1, as built: bow and wait

The owner approved the proposals below. Phase 1 is built and approved. Snares, phase 2, are built too: see HUNTING-SNARES-BRIEF.md. The falcon was built on 25 December 2026: see [the report](LAUNCH-REPORT.md).

**Changed since, by the owner's decision of 23 December 2026:** The Hunter's Lesson no longer asks for Hunting 30, and taking it on is what opens the trails. The zabiha lesson is still needed. The quest still asks for Cooking 45 and comes after Salim's Condition. A save that already has Hunting XP keeps hunting. The section below is how it stood before.

## One thing the brief got wrong

The brief said the trails would open on accepting The Hunter's Lesson. That cannot work: the quest itself asks for **Hunting 30** before Salim offers it, so nobody could reach it. Hunting, and the wait, therefore still open with the shaykh's zabiha lesson alone, as before. No level was changed. Lines 435 and 436 are not needed and are withdrawn; their numbers will not be used again.

To make the quest the key, its Hunting 30 would have to go or move. That is the owner's decision.

## What was built

- **Both ways pay the same:** a visit gives both takes, the full XP, the meat and one certain pelt. Nothing rolls. The last way used is offered first and is kept in the save.
- **The wait:** a stand 4 to 9 m from the trail, wind from a fixed table, a stillness meter, one action at the closest pass.
- **The bow:** three signs, each with one false mark beside the true one, then hold to draw and let go when steady. 120 coins from Omar, or Carpentry 5 with 2 planks and 1 cloth. (Changed since: the bow is now a weapon and needs arrows. See COMBAT-BRIEF.md.)
- **Small deer** in the forest and **gazelle** in the desert, drawn in code. No outside files.
- Mouse, keys (Space, Escape) and touch. Reduced motion keeps the timing with a still marker.

## Measured

| | Before | After |
|---|---|---|
| Hunting 1 to 99, with the bow | 13.3 h | 14.1 h |
| Hunting 1 to 99, waiting only | 13.3 h | 14.8 h |
| Main story, waiting only (test player) | 45.1 h | 46.8 h |
| Game trails, thousand XP an hour | 18.3 | bow 15.8, wait 13.0 |
| Desert trails, thousand XP an hour | 20.4 | bow 17.1, wait 15.1 |
| Draw calls during a hunt | 57 | 58 |
| Triangles during a hunt | 819,720 | 820,960 |
| Download | 1,596 KB (481 KB packed) | 1,626 KB (493 KB packed) |

**Changed since:** measured again on 23 December 2026, the bow takes 14.8 h and the wait 15.2 h. Both rose with the combat pass. On 24 December the owner had it put right: 14.2 h with the bow and 14.8 h waiting only. Measured on 25 December, with the falcon added: 14.2 h with the bow, 14.7 h waiting only, and 14.1 h for a player who also hunts with the falcon.

The pace was **not** adjusted. The owner's target for one skill is 13.5 hours, and both ways are now over it. The brief said the story's length would hardly change; it grew by 1.7 hours, because the story needs Hunting 30. Frame time showed no measurable change on this computer.

## Short of the brief

- **The 13 lines, 422 to 434, are still placeholders.** They are in PLACEHOLDER-LINES-ADDENDUM-3.docx.
- **The panel's working words (number 437) were written without the owner.** They are listed in the same document.
- **Not tried on a real phone.** Touch was tested by sending touch events on a phone-sized screen.
- **Leaves can hide the animal** at low camera angles in the forest. The marker still shows where it is.
- The bow played no part in the full story test; it was tested on its own.

---

# The approved brief, kept as it was

**Nothing here is built.** Phase 1 waits for the owner's yes. Snares and the falcon are not started, and each gets its own brief after the phase before it is approved.

## The earlier bow brief is missing

I have no record of it: not in this conversation, the project's files, or the other sessions I can search. All I have is what this request repeats: buyable from Omar, craftable at Carpentry, follow the signs, then hold and release. **Every other bow detail below is my proposal, marked *proposed*.** If the owner has the earlier brief, it should be pasted in and will take precedence over those.

## Audit: the budget every method shares

| Place | Opens at | XP a take | Takes a visit | Full visit pays | Fresh again after |
|---|---|---|---|---|---|
| Game trail, 3 in the Deep Forest | Hunting 1 | 45 | 2 | 90 XP, 2 meat, and by chance 0 to 2 pelts | 40 s |
| Desert trail, 2 in the Oasis | Hunting 20 | 65 | 2 | 130 XP, 2 meat, 1 pelt for certain | 35 s |
| Fowler's net, 2 in the Pass | **Hunting 35** | 90 | 3 | 270 XP, 3 meat | 40 s |

XP is as written in the data, before the game's pace is applied.

What the audit found:

1. **The game trail has a random roll.** Each take has a 40% chance of a pelt. That breaks "no random rolls".
2. **The net and the falcon would both open at Hunting 35.** So the net is not yet the "earlier" bird method.
3. **A take needs about one second and no skill today.** Any real hunt is slower, so hunting will pay less an hour. Figures are below.
4. **Hunting opens with the shaykh's zabiha lesson alone.** The Hunter's Lesson does not open it today: it comes later, once the player has entered the Deep Forest, and its first step is already to take game there. So making that quest the key, as asked, is a real change.
5. **The zabiha lesson carries the owner's own text**, including one line on the hunt: an animal that cannot be reached to slaughter "is slaughtered however you are able". Nothing in this brief changes a word of it. **Corrected on 25 December 2026 by the owner:** the lesson now says that such an animal is taken "with what cuts or pierces", and never with a weight that kills by its weight alone.

Quests, chains, hall orders and region tasks count takes and meat. If a visit still gives the same takes, none of those numbers has to change.

## Phase 1: what changes

### What opens hunting

The trails open when the player **accepts** The Hunter's Lesson, with the zabiha lesson still needed first. It cannot be on finishing it, because the quest itself asks for game. A player who reaches the forest without accepting is told to find Salim. Any save that has already taken game keeps hunting open.

### Choosing a method

Pressing a trail shows the methods the player has unlocked. The last one used comes first and is remembered in the save. Old saves load and start with the wait. The nets stay exactly as they are until phase 3.

**One hunt takes the whole visit** *(proposed)*: both takes, with their full XP, meat and pelt. The other way is one hunt for each take, which doubles the waiting for the same reward.

### The wait

- **Stand:** the player picks a place 4 to 9 m from the trail.
- **Wind:** an arrow shows where scent drifts. If it blows toward the trail, nothing comes until the player moves. The wind follows a fixed table by day and hour.
- **Stillness:** a meter rises with every step, tap or key and falls when the player is still. Turning the camera counts too, but less *(proposed)*. At the top, no take is possible and the animal leaves.
- **The animal** walks a fixed route from a data table and passes closest at a fixed moment. One action then takes it. That action does not raise the meter.
- **A miss** costs only time: the animal comes round again.
- **Length** *(proposed)*: about 25 seconds.

### The bow

- **Signs** *(proposed)*: three signs, such as a print, a bent stem and a tuft of hair. Each points to the next. Following them ends within sight of the animal. A wrong turn costs only time.
- **The shot** *(proposed)*: hold to draw, release while the mark is steady. The steady moment is fixed, so it can be learned. A miss sends the animal round again.
- **Length** *(proposed)*: about 12 seconds.
- **Price and recipe** *(proposed)*: 120 coins from Omar; or at the workbench, Carpentry 5, from 2 planks and 1 cloth. No arrows to count.
- **It is a tool, not a weapon.** It cannot be used in a fight, so "blunt weapons only" still holds.

Both methods work by mouse, keyboard and touch. Players who ask for less motion get the same timing with a still marker.

## What it does to the pace

Written XP an hour, in thousands, walking from one trail to the next without rest. These are worked out, not played.

| | Today | Bow, 12 s | Wait, 25 s | Wait, one hunt for each take |
|---|---|---|---|---|
| Game trails | 23.0 | 18.0 | 10.5 | 5.8 |
| Desert trails | 25.2 | 20.0 | 14.2 | 8.1 |

- Every method pays the same for a visit, as asked. An hour of waiting still pays less than an hour with the bow, because it is slower.
- The owner set a climb from 1 to 99 at 13.5 hours. The net, unchanged, still pays the most from level 35. **I would measure the climb again after building and report it, not adjust the pace on my own.**
- The main story needs only a few pieces of meat, so its length hardly changes.

## Cost

Estimates, to be measured before and after in the same way as the art pass.

| | Estimate |
|---|---|
| Triangles | About 1,500 for one animal, only while a hunt is on |
| Draw calls | 1 to 3, only while a hunt is on |
| Frames a second | Too small to see |
| Download | 15 to 25 KB, under 1%. No outside files |

The animals are drawn in code, like the sheep and goats: a gazelle in the desert, and a hare or deer in the forest *(proposed)*.

## Decisions for the owner

1. **The bow:** paste the earlier brief, or accept the proposals above?
2. **The pelt:** the roll has to go. I recommend one pelt for certain on every full visit, like the desert trail. That is slightly more than today's average of 0.8.
3. **Game taken with an arrow:** does the shaykh's lesson as it stands cover the bow, or should something be added? That is a religious question, so I will not decide it. Unless the owner says otherwise, the game would show the shot and the player walking up to the animal, and add no words.
4. **For phase 3, not urgent:** the net and the falcon can coexist. Both would open at 35, so one level has to move. I suggest opening the net at 20.

## New lines needed, numbered from 422

All would go in as marked placeholders until written.

| No. | Who | When |
|---|---|---|
| 422 | Salim | On accepting The Hunter's Lesson: how to take a stand, mind the wind and keep still |
| 423 | Salim | During the lesson, if the player has startled the animal |
| 424 | Salim | After the lesson: that a bow is another way, and where to find one |
| 425 | Omar | The first time he shows the bow |
| 426 | Bilal | The first time the bow can be made at his bench |
| 427 | Description | Examining the bow |
| 428 | Message | The wind is carrying the player's scent to the trail |
| 429 | Message | Too much disturbance: the animal has gone |
| 430 | Message | The closest pass was missed, and it will come round again |
| 431 | Message | The player followed a sign the wrong way |
| 432 | Message | The bow shot missed |
| 433 | Message | The take is made after a wait |
| 434 | Message | The take is made with the bow |
| 435 | Description | The animal, when examined |
| 436 | Message | Pressing a trail before The Hunter's Lesson is accepted |

Plain labels I would write myself unless told otherwise: Wait, Bow, Wind, Stillness, Take.
