// The quest engine: reads quest_flow.json and the cards. A quest is a list of stages; this file knows the stage types
// and nothing about any one quest.
export const questRules = {
  q(id) { return this.s.quests[id]; },
  isDone(id) { return this.s.quests[id]?.state === 'done'; },
  stageOf(id) { const q = this.q(id); return q.state === 'active' ? this.D.quests[id].stages[q.stage] : null; },
  atStage(id, stageId) { return this.stageOf(id)?.id === stageId; },
  /** Everything but the skills is in place: the quests before it, the road to it, and the person's trust. */
  unlocked(id) { const d = this.D.quests[id]; return this.q(id).state === 'not_started' && (d.after || []).every(a => this.isDone(a)) && (!d.gate || this.s.gates[d.gate]) && (!d.mini || this.miniOpen(d)); },
  open(id) { return this.unlocked(id) && !this.questShort(id).length; },
  /** The skills a quest asks for before it can be taken on, and those the player has not reached. A quest already in hand is never held back. */
  questShort(id) { return Object.entries(this.D.quests[id].skills || {}).filter(([k, l]) => this.level(k) < l); },
  questAsks(id) { return this.questShort(id).map(([k, l]) => `${k} ${l} (you have ${this.level(k)})`).join(' and '); },
  /** Story quests that wait only for the player's skills. */
  waiting() { return this.D.questOrder.filter(id => this.unlocked(id) && this.questShort(id).length); },
  /** Every quest that could be taken on now, in story order. */
  offers() { return this.D.questOrder.filter(id => this.open(id)); },
  miniBy(npc) { return this.D.miniOrder.find(id => this.open(id) && this.D.quests[id].giver === npc) || null; },
  offeredBy(npc) { return this.offers().find(id => this.D.quests[id].giver === npc) || null; },
  active() { return [...this.D.questOrder, ...this.D.miniOrder].filter(id => this.q(id).state === 'active'); },
  tracked() { const a = this.active(); return a.includes(this.s.track) ? this.s.track : a[0] || null; },
  track(id) { this.s.track = id; this.emit('change'); },

  flag(f) {
    const [k, v] = f.split(':'), s = this.s;
    if (k === 'done') return this.isDone(v); if (k === 'not') return this.q(v).state === 'not_started'; if (k === 'gate') return !!s.gates[v]; if (k === 'seen') return !!s.seen[v] && (v !== 'forest' || !!s.gates.forest);
    if (k === 'karim') return s.flags.karim === v; if (k === 'has') return this.count(v) > 0; return !!s.flags[k];
  },
  ending() { const c = this.s.choices; let n = 0; if (['refuse', 'open'].includes(c.guilds_price)) n++; if (c.guilds_price === 'quiet') n--; if (c.enforcers_road === 'vouch') n++; if (c.enforcers_road === 'nothing') n--; if (c.caravan_through === 'help') n++; if (c.caravan_through === 'cut') n--; return n >= 2 ? 'redeemed' : n <= -1 ? 'bitter' : 'truce'; },

  // ---------------------------------------------------------------- lines
  linesOf(ref, only) {
    if (ref == null) return []; if (Array.isArray(ref)) return ref.flatMap(r => this.linesOf(r));
    if (typeof ref === 'object') return this.linesOf(ref[ref.by === 'ending' ? this.ending() : this.s.choices[ref.by]]);
    const l = this.D.lines[ref] || []; return only ? l.slice(0, only) : l;
  },
  say(lines, words = {}, then) {
    words = { falcon: this.falconName(), ...words };
    lines = lines.map(l => { let [a, b] = [l[0] ?? l.speaker, l[1] ?? l.text]; for (const [k, v] of Object.entries(words)) { a = a.replaceAll(`{${k}}`, v); b = b.replaceAll(`{${k}}`, v); } return [a, b]; });
    if (!lines.length) { then?.(); return; } this.stop(); this.talk = { lines, i: 0, then, npc: this.talkNpc || null }; this.emit('dialogue', this.talk);
  },
  /** The next line, or the end of the talk (which may open a choice or a quest card). */
  next() { const t = this.talk; if (!t || t.choice || t.offer) return; if (++t.i < t.lines.length) return this.emit('dialogue', t); this.talk = null; if (t.then) t.then(); if (!this.talk) { this.talkNpc = null; this.emit('dialogue', null); } this.emit('change'); },
  askChoice(prompt, options, pick) { this.stop(); this.talk = { choice: { prompt, options }, pick, npc: this.talkNpc || null }; this.emit('dialogue', this.talk); },
  choose(i) { const t = this.talk; if (!t?.choice) return; const o = t.choice.options[i]; if (!o) return; this.talk = null; t.pick(o.value, o); if (!this.talk) this.emit('dialogue', null); this.emit('change'); },

  // ---------------------------------------------------------------- talking
  talkTo(npc) {
    this.talkNpc = npc; const D = this.D;
    const who = this.world.byId[npc]; if (npc === 'captain') return this.sparTalk(); if (who?.stands) return this.walkAsk(who);
    // 1. a stage that waits for this person
    const mine = this.active().sort((a, b) => (b === this.tracked()) - (a === this.tracked()));
    for (const id of mine) { const st = this.stageOf(id); if ((st.type === 'talk' || st.type === 'choice') && st.npc === npc && this.holds(st.needs)) return this.finishTalk(id, st); }
    for (const id of mine) { const r = this.stageOf(id).refill; if (r && r.npc === npc) { const want = this.stageOf(id).needs[r.item], n = want - this.have(r.item); if (n > 0) { this.give({ [r.item]: want }); return this.say(this.linesOf(r.lines)); } } }
    if (npc === 'falconer' && this.falconTalk()) return; if (this.bringBack(npc) || this.jobTalk(npc) || this.guestTalk(npc) || this.letterErrand(npc)) return;
    // 2. work this person offers
    const offer = this.offeredBy(npc);
    if (offer) { const q = D.quests[offer], alt = q.offer_if && this.flag(q.offer_if.flag); return this.say(this.linesOf(alt ? q.offer_if.lines : q.offer), {}, () => { this.talk = { offer, npc }; this.emit('dialogue', this.talk); }); }
    if (this.friendTalk(npc) || this.huntTalk(npc, true)) return;
    // 3. work in hand that this person knows about
    if (npc === 'yusuf' && !mine.includes('feast_masjid') && !mine.includes('own_yusuf') && !this.miniBy(npc)) return this.yusuf();
    for (const id of mine) { const st = this.stageOf(id), k = (st.active || {})[npc] || D.quests[id].active[npc]; if (k) { const o = this.objective(id); return this.say(this.fill(k, o)); } }
    const mini = this.miniBy(npc); if (mini) return this.say(this.linesOf(D.quests[mini].offer), {}, () => { this.talk = { offer: mini, npc }; this.emit('dialogue', this.talk); });
    if (this.huntTalk(npc)) return; if (npc === 'abdullah') return this.lesson();
    if (npc === 'idris') return this.idris();
    // 4. what they say otherwise
    const wait = this.waiting().find(id => D.quests[id].giver === npc); if (wait) this.note(`${D.quests[wait].name} asks for ${this.questAsks(wait)}.`);
    const row = (D.npcTalk[npc] || []).find(r => !r.if || this.flag(r.if)); this.say(this.linesOf(row ? row.lines : '_talk_to#10', row?.only));
  },
  fill(key, o) { return this.linesOf(key).map(l => { const a = [...(Array.isArray(l) ? l : [l.speaker, l.text])]; a[1] = a[1].replace('{stage_text}', o.text + (o.count ? ` (${o.count})` : '')).replace('%s', o.count); return a; }); },
  yusuf() {
    const id = this.tracked(); if (id) { const o = this.objective(id); return this.say(this.linesOf('yusuf_active'), { quest: this.D.quests[id].name, step: o.text, then: o.then || (o.count ? `So far: ${o.count}.` : 'The road is yours.') }); }
    const n = this.offers()[0]; if (n) return this.say(this.linesOf('yusuf_next'), this.words(n));
    const st = this.D.stages[this.s.stage]; return st && this.stageOpen() ? this.say(this.linesOf('yusuf_board'), { quest: st.name }) : this.say(this.linesOf('yusuf_none'));
  },
  words(id) { const d = this.D.quests[id]; return { quest: d.name, giver: this.npcName(d.giver), place: d.place }; },
  lesson() {
    if (this.s.flags.zabiha) return this.say(this.linesOf('_talk_abdullah#1'));
    this.say(this.linesOf('_talk_abdullah#0'), {}, () => { this.s.flags.zabiha = true; this.gain('Scholarship', 40); this.banner("You have taken the shaykh's zabiha lesson. The Forest gate will weigh it."); this.checkQuests(); this.autosave(); });
  },
  idris() {
    const { n, of: all } = this.surveyed();
    if (!this.s.flags.cartography) { this.s.flags.cartography = true; return this.say(this.linesOf('_talk_idris#0')); }
    if (n >= all) return this.say(this.linesOf('_talk_idris#1')); this.say(this.linesOf('_talk_idris#2').map(l => [l[0], l[1].replace('%d', n).replace('%d', all)]));
  },
  survey(e) {
    if (this.s.surveys.includes(e.id)) return this.bearing(e);
    if (!this.s.flags.cartography) return this.banner("A surveyor's post with a brass plate. Idris, at the library in Town, is measuring these.");
    this.s.surveys.push(e.id); this.s.daily[e.id] = this.s.day; this.gain('Cartography', this.D.surveyXp); const c = this.surveyed();
    this.banner(this.D.farSurveys.includes(e.id) ? `Far post surveyed: ${c.far} of ${c.farOf}.` : c.all ? 'Every post surveyed. You walk the valley faster for knowing it.' : `Post surveyed: ${c.n} of ${c.of}.`); this.emit('change'); this.autosave();
  },

  // ---------------------------------------------------------------- taking on, moving on, finishing
  accept() {
    const id = this.talk?.offer; if (!id || !this.open(id)) return; const d = this.D.quests[id]; this.talk = null; Object.assign(this.q(id), { state: 'active', stage: -1, n: 0 }); this.s.track = id;
    if (d.given?.[d.giver]) this.give(d.given[d.giver]); this.emit('quest', { id, what: 'accepted' }); this.note(`Quest accepted: ${d.name}.`);
    this.talkNpc = d.giver; this.nextStage(id, false); this.walk(); const st = this.stageOf(id), lines = this.D.lines[`${id}_accept`];
    if (st?.type === 'choice' && st.npc === d.giver) this.finishTalk(id, st); else if (lines) this.say(this.linesOf(`${id}_accept`)); else this.emit('dialogue', null);
    this.emit('change'); this.autosave();
  },
  decline() { const id = this.talk?.offer; if (!id) return; this.talk = null; if (this.D.lines[`${id}_decline`]) this.say(this.linesOf(`${id}_decline`)); else this.emit('dialogue', null); this.emit('change'); },
  askMore() { const id = this.talk?.offer, npc = this.talk?.npc; if (!id || !this.D.lines[`${id}_ask`]) return; this.say(this.linesOf(`${id}_ask`), {}, () => { this.talk = { offer: id, npc, asked: true }; this.emit('dialogue', this.talk); }); },

  finishTalk(id, st) {
    this.talkNpc = st.npc;
    if (st.type === 'choice') return this.say(this.linesOf(st.lines), {}, () => this.askChoice(st.prompt, st.options, (v, o) => { this.s.choices[st.key] = v; this.moveOn(id, this.linesOf(o.lines)); }));
    if (st.take) this.take(st.needs); if (st.gives) this.give(st.gives); this.moveOn(id, [...this.linesOf(st.lines), ...(st === this.D.quests[id].stages.at(-1) ? this.recallLine(this.D.quests[id].recall) : [])]);
  },
  /** Say the lines, then the quest has moved: the reward waits for nobody to click through. */
  moveOn(id, lines) {
    const last = this.q(id).stage >= this.D.quests[id].stages.length - 1, giver = this.talkNpc; this.nextStage(id, true);
    if (last) { const n = this.offers()[0], speaker = this.npcName(giver); if (this.D.quests[id].feast) { this.feast = true; this.gather(); return this.say(lines, {}, () => { this.feast = false; this.gather(true); }); }
      if (!this.active().length) { const st = this.D.stages[this.s.stage]; lines = [...lines, ...(n ? this.linesOf('after_next') : st && this.stageOpen() ? this.linesOf('after_board') : this.linesOf('after_none'))]; return this.say(lines, { speaker, ...(n ? this.words(n) : { quest: st?.name || '' }) }); } }
    this.say(lines);
  },
  nextStage(id, news) {
    const q = this.q(id), d = this.D.quests[id]; q.stage++; q.n = 0; if (q.stage >= d.stages.length) return this.complete(id); if (news) this.emit('quest', { id, what: 'step', text: this.objective(id).text }); this.checkQuests();
  },
  complete(id) {
    const q = this.q(id), d = this.D.quests[id], r = d.rewards; q.state = 'done'; this.s.coins += r.coins || 0; this.s.qp += r.qp || 0;
    for (const [k, v] of Object.entries(d.set || {})) this.s.flags[k] = v === 'ending' ? this.ending() : v; if (d.falcon) this.falconJoins();
    for (const [k, v] of Object.entries(r.xp || {})) this.gain(k, v); if (this.s.cls === 'student') for (const [k, v] of Object.entries(this.D.studentBonus)) this.gain(k, v);
    this.emit('quest', { id, what: 'done', rewards: r }); this.note(`Quest complete: ${d.name}.`); if (d.banner) this.banner(d.banner); if (d.set?.town_open) this.rollSurge(); if (d.set?.karim && this.karimLeaving() && !this.isDone('own_karim')) this.note('Karim means to leave, but he has one thing to finish first. Until then he is still by the guild hall.'); this.settle(); this.walk(); this.emit('change'); this.autosave();
  },
  /** Something happened in the world: count it for whoever is waiting for it. */
  event(on, n = 1, best) {
    this.count1(on, n);
    for (const id of this.active()) { const st = this.stageOf(id); if (st.type !== 'event' || st.on !== on || (st.min && n < st.min)) continue; const q = this.q(id); q.n = st.best ? Math.max(q.n, best) : q.n + (st.by === 'qty' ? n : st.min ? 1 : n); if (q.n >= st.n) this.nextStage(id, true); }
    this.checkQuests();
  },
  checkQuests() { for (const id of this.active()) { const st = this.stageOf(id); if (st?.type === 'flag' && this.flag(st.flag)) this.nextStage(id, true); } },

  // ---------------------------------------------------------------- what to do next, for the tracker and markers
  objective(id) {
    const st = this.stageOf(id); if (!st) return { text: '', count: '' }; const q = this.q(id), o = { text: st.text, then: st.then, count: '', target: st.target || st.npc }; const wants = st.needs || st.wants;
    if (wants) { const ready = this.holds(wants); if (st.needs && ready && st.ready) { o.text = st.ready; o.then = ''; } o.count = Object.entries(wants).map(([k, n]) => `${this.name(k)} ${Math.min(this.count(k), n)}/${n}`).join(' · '); if (!ready) this.source(wants, o); }
    if (st.type === 'event' && st.n > 1) { o.count = `${st.label} ${Math.min(q.n, st.n)}/${st.n}${o.count ? ' · ' + o.count : ''}`; if (st.on.startsWith('make:') || st.on.startsWith('cook:')) this.makeSource(st.on, st.n - q.n, o); }
    if (id === 'enforcers_road' && st.id === 'road' && this.s.caravan?.dest === 'port') { o.text = 'Walk the loaded cart along the Port road.'; o.target = 'cart_port'; }
    if (id === 'caravan_through' && st.id === 'run' && this.s.caravan?.dest === 'oasis') { o.text = 'Walk the loaded cart to the caravanserai.'; o.target = 'cart_oasis'; }
    return o;
  },
  makeSource(on, left, o) { const [kind, out] = on.split(':'); if (kind === 'cook') { const c = this.D.cook.find(r => r[1] === out); if (this.count(c[0]) < left) this.source({ [c[0]]: left }, o); } else { const r = Object.values(this.D.recipes).find(r => r.out === out); if (r && !this.holds(Object.fromEntries(r.in))) this.source(Object.fromEntries(r.in.map(([k, n]) => [k, n * left])), o); } },
  /** Point at where the first missing thing comes from: the bank, a node, a station, then what that needs. */
  source(needs, o, deep = 0) {
    const [item, n] = Object.entries(needs).find(([k, v]) => this.count(k) < v) || []; if (!item || deep > 4) return; const short = n - this.count(item);
    if ((this.s.bank[item] || 0) >= short) { o.target = 'bank'; o.then = 'What you still need is in your bank chest. Take it out first.'; return; }
    const node = Object.entries(this.D.nodes).filter(([, d]) => d.item === item).map(([k]) => k); if (item === 'wheat') { o.target = 'plot'; return; } if (node.length) { o.target = node[0]; return; }
    const cook = this.D.cook.find(c => c[1] === item); if (cook) { o.target = 'oven'; return this.count(cook[0]) >= short ? null : this.source({ [cook[0]]: short }, o, deep + 1); }
    const r = Object.values(this.D.recipes).find(r => r.out === item && r.id !== 'loom_wool'); if (r) { o.target = r.at; const k = Math.ceil(short / r.outN), need = Object.fromEntries(r.in.map(([i, m]) => [i, m * k])); if (!this.holds(need)) this.source(need, o, deep + 1); else o.then = `${r.name} at the ${(this.world.ents.find(e => e.kind === r.at)?.name || r.at).toLowerCase()}.`; }
  },
  /** The thing itself, nearest first; or the gate in the way. */
  targetOf(t) {
    if (!t) return null; const who = this.world.byId[t]; if (who?.in && this.livesHere(t)) return this.world.byId[who.in] || null; let list = this.world.byId[t] ? [this.world.byId[t]] : this.world.ents.filter(e => e.kind === t); list = list.filter(e => this.present(e) && !(e.work && (this.s.works[e.id] || e.kind === 'doorstep' && !this.atStage(this.D.works[e.work].quest, 'doors')))); if (!list.length) return null;
    const live = list.filter(e => !this.nodes[e.id]?.left && !(this.s.snares[e.id] && this.snareAt(e.id) === 'set')); if (live.length) list = live; return list.sort((a, b) => Math.hypot(a.x - this.p.x, a.z - this.p.z) - Math.hypot(b.x - this.p.x, b.z - this.p.z))[0];
  },
  tracker() {
    if (this.cave) return this.caveTracker();
    const out = this.outTracker(); if (out) return out;
    const id = this.tracked(); if (id) { const o = this.objective(id); return { id, title: this.D.quests[id].name, ...o, ent: this.targetOf(o.target) }; }
    const n = this.offers()[0]; if (n) { const w = this.words(n); return { title: 'No quest in hand', text: `Visit ${w.giver}, ${w.place}.`, then: `There is work waiting there: ${w.quest}.`, count: '', ent: this.targetOf(this.D.quests[n].giver) }; }
    const near = this.waiting()[0]; if (near) { const w = this.words(near), k = this.questShort(near)[0][0]; return { title: w.quest, text: `${w.giver} will ask for ${this.questAsks(near)}.`, then: this.D.pace.where?.[k] || '', count: '', ent: this.targetOf(this.D.pace.at?.[k]) }; }
    const wait = this.D.questOrder.find(k => this.q(k).state === 'not_started'); if (wait && this.D.quests[wait].gate && !this.s.gates[this.D.quests[wait].gate] && this.D.quests[wait].after.every(a => this.isDone(a))) { const g = this.D.quests[wait].gate; return { title: 'The road onward', text: `Open ${this.D.gateRoad[g]}: ${this.gateMissing(g).join(' and ') || 'the way is yours to open'}.`, then: 'Work orders at the notice board teach Construction.', count: '', ent: this.world.byId[g + '_gate'] }; }
    const st = this.D.stages[this.s.stage]; if (st) { const m = this.stageMissing(); return { title: "The masjid's restoration", text: `${st.name}: ${m.length ? 'still needed, ' + m.join(', ') : 'you have all it takes'}.`, then: 'The restoration board stands by the courtyard gate.', count: '', ent: this.world.byId.courtyard_board }; }
    return { title: 'The valley is yours', text: 'Nobody is waiting on you just now. Rest, practise your trades, or look to the notice board.', count: '', ent: null };
  },
  /** Is there a word waiting with them: a mark over their head, a letter for them, or a welcome to a guest? A tap on a shopkeeper talks then, and trades at any other time. */
  awaits(npc) { const st = this.letterStep(); return !!this.hasIcon(npc) || st?.type === 'errand' && st.npc === npc || npc === this.guestId && this.s.guests[npc]?.night !== this.guestNight(); },
  hasIcon(npc) { if (this.world.byId[npc]?.stands) return 'offer'; if (this.offeredBy(npc)) return 'offer'; if (this.basketFor(npc) || this.jobsIn('held').some(j => j.giver === npc)) return 'ready'; for (const id of this.active()) { const st = this.stageOf(id); if ((st.type === 'talk' || st.type === 'choice') && st.npc === npc && this.holds(st.needs)) return 'ready'; } return this.miniBy(npc) ? 'offer' : ''; },
  neededCount(item) { let n = 0; for (const id of this.active()) { const st = this.stageOf(id); if (st.type === 'talk') n += st.needs?.[item] || 0; } return n; },
  steps(id) { const d = this.D.quests[id], q = this.q(id); return d.stages.slice(0, q.state === 'done' ? 99 : q.stage + 1).map((s, i) => { const done = q.state === 'done' || i < q.stage; const o = done ? { text: s.text } : this.objective(id); return { text: o.text + (o.count ? ` (${o.count})` : ''), done }; }); },

  /** The feast: everyone Godot seats is brought to the courtyard, and goes home after. */
  gather(home) { for (const [id, p] of Object.entries(this.D.feastSpots)) { const e = this.world.byId[id]; [e.x, e.z] = [p[0], p[2]]; Object.assign(e, { goal: null, way: null, in: '', room: undefined, to: '', at: '', pray: false }); } if (home) this.placeAll(); const c = this.world.byId.maroosh; [c.x, c.z] = home ? c.home : [1.3, .6]; this.emit('change'); },
};
