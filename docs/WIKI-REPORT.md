# The Keystone Valley Wiki: report

## 1. What the game's data holds

Counted before any page was built (24 and 25 December 2026), at game commit `bcf8f6a`, which is the build that is live. The game reads **77 data files** in three folders: `data/` (30 that it reads, the approved game), `data/Design/` (16, the design tables) and `data/web/` (31, what came after). It joins them into one table, and the wiki reads that joined table, so a page shows what the game does and not what an older file once said.

| What | Records | Words a player sees | Kept inside the game |
|---|---|---|---|
| Skills | 20: nineteen, and Stewardship | name, one line of description, what each level brings, the Mastery Cloak and its perk | XP table and pacing figures |
| Quests | 50: 31 of the story in five acts, 19 miniquests | name, description, every step, the choices, rewards, who gives it and where | step type, event names, flags, line references |
| Items | 308 | name, the line shown when it is examined, slot, level needed, accuracy, strength, armour, weight, food value | id, colour, material key, "kept" and "single" marks |
| Clothing sets | 23, of 4 pieces each (92 of the items) | set name, piece names, price, what it does | colours, cut |
| Armour | 6 kinds of 6 pieces (36 of the items) | as items, and the set's name | tier key |
| Weapons | 6 blunt weapons and the hunting bow, with arrows | as items | |
| Jewellery | 7 | as items | |
| Tools | 12: six hatchets, six pickaxes | name, line, what each can cut or break | speed figure |
| Recipes | 116, at 36 stations | what goes in, what comes out, skill, level, XP | interval |
| Places to gather | 23 kinds | name, line, skill, level, tool, what it gives | charges, wait |
| Animals | 3 kinds: sheep, goats, beehives | name, line, what they give | wait |
| Fish | 2 raw, 3 cooked or smoked | as items | |
| Crops | 1 that is planted (wheat), and dates, olives, flax and herbs that are picked | as items | |
| People | 27 with a name, and the barber, the tailor, 2 road hands, 9 lost travellers and 5 people met on the road | name, line, role, the day's routine | walking path, looks |
| Daily routines | 32 | where and what, hour by hour; rain; Jumu'ah; what changes later | place keys |
| Regard | 16 people | gifts they like, the one they like best, their commission | |
| Regions | 7 | name, the road that opens each | edges, colours |
| Places indoors | 20 houses, halls and rooms, 6 circle halls, the masjid's rooms, your house and its two rooms | name, who may go in | floor plans |
| Shops | 11 counters | name, what each buys and sells, price | |
| Banks | 6 bank chests and 1 deposit chest | | |
| Travel | 7 caravan posts, 4 trade carts, 4 road gates | name, fare, what opens it | |
| The masjid | 5 stages, 10 works inside | name, words before and after, materials, level, Quest Points | |
| The house | kitchen, Store Room, Guest Room, 7 kinds of furniture | name, words, materials, level | floor cells |
| Valley Record | 154 entries in 7 groups | name, what to do, Renown | goal code |
| Region tasks | 5 regions of 4 tiers | task, reward, power of the region item | goal code |
| Standing orders | 69 | goods, number, coins, level | |
| Sealed Letters | 12, in 5 kinds | name, every step, reward | search spots |
| Circle halls | 6, with 36 work orders | name, goods, coins, level | |
| Companions | 7 animals | name, line, skills | |
| Backgrounds and trades | backgrounds with 4 goals each; 6 trades | name, line, skills, perk | |
| Ways to play | 3 settings, and One Journey | name, line | multipliers |
| Fights | 4 kinds of foe, 5 highwaymen, 4 strengths of sparring and 3 drills, 8 trouble jobs, caravan waves | name, what they ask, reward | nerve, guard, interval, pattern |
| Stewardship | 12 works, 15 unlocks, 2 improvements | name, words, materials, effect | |
| The old cistern | 21 chambers, its works, marks and finds | name, words | floor plan |
| Events | 3: daily, weekly, and one in turn | name, words, reward | |
| Survey posts and builders' marks | 6 and 4 posts; 5 marks | name, the mark's text, level | |
| Controls and settings | the list in Settings, and what the buttons are called | all of it | |


## 2. What the website already had

The website is `miftahstudios/miftah-learning-corner`, made with Astro. It was cloned fresh for this work (the copy on this computer was not used), at commit `f098080`.

- Every page stands in one layout, `Base.astro`, with the header, the footer, the line of links above the title, and the colours and letters in `global.css`. The wiki uses all of it.
- The menu at the top has six entries, and on a phone it is the bar at the bottom, which is full. The other sections of that size are linked from the footer, under Explore. The wiki is linked there.
- **The site has no page for Keystone Valley**, so there was no game page to link the wiki from. The wiki itself links to the game (“Play the game”: on its front page, in its menu and on Getting Started), by the owner's word of 25 December 2026. The game is still not listed on the site's Play page.
- The site checks itself before it goes live: one title on each page, the length of the titles and descriptions, no dead links. A page that breaks a rule stops the whole site from going out. All the wiki pages pass.

## 3. What was built

**494 pages.** The full list, with every address, is in [WIKI-PAGES.md](WIKI-PAGES.md).

| Kind | Pages | For example |
|---|---|---|
| Front page | 1 | https://miftahstudios.com/wiki/ |
| Guides | 3 | /wiki/getting-started/, /wiki/controls/, /wiki/combat-guide/ |
| Skills | 20 | /wiki/woodcutting/ |
| Quests | 50 | /wiki/the-guilds-price/ |
| Regions | 9: the valley as a whole, its seven regions, and the closed town | /wiki/the-port/ |
| Places of note | 23 | /wiki/the-masjid/, /wiki/the-great-souq/, /wiki/lighthouse/ |
| People | 32 | /wiki/khadijah/ |
| How things work | 31 | /wiki/housing/, /wiki/restoring-the-masjid/, /wiki/quest-points/ |
| Clothing sets | 23 | /wiki/woodcutters-outfit/ |
| Armour sets | 6 | /wiki/iron-armour/ |
| Work stations | 25 | /wiki/fatimahs-kettle/ |
| Gathering places | 27 | /wiki/game-trail/ |
| Items | 178. The other 130 are pieces of a set or parts of a page above, and the search finds them | /wiki/herb-tea/ |
| Lists | 23 | /wiki/items/, /wiki/weapons/ |
| Categories | 42, and the list of them | /wiki/category/port/ |

**What every page has:** a box of facts with one design for each kind of page; a contents list on longer pages; a box of links to related pages at the foot, which folds; its categories; and links on the first mention of a person, place, skill or thing.

**Search** looks through names, headings and the facts in the boxes. It also finds the pieces of a set, and names typed without their apostrophe. It runs in the browser from a list made when the site is built, and no outside service is used.

**Tables** can be sorted where that helps (prices, levels, unlocks). On a phone, a table of four columns or more becomes one card for each row.

**Late parts of the story** are 38 pages: the last two acts, the old cistern, the closed town, the Completionist Key, and the people and items that belong to them. Each has a warning at the top. Every other page names them only inside a fold. The search finds them only by their own names, marked “Late in the story”. A test holds this for every page.

**The wiki cannot drift from the game by hand.** The pages are written by a program from the game's own data. When the game changes, the pages are made again. Sixteen tests compare the pages with the data: every unlock table level for level, every quest's requirements and rewards, what the shops pay, every link.

## 4. What was not built, and why

| Asked for | Why it is not there |
|---|---|
| A page or an index for seeds | The game has no seeds. Wheat is planted without one. |
| An “action button” in the touch controls | The game has none. A tap uses a thing, and pressing and holding shows everything you can do with it. The Controls page says that. In a fight there are three buttons, and those are on the page. |
| A picture of Maroosh, the cat | The game's portraits are of people. The page is there, with little on it. |
| What people look like, in words | The data holds colours and shapes, not a description. Each page has the person's portrait from the game instead. |
| Pages for the lost travellers, the road hands and the people walked along the road | They have a role, a place and a reward, and those are on the pages for Events, and for Trouble jobs and walks. Their lines are still placeholders. |
| The falcon | It is not in the game yet. No page mentions it. |
| The snare's four lines and the captain's three drill lines (551 to 554, 561 to 563) | They are still placeholders in the game, so the wiki leaves them out. The snare's page shows a line that waits for 551. |

## 5. Things in the data to look at

Nothing was changed in the game. These are for the owner.

1. **No quest is held back by a skill that has nothing to do with it.** All 50 were checked and none had to be flagged.
2. **The masjid's first stage says it opens “A bench in the courtyard to rest on”, and the fourth “a place to rest”.** Benches are for sitting only in the game now. The wiki shows both sentences as the game has them. The words in the game could be changed.
3. **The Completionist Key asks for “every entry in the Valley Record”.** The game counts 150 of the 154, because the other four belong to the Key itself. The wiki says 150 on the page of the Key.
4. **The barber, the tailor and Captain Sulayman have no line when a player examines them.** Numbers 578 to 580 ask for one each.

## 6. Words for the owner to write

[PLACEHOLDER-LINES-ADDENDUM-13.docx](PLACEHOLDER-LINES-ADDENDUM-13.docx), **17 lines, 566 to 582**:

| Numbers | What |
|---|---|
| 566 | A welcome on the front page |
| 567 to 575 | One or two sentences about each region: the Valley, the Masjid Ground, Town, the Fields, the Port, the Mountain Pass, the Oasis Road, the Deep Forest and the closed town |
| 576, 577 | The forest camp and the sparring yard |
| 578 to 580 | What you see when you look at the barber, the tailor and Captain Sulayman |
| 581, 582 | An opening for Getting Started and for the Combat guide |

Until a line is written its page says “These words are still to be written.” The front page only leaves the place out. The next free number is **583**.

## 7. Words written for the wiki

Everything on the pages that is not the game's own is listed in [WIKI-WORDING.md](WIKI-WORDING.md): 1,001 headings, labels and short sentences, grouped by where they stand. None of it has been approved. Most are labels of one or two words. These groups hold whole sentences and are the ones to read first: Getting Started and the controls; The Combat guide; Around every page; How things work.

The prayers are named as the game names them (Fajr, the midday prayer, Asr, Maghrib, the night prayer), with the game's own times. Nothing religious was added.

## 8. How it was checked

- **Against the game:** the sixteen tests of the wiki pass, and so do the game's other tests (391 in all, with the six long playthroughs). No file of the game itself was changed.
- **Every page:** all 494 were opened in a browser at three widths, a phone (390), a tablet (820) and a computer (1366). None slides sideways, no table is wider than its place, and no text leaves its box. All 59,470 links and 2,591 pictures lead somewhere.
- **The rest of the site:** the 42 pages that were there before differ only by the one new link in the footer. The only other file that changed is the list of pages for search engines.

**On the live site**, after it went out:

| Page | What was looked at |
|---|---|
| https://miftahstudios.com/wiki/ | The search box, the tiles, all pictures |
| https://miftahstudios.com/wiki/woodcutting/ | The box of facts (8 lines), 3 tables, the links at the foot |
| https://miftahstudios.com/wiki/the-guilds-price/ | The box of facts (11 lines), the spoiler folds, the links at the foot |
| https://miftahstudios.com/wiki/the-port/ | The box of facts (6 lines), the map, 6 tables, the links at the foot |

Each was opened at the three widths above. The search was tried by mouse and by keyboard, and sorting, the folds and the phone menu were tried too. There was no error on any page. Seven of the older pages, among them the home page and Play, were compared with what was built and are the same.

## 9. What could not be checked

- **A real phone.** The phone checks were made in a browser on a computer set to the size of a phone.
- **The words in section 7.** They were compared with the data for facts. Whether they sound right is for the owner to say.
- **Browsers other than Edge.**

## 10. Where it is, and how to make it again

The website's commits are `4902ab6` (the wiki), `d8389ec` (the search box before the picture on a phone), `6bde1ae` (the box of facts on a tablet) and `64b37b1` (the link to the game).

The wiki does not follow the game by itself. After the game changes, or when addendum 13 comes back filled in:

1. `node tools/import-lines.mjs <the filled addendum>` puts the owner's lines in place.
2. `node tools/wiki-pictures.mjs <pictures folder>` draws the pictures again. This is only needed when something looks different.
3. `node tools/wiki-export.mjs <website folder> <pictures folder>` writes the pages into the website.
4. `node tools/wiki/lists.mjs` writes the two lists beside this report again.
5. In the website, `npm run build` checks everything, and a push to `main` puts it live.
