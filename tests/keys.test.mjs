// Key bindings: what is shipped, what a player may change, and what can never happen: two actions on one key, or an action with none.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ACTIONS, shipped, clean, kept, find, bind, plain, allowed, label, clashes } from '../src/ui/keys.js';
const live = Object.fromEntries(ACTIONS.map(a => [a.id, a.live])), meet = (a, b) => [...live[a]].some(c => live[b].includes(c));
/** No two actions that can be pressed at the same moment share a key, and every place for a key holds one. */
const sound = m => { const L = Object.entries(m).flatMap(([id, k]) => k.map(c => [id, c])); for (const [id, c] of L) assert.ok(c, `${id} has no key`); L.forEach(([a, c], i) => L.slice(i + 1).forEach(([b, d]) => assert.ok(c !== d || a !== b && !meet(a, b), `${a} and ${b} both on ${c}`))); };

test('the shipped keys are the ones the game has always had, by their place on the keyboard', () => {
  const m = shipped(); sound(m); const want = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', run: 'KeyX', use: 'KeyF', choose: 'KeyC', pick: 'KeyG', inv: 'Digit1', equip: 'Digit2', skills: 'Digit3', quests: 'Digit4', journal: 'Digit5', map: 'KeyM', letters: 'KeyL', photo: 'KeyP', see: 'KeyV', walls: 'KeyB', turnL: 'KeyQ', turnR: 'KeyE', raise: 'KeyR', lower: 'KeyT', closer: 'Equal', further: 'Minus', pause: 'Escape', hold: 'Space', heavy: 'KeyE', brace: 'KeyQ', next: 'Space', take: 'Space', spin: 'KeyR', put: 'Enter' };
  for (const [id, c] of Object.entries(want)) assert.equal(m[id]?.[0], c, id); assert.equal(m.up[1], 'ArrowUp'); assert.equal(m.turnL[1], 'ArrowLeft'); assert.equal(m.raise[1], 'PageUp'); assert.equal(m.next[1], 'Enter');
});
test('a key means what it means where the player is', () => {
  const m = shipped(); assert.equal(find(m, 'W', 'KeyE'), 'turnR'); assert.equal(find(m, 'F', 'KeyE'), 'heavy'); assert.equal(find(m, 'T', 'Space'), 'next'); assert.equal(find(m, 'F', 'Space'), 'hold'); assert.equal(find(m, 'H', 'Space'), 'take'); assert.equal(find(m, 'H', 'KeyW'), 'up'); assert.equal(find(m, 'P', 'ArrowUp'), 'pushU'); assert.equal(find(m, 'P', 'KeyW'), undefined); assert.equal(find(m, 'C', 'KeyF'), 'camLow'); for (const w of 'WHTFPC') assert.equal(find(m, w, 'Escape'), 'pause', w);
});
test('the number pad does the work of the row above the letters, until its own keys are given work', () => {
  const m = shipped(); assert.equal(find(m, 'W', 'Numpad1'), 'inv'); assert.equal(find(m, 'T', 'NumpadEnter'), 'next'); assert.equal(find(m, 'W', 'NumpadAdd'), 'closer'); const r = bind(m, 'use', 0, 'Numpad1'); assert.ok(r.map); assert.equal(find(r.map, 'W', 'Numpad1'), 'use'); assert.equal(find(r.map, 'W', 'Digit1'), 'inv'); assert.equal(plain('Numpad7'), 'Digit7');
});
test('a free key is taken at once; the old one is free again', () => {
  const m = shipped(), r = bind(m, 'use', 0, 'KeyH'); assert.equal(r.map.use[0], 'KeyH'); assert.equal(find(r.map, 'W', 'KeyF'), undefined); assert.equal(find(r.map, 'C', 'KeyF'), 'camLow'); sound(r.map); assert.equal(m.use[0], 'KeyF', 'the map it was asked of is left as it was');
});
test('a key that has work already is not taken silently: it says whose it is, and offers to change the two over', () => {
  const m = shipped(), r = bind(m, 'use', 0, 'KeyM'); assert.equal(r.map, undefined); assert.deepEqual(r.clash.map(c => c.id), ['map']); assert.equal(r.swap.use[0], 'KeyM'); assert.equal(r.swap.map[0], 'KeyF'); sound(r.swap);
});
test('two actions that can never be pressed at the same moment may share a key, as the shipped ones do', () => { const r = bind(shipped(), 'heavy', 0, 'KeyM'); assert.ok(r.map); sound(r.map); });
test('changing over is offered only where it leaves no two on one key', () => {
  const r = bind(shipped(), 'heavy', 0, 'KeyX'); assert.deepEqual(r.clash.map(c => c.id), ['run']); assert.equal(r.swap, null, 'E would then both run and turn the view');
});
test('the number keys choose a reply in a talk, so an action that is live there cannot have one', () => { const r = bind(shipped(), 'run', 0, 'Digit8'); assert.equal(r.map, undefined); assert.equal(r.swap, null); assert.equal(r.clash[0].id, 'reply'); assert.ok(bind(shipped(), 'use', 0, 'Digit8').map); });
test('the two keys of one action change places without a word', () => { const r = bind(shipped(), 'up', 0, 'ArrowUp'); assert.deepEqual(r.map.up, ['ArrowUp', 'KeyW']); });
test('keys that belong to the browser or the computer cannot be given', () => { for (const c of ['Tab', 'F5', 'ControlLeft', 'AltRight', 'MetaLeft', 'CapsLock', '', undefined, 'AudioVolumeUp']) assert.equal(allowed(c), false, String(c)); for (const c of ['KeyA', 'ShiftLeft', 'Space', 'Escape', 'Slash', 'Numpad0', 'ArrowLeft', 'Backquote', 'IntlBackslash']) assert.equal(allowed(c), true, c); });
test('only what was changed is kept, and it comes back the same', () => { const m = bind(shipped(), 'use', 0, 'KeyH').map, k = JSON.parse(JSON.stringify(kept(m))); assert.deepEqual(k, { use: ['KeyH'] }); assert.deepEqual(clean(k), m); assert.deepEqual(kept(shipped()), {}); });
test('kept keys that make no sense give the shipped ones back', () => {
  for (const bad of [null, 'x', 7, [], { use: 'KeyH' }, { use: [7] }, { use: ['Tab'] }, { use: [] }, { nobody: ['KeyH'] }, { use: ['KeyM'] }]) assert.deepEqual(clean(bad), shipped(), JSON.stringify(bad));
});
test('any run of changes, taken as offered, leaves every action with a key of its own', () => {
  let m = shipped(), r = 7; const rnd = n => (r = (r * 1103515245 + 12345) % 2147483648) % n, codes = ['KeyW', 'KeyE', 'KeyQ', 'Space', 'Enter', 'Escape', 'ArrowUp', 'ArrowLeft', 'Digit1', 'Digit9', 'KeyX', 'KeyB', 'KeyF', 'KeyP', 'ShiftLeft', 'Slash', 'KeyU', 'Minus']; let done = 0;
  for (let i = 0; i < 4000; i++) { const a = ACTIONS[rnd(ACTIONS.length)], q = bind(m, a.id, rnd(a.keys.length), codes[rnd(codes.length)]), next = q.map || q.swap; if (next) { m = next; done++; } sound(m); assert.deepEqual(clean(JSON.parse(JSON.stringify(kept(m)))), m); } assert.ok(done > 1000);
});
test('a key is called what is printed on it, where the browser can say', () => { assert.equal(label('KeyW'), 'W'); assert.equal(label('KeyW', { KeyW: 'z' }), 'Z'); assert.equal(label('Digit1'), '1'); assert.equal(label('Escape'), 'Esc'); assert.equal(label('ArrowUp'), '↑'); assert.equal(label('PageDown'), 'Page Down'); assert.equal(label('ShiftLeft'), 'Left Shift'); assert.equal(label('Numpad4'), 'Num 4'); assert.equal(label('Minus'), '-'); });
test('every action says what it does, and stands under a heading', () => { for (const a of ACTIONS) { assert.ok(a.name && a.group, a.id); } assert.equal(new Set(ACTIONS.map(a => a.id)).size, ACTIONS.length); assert.deepEqual(clashes(shipped(), 'use', 0, 'KeyH'), []); });
