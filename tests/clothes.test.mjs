// Clothing sets (the owner's Clothing Sets Brief v1): clothes and not armour, exact bonuses, one place for every rule.
import test from 'node:test'; import assert from 'node:assert/strict'; import { D, newGame } from './load.mjs'; import { golden } from '../src/core/clothes.js'; import { SAVE_VERSION } from '../src/core/save.js'; import { dressedLook, playerLook, wornLook } from '../src/world3d/looks.js'; import { figure } from '../src/world3d/figure.js';
const C = D.clothes, Z = Object.values(C.sets), W = Z.filter(s => s.kind === 'work');
const fresh = (cls = 'craftsman', gender = 'girl') => { const g = newGame(); g.start({ name: 'T', cls, look: { gender } }); g.talk = null; g.s.gates = { port: true, pass: true, forest: true, oasis: true }; g.refreshWorld(); return g; };
const dress = (g, set) => { for (const [k, id] of Object.entries(C.sets[set].pieces)) g.s.worn[k] = id; };
const home = g => { g.s.home.push({ id: 'f1', item: 'wardrobe', x: 58, z: 5, t: 0 }); g.p.x = 59.7; g.p.z = 6.5; };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} and ${b}`);

test('sixteen skill outfits, the Traveller\'s Set and six garbs: four pieces each, no combat skill, no stats, outside the ledger and the Record', () => {
  assert.equal(W.length, 16); assert.deepEqual(W.map(s => s.skill).sort(), ['Animal Care', 'Carpentry', 'Cartography', 'Construction', 'Cooking', 'Crafting', 'Farming', 'Fishing', 'Herbalism', 'Hunting', 'Mining', 'Scholarship', 'Smithing', 'Trading', 'Weaving', 'Woodcutting']);
  assert.equal(Z.filter(s => s.kind === 'road').length, 1); assert.deepEqual(Z.filter(s => s.kind === 'garb').map(s => s.cls).sort(), ['craftsman', 'merchant', 'provider', 'ranger', 'sailor', 'student']);
  const L = Object.values(D.items).filter(i => i.fit); assert.equal(L.length, 92); assert.equal(D.ledger.length, 206); for (const i of L) { for (const k of ['armour', 'accuracy', 'strength', 'weight', 'req', 'tier', 'food']) assert.equal(i[k], undefined, i.id + k); assert.ok(!D.ledger.includes(i.id)); assert.ok(['head', 'body', 'legs', 'feet'].includes(i.slot)); }
  const g = fresh(), bare = g.gear(); dress(g, 'mining'); assert.deepEqual(g.gear(), bare); assert.equal(g.setName(), '');
});
test('no gold and no silk in any form, and no two sets alike', () => {
  for (const s of Z) for (const c of Object.values(s.col)) assert.ok(!golden(c), s.id); for (const c of [[.95, .75, .25], [.83, .65, .28], D.items.gold_ring.color]) assert.ok(golden(c)); for (const i of Object.values(D.items)) if (i.fit) assert.ok(['cotton', 'wool', 'linen', 'leather'].includes(i.material));
  assert.equal(new Set(Z.map(s => [s.head, s.body, s.top, s.legs, s.hat, s.over].join())).size, 23);
  const g = fresh('craftsman', 'boy'); for (const s of Z) for (const id of Object.values(s.pieces)) assert.doesNotMatch(g.equipBlock(id), /gold/); g.add('fit_mining_head'); assert.equal(g.equipBlock('fit_mining_head'), ''); const it = D.items.fit_mining_head, was = it.color; it.color = [.95, .75, .25]; assert.match(g.equipBlock('fit_mining_head'), /gold/); it.color = was;
});
test('training: 1% a piece, 5% for the four, in that skill alone, and never on a fixed reward', () => {
  const g = fresh('sailor'), pay = () => g.pays('Mining', 1e6), base = pay(), P = Object.entries(C.sets.mining.pieces), other = g.pays('Smithing', 1e6); P.forEach(([k, id], i) => { g.s.worn[k] = id; near(g.outfitXp('Mining'), i === 3 ? .05 : (i + 1) / 100); }); assert.ok(Math.abs(pay() / base - 1.05) < 1e-5); assert.equal(g.pays('Smithing', 1e6), other);
  const a = fresh('sailor'), b = fresh('sailor'); dress(b, 'mining'); for (const k of [a, b]) { k.learn('Mining', 1e5); } assert.ok(Math.abs(b.s.xp.Mining / a.s.xp.Mining - 1.05) < 1e-3); const x = a.s.xp.Mining, y = b.s.xp.Mining; a.gain('Mining', 1000); b.gain('Mining', 1000); assert.equal(a.s.xp.Mining - x, b.s.xp.Mining - y);
  g.s.worn.head = C.sets.smithing.pieces.head; near(g.outfitXp('Mining'), .03); near(g.outfitXp('Smithing'), .01); for (const s of Z) if (s.kind !== 'work') { dress(g, s.id); for (const k of D.skills) assert.equal(g.outfitXp(k), 0); }
});
test('the stacking rule: class, background and outfit together, and only the larger of outfit and cloak', () => {
  const g = fresh(), Q = D.cloaks.Mining, was = Q.gives; dress(g, 'mining'); near(g.dressed('Mining'), 1.05); for (const c of Object.values(D.cloaks)) assert.ok(!c.gives?.xp);
  g.s.xp.Mining = 2e8; g.s.worn.cape = Q.id || 'cloak_mining'; assert.ok(g.perk('Mining')); Q.gives = { ...was, xp: .03 }; near(g.dressed('Mining'), 1.05); Q.gives = { ...was, xp: .08 }; near(g.dressed('Mining'), 1.08); Q.gives = was;
});
test('an outfit takes the place of armour, and armour of an outfit; what comes off goes to the pack', () => {
  const g = fresh(), arm = Object.values(D.items).find(i => i.slot === 'head' && i.armour && i.req[1] <= 1).id, hat = C.sets.farming.pieces.head; g.add(arm); g.add(hat); assert.ok(g.equip(arm)); assert.ok(g.equip(hat)); assert.equal(g.s.worn.head, hat); assert.equal(g.count(arm), 1); assert.equal(g.gear().armour, 0); assert.ok(g.equip(arm)); assert.equal(g.count(hat), 1); g.unequip('head'); assert.equal(g.s.worn.head, undefined);
});
test('who sells what, for how much, and the set for a little less', () => {
  const g = fresh('sailor'), at = Object.fromEntries(['smiths', 'timber', 'shore', 'field', 'letters', 'market'].map(h => [h, g.fitsAt('circle_' + h).map(s => s.skill).sort().join()]));
  assert.deepEqual(at, { smiths: 'Mining,Smithing', timber: 'Carpentry,Construction,Woodcutting', shore: 'Cooking,Fishing', field: 'Animal Care,Farming,Herbalism,Hunting', letters: 'Cartography,Scholarship', market: 'Crafting,Trading,Weaving' });
  for (const [shop, id, sum, set] of [['circle_smiths', 'mining', 3000, 2700], ['caravan', 'traveller', 4000, 3600], ['tailor', 'sailor', 1000, 900]]) { assert.equal(C.slots.reduce((a, k) => a + g.fitPrice(shop, id, k), 0), sum); assert.equal(g.fitPrice(shop, id, 'set'), set); }
  assert.equal(fresh('merchant').fitPrice('circle_smiths', 'mining', 'set'), 2430); assert.deepEqual(g.fitsAt('tailor').map(s => s.id), ['sailor']); assert.equal(g.buyFit('tailor', 'ranger', 'set'), false);
  g.s.coins = 2700; assert.ok(g.buyFit('circle_smiths', 'mining', 'set')); assert.equal(g.s.coins, 0); for (const id of Object.values(C.sets.mining.pieces)) assert.equal(g.count(id), 1); assert.equal(g.buyFit('circle_smiths', 'mining', 'head'), false);
  g.s.coins = 1e5; g.s.inv = g.s.inv.map((x, i) => i < 3 ? null : ['bread', 1]); assert.equal(g.buyFit('circle_smiths', 'smithing', 'set'), false); assert.equal(g.s.coins, 1e5); for (const T of Object.values(D.shops)) for (const k of Object.keys({ ...T.buy, ...T.sell })) assert.ok(!D.items[k]?.fit);
});
test('the tailor, the six counters and the three caravan posts offer them; the wardrobe opens', () => {
  const g = fresh(), has = (e, v) => g.verbs(e).some(x => x.verb === v), E = g.world.ents; assert.ok(has(E.find(e => e.dresses === 'tailor'), 'outfits')); assert.ok(!has(E.find(e => e.dresses === 'barber'), 'outfits')); const posts = E.filter(e => e.kind === 'ride_post' && has(e, 'outfits')); assert.deepEqual(posts.map(e => e.id).sort(), ['ride_fields', 'ride_forest', 'ride_pass']);
});
test('a hall whose six orders are done gives one whole outfit of its own, once', () => {
  const g = fresh(); assert.equal(g.fitClaim('timber'), 'shut'); assert.equal(g.claimFit('timber', 'carpentry'), false); g.s.tally['ladder:timber'] = 1; assert.equal(g.fitClaim('timber'), 'open'); assert.equal(g.claimFit('timber', 'mining'), false); const c = g.s.coins; assert.ok(g.claimFit('timber', 'carpentry')); assert.equal(g.s.coins, c); for (const id of Object.values(C.sets.carpentry.pieces)) assert.equal(g.count(id), 1); assert.equal(g.claimFit('timber', 'woodcutting'), false); g.s.tally['ladder:timber'] = 2; assert.equal(g.fitClaim('timber'), 'taken');
});
test('the Traveller\'s Set: a tenth faster on the roads, all four worn, and nothing in a town or off the road', () => {
  const g = fresh(), at = (x, z) => { g.p.x = x; g.p.z = z; return g.speed; }, road = [90, 20], town = [38, 1.6], field = [20, 60]; assert.ok(g.world.roadDist(...road) < 0); assert.ok(g.world.roadDist(...town) < .3); assert.ok(g.world.roadDist(...field) > 1); const b = [road, town, field].map(p => at(...p)), xp = JSON.stringify(g.s.xp); dress(g, 'traveller'); const w = [road, town, field].map(p => at(...p)); near(w[0] / b[0], 1.1); near(w[1], b[1]); near(w[2], b[2]);
  delete g.s.worn.feet; near(at(...road), b[0]); dress(g, 'traveller'); g.cave = true; assert.equal(g.setPace(), 1); g.cave = null; assert.equal(JSON.stringify(g.s.xp), xp); let on = 0; for (const r of g.world.roads) for (const [x, z] of r.p) if (!g.inTown(x, z)) on++; assert.ok(on > 400, String(on)); for (const h of Object.values(D.homes.homes)) assert.ok(g.inTown(...h.door)); for (const h of D.roads.highwaymen) assert.ok(!g.inTown(...h.at), h.id);
});
test('the wardrobe keeps a set as one entry, and single pieces, and gives back exactly what went in', () => {
  const g = fresh(); dress(g, 'weaving'); assert.equal(g.stowSet('weaving'), false); home(g); assert.equal(g.wardrobeBlock(), ''); assert.ok(g.stowSet('weaving')); assert.deepEqual(g.s.wardrobe.sets, { weaving: 1 }); for (const k of C.slots) assert.equal(g.s.worn[k], undefined);
  const back = newGame(); back.load(g.save()); assert.deepEqual(back.s.wardrobe, g.s.wardrobe); const hat = C.sets.farming.pieces.head; g.s.worn.head = hat; assert.ok(g.takeSet('weaving', true)); assert.equal(g.fitWorn('weaving'), 4); assert.equal(g.count(hat), 1); assert.deepEqual(g.s.wardrobe.sets, {}); assert.ok(g.stowPiece(hat)); assert.equal(g.count(hat), 0); assert.equal(g.stowPiece(hat), false); assert.ok(g.takePiece(hat)); assert.equal(g.count(hat), 1); assert.deepEqual(g.s.wardrobe.pieces, {});
  assert.ok(g.stowSet('weaving')); g.s.inv = g.s.inv.map((x, i) => i < 3 ? null : ['bread', 1]); assert.equal(g.takeSet('weaving'), false); assert.deepEqual(g.s.wardrobe.sets, { weaving: 1 }); assert.equal(g.stowPiece('bread'), false);
});
test('a save from before the sets still loads, with an empty wardrobe', () => {
  const g = fresh(), s = g.save(); s.v = 5; delete s.wardrobe; delete s.fits; const k = newGame(); k.load(s); assert.equal(k.s.v, SAVE_VERSION); assert.deepEqual(k.s.wardrobe, { sets: {}, pieces: {} }); assert.deepEqual(k.s.fits, {}); s.v = 6; s.wardrobe = { sets: { nothing: 1, mining: 1 }, pieces: { nothing: 1 } }; const m = newGame(); m.load(s); assert.deepEqual(m.s.wardrobe, { sets: { mining: 1 }, pieces: {} });
});
test('worn clothes hide only their own part; the hijab stays as chosen, and nothing is ever bare', () => {
  const N = { girl: [{}, { top_style: 'tunic' }, { top_style: 'tunic', leg_style: 'trousers' }, { top_style: 'abaya' }], boy: [{}, { top_style: 'thobe' }, { headwear: 'kufi' }, { headwear: 'cap', leg_style: 'sirwal' }] };
  for (const [gender, list] of Object.entries(N)) for (const more of list) { const look = { gender, skin: 2, ...more }, own = playerLook(look, D); assert.deepEqual(dressedLook(look, {}, D), own); for (const s of Z) for (const k of [...C.slots, 'all']) {
    const worn = k === 'all' ? s.pieces : { [k]: s.pieces[k] }, o = dressedLook(look, worn, D); assert.deepEqual([o.hijab, o.hijabStyle, o.skin, o.hair, o.beard], [own.hijab, own.hijabStyle, own.skin, own.hair, own.beard]); assert.ok(o.style === 'dress' ? o.dress : o.style === 'robe' ? o.robe : o.shirt && o.trousers); if (gender === 'girl' && worn.legs) assert.equal(o.style, 'dress'); if (gender === 'girl') assert.ok(o.hijab); if (k === 'feet') assert.deepEqual({ ...o, fit: 0, shoes: 0 }, { ...own, fit: 0, shoes: 0 }); const w = wornLook(worn, D); assert.ok(!w.head && !w.body); } }
  for (const gender of ['girl', 'boy']) { const seen = new Set(); for (const s of Z) { const g = figure(dressedLook({ gender, skin: 2 }, s.pieces, D)), q = g.attributes.position.array, c = g.attributes.color?.array || []; let h = 0; for (let i = 0; i < q.length; i += 7) { assert.ok(Number.isFinite(q[i]), s.id); h = (h * 31 + Math.round(q[i] * 1e4) + Math.round((c[i] || 0) * 1e4)) | 0; } seen.add(h); } assert.equal(seen.size, 23); }
});
