// Plays the game the way a person would: walks to things and uses them, with no state set by hand. Time is simulated.
import { climb } from './trainer.mjs';
export class Bot {
  constructor({ game, cls = 'craftsman', gender = 'girl', dt = .2, karim = { guilds_price: 'refuse', enforcers_road: 'vouch', caravan_through: 'help' }, log } = {}) {
    this.g = game; if (globalThis.process?.env.FIT) this.outfits(); this.dt = dt; this.karim = karim; this.log = log || (() => {}); this.time = {}; this.collapses = 0; this.g.on('rest', r => { if (r.collapsed) this.collapses++; }); this.g.on('banner', b => this.last = b);
    this.g.on('open', o => this.panel = o); this.g.start({ name: 'Bot', cls, look: { gender } }); if (globalThis.process?.env.RUN) this.g.toggleRun(); /* for measuring only: a player who never switches running off */ this.chat();
  }
  get hours() { return this.g.s.played / 3600; }
  t(sec) { for (let i = 0; i < sec / this.dt; i++) { this.g.tick(this.dt); if (this.g.fight) this.defend(); else if (this.g.onward) this.chat(); } }
  /** Somebody in the road: talk if he would listen, hold if there is the strength for it, and pay otherwise. */
  road(O) { const g = this.g, can = v => O.findIndex(o => o.value === v), h = g.D.roads.highwaymen.find(h => g.talk.choice.prompt.startsWith(h.name + ' ')); this.met = (this.met || 0) + 1; return can('pay') >= 0 && h && (g.s.resolve < 60 || g.level('Attack') < h.nerve / 6) ? can('pay') : can('hold'); }
  chat() { const g = this.g; let n = 0; while (g.talk) { if (++n > 200) throw new Error('talk never ends'); const t = g.talk; if (t.offer) { g.accept(); continue; } if (t.choice) { const o = t.choice.options; if (o.some(x => x.value === 'hold')) { g.choose(this.road(o)); if (g.fight) this.defend(); continue; } const want = [...Object.values(this.karim), 'grain_kept', 'well_first', 'taught_here'], i = o.findIndex(x => want.includes(x.value) || x.value === this.pick); if (i < 0 && this.pick === undefined) throw new Error('no answer for ' + t.choice.prompt); g.choose(i < 0 ? 0 : i); continue; } this.read = (this.read || 0) + t.lines[t.i][1].split(/\s+/).length; g.next(); } }
  defend() { const g = this.g; let n = 0; if (g.bow() && !g.s.ammo) g.unequip('weapon'); while (g.fight && n++ < 2000) { if (g.s.resolve < 25) { const f = g.s.inv.find(s => s && g.D.items[s[0]].food); if (f && !g.neededCount(f[0])) { g.eat(f[0]); } } this.move(); g.tick(this.dt); } }
  /** PLAY: 'plain' taps fast and uses none of the newer moves; 'brace' also braces at each warning; 'well' takes every hold on the beat and follows a steady one with a heavy one when no press is due. */
  move() { const g = this.g, F = g.fight, how = this.play ||= globalThis.process?.env.PLAY || 'plain'; if (how !== 'plain' && !F.brace && g.warning() > .2) g.brace(); if (how !== 'well' || g.bow()) return g.hold(); if (g.ready()) g.hold(F.steady && F.every - F.t > .8 ? 'heavy' : 'hold'); }
  /** Put on the cloak that helps with this work, if it is earned. The change is free and at once, so what a cloak saves is measured at its most. */
  /** For measuring only (FIT=1): each skill's outfit is bought as a set once 5,000 coins would be left, and counts as worn whole from then on. The most the outfits can save. */
  outfits() { const g = this.g, own = this.own = {}, S = Object.fromEntries(Object.values(g.D.clothes.sets).filter(s => s.skill).map(s => [s.skill, s])); g.outfitXp = k => { const s = S[k]; if (!s) return 0; if (!own[k]) { if (g.s.coins < s.price.set + 5000) return 0; g.s.coins -= s.price.set; own[k] = 1; } return .05; }; }
  suit(skill) { const g = this.g, id = g.s.awards.valley_cloak ? 'valley_cloak' : g.D.cloaks[skill]?.item, old = g.s.worn.cape; if (!g.s.awards[id] || old === id || !g.have(id) || globalThis.process?.env.BARE) return; g.take({ [id]: 1 }); g.s.worn.cape = id; if (old) g.toBank(old, 1); }
  do(id, verb, pick) {
    const g = this.g; this.pick = pick; this.panel = null; const e = g.ent(id); if (!e) throw new Error('no such thing ' + id); if (verb === 'gather') this.suit(g.D.nodes[e.kind]?.skill); if (verb === 'animal') this.suit('Animal Care'); let tries = 0;
    for (;;) {
      if (g.fight) this.defend(); this.chat(); while (e.in && e.in !== 'away' && !g.need.has(id) && (g.s.clock >= 1320 || g.s.clock < 330) && !(verb === 'trade' && e.shop) || e.in === 'away' || verb === 'trade' && g.stallsShut()) { this.waited = (this.waited || 0) + 2; this.t(2); } if (!g.interact(id, verb)) { if (tries++ > 3) throw new Error(`cannot do ${verb} at ${id}: ${this.last}`); this.t(1); continue; }
      let n = 0; while (g.p.target && !g.fight && n++ < 6000) this.g.tick(this.dt); if (g.fight) { this.defend(); if (tries++ > 6) throw new Error('fights without end at ' + id); continue; } if (e.in && g.talk === null && this.last?.includes('gone in')) { if (tries++ > 9) throw new Error('nobody answers at ' + id); this.t(2); continue; } if (n >= 6000) throw new Error('walked for ever to ' + id); if (g.onward) { this.chat(); continue; } break;
    }
    this.chat(); this.pick = undefined;
  }
  /** One hunt, played: a stand out of the wind and a still wait, or the signs and a steady shot. It uses the bow when there is one. */
  hunt() {
    const g = this.g, h = () => g.hunt; if (!h()) return; const id = h().id; let n = 0; const walk = (x, z) => { g.walkTo(x, z); let i = 0; do g.tick(this.dt); while (g.p.moving && h() && i++ < 400); };
    while (h()?.id === id && n++ < 3000) {
      if (g.talk) this.chat(); if (g.fight) return this.defend(); const H = h(); if (!H) return;
      if (H.bird) { const c = g.falconCue(); if (c.act && c.now) g.falconPress(); else g.tick(this.dt); } else if (H.phase === 'stand' && g.huntPlace()) { const s = [...Array(16)].map((_, i) => [H.e.x + Math.cos(i * .3927) * 5.5, H.e.z + Math.sin(i * .3927) * 5.5]).filter(q => !g.here.grid.blocked(...q) && !g.huntScent(...q)).sort((a, b) => Math.hypot(a[0] - g.p.x, a[1] - g.p.z) - Math.hypot(b[0] - g.p.x, b[1] - g.p.z))[(this.bad = (this.bad || 0) + 1) % 3]; if (!s) throw new Error('nowhere to stand at ' + id); walk(...s); }
      else if (H.phase === 'stand' && g.huntNear()) g.huntTake(); else if (H.phase === 'sign') walk(...H.track.signs[H.step]); else if (H.phase === 'aim' && H.draw < 0) { if (!g.huntDraw()) g.tick(this.dt); } else if (H.phase === 'aim' && g.huntSway() === 0) g.huntLoose(); else g.tick(this.dt);
    }
    if (h()?.id === id) throw new Error('a hunt without end at ' + id);
  }
  /** The way it hunts: with the bow when it has one, or by the wait; with the falcon only when told to, and then fed first, once a day. */
  way(id) { const g = this.g, W = g.huntWays(id); if (this.falcon && W.includes('falcon')) { if (!g.falconFed() && !this.hungry && g.D.falcon.feeds.some(k => g.count(k))) g.feedFalcon(); return 'falcon'; } return W.filter(k => k !== 'snare' && k !== 'falcon').at(-1); }
  busy() { const g = this.g; if (this.panel?.panel === 'hunt') { const id = this.panel.id; this.panel = null; g.startHunt(id, this.way(id)); } this.hunt(); let n = 0; while (this.g.act && n++ < 60000) { this.g.tick(this.dt); if (this.g.fight) this.defend(); } this.chat(); }
  rest(min = 14) {
    const g = this.g; if (g.s.resolve > min) return; const spots = g.world.ents.filter(e => (e.kind === 'rest_house' || e.kind === 'cookfire' && g.campPlan().enough || e.kind === 'mat') && g.present(e) && this.canReach(e)); if (!spots.length) { this.t(1); return; }
    const way = e => Math.hypot(e.x - g.p.x, e.z - g.p.z) + Math.hypot(e.x - 45, e.z), near = spots.sort((a, b) => way(a) - way(b))[0]; // there, and back to the middle of Town, as a person would weigh it
    this.do(near.id, 'rest'); this.rests = (this.rests || 0) + 1;
  }
  canReach(e) { const g = this.g, z = e.zone; if (e.room === 'house' && !g.have('house_key') || e.room && g.roomShut(e.room)) return false; if (z === 'port' && !g.s.gates.port) return false; if (z === 'pass' && !g.s.gates.pass) return false; if (z === 'oasis' && !g.s.gates.oasis) return false; if (z === 'forest' && !g.s.gates.forest) return false; return true; }
  nearest(kind, ok = () => true) { const g = this.g; return g.world.ents.filter(e => e.kind === kind && this.canReach(e) && ok(e)).sort((a, b) => Math.hypot(a.x - g.p.x, a.z - g.p.z) - Math.hypot(b.x - g.p.x, b.z - g.p.z))[0]; }
  gather(kind, item, n) { const g = this.g; let guard = 0; while (g.count(item) < n) { if (guard++ > 9000) throw new Error('cannot gather ' + item + ': ' + this.last); this.rest(); const e = this.nearest(kind, e => !(g.nodes[e.id]?.left > 0)); if (!e) { if (!this.nearest(kind)) throw new Error('no ' + kind); this.t(2); continue; } this.do(e.id, 'gather'); this.busy(); } }
  farm(n) { const g = this.g, plots = Object.keys(g.D.farm.plots); let guard = 0; while (g.count('wheat') < n) { if (guard++ > 5000) throw new Error('no wheat: ' + this.last); this.rest(); for (const p of plots) if (g.plot(p).state === 0) this.do(p, 'farm'); const grown = plots.filter(p => g.plot(p).state === 2); if (!grown.length) this.t(3); for (const p of grown) this.do(p, 'farm'); } }
  /** Have n of an item in the pack, however that is done. */
  get(item, n = 1) {
    const g = this.g, D = g.D; if (g.count(item) >= n) return; const short = () => n - g.count(item);
    if (g.s.bank[item]) { const b = this.nearest('bank'); this.do(b.id, 'bank'); g.withdraw(item, short()); if (!short()) return; }
    if (item === 'wheat') return this.farm(n);
    const pen = Object.entries(D.web.animals).filter(([, d]) => d.items?.[item] || d.item === item).map(x => x[0]); if (pen.length) { let guard = 0; while (short() > 0) { if (guard++ > 9000) throw new Error('no ' + item); let any = false; for (const e of g.world.ents.filter(e => pen.includes(e.kind) && this.canReach(e))) if (!g.waits[e.id] && short() > 0) { this.do(e.id, 'animal'); any = true; } if (!any) this.t(3); } return; }
    const nodes = Object.entries(D.nodes).filter(([k, d]) => d.item === item && this.nearest(k) && !(d.req > g.level(d.skill)) && !D.guards[this.nearest(k).id]).sort((a, b) => a[1].xp - b[1].xp); if (item === 'oak_timber') { while (short() > 0) { const c = g.count('oak_timber'); let e; while (!(e = this.nearest('old_oak', e => !(g.nodes[e.id]?.left > 0)))) this.t(2); this.rest(50); this.do(e.id, 'gather'); this.busy(); if (c === g.count('oak_timber')) this.tries = (this.tries || 0) + 1; } return; }
    if (nodes.length) return this.gather(nodes[0][0], item, n);
    const cook = D.cook.find(c => c[1] === item); if (cook) { let guard = 0; while (short() > 0) { if (guard++ > 500) throw new Error('cannot cook ' + item + ' ' + this.last); this.get(cook[0], short()); this.rest(); this.do('oven', 'cook'); this.busy(); } return; }
    let r = Object.values(D.recipes).filter(r => r.out === item && r.id !== 'loom_wool').sort((a, b) => !this.nearest(a.at) - !this.nearest(b.at) || a.level - b.level)[0]; if (!r) throw new Error('no way to get ' + item);
    if (g.level(r.skill) < r.level) this.train(r.skill, r.level); this.suit(r.skill); r = g.making(r); let guard = 0;
    while (short() > 0) { if (guard++ > 500) throw new Error('cannot make ' + item + ': ' + this.last); const k = Math.ceil(short() / r.outN); for (const [i, m] of r.in) this.get(i, m * k); if (!r.in.every(([i, m]) => g.count(i) >= m)) continue; this.rest(Math.min(40, k + 4)); const at = this.nearest(r.at) || this.nearest('anvil'); this.do(at.id, 'station'); if (!g.craft(r.id, k, at.id)) { this.t(1); continue; } this.busy(); }
  }
  /** New ones, made or gathered now: what is already in the bank stays there. */
  anew(item, n) { const g = this.g, B = g.s.bank, kept = B[item]; delete B[item]; try { this.get(item, g.count(item) + n); } finally { if (kept) B[item] = (B[item] || 0) + kept; } }
  all(items) { for (let i = 0; i < 6 && !this.g.holds(items); i++) for (const [k, m] of Object.entries(items)) this.get(k, m); }
  quest(id) { // follow the quest's own stages
    const g = this.g, d = g.D.quests[id]; if (g.isDone(id)) return; for (const [k, l] of Object.entries(d.skills || {})) this.train(k, l); const from = this.hours; let n = 0; if (g.q(id).state === 'not_started' && !d.mini && !g.open(id)) throw new Error(`${id} is not on offer: after ${d.after}`); while (g.q(id).state === 'not_started') { if (n++ > 6) throw new Error(`${d.giver} never offers ${id}`); this.do(d.giver, 'talk'); }
    n = 0; while (g.q(id).state === 'active') {
      if (n++ > 400) throw new Error(`${id} is stuck at ${JSON.stringify(g.stageOf(id))}: ${this.last}`); const st = g.stageOf(id); this.rest();
      if (st.type === 'talk' || st.type === 'choice') { for (const [k, m] of Object.entries(st.needs || {})) { if (k === 'bread' && st.refill) { if (g.count(k) < m) this.do(st.refill.npc, 'talk'); } else this.get(k, m); } for (let i = 0; i < 4; i++) for (const [k, m] of Object.entries(st.needs || {})) if (g.count(k) < m) this.get(k, m); this.do(st.npc, 'talk'); }
      else if (st.type === 'flag') { const [k, v] = st.flag.split(':'); if (k === 'gate') this.gate(v); else if (k === 'zabiha') this.do('abdullah', 'talk'); else { this.gate('forest'); g.walkTo(3, -30); this.t(12); } }
      else { const [k, v] = st.on.split(':'); if (k === 'work') { const e = g.targetOf(st.target); if (st.n < 1) break; const p = g.workPart(e); this.all(p.items || {}); this.do(e.id, 'work'); }
        else if (k === 'gather' || k === 'make' || k === 'cook') this.anew(v, st.n - g.q(id).n);
        else if (k === 'sell') { while (g.stageOf(id) === st) { const n = Math.min(40, st.n - g.q(id).n), good = st.n > 10 ? 'planks' : 'logs'; this.get(good, n); this.do({ port: 'fadi' }[v] || v, 'trade'); if (!g.sell(v, good, n, true)) throw new Error('cannot sell at ' + v); this.t(.2); } }
        else if (k === 'study') { this.rest(60); this.do('study_desk', 'study'); this.t(60); g.stop(); }
        else if (k === 'find') this.do(st.target, 'recover');
        else if (k === 'ambush') { this.get('logs', 12); this.rest(80); this.do('cart_valley', 'cart', 'port'); this.do('cart_port', 'cart'); }
        else if (k === 'deliver') { if (g.s.caravan) this.do('cart_' + g.s.caravan.dest, 'cart'); else { this.get('logs', Math.max(14, st.min || 0)); this.rest(80); this.do('cart_valley', 'cart', v); this.do('cart_' + v, 'cart'); } }
        else if (k === 'wave') this.waves(st.n); else throw new Error('bot cannot ' + st.on); }
    }
    this.time[id] = this.hours; this.active = (this.active || 0) + this.hours - from; this.log(`${this.hours.toFixed(2)} h  ${id}`);
  }
  waves(n) { const g = this.g; this.rest(95); this.do('caravan_post', 'post', 'go'); this.defend(); while (g.run && g.run.wave < n) { while (g.s.resolve < 70) { const f = g.s.inv.find(s => s && g.D.items[s[0]].food && s[0] !== 'dates'); if (!f) break; g.eat(f[0]); } g.nextWave(); this.defend(); } if (g.run) g.bankRun(); else { this.get('cooked_fish', 8); } }
  gate(v) { const g = this.g; for (const [k, l] of g.D.gates[v]) this.train(k, l); if (!g.s.gates[v]) this.do(v + '_gate', 'gate'); if (!g.s.gates[v]) throw new Error(`gate ${v}: ${this.last}`); }
  train(skill, l) {
    const g = this.g; if (g.level(skill) >= l) return; const from = this.hours; let n = 0; if (skill === 'Cartography' && !g.s.flags.cartography) this.do('idris', 'talk');
    while (g.level(skill) < l) {
      if (n++ > 20000) throw new Error('training ' + skill + ' is stuck: ' + this.last); this.rest();
      climb(this, skill, l);
    }
    this.log(`${this.hours.toFixed(2)} h  ${skill} ${l} (${(this.hours - from).toFixed(2)} h of training)`); if (!this.within) this.grind = (this.grind || 0) + this.hours - from;
  }
  stage() { const g = this.g, S = g.D.stages[g.s.stage]; this.train('Construction', S.level); this.all(S.items); this.do('courtyard_board', 'stage_board'); if (!g.buildStage()) throw new Error('stage: ' + this.last); this.time['stage' + g.s.stage] = this.hours; this.log(`${this.hours.toFixed(2)} h  MASJID STAGE ${g.s.stage}`); }
  upgrade(id) { const g = this.g, u = g.upg(id); if (g.has(id)) return; this.train('Construction', u.level || 1); this.all(u.items); this.do('upg_' + id, 'upgrade'); if (!g.buildUpgrade(id)) throw new Error(`upgrade ${id}: ${this.last}`); this.log(`${this.hours.toFixed(2)} h  upgrade ${id}`); }
}
