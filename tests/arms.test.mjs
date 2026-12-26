// The ammunition slot, the weapons that take both hands, and the bow in a fight. The owner's equipment brief, part one.
import test from 'node:test'; import assert from 'node:assert/strict'; import { D, newGame } from './load.mjs'; import { SAVE_VERSION } from '../src/core/save.js';
const fresh = () => { const g = newGame(); g.start({ name: 'T', cls: 'craftsman', look: { gender: 'girl' } }); g.talk = null; for (const k of ['Attack', 'Strength', 'Defence']) g.s.xp[k] = D.xp[45]; g.walk(); g.said = []; g.on('banner', t => g.said.push(t)); return g; };
const put = (g, ...ids) => { for (const id of ids) { g.add(id); assert.ok(g.equip(id), id); } }, fill = g => { g.s.inv = g.s.inv.map(x => x || ['stone', D.maxStack]); };
/** A hold with the beat between holds already waited out. */
const strike = g => { if (g.fight) g.fight.beat = 0; return g.hold(); };
test('eleven slots; only arrows go in the ammunition slot, and there is one kind', () => { assert.equal(D.equip.slots.length, 11); assert.ok(D.equip.slots.includes('ammo')); assert.deepEqual(Object.values(D.items).filter(i => i.slot === 'ammo').map(i => i.id), ['arrow']); assert.deepEqual(Object.values(D.items).filter(i => i.bow).map(i => i.id), ['hunting_bow']); });
test('the whole stack goes on, tops up, and comes back as one stack', () => {
  const g = fresh(); g.add('arrow', 40); g.equip('arrow'); assert.equal(g.s.ammo, 40); assert.equal(g.count('arrow'), 0); g.add('arrow', 25); g.equip('arrow'); assert.equal(g.s.ammo, 65); g.unequip('ammo'); assert.equal(g.s.ammo, 0); assert.ok(!g.s.worn.ammo); assert.deepEqual(g.s.inv.filter(x => x?.[0] === 'arrow'), [['arrow', 65]]);
  g.equip('arrow'); g.add('arrow', 990); g.unequip('ammo'); assert.deepEqual(g.s.inv.filter(x => x?.[0] === 'arrow').map(x => x[1]).sort(), [65, 990], 'never split between two'); g.equip('arrow'); assert.equal(g.s.ammo, D.maxStack); assert.equal(g.count('arrow'), 56); assert.ok(!g.equip('arrow'));
  fill(g); g.s.inv = g.s.inv.map(x => x[0] === 'arrow' ? ['stone', 1] : x); g.unequip('ammo'); assert.equal(g.s.ammo, D.maxStack, 'a full pack loses nothing'); const k = newGame(); k.load(g.save()); assert.equal(k.s.ammo, D.maxStack); });
test('the quarterstaffs and the bow take both hands, the cudgels do not', () => {
  assert.deepEqual(Object.values(D.items).filter(i => i.hands === 2).map(i => i.id).sort(), ['folded_staff', 'hunting_bow', 'shod_staff', 'wooden_staff']);
  for (const w of ['wooden_staff', 'shod_staff', 'folded_staff', 'hunting_bow']) { const g = fresh(); put(g, 'copper_shield', 'iron_cudgel'); assert.equal(g.s.worn.shield, 'copper_shield'); put(g, w); assert.ok(!g.s.worn.shield); assert.equal(g.count('copper_shield'), 1); assert.equal(g.count('iron_cudgel'), 1); assert.match(g.equipBlock('copper_shield'), /both hands/); assert.ok(!g.equip('copper_shield')); g.equip('iron_cudgel'); assert.ok(g.equip('copper_shield')); }
});
test('with no room for the shield nothing changes hands', () => { const g = fresh(); put(g, 'copper_shield', 'iron_cudgel'); g.add('wooden_staff'); fill(g); const before = JSON.stringify([g.s.inv, g.s.worn]); assert.ok(!g.equip('wooden_staff')); assert.equal(JSON.stringify([g.s.inv, g.s.worn]), before); g.s.inv[g.s.inv.findIndex(x => x[0] === 'stone')] = null; assert.ok(g.equip('wooden_staff')); assert.ok(!g.s.inv.includes(null)); });
test('the bow fights by the same rules as any weapon, and spends one arrow a shot, hit or miss', () => {
  const g = fresh(), as = w => { g.s.worn = { weapon: w }; return [g.holdDamage(8), g.hitChance(90)]; }; assert.deepEqual(as('hunting_bow'), as('shod_staff'));
  g.s.worn = { weapon: 'hunting_bow', ammo: 'arrow' }; g.s.ammo = 60; const xp = { ...g.s.xp }, shots = []; g.on('loose', o => shots.push(o)); g.startFight(['raider'], 'wave', { nerve: 400, guard: 200 }); for (let i = 0; i < 40; i++) strike(g); assert.equal(g.s.ammo, 20); assert.equal(shots.length, 40); assert.ok(shots.some(o => o.hit) && shots.some(o => !o.hit)); assert.ok(shots.every(o => o.low));
  assert.ok(g.s.xp.Attack > xp.Attack && g.s.xp.Strength > xp.Strength); assert.ok(!D.skills.some(k => /marks|rang|arch/i.test(k)));
});
test('without arrows the bow does nothing, and the fight can still be ended', () => {
  const g = fresh(); g.s.worn = { weapon: 'hunting_bow', ammo: 'arrow' }; g.s.ammo = 1; g.startFight(['boar'], 'node', { node: 'old_oak_1' }); strike(g); assert.ok(!g.s.worn.ammo); const n = g.pressing()[0].nerve, r = g.s.rng; assert.equal(strike(g), null); assert.equal(g.pressing()[0].nerve, n); assert.equal(g.s.rng, r); assert.ok(g.said.includes('You have no arrows ready.')); g.unequip('weapon'); assert.notEqual(strike(g), null); for (let i = 0; i < 20 && g.fight; i++) strike(g); assert.ok(!g.fight); });
test('an older save: the bow leaves the tool roll, and a shield worn with a staff goes back to the pack, or the bank', () => {
  const g = fresh(), s = g.save(); s.v = 4; delete s.ammo; s.roll.hunting_bow = 1; s.worn = { weapon: 'wooden_staff', shield: 'padded_shield' }; const k = newGame(); k.load(s); assert.equal(k.s.v, SAVE_VERSION); assert.equal(k.count('hunting_bow'), 1); assert.ok(!k.s.roll.hunting_bow); assert.deepEqual(k.s.worn, { weapon: 'wooden_staff' }); assert.equal(k.count('padded_shield'), 1); assert.equal(k.s.ammo, 0);
  s.inv = s.inv.map(() => ['stone', 5]); const f = newGame(); f.load(s); assert.equal(f.s.bank.hunting_bow, 1); assert.equal(f.s.bank.padded_shield, 1); assert.ok(f.s.bankTab.padded_shield >= 0);
  const c = fresh().save(); c.v = 4; c.worn = { weapon: 'copper_cudgel', shield: 'padded_shield' }; const m = newGame(); m.load(c); assert.equal(m.s.worn.shield, 'padded_shield'); });
test('a full matching set has a name and no bonus: six pieces, or five when the weapon takes both hands', () => {
  const P = ['head', 'body', 'legs', 'hands', 'feet'], N = { padded: 'Padded cloth set', leather: 'Leather set', copper: 'Copper set', iron: 'Iron set', steel: 'Steel set', folded: 'Folded steel set' };
  for (const [t, name] of Object.entries(N)) {
    const g = fresh(); assert.equal(g.setName(), ''); put(g, ...P.map(p => `${t}_${p}`)); assert.equal(g.setName(), '', 'five are not six with a hand free'); put(g, 'iron_cudgel'); assert.equal(g.setName(), ''); put(g, `${t}_shield`); assert.equal(g.setName(), name);
    const sum = [...P, 'shield'].reduce((n, p) => n + D.items[`${t}_${p}`].armour, 0); assert.equal(g.gear().armour, sum, 'no bonus');
    for (const w of ['folded_staff', 'hunting_bow']) { put(g, w); assert.equal(g.setName(), name); } put(g, t === 'iron' ? 'steel_feet' : 'iron_feet'); assert.equal(g.setName(), '', 'one odd piece');
  } });
