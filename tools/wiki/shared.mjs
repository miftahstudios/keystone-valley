// What several kinds of page need: links in table cells, and where every item comes from and goes to.
import { D, g, I, ents, w, L, skill, item, thing, who, up, low, num, pct, coins, bag, xp, level, regionsOf, slugOf, lookup, tie, table, list } from './core.mjs';
/** Every name the wiki has a page for becomes a link, once in each text. Used for table cells, where the running-text pass does not go. */
export const linkAll = (t, self) => { const F = lookup(), seen = new Set([self && slugOf.skill[self]]); return String(t).replace(F.re, (m, n) => { if (!n) return m; const to = F.to(m); if (!to || seen.has(to)) return m; seen.add(to); return tie(to, m); }); };
export const setsOf = kind => Object.values(D.clothes.sets).filter(s => s.kind === kind);
export const SHOP = { omar: 'market', port: 'port_market', oasis: 'caravanserai_stall', town: 'town_stall', forest: 'forest_stall' };
export const shop = s => s.startsWith('circle_') ? L('place', 'hall_' + s.slice(7), D.shopNames[s]) : L('place', SHOP[s], D.shopNames[s]);
const quests = Object.values(D.quests), regionName = r => D.tasks.regions[r].name;
const stage = q => L('quest', q.id);

/** Every way the game gives an item: [where from, how]. */
export function sources(i) {
  const S = [], add = (a, b = '') => S.push([a, b]);
  for (const [k, d] of Object.entries(D.nodes)) if ((d.item === i || d.gives === i || D.felled[k] === i) && ents.some(e => e.kind === k)) add(L('node', k), `${level(d.skill, d.req || 1)}, ${regionsOf(ents.filter(e => e.kind === k))}`);
  for (const [k, dr] of Object.entries(D.drops)) for (const [it, n] of dr) if (it === i) add(L('node', k), w('source.rare', { n: num(n) }));
  for (const [k, d] of Object.entries(D.web.animals)) if (d.item === i) add(L('node', k), `${level('Animal Care', d.req || 1)}, ${regionsOf(ents.filter(e => e.kind === k))}`);
  if (D.farm.harvest.item === i) add(L('node', 'plot'), w('source.farm', { n: num(D.farm.harvest.count), skill: skill('Farming') }));
  for (const r of Object.values(D.recipes)) if (r.out === i) add(L('station', r.at), `${level(r.skill, r.level)}: ${r.in.map(([x, n]) => `${num(n)} ${thing(x)}`).join(', ')}${r.outN > 1 ? ' ' + w('source.makes', { n: num(r.outN) }) : ''}`);
  for (const [a, b, x] of D.cook) if (b === i) add(L('station', 'oven'), w('source.cook', { item: thing(a), skill: skill('Cooking') }));
  for (const [s, T] of Object.entries(D.shops)) if (T.buy[i]) add(shop(s), w('source.shop', { coins: coins(T.buy[i]) }));
  for (const q of quests) for (const st of q.stages) if (st.gives?.[i]) add(stage(q), w('source.quest', { n: num(st.gives[i]) }));
  for (const q of quests) { const n = Object.entries(q.given || {}).reduce((s, [who, o]) => s + (typeof o === 'object' ? o[i] || 0 : who === i ? o : 0), 0) || q.rewards.items?.[i]; if (n && !q.stages.some(st => st.gives?.[i])) add(stage(q), w('source.quest', { n: num(n) })); }
  for (const e of ents) if (e.kind === 'cache' && e.item === i && e.quest) add(stage(D.quests[e.quest]), w('source.found', { region: regionsOf([e]) }));
  for (const l of D.letters.list) if (l.reward === i) add(L('sys', 'letters'), w('source.letter', { name: l.name }));
  for (const [r, R] of Object.entries(D.tasks.regions)) if (R.item === i) add(L('sys', 'tasks'), w('source.tasks', { tier: D.tasks.tier_names[0], region: R.name }));
  for (const [k, c] of Object.entries(D.cloaks)) if (c.item === i) add(level(k, 99), D.cloaks[k].perk);
  if (i === D.steward.cloak) add(level(D.steward.skill, 99), D.steward.unlocks.at(-1)[2]);
  if (D.experts[i]) add(L('sys', 'cloaks'), D.experts[i].text);
  if (i === 'valley_cloak') add(L('sys', 'cloaks'), w('source.allskills', { n: num(D.skills.length) }));
  if (i === 'restorer_cloak') add(L('sys', 'projects'), w('source.restorer', { n: num(D.board.masters.length) }));
  if (i === 'keepers_cloak') add(L('index', 'quests'), w('source.keeper')); if (i === 'journey_lamp') add(L('sys', 'saving'), w('source.journey'));
  if (D.cistern.finds[i]) add(L('sys', 'cistern'), w('source.cistern'));
  for (const [x, it] of Object.entries(I)) for (const [y, n] of it.search || []) if (y === i) add(item(x), w('source.search', { n: num(n) }));
  for (const b of D.combat.wave_rewards.bands) if (b.items[i]) { const at = S.find(s => s[0] === L('sys', 'caravan_defence') && s.w); if (!at) { const row = [L('sys', 'caravan_defence'), w('source.wave', { n: num(b.from) })]; row.w = 1; S.push(row); } }
  for (const m of D.combat.milestones.rares) if (m.items[i]) add(L('sys', 'caravan_defence'), w('source.milestone', { n: num(m.wave) }));
  for (const j of D.roads.jobs) if (j.basket?.item === i) add(L('sys', 'jobs'), w('source.job', { name: j.name, n: num(j.basket.days) }));
  return S;
}

/** Everything an item is wanted for: [what, how much]. */
export function uses(i) {
  const S = [], add = (a, b = '') => S.push([a, b]), it = I[i];
  for (const r of Object.values(D.recipes)) for (const [x, n] of r.in) if (x === i) add(item(r.out), `${num(n)}, ${L('station', r.at)}, ${level(r.skill, r.level)}`);
  for (const [a, b] of D.cook) if (a === i) add(item(b), `${num(1)}, ${L('station', 'oven')}`);
  for (const q of quests) { const n = q.stages.reduce((s, x) => s + (x.needs?.[i] || 0), 0) + Object.values(D.works).filter(x => x.quest === q.id).reduce((s, x) => s + (x.items?.[i] || 0) + (x.parts || []).reduce((a, y) => a + (y.items?.[i] || 0), 0), 0); if (n) add(stage(q), num(n)); }
  for (const s of D.stages) if (s.items[i]) add(`${L('sys', 'stages')}: ${s.name}`, num(s.items[i])); for (const s of D.upgrades) if (s.items[i]) add(`${L('sys', 'stages')}: ${s.name}`, num(s.items[i]));
  for (const s of [D.home.kitchen, ...Object.values(D.life.annex)]) if (s.items[i]) add(`${L('sys', 'housing')}: ${s.name}`, num(s.items[i]));
  for (const b of Object.values(D.board.work)) if (b.item === i) add(`${L('place', 'board')}: ${b.label}`, num(b.n)); for (const b of D.board.projects) if (b.items[i]) add(`${L('place', 'board')}: ${b.name}`, num(b.items[i])); for (const b of [...D.board.masters, ...D.board.commissions]) if (b.items[i]) add(`${L('sys', 'projects')}: ${b.name}`, num(b.items[i]));
  for (const o of D.orders) if (o.item === i) add(`${L('sys', 'orders')}: ${level(o.skill || 'Trading', o.level)}`, `${num(o.n)}, ${w('unlock.pays', { coins: coins(o.coins) })}`);
  for (const [h, R] of Object.entries(D.ladders)) for (const r of R) if (r.items[i]) add(L('place', 'hall_' + h), `${num(r.items[i])}, ${w('use.rung', { level: num(r.level) })}`);
  for (const [k, r] of Object.entries(D.people.regard.people)) if (r.commission?.items[i]) add(`${who(k)}: ${r.commission.name}`, num(r.commission.items[i]));
  for (const x of D.steward.works) if (x.needs[i]) add(`${L('sys', 'steward')}: ${x.name}`, num(x.needs[i])); for (const j of D.events.repair.jobs) if (j.items[i]) add(`${L('sys', 'events')}: ${j.name}`, num(j.items[i]));
  const down = Object.values(D.cistern.works).reduce((s, x) => s + (x.items?.[i] || 0), 0) + (D.cistern.lift[i] || 0) + (D.cistern.lamp.item === i ? 1 : 0); if (down) add(L('sys', 'cistern'), i === D.cistern.lamp.item ? w('use.lamp') : num(down));
  if (i === 'arrow') add(item('hunting_bow'), w('use.arrow')); if (i === 'snare') add(L('sys', 'hunting'), w('use.snare')); if (it.display) add(L('sys', 'housing'), w('use.display'));
  return S;
}
export const liked = i => Object.entries(D.people.regard.people).filter(([, r]) => r.best === i || r.liked.includes(i)).map(([k, r]) => [who(k), num(r.best === i ? D.people.regard.best : D.people.regard.gift), r.best === i ? w('gift.best') : w('gift.liked')]);
export const prices = i => { const R = Object.entries(D.shops).filter(([, T]) => T.buy[i] || T.sell[i]).map(([s, T]) => [shop(s), T.buy[i] ? num(T.buy[i]) : '', T.sell[i] ? num(T.sell[i]) : '']); return R.length ? table([w('col.shop'), w('col.charges'), w('col.pays')], R) : null; };
