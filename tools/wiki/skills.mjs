// Skills, stations and the places where things are gathered.
import { D, g, I, ents, seen, flags, w, L, skill, item, thing, who, up, num, pct, uniq, list, coins, bag, xp, level, p, ul, table, section, icon, page, slugOf, regionsOf, plain, slugify } from './core.mjs';
import { linkAll, setsOf } from './shared.mjs';
export const TWENTY = [...D.skills, D.steward.skill], STATION = {}, NODE = {};
for (const r of Object.values(D.recipes)) (STATION[r.at] ||= []).push(r);
export const stationName = at => ents.find(e => e.id === at || e.kind === at)?.name || up(at.replace(/_/g, ' ')), stationEnts = at => ents.filter(e => e.id === at || e.kind === at);
/** Everywhere that food can be cooked over a fire, as the game has it. */
export const HEARTHS = ['oven', 'home_kitchen', 'cookfire'];
for (const [k, d] of Object.entries(D.nodes)) if (ents.some(e => e.kind === k)) NODE[k] = { ...d, req: d.req || 1, tool: g.toolKind(k) ? D.toolKinds[g.toolKind(k)].need[D.nodeTiers[k] || 1] : '', ents: ents.filter(e => e.kind === k) };
for (const [k, d] of Object.entries(D.web.animals)) NODE[k] = { ...d, skill: 'Animal Care', req: d.req || 1, tool: '', ents: ents.filter(e => e.kind === k), animal: true };
export const nodeName = k => k === 'rock' ? 'Rock pile' : NODE[k].ents[0].name;
const drops = k => (D.drops[k] || []).map(([i, n]) => w('node.drop', { item: thing(i), n: num(n) })), ins = r => r.in.map(([i, n]) => `${num(n)} ${thing(i)}`).join(', '), makes = r => `${r.outN > 1 ? num(r.outN) + ' ' : ''}${item(r.out)}`;
const gathering = k => { const n = NODE[k], extra = n.gives ? [thing(n.gives)] : [], fell = D.felled[k] ? [thing(D.felled[k])] : []; return list([thing(n.item), ...extra, ...fell]); };

function requires(u, k) {
  const t = u.text; switch (u.kind) {
    case 'gate': { const G = Object.keys(D.gates).find(x => D.gateRoad[x] === t); return linkAll([...D.gates[G].map(([s, l]) => `${s} ${l}`), ...(G === 'oasis' ? [w('gate.port')] : []), ...(G === 'forest' ? [w('gate.lesson')] : [])].join(', ')); }
    case 'make': { const r = Object.values(D.recipes).find(r => r.skill === k && r.level === u.level && g.lower(r.out) === t); if (r) return `${ins(r)} (${L('station', r.at)})`; const c = D.cook.find(c => g.lower(c[1]) === t); if (k === 'Cooking' && c) return `${thing(c[0])} (${L('station', 'oven')})`; const a = Object.values(D.recipes).find(r => r.skill === k && r.level === u.level && I[r.out].armour && g.tierName(I[r.out]) === t); return a ? L('station', a.at) : ''; }
    case 'quest': { const q = Object.values(D.quests).find(q => q.name === t); return [q.gate ? up(D.gateRoad[q.gate]) : '', ...(q.after || []).map(a => L('quest', a))].filter(Boolean).join(', '); }
    case 'work': { const m = D.board.masters.find(m => t.endsWith(m.name)) || D.board.commissions.find(m => t.endsWith(m.name)) || D.stages.find(s => t === `The masjid: ${s.name}`) || D.upgrades.find(s => t === `The masjid: ${s.name}`) || [D.home.kitchen, ...Object.values(D.life.annex)].find(s => s.name === t); return m ? bag(m.items) : ''; }
    case 'order': { const o = D.orders.find(o => (o.skill || 'Trading') === k && o.level === u.level && t === `${o.n} ${g.lower(o.item)}`); return o ? w('unlock.pays', { coins: coins(o.coins) }) : ''; }
    case 'hall': { const [h, r] = Object.entries(D.ladders).flatMap(([h, R]) => R.map(r => [h, r])).find(([h, r]) => r.level === u.level && t === `${g.text(r.items)}, for ${D.halls.halls[h].name}`) || []; return r ? w('unlock.pays', { coins: coins(r.coins) }) : ''; }
    case 'place': { const n = Object.keys(NODE).find(n => NODE[n].skill === k && t.startsWith(nodeName(n))); return n ? regionsOf(NODE[n].ents) : ''; }
    case 'wear': { const i = Object.values(I).find(i => i.req?.[0] === k && i.req[1] === u.level && g.lower(i.id) === t); return i?.accuracy !== undefined ? w('unlock.weapon', { acc: num(i.accuracy), str: num(i.strength) }) : ''; }
  } return '';
}
const KIND = { gate: 'kind.gate', place: 'kind.place', work: 'kind.work', make: 'kind.make', wear: 'kind.wear', quest: 'kind.quest', order: 'kind.order', hall: 'kind.hall', aim: 'kind.aim' };

/** The picture of a skill: the first thing it gathers, or the first it makes, or its cloak. */
const face = k => Object.values(NODE).filter(n => n.skill === k).sort((a, b) => a.req - b.req)[0]?.item || (k === 'Farming' ? D.farm.harvest.item : k === 'Cooking' ? D.cook[0][1] : Object.values(D.recipes).filter(r => r.skill === k).sort((a, b) => a.level - b.level)[0]?.out) || D.cloaks[k]?.item || D.steward.cloak;
export function buildSkills() {
  for (const k of TWENTY) {
    const stew = k === D.steward.skill, quests = Object.values(D.quests).filter(q => q.skills?.[k] || q.rewards.xp?.[k]), hall = Object.entries(D.halls.halls).find(([, h]) => h.skills.includes(k)), outfit = Object.values(D.clothes.sets).find(s => s.skill === k), cape = Object.entries(D.experts).find(([, c]) => c.skills.includes(k)), pal = Object.entries(D.life.pals.list).find(([id, q]) => (q.skills || D.halls.halls[id]?.skills || []).includes(k));
    const rows = Object.entries(NODE).filter(([, n]) => n.skill === k).sort((a, b) => a[1].req - b[1].req).map(([id, n]) => [L('node', id), n.req, gathering(id), num(n.xp), n.tool || '', regionsOf(n.ents)]);
    if (k === 'Farming') rows.unshift([L('node', 'plot'), 1, thing(D.farm.harvest.item), num(D.farm.plant.xp + D.farm.harvest.xp), '', regionsOf(ents.filter(e => e.kind === 'plot'))]);
    const made = Object.values(D.recipes).filter(r => r.skill === k).sort((a, b) => a.level - b.level).map(r => [makes(r), r.level, ins(r), num(r.xp), L('station', r.at)]); if (k === 'Cooking') made.unshift(...D.cook.map(([a, b, x]) => [item(b), 1, `1 ${thing(a)}`, num(x), L('station', 'oven')]));
    const other = []; if (k === 'Scholarship') other.push(w('train.study', { desk: L('station', 'study_desk'), xp: num(D.web.study.xp) }), w('train.marks', { page: L('sys', 'marks') })); if (k === 'Cartography') other.push(w('train.survey', { page: L('sys', 'marks'), xp: num(D.surveyXp) })); if (k === 'Trading') other.push(w('train.profit'), w('train.caravan', { page: L('sys', 'caravans') }), w('train.orders', { page: L('sys', 'orders') }));
    if (k === 'Construction') other.push(...Object.values(D.board.work).map(b => w('train.board', { board: L('place', 'board'), name: b.label, n: num(b.n), item: thing(b.item), xp: num(b.xp) })), w('train.masjid', { page: L('sys', 'stages') })); if (D.combat.skills.includes(k)) other.push(k === 'Defence' ? w('train.defence', { xp: num(D.combat.xp_defence_per_resolve) }) : w('train.blow', { xp: num(D.combat.xp_attack_per_nerve) }), w('train.combat', { page: L('guide', 'combat') })); if (stew) other.push(w('train.steward', { page: L('sys', 'steward') }));
    const U = stew ? table([w('col.level'), w('col.unlock'), w('col.does')], D.steward.unlocks.map(([l, n, t]) => [l, n, linkAll(t)])) : table([w('col.level'), w('col.unlock'), w('col.kind'), w('col.needs')], g.unlocks(k).map(u => [u.level, linkAll(up(u.text), k), w(KIND[u.kind]), requires(u, k)]));
    page({ type: 'skill', kind: 'skill', id: k, cats: ['skills', ...(D.combat.skills.includes(k) ? ['combat'] : [])], tail: w('desc.skill', { name: k }),
      lead: [p(D.skillInfo[k] || D.steward.info), p(w('skill.lead', { name: k, n: num(TWENTY.length) }))],
      img: icon(face(k)),
      facts: { opens: stew ? list(D.steward.opens.skills.map(s => level(s, D.steward.opens.level))) : D.opensSkill[k] ? L('quest', D.opensSkill[k]) : w('skill.start'), top: num(g.D.xp.length - 1), xp: num(D.xp.at(-1)), hall: hall ? L('place', 'hall_' + hall[0]) : '', trades: Object.values(D.classes).filter(c => c.skills.includes(k)).map(c => c.name).join(', '), from: Object.values(D.people.backgrounds).filter(b => b.skills.includes(k)).map(b => b.name).join(', '), outfit: outfit ? L('set', outfit.id) : '', cloak: item(D.cloaks[k]?.item || D.steward.cloak), pal: pal ? pal[1].name : '' },
      sections: [
        section('training', w('h.training'), [p(linkAll(D.pace.where[k] || w('steward.where', { page: L('sys', 'steward') }), k)), rows.length && table([w('col.place'), w('col.level'), w('col.gives'), w('col.xp'), w('col.tool'), w('col.where')], rows, { cap: w('cap.gather') }), made.length && table([w('col.makes'), w('col.level'), w('col.uses'), w('col.xp'), w('col.at')], made, { cap: w('cap.make') }), ul(other), p(w('skill.xpnote'))]),
        section('unlocks', w('h.unlocks'), [U]),
        section('quests', w('h.quests'), [quests.length && table([w('col.quest'), w('col.asks'), w('col.teaches')], quests.map(q => [L('quest', q.id), q.skills?.[k] ? `${k} ${q.skills[k]}` : '', q.rewards.xp?.[k] ? num(q.rewards.xp[k]) + ' XP' : '']))]),
        section('mastery', w('h.mastery', { n: num(99) }), [ul([D.cloaks[k] ? w('skill.cloak', { cloak: item(D.cloaks[k].item), perk: D.cloaks[k].perk }) : w('skill.cloak', { cloak: item(D.steward.cloak), perk: D.steward.unlocks.at(-1)[2] }), ...(cape ? [w('skill.cape', { cape: item(cape[0]), text: low99(cape[1].text) })] : [])])]),
        section('see', w('h.see'), [ul([outfit && w('skill.outfit', { set: L('set', outfit.id), piece: pct(D.clothes.xp.piece), all: pct(D.clothes.xp.piece * 4 + D.clothes.xp.whole) }), hall && w('skill.hall', { hall: L('place', 'hall_' + hall[0]), n: num(D.halls.entry) }), pal && w('skill.pal', { name: pal[1].name, n: num(D.life.pals.level), page: L('sys', 'pals') })].filter(Boolean))]) ], nav: ['skills'] });
  }
}
const low99 = t => t.replace(/\.$/, '');

export function buildStations() {
  for (const [at, R] of [...Object.entries(STATION), ['oven', null], ['study_desk', null]]) {
    const E = stationEnts(at), e = E[0], ex = g.D.examine[at] || D.moreExamine?.[at] || D.examine[e?.kind], stage = R?.find(r => r.stage)?.stage;
    page({ type: 'station', kind: 'station', id: at, cats: ['stations'], tail: w('desc.station'), lead: [ex && p(ex)].filter(Boolean),
      facts: { where: regionsOf(E), skills: R ? uniq(R.map(r => r.skill)).map(k => skill(k)).join(', ') : skill(at === 'oven' ? 'Cooking' : 'Scholarship'), stage: stage ? w('station.stage', { stage: D.stages[stage - 1].name, page: L('sys', 'stages') }) : at === 'home_kitchen' ? w('station.kitchen', { page: L('sys', 'housing') }) : D.teaches[at] ? L('quest', D.teaches[at]) : '' },
      sections: [ section('makes', w('h.makes'), [R && table([w('col.makes'), w('col.skill'), w('col.level'), w('col.uses'), w('col.xp')], R.slice().sort((a, b) => a.level - b.level).map(r => [makes(r), skill(r.skill), r.level, ins(r), num(r.xp)])), at === 'study_desk' && p(w('train.study', { desk: titleOfDesk, xp: num(D.web.study.xp) }))]),
        ['oven', 'home_kitchen'].includes(at) && section('cook', w('h.cook'), [table([w('col.makes'), w('col.uses'), w('col.xp'), w('col.resolve')], D.cook.map(([a, b, x]) => [item(b), `1 ${thing(a)}`, num(x), num(I[b].food)])), at === 'oven' && p(w('cook.where', { kitchen: L('station', 'home_kitchen'), regions: regionsOf(ents.filter(e => e.kind === 'cookfire')) }))]) ], nav: ['stations'] });
  }
}
const titleOfDesk = stationName('study_desk').toLowerCase();

export function buildNodes() {
  for (const [k, n] of Object.entries(NODE)) page({ type: 'node', kind: 'node', id: k, cats: ['gathering'], tail: w('desc.node'), img: icon(n.item), lead: D.examine[k] || D.moreExamine[k] ? [p(seen(k))] : (flags.push({ kind: 'unsaid', slug: slugOf.node[k] }), []),
    facts: { skill: skill(n.skill), level: num(n.req), tool: n.tool, gives: gathering(k), xp: num(n.xp), where: regionsOf(n.ents) },
    sections: [section('where', w('h.where'), [table([w('col.region'), w('col.spots')], byRegion(n.ents))]), D.drops[k] && section('rare', w('h.rare'), [ul(drops(k))]), k.endsWith('_trail') && section('ways', w('h.ways'), [p(w('node.ways', { page: L('sys', 'hunting') }))])], nav: ['gathering'] });
  const plots = ents.filter(e => e.kind === 'plot'), F = D.farm; page({ type: 'node', kind: 'node', id: 'plot', cats: ['gathering'], tail: w('desc.node'), img: icon(F.harvest.item), lead: [p(seen('plot'))],
    facts: { skill: skill('Farming'), level: num(1), gives: `${num(F.harvest.count)} ${thing(F.harvest.item)}`, xp: num(F.plant.xp + F.harvest.xp), where: regionsOf(plots) },
    sections: [section('work', w('h.work'), [ol2([w('plot.plant', { resolve: num(F.plant.resolve), xp: num(F.plant.xp) }), w('plot.grow', { n: num(D.tuning.GROW_TIME) }), w('plot.harvest', { n: num(F.harvest.count), item: thing(F.harvest.item), xp: num(F.harvest.xp) })])]), section('where', w('h.where'), [table([w('col.region'), w('col.spots')], byRegion(plots))])], nav: ['gathering'] });
}
const ol2 = items => ({ t: 'ol', items }), byRegion = E => { const M = {}; for (const e of E) { const r = regionsOf([e]); M[r] = (M[r] || 0) + 1; } return Object.entries(M).map(([r, n]) => [r, num(n)]); };
