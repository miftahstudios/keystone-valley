// All three tiers on one save, with every overlap counted as it falls: node tests/whole.mjs [class]
// Story, then the masjid, then the side work, then every skill to 99 and Stewardship. It ends by naming what the Record still wants.
import { D as D0 } from './load.mjs'; import { paceTable } from '../src/core/pace.js'; if (process.env.HOURS) D0.pace.table = paceTable(D0.xp, { ...D0.pace, hours: +process.env.HOURS }); // to try another climb without changing the game
import { play } from './play.mjs'; import { mastery } from './pace.mjs'; import { SIDE, friend, letter, mini, rung } from './side.mjs'; import { tidy } from './trainer.mjs'; import { rest } from './rest.mjs';
const b = play(process.argv[2] || 'student', 'girl', 'redeemed'), g = b.g, D = g.D, f = x => x.toFixed(1), say = (...a) => console.log(f(b.hours).padStart(6), 'h', ...a), part = async (name, fn) => { const h = b.hours, q = b.grind || 0; b.within = false; tidy(b, 20); try { await fn(); } catch (e) { say('!', name, e.message); if (process.env.LOUD) console.log(e.stack); } say(`${name}: ${f(b.hours - h)} h, of it training ${f((b.grind || 0) - q)}`); };
say(`story ${f(b.storyHours)} h, training ${f(b.storyGrind)}, active ${f(b.storyActive || 0)}, masjid whole ${f(b.masjidHours)}`); b.karim = { guilds_price: 'refuse', enforcers_road: 'vouch', caravan_through: 'help' };
await part('iron and folded steel tools', () => { for (const t of ['iron_pickaxe', 'iron_axe', 'steel_pickaxe', 'steel_axe']) b.get(t, 1); });
const people = Object.keys(D.people.regard.people);
await part('three first miniquests', () => { for (const q of D.miniOrder.filter(q => !q.startsWith('own_'))) if (!g.isDone(q)) { tidy(b, 20); mini(b, q); } });
for (const who of people) await part('friend and miniquest: ' + who, () => { tidy(b, 20); friend(b, who, 75); if (!g.isDone('own_' + who)) { tidy(b, 20); mini(b, 'own_' + who); } tidy(b, 20); friend(b, who); });
await part('twelve letters', () => { tidy(b, 20); for (let i = 0; i < 12 && g.lettersDone() < D.letters.list.length; i++) letter(b); });
await part('one round of each ladder to level 60', () => { for (const id in D.ladders) for (let i = 0; i < 3; i++) { const r = g.rung(id); if (!r.skills.some(k => g.level(k) >= r.level)) b.train(r.skills.find(k => g.level(k) === Math.max(...r.skills.map(k => g.level(k)))), r.level); tidy(b, 24); rung(b, id); } });
await part('the cistern', () => SIDE.cistern(b));
const todo = []; const now = (name, fn) => { todo.push([name, fn]); }; rest(b, now, false); for (const [n, f1] of todo.splice(0)) await part('side: ' + n, f1);
say('MAIN AND SIDE'); await part('every skill to 99', () => mastery(b, say)); await part('the rest of the ladders', () => { for (const id in D.ladders) for (let i = 0; i < 3; i++) { tidy(b, 24); rung(b, id); } }); await part('Stewardship', () => SIDE.steward(b));
await part('the deepest marks', () => { b.get('lamp_oil', 4); b.rest(95); b.do('cistern_stair', 'stairs', 'go'); for (const m in D.cistern.deep.marks) { g.interact(m, 'cavemark'); for (let i = 0; i < 9000 && g.cave && (g.p.target || g.act); i++) g.tick(b.dt); b.chat(); } g.interact('way_up', 'up'); for (let i = 0; i < 9000 && g.cave; i++) g.tick(b.dt); });
rest(b, now, true); for (const [n, f1] of todo.splice(0)) await part('last: ' + n, f1);
g.checkRecord(true); console.log(g.keyParts().map(p => p.join(' ')).join('; ')); console.log('Record still wants:', D.record.filter(a => !g.s.record[a.id]).map(a => `${a.text} ${g.goal(a.goal).join('/')}`).join(' | '));
console.log('tasks still open:', Object.entries(D.tasks.regions).flatMap(([r, R]) => R.tiers.flatMap((l, t) => l.filter((q, i) => !g.taskDone(r, t, i)).map(q => `${R.name}: ${q.text} ${g.goal(q.goal).join('/')}`))).join(' | ')); say('done');
