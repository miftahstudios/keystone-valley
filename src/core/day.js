// Everyone's day: where each person should be now, the walk there, the hours of prayer, rain, caravan days and doors at night.
// The routines are data (data/web/days.json, approved by the owner). Nothing here is rolled: the calendar and the clock settle it all.
const WEEK = 7, MATS = [0, 1, -1, 2, -2, 3, -3, 4, -4]; // the middle of a row fills first
export const dayRules = {
  weekday() { return this.s.day % WEEK; }, // 0 is Jumu'ah
  caravanDay() { return this.weekday() === this.D.days.caravan && this.isDone('caravan_through'); },
  /** How hard it rains in the valley: 0 to 1. It builds and fades over a few minutes. */
  rain(clock = this.s.clock) { const R = this.D.days.rain; if (this.s.day % R.every) return 0; return Math.max(0, Math.min(1, (clock - R.from) / R.fade, (R.until - clock) / R.fade)); },
  rainAt(x, z) { return this.D.days.rain.dry.includes(this.world.regionAt(x, z)) ? 0 : this.rain(); },
  /** The prayer being prayed now, or nothing. */
  prayer(clock = this.s.clock) { return Object.entries(this.D.days.prayers).find(([, t]) => clock >= t - 10 && clock < t + 20)?.[0] || ''; },
  stallsShut() { const c = this.D.days.closed; return this.weekday() === 0 && this.s.clock >= c[0] && this.s.clock < c[1]; },
  /** Where the congregation stands: the courtyard, until there is a roof to stand under. */
  prayerPlace() { const hall = !this.roomShut('hall'); return !hall ? 'court' : this.weekday() === 0 && this.s.clock < 960 && this.s.clock > 660 ? (this.s.stage >= 5 || this.rain() > 0 ? 'hall' : 'court') : this.s.stage >= 2 || this.rain() > 0 ? 'hall' : 'court'; },
  dayFlag(f) { const [k, v] = f.split(':'); return k === 'stage' ? this.s.stage >= +v : k === 'hall' ? !!this.s.flags.story && this.hallOpen(v) : k === 'letters' ? this.lettersDone() >= +v : k === 'surveyed' ? this.surveyed().all : k === 'newstage' ? this.s.stageDay === this.s.day : this.flag(f); },
  /** Who is part of the valley at all, for this save. */
  livesHere(id) { return id === 'factor' ? this.karimGone() : id === 'karim' ? !this.karimGone() : id === 'crew_1' || id === 'crew_2' ? !!this.s.flags.town_open : true; },

  // ---------------------------------------------------------------- who has to be found
  /** Everyone a quest or a letter is waiting on. They keep to their usual place by day. */
  wanted() {
    const D = this.D, n = new Set(); for (const q of this.offers()) n.add(D.quests[q].giver); for (const q of D.miniOrder) if (this.open(q)) n.add(D.quests[q].giver);
    for (const q of this.active()) { const st = this.stageOf(q); n.add(st.npc); n.add(st.refill?.npc); n.add(st.target); n.add(D.quests[q].giver); if (st.flag === 'zabiha') n.add('abdullah'); }
    const l = this.letterStep(); if (l?.npc) n.add(l.npc); for (const [k, f] of Object.entries(D.cistern.finds)) if (this.s.delve.finds[k] && !this.s.delve.back[k]) n.add(f.owner); for (const j of this.jobsIn('held')) if (j.giver) n.add(j.giver); for (const j of D.roads.jobs) if (j.giver && this.basketFor(j.giver)) n.add(j.giver); return n;
  },

  // ---------------------------------------------------------------- the written day
  /** What the tables say for this person at this minute: { place, what, by }. A later layer wins over an earlier one. */
  slotOf(id, m = this.s.clock) {
    const C = this.D.days, P = C.people[id], wd = this.weekday(), need = this.need.has(id) && m >= C.needed[0] && m < C.needed[1], within = v => m >= v[0] && m < v[1], i = P.day.findLastIndex(r => r[0] <= m), n = i < 0 ? P.day.length - 1 : i, row = P.day[n], prays = (a, b) => Object.values(C.prayers).some(t => t >= a && t < b); let r = { place: row[1], what: row[2], by: 'day', prayer: prays(row[0], P.day[n + 1]?.[0] ?? 1440) };
    if (P.rain && this.s.day % C.rain.every === 0 && within(P.rain)) r = { place: P.rain[2], what: P.rain[3], by: 'rain' };
    if (P.caravan && !need && wd === C.caravan && P.caravan[4].every(f => this.dayFlag(f)) && within(P.caravan)) r = { place: P.caravan[2], what: P.caravan[3], by: 'caravan' };
    const J = wd === 0 && (this.s.stage >= 5 && P.whole || P.jumuah), friday = J && within(J); if (friday) r = { place: J[2], what: J[3], by: 'jumuah', prayer: true };
    if (need) return r.by === 'day' && r.place !== 'court' ? { place: 'post:' + id, what: row[1] === r.place ? r.what : '', by: 'needed' } : r;
    if (!friday) for (const l of P.later || []) if ((!l.days || l.days.includes(wd)) && (within(l.at) || m + 1440 < l.at[1]) && l.when.every(f => this.dayFlag(f))) r = { place: l.place, what: l.what, by: 'later', prayer: prays(...l.at) };
    return r;
  },
  /** The place itself, with the locked ones swapped for the doorstep. { at, house, room } */
  placeOf(key) {
    if (key.startsWith('post:')) return { at: this.world.byId[key.slice(5)].home }; if (key === 'guest') { const r = this.world.R.rooms.guest.rect, G = this.D.life.guest.at; return { at: [(r[0] + r[2]) / 2 + G[0], (r[1] + r[3]) / 2 + G[1]], room: 'guest' }; }
    if (key.startsWith('in:')) { const h = this.D.homes.homes[key.slice(3)]; return { at: h.stand, room: h.room }; }
    if (key.startsWith('door:')) return { at: this.doorOf(key.slice(5)) }; return this.D.days.places[key];
  },
  doorOf(house) { return this.world.homeAt[house].door; },
  /** Where this person is meant to be now, as a place key. */
  meant(e) {
    if (e.id === this.guestId) return 'guest'; if (e.out > this.now()) return 'door:' + e.lodge; const S = e.slot = this.slotOf(e.id); let k = S.place; if (k === 'court' && S.prayer) k = this.prayerPlace();
    const p = this.placeOf(k); return p.house ? this.homeFor(e, k, this.world.homeAt[p.house]) : p.room && this.roomShut(p.room) ? p.else || 'post:' + e.id : k;
  },

  /** Behind a door that is open to the player, the people of the house are really there. Behind a shut one, or in bed, they are only known to be in. */
  homeFor(e, k, h) {
    const with0 = this.room() === h.room; if (this.lateNow() && !(with0 && e.at === 'in:' + k) || !this.enterable(h.room)) return k; if (h.public) return 'in:' + k; if (!h.who.length) return k;
    return h.gender && h.gender !== this.s.look.gender ? 'post:' + e.id : 'in:' + k; // someone living alone receives only their own
  },
  lateNow() { const H = this.D.days.home, m = this.s.clock; return m >= H[0] || m < H[1]; },
  /** Has this home been opened to the player, by Regard or by a quest? Its hours are another matter. */
  welcome(h) { return h.public || (h.quest ? this.isDone(h.quest) : h.who.some(p => this.regard(p) >= h.regard)); },
  homeShut(h) { if (h.public) return ''; if (!this.welcome(h)) return h.shut.replace('{at}', h.regard).replace('{n}', h.regard ? Math.floor(Math.max(...h.who.map(p => this.regard(p)))) : 0); return this.lateNow() ? this.D.homes.night : ''; },
  homesKey() { return Object.values(this.D.homes.homes).map(h => +!this.homeShut(h)).join(''); },
  goIn(e) { const h = this.world.homeAt[e.id], why = this.roomShut(h.room); if (why) return this.banner(why); this.walkTo(...h.inside); },
  /** Doors open and shut with the hours and with trust. Once the player is well clear of a room that has shut, it is shut. */
  tickDoors() { if (this.cave) return; if (this.staying) { const r = this.world.R.rooms[this.staying].rect, p = this.p; if (p.x < r[0] - .6 || p.z < r[1] - .6 || p.x > r[2] + .6 || p.z > r[3] + .6 || !this.roomShut(this.staying)) this.walk(); } if (this.homesKey() !== this.homesOpen) this.walk(); else return;
    for (const e of this.folk) if (e.way && e.to.startsWith('in:') && !this.enterable(this.placeOf(e.to).room)) { const k = e.to.slice(3), r = this.world.R.rooms[this.placeOf(e.to).room].rect; e.to = e.want = k; e.way = e.way.filter(q => q[1] > r[3] + .6 || q[0] < r[0] - .6 || q[0] > r[2] + .6 || q[1] < r[1] - .6); e.way.push(this.spotOf(k)); } // they still go home, and are let in
    for (const e of this.folk) if (!e.in && this.world.grid.blocked(e.x, e.z)) { const k = (e.want || e.at).replace('in:', ''), h = this.D.homes.homes[k]; if (h) { [e.x, e.z] = this.spotOf(k); this.settleAt(e, k); e.want = k; } else { const c = this.world.grid.nearestOpen(e.x, e.z); e.x = this.world.grid.px(c); e.z = this.world.grid.pz(c); e.way = null; } } // the door shut on somebody going in or coming out
  },

  // ---------------------------------------------------------------- getting there
  /** An open spot at a place, and the way between two places. Both are remembered until a gate or a door changes. */
  spotOf(key) { return this.ways['@' + key] ||= (() => { const [x, z] = this.placeOf(key).at, g = this.world.grid; if (key === 'guest' || !g.blocked(x, z)) return [x, z]; const c = g.nearestOpen(x, z, 12); return [g.px(c), g.pz(c)]; })(); },
  roadTo(x, z, tx, tz) { const r = this.world.grid.find(x, z, (a, b) => Math.hypot(a - tx, b - tz) < .5, (a, b) => Math.hypot(a - tx, b - tz)); return r.reached ? [...r.path, [tx, tz]] : null; },
  wayBetween(a, b) { const k = a + '>' + b; if (this.ways[k] === undefined) { this.ways[k] = this.roadTo(...this.spotOf(a), ...this.spotOf(b)); this.found = (this.found || 0) + 1; } return this.ways[k]; },
  /** Gates, works and doors settle which ways are open. */
  waysChanged() { const s = this.s, k = [...Object.keys(s.gates).filter(g => s.gates[g]).sort(), Object.keys(s.works).length, s.stage, !!s.flags.town_open, ...Object.keys(this.world.R.rooms).map(r => +this.enterable(r))].join(); if (k !== this.wayKey) { this.wayKey = k; this.ways = {}; for (const e of this.folk) e.stuck = ''; this.replan = true; } },
  /** Start on the way to a place. False when it cannot be reached: then they stay where they are. */
  send(e, key) {
    const [tx, tz] = this.spotOf(key), G = this.world.grid, near = e.at && !e.way && Math.hypot(e.x - this.spotOf(e.at)[0], e.z - this.spotOf(e.at)[1]) < 7; let w = null;
    if (Math.hypot(e.x - tx, e.z - tz) < 6 && G.clear(e.x, e.z, tx, tz)) w = [[tx, tz]]; else if (near && (w = this.wayBetween(e.at, key))) w = G.clear(e.x, e.z, ...w[0]) ? w : null; w ||= (this.found = (this.found || 0) + 1, this.roadTo(e.x, e.z, tx, tz));
    if (!w) { e.stuck = key; return false; } e.stuck = ''; e.to = key; e.way = w.slice(); e.in = ''; e.goal = null; e.spot = null; e.mine = null; return true;
  },
  /** Nobody stands where somebody else is standing. */
  roomy(e, x, z, gap) { return !this.folk.some(o => { if (o === e || o.in || !this.livesHere(o.id)) return false; if (Math.hypot(o.x - x, o.z - z) < gap && !o.way) return true; const g = o.mine || o.goal; return !!g && Math.hypot(g[0] - x, g[1] - z) < gap; }); },
  /** Each person's own space at a place others may share: the middle if it is free, or the nearest open ground around it. */
  ownSpace(e, key) {
    const [cx, cz] = this.spotOf(key), G = this.world.grid, row = this.D.days.front[key] && [0, 25, 50, 75].some(m => this.prayer(this.s.clock + m)) && this.mat(e, key); if (row) return row; if (this.roomy(e, cx, cz, 1.05)) return [cx, cz]; const st = key.startsWith('in:') ? .55 : 1.1; for (let k = 1; k < 7; k++) for (let i = 0; i < 6 * k; i++) { const a = i / (6 * k) * 6.283 + k * .4, x = cx + Math.cos(a) * k * st, z = cz + Math.sin(a) * k * st; if (!G.blocked(x, z) && this.world.roomAt(x, z) === this.world.roomAt(cx, cz) && G.clear(cx, cz, x, z) && this.roomy(e, x, z, 1.05)) return [x, z]; } return [cx, cz];
  },
  /** They have arrived: indoors if the place is a home, or a public building shut for the night or in the rain. */
  settleAt(e, key) {
    e.at = e.to = key; e.way = e.goal = null; e.stuck = ''; e.wait = 1 + this.wander() * 4; const p = this.placeOf(key), H = this.D.days.home, late = this.s.clock >= H[0] || this.s.clock < H[1]; e.in = key === 'away' ? 'away' : p.house && (!p.public || late || e.slot?.by === 'rain') ? p.house : ''; if (e.in && e.in !== 'away') e.lodge = e.in; e.room = this.world.roomAt(e.x, e.z) || undefined;
  },
  /** Everybody at once, where the hour puts them: after a night's rest, a ride, or a save being opened. */
  placeAll() {
    this.need = this.wanted(); this.planned = Math.floor(this.now()); this.replan = false; for (const e of this.folk) { e.spot = null; e.way = null; e.goal = null; e.mine = null; e.at = ''; e.in = 'later'; }
    for (const e of this.folk) { if (this.eve?.e === e) continue; let k = this.meant(e); const post = 'post:' + e.id; if (e.slot?.by === 'later' && k !== 'guest' && !this.wayBetween(post, k)) k = post; [e.x, e.z] = this.spotOf(k); this.settleAt(e, k); if (this.livesHere(e.id) && this.inRows(e)) [e.x, e.z] = e.spot; else if (this.livesHere(e.id) && !e.in && k !== 'guest') { [e.x, e.z] = e.mine = this.ownSpace(e, k); e.room = this.world.roomAt(e.x, e.z) || undefined; } }
  },
  /** Every game minute each person looks at the day again. Long ways are worked out one a tick, so nothing stutters. */
  tickDay(dt) {
    const now = Math.floor(this.now()), s = this.s; if (now !== this.planned) this.tickDoors(); if (now !== this.planned || this.replan) { this.planned = now; this.replan = false; this.need = this.wanted(); this.dayNotes(); for (const e of this.folk) { const k = this.meant(e); if (k !== e.want) { e.want = k; e.due = now + (e.out > now ? 0 : e.lag); } if (!e.way && (e.at === 'in:' + k && this.world.homeAt[this.placeOf(k).house] || k === 'in:' + e.at && e.in)) { const was = e.in; e.mine = e.spot = null; [e.x, e.z] = this.spotOf(k); this.settleAt(e, k); if (!e.in) { [e.x, e.z] = e.mine = this.ownSpace(e, k); e.room = this.world.roomAt(e.x, e.z) || undefined; } if (was !== e.in) this.emit('change'); } if (e.at === k && !e.way && k !== 'guest') { const was = e.in; this.settleIn(e, k); if (was !== e.in) this.emit('change'); } } }
    this.found = 0; for (const e of this.folk) {
      if (this.eve?.e === e || this.feast || !this.livesHere(e.id)) continue; const visited = this.p.target === e || this.talk?.npc === e.id || this.act?.id === e.id, close = !e.in && this.gap(e, this.p.x, this.p.z) < 1.3; if (visited) { e.goal = null; e.wait = 2; continue; }
      if (e.want !== e.to && e.want !== e.stuck && now >= e.due && !this.found) this.send(e, e.want); if (e.way) { if (close && (e.held = (e.held || 0) + dt) < 4) { e.goal = null; continue; } this.follow(e, dt); if (!close) e.held = 0; continue; } if (e.in) continue; if (close) { e.goal = null; e.wait = 2; continue; } this.idle(e, dt);
    }
  },
  settleIn(e, key) { const w = e.wait, g = e.goal; this.settleAt(e, key); e.wait = w; e.goal = g; },
  follow(e, dt) {
    let left = this.D.days.pace * dt; while (left > 0 && e.way.length) { if (e.way.length === 1 && !e.mine && e.to !== 'guest' && !this.placeOf(e.to).house) { e.mine = this.ownSpace(e, e.to); if (this.world.grid.clear(e.x, e.z, ...e.mine)) e.way[0] = e.mine; } const [x, z] = e.way[0], dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz); if (d > 1e-3) e.yaw = Math.atan2(dz, dx); if (d <= left) { e.x = x; e.z = z; left -= d; e.way.shift(); } else { e.x += dx / d * left; e.z += dz / d * left; left = 0; } }
    e.room = this.world.roomAt(e.x, e.z) || undefined; if (e.way.length) e.goal = e.way[0]; else { const was = e.in; this.settleAt(e, e.to); if (e.in !== was) this.emit('change'); }
  },
  /** A free place in the rows at the masjid. Whoever comes early waits there. */
  mat(e, key) {
    const F = this.D.days.front, A = F[key], G = this.world.grid, taken = (x, z) => this.folk.some(o => { const m = o.spot || o.mine; return o !== e && !o.in && m && Math.hypot(m[0] - x, m[1] - z) < .5; }); if (e.id === 'yusuf') return A.lead; if (e.mine && e.at === key && (e.look.style === 'dress' ? key === 'hall' && this.has('women_section') ? [...F.screen.rows, ...A.sisters] : A.sisters : A.brothers).includes(e.mine[1])) return e.mine;
    const her = e.look.style === 'dress', S = key === 'hall' && this.has('women_section') && F.screen; if (S && her) for (const z of S.rows) for (const x of S.at) if (!G.blocked(x, z) && !taken(x, z)) return [x, z]; // behind the lattice first
    for (const z of e.look.style === 'dress' ? A.sisters : A.brothers) for (const i of MATS) { const x = i * F.gap; if (S && x < S.x + .4) continue; if (!G.blocked(x, z) && !taken(x, z)) return [x, z]; } return null;
  },
  /** At prayer everyone at the masjid has a place in the rows, the imam before them, brothers in front and sisters behind. */
  inRows(e) {
    const circle = e.at === 'circle'; if (e.at !== 'court' && e.at !== 'hall' && !circle || !this.prayer()) { if (e.spot) e.mine = circle ? null : e.spot; e.spot = null; return false; } e.spot ||= this.mat(e, circle ? 'hall' : e.at); return !!e.spot;
  },
  /** At their place: a few steps now and then, and stillness while a prayer is being prayed. */
  idle(e, dt) {
    const G = this.world.grid; if (this.inRows(e)) { const [x, z] = e.spot, dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz), st = 1.1 * dt; e.goal = null; e.pray = d <= st; if (e.pray) { e.x = x; e.z = z; } else { e.goal = e.spot; e.x += dx / d * st; e.z += dz / d * st; } e.room = this.world.roomAt(e.x, e.z) || undefined; return; } e.pray = false; const tight = this.folk.some(o => o !== e && !o.in && !o.way && o.id < e.id && this.livesHere(o.id) && Math.hypot(o.x - e.x, o.z - e.z) < .6); if (!tight && this.prayer() || e.id === this.guestId || e.out > this.now()) { e.goal = null; return; }
    const c = e.mine ||= this.ownSpace(e, e.at), r = Math.min(this.D.wander[e.id] ?? 1.2, this.folk.some(o => o !== e && o.at === e.at && !o.in) ? .45 : this.placeOf(e.at).room ? 1 : 9); if (!e.goal && Math.hypot(c[0] - e.x, c[1] - e.z) > r + .6 && G.clear(e.x, e.z, ...c)) e.goal = c;
    if (tight && !e.goal && e.wait > .5) { const p = this.ownSpace(e, e.at); if (Math.hypot(p[0] - e.x, p[1] - e.z) > .6 && G.clear(e.x, e.z, ...p)) e.goal = e.mine = p; else e.wait = .5; } // too close to somebody: move over
    if (e.goal) { const dx = e.goal[0] - e.x, dz = e.goal[1] - e.z, d = Math.hypot(dx, dz), st = .7 * dt; if (d <= st) { e.goal = null; e.wait = 2 + this.wander() * 6; } else { const nx = e.x + dx / d * st, nz = e.z + dz / d * st; if (G.blocked(nx, nz)) { e.goal = null; e.wait = 1; } else { e.x = nx; e.z = nz; e.yaw = Math.atan2(dz, dx); } } }
    else if ((e.wait -= dt) <= 0) { const a = this.wander() * 6.283, q = Math.sqrt(this.wander()) * r; e.goal = [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q]; if (G.blocked(...e.goal) || !G.clear(e.x, e.z, ...e.goal) || !this.roomy(e, ...e.goal, .85)) { e.goal = null; e.wait = 1; } }
  },
  /** Said once each: the first rain, and the first day the caravan is out. */
  dayNotes() { const s = this.s, T = this.D.days.texts; if (this.rain() > 0 && !s.flags.rain_seen) { s.flags.rain_seen = true; this.note(T.rain); } if (this.caravanDay() && s.clock >= 360 && s.clock < 1200 && !s.flags.caravan_seen && this.world.byId.yasir.in === 'away') { s.flags.caravan_seen = true; this.note(T.caravan); } },

  // ---------------------------------------------------------------- doors
  inside(house) { return this.folk.filter(e => e.in === house && this.livesHere(e.id)); },
  /** Somebody at home comes to the door, unless the house has shut for the night and nothing needs them. */
  knock(e, then) {
    const H = this.D.days.home, T = this.D.days.texts, L = this.inside(e.id), late = this.s.clock >= H[0] || this.s.clock < H[1], who = (then && L.find(p => p.id === then[0])) || L.find(p => this.need.has(p.id)) || L[0]; if (!who) return; if (late && !this.need.has(who.id)) return this.banner(T.out.replace('{name}', who.name));
    who.out = this.now() + 30; who.in = ''; who.lodge = e.id; who.want = who.to = who.at = 'door:' + e.id; who.due = 0; who.way = who.goal = who.mine = null; [who.x, who.z] = who.mine = this.ownSpace(who, who.at); who.room = undefined; this.banner(T.knock.replace('{name}', who.name)); this.emit('change'); if (then) this.interact(...then);
  },
  /** Asking for someone who is indoors means going to their door; a trader's stall serves without them. */
  seek(e, verb) {
    const T = this.D.days.texts; if (e.in === 'away') { this.banner(T.caravan); return false; } if (verb === 'trade' && this.stallOf(e)) return this.interact(this.stallOf(e).id, 'trade'); if (!this.world.byId[e.in]) return false; return this.interact(e.in, 'knock', [e.id, verb]);
  },
  stallOf(e) { return this.world.ents.find(o => (o.kind === 'stall' || o.kind === 'shop') && (o.shop || 'omar') === e.shop); },
};
