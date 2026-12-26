// Combat improvements: the steady hold, the heavy hold, the brace, the foes' heavy presses and their warnings, and the captain's drills.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { D, newGame, quietRoads } from './load.mjs';
const M = D.roads.moves, BEAT = D.roads.hold_every, STEP = .02;
const fresh = ({ level = 1, weapon } = {}) => { const g = quietRoads(newGame()); g.start({ name: 'T', cls: 'student', look: { gender: 'girl' } }); while (g.talk) g.next(); for (const k of ['port', 'pass', 'oasis', 'forest']) g.s.gates[k] = true; for (const k of D.skills) g.s.xp[k] = D.xp[level]; if (weapon) g.s.worn.weapon = weapon; if (weapon === 'hunting_bow') { g.s.worn.ammo = 'arrow'; g.s.ammo = 99; } g.refreshWorld(); g.walk(); return g; };
/** A fight with even rolls: every ordinary hold takes nine nerve at level 1, every ordinary press costs 3.5 Resolve. */
const face = (kind = 'raider', o = {}) => { const g = fresh(o); g.rnd = () => .5; g.startFight(Array(o.n || 1).fill(kind), 'node', { node: 'old_oak_1', nerve: o.nerve || 9000, every: o.every }); g.fight.t = 0; g.hits = []; g.presses = []; g.on('hit', h => g.hits.push(h)); g.on('pressed', n => g.presses.push(n)); return g; };
const run = (g, sec, each) => { for (let i = 0, n = Math.round(sec / STEP); i < n && g.fight; i++) { g.s.resolve = 100; each?.(); g.tick(STEP); } };
/** Keep the foes from pressing, for the parts that are only about the player's own rhythm. */
const calm = g => { g.fight.every = 1e9; return g; };
const last = g => g.hits.at(-1), near = (a, b, why) => assert.ok(Math.abs(a - b) < 1e-6, `${why || ''} ${a} is not ${b}`);

test('the numbers are the ones the owner approved', () => {
  assert.equal(M.window, .15); assert.equal(M.steady, 1.25); assert.equal(M.heavy, 1.75); assert.equal(M.open, 2); assert.equal(M.brace, .5); assert.equal(M.breath, .8); assert.equal(M.foe_heavy, 2); assert.equal(BEAT, .8);
});
test('a hold on the beat is steady and takes a quarter more; one well after it is the ordinary hold', () => {
  const g = calm(face()); g.hold(); assert.equal(last(g).n, 9); assert.ok(!last(g).steady, 'the first hold has no beat before it'); run(g, BEAT); g.hold(); assert.ok(last(g).steady); assert.equal(last(g).n, Math.round(9 * 1.25));
  run(g, BEAT + .14); g.hold(); assert.ok(last(g).steady, 'up to 150 ms late'); run(g, BEAT + .2); g.hold(); assert.ok(!last(g).steady); assert.equal(last(g).n, 9);
});
test('a tap a little early is kept and lands on the beat, so holds never come faster', () => {
  const g = calm(face()); g.hold(); run(g, BEAT - .1); const n = g.hits.length; assert.equal(g.hold(), null); assert.equal(g.hits.length, n, 'not yet'); run(g, .06); assert.equal(g.hits.length, n); run(g, .06); assert.equal(g.hits.length, n + 1); assert.ok(last(g).steady); assert.ok(g.fight.beat > BEAT - .1);
});
test('tapping fast keeps today\'s rhythm and never earns a steady hold', () => {
  const g = calm(face()); let t = 0; run(g, 8, () => { if (t++ % 3 === 0) g.hold(); }); assert.ok(g.hits.length >= 10 && g.hits.length <= 11, String(g.hits.length)); assert.ok(g.hits.every(h => !h.steady && h.n === 9));
});
test('the second tap of a double tap does not spoil the next beat', () => { const g = calm(face()); g.hold(); run(g, .12); g.hold(); run(g, BEAT - .12); g.hold(); assert.ok(last(g).steady); });
test('a heavy hold takes one and three quarters, on the same beat, and a quarter more straight after a steady one', () => {
  const g = calm(face()); g.hold('heavy'); assert.equal(last(g).n, Math.round(9 * 1.75)); assert.ok(last(g).heavy); assert.ok(!g.ready()); run(g, BEAT); g.hold(); assert.ok(last(g).steady); run(g, BEAT); g.hold('heavy'); assert.equal(last(g).n, Math.round(9 * 1.75 * 1.25)); run(g, BEAT); g.hold('heavy'); assert.equal(last(g).n, Math.round(9 * 1.75), 'a heavy hold is not a steady one');
});
test('after a heavy hold a press costs double, until the next ordinary hold', () => {
  const g = face(); g.fight.every = 1; g.fight.t = 0; run(g, 1); near(g.presses.at(-1), 3.5); g.hold('heavy'); assert.ok(g.fight.open); run(g, 1); near(g.presses.at(-1), 7); run(g, .1); g.hold(); assert.ok(!g.fight.open); run(g, .9); near(g.presses.at(-1), 3.5);
  g.hold('heavy'); assert.ok(g.fight.open); g.brace(); assert.ok(g.fight.open, 'a brace does not close it'); g.fight.t = .5; run(g, .5); near(g.presses.at(-1), g.presses.length % 4 ? 3.5 : 7);
});
test('a brace halves one press, costs one whole hold whenever it is taken, and is over in a breath', () => {
  const g = face(); g.hold(); run(g, .3); near(g.fight.beat, BEAT - .3); assert.ok(g.brace()); near(g.fight.beat, 2 * BEAT - .3); assert.equal(g.brace(), false, 'not twice at once'); g.fight.t = 1.2; run(g, .4); near(g.presses.at(-1), 1.75); g.fight.t = 1.4; run(g, .2); near(g.presses.at(-1), 3.5, 'only the next one');
  assert.ok(g.brace()); g.fight.t = 0; run(g, .9); assert.equal(g.fight.brace, 0); run(g, .7); near(g.presses.at(-1), 3.5);
  const c = calm(face()), n = f => { const q = calm(face()); let t = 0; run(q, 16, () => { q.hold(); f(q, t++); }); return q.hits.length; }; assert.ok(c); assert.ok(Math.abs(n(() => {}) - n((q, t) => { if (t % 200 === 50) q.brace(); }) - 4) <= 1, 'four braces, four holds');
});
test('each kind of foe has its own fixed pattern of heavy presses, the same every time', () => {
  const pat = (k, n) => { const g = face(k, { n }); run(g, 1.6 * 15 + .1); return g.presses.slice(0, 15).map(p => p > 5 ? 'H' : '.').join(''); };
  assert.equal(pat('raider'), '...H...H...H...'); assert.equal(pat('enforcer', 2), '..H..H..H..H..H'); assert.equal(pat('wolf', 3), '...HH...HH...HH'); assert.equal(pat('boar'), 'H....H....H....'); assert.equal(pat('raider', 3), pat('raider')); for (const k in D.combat.foes) assert.ok(M.pattern[k], k);
});
test('a heavy press is never unannounced: the warning stands for the whole breath before it, and at no other time', () => {
  for (const kind of Object.keys(D.combat.foes)) for (const every of [1.6, .8]) {
    const g = face(kind, { every }); let warned = 0, was = 0; g.on('pressed', n => { if (n > 5) assert.ok(warned >= .8 - STEP * 1.5, `${kind} ${every}: ${warned}`); else assert.equal(warned, 0, kind); warned = 0; });
    run(g, 20, () => { const w = g.warning(); if (w) { warned += STEP; assert.ok(w > 0 && w <= 1); } was = w; }); assert.ok(g.presses.length > 10); assert.ok(was !== undefined);
  }
});
test('bracing at the warning always comes in time, and bracing every heavy press costs what a fight cost before', () => {
  for (const kind of Object.keys(D.combat.foes)) { const g = face(kind); let late = 0; run(g, 1.6 * 30 + .1, () => { g.hold(); if (g.warning()) { late += STEP; if (late > .3) g.brace(); } else late = 0; }); const L = g.presses.slice(0, 30); near(L.reduce((a, b) => a + b), 30 * 3.5, kind); assert.ok(L.every(p => p < 3.6)); }
});
test('XP is paid on the ordinary part alone: a hold of any kind teaches what an ordinary one would, and so does a press', () => {
  const xp = f => { const g = calm(face()), a = g.s.xp.Attack, b = g.s.xp.Strength; f(g); return [g.s.xp.Attack - a, g.s.xp.Strength - b]; }, one = xp(g => g.hold()); assert.ok(one[0] > 0); assert.deepEqual(xp(g => g.hold('heavy')), one);
  const two = xp(g => { g.hold(); run(g, BEAT + .3); g.hold(); }); assert.deepEqual(xp(g => { g.hold(); run(g, BEAT); g.hold(); assert.ok(last(g).steady); }), two);
  const def = kind => { const g = face(kind, { level: 40 }), d = g.s.xp.Defence; run(g, 1.6 * 5 + .1); return g.s.xp.Defence - d; }; assert.ok(def('raider') > 0); assert.equal(def('wolf'), def('raider')); assert.equal(def('boar'), def('raider'));
});
test('a braced heavy press teaches what the hold it cost would have; an ordinary one, or one not braced, teaches no Attack', () => {
  const got = (n, brace) => { const g = face('enforcer', { level: 30 }), x = g.s.xp.Attack; g.fight.n = n; g.fight.t = 1.2; if (brace) g.brace(); run(g, .4); return g.s.xp.Attack - x; }, h = face('enforcer', { level: 30 }), y = h.s.xp.Attack; h.hold(); const one = h.s.xp.Attack - y;
  assert.ok(Math.abs(got(2, true) - one) <= one * .1, `${got(2, true)} for ${one}`); assert.equal(got(2, false), 0); assert.equal(got(0, true), 0);
});
test('the bow stays as it was: no steady and no heavy hold, an early tap does nothing, and a brace works', () => {
  const g = calm(face('raider', { weapon: 'hunting_bow' })); g.hold(); const one = last(g).n; run(g, BEAT); g.hold(); assert.ok(!last(g).steady); assert.equal(last(g).n, one); assert.equal(g.hold('heavy'), null); run(g, BEAT - .1); const n = g.hits.length; g.hold(); run(g, .2); assert.equal(g.hits.length, n); g.hold('heavy'); assert.equal(g.hits.length, n); assert.ok(g.brace());
});
test('nothing of it is left to chance, and nothing works outside a fight', () => {
  const g = fresh(); assert.equal(g.hold('heavy'), null); assert.equal(g.brace(), false); assert.equal(g.warning(), 0); for (const f of ['fight.js', 'road.js']) assert.ok(!/Math\.random/.test(fs.readFileSync(new URL('../src/core/' + f, import.meta.url), 'utf8')));
  const play = () => { const q = fresh(); q.s.rng = 77; q.startFight(['enforcer', 'enforcer'], 'node', { node: 'old_oak_1' }); let i = 0; while (q.fight && i++ < 4000) { q.s.resolve = 90; if (q.warning() > .5) q.brace(); q.hold(i % 3 ? 'hold' : 'heavy'); q.tick(.05); } return [i, q.s.xp.Attack, q.s.rng]; }; assert.deepEqual(play(), play());
});
test('an escort is unsettled no more by a heavy press than by an ordinary one', () => { const g = face('wolf'); g.s.walk = { nerve: 1000 }; run(g, 1.6 * 5 + .1); near(g.s.walk.nerve, 1000 - 5 * D.roads.walks.press); });

// ---------------------------------------------------------------- the captain's drills
const yard = (o = {}) => { const g = fresh(o); g.s.spar.taught = true; g.s.spar.met = true; g.s.clock = 600; g.placeAll(); const e = g.world.byId.captain; g.p.x = e.x + 1; g.p.z = e.z; return g; }, read = g => { const said = []; while (g.talk?.lines) { said.push(g.talk.lines[g.talk.i]); g.next(); } return said; };
const drill = (g, id) => { g.talkTo('captain'); read(g); const i = g.talk.choice.options.findIndex(x => x.value === id); assert.ok(i >= 0, id); g.choose(i); return read(g); };
test('the captain offers a drill for each of the three once the first lesson is done, and says his own words first', () => {
  const g = yard(); g.s.spar.taught = false; g.talkTo('captain'); read(g); assert.deepEqual(g.talk.choice.options.map(o => o.value), ['first', '']); g.choose(1);
  for (const id of ['beat', 'heavy', 'brace']) { const h = yard(), said = drill(h, id); assert.deepEqual(said, D.lines['spar_drill_' + id]); assert.ok(said.length); for (const [who, t] of said) { assert.equal(who, 'Captain Sulayman'); assert.doesNotMatch(t, /PLACEHOLDER/); } assert.equal(h.fight.context, 'spar'); assert.equal(h.fight.drill.move, id); }
});
const until = (g, each) => { let n = 0; while (g.fight && n++ < 6000) { each(n); g.tick(STEP); } return n * STEP; };
test('the steady drill: he does not press, and only steady holds move him', () => {
  const g = yard(); drill(g, 'beat'); const f = g.pressing()[0], r = g.s.resolve; g.hold(); assert.equal(f.nerve, f.max); let t = 0; until(g, () => { if (t < 4) { if (g.fight.since > .3) { g.hold(); t++; assert.equal(f.nerve, f.max); } } else if (g.ready()) g.hold(); }); assert.ok(!g.fight); assert.equal(f.nerve, 0); assert.ok(g.s.resolve >= r - .01);
});
test('the heavy drill: only heavy holds move him, and he presses plainly', () => { const g = yard(), P = []; g.on('pressed', n => P.push(n)); drill(g, 'heavy'); const f = g.pressing()[0]; g.hold(); assert.equal(f.nerve, f.max); let k = 0; until(g, () => { if (g.ready()) g.hold(k++ % 2 ? 'hold' : 'heavy'); assert.equal(g.warning(), 0); }); assert.equal(f.nerve, 0); assert.ok(P.length); });
test('the brace drill: every other press is heavy and announced, and only a braced one moves him', () => { const g = yard(); g.s.resolve = 100; drill(g, 'brace'); const f = g.pressing()[0]; until(g, () => { const w = g.warning(); if (g.hits === undefined && w > .3) { g.hits = 1; g.brace(); } if (!w) g.hits = undefined; if (g.ready() && !w) g.hold(); }); assert.equal(f.nerve, 0); });
test('a drill pays like any spar: half, under the same daily limit, and Resolve goes back to what it was', () => {
  const g = yard({ level: 30 }); g.s.resolve = 62; const x = g.s.xp.Attack; drill(g, 'heavy'); until(g, () => { if (g.ready()) g.hold(g.fight.open ? 'hold' : 'heavy'); }); const got = g.s.xp.Attack - x, one = 40 * D.roads.spar.share * D.combat.xp_attack_per_nerve * g.rate('Attack') * g.aptitude('Attack'); assert.ok(Math.abs(got - one) < 4, `${got} for ${one}`); assert.ok(g.s.resolve > 60 && g.s.resolve <= 62.1); read(g);
  g.s.spar.nerve = g.s.spar.guard = D.roads.spar.cap; const y = g.s.xp.Attack; drill(g, 'heavy'); until(g, () => { if (g.ready()) g.hold(g.fight.open ? 'hold' : 'heavy'); }); assert.equal(g.s.xp.Attack, y);
});
test('a drill for the staff is not begun with a bow in hand', () => { const g = yard({ weapon: 'hunting_bow' }), N = []; g.on('note', t => N.push(t)); drill(g, 'heavy'); assert.equal(g.fight, null); assert.match(N.join(), /bow/i); drill(g, 'brace'); assert.ok(g.fight); });
