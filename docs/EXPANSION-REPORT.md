# Expansion report (22 December 2026)

E0 to E9, E11 and E14 to E21 are built on the approved 3D game, on branch `rs3-3d`. Nothing is pushed. E10, Stewardship, was approved and built later. [The third part](#third-part-the-owners-decisions-of-22-december) covers it and what changed after the first two parts were written; where they differ, the third part is right. The first part of this report covers E0 to E9 as they stood when finished; [the second](#second-part-e11-and-e14-to-e21) covers the rest.

Every new number, place, name and reward is a proposal. They sit in `data/web/*.json`, marked `[P]`. The owner's own data files are unchanged.

## What was built

**E0, small standards.** Levels past 99 can be shown or hidden. Tools live in a tool roll. The bank keeps two presets, "For the road" and "For the forge". The training audit, before and after:

| Skill | Methods before | Added |
|---|---|---|
| Fishing | 2 | Net float at the Port |
| Farming | 2 | Olive trees |
| Animal Care | 2 | Beehives in the Forest |
| Hunting | 1 | Desert trail, fowl net |
| Trading | 2 | Standing orders at the Port |
| Cartography | 1 | Bearings, survey marks, map table |
| Scholarship | 1 | Copy desk, reading the survey marks |
| Cooking | 3, all in the Valley | Cooking fire in the Pass |
| The other 11 | 3 or more | none needed |

**E1, Valley Record and Collector's Ledger.** 97 entries worth 3,130 Renown. The Ledger counts 178 things, 21 quests and 5 commissions. Old saves are read for what they have already done.

**E2, region tasks.** 97 tasks: four tiers in each of five regions, with one item per region that gains a power at each tier.

**E3, Sealed Letters.** Ten letters, two for each tier, opening with the roads. Steps are verse riddles, sketch maps, survey bearings and errands. The reward is shown before the seal is broken. Each letter ends with lost property going back to its owner.

**E4, circles and the Souq board.** Six halls, entered at level 40 in any one of the circle's skills. Each has a method and a counter of its own. The Port board shows every good in all five markets, with surges marked.

**E5, cloaks, Quest Points, miniquests.** 19 Mastery Cloaks, each with a perk that works while worn; the Valley's Cloak for all 19; the Keeper's Cloak; the Completionist Key; three miniquests; Quest Points totalled in the Journal.

**E6, events.** The Fallen Palm daily. The Lost Pilgrims and the Repair Call weekly, from Jumu'ah, which is every seventh game day. All follow the calendar, on the notice board.

**E7, rooms.** A Store Room and a Guest Room, fitted out with Construction 30 and 45. Displays fill themselves from the Ledger, and the player keeps the item. Every third night someone from a finished quest line stays.

**E8, caravan rides.** Seven posts, opened by walking to them. The fare follows distance, the clock moves and the screen fades. The caravan run is unchanged.

**E9, companions.** Seven animals: one for each circle and one for the three road skills. Each comes at level 90 in any skill of its cluster. Maroosh belongs to the Circle of Letters.

## How it was tested

- 92 automatic tests, all passing. They walk all ten letters from box to reward, play all three miniquests, ride to every post, check every reward is fixed, and open saves from before each change.
- A bot played the full story on the real page: 40 of 40 steps, 4,549 clicks, no errors. It ran with E0 to E9 in place, before the last icon fixes. It does not play the new content.
- Halls, rooms, companions, events and most new windows were looked at in the browser. **Not looked at:** the tool roll, the level toggle and the new windows at phone size.
- **Nobody has played any of this by hand.** How long it takes and how it feels are unknown.

## Performance

Town square, 1280 x 800 window, same laptop, measured one after the other:

| | Before E0 | After E9 |
|---|---|---|
| Draw calls, High | 265 | 278 |
| Triangles, High | 1.64 M | 1.81 M |
| Graphics chip per frame, High | 17.7 ms | 14.2 and 21.4 ms (two runs) |
| Graphics chip per frame, Medium | 13.5 ms | 13.3 and 12.2 ms |

The scene is about 11% heavier in triangles. The time per frame swings more between runs than between versions, so no slowdown can be shown, and none can be ruled out below a few milliseconds. High still does not reliably hold 60 frames a second on this laptop. The rules take 0.02 ms a tick.

## Changed from the order, or short of it

1. **Quests: 21, not 27.** The game's data holds 21. The Keeper's Cloak counts all 21. The Key also needs the three miniquests.
2. **The Field Circle has no commission master.** The design data has none for its skills and nobody was invented. The other five masters move inside once the valley's story is told and the player has the level, so that no quest is locked away.
3. **Older chance rolls remain.** Combat drops are the allowed exception. The 40% pelt on forest trails, the bird's nest search and the 30% ambush chance are in the owner's data and were left alone. Nothing new rolls.
4. **The Key is brass for men,** because of the rule that men never wear gold.
5. **Guests are sisters for a sister and brothers for a brother.** This was my choice. It leaves a sister only three possible guests. Karim stays only if he was redeemed.
6. **Lines the owner has to write,** all marked `[PLACEHOLDER]` in the game: the miniquest givers (9), the guests (13), the pilgrims (1), the barber and the tailor.
7. **The two rooms stand beside the house,** not inside it. There was no space to widen the house.
8. **Miniquests give no Quest Points,** so the total stays 21.
9. **A road-watch companion was added,** since the three combat skills have no circle.
10. **Extra work outside the order:** models for nine outlying places and the house furniture that the first 3D version still marked with posts.

# Second part: E11 and E14 to E21

## What was built

**E11, the old cistern.** A delve under the valley with water, darkness and falling stone as its only dangers. Ten works, five builders' marks and ten recoveries, and the Restorer's Cloak on the Store Room pegs. The deepest slab holds a placeholder until Stewardship is settled.

**E14, backgrounds and Calling goals.** The six backgrounds of the working list, chosen once. Each speeds two skills by 5% and brings four goals, worth 10, 15, 25 and 40 Renown and 60, 250, 900 and 3,000 XP. A save from before this change is asked once, in the Journal.

**E15, Nightfall scenes.** 36 scenes. A moon stands over the house door when somebody will call, and the scene plays on the step before sleep. Everyone is put back afterwards.

**E16, Regard.** 16 people, from 0 to 100: known at 20, trusted at 45, close at 75. It is worked out from quests, returns, commissions, letters and choices, so old saves have it already, plus one gift a day. Being trusted opens a commission or prices 5% better. Being close opens a personal miniquest; there are 15.

**E17, travelling companions.** Khadijah, Nura and Aisha for a sister; Tariq, Marwan and Bilal for a brother. They join at Regard 45, at the bench beside the house. They carry six more slots, turn aside every third press and soften the rest by 10%. They never strike. Each has remarks on the road and one quest chain.

**E18, camping.** A camp eats 40 points of food, and cooked camp meals count double. Short of that, the rest is partial and Resolve stops at 60 until the player eats. Home and inn are as they were.

**E19, the Ledger-keeper.** A clerk at the Great Souq. The fee is 50 coins plus 4 a level. Only the favoured skills change.

**E20, difficulty and One Journey.** Standard is the tuned game, unchanged.

| | Resolve drain | Buying | Selling | Hazards |
|---|---|---|---|---|
| Gentle | x0.75 | x0.9 | x1.1 | x0.6 |
| Steadfast | x1.25 | x1.1 | x0.9 | x1.4 |

One Journey is a mark on a save, so all three slots can hold one. It has no manual save, and it saves when the page is hidden or closed. Finishing the story under it writes the name in gold in the Ledger and gives a lamp for the Store Room.

**E21, photo mode.** Key P, or Settings. The world stops, the camera is free within 45 metres, the screen clears, and the green frame and the watermark can each be switched off. The picture is saved as a PNG.

**Remembered choices.** 15 choices are listed as Deeds under Feats. Every letter, miniquest and evening scene looks for at least one of them.

The Valley Record now has 114 entries worth 3,700 Renown.

## How it was tested

- 107 automatic tests, all passing. They play every personal miniquest and companion chain, bring about every scene, and open a save from before these changes.
- The bot played the full story on the real page: 40 of 40 steps, 5,030 clicks, no errors. It does not play the new content there.
- Looked at in the browser: the cistern, creator, evening scenes, friend, companion, Calling and Deeds windows, the clerk's book, the golden name, and photo mode. The creator, friend, companion and photo screens were also seen at phone size.
- **Not looked at:** the journey lamp, a companion in a fight, the Gentle and Steadfast settings in play, and a downloaded picture file (the picture itself was seen).
- **Nobody has played any of this by hand.**

## Performance

Town square, 1024 x 768 window, High, against the version just before E14, on the same laptop and minutes apart:

| | Before E14 | Now |
|---|---|---|
| Draw calls | 258 | 260 |
| Triangles | 1.77 M | 1.81 M |
| Graphics chip per frame, High | 23.9 ms (3 runs) | 25.0 ms (6 runs) |
| Graphics chip per frame, Medium | 18.8 ms | 18.2 ms |

Single runs spread from 20.8 to 28.7 ms on High, so the difference is noise. High runs at roughly 40 frames a second on this laptop in this window, not 60. The deep chamber of the cistern costs about 18.6 ms.

## Changed from the order, or short of it

1. **E18 slows the game.** The bot's craftsman playthrough went from 8.35 to 10.49 hours, and from day 106 to day 111. The free bench by the masjid now needs food like any camp. No pacing number was changed to make up for it.
2. **122 more lines for the owner to write,** all marked `[PLACEHOLDER]`: greetings, scenes, personal quests and companions' remarks. The short descriptions around them are mine, and are proposals.
3. **Karim has no personal miniquest.** He can leave the valley, which would lock it away.
4. **Companions are of the player's own gender.** This was my choice, like the guests.
5. **The Miftah green is `#0f4d3a`, my guess.** The owner's documents give no exact colour.
6. **Every number above is a proposal,** except what the order fixed.

# Third part: the owner's decisions of 22 December

In the order they were done.

**1. Placeholder export.** [PLACEHOLDER-LINES.docx](PLACEHOLDER-LINES.docx) lists every `[PLACEHOLDER]` line with who says it and when. The true count was 158, not 122: the 122 left out 36 lines from earlier phases. Now 144 are to be written, 18 are withdrawn with the companions, and 4 are new, for Karim. Numbers never change. `node tools/placeholders.mjs` writes it again.

**2. Companions removed.** Gone: travelling together, their help in a fight, the six extra slots, the bench outside the house, their window, six quest chains (`road_*`) and three Record entries worth 100 Renown. The Record has 111 entries worth 3,600 Renown. Twelve evening scenes were kept and moved, two for each of Khadijah, Nura, Aisha, Tariq, Marwan and Bilal. Each now belongs to that friend's own Regard: the first at 60, the second at 85 once the first has been seen, for a sister or a brother alike. In an older save, what a companion carried goes to the bank.

**3. Benches.** Both benches in the valley, the Courtyard bench by the masjid and the bench at the look-out, are only for sitting. They restore nothing, cost nothing and pass no time. **This does not undo the slowdown from E18.** The bot's craftsman took 8.35 hours before camping changed, 10.49 after it, and takes 10.6 now, to day 111 both times. The bot now rests at camps and at home instead. No food cost or pacing number was changed.

**4. Frame green.** `#0b6b3a`.

**5. Speed on High.** Same laptop, 1024 x 768 window. **60 frames a second is not reached.**

| | Before | After |
|---|---|---|
| Whole game, town square | 35 fps | 46 fps |
| Whole game, wide view | 31 fps | 40 fps |
| Whole game, masjid | 31 fps | 41 fps |
| Whole game, behind the town | 34 fps | 44 fps |
| Graphics chip per frame, square | 15.7 to 18.3 ms | 11.4 to 13.2 ms |
| Graphics chip per frame, wide view | 20 to 26 ms | 15.3 to 16.5 ms |
| Triangles | 1.81 M | 1.51 M |

The picture is the same: over ten views, at most 0.008% of pixels differ visibly. A later run with the laptop on battery was much slower for both versions: square 16 before and 22 after, wide view 14 before and 17 after. Building all twelve Stewardship works adds nothing measurable (13.8 ms without them, 13.7 with). **A trade, measured and turned down by the owner, who keeps the sharp picture:** drawing at 1.25 instead of 1.5 times the window size lifts the wide view from 39 to 45 fps and softens edges slightly.

**6. Stewardship.** Built as [approved](STEWARDSHIP-PROPOSAL.md): the opening levels, the curve (13,034,430 XP at 99), all 15 unlocks, and the cistern open to everyone except the marks in its deepest chamber. Twelve works change in the world once built. A work keeps its effect through one missed visit and pauses after the second, until it is cared for. My proposals, marked `[P]`: every material, part and XP amount, and three marks in the deep chamber worth 30,000 XP each. The better benches are drawn only in the Smiths' hall, though the 5% holds in all six. No Record entries were added.

**7. Karim's miniquest, "The Hollow Weight".** It opens at Regard 75, like the others, after "The Guild's Price". He may still break with the valley, but he stays by the guild hall until the miniquest is done, then goes while the player is elsewhere. Every ending can reach it, by daily gifts if need be. In a save where he had already gone, he is back until it is done.

## How the third part was tested

- 125 automatic tests, all passing. New ones cover Stewardship (12), Karim under all three endings, an old save in which he had gone, and that every placeholder line is numbered.
- The bot played the full story on the real page once more, on the ending where Karim breaks with the valley: 40 of 40 steps, 4,694 clicks, no errors. Karim was still there at the end.
- Looked at in the browser: all twelve works before and after, Stewardship's windows, the deep chamber's marks, the start of Karim's miniquest up to finding the weight, photo mode, and all three quality settings.
- **Not looked at on the page:** the end of Karim's miniquest and his leaving, which only the automatic tests cover, and the new windows at phone size.
- **Nobody has played any of this by hand.**

# Fourth part: the owner's words, and who stays the night (22 December)

**The owner's 144 lines are in the game,** matched by number and exactly as written. They live in `data/web/owner_lines.json`; `node tools/import-lines.mjs "file.docx"` writes that file from the Word document. 100 of them fill more than one box, cut only between sentences and never more than three sentences to a box. The game still adds the current step after lines 3, 6 and 9, as the export said it would. A note on the source stood above the zabiha lesson (line 1): it is kept in the data and the Shaykh does not say it.

**The Guest Room.** Only people of the player's own gender stay the night. The rule was already in the game and now has a test. Evening calls at the door are for everyone. Six sisters joined the list, so a sister can have nine guests and a brother ten. Khadijah and Zaynab may come after "A Full Table", Fatimah and Sakina from Regard 20, Huda after "The Caravan Must Get Through", and Umm Maryam after three Sealed Letters. These conditions are proposals, `[P]`: three of the six give no quests, so they would never have come under the old rule. Their lines are 163 to 168 in [the addendum](PLACEHOLDER-LINES-ADDENDUM.docx), for the owner to write.

**Travelling companions** are fully gone. What still carries the old name is the ids of the twelve evening scenes (`road_*`), kept so that saves remember them, and the step that reads older saves.

**A shelf by the guest bed.** Aisha's line as a guest (158) speaks of one and the room had none, so one was added at the owner's word. It holds a few books and is only for looking at.

**Tests:** 131, all passing. All 268 boxes of dialogue that hold the owner's words fit without scrolling at laptop and phone size.

# Fifth part: the pacing pass (22 December)

## How long the game is now

Standard difficulty, a student, one save from a new game to the end (`node tests/whole.mjs`). **Bot** is optimal play, measured. **Person** is a projection from it by the owner's rule: quest activity takes three to four times as long, grinding about the same.

| Tier | Target | Bot, measured | Person, projected | Verdict |
|---|---|---|---|---|
| Main story | about 53.5 h | 45.1 h | 49 to 54 h | Meets it only at the slow end |
| Story and whole masjid | none set | 48.9 h | 52 to 58 h | |
| Main and side content | 95 to 100 h | 77.1 h | 84 to 99 h, middle about 91 | **Short by roughly 5 to 10 h for most people** |
| Completionist | 173 to 186 h | about 176 h | 183 to 199 h | Bot inside; a person likely over |

- The story holds 43.4 hours of training for its levels and only about 2 hours of quest activity. The new gates set its length.
- "Main and side" here is the story, the masjid, all 19 miniquests, full Regard with 16 people, 12 letters, half a round of each hall ladder, the whole cistern except its deepest marks, the boards, and most of the region tasks below Elite.
- "Completionist" leaves out 6.4 hours the bot spent failing to reach wave 55 (it got to 33), and the entries it did not do: the Calling's goals, the lost pilgrims, a caravan ride, a night guest, five pieces of furniture, the six circle mantles (bought for coins), and two small Pass tasks with the four tier entries and the region item that wait on them. A person needs a few hours more for these. The bot has not shown that wave 55 can be reached.
- **The three targets pull against each other.** Slower XP lengthens all three at once. At 14 hours a skill the bot's story is 49.3 hours, but the completionist run is about 187. At 13 it is 44.5 and about 172.

**Dials moved.** XP: one climb was tried at 12, 13, 13.5 and 14 hours and set at **13.5**, which is 11% slower than the first setting of 12. Regard: a liked gift 4 to 3 (-25%), the best gift 7 to 6 (-14%). Materials: the new cistern works' bills -20%. No gate and no content count was moved.

## Item by item

**1. Levels on the main quests.** Shown in the Journal. Where each one went:

*Since 24 December 2026 twenty of these levels are gone, by the owner's rule that a quest never asks for an unrelated skill: see [QUESTS-REPORT.md](QUESTS-REPORT.md).*

| Act | Quests and what they ask |
|---|---|
| 1 | New Keys and Beams and Nails: nothing. First Catch: Carpentry 5. A Full Table: Construction 5, Carpentry 5. Settling In: Construction 8, Carpentry 10. The Open Door: Construction 10, Cooking 10 |
| 2 | First Harvest: Construction 10, Carpentry 10. The Garden Argument: Carpentry 15. The Silted Road: Construction 15, Carpentry 20. The First Boat: Fishing 20, Carpentry 20. The Guild's Price: Trading 15, Construction 20. Short Weights: Trading 20, Construction 25. The Guild's Notice: Fishing 25, Carpentry 20 |
| 3 | Nets and Sails: Crafting 15. The Harbour's Table: Crafting 20. The Blocked Pass: Mining 25. The Forge Town: Mining 30, Smithing 15. The Second Fire: Mining 35, Smithing 25. Tools Before Winter: Crafting 25, Smithing 30 |
| 4 | Enforcers on the Road: Animal Care 15, Cartography 10. Water for the Road: Farming 35, Herbalism 20. The Caravan Must Get Through: Animal Care 20, Cartography 15. The Second Caravan: Animal Care 25, Cartography 20. The Wells Again: Farming 40, Herbalism 25. Salim's Condition: Herbalism 30 |
| 5 | The Hunter's Lesson: Hunting 30, Cooking 45. The Town That Closed Its Gates: Construction 50, Mining 50. Three Doors: Weaving 35, Carpentry 50, Farming 50. The Town's Own Ledger: Scholarship 40, Smithing 55, Herbalism 50. The Guild Reckons: Trading 50, Fishing 50. The Feast at the Masjid: Cooking 55, Construction 55 |

**2. The masjid.** Gates at Construction 1, 20, 40, 60 and 75. Bills: 12 logs and 20 planks; 14 beams and 20 lime plaster; 20 frames, 40 cut stone and 32 iron fittings; 90 hardwood and 30 old-oak beams; 40 frames, 120 cut stone and 60 lime plaster. The ten additions: shoe racks and rugs at 1, mihrab and women's section at 20, minbar and lanterns at 40, carpet rows and hanging lamps at 60, the two washing places at 75.

**3. XP rates.** Each skill alone, 1 to 99, takes the bot 12.3 to 14.3 hours; most sit at 13.5. The XP table did not change. Gentle is 25% faster and Steadfast 25% slower.

**4. Ten new main quests,** 31 in all, two for each act. All speech is a placeholder. Names, descriptions and step texts are working ones.

**5. Miniquests and Regard.** Each of the 16 has a complication before its last step. The bot needs 40 to 47 minutes for each from scratch. Full Regard from nothing takes 31 to 35; people already met in the story take less. What the miniquests pay was left as it was, though they are longer now.

**6. Letters, tasks, halls.** Twelve letters, each of seven steps. 25 tasks in each region, 125 in all. Each hall has six work orders at levels 40 to 90, then starts again; a round takes the bot 44 to 89 minutes.

**7. The Old Cistern.** Three bands, 21 chambers, 21 works, 16 marks, 16 finds. The middle is open to anyone; the deepest band's seven marks need Stewardship 80. A full clear takes the bot about 3 hours and 22 visits, so 3 to 4 for a person. Water, darkness and falling stone only.

**8. The completionist layer.** The Key's list is in the Journal from the first day: 20 skills at 99, every quest and miniquest, 19 cloaks, the Valley Record, 16 cistern marks, 125 region tasks. Anyone who already holds the Key keeps it. The Record has 150 entries. Three older cistern entries now say "five marks", "ten works" and "ten things", so they mean what they meant before. A companion's bond grows by one for each piece of work in its own skills while it walks with you: 100, 300, 600. It gives nothing else.

*Stewardship.* A built work is finished after six upkeep cycles, and each cycle now asks for goods as well as parts. From an empty bank, all twelve works, the 15 unlocks and level 99 take the bot **10.8 hours**. **On the full save it took 4.0,** because the bank was full of goods left from training. That is short of the 10 to 12 hours for anyone who hoards. Making it hold for them would push everyone else to about 16.

**9. Placeholders.** [One addendum](PLACEHOLDER-LINES-ADDENDUM.docx). 163 to 168 are the six Guest Room lines, 169 to 294 are everything new. There was only ever one list, so nothing overlapped and nothing was renumbered. Stewardship has no placeholder lines. Numbers 295 to 399 are not speech: they are the names, steps and labels that had to exist for the new parts to be playable. The owner has not approved them; an empty box keeps the text.

## How the fifth part was tested

- 139 automatic tests, all passing. Six are whole playthroughs, over the six trades and three endings. Saves from earlier versions keep loading.
- The bot played the story and the whole masjid on the real page: 51 of 51 steps, 826 clicks on things in the world, 561 on buttons, no errors. Training for a level was played by the rules alone, not through the screen. 17 times a thing could not be clicked from where the camera stood, and the bot used it directly.
- Looked at in the browser: the deepest band and its map, the companions' bonds, the steward's book, a work's upkeep bill, the Record, a hall's work orders, and a doorstep in the closed town.
- **Not looked at on the page:** the new windows at phone size, the middle band, and the miniquest complications, which only the automatic runs cover.
- **Nobody has played any of this by hand.**

# After the fifth part: phones and accessibility (22 December)

- **Buttons:** every button measured on a phone-sized screen is at least 44 pixels tall, up from 34.
- **Text size:** Normal, Large, Larger or Largest, on the front page and in Settings. It also enlarges the names drawn over the world.
- **High contrast:** in the same two places. It darkens the windows, brightens lines and text, and adds a tick or a cross wherever colour alone was speaking. Off unless chosen, so the usual look is unchanged but for two text colours (a warning red and a page count) that were slightly too faint.
- **Keyboard:** W A S D or the up and down arrows walk, sliding along walls. C lists the things close by. While placing furniture, the arrows move it and Enter puts it down. Tab stays inside an open window.
- **Tapping near trees:** a tap that could mean a tree or something beside it now means the other thing. A tree had been covering most of the masjid's bank chest.
- **Tested:** 143 automatic tests pass, four of them new. The bot played the story and the whole masjid by taps on a phone-sized screen: 51 of 51 steps, no errors. 173 times the thing was off the narrow screen or covered, and the bot used it directly. That run was before the tree fix.
- **Known:** at the largest text on a phone held upright, the market price table scrolls sideways.
- **Not tested:** a real phone, Safari, Firefox, or a screen reader.
