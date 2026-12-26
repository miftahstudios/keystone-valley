import test from 'node:test'; import assert from 'node:assert/strict';
import { newGame } from './load.mjs';
const fresh = () => { const g = newGame(); g.start({ name: 'T', cls: 'student', look: { gender: 'girl' } }); while (g.talk) g.next(); return g; };
test('walking by keyboard goes at the walking pace, the way it is told, and stops when told', () => {
  const g = fresh(), x = g.p.x, z = g.p.z, all = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { g.p.x = x; g.p.z = z; const v = g.speed; g.steer(a, b); g.tick(.1); assert.ok(g.p.moving); const d = Math.hypot(g.p.x - x, g.p.z - z); g.steer(); const at = [g.p.x, g.p.z]; g.tick(.1); assert.deepEqual([g.p.x, g.p.z], at); return Math.abs(d - v * .1) < 1e-6; }); assert.ok(all.filter(Boolean).length >= 3);
});
test('it never walks into anything solid, in any direction, from anywhere it gets to', () => {
  const g = fresh(); let far = 0; const x0 = g.p.x, z0 = g.p.z; for (let i = 0; i < 400; i++) { const a = Math.sin(i * 1.7) * 1.2 + i * .06; for (let k = 0; k < 25; k++) { g.steer(Math.cos(a), Math.sin(a)); g.tick(.05); if (g.talk || g.fight) return assert.fail('stopped by something'); assert.ok(!g.here.grid.blocked(g.p.x, g.p.z)); } far = Math.max(far, Math.hypot(g.p.x - x0, g.p.z - z0)); } assert.ok(far > 8, 'went ' + far);
});
test('it takes over from work and from a walk already ordered, and does nothing during talk', () => {
  const g = fresh(); g.walkTo(g.p.x + 3, g.p.z + 3); g.act = { kind: 'gather' }; g.steer(1, 0); assert.equal(g.act, null); assert.equal(g.p.path.length, 0); g.steer(); g.talk = { lines: [['A', 'b']], i: 0 }; g.steer(1, 0); assert.equal(g.p.steer, null);
});
test('along a wall it slides, and it can always turn back from one', () => {
  const g = fresh(), G = g.here.grid; let walls = 0; for (let n = 0; n < 24; n++) { const a = n * Math.PI / 12; g.steer(Math.cos(a), Math.sin(a)); for (let k = 0; k < 400 && (g.steer(Math.cos(a), Math.sin(a)), g.tick(.05), g.p.moving); k++); if (g.talk) g.talk = null; if (g.p.moving) continue; walls++; const x = g.p.x, z = g.p.z; g.steer(-Math.cos(a), -Math.sin(a)); g.tick(.1); assert.ok(Math.hypot(g.p.x - x, g.p.z - z) > .05, `stuck at ${x},${z}`); assert.ok(!G.blocked(g.p.x, g.p.z)); } assert.ok(walls > 3, 'walls met ' + walls);
});
test('part of a push walks at that part of the pace, and a whole push at exactly the keyboard\'s pace', () => {
  const went = k => { const g = fresh(), x = g.p.x, z = g.p.z; g.steer(1, 0, k); g.tick(.1); return [Math.hypot(g.p.x - x, g.p.z - z), g.speed * .1]; };
  const g = fresh(), x = g.p.x, z = g.p.z; g.steer(1, 0); g.tick(.1); const keys = [g.p.x - x, g.p.z - z], h = fresh(); h.steer(1, 0, 1); h.tick(.1); assert.deepEqual([h.p.x - x, h.p.z - z], keys);
  for (const k of [.2, .5, .85]) { const [d, full] = went(k); assert.ok(Math.abs(d - full * k) < 1e-9, `${k}: ${d}`); } assert.ok(went(3)[0] <= went(1)[0], 'nothing pushes past the walking pace');
});
test('a push of nothing stands still, and holding a direction makes no new things every frame', () => {
  const g = fresh(); g.steer(1, 0, 0); assert.equal(g.p.steer, null); g.steer(1, 0, .5); const held = g.p.steer; g.steer(0, 1, .7); assert.equal(g.p.steer, held); assert.deepEqual([...held], [0, 1, .7]); g.steer(); assert.equal(g.p.steer, null);
});
