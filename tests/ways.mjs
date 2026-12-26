// How fast each way of hunting pays at the game trails, side by side at one level: node tests/ways.mjs [level] [way ...]
// Ways: wait, bow, falcon, and hungry (the falcon, never fed). Thousand Hunting XP an hour, before the pace of the skill.
import { ready } from './trainer.mjs'; const at = +(process.argv[2] || 50), ways = process.argv.length > 3 ? process.argv.slice(3) : ['wait', 'bow', 'falcon', 'hungry'];
for (const way of ways) {
  const b = await ready(), g = b.g; g.s.xp.Hunting = g.D.xp[at - 1]; g.walk(); const falcon = way === 'falcon' || way === 'hungry'; if (falcon) { Object.assign(g.s.falcon, { stage: 5, name: 'Najma', fed: g.s.day }); b.falcon = true; b.hungry = way === 'hungry'; if (b.hungry) g.s.falcon.fed = 0; }
  if (way === 'bow') { g.give({ hunting_bow: 1, arrow: 300 }); g.equip('hunting_bow'); g.equip('arrow'); } const x0 = g.s.xp.Hunting; let h0 = b.hours, n = 0; while (n < 45) { let e; while (!(e = b.nearest('game_trail', e => !(g.nodes[e.id]?.left > 0)))) b.t(1); b.rest(50); if (g.s.inv.filter(x => !x).length < 6) { const t = b.hours; for (const k of ['raw_meat', 'raw_hare', 'raw_fowl', 'pelt']) if (g.count(k) > 2) g.remove(k, g.count(k) - 2); h0 += b.hours - t; } b.do(e.id, 'gather'); b.busy(); n++; if (b.hungry) g.s.falcon.fed = 0; if (process.env.STAY) g.s.xp.Hunting = Math.min(g.s.xp.Hunting, g.D.xp[at]); }
  const got = g.s.xp.Hunting - x0; console.log(`${way.padEnd(7)} level ${at}: ${(got / g.rate('Hunting') / (b.hours - h0) / 1000).toFixed(1)} thousand XP an hour, ${((b.hours - h0) * 3600 / n).toFixed(1)} s a hunt with the walk`);
}
