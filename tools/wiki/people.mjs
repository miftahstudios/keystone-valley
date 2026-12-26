// The people of the valley.
import { D, g, I, ents, w, L, skill, item, thing, who, up, low, num, coins, bag, xp, level, clock, p, ul, table, section, page, region, regionOf, regionsOf, icon, slugOf, list, uniq } from './core.mjs';
import { linkAll, shop } from './shared.mjs';
const day = D.days.people, homes = Object.entries(D.homes.homes);
/** People with a page. The travellers met on the road, the five who bar it and the cat have theirs elsewhere, or are added by name. */
export const PEOPLE = uniq(ents.filter(e => e.kind === 'npc' && !/^(pilgrim|walk)_/.test(e.id) && e.id !== 'crew_2').map(e => e.id)).filter(k => day[k] || D.examine[k]); if (!PEOPLE.includes('maroosh')) PEOPLE.push('maroosh');
export const LATEP = ['factor', 'marwan', 'crew_1'];
const placeName = id => { const P = D.days.places[id], h = homes.find(([k]) => k === id); return h?.[1].name || P?.name || ''; };
const say = t => up(t.replace(/\^/g, '')), at = (id, k) => { const h = homes.find(([x]) => x === id); if (h?.[1].who?.includes(k)) return w('day.home'); const n = placeName(id); if (!n) throw new Error('No name for the place ' + id); return n; };
const shopOf = { omar: 'omar', fadi: 'port', huda: 'oasis', marwan: 'town' };
export const roleOf = k => day[k]?.role || (k === 'maroosh' ? w('role.cat') : '');
const friend = k => D.people.regard.people[k];
export function buildPeople() {
  for (const k of PEOPLE) {
    const e = ents.find(e => e.id === k), P = day[k], ex = D.examine[k] || D.moreExamine?.[k], R = friend(k), home = homes.find(([, h]) => h.who?.includes(k)), mine = Object.values(D.quests).filter(q => q.giver === k), hall = Object.entries(D.halls.halls).find(([, h]) => h.master === k), S = shopOf[k];
    const rows = (P?.day || []).map(([m, id, t]) => [clock(m), at(id, k), linkAll(say(t))]), special = []; if (P?.rain) special.push([w('day.rain', { from: clock(P.rain[0]), to: clock(P.rain[1]) }), at(P.rain[2], k), linkAll(say(P.rain[3]))]); if (P?.jumuah) special.push([w('day.jumuah', { from: clock(P.jumuah[0]), to: clock(P.jumuah[1]) }), at(P.jumuah[2], k), linkAll(say(P.jumuah[3]))]);
    const later = (P?.later || []).map(x => [linkAll(say(x.say || '')), x.at ? `${clock(x.at[0])}–${clock(x.at[1])}` : '', at(x.place, k), linkAll(say(x.what || ''))]);
    const gifts = R ? [[item(R.best), num(D.people.regard.best), w('gift.best')], ...R.liked.map(i => [item(i), num(D.people.regard.gift), w('gift.liked')])] : [], c = R?.commission;
    page({ type: 'person', kind: 'person', id: k, cats: ['people', ...(e ? [regionOf(e) === 'closed' ? 'oasis' : regionOf(e)] : [])], tail: w('desc.person'), img: k === 'maroosh' ? undefined : { src: `people/${k}.webp`, alt: titled(k), w: 320, h: 320 }, lead: [ex ? p(ex) : { t: 'todo', at: `person:${k}` }],
      facts: { role: roleOf(k), where: e ? regionsOf([e]) : '', home: home ? home[1].name : '', shop: S ? shop(S) : '', circle: hall ? L('place', 'hall_' + hall[0]) : '', quests: mine.length ? num(mine.length) : '', regard: R ? w('yes') : '' },
      sections: [ rows.length && section('day', w('h.day'), [table([w('col.time'), w('col.where'), w('col.doing')], rows, { still: true }), special.length && table([w('col.when'), w('col.where'), w('col.doing')], special, { still: true, cap: w('cap.special') })]),
        later.length && section('later', w('h.later'), [table([w('col.after'), w('col.time'), w('col.where'), w('col.doing')], later, { still: true })], { spoiler: true }),
        mine.length && section('quests', w('h.quests'), [ul(mine.map(q => `${L('quest', q.id)}${q.mini ? ` (${w('quest.mini').toLowerCase()})` : ''}`))]),
        R && section('regard', w('h.regard'), [p(w('regard.lead', { page: L('sys', 'regard') })), table([w('col.gift'), w('col.regardgain'), w('col.note')], gifts, { still: true }), ul([c && w('regard.commission', { name: c.name, tier: D.people.regard.tiers[1][1], n: num(D.people.regard.tiers[1][0]), bag: bag(c.items), coins: coins(c.coins), xp: xp(c.xp) }), R.price && w('regard.price', { shop: shop(R.price.shop), n: num(D.people.regard.price * 100) + '%', tier: D.people.regard.tiers[1][1] }), home?.[1].regard && w('regard.home', { name: home[1].name, n: num(home[1].regard) }), home?.[1].gender && w(home[1].gender === 'girl' ? 'home.sisters' : 'home.brothers')].filter(Boolean))]),
        D.life.guest.when[k] && section('guest', w('h.guest'), [p(w('guest.may', { page: L('sys', 'housing') }))]) ], nav: ['people'] });
  }
}
export const titled = k => k === 'maroosh' ? 'Maroosh' : k === 'crew_1' ? w('person.crew') : up(g.npcName(k));
