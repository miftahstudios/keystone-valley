// Quest pages: what each asks for, what it gives, and its steps behind a fold.
import { D, g, I, ents, w, L, skill, item, thing, who, up, num, list, coins, bag, xp, level, p, ul, table, section, page, region, regionOf, regionsOf, icon, slugOf, flags } from './core.mjs';
import { linkAll } from './shared.mjs';
export const ACT = {}; for (const a of D.acts.acts) for (const q of a.quests) ACT[q] = a;
export const LATE = new Set(D.acts.acts.filter(a => a.n >= 4).flatMap(a => a.quests)); // the last two acts
for (const q of D.miniOrder) if ((D.quests[q].after || []).some(a => LATE.has(a))) LATE.add(q); LATE.add('own_marwan');
const leads = Object.values(D.quests);
/** The materials a repair in a quest takes, for the step that asks for it. */
const workOf = (q, st) => { const [verb, what] = (st.on || '').split(':'); if (verb !== 'work') return {}; const M = {}; for (const [k, x] of Object.entries(D.works)) if (x.quest === q.id && (!st.id || x.stage === st.id)) for (const part of x.parts || [x]) for (const [i, n] of Object.entries(part.items || {})) M[i] = (M[i] || 0) + n; return M; };
function step(q, st) {
  const out = [linkAll(st.text)]; if (st.ready) out.push(linkAll(st.ready)); if (st.then) out.push(linkAll(st.then));
  const need = workOf(q, st), told = JSON.stringify([st.text, st.then]); if (Object.keys(need).length && !Object.values(need).every(n => told.includes(String(n)))) out.push(w('step.work', { bag: bag(need) })); if (st.on === 'work:household') for (const [k, x] of Object.entries(D.works)) if (x.quest === q.id && x.items) out.push(`${ents.find(e => e.id === k)?.name || ''}: ${bag(x.items)}.`);
  if (st.wants && !st.then) out.push(w('step.each', { bag: bag(st.wants) })); if (st.gives) out.push(w('step.gives', { bag: bag(st.gives) })); if (st.options) out.push(w('step.choices', { list: st.options.map(o => `“${o.label}”`).join(', ') })); return out.join(' ');
}
/** What a choice in this quest is remembered as, and whose Regard it moves. */
const remembered = q => Object.values(D.deeds).filter(d => d.from[0] === 'choice' && d.from[1] === q.id).map(d => { const st = q.stages.find(s => s.options?.some(o => o.value === d.from[2])), o = st?.options.find(o => o.value === d.from[2]); const M = Object.entries(D.people.regard.moved[d.id] || {}); return [o ? `“${o.label}”` : '', d.text, M.map(([k, n]) => `${who(k)} ${n > 0 ? '+' : '−'}${num(Math.abs(n))}`).join(', ')]; });
/** Where a quest is given, in the game's words, with the region behind it when they do not name it. */
const placed = (text, r) => !r || text.includes(r.split('|')[0]) ? text : `${text} (${r})`;
export function buildQuests() {
  const run = (L0, i) => ({ prev: L0[i - 1], next: L0[i + 1] });
  for (const id of [...D.questOrder, ...D.miniOrder]) {
    const q = D.quests[id], mini = D.miniOrder.includes(id), A = ACT[id], giver = ents.find(e => e.id === q.giver), order = mini ? D.miniOrder : D.questOrder, at = order.indexOf(id), near = run(order, at);
    const asks = [...Object.entries(q.skills || {}).map(([k, l]) => level(k, l)), ...(q.after || []).map(a => w('need.quest', { quest: L('quest', a) })), ...(q.gate ? [w('need.gate', { road: region(q.gate, up(D.gateRoad[q.gate])) })] : []), ...(q.regard ? [w('need.regard', { n: num(q.regard), who: who(q.giver) })] : [])];
    const next = leads.filter(x => (x.after || []).includes(id)), opens = Object.entries(D.opensSkill).filter(([, x]) => x === id).map(([k]) => skill(k)), taught = Object.entries(D.teaches).filter(([, x]) => x === id && slugOf.station[Object.entries(D.teaches).find(([, y]) => y === x)[0]]).map(([k]) => k).filter(k => slugOf.station[k]).map(k => L('station', k));
    page({ type: 'quest', kind: 'quest', id, cats: [mini ? 'miniquests' : 'act-' + A.n, 'quests', ...(giver && ['port', 'pass', 'oasis', 'forest'].includes(regionOf(giver)) ? [regionOf(giver)] : [])], tail: w('desc.quest'),
      img: { src: `people/${q.giver}.webp`, alt: g.npcName(q.giver), w: 320, h: 320 }, lead: [p(q.desc)],
      facts: { act: mini ? w('quest.mini') : `${num(A.n)}: ${A.name}`, giver: who(q.giver), place: placed(linkAll(up(q.place)), giver ? regionsOf([giver]) : ''), skills: Object.entries(q.skills || {}).map(([k, l]) => level(k, l)).join(', '), after: (q.after || []).map(a => L('quest', a)).join(', '), road: q.gate ? up(D.gateRoad[q.gate]) : '', regard: q.regard ? num(q.regard) : '', qp: q.rewards.qp ? num(q.rewards.qp) : '', coins: q.rewards.coins === undefined ? '' : coins(q.rewards.coins), xp: xp(q.rewards.xp), prev: near.prev ? L('quest', near.prev) : '', next: near.next ? L('quest', near.next) : '' },
      sections: [
        section('requirements', w('h.requirements'), [asks.length ? ul(asks) : p(w('quest.none')), p(w('quest.only'))]),
        section('walkthrough', w('h.walkthrough'), [{ t: 'ol', items: q.stages.map(st => step(q, st)) }], { spoiler: true }),
        section('rewards', w('h.rewards'), [ul([q.rewards.qp && w('reward.qp', { n: num(q.rewards.qp), page: L('sys', 'qp') }), q.rewards.coins && coins(q.rewards.coins), ...Object.entries(q.rewards.xp || {}).map(([k, n]) => `${num(n)} ${skill(k)} XP`), opens.length && w('reward.opens', { list: list(opens) }), taught.length && w('reward.bench', { list: list(taught) }), giver && D.people.regard.people[q.giver] && w('reward.regard', { n: num(mini ? D.people.regard.mini : D.people.regard.quest), who: who(q.giver), page: L('sys', 'regard') })].filter(Boolean))]),
        remembered(q).length && section('choices', w('h.choices'), [table([w('col.answer'), w('col.remembered'), w('col.regard')], remembered(q))], { spoiler: true }),
        next.length && section('next', w('h.next'), [ul(next.map(x => L('quest', x.id)))]) ], nav: ['quests'] });
  }
}
