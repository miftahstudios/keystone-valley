// Standing your ground: they press, you hold. Nobody strikes first and nobody dies. Numbers: Design/combat.json.
export const fightRules = {
  equipBlock(id) {
    const it = this.D.items[id], E = this.D.equip, man = this.s.look.gender === 'boy'; if (!it?.slot) return "You can't wear that.";
    if (man && E.men_banned_materials.includes(it.material)) return "Men don't wear gold or silk."; if (man && (it.womenOnly || E.women_only_slots.includes(it.slot))) return 'That is worn by women only.';
    if (it.req && this.level(it.req[0]) < it.req[1]) return `You need ${it.req[0]} level ${it.req[1]} to wear that.`; return this.count(id) ? '' : "You don't have that with you.";
  },
  equip(id) { const why = this.equipBlock(id); if (why) { this.banner(why); return false; } const slot = this.D.items[id].slot, old = this.s.worn[slot]; this.remove(id); if (old) this.add(old); this.s.worn[slot] = id; this.emit('change'); return true; },
  unequip(slot) { const id = this.s.worn[slot]; if (!id) return; if (!this.add(id)) return this.banner('Your pack is full.'); delete this.s.worn[slot]; this.emit('change'); },
  gear() { const g = { accuracy: 0, strength: 0, armour: 0, weight: 0 }; for (const id of Object.values(this.s.worn)) for (const k in g) g[k] += this.D.items[id][k] || 0; g.weight = Math.round(g.weight * 10) / 10; return g; },
  holdDamage(roll) { return Math.round(roll * (1 + this.D.combat.str_scale * (this.level('Strength') - 1) / 98)) + this.gear().strength + (this.perk('Strength') ? 1 : 0); },
  hitChance(guard) { if (guard <= 0) return 1; const a = this.level('Attack') + this.gear().accuracy + (this.perk('Attack') ? 3 : 0); return a >= guard ? 1 : Math.max(this.D.combat.min_hit_chance, a / guard); },
  reduction() { const C = this.D.combat; return Math.min(C.reduction_cap, (this.level('Defence') - 1) / C.def_div + this.gear().armour / C.armour_div + (this.power('pass', 4) ? .1 : 0) + (this.perk('Defence') ? .03 : 0)); },

  startFight(kinds, context, o = {}) {
    if (this.fight) return; const C = this.D.combat; this.stop(); const p = this.p; this.foes = this.foes.filter(f => !f.on);
    kinds.forEach((k, i) => { const a = p.dir + (kinds.length > 1 ? -.7 + i * 1.4 / (kinds.length - 1) : 0), n = o.nerve || C.foes[k].nerve; let r = 2.4; while (r > .8 && this.world.grid.blocked(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r)) r -= .3; this.foes.push({ kind: k, name: C.foes[k].name, nerve: n, max: n, guard: o.guard || 0, x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r, on: true, gone: 0, dir: a + Math.PI }); });
    this.fight = { context, node: o.node, t: 0, every: o.every || C.press_interval };
    this.note({ caravan: kinds[0] === 'enforcer' ? "Guild enforcers step into the road, hands on their clubs. 'Guild business. The load stays. You can walk away clean.'" : "Raiders burst from the rocks around the road! 'The load, traveller. All of it. Nobody needs to get hurt.'", node: kinds[0] === 'wolf' ? 'Wolves burst from the trees — this ground is theirs, and they mean to keep it!' : 'A boar crashes out of the bracken, tusks down — it will not share this ground!', wave: `Wave ${(this.run?.wave || 0) + 1}: ${kinds.length} raider${kinds.length > 1 ? 's' : ''} at the cart.` }[context]);
    this.emit('fight', true); this.emit('change');
  },
  pressing() { return this.foes.filter(f => f.on); },
  hold() {
    if (!this.fight) return null; const f = this.pressing()[0]; if (!f) return null; const C = this.D.combat, roll = C.hold_min + Math.floor(this.rnd() * (C.hold_max - C.hold_min + 1)), ch = this.hitChance(f.guard), hit = ch >= 1 || this.rnd() < ch;
    if (hit) { const d = this.holdDamage(roll), took = Math.min(d, f.nerve); f.nerve -= took; this.emit('hit', { foe: f, n: took }); this.learn('Attack', C.xp_attack_per_nerve * took); this.learn('Strength', C.xp_strength_per_nerve * took); if (f.nerve <= 0) { f.on = false; this.note(C.foes[f.kind].yield_line); } } else this.emit('hit', { foe: f, n: 0 });
    if (!this.pressing().length) this.endFight('held'); this.emit('change'); return hit;
  },
  yield() { this.endFight('yield'); }, flee() { this.endFight('flee'); },
  tickFight(dt) {
    const p = this.p, C = this.D.combat;
    for (const f of this.foes) { const dx = p.x - f.x, dz = p.z - f.z, d = Math.hypot(dx, dz) || 1; if (f.on) { f.dir = Math.atan2(dz, dx); if (d > C.stand_off) { f.x += dx / d * C.approach_speed * dt; f.z += dz / d * C.approach_speed * dt; } } else { f.x -= dx / d * C.flee_speed * dt; f.z -= dz / d * C.flee_speed * dt; f.dir = Math.atan2(-dz, -dx); f.gone += dt; } }
    if (this.foes.length) this.foes = this.foes.filter(f => f.gone < C.despawn_after); if (!this.fight) return;
    if ((this.fight.t += dt) < this.fight.every) return; this.fight.t = 0; const roll = C.press_min + this.rnd() * (C.press_max - C.press_min), loss = roll * (1 - this.reduction()); this.spend(loss, true); this.emit('pressed', loss * this.hazard); // Fractions carry to the next press. Rounding each press alone, as the Unreal project does, leaves level 1 gear earning 0 for ever.
    const part = (this.s.defencePart || 0) + C.xp_defence_per_resolve * (roll - loss), xp = Math.floor(part + 1e-9); this.s.defencePart = part - xp; if (xp) this.learn('Defence', xp);
    if (this.s.resolve <= 0) { this.note('Your Resolve breaks — you yield the ground and fall back, winded but whole.'); this.endFight('yield'); } this.emit('change');
  },
  endFight(how) {
    const F = this.fight; if (!F) return; this.fight = null; if (how === 'held') this.event('held:' + F.context); for (const f of this.foes) f.on = false; this.amb.inside = '';
    if (F.context === 'wave') how === 'held' ? this.waveHeld() : this.loseRun();
    else if (F.context === 'node') { if (how === 'held') { this.guards[F.node] = 150 * (this.power('forest', 3) ? 2 : 1); this.banner('You held the ground. Work it now, before they come back.'); } else this.banner('You leave the guarded ground to them, for now.'); }
    else {
      this.amb.cool = { held: 45, yield: 20, flee: 30 }[how];
      if (how === 'flee') { const c = this.s.caravan; let lose = this.loadCount() - Math.floor(this.loadCount() / 2); const n = lose; for (const k of Object.keys(c.load)) { const t = Math.min(lose, c.load[k]); c.load[k] -= t; lose -= t; if (!c.load[k]) delete c.load[k]; } this.banner(`You fled. They took ${n} goods — half the load. You are unhurt.`); }
      else this.banner(how === 'held' ? 'You held the road. The caravan is safe.' : 'You yielded ground. No shame in it — you walk away whole.');
      if (this.s.caravan) this.event(`ambush:${this.s.caravan.dest}`); if (this.s.caravan?.dest === 'port') this.amb.pending = 0;
    }
    this.emit('fight', false); this.emit('change'); this.autosave();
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
