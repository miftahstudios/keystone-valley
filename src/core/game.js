// The rules, headless. The screen, the tests and the playthrough bot all drive this one class.
// Everything the player sees comes out through on(type, fn): banner, note, xp, level, dialogue, open, quest, stage, change.
import { World, STATIONS } from './world.js';
import { questRules } from './quests.js';
import { makeRules } from './make.js';
import { tradeRules } from './trade.js';
import { fightRules } from './fight.js';
import { homeRules } from './home.js';
import { lookRules } from './looks.js'; import { clothesRules } from './clothes.js';
import { kitRules } from './kit.js';
import { recordRules } from './record.js';
import { letterRules } from './letters.js';
import { lifeRules } from './life.js';
import { masteryRules } from './mastery.js';
import { delveRules, PLACE } from './delve.js';
import { peopleRules } from './people.js'; import { dayRules } from './day.js'; import { stewardRules } from './steward.js'; import { paceRules } from './pace.js';
import { huntRules } from './hunt.js'; import { falconRules, newFalcon } from './falcon.js'; import { roadRules } from './road.js'; import { unlockRules } from './unlocks.js'; import { pinRules } from './pins.js'; import { arrivalRules } from './arrival.js'; import { runRules, newRun } from './run.js'; import { markerRules, goodMarker } from './marker.js'; import { SAVE_VERSION, migrate } from './save.js';

export const INV = 28, REACH = 2.6;
export class Game {
  constructor(D) { this.D = D; this.world = new World(D); this.folk = Object.keys(D.days.people).map(id => this.world.byId[id]); this.folk.forEach((e, i) => e.lag = i * 5 % 7); this.listeners = {}; this.speedup = 1; this.tempo = 1; this.timed = false; this.reset(); }
  on(t, f) { (this.listeners[t] ||= []).push(f); return this; }
  emit(t, d) { for (const f of this.listeners[t] || []) f(d); for (const f of this.listeners['*'] || []) f(t, d); }
  banner(text) { this.emit('banner', text); } note(text) { this.emit('note', text); }

  // ---------------------------------------------------------------- state
  reset() {
    const D = this.D;
    this.s = {
      v: SAVE_VERSION, name: 'Traveller', cls: 'craftsman', look: { gender: 'girl' }, day: 1, clock: D.world.start_minute, resolve: 100, tea: 0, bedUntil: 0,
      xp: Object.fromEntries([...D.skills, D.steward.skill].map(k => [k, 0])), inv: Array(INV).fill(null), bank: {}, bankTab: {}, coins: 0, qp: 0, worn: {},
      quests: Object.fromEntries([...D.questOrder, ...D.miniOrder].map(q => [q, { state: 'not_started', stage: 0, n: 0 }])), choices: {}, flags: {}, gates: {}, seen: {}, works: {}, surveys: [],
      stage: 0, upgrades: [], board: {}, masters: {}, commissions: {}, home: [], kitchen: false, plots: {}, caravan: null, claimed: [], bestWave: 0, ammo: 0, run: newRun(), marker: null, snares: {}, falcon: newFalcon(), surge: null, roll: {}, presets: {}, daily: {}, marks: [], found: {}, tally: {}, record: {}, tasks: {}, tiers: {}, letters: { now: '', step: 0, done: {} }, ladder: {}, fits: {}, wardrobe: { sets: {}, pieces: {} }, awards: {}, events: {}, annex: {}, guests: {}, posts: {}, pals: {}, pal: '', bond: {}, delve: { open: 0, oil: 0, works: {}, marks: {}, finds: {}, back: {}, lit: {}, silt: { week: -1, done: [] } },
      bg: '', calling: {}, gifts: {}, favours: {}, known: {}, scenes: {}, hungry: false, alloc: null, road: { met: {}, cleared: {}, passed: {} }, spar: { day: 0, nerve: 0, guard: 0, met: false, taught: false }, jobs: { week: -1, up: [], st: {} }, basket: {}, quiet: {}, walk: null, walks: {}, steward: { open: 0, parts: 0, built: {}, care: {}, tools: [], marks: {} }, pins: [], mode: 'standard', one: false,
      pos: [3, 10], rng: 20261222, played: 0,
    };
    this.p = { x: 3, z: 10, dir: Math.PI / 2, path: [], target: null, verb: null, moving: false };
    this.act = null; this.hunt = null; this.fresh = false; this.nodes = {}; this.waits = {}; this.fight = null; this.run = null; this.talk = null; this.amb = { pending: 0, forced: '' }; this.out = []; this.outT = 0; this.lastWords = []; this.warned = {}; this.asked = ''; this.onward = this.walker = this.runner = null;
    this.cave = this.cv = null; this.cart = null; this.foes = []; this.feast = false; this.wr = 12345; this.autoT = 0;
    this.ways = {}; this.wayKey = ''; for (const e of this.folk) Object.assign(e, { in: '', way: null, at: '', to: '', want: '', stuck: '', out: 0, spot: null, slot: null, pray: false, room: undefined, held: 0 }); this.need = new Set(); for (const e of this.world.ents) { [e.x, e.z] = e.home; e.goal = null; e.wait = 1 + (e.x * 7 + e.z * 13 & 7); }
    this.guestId = ''; this.pal = this.eve = this.eves = null; this.walk(); this.placeAll();
  }
  start({ name, cls, look, bg = '', mode = 'standard', one = false }) { this.reset(); Object.assign(this.s, { name: (name || 'Traveller').slice(0, 18), cls, look, bg, mode, one }); this.fresh = true; this.emit('change'); this.say(this.D.lines['_play_intro#0']); this.talk.still = true; }
  save() { const at = this.cave ? PLACE : this.p; this.s.pos = [Math.round(at.x * 100) / 100, Math.round(at.z * 100) / 100]; const s = JSON.parse(JSON.stringify(this.s)); if (this.fight?.context === 'spar') s.resolve = this.fight.keep; return s; }
  load(save) {
    const s = migrate(save, this.D); this.reset(); this.s = Object.assign(this.s, s); this.s.marker = goodMarker(this.s.marker); const D = this.D; if (!save.basket) for (const j of D.roads.jobs) if (j.basket && this.s.jobs.st[j.id] === 'done') this.s.basket[j.id] = this.s.day + j.basket.days; // paid before baskets came in
    for (const k of [...D.skills, D.steward.skill]) this.s.xp[k] ??= 0;
    for (const q of [...D.questOrder, ...D.miniOrder]) this.s.quests[q] ??= { state: 'not_started', stage: 0, n: 0 };
    [this.p.x, this.p.z] = this.s.pos; this.walk();
    if (this.world.grid.blocked(this.p.x, this.p.z)) { const c = this.world.grid.nearestOpen(this.p.x, this.p.z); if (c >= 0) { this.p.x = this.world.grid.px(c); this.p.z = this.world.grid.pz(c); } }
    if (this.s.caravan) { this.cart = { x: this.p.x - 1.5, z: this.p.z, dir: 0 }; this.armCaravan(this.s.caravan.dest, this.s.caravan.ambushesLeft); }
    this.deriveFound(); this.refreshWorld(); this.guestTick(true); this.checkQuests(); this.checkRegard(true); const n = this.checkRecord(!save.record); if (!save.record && n) this.note(`The Valley Record opens with ${n} entries for what you have already done.`); this.emit('change');
  }
  autosave() { this.emit('autosave'); }

  /** Seeded, saved with the game: the same save plays the same way. */
  rnd() { let t = this.s.rng = (this.s.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  wander() { this.wr = (this.wr * 1103515245 + 12345) % 2147483648; return this.wr / 2147483648; }

  /** Rebuild what blocks a walker. Called whenever a gate, room, work or piece of furniture changes. */
  walk() {
    const in0 = this.room(); this.staying = in0 && this.roomShut(in0) ? in0 : ''; this.homesOpen = this.homesKey(); // a room that shuts lets out whoever is inside: the lock is on the way in
    this.world.rebuild((q, a) => {
      if (q === 'gate') return a === 'town' ? !!this.s.flags.town_open : !!this.s.gates[a];
      if (q === 'work') return a.work === 'silt' ? !this.s.works[a.id] : true;
      if (q === 'stage') return this.s.stage >= a;
      if (q === 'exists') return a.startsWith('wudu') ? this.has(a) : true;
      if (q === 'room') return this.enterable(a);
      if (q === 'solids') return this.homeSolids();
    }); this.waysChanged();
  }
  /** Why a room is shut to this player, or ''. */
  roomShut(id) {
    const s = this.s;
    if (id === 'hall') return s.quests.new_keys.state === 'not_started' ? 'The masjid is locked. Imam Yusuf keeps the keys.' : '';
    if (id === 'house') return this.have('house_key') ? '' : 'The house is locked. Imam Yusuf keeps the key.';
    if (id === 'study') return s.stage >= 3 ? '' : 'The study room is shut until the domes are re-leaded: stage 3 of the restoration.';
    if (id === 'wudu_men') return !this.has(id) ? 'It is not built yet.' : s.look.gender === 'boy' ? '' : 'This washroom is for the brothers.';
    if (id === 'wudu_women') return !this.has(id) ? 'It is not built yet.' : s.look.gender === 'girl' ? '' : 'This washroom is for the sisters.';
    if (this.D.life.annex[id]) return this.annexShut(id);
    if (id.startsWith('hall_')) return this.hallShut(id); if (id.startsWith('in_')) return this.homeShut(this.D.homes.homes[id.slice(3)]);
    return '';
  }
  enterable(id) { return !this.roomShut(id) || this.staying === id; }
  room() { return this.cave ? null : this.world.roomAt(this.p.x, this.p.z); }
  refreshWorld() { this.walk(); this.placeAll(); }

  // ---------------------------------------------------------------- pack and bank
  name(id) { const it = this.D.items[id]; return (it?.nameHer && this.s.look.gender !== 'boy' ? it.nameHer : it?.name) || id; }
  lower(id) { return this.name(id).toLowerCase(); }
  text(items, sep = ' and ') { const p = Object.entries(items).map(([k, n]) => `${n} ${this.lower(k)}`); return p.length > 1 ? p.slice(0, -1).join(', ') + sep + p.at(-1) : p.join(''); }
  count(id) { if (this.D.tools[id]) return this.s.roll[id] || 0; let n = 0; for (const s of this.s.inv) if (s && s[0] === id) n += s[1]; return n; }
  /** With the player, worn, or in the bank. */
  owns(id) { return this.have(id) > 0 || Object.values(this.s.worn).includes(id); }
  have(id) { return this.count(id) + (this.s.bank[id] || 0); }
  stackMax(id) { return this.D.items[id]?.single ? 1 : this.D.maxStack; }
  space(id) { if (this.D.tools[id]) return 999; const m = this.stackMax(id); let n = 0; for (const s of this.s.inv) n += !s ? m : s[0] === id ? Math.max(0, m - s[1]) : 0; return n; }
  add(id, n = 1) { // all or nothing
    if (this.D.tools[id]) { this.s.found[id] ??= this.s.day; this.s.roll[id] = (this.s.roll[id] || 0) + n; return true; }
    if (this.space(id) < n) return false; const m = this.stackMax(id), inv = this.s.inv;
    if (n > 0) this.s.found[id] ??= this.s.day;
    for (const s of inv) if (s && s[0] === id && n) { const k = Math.min(m - s[1], n); s[1] += k; n -= k; }
    for (let i = 0; i < inv.length && n; i++) if (!inv[i]) { const k = Math.min(m, n); inv[i] = [id, k]; n -= k; }
    return true;
  }
  remove(id, n = 1) { if (this.count(id) < n) return false; if (this.D.tools[id]) { if (!(this.s.roll[id] -= n)) delete this.s.roll[id]; return true; } const inv = this.s.inv; for (let i = inv.length - 1; i >= 0 && n; i--) if (inv[i]?.[0] === id) { const k = Math.min(inv[i][1], n); inv[i][1] -= k; n -= k; if (!inv[i][1]) inv[i] = null; } return true; }
  toBank(id, n) { if (this.D.tools[id]) return this.add(id, n); this.s.found[id] ??= this.s.day; this.s.bank[id] = (this.s.bank[id] || 0) + n; this.s.bankTab[id] ??= 0; }
  /** Pack first; what does not fit goes to the bank chest, so a gift is never lost. */
  give(items) { const sent = {}; for (const [id, n] of Object.entries(items)) { const k = Math.min(n, this.space(id)); if (k) this.add(id, k); if (n - k) { this.toBank(id, n - k); sent[id] = n - k; } } if (Object.keys(sent).length) this.banner(`Your pack is full: ${this.text(sent)} sent to your bank chest.`); }
  /** Pack first, then bank. */
  take(items) { for (const [id, n] of Object.entries(items)) { const k = Math.min(n, this.count(id)); if (k) this.remove(id, k); if (n - k) { this.s.bank[id] -= n - k; if (this.s.bank[id] <= 0) delete this.s.bank[id]; } } }
  holds(items) { return Object.entries(items || {}).every(([k, n]) => this.count(k) >= n); }
  deposit(id, n) { n = Math.min(n, this.count(id)); if (n < 1) return 0; this.remove(id, n); this.toBank(id, n); this.checkQuests(); this.emit('change'); return n; }
  withdraw(id, n) { n = Math.min(n, this.s.bank[id] || 0, this.space(id)); if (n < 1) { if (this.s.bank[id]) this.banner('Your pack is full.'); return 0; } this.add(id, n); this.s.bank[id] -= n; if (!this.s.bank[id]) delete this.s.bank[id]; this.checkQuests(); this.emit('change'); return n; }
  depositAll() { for (const s of this.s.inv.slice()) if (s && !this.D.items[s[0]].kept && !this.D.tools[s[0]]) this.deposit(s[0], s[1]); }
  drop(i) { const s = this.s.inv[i]; if (!s) return; if (this.D.items[s[0]].kept) return this.banner(`You had better keep the ${this.lower(s[0])}.`); this.s.inv[i] = null; this.banner(`You leave the ${this.lower(s[0])} behind.`); this.checkQuests(); this.emit('change'); }
  move(i, j) { const v = this.s.inv; [v[i], v[j]] = [v[j], v[i]]; this.emit('change'); }

  // ---------------------------------------------------------------- skills
  level(skill) { const x = this.s.xp[skill], T = this.D.curves[skill]?.t || this.D.xp; let lo = 1, hi = T.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (T[m] <= x) lo = m; else hi = m - 1; } return lo; }
  progress(skill) { const l = this.level(skill), T = this.D.curves[skill]?.t || this.D.xp, a = T[l], b = T[l + 1]; return { level: l, xp: this.s.xp[skill], at: a, next: b, part: b ? (this.s.xp[skill] - a) / (b - a) : 1 }; }
  /** What a trade and a background add to all XP in a skill. */
  aptitude(skill) { let k = 1; if (this.tradeSkills().includes(skill) || (this.D.combat.class_bonus[this.s.cls] || []).includes(skill)) k *= 1.1; if (this.bg?.skills.includes(skill)) k *= 1 + this.D.people.affinity; return k; }
  gain(skill, xp, whole) {
    const elite = skill === this.D.steward.skill; if (elite && !this.stewardOpen()) return;
    if (!whole) xp = Math.round(xp * this.aptitude(skill)); if (xp <= 0) return;
    const before = this.level(skill); this.s.xp[skill] += xp; const now = this.level(skill);
    this.emit('xp', { skill, xp }); if (now > before) { this.emit('level', { skill, level: now }); if (elite) for (const u of this.stewardGains(before, now)) this.note(`Stewardship ${u[0]}: ${u[1]}. ${u[2]}`); this.settle(); }
  }
  /** Skills that a Valley quest teaches stay shut until that quest is taken on. */
  skillShut(skill) { const q = this.D.opensSkill[skill]; if (!q || this.s.xp[skill] > 0 || this.s.quests[q].state !== 'not_started') return ''; const d = this.D.quests[q]; return `This needs ${this.npcName(d.giver)}'s lesson. Find ${this.npcName(d.giver)} ${d.place}, and take on ${d.name}.`; }
  npcName(id) { return this.world.byId[id]?.name || id; }

  // ---------------------------------------------------------------- Resolve, food, rest
  get cap() { let c = 100; if (this.s.tea > 0) c = Math.max(c, this.D.tuning.TEA_MAX); if (this.s.bedUntil > this.now()) c = Math.max(c, 100 + this.D.world.bed_bonus); return this.s.hungry ? Math.min(c, this.D.people.camp.hungry) : c; }
  now() { return (this.s.day - 1) * 1440 + this.s.clock; }
  /** `hazard`: this is a danger pressing on the player, and not the cost of their own work. */
  spend(n, hazard) { n *= hazard ? this.hazard : this.mode.drain; this.s.resolve = Math.max(0, this.s.resolve - n); if (this.s.resolve < .5) this.s.resolve = 0; }
  foodValue(id) { const n = (this.D.items[id].food || 0) * (this.s.cls === 'provider' ? 1.5 : 1); return this.perk('Cooking') ? Math.round(n * 1.1) : n; }
  eat(id) {
    const it = this.D.items[id]; if (!this.count(id)) return false; if (this.fight?.context === 'spar') { this.banner('Keep your food. Your Resolve comes back when the spar ends.'); return false; }
    if (it.tea) { this.remove(id); this.s.tea = this.D.tuning.TEA_TIME; this.banner(`You drink the herb tea. Your maximum Resolve rises to ${this.cap} for a good while.`); }
    else if (it.food) { this.s.hungry = false; if (this.s.resolve >= this.cap) { this.banner('Your Resolve is already full.'); return false; } this.remove(id); this.s.resolve = Math.min(this.cap, this.s.resolve + this.foodValue(id)); this.banner(`You ${it.drink ? 'drink' : 'eat'} the ${it.name.toLowerCase()}. +${this.foodValue(id)} Resolve.`); }
    else return false;
    this.emit('change'); return true;
  }
  useItem(i) {
    const s = this.s.inv[i]; if (!s) return; const it = this.D.items[s[0]];
    if (it.food || it.tea) return this.eat(it.id);
    if (it.search) { this.remove(it.id); const [k, n] = it.search[Math.floor(this.rnd() * it.search.length)]; this.give({ [k]: n }); this.banner(`Tucked in the nest: ${n} ${this.lower(k)}.`); return this.emit('change'); }
    if (it.power) return this.usePower(it.power); if (this.D.falcon.feeds.includes(it.id) && this.falconHere() && !this.falconFed()) return this.feedFalcon();
    if (it.slot) return this.equip(it.id);
    if (this.D.home.furniture[it.id]) return this.emit('place', it.id);
    this.emit('examine', it.examine || it.name);
  }
  rest(place, collapsed) {
    const from = { day: this.s.day, clock: this.s.clock }, before = this.s.resolve, camp = place === 'camp' && this.campPlan(), poor = camp && !camp.enough, C = this.D.people.camp;
    if (poor && before >= C.hungry) return this.banner(`A camp needs food: ${C.food} points of it, and a cooked meal counts double. You are not tired enough to sleep hungry.`);
    if (camp) for (const [k, n] of Object.entries(camp.use)) this.remove(k, n); this.s.hungry = !!poor; this.advance(this.D.world.rest_minutes);
    if (place === 'bed') this.s.bedUntil = this.now() + this.D.world.bed_bonus_hours * 60;
    this.s.resolve = poor ? Math.max(before, before + (this.cap - before) * Math.max(C.least, camp.part)) : this.cap; this.act = null; this.guestTick(true); this.pal = null; this.emit('rest', { from, place, collapsed, restored: Math.round(Math.max(0, this.s.resolve - before)) });
    this.banner(collapsed ? 'Your strength gave out. You wake at home, rested, with everything you carried.' : poor ? `You camp hungry. +${Math.round(this.s.resolve - before)} Resolve, and no more than ${C.hungry} until you eat.` : camp ? `You eat ${this.text(camp.use)} by the fire. Resolve fully restored.` : place === 'inn' ? 'You rest a while. Resolve fully restored.' : 'You rest at home. Resolve fully restored.');
    this.emit('change'); this.autosave();
  }
  collapse() { this.hunt = null; if (this.s.walk) this.walkRan(); this.goUp(true); this.stop(); const w = this.wakeSpot(); this.p.x = w[0]; this.p.z = w[1]; if (this.cart) { this.cart.x = 59.75; this.cart.z = 10; } this.rest(this.hasBed() ? 'bed' : 'mat', true); }
  advance(min) { this.s.clock += min; for (const k in this.nodes) if (this.nodes[k].clock && (this.nodes[k].left -= min) <= 0) delete this.nodes[k]; /* what grows by the clock grows while you sleep */ while (this.s.clock >= 1440) { this.s.clock -= 1440; this.s.day++; this.note(`A new day: Day ${this.s.day}.`); this.newDay(); this.newEvents(); } if (this.s.resolve > this.cap) this.s.resolve = this.cap; this.guestTick(); }

  // ---------------------------------------------------------------- what can be done with a thing
  /** Is the thing there at all, for this save? */
  present(e) {
    const s = this.s, k = e.id; if (e.cave) return this.caveHere(e); if (e.in) return false; // indoors, or out of the valley
    if (e.gate) return e.gate === 'town' ? !s.flags.town_open : !s.gates[e.gate];
    if (e.work === 'silt') return !s.works[k];
    if (e.kind === 'cache') return this.atStage(e.quest, 'find'); if (e.base !== undefined) return this.eventHere(e);
    if (e.kind === 'annex') return !s.annex[k.slice(6)]; if (k === 'maroosh') return s.pal !== 'letters'; if (k === 'home_perch') return this.falconOwned();
    if (e.id === 'captain' && this.fight?.context === 'spar') return false; if (e.stands) return this.waitsHere(e); if (k === 'factor') return this.karimGone();
    if (k === 'karim') return !this.karimGone();
    if (k === 'crew_1' || k === 'crew_2') return !!s.flags.town_open;
    if (e.kind === 'upgrade') return !this.has(e.upgrade) && (!this.upg(e.upgrade).requires || this.has(this.upg(e.upgrade).requires));
    if (e.stage) return s.stage >= e.stage;
    if (k === 'study_door') return s.stage < 3;
    if (k === 'home_kitchen' || k === 'mat') return true;
    return true;
  }
  /** Primary first. Each: { verb, label }. */
  verbs(e) {
    if (e.cave) return this.caveVerbs(e); const D = this.D, out = [], v = (verb, label) => out.push({ verb, label }); let knock = false;
    if (e.kind === 'npc' && e.base !== undefined) v('pilgrim', 'Help'); else if (e.dresses) { v('dress', e.dresses === 'barber' ? 'Have your hair cut by' : 'Be dressed by'); if (e.dresses === 'tailor') v('outfits', 'Buy clothes from'); v('talk', 'Talk to'); }
    else if (e.kind === 'npc') { if (e.shop && e.id !== 'omar' && !this.awaits(e.id)) { v('trade', 'Trade with'); v('talk', 'Talk to'); } else { v('talk', 'Talk to'); if (e.shop) v('trade', 'Trade with'); } }
    if (e.kind === 'npc' && this.masterIn(e.id) && !this.s.commissions[this.D.board.commissions[this.commissionOf(e.id)].id]) v('commission', 'See the commission of');
    if (e.kind === 'npc' && D.people.regard.people[e.id]) v('friend', 'Give something to'); if (e.id === 'ledger_keeper' || e.kind === 'keeper_desk') v('alloc', e.kind === 'npc' ? 'Reconsider your trade with' : 'Open'); if (e.kind === 'cache') v('recover', 'Recover'); if (e.kind === 'fallen_palm') v('clear', 'Clear'); if (e.kind === 'repair_site') v('repair', this.repairDone() ? 'Look at' : 'Mend');
    if (this.world.homeAt[e.id]) { const some = this.inside(e.id).length; if (some && this.roomShut(this.world.homeAt[e.id].room)) v('knock', 'Knock at'); else knock = !!some; v('enter', 'Go into'); }
    if (e.kind === 'npc') ; else if (e.kind === 'cat') v('pet', 'Pet');
    else if (e.kind === 'annex') v('annex', 'Fit out'); else if (e.kind === 'cistern_stair') v('stairs', this.s.delve.open ? 'Go down' : 'Lift the slab at');
    else if (e.kind === 'ride_post') { v('ride', 'Ride from'); v('outfits', "See the Traveller's Set at"); }
    else if (e.kind.startsWith('show_')) v('show', 'Look at');
    else if (e.kind === 'guest_book') v('guests', 'Read');
    else if (e.kind === 'letter_box') v('letters', 'Look in');
    else if (e.kind === 'souq_board') v('souq', 'Read');
    else if (e.kind === 'counter') { v('trade', 'Trade at'); v('outfits', 'See the work clothes at'); v('ladder', 'See the work orders at'); }
    else if (D.nodes[e.kind]) v('gather', D.nodes[e.kind].verb);
    else if (e.kind === 'plot') v('farm', ['Plant', 'Check', 'Harvest'][this.plot(e.id).state]);
    else if (e.id === 'home_perch') { v('perch', this.falconText(this.s.falcon.perch ? 'fetch' : 'leave')); v('feedfalcon', this.falconText('feed')); }
    else if (e.kind === 'home_kitchen') v('station', this.s.kitchen ? 'Cook at' : 'Build');
    else if (e.kind === 'oven' || e.kind === 'cookfire') { v('cook', 'Cook at'); if (e.kind === 'cookfire') v('rest', this.campLabel()); }
    else if (e.kind === 'mark_stone') v('mark', 'Read');
    else if (e.kind === 'order_desk') v('orders', 'Read');
    else if (STATIONS.has(e.kind) || D.moreStations.has(e.kind)) { v('station', 'Use'); if (D.steward.salvage.at.includes(e.kind) && this.stewardOpen()) v('salvage', 'Take things apart at'); }
    else if (e.kind === 'steward') v('steward', 'See to');
    else if (e.kind === 'shop' || e.kind === 'stall') v('trade', 'Trade at');
    else if (e.kind === 'bank') v('bank', 'Open');
    else if (e.kind === 'deposit') v('deposit', 'Open'); // takes things in for the bank, and gives nothing out
    else if (e.kind === 'rest_spot') v('sit', 'Sit at'); // A bench is a place to sit and enjoy the view, nothing more.
    else if (['rest_house', 'mat', 'bed', 'inn_bed'].includes(e.kind)) v('rest', /bed/.test(e.kind) ? 'Sleep in' : 'Rest at');
    else if (e.kind === 'board') v('board', 'Read');
    else if (e.kind === 'stage_board') v('stage_board', 'Read');
    else if (e.kind === 'upgrade') v('upgrade', 'Build');
    else if (e.kind === 'cart') { v('cart', 'Use'); v('ride', 'Ride from'); }
    else if (e.kind === 'caravan_post') v('post', 'Defend');
    else if (e.kind === 'survey') v('survey', this.s.surveys.includes(e.id) ? 'Take bearings at' : 'Survey');
    else if (e.kind === 'study_desk') v('study', 'Study at');
    else if (D.web.animals[e.kind]) v('animal', D.web.animals[e.kind].verb);
    else if (e.gate) v('gate', e.gate === 'town' ? 'Knock at' : 'Open');
    else if (e.work) v('work', this.s.works[e.id] ? 'Look at' : D.works[e.work].verb);
    if (e.f?.item === 'wardrobe') { v('dress', 'Change at'); v('wardrobe', 'Open'); }
    if (e.kind === 'furniture' || e.kind === 'bed') v('pickup', 'Pick up');
    if (knock) v('knock', 'Knock at'); if (this.examineText(e)) v('examine', 'Examine');
    return out;
  }
  examineText(e) {
    if (e.cave) return this.caveText(e); if (e.kind === 'steward') { const w = this.stewardWork(e.id.slice(4)); return this.built(w.id) ? w.done : w.broken; } const X = this.D.examinable, D = this.D, more = D.moreExamine[e.id] || D.moreExamine[e.kind]; if (more) return more; if (e.kind !== 'npc' && e.kind !== 'cat' && !X.kinds[e.kind] && !['shell_bed', 'hardwood_tree', 'silver_rock', 'sheep', 'goat', 'survey', 'silt'].includes(e.kind) && !e.gate && !e.work && !['great_furnace', 'pass_forge', 'sail_loft', 'lighthouse', 'caravanserai'].includes(e.kind)) return '';
    return D.examine[e.id] || D.examine[{ survey: 'survey_post', pass_forge: 'pass_forge' }[e.kind] || e.kind] || '';
  }

  // ---------------------------------------------------------------- walking and doing
  /** Walking by keyboard or thumb: a direction to hold and how much of the walking pace, or nothing. It takes over from whatever was under way. */
  steer(x = 0, z = 0, k = 1) { const d = Math.hypot(x, z); if (!d || !(k > 0) || this.busy()) { this.p.steer = null; return; } if (!this.p.steer) this.stop(); const s = this.p.steer ||= [0, 0, 1]; s[0] = x / d; s[1] = z / d; s[2] = Math.min(1, k); }
  /** One frame of that walk, in small steps, sliding along whatever stands in the way. */
  tickSteer(left) {
    const p = this.p, G = this.here.grid, [ux, uz] = p.steer, body = (x, z) => [[-1, -1], [-1, 1], [1, -1], [1, 1]].filter(([a, b]) => G.blocked(x + a * .15, z + b * .15)).length; p.dir = Math.atan2(uz, ux);
    while (left > 1e-6) { const st = Math.min(left, .1), was = body(p.x, p.z), ok = (x, z) => !G.blocked(x, z) && !(G.blocked(x, p.z) && G.blocked(p.x, z)) && body(x, z) <= was; left -= st; const to = [[ux, uz], [Math.sign(ux), 0], [0, Math.sign(uz)]].filter(([a, b], i) => i === 0 || Math.abs(a ? ux : uz) > .3 && (a || b)).map(([a, b]) => [p.x + a * st, p.z + b * st]).find(q => ok(...q)); if (!to) break; [p.x, p.z] = to; p.moving = true; }
  }
  stop() { this.p.steer = null; this.act = null; this.p.path = []; this.p.target = null; this.p.verb = this.p.then = null; this.p.moving = false; this.p.sit = null; }
  walkTo(x, z) {
    if (this.busy()) return false; this.stop(); const g = this.here.grid, c = g.blocked(x, z) ? g.nearestOpen(x, z, 12) : g.cell(x, z); if (c < 0) return false;
    const tx = g.blocked(x, z) ? g.px(c) : x, tz = g.blocked(x, z) ? g.pz(c) : z;
    const r = g.find(this.p.x, this.p.z, (a, b) => Math.abs(a - tx) < .3 && Math.abs(b - tz) < .3, (a, b) => Math.hypot(a - tx, b - tz)); this.p.path = r.path; return r.reached;
  }
  gap(e, x, z) { return Math.hypot(Math.max(0, Math.abs(x - e.x) - e.hx), Math.max(0, Math.abs(z - e.z) - e.hz)); }
  near(e, x = this.p.x, z = this.p.z) { if (this.world.homeAt[e.id]) { const d = this.doorOf(e.id); return Math.hypot(x - d[0], z - d[1]) < 1.2; } const far = e.kind === 'fish_spot' || e.kind === 'deep_fish' || this.D.nodes[e.kind]?.water ? REACH - .4 : e.gate || e.id === 'upg_wudu_women' ? 1.3 : .95; return this.gap(e, x, z) <= far && (this.here.roomAt(x, z) || null) === (e.room || null); }
  /** Walk to a thing and do the verb there. */
  interact(id, verb, then = null) {
    const e = this.ent(id); if (e?.in && !this.busy() && this.livesHere(id)) return this.seek(e, verb || 'talk'); if (!e || this.busy() || !this.present(e)) return false; verb ||= this.verbs(e)[0]?.verb; if (!verb) return false;
    if (verb === 'examine') { this.emit('examine', this.examineText(e)); return true; }
    if (this.act && this.act.id === id && this.act.verb === verb) return true;
    if (this.hunt) this.huntEnd(); this.stop(); this.p.target = e; this.p.verb = verb; this.p.then = then;
    if (this.near(e)) { this.arrive(); return true; }
    const r = this.here.grid.find(this.p.x, this.p.z, (x, z) => this.near(e, x, z), (x, z) => Math.max(0, this.gap(e, x, z) - .95));
    if (!r.reached) { const shut = e.room && this.roomShut(e.room); this.p.target = null; this.banner(shut || 'You cannot reach that from here. Something is still in the way.'); if (!shut) this.p.path = r.path; return false; }
    this.p.path = r.path; return true;
  }
  ent(id) { return this.cave ? this.cave.byId[id] : this.world.byId[id] || this.homeEnts().find(e => e.id === id); }
  busy() { return !!(this.fight || this.talk || this.feast); }
  arrive() { const e = this.p.target, v = this.p.verb, then = this.p.then; this.p.then = null; this.p.path = []; this.p.moving = false; this.p.dir = Math.atan2(e.z - this.p.z, e.x - this.p.x); this.p.target = null; this.perform(e, v, then); }
  perform(e, verb, then) {
    if (e.cave) return this.caveDo(e, verb);
    const open = (panel, x = {}) => this.emit('open', { panel, id: e.id, ...x });
    switch (verb) {
      case 'talk': return this.talkTo(e.id);
      case 'outfits': return open('outfits', { shop: e.shop || (e.kind === 'ride_post' ? 'caravan' : 'tailor') }); case 'wardrobe': return open('wardrobe');
      case 'dress': return open('look', { where: e.dresses || 'home' });
      case 'pet': return this.banner(this.D.petLines[Math.floor(this.wander() * this.D.petLines.length)]);
      case 'gather': return this.startGather(e);
      case 'farm': return this.farm(e.id); case 'perch': return this.perchFalcon(); case 'feedfalcon': return this.feedFalcon(true);
      case 'cook': return this.startCook(e);
      case 'station': { if (e.kind === 'home_kitchen' && !this.s.kitchen) return open('kitchen'); const why = this.stationShut(e.kind); return why ? this.banner(why) : open('station', { kind: e.kind }); }
      case 'knock': return this.knock(e, then); case 'enter': return this.goIn(e);
      case 'trade': if (this.stallsShut()) return this.banner(this.D.days.texts.closed); return open('shop', { shop: e.shop || 'omar' });
      case 'bank': case 'deposit': return open(verb);
      case 'sit': this.p.sit = [e.x, e.z]; return this.emit('change');
      case 'rest': { const at = { bed: 'bed', mat: 'mat', rest_house: 'inn', inn_bed: 'inn' }[e.kind] || 'camp', home = at === 'bed' || at === 'mat'; return home && this.evening(() => this.rest(at)) || this.rest(at); }
      case 'friend': return open('friend', { npc: e.id }); case 'alloc': return open('alloc');
      case 'board': return this.s.quests.beams_nails.state === 'not_started' ? this.banner("The town's notice board. Bilal's quest, Beams and Nails, opens its work.") : open('board');
      case 'stage_board': return open('stages');
      case 'upgrade': return open('upgrade', { upgrade: e.upgrade });
      case 'cart': return this.useCart(e);
      case 'post': return this.usePost();
      case 'survey': return this.survey(e);
      case 'mark': return this.readMark(e);
      case 'annex': return open('annex', { annex: e.id.slice(6) }); case 'ride': this.seePosts(); return open('ride'); case 'show': return open('show', { kind: e.kind }); case 'guests': return open('guests');
      case 'stairs': return this.stairs(); case 'recover': return this.recover(e); case 'clear': return this.clearPalm(e); case 'pilgrim': return this.findPilgrim(e); case 'repair': return this.doRepair();
      case 'orders': return open('orders'); case 'ladder': return open('ladder', { hall: e.room.slice(5) }); case 'letters': return open('letters'); case 'souq': return open('souq'); case 'commission': return open('commission', { i: this.commissionOf(e.id) });
      case 'study': this.act = { kind: 'study', id: e.id, verb, t: 0, every: this.D.web.study.interval }; return this.emit('change');
      case 'animal': return this.animal(e);
      case 'steward': { const why = this.stewardShut(); if (why) { this.emit('examine', this.examineText(e)); return this.banner(why); } return open('work', { work: e.id.slice(4) }); }
      case 'salvage': return open('salvage');
      case 'gate': return this.tryGate(e.gate);
      case 'work': return this.doWork(e);
      case 'pickup': return this.pickUp(e.id);
    }
  }

  // ---------------------------------------------------------------- time
  /** Seconds really spent in the valley. The page counts them itself (`timed`), with played.js; anything else that runs the game has them counted by its ticks. */
  spent(dt) { this.s.played += dt; }
  /** Is part of the story being told in pages: the opening, an evening call, the feast? The clock waits for those, and for no other talk. */
  told() { return !!(this.talk && (this.talk.still || this.eve || this.feast)); }
  tick(dt) {
    const s = this.s; if (!this.timed) this.spent(dt); if (!this.told()) this.advance(dt * 60 / this.D.world.real_seconds_per_game_hour);
    if (s.tea > 0) { s.tea = Math.max(0, s.tea - this.beatTime(dt)); if (!s.tea) { s.resolve = Math.min(s.resolve, this.cap); this.note('The tea has worn off.'); } }
    for (const k in this.nodes) { const n = this.nodes[k]; if (!n.clock && n.left > 0 && (n.left -= dt) <= 0) delete this.nodes[k]; }
    for (const k in s.plots) if (s.plots[k].state === 1 && (s.plots[k].left -= dt) <= 0) { s.plots[k] = { state: 2, left: 0 }; }
    for (const k in this.waits) if ((this.waits[k] -= dt) <= 0) delete this.waits[k];
    this.tickWalk(dt); this.tickRun(dt); this.tickHunt(dt); this.tickPeople(dt); this.tickAct(dt); this.tickRoad(dt); this.tickFight(dt); this.tickOut(dt); this.tickRecord(dt); this.tickPal(dt); this.tickCave(dt);
    if (s.resolve <= 0 && !this.fight && !this.talk && !this.feast) this.collapse();
    if ((this.autoT += dt) > 30) { this.autoT = 0; this.autosave(); }
  }
  get speed() { return this.D.tuning.WALK_SPEED * (this.surveyed().all ? 1.12 : 1) * (this.power(this.regionHere(), 1) ? 1.04 : 1) * (this.perk('Cartography') ? 1.03 : 1) * this.roadPace() * this.setPace() * this.runPace(); }
  /** Idris counts six posts, and the walking speed comes from those. The far posts in the Oasis and Forest are counted apart. */
  surveyed() { const six = Object.keys(this.D.surveys), has = l => l.filter(id => this.s.surveys.includes(id)).length, n = has(six); return { n, of: six.length, all: n >= six.length, far: has(this.D.farSurveys), farOf: this.D.farSurveys.length }; }
  tickWalk(dt) {
    const p = this.p; let left = this.speed * dt; p.moving = false; if (this.fight || this.talk) { p.steer = null; return; } if (p.steer) this.tickSteer(left * p.steer[2]);
    while (left > 0 && p.path.length) {
      const [x, z] = p.path[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > 1e-4) p.dir = Math.atan2(dz, dx); p.moving = true;
      if (d <= left) { p.x = x; p.z = z; left -= d; p.path.shift(); } else { p.x += dx / d * left; p.z += dz / d * left; left = 0; }
      if (p.target && this.near(p.target)) { this.arrive(); break; }
    }
    if (p.moving) p.sit = null; if (p.moving && !this.cave) { this.seePosts(); const r = this.world.regionAt(p.x, p.z); if (r && !this.s.seen[r]) { this.s.seen[r] = true; this.emit('region', r); this.checkQuests(); } }
    if (p.target && !p.path.length) { if (this.near(p.target)) this.arrive(); else { const t = p.target, v = p.verb, n = p.then; p.target = null; if (!p.retry) { p.retry = 1; this.interact(t.id, v, n); p.retry = 0; } } }
  }
  tickPeople(dt) { // people keep their day (day.js); the animals drift about near home, and whichever is being visited waits
    this.tickDay(dt); this.movers ||= this.world.ents.filter(e => ['cat', 'sheep', 'goat'].includes(e.kind));
    for (const e of this.movers) {
      const r = e.kind === 'cat' ? 5 : 1.6; if (this.feast) continue;
      if (this.p.target === e || this.act?.id === e.id) { e.goal = null; e.wait = 2; continue; }
      if (e.goal) { const dx = e.goal[0] - e.x, dz = e.goal[1] - e.z, d = Math.hypot(dx, dz), st = (e.kind === 'cat' ? 1.1 : .7) * dt; if (d <= st) { e.goal = null; e.wait = 2 + this.wander() * 6; } else { const nx = e.x + dx / d * st, nz = e.z + dz / d * st; if (this.world.grid.blocked(nx, nz)) { e.goal = null; e.wait = 1; } else { e.x = nx; e.z = nz; e.yaw = Math.atan2(dz, dx); } } }
      else if ((e.wait -= dt) <= 0) { const a = this.wander() * 6.283, q = Math.sqrt(this.wander()) * r; e.goal = [e.home[0] + Math.cos(a) * q, e.home[1] + Math.sin(a) * q]; if (this.world.grid.blocked(...e.goal) || !this.world.grid.clear(e.x, e.z, ...e.goal)) { e.goal = null; e.wait = 1; } }
    }
  }
}
for (const m of [questRules, makeRules, tradeRules, fightRules, homeRules, lookRules, kitRules, recordRules, letterRules, masteryRules, lifeRules, delveRules, peopleRules, stewardRules, paceRules, dayRules, huntRules, falconRules, roadRules, clothesRules, unlockRules, pinRules, arrivalRules, runRules, markerRules]) for (const k of Object.getOwnPropertyNames(m)) Object.defineProperty(Game.prototype, k, Object.getOwnPropertyDescriptor(m, k));
