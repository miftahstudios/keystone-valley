// E11: the old cistern. A place of its own under the valley, with its own floor and its own hazards: water, darkness and
// falling stone. Nobody fights here. What is mended stays mended; the drains silt up again every week.
import { Grid } from './path.js';
export const PLACE = { x: -14, z: 16 };
const inside = (x, z, r) => x > r[0] && z > r[1] && x < r[2] && z < r[3];
/** The floor plan, answering the same questions the valley answers: what stands where, and what blocks a walker. */
export class Cave {
  constructor(D) {
    const C = this.C = D.cistern; this.R = { rooms: {}, regions: {}, bounds: C.bounds }; this.grid = new Grid(C.bounds); this.byId = {};
    this.ents = C.ents.map(e => ({ ...e, cave: true, solid: !e.flat, x: e.at[0], z: e.at[1], hx: e.foot[0], hz: e.foot[1], zone: 'cistern' })); for (const e of this.ents) this.byId[e.id] = e;
  }
  roomAt() { return null; } regionAt() { return null; }
  /** Which chamber or passage this is, or ''. */
  chamber(x, z) { for (const [k, r] of Object.entries(this.C.chambers)) if (inside(x, z, r.rect)) return k; return ''; }
  rebuild(done) {
    const C = this.C, g = this.grid; g.solid.fill(1); for (const r of Object.values(C.chambers)) g.fillRect(r.rect[0] + .3, r.rect[1] + .3, r.rect[2] - .3, r.rect[3] - .3, 0);
    for (const [a, b, c, d] of Object.values(C.ways)) { const wide = c - a > d - b ? [a - .6, b + .3, c + .6, d - .3] : [a + .3, b - .6, c - .3, d + .6]; g.fillRect(...wide, 0); }
    for (const [x, z] of C.pillars) g.fillCircle(x, z, .75); for (const p of C.pools) g.fillRect(p[0] - .1, p[1] - .1, p[2] + .1, p[3] + .1);
    for (const e of this.ents) if (e.solid && !e.block) g.fillRect(e.x - e.hx - .2, e.z - e.hz - .2, e.x + e.hx + .2, e.z + e.hz + .2); for (const [k, r] of Object.entries(C.blocks)) if (!done.has(k)) g.fillRect(...r);
  }
}
export const delveRules = {
  /** The ground underfoot: the valley, or the cistern below it. */
  get here() { return this.cave || this.world; },
  caveWork(id) { return this.D.cistern.works[id]; },
  caveOpened() { const s = this.s.delve, out = new Set(); for (const [k, w] of Object.entries(this.D.cistern.works)) if (s.works[k]) for (const o of w.opens || []) out.add(o); return out; },
  props() { return this.count('pit_prop'); },
  /** At the stair head. The slab over it is lifted once. */
  stairs() {
    const C = this.D.cistern, s = this.s.delve; if (this.s.caravan) return this.banner('Your caravan is loaded and waiting. Deliver it, or unload it, before you go below.');
    if (!s.open) { const l = this.level('Construction'), m = [...(l < C.level ? [`Construction ${C.level} (you are ${l})`] : []), ...this.missing(C.lift)]; if (m.length) return this.banner(`A stone slab covers the stair. To lift it and prop it you need ${m.join(' and ')}.`); this.take(C.lift); s.open = this.s.day; this.gain('Construction', C.lift_xp); this.banner('The slab comes up, and cold air with it. The stair is open.'); this.emit('built'); this.emit('change'); return this.autosave(); }
    const oil = this.count(C.lamp.item), left = Math.ceil(s.oil); this.talkNpc = null;
    this.askChoice(`The stair goes down into the dark. ${oil || left ? `You have ${oil} flask${oil === 1 ? '' : 's'} of lamp oil${left ? `, and ${left} seconds in the lamp` : ''}.` : 'You have no lamp oil. Without light the dark wears on your Resolve, and you cannot work.'} Pit props hold up a bad roof, and iron fittings mend a sluice.`, [{ value: 'go', label: 'Go down' }, { value: '', label: 'Not now' }], v => { if (v) this.goDown(); });
  },
  goDown() {
    const C = this.D.cistern; this.stop(); this.cave = this.caveMade ||= new Cave(this.D); this.cave.rebuild(this.caveOpened()); [this.p.x, this.p.z] = C.start; this.p.dir = -Math.PI / 2; this.cv = { t: 0, hit: -1, said: '' }; this.pal = null; this.trail = []; this.event('descend'); this.emit('cave', true); this.emit('change'); this.autosave();
  },
  goUp(quiet) { if (!this.cave) return; this.stop(); this.cave = null; this.cv = null; const g = this.world.grid, c = g.nearestOpen(PLACE.x, PLACE.z); this.p.x = g.px(c); this.p.z = g.pz(c); this.emit('cave', false); if (!quiet) { this.emit('change'); this.autosave(); } },

  // ---------------------------------------------------------------- the hazards, all on a fixed beat
  caveLit(id = this.cave?.chamber(this.p.x, this.p.z)) { return id === 'stair' || !!this.s.delve.lit[id]; },
  lampOn() { return this.s.delve.oil > 0; },
  /** The stretch of a bad passage the next stone falls on, and how soon: { k: third, rect, t: seconds left }. */
  nextFall(id) { const r = this.D.cistern.falls[id], b = this.D.cistern.fall.beat, n = Math.floor(this.cv.t / b), k = [0, 2, 1][n % 3], wide = r[2] - r[0] > r[3] - r[1], a = wide ? 0 : 1, w = (r[a + 2] - r[a]) / 3, q = r.slice(); q[a] = r[a] + k * w; q[a + 2] = q[a] + w; return { n, k, rect: q, t: b - this.cv.t % b }; },
  tickCave(dt) {
    if (!this.cave || this.talk) return; const C = this.D.cistern, s = this.s.delve, v = this.cv, p = this.p, was = Math.floor(v.t / C.fall.beat), falls = Object.keys(C.falls).filter(k => !s.works[k]).map(k => this.nextFall(k)), H = this.hazard; v.t += dt;
    if (Math.floor(v.t / C.fall.beat) > was) for (const f of falls) { this.emit('stonefall', f.rect); if (inside(p.x, p.z, f.rect)) { this.spend(C.fall.cost, 1); this.emit('pressed', C.fall.cost * H); this.banner('Stone comes down on you. Wait for the dust, then cross behind it, or shore the roof with pit props.'); } }
    if (!this.caveLit()) {
      if (s.oil > 0 && (s.oil -= dt) <= 0) { s.oil = 0; this.note('The lamp gutters.'); }
      if (s.oil <= 0) { if (this.count(C.lamp.item)) { this.remove(C.lamp.item); s.oil = C.lamp.seconds; this.note(`You fill the lamp. ${this.count(C.lamp.item)} flasks left.`); this.emit('change'); } else { this.spend(C.dark * dt, 1); if (!v.dark) { v.dark = true; this.banner('Your lamp is out. The dark wears on your Resolve. The way back is open: go up, or light a wall lamp.'); } } }
      if (s.oil > 0) v.dark = false;
    }
    for (const [k, r] of Object.entries(C.wades)) if (!this.caveOpened().has(k) && inside(p.x, p.z, r)) { this.spend(C.wade * dt, 1); if (v.said !== k) { v.said = k; this.banner('The water here is cold, and to the knee. Do not stand in it long.'); } }
  },

  // ---------------------------------------------------------------- what is down there
  /** The marks in the deepest chamber are a steward's to read. The chamber itself is open to everyone. */
  deepShut() { const l = this.D.steward.marks_level; return this.stewardLevel() >= l ? '' : `It takes Stewardship ${l} to read it.`; },
  markRead(e) { return !!(this.D.cistern.deep.marks[e.id] ? this.s.steward.marks : this.s.delve.marks)[e.id]; },
  silted(id) { const S = this.s.delve.silt; return S.week !== this.week() || !S.done.includes(id); },
  caveHere(e) { const s = this.s.delve; if (e.kind === 'cave_rubble') return !s.works[e.id]; if (e.kind === 'cave_find') return !s.finds[e.item]; return true; },
  caveState(e) { const s = this.s.delve; if (this.caveWork(e.id)) return s.works[e.id] ? 'done' : ''; if (e.kind === 'cave_lamp') return s.lit[e.lights] ? 'lit' : ''; if (e.kind === 'cave_mark') return this.markRead(e) ? 'done' : ''; if (e.kind === 'cave_drain') return this.silted(e.id) ? '' : 'done'; return ''; },
  caveVerbs(e) {
    const s = this.s.delve, out = []; if (e.kind === 'cave_stair') out.push({ verb: 'up', label: 'Go up' }); else if (this.caveWork(e.id)) out.push(s.works[e.id] ? { verb: 'examine', label: 'Look at' } : { verb: 'cavework', label: this.caveWork(e.id).verb }); else if (e.kind === 'cave_mark') out.push({ verb: 'cavemark', label: 'Read' });
    else if (e.kind === 'cave_find') out.push({ verb: 'cavefind', label: 'Search' }); else if (e.kind === 'cave_lamp') out.push(s.lit[e.lights] ? { verb: 'examine', label: 'Look at' } : { verb: 'light', label: 'Light' }); else if (e.kind === 'cave_drain') out.push(this.silted(e.id) ? { verb: 'drain', label: 'Clear' } : { verb: 'examine', label: 'Look at' }); else out.push({ verb: 'examine', label: 'Read' }); if (out[0].verb !== 'examine') out.push({ verb: 'examine', label: 'Examine' }); return out;
  },
  caveText(e) {
    const w = this.caveWork(e.id), s = this.s.delve, C1 = this.D.cistern.deep; if (w) return s.works[e.id] ? w.done : this.caveNeeds(e.id); if (C1.marks[e.id]) return this.markRead(e) ? this.caveSays(C1.marks[e.id].text) : this.deepShut() || 'A small mark, cut deeper than the others. A steward can read it.'; if (e.kind === 'cave_mark') return s.marks[e.id] ? this.caveSays(this.D.cistern.marks[e.id].text) : "A mark cut by the people who built this. It wants reading slowly."; if (e.kind === 'cave_slab') { const why = this.deepShut(); return why ? `${this.D.cistern.slabLook} ${why}` : this.D.cistern.slab; }
    return { cave_stair: 'Daylight, a long way up.', cave_find: 'Somebody put this here on purpose.', cave_lamp: s.lit[e.lights] ? 'It burns steadily. This chamber stays lit from now on.' : 'An iron bracket and a dry bowl. One flask of oil would light this chamber for good.', cave_drain: this.silted(e.id) ? 'Silt has settled over the grating again.' : "It runs clear. It will want doing again after Jumu'ah." }[e.kind];
  },
  /** A text written here, or the owner's line it stands for. */
  caveSays(t) { return this.D.lines[t] ? this.linesOf(t).map(l => l[1]).join(' ') : t; },
  /** Which of the three depth bands a spot is in, and how much of a band is done. */
  band(id = this.cave?.chamber(this.p.x, this.p.z)) { return Object.keys(this.D.cistern.bands).find(b => this.D.cistern.bands[b].chambers.includes(id)) || ''; },
  bandCount(b) { const C = this.D.cistern, s = this.s.delve, E = (this.bandEnts ||= Object.fromEntries(Object.entries(C.bands).map(([k, q]) => [k, new Cave(this.D).ents.filter(e => q.chambers.includes(this.bandRoom(e)))])))[b], n = (l, ok) => [l.filter(ok).length, l.length]; return { works: n(E.filter(e => C.works[e.id]), e => s.works[e.id]), marks: n(E.filter(e => e.kind === 'cave_mark'), e => this.markRead(e)), finds: n(E.filter(e => e.kind === 'cave_find'), e => s.finds[e.item]) }; },
  /** The chamber a thing belongs to; what stands in a passage belongs to the chamber it leads to. */
  bandRoom(e) { const C = this.D.cistern, D = Object.entries(C.chambers); return D.find(([, r]) => inside(e.x, e.z, r.rect))?.[0] || D.map(([k, r]) => [k, Math.max(r.rect[0] - e.x, e.x - r.rect[2], r.rect[1] - e.z, e.z - r.rect[3])]).sort((a, b) => a[1] - b[1])[0][0]; },
  caveNeeds(id) { const w = this.caveWork(id), L = [`${w.skill} ${w.level}`, ...Object.entries(w.items).map(([k, n]) => `${n} ${this.lower(k)}`), ...(w.tool ? ['a pickaxe'] : []), ...(w.marks ? [`${w.marks} builders' marks read`] : [])]; return `It takes ${L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L.at(-1) : L[0]}.`; },
  caveBlock(id) { const w = this.caveWork(id), l = this.level(w.skill), n = Object.keys(this.s.delve.marks).length, m = [...(l < w.level ? [`${w.skill} ${w.level} (you are ${l})`] : []), ...(w.tool && !this.bestTool(w.tool) ? ['a pickaxe'] : []), ...(w.marks && n < w.marks ? [`the builders' marks: ${n} of ${w.marks} read`] : []), ...this.missing(w.items)]; return m.length ? `Still needed: ${m.join(', ')}.` : ''; },
  caveDark() { if (this.caveLit() || this.lampOn()) return false; this.banner('It is too dark to work. You need lamp oil.'); return true; },
  caveDo(e, verb) {
    const s = this.s.delve, C = this.D.cistern; if (verb === 'up') return this.goUp(); if (verb === 'examine') return this.emit('examine', this.caveText(e));
    if (verb === 'light') { if (!this.count(C.lamp.item)) return this.banner('That takes a flask of lamp oil.'); this.remove(C.lamp.item); s.lit[e.lights] = this.s.day; this.event('cavelamp'); this.banner(`${C.chambers[e.lights].name} is lit, and will stay lit.`); this.emit('built'); return this.after(); }
    if (this.caveDark()) return;
    if (verb === 'cavemark' && C.deep.marks[e.id]) { const why = this.deepShut(), m = this.s.steward.marks; if (why) return this.banner(why); if (!m[e.id]) { m[e.id] = this.s.day; this.gain(this.D.steward.skill, C.deep.marks[e.id].xp); this.after(); } this.talkNpc = null; return this.say([['Keystone Valley', this.caveSays(C.deep.marks[e.id].text)]]); }
    if (verb === 'cavemark') { if (!s.marks[e.id]) { s.marks[e.id] = this.s.day; this.gain('Cartography', C.marks[e.id].xp); this.event('cavemark'); this.after(); } this.talkNpc = null; return this.say([['Keystone Valley', this.caveSays(C.marks[e.id].text)]]); }
    if (verb === 'cavefind') { const f = C.finds[e.item]; if (f.after && !s.marks[f.after]) return this.banner("You search, and find only stone. The builders' mark in this chamber might say where to look."); if (!this.add(e.item)) return this.banner('Your pack is full.'); s.finds[e.item] = this.s.day; this.emit('got', { item: e.item, n: 1, at: e }); this.event('recover'); this.banner(`You recover the ${this.lower(e.item)}. ${this.npcName(f.owner)} should see it: the reward is ${f.coins} coins.`); return this.after(); }
    const why = verb === 'cavework' ? this.caveBlock(e.id) : ''; if (why) return this.banner(why); if (this.worn_out()) return; const n = verb === 'drain' ? C.silt.ticks : this.caveWork(e.id).ticks; this.act = { kind: 'cave', id: e.id, verb, t: 0, every: .8, left: n, total: n }; this.emit('change');
  },
  caveTick(a) {
    this.spend(2); if (--a.left > 0) return this.s.resolve > 0; const s = this.s.delve, C = this.D.cistern;
    if (a.verb === 'drain') { if (s.silt.week !== this.week()) s.silt = { week: this.week(), done: [] }; s.silt.done.push(a.id); this.s.coins += C.silt.coins; for (const [k, v] of Object.entries(C.silt.xp)) this.gain(k, v); this.event('silt'); this.emit('coins', C.silt.coins); this.banner(`The drain runs clear. ${C.silt.coins} coins from the valley's upkeep box.`); }
    else { const w = this.caveWork(a.id); if (this.caveBlock(a.id)) return false; this.take(w.items); s.works[a.id] = this.s.day; for (const [k, v] of Object.entries(w.xp)) this.gain(k, v); this.cave.rebuild(this.caveOpened()); this.event('cavework'); this.banner(w.done); }
    this.emit('built'); this.after(); return false;
  },
  /** A find goes back to whoever has the best claim to it, for the reward that was named. It is then lent to the Store Room. */
  bringBack(npc) {
    const F = this.D.cistern.finds, id = Object.keys(F).find(k => F[k].owner === npc && this.count(k)); if (!id) return false; const f = F[id]; this.remove(id); this.s.delve.back[id] = this.s.day; this.s.coins += f.coins; for (const [k, v] of Object.entries(f.xp)) this.gain(k, v); this.event('returned'); this.emit('coins', f.coins);
    this.say([...(this.D.lines[f.back] ? this.linesOf(f.back) : [['Keystone Valley', f.back]]), ['Keystone Valley', `${f.coins} coins, as agreed. The ${this.lower(id)} is recorded in the Ledger, and stands in your Store Room once you have one.`]]); this.emit('change'); this.autosave(); return true;
  },
  caveCount() { const s = this.s.delve, C = this.D.cistern; return { works: [Object.keys(s.works).length, Object.keys(C.works).length], marks: [Object.keys(s.marks).length, Object.keys(C.marks).length], finds: [Object.keys(s.finds).length, Object.keys(C.finds).length], back: [Object.keys(s.back).length, Object.keys(C.finds).length] }; },
  caveTracker() { const n = this.caveCount(), can = this.cave.ents.filter(e => this.caveWork(e.id) && !this.s.delve.works[e.id]).sort((a, b) => this.caveWork(a.id).level - this.caveWork(b.id).level)[0]; const b = this.band() || this.lastBand || 'upper'; this.lastBand = b; return { title: `The Old Cistern: ${this.D.cistern.bands[b].name}`, text: `${n.works[0]} of ${n.works[1]} works mended, ${n.finds[0]} of ${n.finds[1]} things recovered, ${n.marks[0]} of ${n.marks[1]} marks read.`, then: can ? `Next: ${this.caveWork(can.id).verb.toLowerCase()} the ${can.name.toLowerCase().replace(/^the /, '')}. ${this.caveNeeds(can.id)}` : 'Everything here is mended. The drains still silt up week by week.', count: '', ent: can || this.cave.byId.way_up }; },
};
