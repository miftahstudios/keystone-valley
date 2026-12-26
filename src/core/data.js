// The design data, read as it stands in data/ and joined into one lookup. Nothing here restates a number.
export const FILES = [
  'items', 'item_examine', 'classes', 'class_order', 'quests', 'nodes', 'stations', 'recipes_craft', 'recipes_smith', 'recipes_smith_pass',
  'tuning', 'xp_table', 'board_work', 'board_projects', 'master_commissions', 'master_projects', 'gate_reqs', 'surge_goods', 'shop_names',
  'shop_omar_sell', 'shop_omar_buy', 'shop_port_sell', 'shop_port_buy', 'npc_wander', 'skills', 'skin_tones', 'pet_lines', 'examine',
  'valley_layout', 'dialogue_slice',
  'Design/combat', 'Design/creator', 'Design/dialogue', 'Design/equipment', 'Design/examinable', 'Design/farm', 'Design/gates', 'Design/gathering',
  'Design/home', 'Design/items_design', 'Design/masjid_stages', 'Design/masjid_upgrades', 'Design/quest_cards', 'Design/recipes', 'Design/skills',
  'Design/skill_quests', 'Design/stations', 'Design/tools', 'Design/world',
  'web/design', 'web/quest_flow', 'web/regions', 'web/godot_dialogue', 'web/godot_consts', 'web/godot_regions',
  'web/looks', 'web/methods', 'web/record', 'web/tasks', 'web/letters', 'web/halls', 'web/mastery', 'web/events', 'web/life', 'web/cistern', 'web/people', 'web/steward', 'web/owner_lines', 'web/pace', 'web/acts', 'web/masjid', 'web/chains', 'web/trails', 'web/ladders', 'web/depths', 'web/days', 'web/homes', 'web/hunt', 'web/roads', 'web/clothes', 'web/unlocks', 'web/arrival', 'web/falcon',
];
/** What came after the approved game: each file may add items, places, work spots, recipes, lines and shop goods, all in one shape. */
export const PACKS = ['web/methods', 'web/tasks', 'web/letters', 'web/halls', 'web/mastery', 'web/events', 'web/life', 'web/cistern', 'web/people', 'web/steward', 'web/acts', 'web/chains', 'web/trails', 'web/depths', 'web/homes', 'web/hunt', 'web/roads', 'web/falcon'];
import { buildClothes } from './clothes.js'; import { virtualTable } from './kit.js'; import { paceTable } from './pace.js'; import { steeper } from './steward.js';
const isNote = k => k.startsWith('_');
const clean = o => Object.fromEntries(Object.entries(o).filter(([k]) => !isNote(k)));

export function buildData(raw) {
  const D = { raw, days: raw['web/days'] };
  const PK = PACKS.map(p => raw[p]), all = k => Object.assign({}, ...PK.map(p => clean(p[k] || {}))), W = { ...raw['web/design'], animals: { ...clean(raw['web/design'].animals), ...Object.assign({}, ...PACKS.map(p => raw[p].animals || {})) } }, L = raw['web/looks'], ID = raw['Design/items_design'], EQ = raw['Design/equipment'], T = raw['Design/tools'], R = raw['Design/recipes'];

  // ---- items
  const items = {};
  for (const src of [raw.items, ID.items, W.items, L.items, ...PK.map(p => p.items || {})]) for (const [id, v] of Object.entries(clean(src))) items[id] = { id, ...v };
  for (const [id, x] of Object.entries(raw.item_examine)) if (items[id] && typeof x === 'string') items[id].examine = x;
  for (const [id, v] of Object.entries(T.names)) Object.assign(items[id], v);
  const tier = Object.fromEntries(EQ.tiers.map(t => [t.id, t]));
  for (const t of EQ.tiers) for (const p of EQ.pieces) {
    const noun = t.metal ? p.metal : p.soft, id = `${t.id}_${p.slot}`;
    items[id] = { id, name: `${t.name} ${noun}`, short: noun[0].toUpperCase() + noun.slice(1), color: t.color, slot: p.slot, tier: t.id, material: t.material,
      armour: Math.max(1, Math.round(t.armour * p.armour)), weight: Math.round(t.weight * p.weight * 10) / 10, req: ['Defence', t.level], single: true,
      examine: `${t.name} ${noun}. It softens a press, and nothing more.` };
  }
  for (const w of EQ.weapons) items[w.id] = { id: w.id, name: w.name, short: w.id.includes('staff') ? 'Staff' : 'Cudgel', color: tier[w.tier].color, slot: 'weapon', tier: w.tier,
    material: w.material, accuracy: w.accuracy, strength: w.strength, weight: w.weight, req: ['Attack', tier[w.tier].level], single: true, examine: `${w.name}: blunt, for holding ground.` };
  for (const j of EQ.jewellery) items[j.id] = { id: j.id, name: j.name, short: j.slot === 'ring' ? 'Ring' : 'Chain', color: j.color, slot: j.slot, material: j.material, womenOnly: !!j.women_only, single: true, examine: `${j.name}. Worn for its looks alone.` };
  for (const o of EQ.worn_overrides) Object.assign(items[o.id], { slot: o.slot, material: o.material, examine: o.examine, single: true });
  D.clothes = buildClothes(clean(raw['web/clothes']), items);
  for (const id of W.equip.two_handed) items[id].hands = 2;
  for (const id of Object.keys(L.items)) items[id].single = true;
  for (const id of ID.non_stackable) if (items[id]) items[id].single = true;
  for (const id of ID.kept) items[id].kept = true;
  for (const id of ID.drinks) items[id].drink = true;
  D.items = items; D.maxStack = ID.max_stack;
  D.tools = { ...T.tools, ...all('tools') }; D.hunt = raw['web/hunt']; D.roads = raw['web/roads']; D.arrival = raw['web/arrival']; D.toolKinds = T.kinds; D.toolWhere = T.where;
  D.nodeTiers = { ...T.node_tiers, ...W.node_tiers };

  // ---- gathering and making
  D.nodes = { ...raw.nodes, ...raw['Design/gathering'].nodes, ...clean(W.nodes), ...all('nodes') };
  D.drops = raw['Design/gathering'].drops;
  const stations = {};
  for (const src of [raw.stations, clean(raw['Design/stations']), clean(W.stations), L.stations, ...PK.map(p => clean(p.stations || {}))]) for (const [id, s] of Object.entries(src)) stations[id] = { id, at: s.at || ({ loom_wool: 'loom', great_furnace_cu: 'great_furnace', great_furnace_steel: 'great_furnace', great_furnace_gold: 'great_furnace' }[id]) || id, level: 1, ...s };
  D.stations = stations;
  // One shape for every recipe: { id, at, in: [[item, n]], out, outN, skill, level, xp, interval, verb, name, stage, bank }
  const list = [];
  for (const s of Object.values(stations)) list.push({ id: s.id, at: s.at, in: [[s.in, s.in_n], ...Object.entries(s.also || {})], out: s.out, outN: s.out_n || 1, skill: s.skill, level: s.level || 1, xp: s.xp, interval: s.interval, verb: s.verb, name: s.menu, need: s.need, stage: s.stage, once: s.once });
  const each = (rows, at, skill, level = 1) => rows.forEach(r => list.push({ id: `${at}_${r.out}`, at, in: Array.isArray(r.in) ? r.in : [[r.in, r.in_n]], out: r.out, outN: r.out_n || 1, skill: r.skill || skill, level: r.level || level, xp: r.xp, interval: 1, verb: at === 'craft_table' ? 'Make' : 'Forge', name: items[r.out].name + (r.out_n > 1 ? ` x${r.out_n}` : ''), bank: true, once: !!items[r.out].single }));
  each(raw.recipes_craft, 'craft_table', 'Crafting'); each(raw.recipes_smith, 'anvil', 'Smithing'); each(raw.recipes_smith_pass, 'pass_forge', 'Smithing');
  for (const r of [...R.recipes, ...W.recipes, ...PK.flatMap(p => p.recipes || [])]) each([r], r.at || (r.station === 'anvil' && /iron|steel/.test(r.in.join()) ? 'pass_forge' : r.station));
  for (const [t, a] of Object.entries(R.armour)) for (const p of EQ.pieces) {
    const n = R.armour_units[p.slot] * a.per_unit;
    each([{ out: `${t}_${p.slot}`, in: [[a.in, n]], xp: a.xp_per_input * n, skill: a.skill, level: a.level }], a.station === 'anvil' && a.in !== 'copper_bar' ? 'pass_forge' : a.station);
  }
  // The Pass forge is an anvil too: everything Hamza's anvil makes can be made there.
  for (const r of list.filter(r => r.at === 'anvil')) list.push({ ...r, id: 'pass_' + r.id, at: 'pass_forge' });
  D.recipes = Object.fromEntries(list.map(r => [r.id, r]));
  D.recipesAt = at => list.filter(r => r.at === at);
  D.cook = [...W.cook, ...PK.flatMap(p => p.cook || [])];

  // ---- trade
  const C = raw['web/godot_consts'];
  D.shops = { omar: { sell: raw.shop_omar_sell, buy: raw.shop_omar_buy }, port: { sell: raw.shop_port_sell, buy: raw.shop_port_buy }, ...C.shops };
  for (const p of PK) for (const [shop, t] of Object.entries(clean(p.shop_sell || {}))) D.shops[shop] = { buy: D.shops[shop].buy, sell: { ...D.shops[shop].sell, ...t } };
  for (const p of PK) for (const [shop, t] of Object.entries(clean(p.shop_buy || {}))) D.shops[shop] = { ...D.shops[shop], buy: { ...D.shops[shop].buy, ...t } };
  for (const p of PK) for (const [id, s] of Object.entries(clean(p.shops || {}))) { D.shops[id] = { buy: s.buy, sell: s.sell || {} }; D.packShops = { ...D.packShops, [id]: s.name }; }
  D.shopNames = { ...raw.shop_names, ...D.packShops }; D.surgeGoods = raw.surge_goods; D.hubShop = C.hub_shop; D.hubName = C.hub_name;
  D.values = { ...ID.shop_values, ...W.shop_values };

  // ---- quests: the card, the flow and Godot's text in one record
  const cards = raw['Design/quest_cards'], F = raw['web/quest_flow'], sq = Object.fromEntries(raw['Design/skill_quests'].quests.map(q => [q.id, q]));
  D.lines = { ...raw['web/godot_dialogue'].lines, ...raw['Design/dialogue'].lines, ...F.lines, ...L.lines, ...all('lines') };
  // The owner's words take the place of each placeholder that has them; a line with more than three sentences fills more than one box.
  const own = raw['web/owner_lines'].lines; for (const [ref, list] of Object.entries(D.lines)) if (list.some(l => (l[1] ?? l.text ?? '').includes('[PLACEHOLDER'))) D.lines[ref] = list.flatMap((l, i) => { const t = l[1] ?? l.text ?? '', w = t.includes('[PLACEHOLDER') && own[i ? `${ref}#${i}` : ref]; return w ? w.map((x, n) => [l[0] ?? l.speaker, x + (n === w.length - 1 && t.includes('{stage_text}') ? ' {stage_text}' : '')]) : [l]; });
  // The falcon's words are all still to come from the owner. Until each one does, plain words stand in for it, so that no mark is ever shown.
  const FA = raw['web/falcon'], word = k => D.lines['falcon_' + k].map(l => l[1]).join(' '); for (const [ref, t] of Object.entries(FA.stand)) if (D.lines[ref].some(l => l[1].includes('[PLACEHOLDER'))) D.lines[ref] = [['Keystone Valley', t]];
  for (const ref in FA.lines) D.lines[ref] = D.lines[ref].map(([who, t]) => [who === 'The falconer' ? word('falconer_name') : who, t]); for (const id of Object.keys(FA.items)) Object.assign(items[id], { name: word(id), examine: word(id + '_item') });
  D.falcon = { ...FA, placed: FA.placed.map(e => e.name ? { ...e, name: word(e.name.slice(1)) } : e) };
  for (const [id, k] of [['hunting_bow', 'hunt_bow_item'], ['arrow', 'hunt_arrow_item'], ['snare', 'hunt_snare_item']]) items[id].examine = D.lines[k].map(l => l[1]).join(' ');
  D.texts = raw['web/godot_dialogue'].texts; D.npcTalk = { ...F.npcs, ...L.npcs, ...all('npcs') }; const AC = D.acts = raw['web/acts']; D.questOrder = AC.acts.flatMap(a => a.quests);
  D.studentBonus = cards.student_bonus;
  D.quests = {};
  const stale = / \(Requires[^)]*\)/;
  for (const id of D.questOrder) {
    const f = F.quests[id] || AC.quests[id], c = cards.quests[id] || {}, g = raw.quests[id] || {}, s = sq[f.sq] || {};
    const q = { id, ...c, ...f, name: c.name || g.name || s.name || f.name, desc: (c.desc || g.desc || f.desc || `${s.line} ${s.only}`).replace(stale, ''), line: c.line || f.line || s.line, rewards: c.rewards || f.rewards };
    q.offer = q.offer || `${id}_offer`; q.active = q.active || { [q.giver]: `${id}_active` };
    if (f.new) q.placeholder = true;
    for (const st of q.stages) { if (st.needs === 'card') st.needs = c.needs; if (typeof st.gives === 'string') st.gives = c.given[st.gives]; }
    q.skills = AC.skills[id]; if (AC.after[id]) q.after = AC.after[id]; if (AC.banner[id]) q.banner = AC.banner[id]; D.quests[id] = q;
  }
  const MY = raw['web/mastery']; D.miniOrder = MY.mini_order; const PE = D.people = { ...raw['web/people'], recall: { ...raw['web/people'].recall, ...raw['web/trails'].recall } }; for (const id of D.miniOrder) D.quests[id] = { id, ...MY.minis[id], recall: PE.recall[id] }; D.miniOrder = [...D.miniOrder, ...PE.mini_order]; for (const id of PE.mini_order) { const st = [...PE.quests[id].stages]; st.splice(-1, 0, ...raw['web/chains'].chains[id]); D.quests[id] = { id, ...PE.quests[id], stages: st }; } for (const [id, q] of Object.entries(FA.quests)) { D.quests[id] = { id, ...q, name: word('quest_name'), desc: word('quest_desc'), place: word('place'), stages: q.stages.map(s => ({ ...s, text: word('step_' + s.id) })) }; D.miniOrder.push(id); } D.deeds = Object.fromEntries(PE.deeds.map(d => [d.id, d])); D.cloaks = MY.cloaks; D.events = raw['web/events']; D.life = raw['web/life']; const slab = raw['web/cistern'].slab, cut = own.cistern_slab, look = slab.split(' [PLACEHOLDER')[0]; const CI = raw['web/cistern'], DP = raw['web/depths'], both = k => ({ ...CI[k], ...DP[k] }); D.cistern = { ...CI, ...Object.fromEntries(['chambers', 'ways', 'works', 'blocks', 'wades', 'falls', 'marks', 'finds'].map(k => [k, both(k)])), pools: [...CI.pools, ...DP.pools], pillars: [...CI.pillars, ...DP.pillars], ents: [...CI.ents, ...DP.ents], bounds: DP.bounds, bands: DP.bands, deep: { marks: { ...CI.deep.marks, ...DP.deep_marks } }, slabLook: look, slab: cut ? [look, ...cut].join(' ') : slab }; D.moreTallies = raw['web/record'].tallies;
  D.skills = [...raw.skills, ...raw['Design/combat'].skills];
  D.experts = MY.experts; D.steward = { ...raw['web/steward'], cloak: 'cloak_stewardship' }; D.skillInfo = { ...raw['Design/skills'].skills, [D.steward.skill]: D.steward.info };
  // Which quest opens a skill or a station (quest_cards.json: opens, teaches)
  D.opensSkill = {}; D.teaches = {};
  for (const [id, c] of Object.entries(cards.quests)) { for (const s of c.opens || []) D.opensSkill[s] = id; for (const s of c.teaches || []) D.teaches[s] = id; }
  D.opensSkill.Hunting = 'hunters_lesson';   // the owner's decision of 23 Dec 2026: taking the quest on opens the trails, and it asks for no Hunting itself

  D.gates = { ...raw.gate_reqs, ...Object.fromEntries(Object.entries(raw['Design/gates']).filter(([k]) => ['port', 'pass', 'oasis', 'forest'].includes(k))) };
  D.gateRoad = C.gate_road; const MA = raw['web/masjid']; D.stages = raw['Design/masjid_stages'].stages.map(s => ({ ...s, ...MA.stages[s.id] })); D.stageRegions = raw['Design/masjid_stages'].regions;
  D.upgrades = raw['Design/masjid_upgrades'].upgrades.map(u => ({ ...u, level: MA.upgrades[u.id] })); D.works = { ...W.works, ...AC.works }; D.web = W; D.felled = W.felled;
  D.home = { ...raw['Design/home'], furniture: { ...raw['Design/home'].furniture, ...L.furniture, ...all('furniture') } }; D.looks = L; D.late = [L, ...PK].flatMap(p => p.place || []); D.moreExamine = { ...all('examine'), camp_perch: word('perch_item'), home_perch: word('perch_item'), falconer: word('falconer_item') }; D.moreStations = new Set(PK.flatMap(p => Object.values(clean(p.stations || {})).map(s => s.at)));
  const ME = raw['web/methods']; D.marks = clean(ME.marks); D.orders = ME.orders.list; D.unlocks = raw['web/unlocks']; D.bearing = ME.bearing; D.farm = raw['Design/farm']; D.world = raw['Design/world']; D.combat = raw['Design/combat']; D.tuning = raw.tuning;
  D.xp = raw.xp_table; D.xpv = virtualTable(D.xp); D.curves = { [D.steward.skill]: { t: steeper(D.xp), v: steeper(D.xpv) } }; D.classes = raw.classes; D.classOrder = raw.class_order; D.creator = raw['Design/creator'];
  const PC = raw['web/pace']; D.pace = { ...PC, table: paceTable(D.xp, PC) };
  D.skins = [raw['Design/creator'].skin_extra[0], ...raw.skin_tones, raw['Design/creator'].skin_extra[1]];
  D.examine = { ...raw.examine, ...raw['Design/dialogue'].examine, shell_bed: items.shells.examine, hardwood_tree: items.hardwood.examine, silver_rock: 'A pale Pass rock threaded with silver. It wants an iron pickaxe and a practised miner.' };
  D.examinable = raw['Design/examinable']; D.regions = { ...raw['web/regions'], rooms: { ...raw['web/regions'].rooms, ...all('rooms') } }; const TR = raw['web/trails'], LT = raw['web/letters']; D.letters = { ...LT, list: [...LT.list.map(l => ({ ...l, steps: [...l.steps.slice(0, -1), ...TR.steps[l.id], l.steps.at(-1)] })), ...TR.list] }; D.ladders = raw['web/ladders'].halls; D.halls = raw['web/halls']; D.homes = raw['web/homes']; D.guards = C.guards; D.surveys = C.survey_posts; D.surveyXp = C.survey_xp; D.farSurveys = D.regions.place.filter(e => e.kind === 'survey').map(e => e.id); // beyond Idris's six: XP only
  D.feastSpots = C.feast_spots; D.wander = raw.npc_wander; D.petLines = raw.pet_lines;
  D.board = { work: raw.board_work, projects: raw.board_projects, masters: raw.master_projects, commissions: raw.master_commissions };
  D.equip = { ...EQ, slots: EQ.slots.flatMap(s => s === W.equip.ammo_after ? [s, 'ammo'] : [s]) }; D.tasks = raw['web/tasks'];
  D.record = [...raw['web/record'].list, ...Object.entries(D.tasks.regions).flatMap(([r, R]) => D.tasks.tier_names.map((n, i) => ({ id: `r_${r}_${i + 1}`, cat: 'Regions', name: `${R.name}: ${n}`, text: `Finish the ${n.toLowerCase()} tasks of the ${R.name}.`, renown: D.tasks.renown[i], goal: ['tier', r, i + 1] })))];
  D.ledger = Object.keys(D.items).filter(i => !D.items[i].noLedger);
  return D;
}

/** One file. A host can refuse or cut short a file for a moment, so it is asked for again after each of these waits, in milliseconds, past any copy the browser kept. */
export async function fetchJson(url, waits = [400, 1200, 3000]) {
  for (let n = 0; ; n++) try { const r = await fetch(url, n ? { cache: 'reload' } : undefined); if (!r.ok) throw new Error(`${r.status}`); return await r.json(); }
  catch (e) { if (n >= waits.length) throw new Error(`${url}: ${e.message}`); await new Promise(done => setTimeout(done, waits[n])); }
}
/** Browser loader; Node tests read the same files from disk (tests/load.mjs). */
export async function fetchData(base = 'data/', waits) {
  const raw = {}; await Promise.all(FILES.map(async f => { raw[f] = await fetchJson(`${base}${f}.json`, waits); })); return buildData(raw);
}
