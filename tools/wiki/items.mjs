// Items, clothing sets and armour sets.
import fs from 'node:fs';
import { D, g, I, w, L, skill, item, thing, who, up, num, pct, coins, level, p, ul, table, section, icon, page, slugOf } from './core.mjs';
import { sources, uses, liked, prices, linkAll, shop } from './shared.mjs';
const F = D.home.furniture, BOOKS = ['bound_book', 'sketch_map', 'route_map', 'valley_chart', 'copied_ledger', 'copied_almanac', 'pressed_atlas'], CROPS = ['wheat', 'herbs', 'flax', 'dates', 'olives', 'honey', 'wool', 'milk', 'raw_meat', 'pelt', 'birds_nest', 'shells', 'herb_bundle'];
/** The shelves of the item index, in order. An item sits on the first that takes it. */
export const GROUPS = { tools: i => !!D.tools[i.id]?.kind, weapons: i => i.slot === 'weapon' || i.slot === 'ammo' || i.id === 'snare', cloaks: i => i.slot === 'cape', jewellery: i => ['ring', 'neck'].includes(i.slot), fish: i => /fish$/.test(i.id), food: i => !!(i.food || i.tea) && !CROPS.includes(i.id), crops: i => CROPS.includes(i.id), furniture: i => !!F[i.id], books: i => BOOKS.includes(i.id), keepsakes: i => !!(i.kept || i.display || i.power), materials: () => true };
export const groupOf = i => Object.keys(GROUPS).find(k => GROUPS[k](i));
export const isLate = i => /^cist_/.test(i.id) || /^key_/.test(i.id) || ['keepers_cloak', 'journey_lamp'].includes(i.id);
export const SLOT = { head: 'slot.head', cape: 'slot.cape', neck: 'slot.neck', weapon: 'slot.weapon', ammo: 'slot.ammo', body: 'slot.body', shield: 'slot.shield', legs: 'slot.legs', hands: 'slot.hands', feet: 'slot.feet', ring: 'slot.ring' };
/** An item's own words, and the number of the line when the owner has not written it yet. */
const NUMBERS = JSON.parse(fs.readFileSync(new URL('../placeholder-numbers.json', import.meta.url), 'utf8')).map(x => x.key);
export const about = i => /PLACEHOLDER/.test(i.examine) ? '' : i.examine;
export const singles = Object.values(I).filter(i => !i.fit && !(i.armour && i.tier) && i.id !== 'key_brass');
export const TIERS = D.equip.tiers.map(t => ({ ...t, pieces: Object.values(I).filter(i => i.armour && i.tier === t.id) }));
const effects = i => [i.food && w('item.food', { n: num(i.food) }), i.tea && w('item.tea', { n: num(D.tuning.TEA_MAX), min: num(D.tuning.TEA_TIME / 60) }), i.bow && w('item.bow'), i.hands === 2 && w('item.two'), i.slot === 'cape' && !i.fit && w('item.cape'), ['ring', 'neck'].includes(i.slot) && w('item.jewel'), i.womenOnly && w('item.women'), i.display && w('item.display', { page: L('sys', 'housing') }), D.tools[i.id]?.kind && toolText(i.id)].filter(Boolean);
const toolText = id => { const t = D.tools[id], can = Object.entries(D.nodeTiers).filter(([k, n]) => n <= t.tier && slugOf.node[k] && D.nodes[k] && g.toolKind(k) === t.kind).map(([k]) => L('node', k)); return w('item.tool', { list: can.join(', ') }); };
export const groupTitle = k => w('group.' + k);
export function buildItems() {
  for (const i of singles) {
    if (slugOf.item[i.id] === slugOf.sys.key) continue; // the Completionist Key has a page of its own
    const src = sources(i.id), use = uses(i.id), love = liked(i.id), P = prices(i.id), eff = effects(i), grp = groupOf(i), open = Object.entries(D.shops).filter(([s]) => s !== 'town').map(x => x[1]), sells = open.map(T => T.sell[i.id] || 0), buys = open.map(T => T.buy[i.id]).filter(Boolean), power = i.power && D.tasks.regions[i.power], cloak = Object.entries(D.cloaks).find(([, c]) => c.item === i.id);
    page({ type: 'item', kind: 'item', id: i.id, cats: [grp, 'items'], tail: w('desc.item'), img: icon(i.id), lead: [about(i) ? p(i.examine) : { t: 'todo', at: 'item:' + i.id, n: NUMBERS.findIndex(k => k === 'hunt_snare_item' && i.id === 'snare') + 1 }],
      facts: { type: groupTitle(grp), slot: i.slot ? w(SLOT[i.slot]) : '', level: i.req ? level(...i.req) : '', accuracy: i.accuracy !== undefined ? num(i.accuracy) : '', strength: i.strength !== undefined ? num(i.strength) : '', hands: i.slot === 'weapon' ? w(i.hands === 2 ? 'hands.two' : 'hands.one') : '', weight: i.weight ? num(i.weight) : '', food: i.food ? `${num(i.food)} ${L('sys', 'resolve', 'Resolve')}` : '', buy: buys.length ? coins(Math.min(...buys)) : '', sell: Math.max(...sells) ? coins(Math.max(...sells)) : '', material: i.slot && i.material ? up(i.material) : '' },
      sections: [ eff.length && section('does', w('h.does'), [ul(eff)]), power && section('powers', w('h.powers'), [table([w('col.tier'), w('col.power')], power.powers.map((t, n) => [D.tasks.tier_names[n], linkAll(t)]), { still: true })]), cloak && section('does', w('h.does'), [p(cloak[1].perk)]),
        section('sources', w('h.sources'), [src.length ? table([w('col.source'), w('col.how')], src) : null]), use.length && section('uses', w('h.uses'), [table([w('col.for'), w('col.amount')], use)]),
        P && section('prices', w('h.prices'), [P, p(w('price.note', { page: L('sys', 'money') }))]), love.length && section('gifts', w('h.gifts'), [table([w('col.person'), w('col.regardgain'), w('col.note')], love)]) ], nav: ['items-' + grp] });
    if (!src.length) nowhere.push(i.id);
  }
}
export const nowhere = [];

export function buildSets() {
  const C = D.clothes, slotName = k => w(SLOT[k]);
  for (const s of Object.values(C.sets)) {
    const hall = Object.entries(D.halls.halls).find(([, h]) => h.skills.includes(s.skill)), cls = D.classes[s.cls], at = s.kind === 'work' ? shop('circle_' + hall[0]) : s.kind === 'garb' ? w('set.tailor', { page: who('tailor') }) : w('set.posts', { page: L('sys', 'caravans') });
    page({ type: 'set', kind: 'set', id: s.id, cats: ['clothing', s.kind === 'work' ? 'work-clothes' : s.kind === 'garb' ? 'trade-clothes' : 'clothing'].filter((x, n, A) => A.indexOf(x) === n), tail: w('desc.set'), img: icon(s.pieces.body), lead: [p(w('set.lead', { name: s.name, n: num(C.slots.length) })), p(I[s.pieces.body].examine)],
      facts: { kind: w('setkind.' + s.kind), skill: s.skill ? skill(s.skill) : '', trade: cls ? cls.name : '', pieces: num(C.slots.length), price: coins(s.price.set), at },
      sections: [ section('pieces', w('h.pieces'), [{ ...table([w('col.piece'), w('col.slot'), w('col.price')], C.slots.map(k => [I[s.pieces[k]].name + (I[s.pieces[k]].nameHer ? w('set.her', { name: I[s.pieces[k]].nameHer }) : ''), slotName(k), coins(s.price[k])]), { still: true }), icons: C.slots.map(k => icon(s.pieces[k]).src) }, p(w('set.whole', { coins: coins(s.price.set) }))]),
        section('does', w('h.does'), [ul(s.kind === 'work' ? [w('set.piece', { skill: skill(s.skill), n: pct(C.xp.piece) }), w('set.all', { n: pct(C.xp.piece * 4 + C.xp.whole) }), w('set.fixed')] : s.kind === 'road' ? [w('set.road', { n: pct(C.road.speed - 1) })] : [w('set.looks')])]),
        section('get', w('h.get'), [ul(s.kind === 'work' ? [w('set.hall', { hall: L('place', 'hall_' + hall[0]), n: num(D.halls.entry) }), w('set.free', { hall: L('place', 'hall_' + hall[0]) })] : s.kind === 'garb' ? [w('set.garb', { page: who('tailor'), trade: cls.name }), w('set.start')] : [w('set.road.get', { page: L('sys', 'caravans') })])]) ], nav: ['clothing'] });
  }
  for (const t of TIERS) {
    const R = Object.values(D.recipes).filter(r => t.pieces.some(i => i.id === r.out)), ats = [...new Set(R.map(r => r.at))], weapon = Object.values(I).filter(i => i.slot === 'weapon' && i.tier === t.id), waves = D.combat.milestones.rares.filter(m => Object.keys(m.items).some(i => t.pieces.some(x => x.id === i))), sum = t.pieces.reduce((a, i) => a + i.armour, 0), two = sum - (t.pieces.find(i => i.slot === 'shield')?.armour || 0), full = Object.values(D.combat).length && (n => pct(Math.min(D.combat.reduction_cap, n / D.combat.armour_div)));
    page({ type: 'armour', kind: 'set', id: 'armour_' + t.id, cats: ['armour', 'combat'], tail: w('desc.armour'), img: icon(t.pieces.find(i => i.slot === 'body').id), lead: [p(w('armour.lead', { name: t.name, n: num(t.pieces.length) }))],
      facts: { level: level(...t.pieces[0].req), pieces: num(t.pieces.length), armour: num(sum), weight: num(Math.round(t.pieces.reduce((a, i) => a + i.weight, 0) * 10) / 10), material: up(t.material), at: ats.map(a => L('station', a)).join(', ') || L('sys', 'caravan_defence'), weapon: weapon.map(i => item(i.id)).join(', ') },
      sections: [ section('pieces', w('h.pieces'), [{ ...table([w('col.piece'), w('col.slot'), w('col.armour'), w('col.weight'), w('col.how')], t.pieces.map(i => { const r = R.find(r => r.out === i.id), m = waves.find(m => m.items[i.id]); return [i.name, slotName(i.slot), num(i.armour), num(i.weight), r ? `${level(r.skill, r.level)}: ${r.in.map(([x, n]) => `${num(n)} ${thing(x)}`).join(', ')}${m ? '; ' + w('source.milestone', { n: num(m.wave) }) : ''}` : m ? w('source.milestone', { n: num(m.wave) }) : '']; }), { still: true }), icons: t.pieces.map(i => icon(i.id).src) }]),
        section('does', w('h.does'), [ul([w('armour.set', { n: num(t.pieces.length) }), w('armour.two', { n: num(t.pieces.length - 1) }), w('armour.press', { n: full(sum), m: full(two) }), w('armour.page', { page: L('guide', 'combat') })])]) ], nav: ['armour'] });
  }
}
