// The Valley Record, the Collector's Ledger and the region task sets: they read the saved state and count what happens.
// A goal is [kind, ...args]; GOALS turns one into [how far, how much is wanted].
export const REGION = { masjid: 'valley', town: 'valley', fields: 'valley', port: 'port', pass: 'pass', oasis: 'oasis', forest: 'forest' };
const yes = v => [v ? 1 : 0, 1], all = (list, ok) => [list.filter(ok).length, list.length];
export const GOALS = {
  level: (g, k, n) => [g.level(k), n], total: (g, n) => [g.D.skills.reduce((a, k) => a + g.level(k), 0), n], skills: (g, l, n) => [g.D.skills.filter(k => g.level(k) >= l).length, n === 'all' ? g.D.skills.length : n],
  quest: (g, id) => yes(g.isDone(id)), quests: (g, n) => [g.D.questOrder.filter(q => g.isDone(q)).length, n === 'all' ? g.D.questOrder.length : n],
  seen: (g, r) => yes(g.s.seen[r]), flag: (g, f) => yes(g.s.flags[f]), posts: (g, n) => [g.surveyed().n, n], far: (g, n) => [g.surveyed().far, n], survey: (g, ...ids) => all(ids, i => g.s.surveys.includes(i)),
  marks: (g, n) => [g.s.marks.length, n], mark: (g, id) => yes(g.s.marks.includes(id)), stage: (g, n) => [g.s.stage, n], upgrades: (g, n) => [g.s.upgrades.length, n], kitchen: g => yes(g.s.kitchen), home: (g, n) => [g.s.home.length, n],
  projects: (g, n) => [g.D.board.projects.filter(p => g.s.board[p.id]).length, n], masters: (g, n) => [g.mastersDone(), n], master: (g, id) => yes(g.s.masters[id]), commissions: (g, n) => [g.D.board.commissions.filter(p => g.s.commissions[p.id]).length, n], commission: (g, id) => yes(g.s.commissions[id]), works: (g, ...ids) => all(ids, i => g.s.works[i]),
  items: (g, n) => [g.ledger().have, n === 'all' ? g.ledger().of : n], any: (g, ...ids) => yes(ids.some(i => g.s.found[i])), items_of: (g, ...ids) => all(ids, i => g.s.found[i]), coins: (g, n) => [g.s.coins, n], wave: (g, n) => [g.s.bestWave, n],
  band: (g, b, k) => g.bandCount(b)[k], lit: g => all(Object.keys(g.D.cistern.chambers).filter(c => c !== 'stair'), c => g.s.delve.lit[c]), deepmarks: (g, n) => { const L = Object.keys(g.D.cistern.deep.marks); return [L.filter(m => g.s.steward.marks[m]).length, n === 'all' ? L.length : n]; },
  fullregard: (g, n) => { const R = g.D.people.regard, L = Object.keys(R.people); return [L.filter(k => g.regard(k) >= R.max).length, n === 'all' ? L.length : n]; }, elites: (g, n) => { g.tasksDone(); const L = g.eliteIds ||= g.taskIds.filter(k => k.split(':')[1] === '3'); return [L.filter(k => g.s.tasks[k]).length, n === 'all' ? L.length : n]; }, alltasks: g => g.tasksDone(),
  steward: (g, n) => [g.stewardLevel(), n], publicworks: (g, k, n) => [k === 'tools' ? g.s.steward.tools.length : g.D.steward.works.filter(w => g[k](w.id)).length, n], ladders: (g, n) => [Object.keys(g.D.ladders).filter(k => g.s.tally['ladder:' + k]).length, n], bonds: (g, n) => { const L = Object.keys(g.D.life.pals.list); return [L.filter(k => g.bondStage(k) >= g.D.life.pals.bond.length).length, n === 'all' ? L.length : n]; },
  cloaks: (g, n) => [g.cloaksWon(), n === 'all' ? g.D.skills.length : n], twenty: g => g.twenty(), told: g => all([...g.D.questOrder, ...g.minis()], q => g.isDone(q)),
  tally: (g, k, n) => [g.s.tally[k] || 0, n], at: (g, r, k, n) => [g.s.tally[`${r}/${k}`] || 0, n], letters: (g, n) => [g.lettersDone(), n === 'all' ? g.D.letters.list.length : n], minis: (g, n) => [g.minis().filter(q => g.isDone(q)).length, n === 'all' ? g.minis().length : n], rideposts: (g, n) => [Object.keys(g.s.posts).length, n === 'all' ? Object.keys(g.D.life.posts.list).length : n], pals: (g, n) => [Object.keys(g.s.pals).length, n === 'all' ? Object.keys(g.D.life.pals.list).length : n], annex: (g, n) => [Object.keys(g.s.annex).length, n], guests: (g, n) => [Object.keys(g.s.guests).length, n], awards: (g, ...ids) => all(ids, i => g.s.awards[i]), tier: (g, r, n) => [g.tier(r), n], regard: (g, k, n) => [g.regard(k), n], known: (g, t, n) => [Object.keys(g.D.people.regard.people).filter(k => g.regardTier(k) >= t).length, n], scenes: (g, n) => [Object.keys(g.s.scenes).length, n], atstage: (g, q, st) => yes(g.atStage(q, st)), calling: (g, n) => [Object.keys(g.s.calling).length, n], own: (g, n) => [g.D.miniOrder.filter(q => g.D.quests[q].own && g.isDone(q)).length, n], scenedone: (g, id) => yes(g.s.scenes[id]), cave: (g, k, n) => [g.caveCount()[k][0], n === 'all' ? g.caveCount()[k][1] : n],
};
export const recordRules = {
  goal(t) { const [k, ...a] = t, [h, w] = GOALS[k](this, ...a); return [Math.min(h, w), w]; },
  met(t) { const [h, w] = this.goal(t); return h >= w; },
  regionHere() { return this.cave ? '' : REGION[this.world.regionAt(this.p.x, this.p.z)] || ''; },
  /** One line for everything that can be counted, kept whole and by region. */
  count1(on, n = 1) { if (on.startsWith('deliver')) n = 1; const T = this.s.tally, r = this.regionHere(); T[on] = (T[on] || 0) + n; if (r) T[`${r}/${on}`] = (T[`${r}/${on}`] || 0) + n; const k = on.indexOf(':'); if (k > 0 && ['deliver', 'cook', 'standing', 'node', 'hallorder', 'ladder'].includes(on.slice(0, k))) this.count1(on.slice(0, k), n); },
  /** What an older save has already held, worked out from what it still has and what it has finished. */
  deriveFound() {
    const s = this.s, D = this.D, put = o => { for (const k of Object.keys(o || {})) if (D.items[k]) s.found[k] ??= s.day; };
    for (const x of s.inv) if (x) put({ [x[0]]: 1 }); put(s.bank); put(s.roll); for (const id of Object.values(s.worn)) put({ [id]: 1 }); for (const f of s.home) put({ [f.item]: 1 });
    for (const q of D.questOrder) if (this.isDone(q)) { const d = D.quests[q]; for (const v of Object.values(d.given || {})) put(v); for (const st of d.stages) { put(st.needs); put(typeof st.gives === 'object' ? st.gives : null); } }
    for (let i = 0; i < s.stage; i++) put(D.stages[i].items); for (const u of s.upgrades) put(this.upg(u)?.items); for (const p of D.board.masters) if (s.masters[p.id]) put(p.items); for (const p of D.board.commissions) if (s.commissions[p.id]) put(p.items); if (s.flags.restorer) put({ restorer_cloak: 1 });
    if (s.bestWave && !s.tally.wave) s.tally.wave = s.bestWave;
  },
  ledger() { const ids = this.D.ledger; return { have: ids.filter(i => this.s.found[i]).length, of: ids.length }; },
  renown() { return this.D.record.reduce((a, r) => a + (this.s.record[r.id] ? r.renown : 0), 0) + this.callings().reduce((a, c) => a + (c.done ? c.renown : 0), 0); },

  // ---- region tasks
  tier(region) { let n = 0; while (this.s.tiers[`${region}:${n + 1}`]) n++; return n; },
  /** Does the player hold this region's nth power? The item has to be owned; it need not be carried. */
  power(region, n) { return this.tier(region) >= n; },
  tasksDone() { const L = this.taskIds ||= Object.entries(this.D.tasks.regions).flatMap(([r, R]) => R.tiers.flatMap((list, t) => list.map((q, i) => `${r}:${t}:${i}`))), T = this.s.tasks; return [L.reduce((n, k) => n + (T[k] ? 1 : 0), 0), L.length]; },
  taskDone(region, t, i) { return !!this.s.tasks[`${region}:${t}:${i}`]; },
  checkRecord(quiet, soon) {
    const s = this.s, D = this.D; let fresh = 0;
    for (const [r, R] of Object.entries(D.tasks.regions)) R.tiers.forEach((list, t) => {
      list.forEach((q, i) => { const k = `${r}:${t}:${i}`; if (!s.tasks[k] && (!soon || (i + t) % 5 === soon) && this.met(q.goal)) { s.tasks[k] = s.day; if (!quiet) { this.note(`${R.name} task done: ${q.text}`); this.emit('taskdone', { name: R.name, text: q.text }); } } });
      if (this.tier(r) === t && list.every((q, i) => this.taskDone(r, t, i))) {
        s.tiers[`${r}:${t + 1}`] = s.day; s.coins += D.tasks.coins[t]; if (!t) this.give({ [R.item]: 1 }); const item = this.name(R.item);
        this.emit('tier', { region: r, name: R.name, tier: D.tasks.tier_names[t], item, power: R.powers[t], coins: D.tasks.coins[t], first: !t });
      }
    });
    this.checkAwards(quiet); if (!soon) { this.checkCallings(); this.checkRegard(quiet); this.checkScenes(quiet); }
    for (let i = soon || 0; i < D.record.length; i += soon ? 5 : 1) { const a = D.record[i]; if (!s.record[a.id] && this.met(a.goal)) { s.record[a.id] = s.day; fresh++; if (!quiet) this.emit('record', a); } } // between full checks, a fifth of the list at a time
    if (fresh && !quiet) this.emit('change'); return fresh;
  },
  tickRecord(dt) { if ((this.recT = (this.recT || 0) + dt) > 1) { this.recT = 0; this.recN = (this.recN || 0) + 1; if (!this.fight) this.checkRecord(false, this.recN % 5); } }, // people are thought about every fifth time
  /** The two region items with something in them to use, once a day. */
  usePower(region) {
    const at = { valley: 4, oasis: 3 }[region], R = this.D.tasks.regions[region]; if (!at || !this.power(region, at)) return this.emit('examine', `${this.D.items[R.item].examine} ${R.powers.slice(0, this.tier(region)).join(' ')}`);
    if (this.today('power:' + region)) return this.banner(`The ${this.lower(R.item)} has done its work for today.`); if (this.s.resolve >= this.cap) return this.banner('Your Resolve is already full.');
    this.s.daily['power:' + region] = this.s.day; this.s.resolve = region === 'valley' ? this.cap : Math.min(this.cap, this.s.resolve + 40); this.banner(region === 'valley' ? 'You sit a moment in the lantern light. Your Resolve is whole again.' : 'The water is cold and clean. +40 Resolve.'); this.emit('change');
  },
};
