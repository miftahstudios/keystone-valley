// The player's house: an 11 x 9 floor of half-metre cells, furniture placed on it, and the kitchen. Rules from the Unreal
// build (KVProgress_Home.cpp): nothing may cover the mat or the kitchen's place, block the door, or shut anything off.
const X0 = 57, Z0 = 3.5, C = .5, COLS = 11, ROWS = 9;
const DOOR = [4, 7, 7, 9], MAT = [0, 1, 3, 5], KIT = [7, 0, 11, 2], DOORCELL = [5, 7];
const over = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const floor = (x, z) => x > 0 && x < COLS - 1 && z > 0 && (z < ROWS - 1 || z === ROWS - 1 && x >= 4 && x < 7);
export const HOME = { X0, Z0, C, COLS, ROWS };
export const homeRules = {
  homeSize(id, t) { const s = this.D.home.furniture[id].size; return t & 1 ? [s[1], s[0]] : s; },
  homeRect(f) { const s = this.homeSize(f.item, f.t); return [f.x, f.z, f.x + s[0], f.z + s[1]]; },
  homeEnts() { return this.s.home.map(f => { const r = this.homeRect(f), d = this.D.home.furniture[f.item]; return { id: `home_${f.x}_${f.z}_${f.item}`, kind: f.item === 'wood_bed' ? 'bed' : 'furniture', f, name: this.name(f.item), flat: d.flat, height: d.height, room: 'house', zone: 'town', x: X0 + (r[0] + r[2]) / 2 * C, z: Z0 + (r[1] + r[3]) / 2 * C, hx: (r[2] - r[0]) * C / 2, hz: (r[3] - r[1]) * C / 2 }; }); },
  homeSolids() { const out = this.homeEnts().filter(e => !e.flat).map(e => [e.x - e.hx, e.z - e.hz, e.x + e.hx, e.z + e.hz]); if (this.s.kitchen) out.push([X0 + 7 * C, Z0, X0 + 11 * C, Z0 + C * 2]); return out; },
  hasBed() { return this.s.home.some(f => f.item === 'wood_bed'); },
  homeReach(list) {
    const solid = new Set(), fill = r => { for (let z = r[1]; z < r[3]; z++) for (let x = r[0]; x < r[2]; x++) solid.add(z * COLS + x); }; fill(KIT); for (const f of list) if (!this.D.home.furniture[f.item].flat) fill(this.homeRect(f));
    const seen = new Set(), st = [DOORCELL]; if (solid.has(DOORCELL[1] * COLS + DOORCELL[0])) return seen; seen.add(DOORCELL[1] * COLS + DOORCELL[0]);
    while (st.length) { const [x, z] = st.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (z + b) * COLS + x + a; if (floor(x + a, z + b) && !solid.has(k) && !seen.has(k)) { seen.add(k); st.push([x + a, z + b]); } } } return seen;
  },
  beside(f, reach) { const r = this.homeRect(f); for (let z = r[1]; z < r[3]; z++) for (const x of [r[2], r[0] - 1]) if (floor(x, z) && reach.has(z * COLS + x)) return [x, z]; for (let x = r[0]; x < r[2]; x++) for (const z of [r[3], r[1] - 1]) if (floor(x, z) && reach.has(z * COLS + x)) return [x, z]; return null; },
  placeBlock(item, x, z, t) {
    const d = this.D.home.furniture[item]; if (!d) return 'That does not go in a house.'; const me = this.homeRect({ item, x, z, t }); if (me[0] < 0 || me[1] < 0 || me[2] > COLS || me[3] > ROWS) return 'It has to stand inside the walls.';
    if (d.limit && this.s.home.filter(f => f.item === item).length >= d.limit) return `There is a ${this.lower(item)} in the house already. Pick that one up first.`; if (over(me, KIT)) return this.s.kitchen ? 'The kitchen is in the way.' : 'That place is kept for the kitchen.'; if (over(me, MAT)) return 'That would cover the floor mat.'; if (!d.flat && over(me, DOOR)) return 'That would block the door.';
    for (const f of this.s.home) if (!!this.D.home.furniture[f.item].flat === !!d.flat && over(me, this.homeRect(f))) return `The ${this.lower(f.item)} is in the way.`; if (d.flat) return '';
    const px = Math.floor((this.p.x - X0) / C), pz = Math.floor((this.p.z - Z0) / C), inside = this.room() === 'house'; if (inside && px >= me[0] && px < me[2] && pz >= me[1] && pz < me[3]) return 'You are standing there.';
    const all = [...this.s.home, { item, x, z, t }], reach = this.homeReach(all); if (!reach.has(3 * COLS + 1)) return 'That would cut off the floor mat.'; for (const f of all) if (f.item === 'wood_bed' && !this.beside(f, reach)) return f === all.at(-1) ? 'There would be no way into the bed.' : 'That would cut off the bed.';
    let front = false; for (let c = 7; c < 11; c++) front ||= reach.has(2 * COLS + c); if (!front) return "That would cut off the kitchen's place.";
    if (inside) { let out = false; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) out ||= reach.has((pz + b) * COLS + px + a); if (!out) return 'That would shut you in.'; } return '';
  },
  place(item, x, z, t = 0) { if (!this.count(item)) return 'It is not in your pack.'; const why = this.placeBlock(item, x, z, t &= 3); if (why) return why; this.remove(item); this.s.home.push({ item, x, z, t }); this.walk(); this.emit('built'); this.emit('change'); this.autosave(); return ''; },
  pickUp(id) { const e = this.homeEnts().find(h => h.id === id); if (!e) return false; this.s.home.splice(this.s.home.indexOf(e.f), 1); this.give({ [e.f.item]: 1 }); this.banner(`You pick up the ${this.lower(e.f.item)}.`); this.walk(); this.emit('built'); this.emit('change'); this.autosave(); return true; },
  wakeSpot() { const b = this.s.home.find(f => f.item === 'wood_bed'), at = b && this.beside(b, this.homeReach(this.s.home)); if (!this.have('house_key')) return [3, 10]; return at ? [X0 + (at[0] + .5) * C, Z0 + (at[1] + .5) * C] : [57.75 + .5, 5]; },
  kitchenMissing() { const K = this.D.home.kitchen, l = this.level(K.skill || 'Construction'); return [...(l < K.level ? [`Construction ${K.level} (you are ${l})`] : []), ...this.missing(K.items, 0, true)]; },
  buildKitchen() { if (this.s.kitchen) return false; const m = this.kitchenMissing(); if (m.length) { this.banner(`Still needed: ${m.join(', ')}.`); return false; } const K = this.D.home.kitchen; this.take(K.items); this.s.kitchen = true; this.walk(); if (this.world.grid.blocked(this.p.x, this.p.z)) { this.p.x = 60; this.p.z = 5.5; } this.gain('Construction', K.xp); this.banner(K.done); this.after(); return true; },
};
