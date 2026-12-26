// A bot that can train every skill, by any method the game has. It picks, at each level, from the methods that are open to it.
//   node tests/trainer.mjs [Skill ...]     train each from level 1 to 99, and say how long it took
import { Bot } from './bot.mjs';
const node = (kind, item, o = {}) => ({ name: kind, ...o, go: (b, n) => { const g = b.g; if (g.D.hunt.beasts[kind]) bowOn(b); if (o.guard) for (let i = 0; i < n; i++) { let e; while (!(e = b.nearest(kind, e => !(g.nodes[e.id]?.left > 0)))) b.t(2); b.rest(50); b.do(e.id, 'gather'); b.busy(); } else b.gather(kind, item, g.count(item) + n); } });
const make = (out, n, o = {}) => ({ name: out, ...o, go: b => { const k = Math.min(n, 28), B = b.g.s.bank, kept = B[out]; delete B[out]; try { b.get(out, b.g.count(out) + k); } finally { if (kept) B[out] = (B[out] || 0) + kept; } } // new ones, not those already in the bank
 });
/** The bow and a sheaf of arrows, made at the bench, whenever they run low. */
function bowOn(b) { const g = b.g; if (globalThis.process?.env.WAIT || !g.owns('hunting_bow')) return; if (b.gift && g.level('Carpentry') < 5) g.s.xp.Carpentry = g.D.xp[5]; if (!g.bow()) { b.get('hunting_bow'); g.equip('hunting_bow'); } if (g.s.ammo < 20) { b.get('arrow', 100); g.equip('arrow'); } }
/** Snares, by one habit or another: set on some trails, then sleep, or hunt the other trails until they are full. SNARE=<trail,trail:rest or trail kinds to hunt> */
function snaring(b, ids, then) { const g = b.g; let n = 0; do round(b, ids, then); while (n++ < 400 && (g.count('snare') || ids.some(id => g.s.snares[id]))); }
function round(b, ids, then) {
  const g = b.g, N = g.D.hunt.snare; if (b.gift && g.level('Crafting') < 10) g.s.xp.Crafting = g.D.xp[10]; bowOn(b); if (!g.count('snare') && !ids.some(id => g.s.snares[id])) { tidy(b, 12); b.get('snare', 18); }
  for (const id of ids) { if (g.snareAt(id) && g.snareAt(id) !== 'set') { b.rest(20); b.do(id, 'gather'); b.busy(); } }
  for (const id of ids) { if (!g.count('snare') || g.s.snares[id] || g.nodes[id]?.left > 0) continue; b.do(id, 'gather'); b.panel = null; if (!g.startHunt(id, 'snare')) continue; const q = N.runs[id][g.hunt.fresh]; g.walkTo(...q); let n = 0; while (g.hunt?.id === id && n++ < 900) { g.tick(b.dt); if (g.fight) b.defend(); } g.huntEnd(); }
  if (then === 'rest') { if (ids.every(id => g.s.snares[id] || !g.count('snare'))) b.rest(999); else b.t(2); return; }
  let e, n = 0; while (n++ < 6 && !ids.some(id => g.snareAt(id) === 'full')) { b.rest(50); e = b.nearest(then, e => !(g.nodes[e.id]?.left > 0) && !g.s.snares[e.id]); if (!e) { b.t(2); continue; } b.do(e.id, 'gather'); b.busy(); }
}
const T = t => (b, k = 'pickaxe') => !!b.g.bestTool(k, t), pick = T, lvl = l => b => l;
/** Each: { name, level (in this skill), ok(b) }, best last. */
export const METHODS = {
  Woodcutting: [node('tree', 'logs'), node('hardwood_tree', 'hardwood', { zone: 'oasis', axe: 2 }), node('old_oak', 'logs', { zone: 'forest', axe: 2, guard: 1 })],
  Mining: [node('rock', 'stone'), node('copper_rock', 'copper_ore'), node('iron_rock', 'iron_ore', { zone: 'pass', pick: 2 }), node('gem_rock', 'gem', { zone: 'pass', pick: 2 }), node('silver_rock', 'silver_ore', { zone: 'pass', pick: 3, level: 30 }), node('gold_rock', 'gold_ore', { zone: 'pass', pick: 3, level: 40 })],
  Fishing: [node('fish_spot', 'raw_fish'), node('deep_fish', 'raw_deep_fish', { zone: 'port' }), node('net_float', 'raw_deep_fish', { zone: 'port', level: 30 })],
  Hunting: [node('game_trail', 'raw_meat', { zone: 'forest', guard: 1 }), node('desert_trail', 'raw_meat', { zone: 'oasis', level: 20 }), node('fowl_net', 'raw_meat', { zone: 'pass', level: 35 })],
  Herbalism: [node('herb', 'herbs'), make('herb_tea', 10), node('desert_herb', 'herbs', { zone: 'oasis' }), node('rare_herb', 'herbs', { zone: 'forest', guard: 1 }), make('herb_bundle', 4, { level: 45 })],
  Farming: [{ name: 'wheat', go: b => b.farm(b.g.count('wheat') + 24) }, node('palm', 'dates', { zone: 'oasis' }), node('olive_tree', 'olives', { zone: 'pass', level: 20 })],
  'Animal Care': [{ name: 'pens', go: b => pens(b, ['sheep', 'goat']) }, { name: 'hives', zone: 'forest', level: 20, go: b => pens(b, ['beehive']) }, { name: 'pens and hives', zone: 'forest', level: 20, go: b => { pens(b, ['sheep', 'goat']); pens(b, ['beehive']); } }],
  Carpentry: [make('planks', 20), make('beam', 6), make('frame', 6), make('old_oak_beam', 2, { zone: 'forest', axe: 2 }), make('lattice_panel', 3, { zone: 'forest', level: 45 })],
  Smithing: [make('copper_bar', 14), make('iron_bar', 12, { zone: 'pass', pick: 2 }), make('iron_fittings', 16, { zone: 'pass', pick: 2 }), make('steel_bar', 6, { zone: 'pass', level: 30, pick: 2 }), make('iron_cudgel', 5, { zone: 'pass', level: 20, pick: 2 }), make('steel_cudgel', 3, { zone: 'pass', level: 40, pick: 2 }), make('gold_bar', 6, { zone: 'pass', level: 50, pick: 3 }), make('folded_hinge', 4, { zone: 'pass', level: 45, pick: 2 }), make('masterwork_pickaxe', 2, { zone: 'pass', level: 75, pick: 3 })],
  Cooking: [make('cooked_fish', 14), make('bread', 14, { taught: 'Farming' }), make('cooked_deep_fish', 14, { zone: 'port' }), make('cooked_meat', 8, { zone: 'pass', needs: ['Hunting', 35] }), make('smoked_fish', 6, { zone: 'port', level: 45 })],
  Weaving: [make('cloth', 14), make('sailcloth', 7, { zone: 'port' })],
  Crafting: [make('clay_pot', 14), make('bound_book', 7), make('cut_gem', 6, { zone: 'pass', pick: 2 }), make('padded_body', 4)],
  Cartography: [make('sketch_map', 10), make('route_map', 3, { level: 20 }), make('valley_chart', 2, { level: 40 })],
  Scholarship: [{ name: 'study', go: b => { b.rest(60); b.do('study_desk', 'study'); b.t(90); b.g.stop(); } }, make('copied_ledger', 4, { level: 10 }), make('copied_almanac', 3, { level: 30 }), make('pressed_atlas', 2, { level: 45 })],
  Construction: [{ name: 'planks order', go: b => { const g = b.g; b.get('planks', 25); b.do('board', 'board'); g.doOrder('planks', 5); } }, { name: 'stone order', go: b => { const g = b.g; b.get('stone', 25); b.do('board', 'board'); g.doOrder('stone', 5); } }],
  Trading: [{ name: 'pots to the Port', zone: 'port', go: b => cart(b, 'clay_pot', 20, 'port') }, { name: 'planks to the Port', zone: 'port', go: b => cart(b, 'planks', 24, 'port') }, { name: 'fish to the Oasis', zone: 'oasis', go: b => cart(b, 'cooked_deep_fish', 24, 'oasis', 'cart_port') }, { name: 'sketch maps in Town', go: b => { b.get('sketch_map', 14); b.do('omar', 'trade'); b.g.sell('omar', 'sketch_map', 14, true); } }, { name: 'bales to the Oasis', zone: 'oasis', level: 45, go: b => cart(b, 'trade_bale', 6, 'oasis') }],
  Attack: [{ name: 'waves', zone: 'oasis', go: waves }, { name: 'guarded ground', zone: 'forest', go: guarded }],
};
if (globalThis.process?.env.SNARE) { const [ids, then] = process.env.SNARE.split(':'); METHODS.Hunting.push({ name: 'snares', zone: 'oasis', level: 25, go: b => snaring(b, ids.split(','), then) }); }
/** The falcon, trained beforehand. FALCON=only: nothing but the falcon in the forest; FALCON=with: beside the other ways; FALCON=hungry: never fed. */
if (globalThis.process?.env.FALCON) { const F = process.env.FALCON, go = b => { const g = b.g; if (!g.falconOwned()) Object.assign(g.s.falcon, { stage: 5, name: 'Najma', fed: g.s.day }); b.hungry = F === 'hungry'; b.falcon = true; try { for (let i = 0; i < 8; i++) { let e; while (!(e = b.nearest('game_trail', e => !(g.nodes[e.id]?.left > 0)))) b.t(2); b.rest(50); b.do(e.id, 'gather'); b.busy(); } } finally { b.falcon = false; } }, m = { name: 'falcon', zone: 'forest', go }; if (F === 'with') METHODS.Hunting.push(m); else METHODS.Hunting = [m]; }
METHODS.Strength = METHODS.Defence = METHODS.Attack;
function pens(b, kinds) { const g = b.g; let any = false; for (const k of kinds) for (const e of g.world.ents.filter(e => e.kind === k)) if (!g.waits[e.id]) { b.do(e.id, 'animal'); any = true; } if (!any) b.t(3); }
function cart(b, item, n, to, from = 'cart_valley') { b.get(item, n); b.rest(80); b.do(from, 'cart', to); let i = 0; while (b.g.s.caravan && i++ < 5) b.do('cart_' + to, 'cart'); }
function guarded(b) { const g = b.g; let e; while (!(e = g.world.ents.filter(e => g.beastOn(e.id))[0])) b.t(5); b.rest(70); g.interact(e.id, 'gather'); while (g.p.target && !g.fight) g.tick(b.dt); b.defend(); b.busy(); }
/** Wear the best that the level allows. A focused climb is measured in gear made beforehand; a whole game forges its own. */
export function dress(b) { if (b.g.bow()) b.g.unequip('weapon'); const g = b.g, l = g.level('Defence'), t = [...g.D.equip.tiers].filter(t => ['padded', 'copper', 'steel', 'folded'].includes(t.id) && l >= t.level && (b.gift || t.id === 'padded' || g.s.gates.pass && g.level('Smithing') >= Math.max(...Object.values(g.D.recipes).filter(r => r.out.startsWith(t.id + '_') && g.D.items[r.out]?.slot && g.D.items[r.out].slot !== 'weapon').map(r => r.level), 0))).at(-1); if (!t || b.wears === t.id) return; b.wears = t.id; for (const p of g.D.equip.pieces) { const id = `${t.id}_${p.slot}`; if (g.D.items[id].slot in g.s.worn && g.s.worn[p.slot] === id) continue; tidy(b); if (b.gift) g.add(id); else b.get(id, 1); g.equip(id); } tidy(b, 20); }
function waves(b) { const g = b.g; dress(b); b.rest(90); if (g.count('cooked_fish') < 5) b.get('cooked_fish', 14); b.do('caravan_post', 'post', 'go'); b.defend(); while (g.run) { while (g.s.resolve < 60) { const f = g.s.inv.find(s => s && g.D.items[s[0]].food); if (!f) break; g.eat(f[0]); } if (g.s.resolve < 55) { g.bankRun(); break; } g.nextWave(); b.defend(); } }
/** Everything not needed goes to the bank before the pack is full. */
export function tidy(b, spare = 9) { const g = b.g; if (g.s.inv.filter(x => !x).length > spare) return; const e = b.nearest('bank'); b.do(e.id, 'bank'); g.depositAll(); if (g.s.inv.filter(x => !x).length < 20) for (const x of g.s.inv.slice()) if (x && g.D.items[x[0]].kept && x[0] !== 'house_key' && !g.D.cistern.finds[x[0]]) g.deposit(x[0], x[1]); }
export function openTo(b, skill, m) { const g = b.g; return !(m.taught && g.skillShut(m.taught)) && g.level(skill) >= (m.level || 1) && (!m.zone || g.s.gates[m.zone]) && (!m.pick || g.bestTool('pickaxe', m.pick)) && (!m.axe || g.bestTool('axe', m.axe)) && (!m.needs || g.level(m.needs[0]) >= m.needs[1]); }
/** A player who may go anywhere, with iron tools: where a focused climb is measured from. */
export async function ready(cls = 'student') {
  const { newGame } = await import('./load.mjs'), b = new Bot({ game: newGame(), cls }), g = b.g; b.gift = true; for (const k of Object.keys(g.D.gates)) g.s.gates[k] = true; g.s.flags.zabiha = g.s.flags.cartography = true; g.s.stage = 5; for (const q of g.D.questOrder) g.s.quests[q].state = 'done'; g.s.flags.story = g.s.flags.town_open = true; g.s.flags.karim = 'redeemed'; g.add('iron_pickaxe'); g.add('iron_axe'); g.add('house_key'); if (!globalThis.process?.env.WAIT) g.add('hunting_bow'); g.refreshWorld(); g.walk(); return b;
}
/** Climb to a level the way a careful player would: try each method as it opens, then stay with the best. what.tried keeps what was learned. */
export function climb(b, skill, to, log) {
  const g = b.g, M = METHODS[skill], best = (b.tried ||= {})[skill] ||= {}; let n = 0, calls = b.deep = (b.deep || 0) + 1; if (calls > 6) { b.deep = 0; throw new Error('training in circles: ' + skill); }
  const run = m => { b.rest(); m.go(b, 8); tidy(b); };
  while (g.level(skill) < to) {
    if (n++ > 60000) throw new Error('stuck training ' + skill); const open = M.filter(m => openTo(b, skill, m)), l = g.level(skill);
    const next = open.find(m => !best[m.name] || l - best[m.name].at >= 25 && m !== b.liked?.[skill]) || open.sort((x, y) => best[y.name].r - best[x.name].r)[0];
    const h = b.hours, flat = g.s.xp[skill] / g.rate(skill); let k = 0, sum = 0, x = g.s.xp[skill]; const r0 = g.rate(skill);
    do { try { run(next); } catch (e) { if (globalThis.process?.env.LOUD) console.log(skill, next.name, e.message); b.deep = calls; best[next.name] = { r: 0, at: l }; if (open.every(m => best[m.name]?.r === 0)) throw e; break; } sum = g.s.xp[skill] - x; k++; } while (!best[next.name] && b.hours - h < .08 && g.level(skill) < to);
    if (best[next.name]?.r === 0 && !k) continue; const r = sum / ((r0 + g.rate(skill)) / 2) / Math.max(1e-6, b.hours - h) / 1000, old = best[next.name]; best[next.name] = { r: old ? old.r * .7 + r * .3 : r, at: l }; (b.liked ||= {})[skill] = next;
    if (log && g.level(skill) > l && g.level(skill) % 10 === 0) log(`${skill} ${g.level(skill)} at ${b.hours.toFixed(2)} h by ${next.name}`);
  } b.deep--;
}
if (globalThis.process?.argv[1]?.endsWith('trainer.mjs')) {
  for (const skill of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(METHODS)) { const b = await ready(), g = b.g, h = b.hours, w = Date.now(); let err = ''; const at = {}; try { for (const l of [20, 40, 60, 80, 99]) { climb(b, skill, l); at[l] = (b.hours - h).toFixed(1); } } catch (e) { err = '! ' + e.message; }
    const t = b.hours - h; console.log(`${skill.padEnd(12)} ${t.toFixed(1)} h  base x ${(g.D.pace.hours / t).toFixed(2)}  ${JSON.stringify(at)}  ${Object.entries(b.tried[skill]).map(([k, v]) => `${k} ${v.r.toFixed(1)}`).join(', ')} | also ${g.D.skills.filter(k => k !== skill && g.level(k) > 20).map(k => `${k} ${g.level(k)}`).join(', ')} ${err} (${((Date.now() - w) / 1000).toFixed(0)} s)`); }
}
