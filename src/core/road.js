// Combat in the world: highwaymen, the sparring ground, trouble jobs, beasts at the work, and escorts. Tables: web/roads.json.
// Nothing here rolls. A place, an hour or a promise decides whether somebody stands in the road, and they are always seen, or heard, before Resolve is at risk.
const far = (a, b, c, d) => Math.hypot(a - c, b - d);
export const roadRules = {
  // ---------------------------------------------------------------- the highwaymen
  manOf(id) { return this.D.roads.highwaymen.find(h => h.id === id); },
  /** 'cleared' until Jumu'ah, 'passed' until morning, or 'standing'. */
  pointState(id) { const r = this.s.road; return r.cleared[id] === this.week() ? 'cleared' : r.passed[id] > this.now() ? 'passed' : 'standing'; },
  /** A point is on the map once it has been met; a surveyor's eye finds the rest. */
  pointKnown(h) { return !!this.s.road.met[h.id] || this.level('Cartography') >= 10; },
  nextMorning() { const m = this.D.roads.morning, c = this.s.clock; return this.now() - c + (c < m ? m : m + 1440); },
  /** The two ambushes the main quests need, at the same points every time. */
  questAmbush(h) { const c = this.s.caravan; return !!c && this.amb.pending > 0 && h.quest === c.dest && !(c.hit || []).includes(h.id); },
  /** What the player was on the way to do, to go on with once the road is open. */
  keepWay() { const p = this.p, l = p.path.at(-1); this.onward = p.target ? { id: p.target.id, verb: p.verb, then: p.then } : l ? { x: l[0], z: l[1] } : null; this.stop(); },
  goOn() { const o = this.onward; this.onward = null; if (!o || this.busy() || this.s.resolve <= 0) return; if (o.id) this.interact(o.id, o.verb, o.then); else this.walkTo(o.x, o.z); },
  meet(h) {
    const s = this.s; this.keepWay(); this.talkNpc = null; this.p.dir = Math.atan2(h.at[1] - this.p.z, h.at[0] - this.p.x); const behind = this.walkLines('road');
    if (this.questAmbush(h)) { const k = this.amb.forced; return this.say([['', this.ambushText(k)]], {}, () => this.startFight([k, k], 'caravan', { at: h.at, who: h.id })); }
    s.road.met[h.id] ||= s.day; if (s.walk) s.walk.met = true; this.say([...behind, ...this.linesOf(`hw_${h.id}_demand`)], {}, () => this.demand(h)); this.autosave();
  },
  /** Two ways through: pay, or refuse and hold. */
  demand(h) {
    const c = this.s.coins, can = c >= h.toll, O = [can && { value: 'pay', label: `Pay the toll: ${h.toll} coins` }, { value: 'hold', label: 'Refuse, and hold your ground' }].filter(Boolean);
    this.askChoice(`${h.name} asks ${h.toll} coins to let you by. ${can ? `You have ${c}.` : `You have only ${c}, so you cannot pay.`}`, O, v => this.answer(h, v));
  },
  answer(h, v) {
    const s = this.s, on = () => this.goOn();
    if (v === 'pay') { s.coins -= h.toll; s.road.passed[h.id] = this.nextMorning(); this.event('road:pay'); this.say(this.linesOf(`hw_${h.id}_paid`), {}, on); return this.autosave(); }
    return this.startFight(['raider'], 'road', { nerve: h.nerve, guard: h.guard, name: h.name, look: h.look, at: h.at, who: h.id, quiet: true });
  },
  roadEnd(F, how) {
    const h = this.manOf(F.who), s = this.s;
    if (how === 'held') { s.road.cleared[h.id] = this.week(); if (s.caravan) this.event('held:caravan'); this.lastWords = [...this.linesOf(`hw_${h.id}_yield`), ...this.lastWords]; return; }
    s.road.passed[h.id] = this.nextMorning(); if (how === 'flee') return this.loseHalf();
    const n = Math.min(h.toll, s.coins); s.coins -= n; this.banner(n ? `You step back. ${h.name} takes ${n} coins and lets you by. You are unhurt.` : `You step back. You have no coins to take, and ${h.name} lets you by. You are unhurt.`);
  },

  // ---------------------------------------------------------------- the sparring ground
  sparUsed() { const S = this.s.spar, c = this.D.roads.spar.cap; return S.day === this.s.day ? Math.min(1, Math.max(S.nerve, S.guard) / c) : 0; },
  /** What a spar pays: half, and no more in a day than the cap, counted in nerve so that it is fair at every level. */
  sparPay(kind, n) { const S = this.s.spar, R = this.D.roads.spar; if (S.day !== this.s.day) Object.assign(S, { day: this.s.day, nerve: 0, guard: 0 }); const k = Math.max(0, Math.min(n * R.share, R.cap - S[kind])); S[kind] += k; return k; },
  sparTalk() {
    const S = this.s.spar, l = !S.met ? ['spar_hello', 'spar_offer'] : !S.taught ? ['spar_offer'] : this.sparUsed() >= 1 ? ['spar_again', 'spar_enough'] : ['spar_again']; S.met = true;
    this.say(this.linesOf(l), {}, () => { const at = this.world.byId.captain.at; if (!this.D.roads.spar.at.includes(at)) return this.note('The captain spars at the north gate of Town and in the yard beside it, when he is on duty there.'); const L = this.D.roads.spar.levels.filter((x, i) => S.taught || !i), DR = S.taught ? this.D.roads.spar.drills : [], u = Math.round(this.sparUsed() * 100); this.talkNpc = 'captain'; this.askChoice(`A spar pays half the XP of a real fight, up to a limit each day. Today you have used ${u}% of it. Your Resolve goes back to what it was when you stop.`, [...L.map(x => ({ value: x.id, label: `${x.name}: ${x.nerve} nerve${x.guard ? `, guard ${x.guard}` : ''}, for ${x.for}` })), ...DR.map(x => ({ value: x.id, label: `Drill: ${x.name.toLowerCase()}` })), { value: '', label: 'Not now' }], v => { if (v) this.spar([...L, ...DR].find(x => x.id === v)); }); });
  },
  spar(l) {
    if (l.staff && this.bow()) return this.note('Put the bow away first. This drill is for a staff, a cudgel or bare hands.');
    const e = this.world.byId.captain, go = () => { this.startFight(['raider'], 'spar', { nerve: l.nerve, guard: l.guard, every: l.every, name: e.name, look: e.look, at: [e.x, e.z], who: 'captain', quiet: true }); Object.assign(this.fight, { keep: this.s.resolve, lesson: l.id === 'first', drill: l.step ? { move: l.id, step: l.step, pattern: l.pattern } : null }); };
    this.talkNpc = 'captain'; if (l.id === 'first') this.say(this.linesOf(['spar_beat', 'spar_press']), {}, go); else if (l.step) this.say(this.linesOf(['spar_drill_' + l.id]), {}, go); else go();
  },
  sparEnd(F, how) {
    this.s.resolve = Math.min(this.cap, F.keep); this.foes = this.foes.filter(f => f.who !== 'captain'); if (F.lesson) this.s.spar.taught = true; this.talkNpc = 'captain';
    this.lastWords = this.linesOf([how === 'held' ? 'spar_won' : 'spar_stopped', ...(F.lesson ? ['spar_end'] : []), ...(this.sparUsed() >= 1 ? ['spar_enough'] : [])]);
  },

  // ---------------------------------------------------------------- trouble jobs
  jobOf(id) { return this.D.roads.jobs.find(j => j.id === id); },
  /** The week's jobs: three in a fixed order, passing over any whose road is shut. One in hand stays until it is paid. */
  jobsNow() {
    const w = this.week(), J = this.s.jobs; if (J.week === w) return J.up; const L = this.D.roads.jobs, n = this.D.roads.jobs_up, kept = J.up.filter(id => J.st[id] === 'taken' || J.st[id] === 'held'), up = [];
    for (let i = 0; i < L.length && up.length < n; i++) { const j = L[(w * n + i) % L.length]; if ((!j.gate || this.s.gates[j.gate]) && !kept.includes(j.id)) up.push(j.id); }
    this.s.jobs = { week: w, up: [...kept, ...up], st: Object.fromEntries(kept.map(id => [id, J.st[id]])) }; return this.s.jobs.up;
  },
  jobState(id) { return this.jobsNow().includes(id) ? this.s.jobs.st[id] || 'open' : ''; },
  jobsIn(st) { this.jobsNow(); return Object.keys(this.s.jobs.st).filter(id => this.s.jobs.st[id] === st).map(id => this.jobOf(id)); },
  takeJob(id) { if (this.jobState(id) !== 'open') return false; this.s.jobs.st[id] = 'taken'; this.s.track = 'job:' + id; this.outT = 0; this.note(`Job taken: ${this.jobOf(id).name}.`); this.emit('change'); this.autosave(); return true; },
  foeText(l) { const n = {}; for (const k of l) n[k] = (n[k] || 0) + 1; return Object.entries(n).map(([k, c]) => `${c} ${k === 'wolf' && c > 1 ? 'wolves' : k + (c > 1 ? 's' : '')}`).join(' and '); },
  jobAsk(j) { this.keepWay(); this.talkNpc = null; this.asked = j.id; this.askChoice(`${j.name}. Against you: ${this.foeText(j.foes)}.`, [{ value: 'hold', label: 'Hold your ground' }, { value: '', label: 'Step back' }], v => { if (v) this.startFight(j.foes, 'job', { at: j.at, who: j.id }); }); },
  jobEnd(F, how) { const j = this.jobOf(F.who); if (how !== 'held') return this.banner('You step back. The job is still yours, and you are unhurt.'); this.s.jobs.st[j.id] = 'held'; for (const b of j.quiets || []) this.hush(b); this.banner(`${j.name}: done. Go to ${j.giver ? this.npcName(j.giver) : 'the notice board'} for your pay.`); },
  jobPay(id) { const j = this.jobOf(id); if (this.s.jobs.st[id] !== 'held') return false; this.s.jobs.st[id] = 'done'; if (j.basket) this.s.basket[id] ??= this.s.day + j.basket.days; if (this.s.track === 'job:' + id) delete this.s.track; this.say(this.linesOf(`job_${id}_done`), {}, () => this.reward(j.name, { coins: j.pay, xp: {} }, 'job')); this.autosave(); return true; },
  /** What a giver promised for later, and the day it is ready: a job with a basket has one waiting some days after the pay. */
  basketFor(npc) { return this.D.roads.jobs.find(j => j.giver === npc && this.s.basket[j.id] <= this.s.day); },
  basketText(j) { const d = this.s.basket[j.id]; return d <= this.s.day ? `${j.basket.name} is ready. Go to ${this.npcName(j.giver)}.` : `${j.basket.name} will be ready on Day ${d}.`; },
  basketDay() { for (const j of this.D.roads.jobs) if (this.s.basket[j.id] === this.s.day) this.note(this.basketText(j)); },
  basketTake(j) { const items = { [j.basket.item]: 1 }; delete this.s.basket[j.id]; this.give(items); this.emit('event', { name: j.basket.name, coins: 0, xp: {}, items }); this.emit('change'); this.autosave(); return true; },
  jobTalk(npc) { const b = this.basketFor(npc); if (b) return this.basketTake(b); const j = this.jobsIn('held').find(j => j.giver === npc); return !!j && this.jobPay(j.id); },

  // ---------------------------------------------------------------- beasts at the work
  /** Every place an animal comes to: the pen, the wheat, and the guarded ground in the Deep Forest. */
  beastPlaces() { if (this.lairs) return this.lairs; const B = this.D.roads.beasts, L = ['pen', 'wheat'].map(id => ({ id, ...B[id] })); for (const [id, g] of Object.entries(this.D.guards)) { const e = this.world.byId[id], c = this.openBy(e); L.push({ id, at: c, foes: Array(g.count).fill(g.animal), gate: 'forest', line: 'beast_oak_warn' }); } return this.lairs = L; },
  openBy(e) { const G = this.world.grid; for (const r of [2.4, 2, 1.6, 2.8]) for (let a = 0; a < 6.28; a += .5) { const x = e.x + Math.cos(a) * r, z = e.z + Math.sin(a) * r; if (!G.blocked(x, z) && !G.blocked(x + .5, z) && !G.blocked(x - .5, z)) return [x, z]; } return [e.x, e.z]; },
  beastOn(id) {
    const b = this.beastPlaces().find(b => b.id === id), c = this.s.clock; if (!b || b.gate && !this.s.gates[b.gate] || this.s.quiet[id] > this.now() || this.jobsIn('taken').some(j => j.quiets?.includes(id))) return false;
    if (b.days && !b.days.includes(this.weekday())) return false; const h = b.hours; return !h || (h[0] < h[1] ? c >= h[0] && c < h[1] : c >= h[0] || c < h[1]);
  },
  /** Quiet for the rest of the day, or of the night. Forest ground is quiet for twice as long with the third Deep Forest reward. */
  hush(id) { const b = this.beastPlaces().find(b => b.id === id), day = this.now() - this.s.clock, h = b.hours; this.s.quiet[id] = h && h[0] > h[1] ? day + h[1] + (this.s.clock >= h[1] ? 1440 : 0) : day + 1440 * (b.gate === 'forest' && this.power('forest', 3) ? 2 : 1); },
  beastFight(b) { this.keepWay(); this.startFight(b.foes, 'node', { at: this.out.find(o => o.src === b.id) ? this.out.filter(o => o.src === b.id).map(o => [o.x, o.z]) : b.at, node: b.id, who: b.id }); },

  // ---------------------------------------------------------------- escorts
  walkOf(id) { return this.D.roads.walks.list.find(w => w.id === id); },
  /** Is this person waiting to be walked somewhere? */
  waitsHere(e) { const s = this.s, W = this.walkOf(e.stands), h = this.D.roads.walks.hours; return !!s.gates[W.gate] && (!e.gender || e.gender === s.look.gender) && s.walk?.id !== W.id && s.walks[W.id] !== this.week() && s.clock >= h[0] && s.clock < h[1]; },
  walkLines(k) { return this.s.walk ? this.linesOf(`escort_${this.s.walk.id}_${k}`) : []; },
  walkAsk(e) {
    const W = this.walkOf(e.stands), s = this.s; this.say(this.linesOf(`escort_${W.id}_ask`), {}, () => { this.talkNpc = e.id; const no = s.walk ? 'You are walking with somebody already.' : s.caravan ? 'Your own caravan is loaded. See it home first.' : ''; if (no) return this.banner(no);
      this.askChoice(`${W.name}: from ${W.from} to ${W.to}. ${W.pay} coins on arrival.`, [{ value: 'go', label: 'Walk with them' }, { value: '', label: 'Not now' }], v => { if (v) this.setWalk(e, W); }); });
  },
  setWalk(e, W) { this.s.walk = { id: W.id, who: e.id, nerve: this.D.roads.walks.nerve, met: false }; this.s.track = 'walk:' + W.id; this.walker = { x: e.x, z: e.z, dir: e.yaw || 0, v: 0, trail: [] }; if (W.cart) this.cart = { x: e.x - 1.6, z: e.z, dir: 0 }; this.note(`Walk with them to ${W.to}.`); this.emit('change'); this.autosave(); },
  /** The walk is over, one way or another. */
  walkDone() { const W = this.walkOf(this.s.walk.id); if (this.s.track === 'walk:' + W.id) delete this.s.track; if (W.cart) this.cart = null; this.s.walk = null; this.walker = null; return W; },
  /** Their nerve went: they run for the nearest town, unhurt, and the walk can be tried again. */
  walkRan(into) { const s = this.s, l = this.walkLines('ran'), q = this.walker; if (q) this.runner = { ...q, who: s.walk.who, dir: this.p.dir + Math.PI, t: 4 }; this.walkDone(); if (into) into.push(...l); else this.note(l.map(x => x[1]).join(' ')); },
  tickWalker(dt) {
    const r = this.runner; if (r) { r.v = 4; r.x += Math.cos(r.dir) * 4 * dt; r.z += Math.sin(r.dir) * 4 * dt; if ((r.t -= dt) <= 0) this.runner = null; }
    const w = this.s.walk; if (!w) return; const p = this.p, W = this.walkOf(w.id); let q = this.walker; if (!q || far(q.x, q.z, p.x, p.z) > 14) q = this.walker = { x: p.x, z: p.z, dir: p.dir, v: 0, trail: [] }; if (this.fight || this.talk) { q.v = 0; return; } this.tread(q, dt, this.s.pal ? 2.6 : 1.8);
    if (W.cart) { const c = this.cart ||= { x: q.x - 1.6, z: q.z, dir: 0 }; if (q.v) { const tx = q.x - Math.cos(q.dir) * 2.2, tz = q.z - Math.sin(q.dir) * 2.2, k = Math.min(1, dt * 2.6); if (far(tx, tz, c.x, c.z) > .05) c.dir = Math.atan2(tz - c.z, tx - c.x); c.x += (tx - c.x) * k; c.z += (tz - c.z) * k; } }
    if (!this.busy() && far(p.x, p.z, ...W.at) < 4 && far(q.x, q.z, ...W.at) < 7) { const l = this.walkLines('there'); this.walkDone(); this.s.walks[W.id] = this.week(); this.stop(); this.talkNpc = null; this.say(l, {}, () => this.reward(`Walked to ${W.to}`, { coins: W.pay, xp: {} }, 'escort')); }
  },

  // ---------------------------------------------------------------- who stands where, and what comes of coming near
  /** Everybody the view should draw who is not one of the valley's own people: { key, kind, name, look, x, z, dir, v }. */
  standing() {
    const L = [], busy = this.fight?.who, add = (src, i, kind, at, o = {}) => L.push({ key: `${src}:${i}`, src, kind, x: at[0], z: at[1], dir: Math.PI / 2, v: 0, name: '', ...o });
    for (const h of this.D.roads.highwaymen) if (this.s.gates[h.gate] && h.id !== busy && this.pointState(h.id) !== 'cleared' && !this.questAmbush(h)) add(h.id, 0, 'raider', h.at, { name: h.name, look: h.look });
    for (const j of this.jobsIn('taken')) if (j.id !== busy) { j.foes.forEach((k, i) => add(j.id, i, k, this.spread(j.at, i, j.foes.length))); }
    for (const b of this.beastPlaces()) if (b.id !== busy && this.beastOn(b.id)) b.foes.forEach((k, i) => add(b.id, i, k, this.spread(b.at, i, b.foes.length), { circle: b.circle, home: b.at, i, n: b.foes.length }));
    return L;
  },
  spread(at, i, n) { if (n < 2) return at; const a = i / n * 6.283, r = 1.5; for (const k of [r, 1, .5]) { const q = [at[0] + Math.cos(a) * k, at[1] + Math.sin(a) * k]; if (!this.world.grid.blocked(...q)) return q; } return at; },
  /** The wolves go round the pen until somebody comes; everything else stands and turns to look. */
  tickStanding(dt) {
    if ((this.outT -= dt) <= 0) { this.outT = .5; const was = new Map(this.out.map(o => [o.key, o])); this.out = this.standing().map(o => was.get(o.key) || o); } const p = this.p;
    for (const o of this.out) { const d = far(o.x, o.z, p.x, p.z); if (o.circle && d > this.D.roads.beasts.near + 1) { o.a = (o.a ?? o.i / o.n * 6.283) + dt * .16; const x = o.home[0] + Math.cos(o.a) * o.circle, z = o.home[1] + Math.sin(o.a) * o.circle; o.x += (x - o.x) * Math.min(1, dt * 1.5); o.z += (z - o.z) * Math.min(1, dt * 1.5); o.dir = o.a + Math.PI / 2; o.v = 1.2; } else { o.v = 0; if (d < 16) o.dir = Math.atan2(p.z - o.z, p.x - o.x); } }
  },
  tickOut(dt) {
    if (this.cave) return; this.tickStanding(dt); this.tickWalker(dt); if (this.busy() || this.hunt) return; const p = this.p, R = this.D.roads, B = R.beasts;
    if (!this.room()) for (const h of R.highwaymen) if (this.s.gates[h.gate] && far(p.x, p.z, ...h.at) < h.near && (this.questAmbush(h) || this.pointState(h.id) === 'standing' && !this.s.walk?.met)) return this.meet(h);
    if (this.s.walk) return; // one ambush on the way, and nothing else
    for (const j of this.jobsIn('taken')) { const d = far(p.x, p.z, ...j.at); if (this.asked === j.id && d > 10) this.asked = ''; if (d < B.near && this.asked !== j.id) return this.jobAsk(j); }
    for (const b of this.beastPlaces()) {
      const d = Math.min(far(p.x, p.z, ...b.at), ...this.out.filter(o => o.src === b.id).map(o => far(p.x, p.z, o.x, o.z))); if (d > B.see + 4) { if (this.warned[b.id]) delete this.warned[b.id]; continue; } if (d > B.see || !this.beastOn(b.id)) continue;
      const w = this.warned[b.id]; if (w === undefined) { this.warned[b.id] = 0; this.outT = 0; this.banner(this.linesOf(b.line).map(l => l[1]).join(' ')); } else if (w >= 0 && (this.warned[b.id] = w + dt) > 1.5 && d < B.near && this.s.resolve > 0) return this.beastFight(b);
    }
  },
  /** Everything the road looks after, once a fight is over. */
  outEnd(F, how) {
    this.lastWords = []; this.outT = how === 'held' ? 0 : 3.6; if (F.context === 'road') this.roadEnd(F, how); else if (F.context === 'spar') this.sparEnd(F, how); else if (F.context === 'job') this.jobEnd(F, how);
    else if (F.context === 'node') { if (how === 'held') { this.hush(F.node); this.banner(this.linesOf('beast_quiet').map(l => l[1]).join(' ')); } else { this.warned[F.node] = -1; this.banner('You leave the ground to them, for now.'); } }
    if (this.s.walk && how !== 'held') this.walkRan(this.lastWords); this.lastWords.push(...F.ran);
    const l = this.lastWords, on = () => { if (how === 'held') this.goOn(); else this.onward = null; }; this.lastWords = []; if (l.length) this.say(l, {}, on); else on();
  },

  // ---------------------------------------------------------------- for the tracker and the map
  outTracker() {
    const [k, id] = (this.s.track || '').split(':'), spot = at => ({ id: '', kind: 'spot', x: at[0], z: at[1] });
    if (k === 'job') { const j = this.jobOf(id), st = this.s.jobs.st[id]; if (st === 'taken') return { title: j.name, text: `Go to ${j.where}.`, count: '', then: `${j.pay} coins when it is done.`, ent: spot(j.at) }; if (st === 'held') return { title: j.name, text: `Go to ${j.giver ? this.npcName(j.giver) : 'the notice board'} for your pay.`, count: '', ent: this.targetOf(j.giver || 'board') }; }
    if (k === 'walk' && this.s.walk?.id === id) { const W = this.walkOf(id); return { title: `On the road with ${W.name[0].toLowerCase() + W.name.slice(1)}`, text: `Walk with them to ${W.to}.`, count: '', then: `${W.pay} coins on arrival.`, ent: spot(W.at) }; }
    return null;
  },
  outAims() { return [...this.jobsIn('taken').map(j => ({ x: j.at[0], z: j.at[1] })), ...(this.s.walk ? [this.walkOf(this.s.walk.id)].map(w => ({ x: w.at[0], z: w.at[1] })) : [])]; },
};
