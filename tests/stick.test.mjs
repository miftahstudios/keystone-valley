// The thumb stick: how far a push goes, which way it points, and when it lets go. The touches themselves are tried on the real page by tests/touch.mjs.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { Stick, pace, REACH, REST, WAKE } from '../src/ui/stick.js';
test('a small push is a slow walk, a whole push is the whole pace, and it only ever rises between them', () => {
  assert.equal(pace(0), 0); assert.equal(pace(REST), 0); assert.ok(pace(REST + .5) > .15 && pace(REST + .5) < .25); assert.equal(pace(REACH), 1); assert.equal(pace(REACH * 5), 1);
  let was = 0; for (let d = REST + .5; d < REACH; d += .5) { const k = pace(d); assert.ok(k > was && k < 1); if (was) assert.ok(k - was < .03, 'a jump at ' + d); was = k; } assert.ok(pace(WAKE) < .4, 'it does not leap off when it wakes');
});
test('it points where the thumb went, up the screen being forward, and the knob stays inside its ring', () => {
  const s = new Stick(); s.begin(7, 100, 300); assert.ok(s.on); assert.equal(s.id, 7); s.move(100 + REACH, 300); assert.deepEqual([s.x, s.y, s.k], [1, 0, 1]); s.move(100, 300 - REACH); assert.deepEqual([s.x, s.y, s.k], [0, 1, 1]);
  s.move(100 + 300, 300 + 400); assert.ok(Math.abs(Math.hypot(s.kx, s.ky) - REACH) < 1e-9); assert.ok(Math.abs(s.x - .6) < 1e-9 && Math.abs(s.y + .8) < 1e-9); assert.equal(s.k, 1); assert.deepEqual([s.px, s.py], [400, 700], 'where the thumb really is, past the ring'); s.move(100, 300); assert.equal(s.k, 0); s.move(180, 300); s.drop(); assert.ok(!s.on); assert.equal(s.k, 0); assert.equal(s.id, 7, 'a thumb still down is still known'); s.move(100, 200); assert.equal(s.k, 0, 'but pushes nothing any more'); s.lift(); assert.equal(s.id, null);
});
test('nothing in it is left to chance', () => assert.doesNotMatch(fs.readFileSync(new URL('../src/ui/stick.js', import.meta.url), 'utf8'), /Math\.random|Date\.now/));
