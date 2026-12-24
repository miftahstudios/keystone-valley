// E5 and E6: cloaks and their perks, the Completionist Key, miniquests' lost property, and the calendar's three events.
export const masteryRules = {
  // ---- cloaks
  /** Is this skill's perk with the player now? The skill's own cloak gives it, and the Valley's Cloak gives them all. */
  perk(skill) { const c = this.s.worn.cape; return !!c && (c === 'valley_cloak' || c === this.D.cloaks[skill].item); },
  /** One extra from a node, flat and without a roll: at every cut, the first from a full one, or the last. It teaches nothing and tries for no rare find. */
  perkNode(e, n) { const d = this.D.nodes[e.kind], w = this.D.cloaks[d.skill]?.gives; if (!w?.nodes?.includes(e.kind) || !this.perk(d.skill)) return; if (w.on === 'first' && n.charges !== d.charges - 1 || w.on === 'last' && n.charges > 0) return; const item = w.item || d.item; this.give({ [item]: 1 }); this.emit('got', { item, n: 1, at: e }); },
  /** What a recipe takes and makes for this player now. */
  making(r) { if (r.made) return r; const w = this.D.cloaks[r.skill]?.gives; if (!w || !(w.less?.[r.out] || w.more?.[r.out]) || !this.perk(r.skill)) return r; return { ...r, in: r.in.map(([k, n]) => [k, n - (w.less?.[r.out]?.[k] || 0)]), outN: r.outN + (w.more?.[r.out] || 0), name: r.name.replace(/ x\d+$/, ` x${r.outN + (w.more?.[r.out] || 0)}`), made: true }; },
  cloaksWon() { return Object.values(this.D.cloaks).filter(c => this.s.awards[c.item]).length; },
  /** All twenty skills at 99: the nineteen, and Stewardship. */
  twenty() { const L = [...this.D.skills, this.D.steward.skill]; return [L.filter(k => (k === this.D.steward.skill ? this.stewardLevel() : this.level(k)) >= 99).length, L.length]; },
  /** The Key's list, fixed and shown in the Journal from the first day (the owner's pacing pass). Whoever earned it under the older, shorter list keeps it. */
  keyParts() { const D = this.D, s = this.s, R = D.record.filter(a => !a.key), c = this.caveCount().marks, deep = Object.keys(D.cistern.deep.marks), told = [...D.questOrder, ...this.minis()]; return [['All twenty skills at 99, Stewardship among them', ...this.twenty()], ['Every quest and miniquest', told.filter(q => this.isDone(q)).length, told.length], ['Every Mastery Cloak', this.cloaksWon(), Object.keys(D.cloaks).length], ['Every entry in the Valley Record', R.filter(a => s.record[a.id]).length, R.length], ['Every mark in the old cistern', c[0] + deep.filter(m => s.steward.marks[m]).length, c[1] + deep.length], ['Every region task', ...this.tasksDone()]]; },
  checkAwards(quiet) {
    this.checkPals(quiet); const s = this.s, D = this.D, stew = this.checkSteward(quiet), give = (id, small, text) => { if (s.awards[id]) return; s.awards[id] = s.day; this.give({ [id]: 1 }); if (quiet) this.note(`${this.name(id)} is yours.`); else this.emit('award', { item: id, small, text }); };
    for (const [k, c] of Object.entries(D.cloaks)) if (this.level(k) >= 99) give(c.item, `Mastery: ${k}`, c.perk); for (const [id, c] of Object.entries(D.experts)) if (c.skills.every(k => this.level(k) >= 99)) give(id, c.small, c.text); if (D.skills.every(k => this.level(k) >= 99)) give('valley_cloak', 'Every skill at 99', 'Every perk, in one cloak.'); if (stew) give(stew, 'Mastery: Stewardship', 'Salvage gives one more part each time.');
    if (s.one && s.flags.story) give('journey_lamp', 'One Journey', 'The story told from beginning to end, with nothing taken back.'); if (D.questOrder.every(q => this.isDone(q))) give('keepers_cloak', 'Every quest done', 'Nobody in the valley is waiting for help.'); if (!s.awards.key_gold && !s.awards.key_brass && s.awards.valley_cloak && this.keyParts().every(p => p[1] >= p[2])) give(s.look.gender === 'boy' ? 'key_brass' : 'key_gold', 'The Completionist Key', 'There is nothing left undone.');
  },
  recover(e) { if (!this.add(e.item)) return this.banner('Your pack is full.'); this.emit('got', { item: e.item, n: 1, at: e }); this.banner(`You find the ${this.lower(e.item)}.`); this.event('recover'); this.event('find:' + e.quest); this.emit('change'); this.autosave(); },

  // ---- the calendar. Jumu'ah is every seventh day, and the week begins on it.
  week() { return Math.floor(this.s.day / 7); }, jumuah() { return this.s.day % 7 === 0; }, daysToJumuah() { return 7 - this.s.day % 7; },
  palmToday() { const L = this.D.events.palm.places.map((p, i) => [p, i]).filter(([p]) => !p.gate || this.s.gates[p.gate]); return L[this.s.day % L.length][1]; },
  palmDone() { return this.s.events.palm === this.s.day; },
  pilgrimSet() { const L = this.D.events.pilgrims.sets.map((p, i) => [p, i]).filter(([p]) => !p.gate || this.s.gates[p.gate]); const now = this.s.events.pilgrims; return now?.week === this.week() ? now.set : L[this.week() % L.length][1]; },
  pilgrimsFound() { const P = this.s.events.pilgrims; return P?.week === this.week() ? P.found : []; },
  repairNow() { return this.week() % this.D.events.repair.jobs.length; }, repairDone() { return this.s.events.repair === this.week(); },
  eventHere(e) { return e.kind === 'fallen_palm' ? e.base === this.palmToday() && !this.palmDone() : e.kind === 'repair_site' ? e.base === this.repairNow() : e.base === this.pilgrimSet() && !this.pilgrimsFound().includes(e.id); },
  newEvents() { if (this.jumuah()) this.note("It is Jumu'ah: a new week. The Lost Pilgrims, the Repair Call and three trouble jobs are on the notice board."); this.note(`Notice board: a palm is down on the ${this.D.events.palm.places[this.palmToday()].name}.`); },
  reward(name, q, on) { this.s.coins += q.coins; for (const [k, v] of Object.entries(q.xp)) this.gain(k, v); this.event(on); this.emit('coins', q.coins); this.emit('event', { name, coins: q.coins, xp: q.xp, on }); this.emit('built'); this.emit('change'); this.autosave(); },
  clearPalm(e) { if (!this.bestTool('axe', 1)) return this.banner('This needs a hatchet.'); if (this.worn_out()) return; this.act = { kind: 'job', id: e.id, verb: 'clear', t: 0, every: .8, left: this.D.events.palm.cuts, total: this.D.events.palm.cuts }; this.emit('change'); },
  jobTick(a) { this.spend(2); if (--a.left > 0) return this.s.resolve > 0 || (this.banner('You are worn out. Eat something or rest.'), false); this.s.events.palm = this.s.day; this.reward(this.D.events.palm.name, this.D.events.palm, 'event:palm'); return false; },
  findPilgrim(e) {
    const P = this.D.events.pilgrims, set = this.pilgrimSet(), s = this.s.events; if (s.pilgrims?.week !== this.week()) s.pilgrims = { week: this.week(), set, found: [] }; s.pilgrims.found.push(e.id); const n = s.pilgrims.found.length; this.talkNpc = null; this.gain('Cartography', P.find);
    this.say(this.linesOf('pilgrim_found'), {}, () => { this.banner(`Found ${n} of ${P.sets[set].hints.length}.`); if (n >= P.sets[set].hints.length) this.reward(P.name, P, 'event:pilgrims'); }); this.emit('change'); this.autosave();
  },
  doRepair() { const J = this.D.events.repair.jobs[this.repairNow()]; if (this.repairDone()) return this.banner("It holds. The next call goes up on Jumu'ah."); const m = this.missing(J.items); if (m.length) return this.banner(`${J.text} It takes ${this.text(J.items)}. Still needed: ${m.join(', ')}.`); this.take(J.items); this.s.events.repair = this.week(); this.reward(`${this.D.events.repair.name}: ${J.name}`, J, 'event:repair'); },
};
