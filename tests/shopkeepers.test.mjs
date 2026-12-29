// A tap does the first thing that can be done with somebody. For people who keep a shop that is to trade, but not while they wait for a word:
// Short Weights could not be taken on or finished by tapping Fadi, because every tap opened his shop.
import test from 'node:test'; import assert from 'node:assert/strict'; import { newGame, quietRoads } from './load.mjs';
const D = newGame().D, keepers = newGame().world.ents.filter(e => e.kind === 'npc' && e.shop).map(e => e.id);
const hush = g => { let i = 0; while (g.talk && i++ < 80) { if (g.talk.offer) g.accept(); else if (g.talk.choice) g.choose(0); else if (g.talk.lines[g.talk.i].options) g.choose(g.talk.lines[g.talk.i].options.length - 1); else g.next(); } };
/** A game with every quest before this one done, by the Port counter in the middle of the morning. */
const before = id => {
  const g = quietRoads(newGame()); g.start({ name: 'T', cls: 'craftsman', look: { gender: 'girl' } }); hush(g); for (const q of D.questOrder.slice(0, D.questOrder.indexOf(id))) g.s.quests[q].state = 'done'; for (const k in D.gates) g.s.gates[k] = true; for (const k of D.skills) g.s.xp[k] = D.xp[60]; g.s.choices.guilds_price = 'refuse';
  g.s.flags.warm_fadi = g.s.flags.warm_huda = g.s.flags.warm_omar = true; g.s.clock = 600; [g.p.x, g.p.z] = [90, 2]; g.refreshWorld(); g.checkRegard(true); g.on('open', o => { g.opened = o.panel; }); return g;
};
/** One tap, as the page sends it: the thing alone, with no word on what to do with it. */
const tap = (g, id) => { g.opened = ''; g.interact(id); let n = 0; while (g.p.target && n++ < 4000) g.tick(.2); const did = g.talk ? 'talk' : g.opened; hush(g); return did; };

test('Short Weights can be taken on, worked at and finished by tapping alone', () => {
  const g = before('short_weights'), q = g.q('short_weights'); assert.equal(g.tracker().ent.id, 'fadi'); assert.equal(g.hasIcon('fadi'), 'offer');
  assert.equal(tap(g, 'fadi'), 'talk'); assert.equal(q.state, 'active'); assert.equal(tap(g, 'fadi'), 'shop', 'he is there to be sold to now');
  for (let i = 0; i < 3; i++) { g.give({ planks: 20 }); assert.equal(g.sell('port', 'planks', 20), 20); } assert.equal(q.stage, 1);
  assert.equal(tap(g, 'karim'), 'talk'); assert.equal(q.stage, 2); assert.equal(tap(g, 'omar'), 'talk'); assert.equal(q.stage, 3); assert.equal(tap(g, 'fadi'), 'talk'); assert.equal(q.state, 'done');
});
test('whoever keeps a shop talks first while a quest waits for a word with them, and trades first otherwise', () => {
  assert.ok(keepers.includes('fadi') && keepers.includes('huda')); let n = 0;
  for (const id of keepers) for (const [k, d] of Object.entries(D.quests)) {
    if (d.giver === id && !d.mini) { const g = before(k); assert.equal(g.offeredBy(id), k); assert.equal(g.verbs(g.world.byId[id])[0].verb, 'talk', `${id} offers ${d.name}`); n++; }
    d.stages.forEach((st, i) => { if (st.npc !== id || !['talk', 'choice'].includes(st.type)) return; const g = before(D.questOrder[0]); Object.assign(g.q(k), { state: 'active', stage: i, n: 0 }); g.give(st.needs || {}); assert.equal(g.verbs(g.world.byId[id])[0].verb, 'talk', `${id}, ${d.name}, step ${i}`); n++; });
  }
  assert.ok(n >= 12, `${n}`); const g = before(D.questOrder[0]); for (const id of ['fadi', 'huda']) { assert.equal(g.hasIcon(id), ''); assert.deepEqual(g.verbs(g.world.byId[id]).slice(0, 2).map(v => v.verb), ['trade', 'talk'], id); }
});
test('a shopkeeper who stays the night as a guest is greeted by a tap, and trades again after', () => { const g = before(D.questOrder[0]), e = g.world.byId.huda; g.guestId = 'huda'; assert.equal(g.verbs(e)[0].verb, 'talk'); assert.ok(g.guestTalk('huda')); hush(g); assert.equal(g.verbs(e)[0].verb, 'trade'); });
test('a letter that is for a shopkeeper is handed over by a tap', () => {
  const L = D.letters.list.flatMap(l => l.steps.map((s, i) => [l, s, i])).filter(([, s]) => s.type === 'errand' && keepers.includes(s.npc) && s.npc !== 'omar'); assert.ok(L.length); for (const [l, s, i] of L) { const g = before(D.questOrder[0]); Object.assign(g.s.letters, { now: l.id, step: i }); assert.equal(g.letterStep(), s); assert.equal(g.verbs(g.world.byId[s.npc])[0].verb, 'talk', l.id); }
});
