// The ride in: the scripted opening, once for each new game. What it looks like is judged on the screen (tests/ride.mjs); here are its path, its clock, its end, and that it changes nothing.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { D, newGame } from './load.mjs'; import { Arrival } from '../src/core/arrival.js'; import { SAVE_VERSION } from '../src/core/save.js';
const WHO = { name: 'Amina', cls: 'ranger', look: { gender: 'girl', skin: 4, hijab_style: 'khimar' }, bg: 'fisher' }, fresh = () => { const g = newGame(); g.start(JSON.parse(JSON.stringify(WHO))); return g; }, STEP = .05;
const HOME = { yaw: 0, pitch: .66, dist: 14.5, h: 1.15 }, ride = () => fresh().rideIn(), each = (R, f) => { for (let t = 0; t <= R.secs + 1e-9; t += STEP) f(R.now(t), t); }, off = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

test('it lasts between 30 and 45 seconds, and is over when it says so', () => { const R = ride(); assert.ok(R.secs >= 30 && R.secs <= 45, String(R.secs)); assert.ok(!R.now(R.secs - .1).over); assert.ok(R.now(R.secs).over); });
test('the same moment is always the same picture, however the frames fall', () => {
  const a = ride(), b = ride(); for (let t = 0; t < 60; t += 1.7) a.now(t); for (const t of [0, 9.99, 14.2, 25, 28.4, 33]) { assert.deepEqual(a.now(t), b.now(t)); assert.deepEqual(a.cam(t, HOME), b.cam(t, HOME)); }
  for (const f of ['core/arrival.js', 'world3d/arrival.js', 'ui/arrival.js']) assert.ok(!/Math\.random|\.rnd\(|\.wander\(/.test(fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')), f);
});
test('the caravan keeps to the roads that are there: no water, no wall, nobody and no farm bed in its way', () => {
  const g = fresh(), R = g.rideIn(), W = g.world, beds = W.ents.filter(e => e.kind === 'plot'), folk = W.ents.filter(e => e.kind === 'npc' && g.present(e)); let far = 0;
  for (let t = 0; t < R.secs + R.after; t += STEP) { const n = R.now(t); for (const [who, q, by] of [['cart', n.cart, .2], ['donkey', n.beast, .2], ['driver', n.driver, .9]]) {
    assert.ok(W.roadDist(q.x, q.z) <= by, `${who} off the road at ${t.toFixed(1)}: ${q.x.toFixed(1)}, ${q.z.toFixed(1)}`); assert.ok(!W.isWater(q.x, q.z), who + ' in the water'); assert.ok(!W.grid.blocked(q.x, q.z), `${who} blocked at ${t.toFixed(1)}: ${q.x.toFixed(1)}, ${q.z.toFixed(1)}`);
    for (const e of beds) assert.ok(Math.abs(e.x - q.x) > e.hx + .6 || Math.abs(e.z - q.z) > e.hz + .6, e.id); for (const e of folk) assert.ok(Math.hypot(e.x - q.x, e.z - q.z) > 1.4, e.id); far = Math.max(far, Math.hypot(q.x - g.p.x, q.z - g.p.z)); } }
  assert.ok(far > 20);
});
test('nothing jumps: the cart, the donkey, the driver and the player all move at the pace of the road', () => {
  const R = ride(); let was = null; each(R, (n, t) => { if (was) for (const k of ['cart', 'beast', 'driver', 'me']) { const v = Math.hypot(n[k].x - was[k].x, n[k].z - was[k].z) / STEP; assert.ok(v < 2.9, `${k} at ${t.toFixed(2)}: ${v.toFixed(2)} m/s`); if (k !== 'me') assert.ok(off(n[k].dir, was[k].dir) < .12, `${k} turns too fast at ${t.toFixed(2)}`); } was = n; });
});
test('the player rides seated on the cart until it stands still, then steps down', () => {
  const R = ride(); let down = 0; each(R, (n, t) => { const seat = Math.hypot(n.me.x - n.cart.x, n.me.z - n.cart.z); if (n.cart.v > 0 && t < R.stop) { assert.equal(n.me.sit, 1); assert.equal(n.me.up, 1); assert.ok(seat < 1.3); } else if (t < R.stop + .2) assert.equal(n.me.up, 1); if (t > R.stop) { assert.ok(n.me.sit <= (down || 1)); down = n.me.sit; } }); assert.equal(R.now(R.secs).me.sit, 0); assert.equal(R.now(R.secs).me.up, 0);
  assert.equal(R.now(R.stop).cart.v, 0); assert.ok(R.now(R.stop + 6).cart.v > 1, 'and the caravan goes on its way');
});
test('it ends where the game starts: the spot, the hour, and the camera of the game behind the player', () => {
  const g = fresh(), R = g.rideIn(), n = R.now(R.secs); assert.ok(Math.hypot(n.me.x - g.p.x, n.me.z - g.p.z) < 1e-9); assert.deepEqual([g.p.x, g.p.z], [3, 10]); assert.equal(n.me.v, 0); assert.equal(n.clock, D.world.start_minute);
  const c = R.cam(R.secs, HOME); assert.deepEqual([c.yaw, c.pitch, c.dist, c.h], [HOME.yaw, HOME.pitch, HOME.dist, HOME.h]); assert.ok(Math.hypot(c.at[0] - g.p.x, c.at[1] - g.p.z) < 1e-9); const back = Math.sin(c.yaw) * Math.cos(n.me.dir) + Math.cos(c.yaw) * Math.sin(n.me.dir); assert.ok(back < -.99, 'the camera stands behind');
});
test('the light only ever goes forward, from first light to the start of the day', () => { const R = ride(); let c = 0; each(R, n => { assert.ok(n.clock >= c - 1e-9); c = n.clock; }); assert.ok(R.now(0).clock < 375 && R.now(0).clock > 330); });
test('the camera cuts only between shots, and never while a shot runs', () => {
  for (const o of [{}, { tall: 1 }]) { const R = ride(); let was = null, shots = new Set(); each(R, (n, t) => { const c = R.cam(t, HOME, o), q = [c.at[0] + Math.sin(c.yaw) * Math.cos(c.pitch) * c.dist, c.h + Math.sin(c.pitch) * c.dist, c.at[1] + Math.cos(c.yaw) * Math.cos(c.pitch) * c.dist]; shots.add(n.shot); if (was && was.shot === n.shot) assert.ok(Math.hypot(q[0] - was.q[0], q[1] - was.q[1], q[2] - was.q[2]) < .45, `${n.shot} at ${t.toFixed(2)}`); was = { shot: n.shot, q }; }); assert.deepEqual([...shots], ['approach', 'alongside', 'arrival']); }
});
test('for someone who asked for less motion the camera stands still in every shot', () => { const R = ride(), seen = {}; each(R, (n, t) => { const c = R.cam(t, HOME, { still: true }), k = JSON.stringify(c); (seen[n.shot] ||= new Set()).add(k); }); assert.equal(seen.approach.size, 1); assert.equal(seen.alongside.size, 1); assert.ok(seen.arrival.size <= 2, 'and cuts once to the view of the game'); });
test('it plays once for a new game, and never for a save: neither a new one, nor one from before there was a ride', () => {
  const g = fresh(); assert.ok(g.rideIn() instanceof Arrival); assert.equal(g.rideIn(), null, 'only once'); const h = newGame(); h.load(JSON.parse(JSON.stringify(g.save()))); assert.equal(h.rideIn(), null);
  const old = fresh().save(); assert.ok(!old.flags.ride_in); assert.equal(old.v, SAVE_VERSION); const k = newGame(); k.load(old); assert.equal(k.rideIn(), null); g.start(WHO); assert.ok(g.rideIn(), 'and a second new game has its own');
});
test('it changes nothing else: after the ride the game is the one that starts today', () => {
  const g = fresh(), plain = fresh(), R = g.rideIn(); each(R, (n, t) => R.cam(t, HOME)); const a = g.save(), b = plain.save(); assert.equal(a.flags.ride_in, true); delete a.flags.ride_in; assert.deepEqual(a, b); assert.deepEqual(g.talk.lines, plain.talk.lines); assert.equal(g.talk.i, 0); assert.equal(g.cart, null); assert.deepEqual([g.p.x, g.p.z], [plain.p.x, plain.p.z]); assert.deepEqual(g.world.ents.map(e => [e.x, e.z]), plain.world.ents.map(e => [e.x, e.z]));
});
test('the driver is of the player\'s own gender, as everyone who travels with the player is, and says nothing', () => { for (const [gender, style] of [['girl', 'dress'], ['boy', 'robe']]) { const g = newGame(); g.start({ ...WHO, look: { gender } }); const L = g.rideIn().driver; assert.equal(L.style, style); if (gender === 'girl') assert.ok(L.hijab); } assert.ok(!/\bname\b|\blines\b|say/.test(JSON.stringify(D.arrival.driver))); });
test('the player on the cart is the one the game itself draws: nothing in the ride makes a figure of the player', () => { const src = fs.readFileSync(new URL('../src/world3d/arrival.js', import.meta.url), 'utf8'); assert.equal(src.match(/new Person\(/g).length, 1, 'the driver, and nobody else'); assert.match(src, /\.me\(\)/); assert.ok(!/playerLook|dressedLook|\.s\.look/.test(src)); });
