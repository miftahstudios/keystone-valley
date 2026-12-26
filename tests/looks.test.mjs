import test from 'node:test'; import assert from 'node:assert/strict';
import { D, newGame } from './load.mjs'; import { choices, outfit, randomLook, WHERE } from '../src/core/looks.js';
const fresh = (gender = 'girl') => { const g = newGame(); g.start({ name: 'T', cls: 'craftsman', look: { gender, skin: 2 } }); while (g.talk) g.next(); return g; };
test('six trades, each with starting clothes for both, and every piece is a real choice', () => {
  for (const cls of D.classOrder) for (const gender of ['girl', 'boy']) { const l = outfit(D, { gender, skin: 1 }, cls); assert.equal(l.skin, 1); for (const c of choices(D, l)) assert.ok(c.colour ? c.list.some(x => JSON.stringify(x.rgb) === JSON.stringify(c.value)) : c.list.some(x => x[0] === c.value), `${cls} ${gender} ${c.key}`); assert.ok(!Object.values(l).includes(undefined)); }
});
test("a man is never offered a women's colour, a woman's hair is never a choice", () => {
  for (let i = 0; i < 300; i++) { const b = randomLook(D, { gender: 'boy' }); for (const c of choices(D, b)) if (c.colour) assert.ok(!c.list.some(x => x.women_only)); const k = Object.keys(randomLook(D, { gender: 'girl' })); assert.ok(!k.includes('hair') && !k.includes('hair_style') && k.includes('hijab')); }
});
test('barber and tailor charge their fee once, do only their own work, and home is free with a wardrobe', () => {
  const g = fresh('boy'), hair = { ...g.s.look, hair_style: 'curls' }; assert.equal(g.setLook(hair, 'barber'), false); g.s.coins = 100; assert.equal(g.setLook({ ...hair, top_style: 'thobe' }, 'barber'), false); assert.equal(g.setLook(hair, 'barber'), true); assert.equal(g.s.coins, 60); assert.equal(g.s.look.hair_style, 'curls'); assert.equal(g.setLook(g.s.look, 'barber'), false); assert.equal(g.s.coins, 60);
  assert.equal(g.setLook({ ...g.s.look, gender: 'girl' }, 'tailor'), false); assert.equal(g.setLook({ ...g.s.look, top_style: 'silk' }, 'tailor'), false); assert.equal(g.setLook({ ...g.s.look, top_style: 'thobe' }, 'tailor'), true); assert.equal(g.s.coins, 0);
  assert.equal(g.setLook({ ...g.s.look, hands: 'gloves' }, 'home'), false); g.s.home.push({ item: 'wardrobe', x: 9, z: 4, t: 0 }); assert.equal(g.setLook({ ...g.s.look, hands: 'gloves' }, 'home'), true); assert.equal(g.s.look.hands, 'gloves'); assert.equal(g.verbs(g.homeEnts()[0])[0].verb, 'dress');
});
test('an old save without the newer choices keeps its look and can be changed', () => { const g = fresh(); g.s.look = { gender: 'girl' }; const h = newGame(); h.load(g.save()); assert.deepEqual(h.s.look, { gender: 'girl' }); h.s.coins = 60; assert.equal(h.setLook({ gender: 'girl', hijab_style: 'khimar' }, 'tailor'), true); });
test('the wardrobe can be made and stands within the house rules', () => { const r = Object.values(D.recipes).find(r => r.out === 'wardrobe'); assert.equal(r.at, 'workbench'); assert.ok(D.home.furniture.wardrobe.height < 1.3); assert.ok(WHERE.home.length === WHERE.barber.length + WHERE.tailor.length); });
test('what came later stands where nothing stood: the approved valley has not moved', async () => {
  const { World } = await import('../src/core/world.js'), old = new World({ ...D, late: [], homes: { ...D.homes, homes: Object.fromEntries(Object.entries(D.homes.homes).filter(([, h]) => !D.late.some(p => p.id === h.house))) } }), now = new World(D), gone = old.scatter.filter(a => !now.scatter.some(b => a.x === b.x && a.z === b.z)); for (const e of old.ents) { if (e.wild && gone.some(a => a.id === e.id)) continue; const n = now.byId[e.id]; assert.ok(n && n.x === e.x && n.z === e.z, e.id); } assert.equal(now.scatter.length, old.scatter.length - gone.length); assert.ok(gone.length < 6, `${gone.length} trees gave way`);
});
