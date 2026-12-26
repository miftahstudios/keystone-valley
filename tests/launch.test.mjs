// The launch audit's fixes: the combat beat, the time played, the clock that waits for the story, the version, and the marks that do the work of a colour.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { D, newGame, quietRoads } from './load.mjs'; import { Played } from '../src/core/played.js'; import { VERSION } from '../src/version.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const begin = () => { const g = quietRoads(newGame()); g.start({ name: 'T', cls: 'guard', look: { gender: 'girl' } }); g.talk = null; return g; };
/** One fight, with the same decisions taken at the same moments of its own rhythm. `slow` is how much longer everything takes in real seconds. */
function fought(slow, script, set = () => { }) {
  const g = begin(), log = []; g.tempo = slow; g.s.xp.Attack = g.s.xp.Defence = 9000; g.s.resolve = g.cap; set(g); g.on('hit', h => log.push(['hit', h.n, !!h.steady, !!h.heavy])).on('pressed', n => log.push(['press', Math.round(n * 1e6)])).on('fight', on => log.push(['fight', on]));
  g.startFight(['raider', 'enforcer'], 'caravan', { nerve: 220, guard: 20 }); let n = 0, real = 0; const dt = .025 * slow; while (g.fight && n < 8000) { const t = n * .025; for (const [every, off, act] of script) if (n && Math.abs((t - off) / every - Math.round((t - off) / every)) < 1e-9 && t >= off) g.fight && (act === 'brace' ? g.brace() : g.hold(act)); if (!g.fight) break; g.tick(dt); real += dt; n++; }
  return { log, real, xp: ['Attack', 'Strength', 'Defence'].map(k => Math.round(g.s.xp[k] * 1e6)), resolve: Math.round(g.s.resolve * 1e6), clock: Math.round(g.s.clock * 1e3) };
}
const FIGHTS = { 'steady holds': [[.8, 0, 'hold']], 'holds a little late': [[.95, .1, 'hold']], 'tapping fast': [[.3, 0, 'hold']], 'heavy, then ordinary': [[1.6, 0, 'heavy'], [1.6, .8, 'hold']], 'holds and braces': [[.8, 0, 'hold'], [4.8, 3.2, 'brace']] };
for (const [name, script] of Object.entries(FIGHTS)) test(`the slower beat is the same fight, half as long again: ${name}`, () => {
  const a = fought(1, script), b = fought(1.5, script); assert.ok(a.log.length > 6); assert.deepEqual(b.log, a.log); assert.deepEqual(b.xp, a.xp); assert.equal(b.resolve, a.resolve); assert.ok(Math.abs(b.real / a.real - 1.5) < 1e-6);
});
test('tea lasts as many presses on either beat', () => { const tea = g => { g.s.tea = 9; g.s.resolve = g.cap; }; const a = fought(1, FIGHTS['holds a little late'], tea), b = fought(1.5, FIGHTS['holds a little late'], tea); assert.deepEqual(b.log, a.log); assert.equal(b.resolve, a.resolve); });
test('the beat is the one the fight began with; a change waits for the next', () => { const g = begin(); g.startFight(['raider'], 'caravan'); g.tempo = 1.5; assert.equal(g.fight.slow, 1); g.endFight('held'); g.startFight(['raider'], 'caravan'); assert.equal(g.fight.slow, 1.5); assert.equal(newGame().tempo, 1, 'standard unless it is asked for'); });
test('the captain teaches on the beat the player has chosen', () => { const g = begin(); g.tempo = 1.5; g.startFight(['raider'], 'spar', { nerve: 40, who: 'captain' }); assert.equal(g.fight.slow, 1.5); });
test('the beat is a setting, not part of a save', () => { const g = begin(); g.tempo = 1.5; assert.equal(JSON.stringify(g.save()).includes('tempo'), false); });

test('the time played is real time, however slowly the pictures come', () => {
  const p = new Played(); let sum = 0; for (let t = 0; t <= 60000; t += 1000) sum += p.step(t, true); assert.equal(Math.round(sum), 60, 'one picture a second, and still a whole minute');
});
test('the front page and the pause menu do not count, and nor does what was slept through', () => {
  const p = new Played(); p.step(0, false); assert.equal(p.step(500, false), 0); assert.equal(p.step(1000, true), 0, 'the time before it began'); assert.equal(p.step(1500, true), .5); assert.equal(p.step(2500, false), 0); assert.equal(p.step(3000, true), 0); assert.equal(p.step(3003000, true), 5, 'a computer that slept'); p.away(); assert.equal(p.step(3009000, true), 0, 'a page that was out of sight');
});
test('the page counts for itself, and the count is not doubled', () => { const g = begin(); g.tick(1); assert.equal(g.s.played, 1); g.timed = true; g.tick(1); assert.equal(g.s.played, 1); g.spent(2.5); assert.equal(g.s.played, 3.5); });

test('the clock stands still while the opening pages are up, and goes on after them', () => {
  const g = quietRoads(newGame()); g.start({ name: 'T', cls: 'guard', look: { gender: 'girl' } }); const c = g.s.clock; assert.ok(g.talk); for (let i = 0; i < 200; i++) g.tick(.1); assert.equal(g.s.clock, c); while (g.talk) g.next(); g.tick(1); assert.ok(g.s.clock > c);
});
test('ordinary talk does not stop the clock', () => { const g = begin(), c = g.s.clock; g.say(['One.', 'Two.']); g.tick(1); assert.ok(g.s.clock > c); });
test('an evening call and the feast hold the clock too, being told in pages', () => {
  const g = begin(), sc = D.people.scenes[0]; g.evenings = () => [sc]; const c = g.s.clock; let over = false; assert.notEqual(g.evening(() => over = true), false); assert.ok(g.talk); g.tick(5); assert.equal(g.s.clock, c); let n = 0; while (g.talk && n++ < 200) g.talk.choice ? g.choose(0) : g.next(); assert.ok(over); g.tick(1); assert.ok(g.s.clock > c);
  const h = begin(), d = h.s.clock; h.feast = true; h.say(['The feast.']); h.tick(5); assert.equal(h.s.clock, d);
});

test('one version, in the credits and where a machine can read it', () => { assert.match(VERSION, /^\d+\.\d+\.\d+$/); assert.equal(JSON.parse(read('package.json')).version, VERSION); });
test('the drawing library is whole: its second file is asked for by its first', () => { assert.match(read('vendor/three/three.module.js'), /from '\.\/three\.core\.js'/); assert.ok(fs.existsSync(path.join(root, 'vendor/three/three.core.js'))); assert.match(read('vendor/three/LICENSE'), /MIT License/); });
test('the credits carry the licence word for word', async () => { const { LICENCE, credits } = await import('../src/ui/credits.js'); assert.equal(LICENCE, read('vendor/three/LICENSE').replace(/\r\n/g, '\n').trim()); for (const w of ['Keystone Valley', 'Miftah Studios', 'three.js', 'MIT', VERSION]) assert.ok(credits.includes(w), w); });
test('no two makes of one thing are told apart by colour alone: each picture carries its place on the ladder', async () => {
  const { rank } = await import('../src/ui/rank.js'), I = Object.values(D.items), sets = {}; for (const i of I) { const k = i.tier ? 'gear:' + i.slot : /_(axe|pickaxe|ore|bar)$/.exec(i.id)?.[1]; if (k) (sets[k] ||= []).push(i); }
  assert.ok(Object.keys(sets).length >= 11); for (const [k, L] of Object.entries(sets)) { const r = L.map(i => rank(D, i)); assert.equal(new Set(r).size, L.length, `${k}: ${L.map((i, n) => i.id + ' ' + r[n]).join(', ')}`); assert.ok(r.every(n => n >= 1 && n <= 6), k); } assert.equal(rank(D, D.items.bread), 0);
  for (const t of D.equip.tiers) assert.equal(rank(D, D.items[t.id + '_body']), D.equip.tiers.indexOf(t) + 1);
});
test('the gold mark and the green flag differ in more than their colours, and stay far apart to eyes with deuteranopia', async () => {
  const { deutan, far } = await import('./sight.mjs'), flag = read('src/world3d/scene.js').match(/k\.use\('cloth', hex\('(#[0-9a-f]{6})'\)\); k\.jit = 0; k\.wave/)[1], gold = read('src/world3d/goal.js').match(/GOLD = lit\('(#[0-9a-f]{6})'/)[1]; assert.ok(far(deutan(flag), deutan(gold)) > 25, String(far(deutan(flag), deutan(gold))));
});
test('what is short is marked, not only coloured, whichever contrast is chosen', () => { const css = read('css/game.css').split('\n').filter(l => !l.startsWith('.contrast')).join('\n'); assert.match(css, /\.bad:not\(:empty\)::before[^}]*content:"\\2717/); assert.match(css, /\.need b:not\(\.bad\)::before[^}]*content:"\\2713/); });
test('a guard shows how hard it is by a count of bars, and the cistern map by shapes, not by colour alone', async () => {
  const { tone } = await import('../src/ui/chrome.js'), T = [1, .8, .5, .1].map(tone); assert.deepEqual(new Set(T.map(t => t.fill)).size, new Set(T.map(t => t.bars)).size); assert.ok(T.every((t, i) => t.bars >= 1 && t.bars <= 4 && (!i || t.bars >= T[i - 1].bars)));
  assert.match(read('src/world3d/scene.js'), /look\.bars/); const p = read('src/ui/panels.js'); for (const w of ['Gold squares: works to mend.', 'Green triangles: marks to read.', 'Orange stripes: roofs that drop stone.']) assert.ok(p.includes(w), w);
});
