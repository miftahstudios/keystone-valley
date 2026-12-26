import test from 'node:test'; import assert from 'node:assert/strict'; import { D, newGame, quietRoads } from './load.mjs';
const fresh = (gender = 'girl') => { const g = quietRoads(newGame()); g.start({ name: 'T', cls: 'student', look: { gender } }); while (g.talk) g.next(); return g; };
const open = g => { g.s.gates = { port: 1, pass: 1, oasis: 1, forest: 1 }; g.s.flags = { town_open: 1, karim: 'truce', zabiha: true }; g.s.quests.new_keys.state = 'done'; g.refreshWorld(); };
const walk = (g, x, z) => { g.walkTo(x, z); for (let i = 0; i < 9000 && g.p.path.length; i++) { g.s.resolve = 100; g.tick(.1); } };
test('letters: at least two to a tier, seven steps each, tiers follow the roads, rewards are fixed and known beforehand', () => {
  const g = fresh(), L = D.letters; for (const t of L.tiers) assert.ok(L.list.filter(l => l.tier === t.id).length >= 2, t.id); assert.equal(new Set(L.list.map(l => l.reward)).size, L.list.length);
  for (const l of L.list) { assert.ok(D.items[l.reward]); assert.equal(l.steps.length, 7); for (const s of l.steps) { for (const k in s.xp) assert.ok(D.skills.includes(k)); if (s.npc) assert.ok(g.world.byId[s.npc]); } }
  assert.deepEqual(new Set(L.list.flatMap(l => l.steps.map(s => s.type))), new Set(['riddle', 'map', 'bearing', 'errand'])); g.s.letters.done = { v1: 1, v2: 1, v3: 1 }; assert.equal(g.nextLetter(), null); g.s.gates.port = 1; assert.equal(g.nextLetter().id, 'p1');
});
test('every letter can be walked from box to reward', () => {
  const g = fresh(); open(g); for (const l of D.letters.list) { const c = g.s.coins; g.takeLetter(); assert.equal(g.letter().id, l.id);
    for (const s of l.steps) { if (s.type === 'errand') { assert.ok(g.interact(s.npc, 'talk'), s.npc); for (let i = 0; i < 9000 && !g.talk; i++) { g.s.resolve = 100; g.tick(.1); } } else { assert.equal(g.searchHere(), false, `${l.id} was already there`); walk(g, ...s.at); assert.ok(g.searchHere(), `${l.id} ${s.type}`); } while (g.talk) g.next(); }
    assert.ok(g.s.letters.done[l.id]); assert.ok(g.have(l.reward)); assert.equal(g.s.coins - c >= g.letterReward(l).coins, true); }
  assert.equal(g.nextLetter(), null); assert.equal(g.s.tally.recover, 12);
});
test('halls: the door asks for level 40, the master works outside until both the story and the level are there, and then inside for the afternoon', () => {
  const g = fresh(); open(g); const u = g.world.byId.uthman, home = [...u.home]; assert.match(g.roomShut('hall_smiths'), /level 40 in Mining or Smithing/); g.s.flags.story = true; g.refreshWorld(); assert.deepEqual(u.home, home); g.gain('Smithing', D.xp[40]); assert.equal(g.roomShut('hall_smiths'), ''); g.refreshWorld(); assert.equal(u.room, undefined); g.s.clock = 860; g.refreshWorld(); assert.equal(u.room, 'hall_smiths'); assert.ok(g.verbs(u).some(v => v.verb === 'commission'));
  assert.ok(g.interact('uthman', 'talk')); for (let i = 0; i < 9000 && !g.talk; i++) { g.s.resolve = 100; g.tick(.1); } assert.equal(g.room(), 'hall_smiths'); while (g.talk) g.next(); g.reset(); assert.deepEqual([u.x, u.z], home); assert.equal(u.room, undefined);
});
test('each hall has one method of its own and one counter; members\' recipes ask for level 45', () => { const g = quietRoads(newGame()); for (const h of Object.keys(D.halls.halls)) { const e = g.world.ents.filter(e => e.room === 'hall_' + h); assert.equal(e.filter(x => x.shop).length, 1); const s = e.filter(x => D.moreStations.has(x.kind)); assert.equal(s.length, 1); const r = D.recipesAt(s[0].kind); assert.equal(r.length, 1); assert.ok(r[0].level >= 40 && D.halls.halls[h].skills.includes(r[0].skill)); } });
test('the Souq board reads the same prices the shops pay, and marks the surge', () => { const g = fresh(); open(g); g.s.surge = { shop: 'port', item: 'cloth', until: 9 }; const S = g.souq(), row = S.rows.find(r => r.item === 'cloth'); S.markets.forEach(([m], i) => { for (const r of S.rows) assert.equal(r.p[i].v, g.sellPrice(m, r.item)); }); assert.ok(row.p[1].surge); assert.equal(S.rows.flatMap(r => r.p).filter(c => c.surge).length, 1); for (const s of ['omar', 'port', 'oasis', 'town', 'forest']) for (const i in D.shops[s].sell) if (!/_(axe|pickaxe)$/.test(i)) assert.ok(S.rows.some(r => r.item === i)); });
test('the circles\' work orders: six rungs, each larger, paid as written, and then round again', () => {
  const g = fresh(); open(g); for (const [id, L] of Object.entries(D.ladders)) { assert.equal(L.length, 6, id); const H = D.halls.halls[id]; assert.match(g.rungBlock(id), /asks for level 40/); for (const k of H.skills) g.s.xp[k] = D.xp[90];
    L.forEach((r, i) => { const R = g.rung(id); assert.equal(R.i, i); if (i) { assert.ok(r.coins > L[i - 1].coins || Object.keys(r.items)[0] !== Object.keys(L[i - 1].items)[0], id); assert.ok(r.xp > L[i - 1].xp && r.level > L[i - 1].level); } assert.match(g.rungBlock(id), /Still needed/); g.give(r.items); const c = g.s.coins, x = H.skills.map(k => g.s.xp[k]); assert.ok(g.fillRung(id)); assert.equal(g.s.coins - c, r.coins); H.skills.forEach((k, j) => assert.ok(g.s.xp[k] > x[j]));
      for (const [k, n] of Object.entries(r.items)) for (const s of Object.values(D.shops)) if (s.buy?.[k]) assert.ok(r.coins < s.buy[k] * n * .8, `${id} ${i}: ${k} could be bought and handed in for a profit`); });
    assert.equal(g.rung(id).i, 0); assert.equal(g.s.tally['ladder:' + id], 1); const h = quietRoads(newGame()); h.load(g.save()); assert.equal(h.rung(id).rounds, 1); g.s.inv.fill(null); }
  const s = g.save(); delete s.ladder; const h = quietRoads(newGame()); h.load(s); assert.equal(h.rung('smiths').i, 0);
});
