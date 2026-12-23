// E10: Stewardship. It opens late, climbs on its own steeper curve, and pays in works that stand for the whole valley.
// Every number is fixed: which day a work asks for care, how many parts a thing gives, and what each job is worth.
import { atLeast, pathDist } from './world.js';
/** The ordinary total for a level, times (1 + (level - 1) / 98): the same at the start, exactly double at 99. */
export const steeper = T => T.map((v, l) => l > 1 ? Math.round(v * (1 + (l - 1) / 98)) : v);
export const stewardRules = {
  stewardMissing() { const O = this.D.steward.opens; return O.skills.filter(k => this.level(k) < O.level).map(k => `${k} ${O.level} (you are ${this.level(k)})`); },
  stewardOpen() { return !this.stewardMissing().length; },
  stewardShut() { const m = this.stewardMissing(); return m.length ? `Stewardship opens at ${m.join(', ')}.` : ''; },
  stewardLevel() { return this.stewardOpen() ? this.level(this.D.steward.skill) : 0; },
  stewardWork(id) { return this.D.steward.works.find(w => w.id === id); },
  /** What a new level brings. */
  stewardGains(from, to) { return this.D.steward.unlocks.filter(u => u[0] > from && u[0] <= to); },

  // ---------------------------------------------------------------- the week's round
  careWeeks() { const S = this.D.steward; return this.stewardLevel() >= S.long ? 2 : 1; },
  /** The last day this work asked for a visit, and the next one. */
  careDays(w) { const p = this.D.steward.week * this.careWeeks(), d = this.s.day, last = d - ((d - w.day) % p + p) % p; return { last, next: last + p, period: p }; },
  careDue(w) { const c = this.careDays(w); return c.last > 0 && (this.s.steward.care[w.id] || 0) < c.last; },
  built(id) { return !!this.s.steward.built[id]; },
  /** A built work does its good while it is looked after. One missed visit is forgiven; after a second it waits until somebody comes. */
  kept(id) { const w = this.stewardWork(id), c = this.careDays(w); return this.built(id) && (this.s.steward.care[id] || 0) >= c.last - c.period; },
  /** Upkeep cycles: a built work is finished once it has been looked after this many times. It still asks for care, and still pays for it. */
  cycles(id) { return this.s.steward.rounds?.[id] || 0; },
  finished(id) { return this.built(id) && this.cycles(id) >= this.D.steward.cycles; },
  careXp(w) { return this.built(w.id) ? w.care[1] * this.careWeeks() : this.D.steward.inspect; },
  buildNeeds(w) { const l = this.stewardLevel(); return [...(l < w.level ? [`Stewardship ${w.level} (you are ${l})`] : []), ...this.partsMissing(w.parts), ...this.missing(w.needs, 0, true)]; },
  partsMissing(n) { const h = this.s.steward.parts; return h < n ? [`${n - h} more parts`] : []; },
  careBlock(w) { return this.stewardShut() || (!this.careDue(w) ? `Nothing to do here until Day ${this.careDays(w).next}.` : this.built(w.id) ? (m => m.length ? `Still needed: ${m.join(', ')}.` : '')([...this.partsMissing(w.care[0]), ...this.missing(w.upkeep, 0, true)]) : ''); },
  buildBlock(w) { if (this.stewardShut()) return this.stewardShut(); if (this.built(w.id)) return 'It is done.'; const m = this.buildNeeds(w); return m.length ? `Still needed: ${m.join(', ')}.` : ''; },
  stewardDo(id, what) {
    const w = this.stewardWork(id), why = what === 'build' ? this.buildBlock(w) : this.careBlock(w); if (why) { this.banner(why); return false; } if (this.worn_out()) return false;
    const n = this.D.steward.ticks; this.act = { kind: 'steward', id: 'stw_' + id, verb: 'steward', what, t: 0, every: .8, left: n, total: n }; this.emit('change'); return true;
  },
  stewardTick(a) {
    this.spend(2); if (--a.left > 0) return this.s.resolve > 0 || (this.banner('You are worn out. Eat something or rest.'), false);
    const id = a.id.slice(4), w = this.stewardWork(id), s = this.s.steward, k = this.D.steward.skill; if (a.what === 'build' ? this.buildBlock(w) : this.careBlock(w)) return false;
    if (a.what === 'build') { this.take(w.needs); s.parts -= w.parts; s.built[id] = s.care[id] = this.s.day; this.banner(`${w.name}: done.${w.effect ? ' ' + w.effect : ''}`); this.gain(k, w.xp); this.emit('built', a.id); this.after(); return false; }
    const xp = this.careXp(w); if (this.built(id)) { this.take(w.upkeep); s.parts -= w.care[0]; } s.care[id] = this.s.day; const last = this.cycles(id) === this.D.steward.cycles - 1; if (this.built(id)) (s.rounds ||= {})[id] = this.cycles(id) + 1; this.banner(this.built(id) ? `${w.name}: looked after until Day ${this.careDays(w).next}.${last ? ' Its upkeep cycles are complete.' : ''}` : `${w.name}: you walk round it, and write down what it needs.`); this.gain(k, xp); this.after(); return false;
  },

  // ---------------------------------------------------------------- salvage
  /** The recipe a finished thing came from, if it can be taken apart: worn things, tools, furniture and joinery. Never what a shop sells. */
  salvageRecipe(id) {
    if (!this.salvageMap) { const D = this.D, S = D.steward.salvage, sold = new Set(Object.values(D.shops).flatMap(s => Object.keys(s.buy))), M = this.salvageMap = {}; for (const r of Object.values(D.recipes)) { const i = D.items[r.out]; if (!M[r.out] && !i.kept && !sold.has(r.out) && (i.slot || D.tools[r.out] || D.home.furniture[r.out] || S.more.includes(r.out))) M[r.out] = r; } }
    return this.salvageMap[id];
  },
  salvageGives(id) { const r = this.salvageRecipe(id); return r && { parts: r.in.reduce((a, [, n]) => a + n, 0) + (this.s.worn.cape === this.D.steward.cloak ? 1 : 0), xp: r.xp }; },
  /** How many can go: never what a quest is waiting for, and never the best tool of its kind. */
  salvageCount(id) { const t = this.D.tools[id]; return Math.max(0, this.count(id) - this.neededCount(id) - (t && this.bestTool(t.kind) === id ? 1 : 0)); },
  salvageList() { return [...new Set([...this.s.inv.filter(Boolean).map(x => x[0]), ...Object.keys(this.s.roll)])].filter(i => this.salvageRecipe(i) && this.salvageCount(i) > 0); },
  salvage(id, n, ent) { const why = this.stewardShut() || (!this.salvageRecipe(id) || !this.salvageCount(id) ? 'There is nothing there to take apart.' : ''); if (why) { this.banner(why); return false; } if (this.worn_out()) return false; n = Math.min(n, this.salvageCount(id)); this.act = { kind: 'salvage', id: ent, verb: 'station', item: id, t: 0, every: this.D.steward.salvage.every, left: n, total: n }; this.emit('change'); return true; },
  salvageTick(a) { if (!this.salvageCount(a.item)) return false; const g = this.salvageGives(a.item); this.remove(a.item); this.s.steward.parts += g.parts; this.spend(1); this.gain(this.D.steward.skill, g.xp); return --a.left > 0 && this.s.resolve > 0; },

  // ---------------------------------------------------------------- better tool heads
  toolStep() { return this.D.steward.tools[this.s.steward.tools.length]; },
  toolBlock(kind) { const s = this.s.steward, t = this.toolStep(), l = this.stewardLevel(); if (this.stewardShut()) return this.stewardShut(); if (s.tools.includes(kind) || !t) return 'It is done.'; const m = [...(l < t.level ? [`Stewardship ${t.level} (you are ${l})`] : []), ...this.partsMissing(t.parts), ...this.missing(t.needs, 0, true)]; return m.length ? `Still needed: ${m.join(', ')}.` : ''; },
  improveTool(kind) { const why = this.toolBlock(kind); if (why) { this.banner(why); return false; } const t = this.toolStep(), s = this.s.steward; this.take(t.needs); s.parts -= t.parts; s.tools.push(kind); this.banner(`Every ${this.D.toolKinds[kind].name} you use works 3% faster from now on.`); this.gain(this.D.steward.skill, t.xp); this.after(); return true; },

  // ---------------------------------------------------------------- what the works do
  onRoad(id) { const r = this.world.roads[this.D.steward.roads[id]], p = this.p, w = r.w / 2 + .3; return atLeast(p.x, p.z, r.p) <= w && pathDist(p.x, p.z, r.p) <= w; },
  roadPace() { const S = this.D.steward, b = this.s.steward.built; return !this.cave && ((b.road && this.onRoad('road') && this.kept('road')) || (b.shade && this.onRoad('shade') && this.kept('shade'))) ? S.road_speed : 1; },
  hallPace() { return this.built('benches') && (this.room() || '').startsWith('hall_') && this.kept('benches') ? this.D.steward.halls : 1; },
  /** Told once, on the day the skill opens. */
  checkSteward(quiet) { const s = this.s.steward; if (!s.open && this.stewardOpen()) { s.open = this.s.day; if (!quiet) this.emit('steward'); } if (s.open && this.level(this.D.steward.skill) >= 99) return this.D.steward.cloak; return ''; },
};
