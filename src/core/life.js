// E7 to E9: the house's two outbuildings and their guests, rides between caravan posts, and the animals that follow.
export const lifeRules = {
  // ---------------------------------------------------------------- the Store Room and the Guest Room
  annexMissing(id) { const A = this.D.life.annex[id], l = this.level('Construction'); return [...(this.have('house_key') ? [] : ['the key to your house']), ...(l < A.level ? [`Construction ${A.level} (you are ${l})`] : []), ...this.missing(A.items, 0, true)]; },
  annexShut(id) { return !this.have('house_key') ? 'It belongs to the house. Imam Yusuf keeps the key.' : this.s.annex[id] ? '' : `The ${this.D.life.annex[id].name} is not fitted out yet.`; },
  buildAnnex(id) { const A = this.D.life.annex[id]; if (this.s.annex[id]) return false; const m = this.annexMissing(id); if (m.length) { this.banner(`Still needed: ${m.join(', ')}.`); return false; } this.take(A.items); this.s.annex[id] = this.s.day; this.walk(); this.gain('Construction', A.xp); this.event('annex'); this.banner(`The ${A.name} is ready.`); this.emit('built'); this.after(); return true; },
  /** What stands on each display. It is read from the Ledger, so nothing has to be put down or given up. */
  shown(kind) {
    const D = this.D, F = this.s.found, has = l => l.filter(i => D.cistern.finds[i] ? this.s.delve.back[i] : F[i]), R = Object.values(D.tasks.regions).map(r => r.item);
    if (kind === 'show_shelf') return has(Object.keys(D.items).filter(i => D.items[i].display)); if (kind === 'show_case') return has(R); if (kind === 'show_key') return has(['key_gold', 'key_brass']);
    return has([...D.letters.list.map(l => l.reward).filter(i => D.items[i].slot === 'cape'), ...Object.values(D.cloaks).map(c => c.item), D.steward.cloak, ...Object.keys(D.experts), 'valley_cloak', 'keepers_cloak', 'restorer_cloak']);
  },
  showing(kind) { const D = this.D, L = kind === 'show_shelf' ? Object.keys(D.items).filter(i => D.items[i].display && (i !== 'journey_lamp' || this.s.one)) : kind === 'show_case' ? Object.values(D.tasks.regions).map(r => r.item) : kind === 'show_key' ? [this.s.look.gender === 'boy' ? 'key_brass' : 'key_gold'] : [...D.letters.list.map(l => l.reward).filter(i => D.items[i].slot === 'cape'), ...Object.values(D.cloaks).map(c => c.item), D.steward.cloak, ...Object.keys(D.experts), 'valley_cloak', 'keepers_cloak', 'restorer_cloak']; return { have: this.shown(kind), all: L }; },

  // ---- guests: every third night, whoever the player has helped, in turn. Only people of the player's own gender ever stay the night (the owner's decision); evening calls at the door are for everyone.
  sameGender(npc) { return (this.world.byId[npc].look.style === 'dress') === (this.s.look.gender === 'girl'); },
  guestPool() { const D = this.D, L = [...D.questOrder, ...D.miniOrder].filter(q => this.isDone(q)).map(q => D.quests[q].giver), W = D.life.guest.when; for (const n in W) if (W[n].every(t => this.met(t))) L.push(n); return [...new Set(L)].filter(n => D.lines['guest_' + n] && (n !== 'karim' || this.s.flags.karim === 'redeemed') && this.sameGender(n)); },
  guestNight() { const G = this.D.life.guest, s = this.s; return s.clock >= G.from ? s.day : s.clock < G.until ? s.day - 1 : 0; },
  guestNow() { if (!this.s.annex.guest) return ''; const n = this.guestNight(), k = this.D.life.guest.every; if (!n || n % k) return ''; const P = this.guestPool(); return P.length ? P[n / k % P.length] : ''; },
  /** A guest sets out or goes home while the player is elsewhere or asleep. After a sleep or a ride, everyone is where the hour puts them. */
  guestTick(unseen) { this.guestTurn(unseen); if (unseen) this.placeAll(); },
  guestTurn(unseen) {
    this.karimGoes(unseen);
    const id = this.guestNow(); if (id === this.guestId) return; const r = this.world.R.rooms.guest.rect, far = (x, z) => Math.hypot(x - this.p.x, z - this.p.z) > 24;
    if (!unseen && !this.cave && (this.busy() || !far(r[0], r[1]))) return; this.guestId = id; this.settle();
  },
  guestTalk(npc) { if (npc !== this.guestId) return false; const G = this.s.guests, n = this.guestNight(); if (G[npc]?.night === n) return false; G[npc] = { night: n, times: (G[npc]?.times || 0) + 1 }; this.event('guest'); this.say(this.linesOf('guest_' + npc)); this.autosave(); return true; },

  // ---------------------------------------------------------------- riding with a caravan
  seePosts() { const P = this.D.life.posts; for (const [id, q] of Object.entries(P.list)) if (!this.s.posts[id]) { const e = this.world.byId[id]; if (Math.hypot(e.x - this.p.x, e.z - this.p.z) < P.near) { this.s.posts[id] = this.s.day; this.note(`Caravan post found: ${q.name}. You can ride between the posts you have visited.`); } } },
  fare(from, to) { const P = this.D.life.posts, a = this.world.byId[from], b = this.world.byId[to], d = Math.hypot(a.x - b.x, a.z - b.z), f = P.list[to].free, free = !!f && this.power(f, 4); return { coins: free ? 0 : Math.round(Math.max(P.least, Math.round(d / P.per_coin)) * (this.built('posts') && this.kept('posts') ? this.D.steward.fares : 1)), minutes: Math.max(5, Math.round(d / P.metres_a_minute)), free }; },
  rideBlock(from, to) { if (this.s.walk) return 'You are walking with somebody. See them there first.'; if (this.s.caravan) return 'Your own caravan is loaded. Walk the road with it, or unload it first.'; if (this.fight || this.feast || this.talk) return 'Not now.'; if (!this.s.posts[to]) return 'You have not visited that post yet.'; const f = this.fare(from, to); return this.s.coins < f.coins ? `The fare is ${f.coins} coins.` : ''; },
  ride(from, to) {
    const why = from === to ? 'You are there.' : this.rideBlock(from, to); if (why) { this.banner(why); return false; } const f = this.fare(from, to), e = this.world.byId[to], g = this.world.grid; this.stop(); this.s.coins -= f.coins; const c = g.nearestOpen(e.x, e.z + e.hz + .8, 8); this.p.x = g.px(c); this.p.z = g.pz(c); this.p.dir = Math.PI / 2; this.advance(f.minutes); this.guestTick(true); this.pal = null;
    const r = this.world.regionAt(this.p.x, this.p.z); if (r && !this.s.seen[r]) { this.s.seen[r] = true; this.emit('region', r); } this.event('ride'); this.emit('ride', { to: this.D.life.posts.list[to].name, ...f }); this.emit('change'); this.autosave(); return true;
  },

  // ---------------------------------------------------------------- companions
  palSkills(id) { return this.D.life.pals.list[id].skills || this.D.halls.halls[id].skills; },
  /** A bond grows by one for each piece of work done in the companion's own skills while it walks with you. It gives nothing but the bond. */
  bondWork(skill) { const id = this.s.pal, B = this.D.life.pals.bond; if (!id || this.cave || !this.palSkills(id).includes(skill)) return; const b = this.s.bond, was = this.bondStage(id); if (was >= B.length) return; b[id] = (b[id] || 0) + 1; const now = this.bondStage(id); if (now > was) { this.note(`${this.D.life.pals.list[id].name}: ${B[now - 1].name}.`); this.emit('change'); } },
  bondStage(id) { const n = this.s.bond[id] || 0; return this.D.life.pals.bond.filter(b => n >= b.at).length; },
  palBest(id) { return Math.max(...this.palSkills(id).map(k => this.level(k))); },
  checkPals(quiet) { const P = this.D.life.pals; for (const [id, q] of Object.entries(P.list)) if (!this.s.pals[id] && this.palBest(id) >= P.level) { this.s.pals[id] = this.s.day; if (quiet) this.note(`${q.name} will walk with you now. Choose in your Journal.`); else { this.s.pal ||= id; this.emit('pal', q); } } },
  choosePal(id) { if (id && !this.s.pals[id]) return; this.s.pal = this.s.pal === id ? '' : id; this.pal = null; this.emit('change'); this.autosave(); },
  /** It walks in the player's own footsteps, so it never goes through a wall, and it waits outside the masjid's rooms. */
  tickPal(dt) {
    if (!this.s.pal || this.cave) { this.pal = null; return; } const p = this.p, room = this.room() || '', wait = room === 'hall' || room === 'study' || room.startsWith('wudu'); let q = this.pal; if (!q || !wait && Math.hypot(q.x - p.x, q.z - p.z) > 14) { q = this.pal = { x: p.x, z: p.z, dir: p.dir, v: 0, trail: [] }; }
    q.v = 0; if (!wait) this.tread(q, dt, 1.35);
  },
  /** One step in the player's footsteps, stopping `near` behind. A pet and a person on an escort both walk this way. */
  tread(q, dt, near) {
    const p = this.p, T = q.trail, l = T.at(-1) || [q.x, q.z]; q.v = 0; if (Math.hypot(l[0] - p.x, l[1] - p.z) > .4) T.push([p.x, p.z]); const gap = Math.hypot(q.x - p.x, q.z - p.z); if (gap < (q.go ? near : near + .65) || !T.length) { q.go = false; return; } q.go = true; let left = this.speed * (gap > near + 1.65 ? 1.35 : 1) * dt; q.v = this.speed;
    while (left > 0 && T.length) { const dx = T[0][0] - q.x, dz = T[0][1] - q.z, d = Math.hypot(dx, dz); if (d > 1e-3) q.dir = Math.atan2(dz, dx); if (d <= left) { [q.x, q.z] = T.shift(); left -= d; } else { q.x += dx / d * left; q.z += dz / d * left; left = 0; } }
  },
};
