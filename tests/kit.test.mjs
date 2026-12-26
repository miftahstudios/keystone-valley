import test from 'node:test'; import assert from 'node:assert/strict';
import { D, newGame, raw } from './load.mjs'; import { migrate } from '../src/core/save.js'; import { virtualTable } from '../src/core/kit.js';
const fresh = (cls = 'student') => { const g = newGame(); g.start({ name: 'T', cls, look: { gender: 'girl' } }); while (g.talk) g.next(); return g; };
test("virtual levels carry the owner's own curve on; the table and the cap do not change", () => {
  const again = virtualTable([0, 0]); for (let l = 2; l < D.xp.length; l++) assert.equal(again[l], D.xp[l], 'level ' + l); assert.deepEqual(D.xpv.slice(0, D.xp.length), D.xp);
  const g = fresh(); g.s.xp.Mining = D.xpv[104]; assert.equal(g.level('Mining'), 99); assert.equal(g.virtual('Mining'), 104); assert.equal(g.shownProgress('Mining', false).level, 99); assert.equal(g.shownProgress('Mining', true).level, 104); g.gain('Mining', 1000); assert.equal(g.s.xp.Mining, D.xpv[104] + 1000);
});
test('the tool roll: tools never take a pack slot, cannot be banked, and still work, sell and count', () => {
  const g = fresh(); g.add('starter_axe'); g.give({ copper_axe: 1 }); assert.ok(g.s.inv.every(x => !x)); assert.equal(g.count('copper_axe'), 1); assert.equal(g.bestTool('axe'), 'copper_axe'); g.depositAll(); assert.equal(g.count('copper_axe'), 1); assert.equal(g.s.bank.copper_axe, undefined); assert.ok(g.remove('copper_axe')); assert.equal(g.bestTool('axe'), 'starter_axe');
});
test('a version 2 save: its tools move into the roll and nothing else moves', () => {
  const g = fresh(), s = g.save(); s.v = 2; delete s.roll; delete s.presets; delete s.daily; delete s.marks; s.inv[0] = ['logs', 9]; s.inv[3] = ['iron_axe', 1]; s.bank = { iron_axe: 1, steel_pickaxe: 2, stone: 4 }; const m = migrate(s, D); assert.deepEqual(m.roll, { iron_axe: 2, steel_pickaxe: 2 }); assert.deepEqual(m.inv[0], ['logs', 9]); assert.equal(m.inv[3], null); assert.deepEqual(m.bank, { stone: 4 }); const h = newGame(); h.load(s); assert.equal(h.count('iron_axe'), 2); assert.deepEqual(h.s.marks, []);
});
test('bank presets: a first guess, then whatever the player keeps; nothing is ever lost', () => {
  const g = fresh(); g.toBank('bread', 20); g.toBank('iron_ore', 50); g.add('house_key'); g.add('wool', 3); g.usePreset('road'); assert.equal(g.count('bread'), 12); assert.equal(g.count('wool'), 0); assert.equal(g.s.bank.wool, 3); assert.equal(g.count('house_key'), 1); g.usePreset('forge'); assert.equal(g.count('iron_ore'), 28); assert.equal(g.have('bread'), 20);
  g.depositAll(); g.withdraw('wool', 2); g.keepPreset('road'); g.withdraw('bread', 5); g.usePreset('road'); assert.equal(g.count('wool'), 2); assert.equal(g.count('bread'), 0);
});
test('every skill has at least three ways to train it', () => {
  const T = Object.fromEntries(D.skills.map(s => [s, new Set()])), W = newGame().world, put = (s, x) => T[s].add(x), here = k => W.ents.some(e => e.kind === k);
  for (const [k, n] of Object.entries(D.nodes)) if (here(k)) put(n.skill, k); for (const r of Object.values(D.recipes)) if (here(r.at)) put(r.skill, r.out); for (const [k, a] of Object.entries(D.web.animals)) if (here(k)) put('Animal Care', k); for (const c of D.cook) put('Cooking', c[1]);
  put('Farming', 'wheat'); for (const w of Object.values(D.board.work)) put('Construction', w.item); put('Construction', 'works'); put('Trading', 'shops'); put('Trading', 'caravans'); if (here('order_desk')) put('Trading', 'orders'); put('Cartography', 'survey'); put('Cartography', 'bearings'); put('Scholarship', 'study'); put('Scholarship', 'marks');
  for (const s of ['Attack', 'Strength', 'Defence']) for (const c of ['caravan', 'node', 'wave']) put(s, c); for (const s of D.skills) assert.ok(T[s].size >= 3, `${s}: ${[...T[s]]}`);
});
test('the new methods: levels hold, daily things are daily, and every yield is fixed', () => {
  const g = fresh(), e = id => g.world.byId[id]; g.s.quests.first_harvest.state = 'done'; g.s.quests.first_catch.state = 'done'; assert.match(g.gatherBlock(e('olive_1')), /Farming 20/); g.s.xp.Farming = D.xp[20]; assert.equal(g.gatherBlock(e('olive_1')), ''); assert.match(g.gatherBlock(e('desert_trail_1')), /zabiha/); g.s.flags.zabiha = true; g.s.xp.Hunting = D.xp[35];
  const r = g.s.rng; g.act = null; for (let i = 0; i < 2; i++) g.gatherTick(e('desert_trail_1')); assert.equal(g.s.rng, r, 'nothing was rolled'); assert.equal(g.count('raw_meat'), 2); assert.equal(g.count('pelt'), 1);
  g.readMark(e('mark_valley')); const x = g.s.xp.Scholarship; g.readMark(e('mark_valley')); assert.equal(g.s.xp.Scholarship, x); g.readMark(e('mark_forest')); assert.equal(g.s.marks.length, 1);
  g.add('planks', 30); assert.ok(g.fillOrder('planks')); assert.ok(!g.fillOrder('planks')); g.s.day++; assert.ok(g.fillOrder('planks')); assert.equal(g.s.coins, 300);
  g.s.flags.cartography = true; g.survey(e('survey_oasis_w')); const c = g.s.xp.Cartography; g.survey(e('survey_oasis_w')); assert.equal(g.s.xp.Cartography, c); g.s.day++; g.survey(e('survey_oasis_w')); const paid = g.s.xp.Cartography - c; assert.ok(paid > 0); g.survey(e('survey_oasis_w')); assert.equal(g.s.xp.Cartography, c + paid);
});
