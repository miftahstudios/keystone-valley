// The interface's own rules: what can be pinned, which panels stand side by side, how a foe's guard is coloured, what closes. The page itself is tried by tests/touch.mjs and tests/pictures.mjs.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { D, newGame, quietRoads } from './load.mjs';
import { PINS } from '../src/core/pins.js'; import { sides, tone, glyph, SIGN } from '../src/ui/chrome.js'; import { head, panels, windows } from '../src/ui/panels.js';
const code = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), begin = () => { const g = quietRoads(newGame()); g.start({ name: 'T', cls: 'craftsman', look: { gender: 'girl' } }); g.talk = null; return g; }, take = (g, id) => { g.s.quests[id] = { state: 'active', stage: 0, n: 0 }; };

test('up to three things are pinned, from quests, region tasks and the Record, and each shows its own step', () => {
  const g = begin(), q = D.questOrder[0], r = D.record.find(a => g.goal(a.goal)[1] > 1); take(g, q); assert.deepEqual(g.pins(), []);
  assert.ok(g.pin('quest:' + q)); assert.ok(g.pin('record:' + r.id)); assert.ok(g.pin('task:valley:0:0')); assert.equal(PINS, 3); assert.equal(g.pins().length, 3);
  const [a, b, c] = g.pins(); assert.equal(a.title, D.quests[q].name); assert.equal(a.text, g.objective(q).text); assert.equal(b.title, r.name); assert.equal(b.text, r.text); assert.equal(b.count, g.goal(r.goal).join('/')); assert.equal(c.text, D.tasks.regions.valley.tiers[0][0].text);
  assert.equal(g.pin('task:valley:0:1'), false, 'a fourth is not taken'); assert.ok(g.isPinned('record:' + r.id)); g.pin('record:' + r.id); assert.ok(!g.isPinned('record:' + r.id), 'pressed again it comes off'); assert.ok(g.pin('task:valley:0:1'));
});
test('a pin follows its quest from step to step, and leaves when the thing is done', () => {
  const g = begin(), q = D.questOrder.find(k => D.quests[k].stages.length > 1); take(g, q); g.pin('quest:' + q); const was = g.pins()[0].text; g.s.quests[q].stage = 1; assert.notEqual(g.pins()[0].text, was); assert.equal(g.pins()[0].text, g.objective(q).text);
  g.pin('task:valley:0:0'); g.pin('record:' + D.record[0].id); g.s.quests[q].state = 'done'; g.s.tasks['valley:0:0'] = 1; g.s.record[D.record[0].id] = 1; const next = D.questOrder.find(k => k !== q); assert.deepEqual(g.pins(), []); take(g, next); assert.ok(g.pin('quest:' + next), 'what is done takes up no place'); assert.equal(g.s.pins.length, 1);
});
test('only what is open can be pinned, and nonsense is turned away', () => { const g = begin(); for (const k of ['quest:' + D.questOrder[5], 'quest:none', 'task:valley:0:99', 'task:moon:0:0', 'record:none', 'x', '']) assert.equal(g.pin(k), false, k); assert.deepEqual(g.s.pins, []); });
test('pins are saved, and a save from before them opens with none', () => {
  const g = begin(); g.pin('task:valley:0:0'); const h = quietRoads(newGame()); h.load(JSON.parse(JSON.stringify(g.save()))); assert.deepEqual(h.s.pins, ['task:valley:0:0']); const old = g.save(); delete old.pins; const o = quietRoads(newGame()); o.load(old); assert.deepEqual(o.s.pins, []); assert.deepEqual(o.pins(), []);
});
test('on a computer the pack and the skills stand side by side; everything else swaps, and on a phone all of it does', () => {
  assert.deepEqual(sides([], 'inv'), ['inv']); assert.deepEqual(sides(['inv'], 'skills'), ['inv', 'skills']); assert.deepEqual(sides(['skills'], 'inv'), ['skills', 'inv']); assert.deepEqual(sides(['inv', 'skills'], 'inv'), ['skills']); assert.deepEqual(sides(['inv', 'skills'], 'skills'), ['inv']);
  assert.deepEqual(sides(['inv', 'skills'], 'equip'), ['equip']); assert.deepEqual(sides(['quests'], 'inv'), ['inv']); assert.deepEqual(sides(['inv'], 'inv'), []); assert.deepEqual(sides(['inv'], 'skills', true), ['skills']); assert.deepEqual(sides(['skills'], 'skills', true), []); assert.deepEqual(sides(['inv', 'skills'], null), []);
});
test('a guard is green when every hold gets past it, then yellow, orange and red as the chance falls', () => { const at = c => tone(c).name; assert.deepEqual([1, .99, .75, .74, .5, .49, .2].map(at), ['green', 'yellow', 'yellow', 'orange', 'orange', 'red', 'red']); assert.equal(new Set([1, .8, .6, .3].map(c => tone(c).fill)).size, 4); });
test('every window has the one bar: a sign, its name, and a close button only where there is something to close', () => {
  assert.match(head('A name'), /class="head"/); assert.match(head('A name'), /data-act="close"/); assert.match(head('A name', 'closepanel', 'inv'), /data-act="closepanel" data-arg="inv"/); assert.doesNotMatch(head('A name', ''), /class="x"/);
  for (const k of [...Object.keys(windows), ...Object.keys(panels)]) assert.ok(SIGN[k], 'no sign for ' + k); for (const k of Object.keys(SIGN)) assert.match(glyph(k), /^<svg[^>]*>.+<\/svg>$/, k);
});
test('a finished region task, and a job from the board once paid, say so', () => {
  const g = begin(), out = []; g.on('taskdone', t => out.push(t)).on('event', e => out.push(e)); const q = D.tasks.regions.valley.tiers[0].find(t => t.goal[0] === 'level') || D.tasks.regions.valley.tiers[0][0]; g.met = t => t === q.goal; g.checkRecord(); assert.deepEqual(out.map(o => o.text), [q.text]); assert.equal(out[0].name, D.tasks.regions.valley.name);
  g.reward('A job', { coins: 5, xp: {} }, 'job'); assert.equal(out.at(-1).on, 'job');
});
test('the notice board has its icon only within reach of a board', () => { const g = begin(), b = g.world.ents.find(e => e.kind === 'board'); [g.p.x, g.p.z] = [3, 10]; assert.equal(g.boardHere(), null); const c = g.world.grid.nearestOpen(b.x, b.z + b.hz + .6); g.p.x = g.world.grid.px(c); g.p.z = g.world.grid.pz(c); assert.equal(g.boardHere(), b); g.cave = { ents: [] }; assert.equal(g.boardHere(), null); });
test('nothing in it is left to chance', () => { for (const f of ['src/core/pins.js', 'src/ui/chrome.js']) assert.doesNotMatch(code(f), /Math\.random|Date\.now/); });
