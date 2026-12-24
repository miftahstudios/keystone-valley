// What each level of a skill brings, read from the same tables the rules use, so the list on a skill's page can never promise what the game does not have.
const GROUPS = [['gate', 'Open'], ['place', ''], ['work', ''], ['make', 'Make'], ['wear', 'Wear'], ['quest', 'Quest'], ['order', 'Standing order at the Port'], ['hall', 'Work order'], ['aim', 'A mark to aim for']];
export const unlockRules = {
  /** Every step of one skill, lowest first: { level, kind, text }. 'aim' opens nothing: it names something the game already has as a goal for that level. */
  unlocks(skill) {
    const memo = this.unlockMemo ||= {}; if (memo[skill]) return memo[skill];
    const D = this.D, out = [], add = (level, kind, text) => { if (!out.some(o => o.level === level && o.kind === kind && o.text === text)) out.push({ level, kind, text }); }, low = i => this.lower(i);
    const called = {}; for (const e of this.world.ents) if (e.name) called[e.kind] ||= e.kind === 'rock' ? 'Rock pile' : e.name;
    for (const [g, L] of Object.entries(D.gates)) for (const [k, l] of L) if (k === skill) add(l, 'gate', D.gateRoad[g]);
    for (const [k, d] of Object.entries(D.nodes)) if (d.skill === skill && called[k]) { const tier = D.nodeTiers[k] || 1; add(d.req || 1, 'place', called[k] + (tier > 1 ? ` (needs ${D.toolKinds[this.toolKind(k)].need[tier]})` : '')); }
    if (skill === 'Animal Care') for (const [k, a] of Object.entries(D.web.animals)) if (called[k]) add(a.req || 1, 'place', called[k]);
    for (const [at, k, t] of D.unlocks.places) if (k === skill) add(at, 'place', t);
    for (const r of Object.values(D.recipes)) if (r.skill === skill && !D.items[r.out].armour) add(r.level, 'make', low(r.out));
    const tier = new Set(); for (const r of Object.values(D.recipes)) { const i = D.items[r.out]; if (r.skill === skill && i.armour && !tier.has(i.tier + r.level)) { tier.add(i.tier + r.level); add(r.level, 'make', this.tierName(i)); } }
    if (skill === 'Cooking') for (const [, out2] of D.cook) add(1, 'make', low(out2));
    for (const i of Object.values(D.items)) if (i.req?.[0] === skill) add(i.req[1], 'wear', i.armour ? this.tierName(i) : low(i.id));
    for (const q of Object.values(D.quests)) if (q.skills?.[skill]) add(q.skills[skill], 'quest', q.name);
    for (const c of D.board.commissions) if (c.skill === skill) add(61, 'work', `Master commission: ${c.name}`);
    for (const p of D.board.masters) if (p.skill === skill) add(p.level, 'work', `Grand project: ${p.name}`);
    for (const m of Object.values(D.marks)) if (skill === 'Scholarship') add(m.level, 'work', "A builder's mark to read");
    for (const w of Object.values(D.cistern.works)) if (w.skill === skill) add(w.level, 'work', `The Old Cistern: ${{ Open: skill === 'Smithing' ? 'a lock' : 'a valve', Shore: 'a roof to prop', Clear: 'rubble to clear' }[w.verb] || w.verb.toLowerCase()}`);
    if (skill === 'Construction') { D.stages.forEach(s => add(s.level, 'work', `The masjid: ${s.name}`)); for (const u of D.upgrades) add(u.level, 'work', `The masjid: ${u.name}`); add(D.home.kitchen.level, 'work', D.home.kitchen.name); add(D.cistern.level, 'work', 'The Old Cistern opens'); for (const r of Object.values(D.life.annex)) if (r.level) add(r.level, 'work', r.name); }
    if (D.steward.needs?.[skill] || ['Construction', 'Carpentry', 'Smithing'].includes(skill)) add(80, 'work', `${D.steward.skill} opens, with ${['Construction', 'Carpentry', 'Smithing'].filter(k => k !== skill).join(' and ')} at 80 too`);
    for (const o of D.orders) if ((o.skill || 'Trading') === skill) add(o.level, 'order', `${o.n} ${low(o.item)}`);
    for (const [h, L] of Object.entries(D.ladders)) { const H = D.halls.halls[h]; if (H.skills.includes(skill)) for (const r of L) { const i = Object.keys(r.items)[0], by = D.unlocks.makes[i] || Object.values(D.recipes).find(x => x.out === i)?.skill; if (by === skill || skill === 'Construction') add(r.level, 'hall', `${this.text(r.items)}, for ${H.name}`); } }
    for (const [at, k, t] of D.unlocks.aims) if (k === skill) add(at, 'aim', t);
    if (D.cloaks[skill]) add(99, 'wear', 'the Mastery Cloak'); const G = GROUPS.map(g => g[0]);
    return memo[skill] = out.sort((a, b) => a.level - b.level || G.indexOf(a.kind) - G.indexOf(b.kind));
  },
  /** The same, a row for each level, with what is alike on one line. */
  unlockRows(skill) { const M = new Map(); for (const u of this.unlocks(skill)) { const r = M.get(u.level) || M.set(u.level, new Map()).get(u.level); (r.get(u.kind) || r.set(u.kind, []).get(u.kind)).push(u.text); } return [...M].map(([level, r]) => ({ level, lines: [...r].map(([k, t]) => { const h = GROUPS.find(g => g[0] === k)[1]; return (h ? `${h}: ` : '') + t.join(k === 'work' || k === 'quest' ? '; ' : ', '); }) })); },
  tierName(i) { return `${i.name.replace(/ \S+$/, '').toLowerCase()} armour`.replace('armour armour', 'armour'); },
};
