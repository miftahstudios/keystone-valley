// E14 to E20: where the player comes from, what they chose, who has come to know them, who calls in the evening,
// what a camp costs, the Ledger-keeper, and the three settings.
const KV = 'Keystone Valley', STEP = [59.1, 9.15];
/** Everything in the data that can move each person's Regard, gathered once. */
const ties = D => Object.fromEntries(Object.keys(D.people.regard.people).map(n => [n, { quests: [...D.questOrder, ...D.miniOrder].filter(q => D.quests[q].giver === n), letters: D.letters.list.filter(l => l.steps.at(-1).npc === n).map(l => l.id), finds: Object.keys(D.cistern.finds).filter(k => D.cistern.finds[k].owner === n), moved: Object.entries(D.people.regard.moved).filter(([, m]) => m[n]).map(([d, m]) => [d, m[n]]) }]));
export const peopleRules = {
  // ---------------------------------------------------------------- E14: backgrounds and their Calling goals
  get bg() { return this.D.people.backgrounds[this.s.bg] || null; },
  setBackground(id) { if (this.s.bg || !this.D.people.backgrounds[id]) return false; this.s.bg = id; this.note(`You are a ${this.bg.name}.`); this.checkRecord(); this.emit('change'); this.autosave(); return true; },
  callings() { return (this.bg?.goals || []).map((c, i) => ({ ...c, done: this.s.calling[i], at: this.goal(c.goal) })); },
  checkCallings() { const b = this.bg; if (!b) return; b.goals.forEach((c, i) => { if (this.s.calling[i] || !this.met(c.goal)) return; this.s.calling[i] = this.s.day; for (const k of b.skills) this.gain(k, c.xp); this.emit('calling', { ...c, skills: b.skills }); }); },

  // ---------------------------------------------------------------- Deeds: what was chosen, and the lines that remember it
  deed(id) { const [k, a, b] = this.D.deeds[id].from; return k === 'choice' ? this.s.choices[a] === b : !!this.s.flags[a]; },
  deeds() { return Object.values(this.D.deeds).filter(d => this.deed(d.id)); },
  /** The first remembered choice that this list has a line for, as a line to say; or nothing. */
  recallLine(list) { const r = (list || []).find(([d]) => this.deed(d)); return !r ? [] : this.D.lines[r[1]] ? this.linesOf(r[1]) : [[KV, r[1]]]; },

  // ---------------------------------------------------------------- E16: Regard. It is worked out from what was done, so an old save has earned it too.
  regard(npc) {
    const D = this.D, R = D.people.regard, s = this.s; if (!R.people[npc]) return 0; let n = s.gifts[npc] || 0; const T = (D.ties ||= ties(D))[npc];
    for (const q of T.quests) if (this.isDone(q)) n += D.quests[q].mini ? R.mini : R.quest; for (const l of T.letters) if (s.letters.done[l]) n += R.letter; for (const k of T.finds) if (s.delve.back[k]) n += R.returned;
    if (s.favours[npc]) n += R.commission; for (const [d, k] of T.moved) if (this.deed(d)) n += k; return Math.max(0, Math.min(R.max, n));
  },
  /** 0 a stranger, 1 Known, 2 Trusted, 3 Close. */
  regardTier(npc) { const r = this.regard(npc); const T = this.D.people.regard.tiers; let t = 0; while (t < T.length && r >= T[t][0]) t++; return t; },
  /** Karim may break with the valley, and then he goes. But he finishes his own business first, so that every player can be asked about it. */
  karimGone() { return !!this.s.flags.karim_left && !this.karimWanted(); },
  /** A save that finished the story before the harbour quests were written may still need a word with him: he is there for that step. */
  karimWanted() { return this.active().some(id => { const st = this.stageOf(id); return st?.npc === 'karim'; }); },
  karimLeaving() { return this.s.flags.karim === 'bitter' && !this.s.flags.karim_left; },
  /** He goes once his miniquest is done, and while nobody is looking. */
  karimGoes(unseen) { if (!this.karimLeaving() || !this.isDone('own_karim') || this.karimWanted()) return; const e = this.world.byId.karim; if (!unseen && !this.cave && (this.busy() || Math.hypot(e.x - this.p.x, e.z - this.p.z) < 24)) return; this.s.flags.karim_left = true; this.note('Karim has left the valley. A guild factor sits at his counter.'); this.settle(); this.emit('change'); },
  about(npc) { return npc === 'karim' && this.karimGone() ? false : npc === 'marwan' || npc === 'karim' ? !!this.s.flags.town_open || npc === 'karim' : true; },
  friendAt(shop) { const P = this.D.people.regard.people; return Object.keys(P).find(k => P[k].price?.shop === shop && this.about(k) && this.regardTier(k) >= 2); },
  /** A gift given: the pack loses one, and Regard gains what the window said it would. One a day for each person. */
  giftWorth(npc, item) { const R = this.D.people.regard, p = R.people[npc]; return p.best === item ? R.best : p.liked.includes(item) ? R.gift : 0; },
  giftBlock(npc, item) { return !this.giftWorth(npc, item) ? 'That is not something they would use.' : this.today('gift:' + npc) ? 'You have given them something today.' : this.regard(npc) >= this.D.people.regard.max ? 'They could not think better of you.' : this.count(item) - this.neededCount(item) < 1 ? `You have no ${this.lower(item)} to spare.` : ''; },
  giveGift(npc, item) { const why = this.giftBlock(npc, item); if (why) { this.banner(why); return false; } const n = this.giftWorth(npc, item); this.remove(item); this.s.daily['gift:' + npc] = this.s.day; this.s.gifts[npc] = (this.s.gifts[npc] || 0) + n; this.event('gift'); this.banner(`${this.npcName(npc)} takes the ${this.lower(item)} with thanks. +${n} Regard.`); this.checkRegard(); this.emit('change'); this.autosave(); return true; },
  favourBlock(npc) { const c = this.D.people.regard.people[npc].commission; if (this.s.favours[npc]) return 'It is done.'; if (this.regardTier(npc) < 2) return 'They would ask this only of someone they trust.'; const m = this.missing(c.items); return m.length ? `Still needed: ${m.join(', ')}.` : ''; },
  doFavour(npc) { const c = this.D.people.regard.people[npc].commission, why = this.favourBlock(npc); if (why) { this.banner(why); return false; } this.take(c.items); this.s.favours[npc] = this.s.day; this.s.coins += c.coins; for (const [k, v] of Object.entries(c.xp)) this.gain(k, v); this.emit('coins', c.coins); this.banner(`${c.name}: delivered. ${c.coins} coins.`); this.event('favour'); this.after(); return true; },
  checkRegard(quiet) { const T = this.D.people.regard.tiers; for (const n in this.D.people.regard.people) { const t = this.regardTier(n), was = this.s.known[n] || 0; if (t === was) continue; this.s.known[n] = t; if (!quiet && t > was) this.note(`${this.npcName(n)}: ${T[t - 1][1]}. Regard is in your Journal.`); } },
  /** What somebody says once: that they know where you come from, or that they know you now. */
  friendTalk(npc) {
    const s = this.s, b = this.bg; let k = ''; if (b?.meets === npc && !s.flags.bg_met) { s.flags.bg_met = true; k = 'bg_' + s.bg; } else if (this.D.lines['warm_' + npc] && !s.flags['warm_' + npc] && this.regardTier(npc) >= 1) { s.flags['warm_' + npc] = true; k = 'warm_' + npc; }
    if (!k) return false; this.say(this.linesOf(k), {}, () => this.talkTo(npc)); return true; // and then whatever they would have said
  },
  /** The miniquests that this player can be asked to do. */
  minis() { return this.D.miniOrder; },
  miniOpen(d) { return (!d.regard || this.regard(d.giver) >= d.regard) && (!d.own || this.about(d.giver)); },

  // ---------------------------------------------------------------- E15: evenings at the house
  /** Everyone who means to call. */
  evenings() { if (!this.have('house_key')) return []; return this.D.people.scenes.filter(c => !this.s.scenes[c.id] && this.about(c.who) && (c.who !== 'karim' || this.s.flags.karim !== 'bitter') && c.when.every(t => this.met(t))); },
  checkScenes(quiet) { const L = this.evenings(), was = this.eves; this.eves = L.map(c => c.id); if (quiet || !was) return; for (const c of L) if (!was.includes(c.id)) this.note(`${this.npcName(c.who)} means to call at your house this evening.`); },
  /** The next caller comes to the step, and the night's rest waits until they have gone. */
  evening(then) {
    const c = this.evenings()[0]; if (!c) return false; this.stop(); const e = this.world.byId[c.who], D = this.D.people.door, p = this.p; this.eve = { id: c.id, e, was: { x: e.x, z: e.z, room: e.room, yaw: e.yaw, in: e.in }, p: { x: p.x, z: p.z, dir: p.dir } }; Object.assign(e, { x: D[0], z: D[1], room: undefined, in: '', way: null, to: '', yaw: Math.PI, goal: null }); Object.assign(p, { x: STEP[0], z: STEP[1], dir: 0 }); this.emit('evening', c);
    const done = () => { this.s.scenes[c.id] = this.s.day; }, end = () => { done(); Object.assign(e, this.eve.was); Object.assign(p, this.eve.p); this.eve = null; this.event('scene:' + c.id); this.event('evening'); this.checkScenes(true); then(); };
    this.talkNpc = c.who; const close = [[KV, c.close]];
    this.say([[KV, c.beat], ...this.recallLine(c.recall), ...this.linesOf('night_' + c.id)], {}, () => { this.talkNpc = c.who; if (!c.choice) return this.say(close, {}, end); this.askChoice(c.choice.prompt, c.choice.options.map(([value, label, after]) => ({ value, label, after })), (v, o) => { this.s.flags['deed_' + v] = true; done(); this.talkNpc = c.who; this.say([...close, [KV, o.after]], {}, end); }); }); return true;
  },

  // ---------------------------------------------------------------- E18: what a camp eats
  /** The food a camp would use: smallest first, and never what a quest is waiting for. A cooked camp meal counts double. */
  campPlan() {
    const C = this.D.people.camp, worth = i => this.D.items[i].food * (C.cooked.includes(i) ? 2 : 1), L = [...new Set(this.s.inv.filter(x => x && this.D.items[x[0]].food).map(x => x[0]))].map(i => [i, this.count(i) - this.neededCount(i)]).filter(x => x[1] > 0).sort((a, b) => worth(a[0]) - worth(b[0])), use = {}; let left = C.food;
    while (left > 0) { const have = L.filter(([i, n]) => n > (use[i] || 0)); if (!have.length) break; const [i] = have.find(([i]) => worth(i) >= left) || have.at(-1); use[i] = (use[i] || 0) + 1; left -= worth(i); }
    return { use, part: Math.min(1, (C.food - Math.max(0, left)) / C.food), enough: left <= 0 };
  },
  campLabel() { const c = this.campPlan(); return c.enough ? `Camp (eats ${this.text(c.use)}) at` : 'Camp hungry at'; },

  // ---------------------------------------------------------------- E19: the Ledger-keeper
  tradeSkills() { return this.s.alloc || this.D.classes[this.s.cls]?.skills || []; },
  allocFee() { const K = this.D.people.keeper; return K.base + K.per_level * this.D.skills.reduce((a, k) => a + this.level(k), 0); },
  allocBlock(list) { const n = this.D.classes[this.s.cls].skills.length, now = this.tradeSkills(); return list.length !== n || new Set(list).size !== n || list.some(k => !this.D.raw.skills.includes(k)) ? `Choose ${n} skills.` : list.every(k => now.includes(k)) ? 'That is how it stands already.' : this.s.coins < this.allocFee() ? `The fee is ${this.allocFee()} coins.` : ''; },
  setAlloc(list) { const why = this.allocBlock(list); if (why) { this.banner(why); return false; } const fee = this.allocFee(), own = this.D.classes[this.s.cls].skills; this.s.coins -= fee; this.s.alloc = list.every(k => own.includes(k)) ? null : [...list]; this.banner(`Written in: you learn ${list.join(', ')} 10% faster. ${fee} coins.`); this.event('alloc'); this.emit('change'); this.autosave(); return true; },

  // ---------------------------------------------------------------- E20: Gentle, Standard, Steadfast
  get mode() { return this.D.people.modes[this.s.mode] || this.D.people.modes.standard; },
  get hazard() { return this.mode.hazard; },
};
