// Gathering, farming, cooking, crafting, study, the works in the world, the gates, the boards and the masjid.
export const makeRules = {
  // ---------------------------------------------------------------- tools and nodes
  toolKind(kind) { const sk = this.D.nodes[kind].skill; return Object.keys(this.D.toolKinds).find(k => this.D.toolKinds[k].skill === sk) || null; },
  bestTool(kind, tier = 1, bank) { let best = null; for (const [id, t] of Object.entries(this.D.tools)) if (t.kind === kind && t.tier >= tier && (bank ? this.s.bank[id] : this.count(id)) && (!best || t.speed < this.D.tools[best].speed)) best = id; return best; },
  gatherBlock(e) {
    const D = this.D, d = D.nodes[e.kind]; if (this.nodes[e.id]?.left > 0) return 'Nothing here right now — it needs time to regrow.';
    if (d.skill === 'Hunting' && !this.s.flags.zabiha) return "You would not know how to take game properly. Salim's condition: the shaykh's zabiha lesson first.";
    const shut = this.skillShut(d.skill); if (shut) return shut;
    if (d.req && this.level(d.skill) < d.req) return e.kind === 'gold_rock' ? `This ground needs ${d.skill} ${d.req} — the gold runs deep and the rock is hard.` : `This needs ${d.skill} ${d.req}.`;
    const kind = this.toolKind(e.kind); if (kind) { const tier = D.nodeTiers[e.kind] || 1; if (!this.bestTool(kind, tier)) { const b = this.bestTool(kind, tier, true); return `This needs ${D.toolKinds[kind].need[tier]}. ${b ? `Your ${this.lower(b)} is in the bank chest.` : D.toolWhere[tier]}`; } }
    return '';
  },
  worn_out() { if (this.s.resolve > 0) return false; this.banner('You are worn out. Eat something or rest.'); return true; },
  gatherEvery(kind) { const d = this.D.nodes[kind], t = this.toolKind(kind); let b = this.s.cls === 'sailor' && d.skill === 'Fishing' ? .65 : 1.15; if (t) { const k = this.bestTool(t); if (k) b *= this.D.tools[k].speed; } if (t && this.s.steward.tools.includes(t)) b *= this.D.steward.tool_speed; return b; },
  startGather(e) {
    const why = this.gatherBlock(e); if (why) return this.banner(why);
    if (this.beastOn(e.id)) return this.beastFight(this.beastPlaces().find(b => b.id === e.id));
    if (this.isTrail(e)) return this.huntAsk(e);
    if (this.worn_out()) return; this.act = { kind: 'gather', id: e.id, verb: 'gather', t: 0, every: .7 }; this.emit('change');
  },
  /** `own`: what is taken here instead of the spot's own yield: { item, gives }. */
  gatherTick(e, own) {
    const D = this.D, d = own ? { ...D.nodes[e.kind], item: own.item, gives: own.gives } : D.nodes[e.kind]; if (!this.add(d.item)) { this.banner('Your pack is full.'); return false; }
    const n = this.nodes[e.id] ||= { charges: d.charges, left: 0 }; n.charges--; this.spend(this.s.cls === 'ranger' ? 1 : 2); this.emit('got', { item: d.item, n: 1, at: e }); this.learn(d.skill, d.xp); this.perkNode(e, n);
    let roll = D.drops[e.kind] ? this.rnd() : 1; for (const [id, one] of D.drops[e.kind] || []) { if (roll < 1 / one) { if (this.add(id)) { this.emit('got', { item: id, n: 1, at: e }); this.banner(`A rare find: ${this.lower(id)}!`); } break; } roll -= 1 / one; }
    if (n.charges <= 0) { if (e.wild) n.clock = true; /* its wait is in minutes of the game's clock, not in seconds of play */ n.left = e.wild ? D.web.wild_tree.regrow_hours * 60 : d.respawn * ((e.kind === 'old_oak' || e.kind === 'rare_herb') && this.power('forest', 4) ? 2 / 3 : 1); n.charges = d.charges; const f = D.felled[e.kind] || d.gives; if (f) { this.give({ [f]: 1 }); this.emit('got', { item: f, n: 1, at: e }); } }
    this.event(`gather:${d.item}`); this.event(`node:${e.kind}`); const R = this.regionHere(); if (this.power(R, 2) && !(this.s.tally[R + '/node'] % 10) && this.add(d.item)) this.emit('got', { item: d.item, n: 1, at: e }); if (n.left > 0) return false; if (this.s.resolve <= 0) { this.banner('You are worn out. Eat something or rest.'); return false; } return true;
  },
  // ---------------------------------------------------------------- wheat, wool and milk
  plot(id) { return this.s.plots[id] || { state: 0, left: 0 }; },
  farm(id) {
    const F = this.D.farm, shut = this.skillShut('Farming'); if (shut) return this.banner(shut); const p = this.plot(id);
    if (p.state === 0) { if (this.worn_out()) return; this.s.plots[id] = { state: 1, left: this.D.tuning.GROW_TIME * (this.built('channel') && this.kept('channel') ? this.D.steward.crops : 1) }; this.spend(F.plant.resolve); this.learn('Farming', F.plant.xp); this.banner('You plant wheat in the rich soil.'); this.event('plant'); }
    else if (p.state === 1) this.banner(`The wheat is still growing. About ${Math.ceil(p.left)} seconds more.`);
    else { if (!this.add(F.harvest.item, F.harvest.count)) return this.banner('Your pack is full.'); delete this.s.plots[id]; this.learn('Farming', F.harvest.xp); this.emit('got', { item: F.harvest.item, n: F.harvest.count, at: this.world.byId[id] }); this.event(`gather:${F.harvest.item}`, F.harvest.count); }
    this.emit('change');
  },
  animal(e) { const a = this.D.web.animals[e.kind]; if (a.req && this.level('Animal Care') < a.req) return this.banner(`This needs Animal Care ${a.req}.`); if (this.waits[e.id]) return this.banner(a.wait_line || (e.kind === 'sheep' ? 'Her fleece needs time to grow back.' : 'She has given what she has for now.')); if (!this.add(a.item)) return this.banner('Your pack is full.'); this.waits[e.id] = a.wait; const more = this.perk('Animal Care') && this.D.cloaks['Animal Care'].gives.animals.includes(e.kind) ? 1 : 0; if (more) this.give({ [a.item]: 1 }); this.learn('Animal Care', a.xp); this.emit('got', { item: a.item, n: 1 + more, at: e }); this.event(`gather:${a.item}`); this.emit('change'); },
  // ---------------------------------------------------------------- cooking and stations
  cookNext() { return this.D.cook.find(c => this.count(c[0]) > 0); },
  startCook(e) { const shut = this.skillShut('Cooking'); if (shut) return this.banner(shut); if (!this.cookNext()) return this.say(this.linesOf('_start_cook#0').map(l => [e.kind === 'oven' ? l[0] : e.kind === 'cookfire' ? 'The fire' : 'Your kitchen', l[1]])); if (this.worn_out()) return; this.act = { kind: 'cook', id: e.id, verb: 'cook', t: 0, every: .7 }; this.emit('change'); },
  stationShut(kind) { const q = this.D.teaches[kind]; if (q && this.s.quests[q].state === 'not_started' && !this.s.xp.Carpentry) return `${this.npcName(this.D.quests[q].giver)} opens the workbench to you with the quest ${this.D.quests[q].name}.`; return ''; },
  recipesAt(kind) { return this.D.recipesAt(kind); },
  recipeBlock(r) {
    r = this.making(r);    if (r.stage && this.s.stage < r.stage) return `Opens at stage ${r.stage} of the masjid's restoration.`; if (this.level(r.skill) < r.level) return `Needs ${r.skill} ${r.level}.`;
    for (const [k, n] of r.in) { const h = r.bank ? this.have(k) : this.count(k); if (h < n) return r.need && !h ? r.need : `Needs ${n - h} more ${this.lower(k)}.`; }
    return '';
  },
  canMake(r) { r = this.making(r); return Math.min(...r.in.map(([k, n]) => Math.floor((r.bank ? this.have(k) : this.count(k)) / n))); },
  craft(id, n, ent) { const r = this.D.recipes[id], why = this.recipeBlock(r); if (why) { this.banner(why); return false; } if (this.worn_out()) return false; this.act = { kind: 'make', id: ent || r.at, verb: 'station', recipe: id, left: n, total: n, t: 0, every: .5 }; this.emit('change'); return true; },
  makeTick(r) {
    r = this.making(r);    const why = this.recipeBlock(r); if (why) return false; const items = Object.fromEntries(r.in);
    const single = this.stackMax(r.out) === 1, frees = r.in.some(([k, n]) => this.count(k) && this.count(k) <= n); if (this.space(r.out) < r.outN && !frees && !single) { this.banner('Your pack is full.'); return false; }
    this.take(items); this.give({ [r.out]: r.outN }); if (!(r.skill === 'Smithing' && this.power('pass', 3) && this.regionHere() === 'pass')) this.spend(1); this.learn(r.skill, r.xp); this.emit('got', { item: r.out, n: r.outN }); this.event(`make:${r.out}`, r.outN); return true;
  },
  tickAct(dt) {
    const a = this.act; if (!a || this.talk || this.fight) return; if ((a.t += dt) < a.every) return; a.t = 0; const fast = this.s.cls === 'craftsman' ? .7 : 1; let go = false;
    if (a.kind === 'gather') { const e = this.world.byId[a.id]; go = this.gatherTick(e); a.every = this.gatherEvery(e.kind); }
    else if (a.kind === 'cook') { const c = this.cookNext(); if (c) { this.remove(c[0]); this.give({ [c[1]]: 1 }); this.spend(1); this.learn('Cooking', c[2]); this.emit('got', { item: c[1], n: 1 }); this.event(`cook:${c[1]}`); go = !!this.cookNext() && this.s.resolve > 0; a.every = fast; } }
    else if (a.kind === 'make') { const r = this.D.recipes[a.recipe]; go = this.makeTick(r); a.every = r.interval * fast * this.hallPace(); if (go && --a.left <= 0) go = false; if (go && this.recipeBlock(r)) go = false; if (go && this.s.resolve <= 0) go = false; }
    else if (a.kind === 'study') { const S = this.D.web.study; if (!this.perk('Scholarship')) this.spend(S.resolve); this.learn('Scholarship', S.xp); this.event('study'); go = this.s.resolve > 0; }
    else if (a.kind === 'job') go = this.jobTick(a); else if (a.kind === 'steward') go = this.stewardTick(a); else if (a.kind === 'salvage') go = this.salvageTick(a); else if (a.kind === 'cave') go = this.caveTick(a);
    if (!go && this.act === a) this.act = null; this.emit('change');
  },

  // ---------------------------------------------------------------- works and gates
  workPart(e) { const w = this.D.works[e.work]; return w.parts ? w.parts[this.s.works[e.id + ':n'] || 0] : w; },
  doWork(e) {
    const w = this.D.works[e.work], t = k => this.D.texts[k] || k; if (this.s.works[e.id]) return this.banner(t(w.done)); if (!this.atStage(w.quest, w.stage)) return this.banner(t(w.idle));
    const p = this.workPart(e), miss = this.missing(p.items, p.coins); if (miss.length) return this.banner(`This takes ${this.text(p.items || {})}${p.coins ? ` and ${p.coins} coins` : ''}. Still needed: ${miss.join(', ')}.`);
    this.take(p.items || {}); this.s.coins -= p.coins || 0;
    if (w.parts) { const n = this.s.works[e.id + ':n'] = (this.s.works[e.id + ':n'] || 0) + 1; if (n >= w.parts.length) this.s.works[e.id] = true; } else this.s.works[e.id] = true;
    this.walk(); this.banner(p.say); for (const [k, x] of Object.entries(p.xp)) this.gain(k, x); this.event(`work:${w.on || (e.kind === 'road_well' ? 'road_well' : e.work)}`); this.emit('built', e.id); this.emit('change'); this.autosave();
  },
  missing(items, coins, bank) { const out = []; for (const [k, n] of Object.entries(items || {})) { const h = bank ? this.have(k) : this.count(k); if (h < n) out.push(`${n - h} more ${this.lower(k)}${!bank && this.s.bank[k] ? ` (${Math.min(this.s.bank[k], n - h)} in your bank)` : ''}`); } if (coins && this.s.coins < coins) out.push(`${coins - this.s.coins} more coins`); return out; },
  gateMissing(g) { const m = (this.D.gates[g] || []).filter(([k, l]) => this.level(k) < l).map(([k, l]) => `${k} ${l} (you have ${this.level(k)})`); if (g === 'oasis' && !this.s.gates.port) m.push('the Port road open'); if (g === 'forest' && !this.s.flags.zabiha) m.push("the shaykh's zabiha lesson (Salim's condition)"); return m; },
  tryGate(g) {
    if (g === 'town') return this.banner('Nobody answers. The closed town has not opened its gates in thirty years.'); const m = this.gateMissing(g); if (m.length) return this.banner(`The way is shut. To open ${this.D.gateRoad[g]} you need ${m.join(' and ')}.`);
    this.s.gates[g] = true; this.walk(); this.banner({ port: 'You haul the barrier aside. The Port road stands open — the harbour, for the first time in thirty years.', pass: 'Stone by stone, the rockfall comes down. The Mountain Pass road stands open.', oasis: 'You haul the barrier aside. The Oasis Road stands open — wells, palms, and the long desert way south.', forest: 'The gate in the tree line swings wide. The Deep Forest — old oaks, dark herbs, and the animals that guard them.' }[g]);
    this.checkQuests(); this.emit('built', g + '_gate'); this.emit('change'); this.autosave();
  },

  // ---------------------------------------------------------------- the notice board and the master board
  doProject(i) { const p = this.D.board.projects[i]; if (this.s.board[p.id]) return; const m = this.missing(p.items, p.coins); if (m.length) return this.banner(`The board still needs ${m.join(', ')} for this project.`); this.take(p.items); this.s.coins -= p.coins; this.s.board[p.id] = true; this.banner(`Restoration project complete: ${p.name}!`); this.gain('Construction', p.xp); this.after(); },
  /** What can go to the road crew: the pack, and the bank too with the Construction cloak. */
  orderHas(w) { return this.perk('Construction') ? this.have(w.item) : this.count(w.item); },
  doOrder(key, times = 1) { const w = this.D.board.work[key]; times = Math.min(times, Math.floor(this.orderHas(w) / w.n)); if (times < 1) return this.banner(`You need ${w.n} ${this.lower(w.item)} for that work order.`); this.take({ [w.item]: w.n * times }); this.banner(`The road crew takes your ${this.lower(w.item)} with thanks.`); this.learn('Construction', w.xp * times * (this.power('valley', 3) ? 1.1 : 1)); this.event('order', times); this.emit('change'); },
  mastersDone() { return this.D.board.masters.filter(p => this.s.masters[p.id]).length; },
  masterBlock(p) { if (!this.s.flags.story) return "Finish the valley's story first: The Feast at the Masjid."; if (p.id === 'capstone' && this.mastersDone() < 4) return 'The other four grand projects must stand complete first.'; if (this.level(p.skill) < p.level) return `Needs ${p.skill} ${p.level} (you are ${this.level(p.skill)}).`; const m = this.missing(p.items, p.coins); return m.length ? `Still needed: ${m.join(', ')}.` : ''; },
  doMaster(i) { const p = this.D.board.masters[i]; if (this.s.masters[p.id]) return; const why = this.masterBlock(p); if (why) return this.banner(why); this.take(p.items); this.s.coins -= p.coins; this.s.masters[p.id] = true; this.banner(`Grand project complete: ${p.name}!`); this.gain(p.skill, p.xp);
    if (this.mastersDone() === 5 && !this.s.flags.restorer) { this.s.flags.restorer = true; this.give({ restorer_cloak: 1 }); this.banner("Master Restorer of the Valley: all five grand projects stand complete. The Restorer's cloak is yours."); } this.after(); },
  commissionBlock(i) { const c = this.D.board.commissions[i]; if (!this.s.flags.story) return "Finish the valley's story first."; if (this.mastersDone() < i) return `Opens after ${i} grand project${i === 1 ? '' : 's'}.`; if (this.level(c.skill) < 61) return `Needs ${c.skill} 61 (you are ${this.level(c.skill)}).`; const m = this.missing(c.items); return m.length ? `Still needed: ${m.join(', ')}.` : ''; },
  doCommission(i) { const c = this.D.board.commissions[i]; if (this.s.commissions[c.id]) return; const why = this.commissionBlock(i); if (why) return this.banner(why); this.take(c.items); this.s.commissions[c.id] = true; this.s.coins += c.coins; this.banner(`Master commission delivered: ${c.name}! +${c.coins} coins`); this.gain(c.skill, c.xp); this.after(); },
  after() { this.emit('built'); this.emit('change'); this.autosave(); },

  // ---------------------------------------------------------------- the masjid
  has(u) { return this.s.upgrades.includes(u); }, upg(u) { return this.D.upgrades.find(x => x.id === u); },
  shows(u) { return this.has(u) && !this.D.upgrades.some(x => x.replaces === u && this.has(x.id)); },
  upgradeBlock(id) { const u = this.upg(id); if (this.has(id)) return 'That is already built.'; if (u.stage && this.s.stage < u.stage) return `It waits for stage ${u.stage} of the restoration: ${this.D.stages[u.stage - 1].name}.`; if (this.level('Construction') < (u.level || 1)) return `Needs Construction ${u.level} (you are ${this.level('Construction')}).`; if (u.requires && !this.has(u.requires)) return `Build the ${this.upg(u.requires).name.toLowerCase()} first.`; if (this.s.qp < u.qp) return `Unlocks at ${u.qp} Quest Point${u.qp === 1 ? '' : 's'}.`; const m = this.missing(u.items, u.coins, true); return m.length ? `Still needed: ${m.join(', ')} (pack and bank).` : ''; },
  buildUpgrade(id) { const why = this.upgradeBlock(id); if (why) { this.banner(why); return false; } const u = this.upg(id); this.take(u.items); this.s.coins -= u.coins; this.s.upgrades.push(id); this.gain('Construction', u.xp); this.walk(); this.banner(`You build the ${u.name.toLowerCase()}.`); this.after(); return true; },
  stageMissing() { const S = this.D.stages[this.s.stage]; if (!S) return []; const m = [], l = this.level('Construction'); if (l < S.level) m.push(`Construction ${S.level} (you are ${l})`); if (S.quest && !this.isDone(S.quest)) m.push(`the quest ${this.D.quests[S.quest].name} done`); for (const g of S.gates) if (!this.s.gates[g]) m.push(this.D.stageRegions[g].gate[0].toLowerCase() + this.D.stageRegions[g].gate.slice(1)); return [...m, ...this.missing(S.items)]; },
  stageOpen() { const S = this.D.stages[this.s.stage]; return !!S && this.level('Construction') >= S.level && (!S.quest || this.isDone(S.quest)) && S.gates.every(g => this.s.gates[g]); },
  buildStage() { const S = this.D.stages[this.s.stage]; if (!S) return false; const m = this.stageMissing(); if (m.length) { this.banner(`Still needed: ${m.join(', ')}.`); return false; } this.take(S.items); this.s.stage++; this.s.stageDay = this.s.clock < 600 ? this.s.day : this.s.day + 1; this.gain('Construction', S.xp); this.walk(); if (this.world.grid.blocked(this.p.x, this.p.z)) { const c = this.world.grid.nearestOpen(this.p.x, this.p.z); this.p.x = this.world.grid.px(c); this.p.z = this.world.grid.pz(c); } this.banner(S.done); this.emit('stage', { n: this.s.stage, stage: S }); this.after(); return true; },
};
