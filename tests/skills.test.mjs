// Every one of the 19 skills can be earned again and again by doing its own work, through the same calls the page makes.
import test from 'node:test'; import assert from 'node:assert/strict'; import { newGame, D, quietRoads } from './load.mjs'; import { Bot } from './bot.mjs';
const PAD = ['padded_head', 'padded_body', 'padded_legs', 'padded_hands', 'padded_feet', 'padded_shield'], pad = g => { for (const i of PAD) if (!Object.values(g.s.worn).includes(i)) { g.add(i, 1); g.useItem(g.s.inv.findIndex(x => x?.[0] === i)); } };
const ready = () => { const b = new Bot({ game: quietRoads(newGame()) }), g = b.g; for (const q of D.questOrder) if (g.s.quests[q]) g.s.quests[q].state = 'done'; g.s.gates = { port: true, pass: true, oasis: true, forest: true }; Object.assign(g.s.flags, { town_open: true, zabiha: true, cartography: true, karim: 'redeemed', story: true }); g.s.stage = 5; g.add('house_key'); for (const [i, n] of [['copper_axe', 1], ['copper_pickaxe', 1]]) g.add(i, n); g.walk(); return b; };
const near = (b, f) => b.g.world.ents.filter(e => f(e) && b.g.present(e))[0];
const DO = {
  Woodcutting: b => b.gather('tree', 'logs', b.g.count('logs') + 1), Mining: b => b.gather('rock', 'stone', b.g.count('stone') + 1), Fishing: b => b.get('raw_fish', b.g.count('raw_fish') + 1), Herbalism: b => b.get('herbs', b.g.count('herbs') + 1), Farming: b => b.farm(b.g.count('wheat') + 1),
  Carpentry: b => b.get('planks', b.g.count('planks') + 1), Smithing: b => b.get('copper_bar', b.g.count('copper_bar') + 1), Cooking: b => b.get('cooked_fish', b.g.count('cooked_fish') + 1), Crafting: b => b.get('clay_pot', b.g.count('clay_pot') + 1), Weaving: b => b.get('cloth', b.g.count('cloth') + 1),
  Construction: b => { b.get('planks', 5); b.do('board', 'board'); b.g.doOrder('planks', 1); }, 'Animal Care': b => { const e = b.g.world.ents.find(e => e.kind === 'sheep' && !b.g.waits[e.id]); b.do(e.id); b.busy(); },
  Hunting: b => { const k = Object.entries(D.nodes).filter(([k, d]) => d.skill === 'Hunting' && !(d.req > b.g.level('Hunting')) && b.nearest(k))[0]; b.gather(k[0], k[1].item, b.g.count(k[1].item) + 1); },
  Trading: b => { b.get('logs', 14); b.rest(80); const o = b.g.s.flags.side ? ['port', 'valley'] : ['valley', 'port']; b.do('cart_valley', 'cart', 'port'); b.do('cart_port', 'cart'); }, Scholarship: b => { b.do(near(b, e => /study|book_table|desk/.test(e.kind) && b.g.verbs(e).some(v => v.verb === 'study')).id, 'study'); b.t(8); b.g.stop(); },
  Cartography: b => { const e = b.g.world.ents.find(e => e.kind === 'survey' && !b.g.s.surveys.includes(e.id)); b.do(e.id, 'survey'); },
  Attack: b => b.waves(1), Strength: b => b.waves(1), Defence: b => { const g = b.g; b.rest(95); pad(g); g.interact('caravan_post', 'post'); while (!g.talk) g.tick(.1); g.choose(0); for (let i = 0; i < 200 && g.fight; i++) g.tick(.1); if (g.fight) g.yield(); },
};
for (const k of D.skills) test(`${k} can be trained, and trained again`, () => { assert.ok(DO[k], 'no way written'); const b = ready(), g = b.g; let x = g.s.xp[k]; for (let i = 0; i < 2; i++) { b.rest(60); DO[k](b); assert.ok(g.s.xp[k] > x, `${k} did not rise on try ${i + 1}: ${b.last}`); x = g.s.xp[k]; } });
test('Cartography: the ten posts reach level 10, in any class; the speed and Idris\'s count stay on his six', () => {
  for (const cls of D.classOrder) {
    const g = ready().g; g.s.cls = cls; g.s.xp.Cartography = 0; const slow = g.speed;
    for (const id of D.farSurveys) g.survey(g.ent(id)); assert.equal(g.speed, slow, 'far posts alone give no speed'); assert.equal(g.surveyed().n, 0);
    for (const id of Object.keys(D.surveys)) g.survey(g.ent(id)); assert.ok(g.speed > slow * 1.11); assert.ok(g.level('Cartography') >= 10, cls);
    const x = g.s.xp.Cartography; g.survey(g.ent(D.farSurveys[0])); assert.equal(g.s.xp.Cartography, x, 'a post pays once');
  }
  const old = ready().g; old.s.surveys = Object.keys(D.surveys); const g = quietRoads(newGame()); g.load(old.save()); assert.ok(g.surveyed().all, 'an older save keeps its speed'); assert.equal(g.surveyed().far, 0);
});
test('Defence: nothing worn earns nothing at level 1; level 1 gear is enough to reach the next gear', () => {
  const press = (g, n) => { g.s.gates.oasis = true; let k = 0; while (k < n) { if (!g.fight) g.startFight(['raider'], 'wave', g.waveOf(1)); g.s.resolve = 100; const r = g.s.resolve; g.tick(.1); if (g.s.resolve < r) k++; } };
  const bare = quietRoads(newGame()); bare.start({ name: 'A', cls: 'craftsman', look: { gender: 'girl' } }); bare.talk = null; press(bare, 40); assert.equal(bare.s.xp.Defence, 0);
  const g = quietRoads(newGame()); g.start({ name: 'B', cls: 'craftsman', look: { gender: 'girl' } }); g.talk = null; pad(g); let n = 0; while (g.level('Defence') < 5 && n < 5000) { press(g, 20); n += 20; } assert.ok(g.level('Defence') >= 5); console.log(`presses to Defence 5: about ${n}`);
});
test('all ten survey posts: walked to from the start and used, with nothing tall hiding the four far ones', () => {
  const g = ready().g; g.s.xp.Cartography = 0;
  for (const id of [...Object.keys(D.surveys), ...D.farSurveys]) { const n = g.s.surveys.length; g.s.resolve = 100; assert.ok(g.interact(id), id); for (let i = 0; i < 3000 && g.p.target; i++) g.tick(.1); assert.equal(g.s.surveys.length, n + 1, `${id} was not reached`); }
  for (const id of D.farSurveys) { const e = g.ent(id); assert.ok(![...g.world.ents, ...g.world.scatter].some(o => /tree|oak|palm|house|stall/.test(o.kind) && Math.abs(o.x - e.x) < 1.6 && o.z > e.z - 1 && o.z - e.z < 4), `${id} is hidden`); }
});
