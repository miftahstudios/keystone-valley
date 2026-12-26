// The falcon: the falconer's four lessons, one for each condition of training; the player's own falcon, its name, its perch and its
// daily feeding; and hunting with it in the Deep Forest. Nothing rolls: every flight, look and crossing is read from web/falcon.json.
// A lesson and a hunt are both a `hunt` with a `bird` in it, and one key does everything: send, call, call off, take, feed.
const QUEST = 'falcon_training', GLOVE = 1.35, far = (a, b, c, d) => Math.hypot(a - c, b - d), cap = t => t && t[0].toUpperCase() + t.slice(1);
export const newFalcon = () => ({ stage: 0, name: '', fed: 0, perch: false });
export const falconRules = {
  /** One of the falcon's own texts, with its name in it. */
  falconText(k) { return cap(this.linesOf('falcon_' + k).map(l => l[1]).join(' ').replaceAll('{falcon}', this.falconName())); },
  falconName() { return this.s.falcon.name || this.D.lines.falcon_unnamed[0][1]; },
  falconOwned() { return this.s.falcon.stage === 5; },
  falconUnnamed() { return this.falconOwned() && !this.s.falcon.name; },
  /** On the player's glove, and not on its perch at home. */
  falconHere() { return this.falconOwned() && !this.s.falcon.perch; },
  nameFalcon(t) { const n = String(t || '').replace(/[<>{}[\]\p{C}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 18).trim(); if (!n || !this.falconOwned()) return false; this.s.falcon.name = n; this.emit('change'); this.autosave(); return true; },
  /** The last lesson is behind it: from here on it is the player's, trained, and it has eaten today. */
  falconJoins() { Object.assign(this.s.falcon, { stage: 5, fed: this.s.day, perch: false }); this.walk(); },

  // ---------------------------------------------------------------- keeping it
  falconFed() { return !this.falconOwned() || this.s.falcon.fed === this.s.day; },
  /** By hand, once a day. A day without it makes the right moments shorter, and that is all it ever costs. */
  feedFalcon(there = this.falconHere()) {
    if (!this.falconOwned()) return false; const meat = this.D.falcon.feeds.find(k => this.count(k)), no = !there ? 'at_home' : this.falconFed() ? 'fed_already' : !meat ? 'no_meat' : ''; if (no) { this.banner(this.falconText(no)); return false; }
    this.remove(meat); this.s.falcon.fed = this.s.day; this.banner(this.falconText('fed')); this.emit('change'); this.autosave(); return true;
  },
  perchFalcon() { const f = this.s.falcon; if (!this.falconOwned()) return; f.perch = !f.perch; this.emit('change'); this.autosave(); },
  /** Why it cannot hunt just now, or nothing. */
  falconBlock() { return this.falconOwned() && !this.falconHere() ? this.falconText('at_home') : ''; },
  /** How much longer than written each right moment is: with Hunting, and shorter on a day it has not been fed. */
  falconEase() { const F = this.D.falcon; return (1 + F.ease * Math.min(99, this.level('Hunting')) / 99) * (this.falconFed() ? 1 : F.hungry); },
  falconGame(id) { const F = this.D.falcon, n = ['trail_1', 'trail_2', 'trail_3'].indexOf(id); return n < 0 ? '' : { h: 'hare', f: 'fowl' }[F.crosses[(this.s.day - 1) % 7][(Math.floor(this.s.clock / 180) + n) % 8]]; },

  // ---------------------------------------------------------------- the lessons
  falconTalk() {
    const st = this.stageOf(QUEST), id = st?.id; if (!this.D.falcon.runs[id]) return false; const e = this.world.byId.falconer;
    if (e.in || e.way || far(e.x, e.z, ...e.home) > 5) { this.say(this.linesOf('falcon_away')); return true; } this.say(this.linesOf('falcon_teach_' + id), {}, () => this.startLesson(id)); return true;
  },
  startLesson(id) { const e = this.world.byId.falconer, F = this.D.falcon; this.stop(); this.hunt = { ...this.falconry(e), how: 'train', lesson: id, run: F.runs[id], turns: this.s.day % F.turns.length }; this.falconStep(); },
  falconry(e) { return { id: e.id, e, i: 0, phase: 'wait', t: 0, looks: 0, step: 0, stir: 0, wind: [0, 0], draw: -1, out: 0, at: 0, old: [], beast: { kind: 'hare', x: e.x, z: e.z, dir: 0, v: 0, on: false }, bird: { x: this.p.x, z: this.p.z, y: GLOVE, dir: this.p.dir, v: 0, on: 'glove' }, leg: null }; },
  /** The next thing the lesson asks for. */
  falconStep() {
    const h = this.hunt, k = h.run[h.i]; h.leg = null; h.t = 0; h.good = h.wrong = h.turned = false; h.beast.on = false; h.bird.on = 'glove'; if (k === 'catch') this.falconCover(); else { h.phase = 'wait'; if (k === 'heed') h.wrong = this.D.falcon.turns[h.turns++ % this.D.falcon.turns.length] === '1'; } this.emit('change');
  },
  /** A mistake: the same thing again, or in the fourth lesson the whole row. */
  falconSlip(k) { const h = this.hunt, row = h.lesson === 'steady'; this.banner(this.falconText(k) + (row ? ' ' + this.falconText('run_broken') : '')); h.good = false; if (row) h.i = -1; this.falconHome(); },
  falconHome() { const h = this.hunt; h.phase = 'back'; h.t = 0; this.falconFly('glove'); this.emit('change'); },
  /** Back on the glove: on to what comes next, or the lesson is done. */
  falconBack() {
    const h = this.hunt; if (h.i < 0) h.i = 0; else if (h.good && ++h.i >= h.run.length) { const id = h.lesson; this.hunt = null; this.s.falcon.stage = ['ruling', 'sent', 'heeds', 'untouched', 'steady'].indexOf(id); this.talkNpc = 'falconer'; this.event('falcon:' + id); if (this.D.lines['falcon_good_' + id]) this.say(this.linesOf('falcon_good_' + id)); this.emit('change'); this.autosave(); return; }
    this.falconStep();
  },

  // ---------------------------------------------------------------- the game crossing open ground
  startFalcon(id) { const e = this.world.byId[id]; this.hunt = { ...this.falconry(e), how: 'falcon', run: null }; this.hunt.beast.kind = this.falconGame(id); this.falconCover(true); this.emit('change'); return true; },
  falconCover(first) { const h = this.hunt, F = this.D.falcon; h.phase = 'cover'; h.t = 0; h.wait = first === undefined ? F.hunt.first : first ? F.hunt.first : F.hunt.again; h.beast.on = false; h.beast.v = 0; },
  /** The way it crosses: across the camp's yard in a lesson, or the walk of the trail that starts farther from the player. */
  falconRoute() {
    const h = this.hunt, F = this.D.falcon; if (h.how === 'train') { const P = F.yard.route, w = this.huntWalk(P); return { ...w, len: w.L[P.length - 1], pass: w.L[F.yard.open], from: 0 }; }
    const P = this.D.hunt.trails[h.id].routes.map(P => [Math.min(...P.map((q, i) => i > 4 && i < 10 ? 99 : far(...q, this.p.x, this.p.z))), P]).sort((a, b) => b[0] - a[0])[0][1], w = this.huntWalk(P); return { ...w, from: w.pass - F.hunt.start };
  },
  /** Seconds until it is in the middle of the open; below nothing once it has gone by. */
  falconIn() { const h = this.hunt; return (h.walk.pass - h.at) / this.D.falcon.pace[h.beast.kind]; },

  // ---------------------------------------------------------------- the one key
  /** What the key would do now, what the panel says, and whether this is the right moment for it. */
  falconCue() {
    const h = this.hunt, is = (act, say, now = false) => ({ act, say, now }); if (!h?.bird) return is('', ''); const M = this.D.falcon.moments, k = this.falconEase();
    if (h.phase === 'wait') return is('send', 'ready', true); if (h.phase === 'out') return h.run[h.i] !== 'heed' ? is('', 'fly') : h.turned ? is('off', 'turn', true) : is('off', 'true');
    if (h.phase === 'sit') { const now = h.t >= h.look && h.t <= h.look + M.look * k; return is('call', now ? 'look' : 'sit', now); }
    if (h.phase === 'cover') { const now = h.beast.on && !h.out && Math.abs(this.falconIn()) <= M.open * k; return is('send', now ? 'open' : 'cover', now); }
    if (h.phase === 'take') return is('take', 'held', true); if (h.phase === 'feed') return is('feed', 'hand', true); return is('', h.phase === 'walk' ? '' : 'fly');
  },
  falconPress() {
    const h = this.hunt, F = this.D.falcon, c = this.falconCue(); if (!c.act) return false; const k = h.run?.[h.i];
    if (h.phase === 'wait') { const to = k === 'near' ? 'near' : 'far', [x, z, y] = F.marks[to]; h.phase = 'out'; h.t = 0; if (k === 'heed') { const u = .5; this.falconFly([h.bird.x + (x - h.bird.x) * u, h.bird.z + (z - h.bird.z) * u, 2.6], F.speed * .55); } else this.falconFly([x, z, y]); }
    else if (h.phase === 'out') { if (!c.now) { this.falconSlip('heeds_true'); return false; } h.good = true; this.falconHome(); }
    else if (h.phase === 'cover') { if (!h.beast.on || h.out) return false; if (!c.now) { this.falconBolt('release_early'); return false; } h.phase = 'chase'; h.t = 0; this.falconFly('game', F.strike); }
    else if (h.phase === 'sit') { if (!c.now) { this.banner(this.falconText('sent_early')); h.look = h.t + F.again; return false; } if (h.how === 'falcon') { this.falconFly('glove'); this.huntWon(); return true; } h.good = true; this.falconHome(); }
    else if (h.phase === 'take') { h.phase = 'feed'; h.t = 0; h.beast.on = false; }
    else if (h.phase === 'feed') { h.good = true; this.give({ [F.game.hare.item]: 1 }); this.banner(this.falconText('slaughter')); this.falconHome(); }
    this.emit('change'); return true;
  },
  /** The game is gone back into cover: only that chance is lost, and in the fourth lesson the row. */
  falconBolt(k) { const h = this.hunt; this.huntFlee(); if (h.lesson === 'steady') return this.falconSlip(k); this.banner(this.falconText(k)); this.falconCover(false); h.beast.on = true; this.emit('change'); },

  // ---------------------------------------------------------------- in the air
  /** A flight from where it is to a place, the glove or the game. The glove and the game may move meanwhile. */
  falconFly(to, speed = this.D.falcon.speed) { const h = this.hunt, b = h.bird, q = this.falconAim(to); h.leg = { to, from: [b.x, b.z, b.y], t: 0, T: Math.max(.55, far(b.x, b.z, q[0], q[1]) / speed) }; b.on = 'air'; },
  falconAim(to) { const h = this.hunt; return to === 'glove' ? [this.p.x, this.p.z, GLOVE] : to === 'feet' ? [this.p.x + Math.cos(h.side) * 1.1, this.p.z + Math.sin(h.side) * 1.1, .12] : to === 'game' ? [h.beast.x, h.beast.z, h.beast.kind === 'fowl' ? .9 : .15] : to; },
  falconWing(dt) {
    const h = this.hunt, b = h.bird, L = h.leg; if (!L) { if (b.on === 'glove') { b.x = this.p.x; b.z = this.p.z; b.y = GLOVE; b.dir = this.p.dir; } b.v = 0; return false; }
    L.t += dt; const u = Math.min(1, L.t / L.T), q = this.falconAim(L.to), x = L.from[0] + (q[0] - L.from[0]) * u, z = L.from[1] + (q[1] - L.from[1]) * u; if (far(x, z, b.x, b.z) > 1e-4) b.dir = Math.atan2(z - b.z, x - b.x); b.v = far(x, z, b.x, b.z) / dt; b.x = x; b.z = z; b.y = L.from[2] + (q[2] - L.from[2]) * u + Math.sin(Math.PI * u) * (L.to === 'game' ? 1.1 : .7); if (u < 1) return false; h.leg = null; b.on = L.to === 'glove' ? 'glove' : 'still'; return true;
  },
  tickFalcon(dt) {
    const h = this.hunt, F = this.D.falcon, b = h.beast, M = F.moments, k = this.falconEase(); h.t += dt; const there = this.falconWing(dt);
    if (h.phase === 'out' && there) {
      if (h.run[h.i] !== 'heed') { h.phase = 'sit'; h.t = 0; h.look = F.looks[h.looks++ % F.looks.length]; } else if (!h.half) { h.half = true; h.turned = h.wrong; const q = F.marks[h.wrong ? 'wrong' : 'far']; this.falconFly(q); h.leg.T = M.turn * (h.wrong ? k : 1); } else { h.half = false; if (h.wrong) this.falconSlip('heeds_late'); else { h.good = true; this.falconHome(); } } this.emit('change');
    } else if (h.phase === 'back') { h.half = false; if (there) this.falconBack(); }
    else if (h.phase === 'sit') { if (h.t > h.look + M.look * k) { this.banner(this.falconText('sent_late')); h.look = h.t + F.again; } }
    else if (h.phase === 'cover') {
      if (h.out) return; if (!b.on) { if ((h.wait -= dt) > 0) return; h.walk = this.falconRoute(); h.at = h.walk.from; b.on = true; } h.at += dt * F.pace[b.kind]; [b.x, b.z, b.dir] = this.huntAlong(h.walk, h.at); b.v = F.pace[b.kind]; if (this.falconIn() < -M.open * k) this.falconBolt('release_late');
    } else if (h.phase === 'chase') {
      if (!there) { h.at += dt * F.pace[b.kind] * .8; [b.x, b.z, b.dir] = this.huntAlong(h.walk, h.at); return; } b.v = 0; h.t = 0;
      if (h.how === 'falcon') { h.bird.y = .15; h.phase = 'sit'; h.look = F.hunt.look[b.kind]; } else { h.phase = 'bring'; h.side = Math.atan2(b.z - this.p.z, b.x - this.p.x); this.falconFly('feet'); } this.emit('change');
    } else if (h.phase === 'bring') { const q = h.bird; b.x = q.x; b.z = q.z; b.dir = q.dir; if (there) { h.phase = 'take'; h.t = 0; this.stop(); this.p.dir = h.side; this.emit('change'); } }
    else if ((h.phase === 'take' || h.phase === 'feed') && h.t > M[h.phase] * k) { b.on = false; this.falconSlip('take_late'); }
  },
};
