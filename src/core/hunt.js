// Hunting at a trail: the player chooses the wait, a snare or the bow, and one hunt takes the whole visit. All pay the same.
// Nothing rolls: winds, walks and signs are read from web/hunt.json, and a hunt under way is not saved.
export const COMPASS = { N: [0, -1], NE: [.7071, -.7071], E: [1, 0], SE: [.7071, .7071], S: [0, 1], SW: [-.7071, .7071], W: [-1, 0], NW: [-.7071, -.7071] };
const NAMES = { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' }, far = (a, b, c, d) => Math.hypot(a - c, b - d);
export const huntRules = {
  isTrail(e) { return !!this.D.hunt.trails[e?.id]; },
  huntWays(id) { return ['wait', ...(this.snareBlock() ? [] : ['snare']), ...(this.bowBlock() ? [] : ['bow']), ...(this.falconHere() && this.falconGame(id) ? ['falcon'] : [])]; },
  /** Why a snare cannot be set just now, or nothing. */
  snareBlock() { const N = this.D.hunt.snare; return this.level('Hunting') < N.level ? `This needs Hunting ${N.level}.` : !this.count('snare') ? 'You have none with you. The workbench makes them.' : Object.keys(this.s.snares).filter(id => this.snareAt(id) !== 'empty').length >= N.most ? `You have ${N.most} set already.` : ''; },
  /** A snare on a trail: 'set' and waiting, 'full', or 'empty' because it was left past the end of the day after it filled. */
  snareAt(id) { const s = this.s.snares[id]; if (!s) return ''; const full = s.at + this.D.hunt.snare.minutes, t = this.now(); return t < full ? 'set' : t < (Math.floor(full / 1440) + 2) * 1440 ? 'full' : 'empty'; },
  /** Going back to one. */
  snareVisit(e) {
    const id = e.id, s = this.s.snares[id], st = this.snareAt(id); if (st === 'set') { const h = Math.ceil((s.at + this.D.hunt.snare.minutes - this.now()) / 60); return this.banner(`A snare is set here. Come back in about ${h === 1 ? 'an hour' : h + ' hours'}.`); }
    if (st === 'empty') { delete this.s.snares[id]; this.banner(this.huntText('snare_empty')); return this.emit('change'); }
    if (this.busy() || this.worn_out()) return; if (this.space(this.D.nodes[e.kind].item) < 1) return this.banner('Your pack is full.'); const [x, z] = this.D.hunt.snare.runs[id][s.run]; this.stop();
    this.hunt = { id, how: 'snare', e, phase: 'full', stir: 0, wind: [0, 0], beast: { kind: this.D.hunt.snare.beast, x, z, dir: s.run * 2 + .6, v: 0, on: false }, at: 0, draw: -1, out: 0 }; this.huntWon();
  },
  /** Why the bow cannot be used just now, or nothing. */
  bowBlock() { return !this.bow() ? 'Put the bow on first.' : !this.s.ammo ? 'Put arrows on first.' : ''; },
  /** The way used last comes first. */
  huntChoices(id) { const W = this.huntWays(id), l = this.s.hunt; return W.includes(l) ? [l, ...W.filter(w => w !== l)] : W; },
  huntText(k) { return this.linesOf('hunt_' + k).map(l => l[1] ?? l.text).join(' '); },
  huntAsk(e) { if (this.s.snares[e.id]) return this.snareVisit(e); const W = this.huntChoices(e.id); if (W.length < 2 && !this.owns('hunting_bow') && !this.owns('snare') && !(this.falconOwned() && this.falconGame(e.id))) return this.startHunt(e.id, W[0]); this.emit('open', { panel: 'hunt', id: e.id }); },
  startHunt(id, how) {
    const e = this.world.byId[id], why = this.gatherBlock(e) || (this.s.snares[id] ? 'A snare is set here.' : ''); if (why) { this.banner(why); return false; } if (how === 'bow' && this.owns('hunting_bow') && this.bowBlock()) { this.banner(this.bowBlock()); return false; } if (how === 'snare' && this.snareBlock()) { this.banner(this.snareBlock()); return false; } if (!this.huntWays(id).includes(how) || this.busy()) return false; if (this.worn_out()) return false;
    if (this.space(how === 'falcon' ? this.D.falcon.game[this.falconGame(id)].item : this.D.nodes[e.kind].item) < 1) { this.banner('Your pack is full.'); return false; } this.stop(); this.s.hunt = how; if (how === 'falcon') return this.startFalcon(id);
    const day = (this.s.day - 1) % 7, part = Math.floor(this.s.clock / 180) % 8, w = this.D.hunt.wind[day][part];
    this.hunt = { id, how, e, phase: how === 'wait' ? 'stand' : how === 'snare' ? 'runs' : 'sign', fresh: +this.D.hunt.snare.fresh[day][part], old: [], stir: 0, wind: COMPASS[w], beast: { kind: this.D.hunt.beasts[e.kind], x: e.x, z: e.z, dir: 0, v: 0, on: false }, at: 0, track: this.D.hunt.trails[id].tracks[(this.s.day - 1) % 2], step: 0, tried: false, draw: -1, back: 0, out: 0, told: false, missed: false }; this.emit('change'); return true;
  },
  huntEnd() { if (!this.hunt) return; this.hunt = null; this.emit('change'); },
  /** Any press, key or turn of the view while waiting. */
  huntStir(n = this.D.hunt.wait.input) { const h = this.hunt; if (h?.phase === 'stand' && (h.stir = Math.min(1, h.stir + n)) >= 1) h.full = true; },
  huntFar() { const h = this.hunt; return far(this.p.x, this.p.z, h.e.x, h.e.z); },
  /** Is the player's scent blowing onto the trail from where they stand? */
  huntScent(x = this.p.x, z = this.p.z, h = this.hunt) { const dx = h.e.x - x, dz = h.e.z - z, d = Math.hypot(dx, dz) || 1; return (dx * h.wind[0] + dz * h.wind[1]) / d > Math.cos(this.D.hunt.wait.scent * Math.PI / 180); },
  huntPlace() { const W = this.D.hunt.wait, d = this.huntFar(); return d < W.near ? 'near' : d > W.far ? 'far' : this.huntScent() ? 'wind' : ''; },
  /** A closed walk, by length. The trail itself is its eighth point. */
  huntWalk(P) { const L = [0]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; L.push(L[i] + far(...a, ...b)); } return { P, L, len: L.at(-1), pass: L[7] }; },
  huntAlong(w, s) { s = (s % w.len + w.len) % w.len; let i = 0; while (w.L[i + 1] <= s) i++; const a = w.P[i], b = w.P[(i + 1) % w.P.length], t = (s - w.L[i]) / (w.L[i + 1] - w.L[i]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; },
  /** Seconds until the animal is at its closest; below nothing once it has gone by. */
  huntIn() { const h = this.hunt; return h?.phase === 'stand' && h.beast.on ? (h.walk.pass - h.at) / this.D.hunt.wait.pace : null; },
  huntNear() { const t = this.huntIn(); return t !== null && Math.abs(t) <= this.D.hunt.wait.window && this.hunt.stir < 1; },
  huntFlee() { const h = this.hunt, b = h.beast; h.out = 1.6; h.draw = -1; b.dir = Math.atan2(b.z - this.p.z, b.x - this.p.x); },
  /** The one action of the wait. At any other moment it is only noise. */
  huntTake() { const h = this.hunt; if (h?.phase !== 'stand') return false; if (!this.huntNear()) { this.huntStir(); return false; } this.huntWon(); return true; },
  // ---- the bow
  huntSign() { const h = this.hunt, T = h.track, a = h.step ? T.signs[h.step - 1] : [h.e.x, h.e.z], b = T.signs[h.step] || T.at, u = Math.atan2(b[1] - a[1], b[0] - a[0]), k = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'][Math.round(u / Math.PI * 4 + 8) % 8]; return { x: a[0], z: a[1], dir: u, way: NAMES[k] }; },
  huntDraw() { const h = this.hunt; if (h?.phase !== 'aim' || !h.beast.on || h.out || h.draw >= 0) return false; if (this.bowBlock()) { this.banner(this.bowBlock()); return false; } this.stop(); h.draw = 0; this.p.dir = Math.atan2(h.beast.z - this.p.z, h.beast.x - this.p.x); return true; },
  /** How far off steady the hand is: 0 is steady, 1 is not drawn. Always the same, so it can be learned. */
  huntSway() { const B = this.D.hunt.bow, t = this.hunt.draw; if (t < B.draw) return 1; const u = (t - B.draw) % B.round, [a, b] = B.steady; return u < a ? (a - u) / a : u <= b ? 0 : (u - b) / (B.round - b); },
  huntLoose() {
    const h = this.hunt; if (h?.phase !== 'aim' || h.draw < 0) return null; const early = h.draw < this.D.hunt.bow.draw, hit = this.huntSway() === 0; h.draw = -1; if (early || this.bowBlock()) return null; this.shoot([this.p.x, this.p.z], [h.beast.x, h.beast.z], hit);
    if (hit) this.huntWon(); else { this.huntFlee(); h.back = this.D.hunt.bow.back; this.banner(this.huntText('missed')); } return hit;
  },
  // ---- the take
  huntWon() { const h = this.hunt, b = h.beast; this.stop(); h.phase = 'walk'; h.at = 0; b.v = 0; this.p.path = this.here.grid.find(this.p.x, this.p.z, (x, z) => far(x, z, b.x, b.z) < 1.1, (x, z) => far(x, z, b.x, b.z)).path; this.emit('change'); },
  /** Everything the visit holds, by the same rule that pays for every other node. */
  huntPay() { const h = this.hunt, e = h.e; let n = 0; const own = h.how === 'falcon' ? this.D.falcon.game[h.beast.kind] : null; while (this.gatherTick(e, own) && n++ < 9); this.hunt = null; this.p.path = []; if (h.how === 'snare' && this.nodes[e.id]?.left > 0) delete this.s.snares[e.id]; if (this.nodes[e.id]?.left > 0) this.banner(own ? this.falconText('took') : this.huntText('took_' + h.how)); this.emit('change'); },
  tickHunt(dt) {
    const h = this.hunt; if (!h || this.talk) return; if (this.fight || this.cave || this.feast) return this.huntEnd(); const H = this.D.hunt, W = H.wait, p = this.p, b = h.beast; if (h.phase !== 'walk' && this.huntFar() > W.leave) return this.huntEnd();
    if (h.out > 0) { b.v = 5; b.x += Math.cos(b.dir) * 5 * dt; b.z += Math.sin(b.dir) * 5 * dt; if ((h.out -= dt) <= 0) { h.out = 0; b.on = false; b.v = 0; } }
    if (h.phase === 'walk') { if (h.bird) this.falconWing(dt); h.at += dt; if (!p.path.length || h.at > 8) { p.dir = Math.atan2(b.z - p.z, b.x - p.x); this.huntPay(); } return; }
    if (h.bird) return this.tickFalcon(dt);
    if (h.phase === 'runs') { // the run with new tracks is the one to set it on; an old one costs only the walk
      const N = H.snare, i = N.runs[h.id].findIndex(q => far(p.x, p.z, ...q) < N.reach); if (i < 0 || h.old.includes(i)) return; if (i !== h.fresh) { h.old.push(i); this.banner(this.huntText('wrong')); return this.emit('change'); }
      this.stop(); h.phase = 'set'; h.at = 0; return this.emit('change');
    }
    if (h.phase === 'set') { if (p.moving) { h.phase = 'runs'; return this.emit('change'); } if ((h.at += dt) < H.snare.set) return; if (this.remove('snare')) { this.s.snares[h.id] = { run: h.fresh, at: this.now() }; this.banner(this.huntText('snare_set')); } return this.huntEnd(); }
    if (h.phase === 'stand') {
      h.stir = Math.max(0, Math.min(1, h.stir + dt * (p.moving ? W.rise * this.runPace() : -W.fall))); const bad = this.huntPlace(), full = h.full || h.stir >= 1; h.full = false; if (p.moving || bad !== 'wind') h.told = false; else if (!h.told) { h.told = true; this.banner(this.huntText('wind')); }
      if (h.out) return;
      if (b.on && (full || bad)) { if (full) { this.banner(this.huntText('gone')); this.s.flags.startled = true; } return this.huntFlee(); }
      if (!b.on) { if (bad || p.moving || h.stir > W.calm) return; const R = H.trails[h.id].routes.map(P => [Math.min(...P.map((q, i) => i > 4 && i < 10 ? 99 : far(...q, p.x, p.z))), P]).sort((x, y) => y[0] - x[0]); h.walk = this.huntWalk(R[0][1]); h.at = 0; h.missed = false; b.on = true; }
      h.at += dt * W.pace; if (!h.missed && h.at > h.walk.pass + W.window * W.pace) { h.missed = true; this.banner(this.huntText('passed')); } if (h.at >= h.walk.len) { h.at -= h.walk.len; h.missed = false; }
      [b.x, b.z, b.dir] = this.huntAlong(h.walk, h.at); b.v = W.pace; return;
    }
    if (h.phase === 'sign') {
      const T = h.track, at = q => far(p.x, p.z, ...q) < H.bow.reach; if (!h.tried && at(T.false[h.step])) { h.tried = true; this.banner(this.huntText('wrong')); this.emit('change'); }
      if (at(T.signs[h.step])) { h.step++; h.tried = false; if (h.step === 3) { this.stop(); h.phase = 'aim'; [b.x, b.z] = T.at; b.dir = Math.atan2(b.z - p.z, b.x - p.x) + 1.4; b.on = true; p.dir = b.dir - 1.4; } this.emit('change'); } return;
    }
    if (h.draw >= 0 && (p.moving || (h.draw += dt) > H.bow.tire)) h.draw = -1; if (h.out) return; if (!b.on && (h.back -= dt) <= 0) { [b.x, b.z] = h.track.at; b.dir = Math.atan2(b.z - p.z, b.x - p.x) + 1.4; b.on = true; }
    if (far(p.x, p.z, ...h.track.signs[2]) > 3) { h.phase = 'sign'; h.step = 2; b.on = false; h.draw = -1; this.emit('change'); }
  },
  /** Things said once about hunting, when nothing of a quest's own is waiting. */
  huntTalk(npc, first) {
    const f = this.s.flags, own = this.owns('hunting_bow'), once = (k, ok) => { if (!ok || f['said_' + k]) return false; f['said_' + k] = true; this.say(this.linesOf('hunt_' + k)); return true; };
    if (first) return npc === 'salim' && once('startled', f.startled && this.stageOf('hunters_lesson')?.on === 'gather:raw_meat'); if (npc === 'salim') return once('salim_bow', !own && this.isDone('hunters_lesson'));
    if (npc === 'omar') return once('omar', !own && f.zabiha); if (npc === 'bilal') return once('bilal', !own && f.zabiha && this.level('Carpentry') >= this.D.recipes.workbench_hunting_bow.level); return false;
  },
};
