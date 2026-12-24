// Standing your ground: they press, you hold. Nobody strikes first and nobody dies. Numbers: Design/combat.json.
import { golden } from './clothes.js';
export const fightRules = {
  equipBlock(id) {
    const it = this.D.items[id], E = this.D.equip, man = this.s.look.gender === 'boy'; if (!it?.slot) return "You can't wear that.";
    if (man && E.men_banned_materials.includes(it.material)) return "Men don't wear gold or silk."; if (man && it.fit && [it.color, it.top].some(golden)) return "Men don't wear gold or silk."; if (man && (it.womenOnly || E.women_only_slots.includes(it.slot))) return 'That is worn by women only.';
    if (it.req && this.level(it.req[0]) < it.req[1]) return `You need ${it.req[0]} level ${it.req[1]} to wear that.`; if (it.slot === 'shield' && this.twoHanded()) return `The ${this.lower(this.s.worn.weapon)} takes both hands. Take it off to carry a shield.`; return this.count(id) ? '' : "You don't have that with you.";
  },
  equip(id) {
    const why = this.equipBlock(id); if (why) { this.banner(why); return false; } const it = this.D.items[id], W = this.s.worn, slot = it.slot; if (slot === 'ammo') return this.nock(id);
    const back = [W[slot], it.hands === 2 && W.shield].filter(Boolean); if (this.s.inv.filter(x => !x).length + 1 < back.length) { this.banner(`The ${it.name.toLowerCase()} takes both hands, and your pack has no room for the shield.`); return false; } // its own place in the pack comes free
    this.remove(id); for (const b of back) this.add(b); if (it.hands === 2 && W.shield) { delete W.shield; this.banner(`The ${it.name.toLowerCase()} takes both hands. Your shield is back in your pack.`); } W[slot] = id; this.emit('change'); return true;
  },
  /** Arrows go on as one stack, on top of any already there. */
  nock(id) { const s = this.s, n = Math.min(this.count(id), this.D.maxStack - s.ammo); if (n < 1) { this.banner('You cannot carry more arrows ready than that.'); return false; } this.remove(id, n); s.ammo += n; s.worn.ammo = id; this.emit('change'); return true; },
  /** They come off as one stack too: onto one in the pack with room for them all, or into a free place. */
  unnock() { const s = this.s, id = s.worn.ammo, on = s.inv.find(x => x?.[0] === id && x[1] + s.ammo <= this.D.maxStack), i = s.inv.findIndex(x => !x); if (!on && i < 0) return this.banner('Your pack is full.'); if (on) on[1] += s.ammo; else s.inv[i] = [id, s.ammo]; s.ammo = 0; delete s.worn.ammo; this.emit('change'); },
  /** The name of a full matching set of armour, or ''. Six pieces, or five when the weapon takes both hands. A name and nothing more. */
  setName() { const W = this.s.worn, L = ['head', 'body', 'legs', 'hands', 'feet', ...(this.twoHanded() ? [] : ['shield'])].map(k => this.D.items[W[k]]); return L[0]?.tier && L.every(i => i?.tier === L[0].tier) ? L[1].name.replace(/ \S+$/, '') + ' set' : ''; },
  twoHanded() { return this.D.items[this.s.worn.weapon]?.hands === 2; },
  bow() { return !!this.D.items[this.s.worn.weapon]?.bow; },
  /** One arrow for each shot, hit or miss. */
  shoot(from, to, hit, low) { const s = this.s; if (!--s.ammo) { delete s.worn.ammo; this.banner('That was your last arrow.'); } this.emit('loose', { from, to, hit, low }); },
  unequip(slot) { const id = this.s.worn[slot]; if (!id) return; if (slot === 'ammo') return this.unnock(); if (!this.add(id)) return this.banner('Your pack is full.'); delete this.s.worn[slot]; this.emit('change'); },
  gear() { const g = { accuracy: 0, strength: 0, armour: 0, weight: 0 }; for (const id of Object.values(this.s.worn)) for (const k in g) g[k] += this.D.items[id][k] || 0; g.weight = Math.round(g.weight * 10) / 10; return g; },
  holdDamage(roll) { return Math.round(roll * (1 + this.D.combat.str_scale * (this.level('Strength') - 1) / 98)) + this.gear().strength + (this.perk('Strength') ? 1 : 0); },
  hitChance(guard) { if (guard <= 0) return 1; const a = this.level('Attack') + this.gear().accuracy + (this.perk('Attack') ? 3 : 0); return a >= guard ? 1 : Math.max(this.D.combat.min_hit_chance, a / guard); },
  reduction() { const C = this.D.combat; return Math.min(C.reduction_cap, (this.level('Defence') - 1) / C.def_div + this.gear().armour / C.armour_div + (this.power('pass', 4) ? .1 : 0) + (this.perk('Defence') ? .03 : 0)); },

  /** The words the main quests' two ambushes open with. */
  ambushText(kind) { return kind === 'enforcer' ? "Guild enforcers step into the road, hands on their clubs. 'Guild business. The load stays. You can walk away clean.'" : "Raiders burst from the rocks around the road! 'The load, traveller. All of it. Nobody needs to get hurt.'"; },
  /** o.at: where they already stand, one place or one for each. Nobody presses before they have walked up. */
  startFight(kinds, context, o = {}) {
    if (this.fight) return; const C = this.D.combat; this.stop(); const p = this.p; this.foes = this.foes.filter(f => !f.on); let off = 0;
    kinds.forEach((k, i) => { const a = p.dir + (kinds.length > 1 ? -.7 + i * 1.4 / (kinds.length - 1) : 0), n = o.nerve || C.foes[k].nerve; let r = 2.4; while (r > .8 && this.world.grid.blocked(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r)) r -= .3; const at = !o.at ? [p.x + Math.cos(a) * r, p.z + Math.sin(a) * r] : Array.isArray(o.at[0]) ? o.at[i] : this.spread(o.at, i, kinds.length); off = Math.max(off, Math.hypot(at[0] - p.x, at[1] - p.z) - C.stand_off); this.foes.push({ kind: k, name: o.name || C.foes[k].name, look: o.look, who: o.who, quiet: o.quiet, nerve: n, max: n, guard: o.guard || 0, x: at[0], z: at[1], on: true, gone: 0, dir: a + Math.PI }); });
    this.fight = { context, node: o.node, who: o.who, t: -Math.min(6, off / C.approach_speed), beat: 0, ran: [], every: o.every || C.press_interval };
    if (context === 'wave') this.note(`Wave ${(this.run?.wave || 0) + 1}: ${kinds.length} raider${kinds.length > 1 ? 's' : ''} at the cart.`); if (context === 'node') this.note(kinds[0] === 'wolf' ? 'Wolves burst from the trees — this ground is theirs, and they mean to keep it!' : 'A boar crashes out of the bracken, tusks down — it will not share this ground!');
    this.emit('fight', true); this.emit('change');
  },
  /** Ready to hold again? There is a beat between one hold and the next, the same for every weapon. */
  ready() { return !!this.fight && this.fight.beat <= 1e-6; },
  pressing() { return this.foes.filter(f => f.on); },
  hold() {
    if (!this.ready()) return null; const f = this.pressing()[0]; if (!f) return null; const bow = this.bow(); if (bow && !this.s.ammo) { this.banner('You have no arrows ready.'); return null; } const C = this.D.combat, roll = C.hold_min + Math.floor(this.rnd() * (C.hold_max - C.hold_min + 1)), ch = this.hitChance(f.guard), hit = ch >= 1 || this.rnd() < ch; this.fight.beat = this.D.roads.hold_every;
    if (bow) { const p = this.p, a = Math.atan2(f.z - p.z, f.x - p.x); p.dir = a; this.shoot([p.x, p.z], [f.x - Math.cos(a) * .7, f.z - Math.sin(a) * .7], hit, true); } // into the ground at their feet: it is nerve that goes, never blood
    if (hit) { const d = this.holdDamage(roll), took = Math.min(d, f.nerve); f.nerve -= took; this.emit('hit', { foe: f, n: took }); const paid = this.fight.context === 'spar' ? this.sparPay('nerve', took) : took; if (paid) { this.learn('Attack', C.xp_attack_per_nerve * paid); this.learn('Strength', C.xp_strength_per_nerve * paid); } if (f.nerve <= 0) { f.on = false; if (!f.quiet) this.note(C.foes[f.kind].yield_line); } } else this.emit('hit', { foe: f, n: 0 });
    if (!this.pressing().length) this.endFight('held'); this.emit('change'); return hit;
  },
  /** The half of a load that a flight leaves behind. */
  loseHalf() { const c = this.s.caravan; let lose = this.loadCount() - Math.floor(this.loadCount() / 2); const n = lose; for (const k of Object.keys(c.load)) { const t = Math.min(lose, c.load[k]); c.load[k] -= t; lose -= t; if (!c.load[k]) delete c.load[k]; } this.banner(`You fled. They took ${n} goods — half the load. You are unhurt.`); },
  yield() { this.endFight('yield'); }, flee() { this.endFight('flee'); },
  tickFight(dt) {
    const p = this.p, C = this.D.combat;
    for (const f of this.foes) { const dx = p.x - f.x, dz = p.z - f.z, d = Math.hypot(dx, dz) || 1; if (f.on) { f.dir = Math.atan2(dz, dx); if (d > C.stand_off) { f.x += dx / d * C.approach_speed * dt; f.z += dz / d * C.approach_speed * dt; } } else { f.x -= dx / d * C.flee_speed * dt; f.z -= dz / d * C.flee_speed * dt; f.dir = Math.atan2(-dz, -dx); f.gone += dt; } }
    if (this.foes.length) this.foes = this.foes.filter(f => f.gone < C.despawn_after); if (!this.fight) return; this.fight.beat = Math.max(0, this.fight.beat - dt);
    if ((this.fight.t += dt) < this.fight.every) return; this.fight.t = 0; const roll = C.press_min + this.rnd() * (C.press_max - C.press_min), loss = roll * (1 - this.reduction()); this.spend(loss, true); this.emit('pressed', loss * this.hazard); if (this.s.walk && (this.s.walk.nerve -= this.D.roads.walks.press) <= 0) this.walkRan(this.fight.ran); // Fractions carry to the next press. Rounding each press alone, as the Unreal project does, leaves level 1 gear earning 0 for ever.
    const soft = roll - loss, part = (this.s.defencePart || 0) + (this.fight.context === 'spar' ? this.sparPay('guard', soft * C.xp_defence_per_resolve / C.xp_attack_per_nerve) * C.xp_attack_per_nerve : soft * C.xp_defence_per_resolve), xp = Math.floor(part + 1e-9); this.s.defencePart = part - xp; if (xp) this.learn('Defence', xp);
    if (this.s.resolve <= 0) { if (this.fight.context !== 'spar') this.note('Your Resolve breaks — you yield the ground and fall back, winded but whole.'); this.endFight('yield'); } this.emit('change');
  },
  endFight(how) {
    const F = this.fight; if (!F) return; this.fight = null; if (how === 'held') this.event('held:' + F.context); for (const f of this.foes) f.on = false;
    if (F.context === 'wave') how === 'held' ? this.waveHeld() : this.loseRun();
    else if (F.context === 'caravan') {
      if (how === 'flee') this.loseHalf();
      else this.banner(how === 'held' ? 'You held the road. The caravan is safe.' : 'You yielded ground. No shame in it — you walk away whole.');
      const c = this.s.caravan; if (c) { if (F.who) { (c.hit ||= []).push(F.who); this.s.road.passed[F.who] = this.nextMorning(); c.ambushesLeft = this.amb.pending = Math.max(0, this.amb.pending - 1); } this.event(`ambush:${c.dest}`); } // counted only now, so that a save made in the middle still has it to come
    }
    if (F.context !== 'wave') this.outEnd(F, how); this.emit('fight', false); this.emit('change'); this.autosave();
  },

  // ---------------------------------------------------------------- caravan defence, by Yasir's caravanserai
  usePost() {
    const q = this.q('caravan_through'); if (q.state === 'not_started') return this.banner('A loaded cart, waiting for a guard. Yasir knows when it needs one.');
    if (this.run) return this.emit('open', { panel: 'run' }); this.talkNpc = null;
    this.askChoice(`Stand by the cart while raiders try it, wave after wave. After each wave you may bank the pot or push on. Yield, and the pot is lost; nothing you own is.${this.s.bestWave ? ` Best so far: wave ${this.s.bestWave}.` : ''}`, [{ value: 'go', label: 'Stand guard' }, { value: '', label: 'Not now' }], v => { if (v) { this.run = { wave: 0, coins: 0, items: {}, rares: [] }; this.nextWave(); } });
  },
  waveOf(n) { const W = this.D.combat.waves; return { count: Math.min(W.count_base + Math.floor(n / W.count_div), W.count_max), nerve: Math.round(W.nerve_base * (1 + W.nerve_growth * (n - 1))), every: Math.max(W.interval_floor, W.interval_start - W.interval_step * (n - 1)), guard: W.guard_per_wave * (n - 1), coins: Math.round(W.coins_base * n ** W.coins_exp) }; },
  nextWave() { if (!this.run || this.fight) return; const w = this.waveOf(this.run.wave + 1); this.startFight(Array(w.count).fill('raider'), 'wave', w); },
  waveHeld() {
    const r = this.run, C = this.D.combat, n = ++r.wave, w = this.waveOf(n), put = o => { for (const [k, v] of Object.entries(o)) r.items[k] = (r.items[k] || 0) + v; }; r.coins += w.coins; this.s.bestWave = Math.max(this.s.bestWave, n); put(C.wave_rewards.bands.filter(b => b.from <= n).at(-1).items);
    if (n % C.waves.milestone_every === 0) { const m = C.milestones.rares.find(x => x.wave === n); if (m && !this.s.claimed.includes(n)) { put(m.items); r.rares.push(n); } else r.coins += C.milestones.coins_per_wave * n; }
    this.event('wave', 1, n); this.banner(`Wave ${n} held. The pot: ${this.potText()}.`); this.emit('open', { panel: 'run' });
  },
  potText() { const r = this.run; return `${r.coins} coins${Object.keys(r.items).length ? ', ' + this.text(r.items) : ''}`; },
  bankRun() { const r = this.run; if (!r || this.fight) return; this.s.coins += r.coins; for (const [k, n] of Object.entries(r.items)) this.toBank(k, n); this.s.claimed.push(...r.rares); this.banner(`You bring the caravan home after ${r.wave} wave${r.wave === 1 ? '' : 's'}: ${this.potText()}, banked.`); this.run = null; this.emit('change'); this.autosave(); },
  loseRun() { if (this.run) this.banner(`The raiders take the run's pot: ${this.potText()} lost. What you banked before is safe.`); this.run = null; },
};
