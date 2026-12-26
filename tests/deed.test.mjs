// The action F would do, shown by the key over the Resolve bar and by the round button: one place decides it, and these tests hold all three to it.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { D, newGame, quietRoads } from './load.mjs';
import { near, deed, says, signOf, BARE, Deed } from '../src/ui/deed.js'; import { SIGN } from '../src/ui/chrome.js';
const code = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), begin = () => { const g = quietRoads(newGame()); g.start({ name: 'T', cls: 'craftsman', look: { gender: 'girl' } }); g.talk = null; for (const k of Object.keys(D.gates)) g.s.gates[k] = true; g.s.flags.town_open = true; g.refreshWorld(); return g; };
const stand = (g, e, d = .6) => { g.p.x = e.x; g.p.z = e.z + e.hz + d; g.walk(); };
/** What F chose before there was anything to show it, word for word as it stood in ui.js: the closest thing within five metres that can do more than be looked at. */
const before = g => (g.cave ? g.cave.ents : [...g.world.ents, ...g.homeEnts()]).filter(e => g.present(e) && !(e.room && e.room !== g.room()) && !(g.nodes[e.id]?.left > 0) && g.verbs(e).some(v => v.verb !== 'examine')).map(e => [g.gap(e, g.p.x, g.p.z), e]).filter(([d]) => d < 5).sort((a, b) => a[0] - b[0]).map(([, e]) => e);

test('what is close enough to use is what it always was, in the same order, all over the valley', () => {
  const g = begin(); let some = 0; for (let i = 0; i < 700; i++) { const e = g.world.ents[(i * 37) % g.world.ents.length]; g.p.x = e.x + (i % 7) - 3; g.p.z = e.z + (i % 5) - 2; const a = near(g).map(e => e.id), b = before(g).map(e => e.id); assert.deepEqual(a, b); if (a.length) some++; } assert.ok(some > 300);
  g.goDown?.(); if (g.cave) for (const e of g.cave.ents) { g.p.x = e.x; g.p.z = e.z; assert.deepEqual(near(g).map(e => e.id), before(g).map(e => e.id)); }
});
test('the deed is the first verb of the closest thing, with the words the game already has', () => {
  const g = begin(), tree = g.world.ents.find(e => e.kind === 'tree' && g.present(e)); stand(g, tree, .2); let d = deed(g); assert.equal(d.e, near(g)[0]); assert.equal(d.verb, g.verbs(d.e)[0].verb); assert.equal(d.says, says(g.verbs(d.e)[0], d.e));
  const e = { name: 'Old oak' }; assert.equal(says({ verb: 'gather', label: 'Chop' }, e), 'Chop: Old oak'); assert.equal(says({ verb: 'talk', label: 'Talk to' }, { name: 'Captain Sulayman' }), 'Talk to Captain Sulayman'); assert.equal(says({ verb: 'bank', label: 'Open' }, { name: 'Bank chest' }), 'Open: Bank chest');
});
test('it changes when the closest thing changes, and is nothing when nothing is close', () => {
  const g = begin(), a = g.world.ents.find(e => e.kind === 'bank' && g.present(e) && !e.room), b = g.world.ents.find(e => e.kind === 'board'); stand(g, a, .1); const one = deed(g); stand(g, b, .1); const two = deed(g); assert.equal(two.e, before(g)[0]); assert.notEqual(one.e, two.e); g.p.x = 9999; g.p.z = 9999; assert.equal(deed(g), null);
});
test('a thing that has been used up is passed over at once', () => { const g = begin(), t = g.world.ents.find(e => e.kind === 'tree' && g.present(e)); stand(g, t, .1); g.p.x = t.x; g.p.z = t.z; assert.equal(deed(g).e, t); g.nodes[t.id] = { left: 9 }; assert.notEqual(deed(g)?.e, t); });
test('while it is being done, pressing again would do nothing, and it says so', () => { const g = begin(), t = g.world.ents.find(e => e.kind === 'tree' && g.present(e)); g.p.x = t.x; g.p.z = t.z; assert.equal(deed(g).under, false); g.act = { id: t.id, verb: 'gather' }; assert.equal(deed(g).under, true); assert.equal(g.interact(t.id), true); g.act = { id: 'other', verb: 'gather' }; assert.equal(deed(g).under, false); });
test('every kind of deed has a picture the game already has, or is on the list of those with none', () => {
  const g = begin(), bare = new Set(); for (const e of [...g.world.ents]) { const v = g.verbs(e)[0]; if (!v || v.verb === 'examine') continue; const s = signOf(g, v, e); if (!s) { bare.add(v.verb); continue; } if (s.item) assert.ok(D.items[s.item], `${v.verb} ${s.item}`); else assert.ok(SIGN[s.sign], `${v.verb} ${s.sign}`); } for (const v of bare) assert.ok(BARE.includes(v), v + ' has no picture and is not on the list');
  for (const [verb, kind, want] of [['gather', 'tree', 'starter_axe'], ['gather', 'rock', 'starter_pickaxe'], ['gather', 'fish_spot', 'raw_fish'], ['gather', 'herb', 'herbs']]) assert.equal(signOf(g, { verb }, { kind }).item, want); assert.equal(signOf(g, { verb: 'gather' }, { kind: 'game_trail' }).sign, 'hunt'); assert.equal(signOf(g, { verb: 'talk' }, {}).sign, 'talk'); assert.equal(signOf(g, { verb: 'bank' }, {}).sign, 'bank');
});
test('the key, the line and the button all ask the same place, and there is no other', () => {
  const ui = code('src/ui/ui.js'), own = code('src/ui/deed.js'); assert.match(ui, /if \(a === 'use'\) this\.nearest\(\);/); assert.match(ui, /nearest\(\) \{[^\n]*deed\(this\.g\)[^\n]*g\.interact\(/); assert.match(ui, /nearby\(\) \{ return near\(this\.g\); \}/); assert.match(own, /this\.ui\.nearest\(\)/); assert.equal((own.match(/interact\(/g) || []).length, 0, 'the button does nothing of its own'); assert.match(ui, /says\(/); assert.equal((ui.match(/\$\{v\.label\}: \$\{e\.name\}/g) || []).length, 0, 'the hint under the mouse uses the same words');
});
/** A stand-in for an element that counts what is written to it. */
const el = () => { const o = { writes: 0, cls: new Set(), at: {}, on: {} }; const set = k => ({ set(v) { this.writes++; o['_' + k] = v; }, get() { return o['_' + k]; } }); for (const k of ['innerHTML', 'hidden']) Object.defineProperty(o, k, set(k)); o.setAttribute = (k, v) => { o.writes++; o.at[k] = v; }; o.classList = { toggle: (c, on) => { o.writes++; on ? o.cls.add(c) : o.cls.delete(c); } }; o.addEventListener = (k, f) => { o.on[k] = f; }; return o; };
const stage = g => { const ui = { g, playing: true, win: null, photo: { on: false }, scene: {}, sleeping: false, keys: { name: () => ui.cap }, cap: 'F', did: 0, nearest() { this.did++; }, unstick() { } }, line = el(), knob = el(), d = new Deed(ui, line, knob, () => ''); return { ui, line, knob, d }; };
test('the line shows the key of the moment, and nothing is written while nothing changes', () => {
  const g = begin(), b = g.world.ents.find(e => e.kind === 'board'), { ui, line, d } = stage(g); stand(g, b, .1); d.tick(); assert.equal(line.hidden, false); assert.match(line.innerHTML, /<kbd>F<\/kbd>/); assert.ok(line.innerHTML.includes(deed(g).e.name)); const n = line.writes; for (let i = 0; i < 200; i++) d.tick(); assert.equal(line.writes, n); ui.cap = 'H'; d.tick(); assert.match(line.innerHTML, /<kbd>H<\/kbd>/);
  g.p.x = 9999; d.tick(); assert.equal(line.hidden, true); assert.equal(line.innerHTML, '', 'nothing old is left in it');
});
test('the button is there from the first touch on, stays in its place, and goes quiet when there is nothing to do', () => {
  const g = begin(), b = g.world.ents.find(e => e.kind === 'board'), { ui, line, knob, d } = stage(g); stand(g, b, .1); d.tick(); assert.equal(knob.hidden, true, 'a mouse alone never brings it'); d.by('mouse'); d.tick(); assert.equal(knob.hidden, true); d.by('touch'); d.tick(); assert.equal(knob.hidden, false); assert.equal(line.hidden, true, 'a thumb has no key to press'); assert.equal(knob.at['aria-label'], deed(g).says); assert.ok(!knob.cls.has('idle'));
  g.p.x = 9999; d.tick(); assert.equal(knob.hidden, false); assert.ok(knob.cls.has('idle')); assert.equal(knob.at['aria-disabled'], true); const n = knob.writes; for (let i = 0; i < 200; i++) d.tick(); assert.equal(knob.writes, n); d.by('mouse'); d.tick(); assert.equal(knob.hidden, false, 'it stays for the session'); stand(g, b, .1); d.tick(); assert.equal(line.hidden, false);
});
test('where the key does not act, neither does the button show', () => {
  const g = begin(), b = g.world.ents.find(e => e.kind === 'board'), { ui, line, knob, d } = stage(g); stand(g, b, .1); d.by('touch'); d.by('mouse'); const gone = () => { d.tick(); assert.equal(line.hidden, true); assert.equal(knob.hidden, true); }, back = () => { d.tick(); assert.equal(line.hidden, false); assert.equal(knob.hidden, false); }; back();
  g.talk = {}; gone(); g.talk = null; back(); ui.win = {}; gone(); ui.win = null; back(); ui.photo.on = true; gone(); ui.photo.on = false; ui.scene.placing = {}; gone(); ui.scene.placing = null; g.fight = {}; gone(); g.fight = null; back(); g.hunt = {}; gone(); g.hunt = null; ui.playing = false; gone();
});
test('a tap does it once, a thumb that slides off does not, and a second finger beside the stick can press it', () => {
  const g = begin(), b = g.world.ents.find(e => e.kind === 'board'), { ui, knob, d } = stage(g); stand(g, b, .1); d.by('touch'); d.tick(); let put = 0; ui.unstick = () => put++; const ev = (x, y, id = 1) => ({ clientX: x, clientY: y, pointerId: id, button: 0, detail: 1, preventDefault() { } });
  knob.on.pointerdown(ev(5, 5)); assert.equal(ui.did, 0); knob.on.pointerup(ev(7, 9)); assert.equal(ui.did, 1); assert.equal(put, 1, 'the thumb that walks is put down first, as the held keys are'); knob.on.click(ev(7, 9)); assert.equal(ui.did, 1, 'the click of the same tap is not a second press'); knob.on.pointerdown(ev(5, 5)); knob.on.pointerup(ev(80, 5)); assert.equal(ui.did, 1); knob.on.pointerdown(ev(5, 5)); knob.on.pointercancel(ev(5, 5)); knob.on.pointerup(ev(5, 5)); assert.equal(ui.did, 1);
  d.pressed = -1e9; knob.on.click({ ...ev(0, 0), detail: 0 }); assert.equal(ui.did, 2, 'a screen reader or the keyboard presses it too');
});
