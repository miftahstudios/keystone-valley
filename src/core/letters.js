// E3 and E4: Sealed Letters, the circles' halls, and the Great Souq's price board.
const SIDE = (d, a, b) => `${Math.round(Math.abs(d))} paces ${d > 0 ? a : b}`;
export const letterRules = {
  tierOpen(t) { const T = this.D.letters.tiers.find(x => x.id === t); return !T.gate || !!this.s.gates[T.gate]; },
  letter() { return this.D.letters.list.find(l => l.id === this.s.letters.now) || null; },
  lettersDone() { return Object.keys(this.s.letters.done).length; },
  /** The next letter waiting in the box: tier by tier, as the roads open. */
  nextLetter() { return this.D.letters.list.find(l => !this.s.letters.done[l.id] && this.tierOpen(l.tier)) || null; },
  letterReward(l) { return { item: l.reward, coins: this.D.letters.tiers.find(t => t.id === l.tier).coins }; },
  takeLetter() { if (this.letter()) return; const l = this.nextLetter(); if (!l) return; Object.assign(this.s.letters, { now: l.id, step: 0 }); this.note(`Sealed Letter opened: ${l.name}.`); this.emit('change'); this.autosave(); },
  letterStep() { const l = this.letter(); return l ? l.steps[this.s.letters.step] : null; },
  /** What the step says. A bearing is worked out from the two places, so that it cannot be wrong. */
  stepText(st) { if (st.type !== 'bearing') return st.text; const e = this.world.byId[st.from], dx = st.at[0] - e.x, dz = st.at[1] - e.z; return `From the ${e.name.toLowerCase()}, ${{ masjid: 'by the masjid', town: 'in Town', fields: 'in the fields', port: 'at the Port', pass: st.from.endsWith('_w') ? 'on the west side of the Pass' : 'on the east side of the Pass', oasis: st.from.endsWith('_w') ? 'on the west side of the Oasis road' : 'on the east side of the Oasis road', forest: st.from.endsWith('_w') ? 'in the west of the Forest' : 'in the east of the Forest' }[this.world.regionAt(e.x, e.z)]}: ${SIDE(dx, 'east', 'west')}, then ${SIDE(dz, 'south', 'north')}.`; },
  searchHere() {
    const st = this.letterStep(); if (!st || st.type === 'errand' || this.busy()) return false; if (this.cave || Math.hypot(st.at[0] - this.p.x, st.at[1] - this.p.z) > 3) { this.banner('You search about, and find nothing. This is not the place.'); return false; }
    this.stop(); this.letterOn(st); return true;
  },
  /** Called when the player speaks with someone: is this who the letter is for? */
  letterErrand(npc) { const st = this.letterStep(); if (!st || st.type !== 'errand' || st.npc !== npc) return false; this.letterOn(st); return true; },
  letterOn(st) {
    const l = this.letter(), L = this.s.letters, last = L.step >= l.steps.length - 1; for (const [k, v] of Object.entries(st.xp)) this.gain(k, v); if (st.recover) this.event('recover'); L.step++;
    if (last) { const r = this.letterReward(l); L.done[l.id] = this.s.day; L.now = ''; L.step = 0; this.give({ [r.item]: 1 }); this.s.coins += r.coins; this.event('letter'); this.emit('letter', { l, ...r }); }
    this.say([...(st.lines ? this.linesOf(st.lines) : [['Keystone Valley', st.found]]), ...(last ? this.recallLine(this.D.people.recall[l.id]) : []), ...(last ? [['Keystone Valley', `The letter is finished. The ${this.lower(l.reward)} is yours.`]] : [])]); this.emit('change'); this.autosave();
  },

  // ---------------------------------------------------------------- the circles
  hallOpen(id) { const H = this.D.halls.halls[id]; return H.skills.some(k => this.level(k) >= this.D.halls.entry); },
  hallShut(room) { const id = room.slice(5), H = this.D.halls.halls[id], n = this.D.halls.entry; return this.hallOpen(id) ? '' : `${H.name} opens its door to anyone with level ${n} in ${H.skills.slice(0, -1).join(', ')} or ${H.skills.at(-1)}.`; },
  masterIn(npc) { const id = Object.keys(this.D.halls.halls).find(k => this.D.halls.halls[k].master === npc); return id && this.s.flags.story && this.hallOpen(id) ? id : ''; },
  /** Masters move into their halls once the story is told and this player may walk in after them. */
  settle() {
    const key = Object.keys(this.D.halls.halls).map(k => +this.hallOpen(k)).join('') + !!this.s.flags.story + this.guestId; if (key === this.hallKey) return; this.hallKey = key;
    const G = this.D.life.guest, names = new Set([...Object.values(this.D.halls.halls).map(h => h.master), ...Object.keys(this.D.lines).filter(l => l.startsWith('guest_')).map(l => l.slice(6))]);
    for (const n of names) { const e = this.world.byId[n]; if (!e) continue; e.home0 ||= e.home; const guest = n === this.guestId, room = guest ? 'guest' : this.masterIn(n) ? 'hall_' + this.masterIn(n) : undefined, inside = !!room, r = inside && this.world.R.rooms[room].rect, h = guest ? [(r[0] + r[2]) / 2 + G.at[0], (r[1] + r[3]) / 2 + G.at[1]] : inside ? [r[0] + 1.35, r[1] + 1.1] : e.home0; if (e.home === h || e.home[0] === h[0] && e.home[1] === h[1]) continue; e.home = h; [e.x, e.z] = h; e.goal = null; e.still = inside; e.room = room; }
    this.walk();
  },
  /** The circle's work orders: six rungs, each asking for more, and then round again. What a rung pays is written on it. */
  rung(id) { const L = this.D.ladders[id], i = this.s.ladder[id] || 0; return { ...L[i], i, of: L.length, skills: this.D.halls.halls[id].skills, rounds: this.s.tally['ladder:' + id] || 0 }; },
  rungBlock(id) { const r = this.rung(id); if (!r.skills.some(k => this.level(k) >= r.level)) return `This one asks for level ${r.level} in ${r.skills.slice(0, -1).join(', ')} or ${r.skills.at(-1)}.`; const m = this.missing(r.items); return m.length ? `Still needed: ${m.join(', ')}.` : ''; },
  fillRung(id) {
    const why = this.rungBlock(id), r = this.rung(id); if (why) { this.banner(why); return false; } for (const [k, n] of Object.entries(r.items)) this.remove(k, n); this.s.coins += r.coins; for (const k of r.skills) this.gain(k, r.xp);
    this.s.ladder[id] = (r.i + 1) % r.of; this.banner(`Order filled for ${this.D.halls.halls[id].name}: ${r.coins} coins.`); this.emit('coins', r.coins); this.event('hallorder:' + id); if (r.i + 1 === r.of) { this.event('ladder:' + id); this.note(`${this.D.halls.halls[id].name}: a full round of work orders.`); } this.emit('change'); this.autosave(); return true;
  },
  commissionOf(npc) { const H = Object.values(this.D.halls.halls).find(h => h.master === npc); return H ? this.D.board.commissions.findIndex(c => H.skills.includes(c.skill)) : -1; },

  // ---------------------------------------------------------------- the Great Souq
  souq() {
    const M = [['omar', 'Town'], ['port', 'Port'], ['oasis', 'Oasis'], ['town', 'Closed town'], ['forest', 'Forest']], goods = [...new Set(M.flatMap(([m]) => Object.keys(this.D.shops[m].sell)))].filter(i => !/_(axe|pickaxe)$/.test(i)).sort((a, b) => this.name(a).localeCompare(this.name(b)));
    return { markets: M, rows: goods.map(i => { const p = M.map(([m]) => this.sellPrice(m, i)), best = Math.max(...p); return { item: i, p: p.map((v, k) => ({ v, best: v === best, surge: v > 0 && this.surging(M[k][0], i) })) }; }) };
  },
};
