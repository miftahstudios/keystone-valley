// The world as data: every thing that stands in it, where it stands, and what blocks a walker. No drawing here.
import { Grid } from './path.js';

export function smooth(p, step = 0.5) { // Catmull-Rom, as the Unreal layout smooths its roads and streams
  const out = []; const at = i => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) { const t = k / n, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); out.push([f(0), f(1)]); }
  }
  out.push(p[p.length - 1]); return out;
}
export function pathDist(x, z, p) {
  let best = Infinity;
  for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], dx = p[i + 1][0] - ax, dz = p[i + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1e-6))); const d = (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2; if (d < best) best = d; }
  return Math.sqrt(best);
}
/** Never more than the real distance to a path, and quick to find: the distance to the box around it. */
const boxes = new WeakMap(), boxOf = p => { let b = boxes.get(p); if (!b) { b = [Infinity, Infinity, -Infinity, -Infinity]; for (const [x, z] of p) { if (x < b[0]) b[0] = x; if (z < b[1]) b[1] = z; if (x > b[2]) b[2] = x; if (z > b[3]) b[3] = z; } boxes.set(p, b); } return b; };
export const atLeast = (x, z, p) => { const b = boxOf(p); return Math.hypot(Math.max(0, b[0] - x, x - b[2]), Math.max(0, b[1] - z, z - b[3])); };
const inRect = (x, z, r) => x > r[0] && z > r[1] && x < r[2] && z < r[3];

// Half-size on the ground [hx, hz] and whether it stops a walker.
const FOOT = {
  tree: [.35, .35, 1], old_oak: [.9, .9, 1], hardwood_tree: [.5, .5, 1], palm: [.35, .35, 1], rock: [.6, .5, 1], copper_rock: [.6, .5, 1], iron_rock: [.7, .55, 1], gem_rock: [.6, .5, 1], silver_rock: [.6, .5, 1], gold_rock: [.7, .55, 1],
  clay: [.7, .5, 0], shell_bed: [.7, .5, 0], herb: [.5, .4, 0], flax: [.6, .45, 0], desert_herb: [.5, .4, 0], rare_herb: [.5, .4, 0], game_trail: [.6, .4, 0], fish_spot: [.4, .4, 0], deep_fish: [.4, .4, 0],
  npc: [.3, .3, 0], cat: [.25, .2, 0], sheep: [.4, .3, 0], goat: [.35, .25, 0], house_block: [2.45, 2.05, 1], rest_house: [2.45, 2.05, 1], stall: [1.25, .8, 1], shop: [1.25, .8, 1], bank: [.5, .35, 1], deposit: [.5, .35, 1],
  workbench: [.9, .45, 1], furnace: [.8, .7, 1], anvil: [.5, .35, 1], kettle: [.45, .45, 1], loom: [.8, .4, 1], wheel: [.45, .45, 1], craft_table: [.8, .45, 1], oven: [.9, .8, 1], well: [.8, .8, 1], garden: [1.1, .6, 1], log_pile: [.8, .45, 1],
  great_furnace: [1.45, 1.25, 1], pass_forge: [.65, .5, 1], sail_loft: [1.4, .5, 1], boat_frame: [1.7, .8, 1], lime_kiln: [.8, .8, 1], stonecutter: [.7, .5, 1], hewing_trestle: [1.1, .5, 1], study_desk: [.95, .5, 1],
  board: [.9, .15, 1], stage_board: [.9, .15, 1], cart: [1.1, .6, 1], caravan_post: [1.1, .6, 1], survey: [.15, .15, 1], cistern: [2.1, 2.1, 1], lighthouse: [2.2, 2.2, 1], caravanserai: [3.4, 2.4, 1], road_well: [.8, .8, 1], great_well: [1.5, 1.5, 1],
  barber_chair: [.35, .35, 1], tailor_stand: [.3, .3, 1], silt: [1, .7, 1], fence: [2.3, .15, 1], garden_fence: [2.3, .15, 1], plot: [1.4, 1.7, 0], scarecrow: [.2, .2, 1], rest_spot: [.7, .3, 1], mat: [.5, .9, 0], home_kitchen: [1, .5, 1], book_table: [.7, .4, 1], upgrade: [.3, .3, 0], study_sign: [.3, .2, 0],
};
const PROP = { _build_kettle: ['kettle', "Fatimah's kettle"], _build_furnace: ['furnace', 'Town furnace'], _build_anvil: ['anvil', "Hamza's anvil"], _build_craft_table: ['craft_table', "Aisha's binding table"], _build_wheel: ['wheel', "Sakina's pottery wheel"], _build_loom: ['loom', "Umm Layla's loom"], _build_well: ['well', 'Town well'], _build_courtyard_garden: ['garden', 'Courtyard garden'], _add_log_pile: ['log_pile', 'Log pile'] };
export const STATIONS = new Set(['workbench', 'furnace', 'anvil', 'kettle', 'loom', 'wheel', 'craft_table', 'great_furnace', 'pass_forge', 'sail_loft', 'lime_kiln', 'stonecutter', 'hewing_trestle', 'book_table', 'home_kitchen']);

export class World {
  constructor(D) {
    this.D = D; const R = this.R = D.regions; this.ents = []; this.byId = {};
    const add = o => { const f = FOOT[o.kind] || [.5, .5, 0]; const e = { hx: f[0], hz: f[1], solid: !!f[2], ...o }; e.home = [e.x, e.z]; this.ents.push(e); this.byId[e.id] = e; return e; };
    let auto = 0;
    const take = (e, zone) => {
      if (R.move[e.id]) e = { ...e, pos: R.move[e.id] }; const stood = e.pos, spot = R.layout[e.id || PROP[e.fn]?.[0]]; if (spot) e = { ...e, pos: spot };
      const o = { id: e.id || `${e.kind}_${auto++}`, kind: e.kind, name: e.name || '', x: e.pos[0], z: e.pos[2], zone: zone || e.zone, yaw: e.yaw || 0 };
      for (const k of ['look', 'color', 'room', 'stage', 'upgrade', 'shop', 'dresses', 'late', 'hall', 'yields', 'cloth', 'base', 'pal', 'quest', 'item', 'work', 'stands', 'gender']) if (e[k] !== undefined) o[k] = e[k];
      if (e.kind === 'prop') { if (e.fn === '_build_board_prop') return; [o.kind, o.name] = PROP[e.fn]; o.id = o.kind; }
      if (e.kind === 'scenery') { if (/dock$/.test(o.id)) return; o.kind = o.id; }
      if (e.kind === 'house') { if (o.id === 'rest_house') return; o.kind = 'house_block'; o.library = true; }
      if (e.kind === 'masjid' || e.kind === 'block' || e.kind === 'dressing') return;
      if (e.kind === 'stall') { o.cloth = (e.texture || e.cloth || '').replace(/cloth_|\.png/g, ''); if (e.cloth === 'cloth_green') return; }   // the two green later stalls are their shop counters
      if (e.kind === 'shop') { o.shop = e.id === 'town_stall' ? 'town' : 'forest'; o.cloth = 'green'; }
      if (e.kind === 'cart') { o.hub = o.id.slice(5); o.name = 'Trade cart'; }
      if (e.kind === 'forge_anvil') o.kind = 'pass_forge';
      if (e.kind === 'study') o.kind = 'study_desk';
      if (e.kind === 'kitchen') o.kind = 'home_kitchen';
      if (e.kind === 'survey') o.name = e.name || 'Survey post';
      if (e.kind === 'gate') { const g = R.gates[o.id]; o.gate = g.gate; o.rect = g.rect; o.x = (g.rect[0] + g.rect[2]) / 2; o.z = (g.rect[1] + g.rect[3]) / 2; o.hx = (g.rect[2] - g.rect[0]) / 2; o.hz = (g.rect[3] - g.rect[1]) / 2; o.solid = true; }
      if (!o.name) o.name = { tree: 'Tree', deep_fish: 'Deep-water fishing spot', rock: 'Rock', iron_rock: 'Iron rock', bank: 'Bank chest', rest_house: 'Rest House', house_block: 'House', sheep: 'Sheep', goat: 'Goat', road_well: 'Road well', great_well: 'The great well', stall: 'Market stall' }[o.kind] || '';
      if (e.pos !== stood) o.stood = [stood[0], stood[2]]; if (e.foot) [o.hx, o.hz] = e.foot; if (e.foot) o.solid = !!e.foot[2]; add(o);
    };
    const V = D.raw.valley_layout.entries, zone = { mosque: 'masjid' };
    for (const e of V) take(e, zone[e.zone] || e.zone);
    for (const e of D.raw['web/godot_regions'].entries) take(e, e.zone === 'survey' ? 'survey' : e.zone);
    for (const e of R.place) take(e);
    for (const [id, q] of Object.entries(D.farm.plots)) { const p = R.layout[id] || q; add({ id, kind: 'plot', name: 'Farm plot', x: p[0], z: p[2], zone: 'fields' }); }
    add({ id: 'scarecrow', kind: 'scarecrow', name: 'Scarecrow', x: D.farm.scarecrow[0], z: D.farm.scarecrow[2], zone: 'fields' });
    for (const e of D.late) take({ ...e, late: true });   // whatever came after the approved valley: last, so that nothing already standing moves
    for (const e of R.added) take({ ...e, late: true });   // approved after the layout audit: last of all, so that each thing before them keeps its number and with it its look
    for (const e of D.falcon.placed) take({ ...e, late: true });   // and the falconer's camp after those, by the same rule
    this.byId.workbench.kind = 'workbench'; Object.assign(this.byId.workbench, { hx: .9, hz: .45, solid: true, name: "Bilal's workbench" });
    for (const id of ['silt_1', 'silt_2', 'silt_3', 'silt_4', 'silt_5']) this.byId[id].work = 'silt';
    for (const id of ['fence', 'garden_fence', 'well_oasis_1', 'well_oasis_2', 'great_well', 'boat_frame']) this.byId[id].work = id;
    this.byId.omar.shop = 'omar'; for (const [id, s] of [['fadi', 'port'], ['huda', 'oasis'], ['stall_21', 'port'], ['stall_37', 'oasis']]) this.byId[id].shop = s;
    this.homeAt = {}; for (const h of Object.values(D.homes.homes)) { const e = this.byId[h.house]; if (h.name) e.name = h.name; if (h.at) e.home = [e.x, e.z] = h.at; e.solid = false; this.homeAt[h.house] = h; } // its walls are a room's walls now
    this.byId.deep_3.name = 'Deep-water fishing spot';

    this.streams = R.streams.map(s => smooth(s)); this.roads = R.roads.map(r => ({ w: r.w, p: smooth(r.p) }));
    this.scenery = R.scenery; this.bridges = this.findBridges(); this.scatter = this.makeScatter(); this.treeLine = this.lineTrees();
    [...this.scatter.filter(o => o.kind === 'dtree'), ...this.treeLine].forEach(t => { t.id = `wild_tree_${Math.round(t.x * 10)}_${Math.round(t.z * 10)}`; /* named by its place, so that one that gives way to a building renames no other */ add({ id: t.id, kind: 'tree', name: 'Tree', x: t.x, z: t.z, zone: this.regionAt(t.x, t.z) || '', yaw: 0, solid: false, wild: true }); }); // a tree that is planted is a tree the rules know: it can be chopped like any other. The ground under it is closed already
    this.grid = new Grid(R.bounds); this.base = null;
    this.roomOf = new Uint8Array(this.grid.solid.length); this.roomIds = [null, ...Object.keys(R.rooms)];
    this.roomIds.forEach((id, k) => { if (id) { const r = R.rooms[id].rect; this.grid.each(...r, (c, x, z) => { if (inRect(x, z, r)) this.roomOf[c] = k; }); } });
  }
  roomAt(x, z) { const c = this.grid.cell(x, z); return c < 0 ? null : this.roomIds[this.roomOf[c]]; }
  regionAt(x, z) { for (const [id, r] of Object.entries(this.R.regions)) if (x >= r.rect[0] && z >= r.rect[1] && x < r.rect[2] && z < r.rect[3]) return id; return null; }
  roadDist(x, z) { let b = Infinity; for (const r of this.roads) if (atLeast(x, z, r.p) - r.w / 2 < b) b = Math.min(b, pathDist(x, z, r.p) - r.w / 2); return b; }
  findBridges() {
    const out = [];
    for (const r of this.roads) for (const s of this.streams) for (let i = 0; i + 1 < r.p.length; i++) for (let j = 0; j + 1 < s.length; j++) {
      const [a, b, c, d] = [r.p[i], r.p[i + 1], s[j], s[j + 1]], rx = b[0] - a[0], rz = b[1] - a[1], sx = d[0] - c[0], sz = d[1] - c[1], den = rx * sz - rz * sx; if (Math.abs(den) < 1e-9) continue;
      const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / den, u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / den; if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      const L = Math.hypot(rx, rz), sin = Math.abs(den) / (L * Math.hypot(sx, sz)); out.push({ x: a[0] + rx * t, z: a[1] + rz * t, dx: rx / L, dz: rz / L, len: this.R.stream_width / Math.max(sin, .5) + 2.4, w: r.w + .5 });
    }
    return out;
  }
  onBridge(x, z, grow = 0) { return this.bridges.some(b => Math.abs((x - b.x) * b.dx + (z - b.z) * b.dz) <= b.len / 2 + grow && Math.abs(-(x - b.x) * b.dz + (z - b.z) * b.dx) <= b.w / 2 + grow); }
  onDock(x, z) { return this.R.docks.some(d => x > d[0] && z > d[1] && x < d[2] && z < d[3]); }
  isWater(x, z, keep = 0) {
    const R = this.R; if (this.onDock(x, z) || this.onBridge(x, z)) return false;
    if (inRect(x, z, [R.sea[0] - keep, R.sea[1], 999, R.sea[3] - keep])) return true;
    if (Math.hypot(x - R.pond.pos[0], z - R.pond.pos[1]) < R.pond.r + keep) return true;
    return this.streams.some(s => atLeast(x, z, s) < R.stream_width / 2 + keep && pathDist(x, z, s) < R.stream_width / 2 + keep);
  }
  /** The two lines of trees between the regions, tree by tree. */
  lineTrees() { const out = []; for (const w of this.R.walls) if (w.kind === 'trees') { const n = Math.round(Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) / 1.7); for (let i = 0; i < n; i++) { const t = (i + .5) / n; out.push({ i, x: w.a[0] + (w.b[0] - w.a[0]) * t + Math.sin(i * 5) * .3, z: w.a[1] + (w.b[1] - w.a[1]) * t + Math.cos(i * 3) * .4, pine: i % 3 === 0 }); } } return out; }
  /** The trees that grow by themselves. They were placed round what stood there before the layout pass; what has moved since moves none of them, it only clears the ground it now stands on. */
  makeScatter() {
    const moved = this.ents.filter(e => e.stood), now = moved.map(e => [e.x, e.z]); for (const e of moved) [e.x, e.z] = e.stood; const out = this.growScatter(); moved.forEach((e, i) => [e.x, e.z] = now[i]);
    const S = [...moved.filter(e => e.solid), ...this.scenery.filter(o => o.solid).map(o => ({ x: o.at[0], z: o.at[1], hx: o.half[0], hz: o.half[1] }))]; return out.filter(o => !S.some(e => Math.abs(e.x - o.x) < e.hx + 1.1 && Math.abs(e.z - o.z) < e.hz + 1.1));
  }
  /** Placed once from a fixed seed, never on a road, a place or water. */
  growScatter() {
    let s = this.R.scatter.seed * 7919; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; const out = [];
    for (const d of this.D.raw['web/godot_regions'].entries) if (d.kind === 'dressing') out.push({ kind: d.what === 'tree' ? 'dtree' : d.what, x: d.pos[0], z: d.pos[2], s: 1.1 + rnd() * .4, solid: d.what !== 'shrub', r: d.what === 'cliff' ? 2.6 : d.what === 'boulder' ? .8 : .35 });
    for (const [zone, n] of Object.entries(this.R.scatter.trees)) {
      const r = this.R.regions[zone].rect; let left = n, tries = 0;
      while (left && tries++ < n * 60) {
        const x = r[0] + 1.2 + rnd() * (r[2] - r[0] - 2.4), z = r[1] + 1.2 + rnd() * (r[3] - r[1] - 2.4);
        const gap = zone === 'forest' ? 2.2 : 3.4;
        if (this.roadDist(x, z) < 1.3 || this.isWater(x, z, 1.2) || out.some(o => Math.hypot(o.x - x, o.z - z) < 2.6 + (o.r > 1 ? 2 : 0)) || this.ents.some(e => e.late ? false : e.zone !== 'survey' ? Math.abs(e.x - x) < e.hx + gap - .6 && Math.abs(e.z - z) < e.hz + gap : Math.hypot(e.x - x, e.z - z) < 2.5)) continue;
        if (zone === 'masjid' && inRect(x, z, [-17, -20, 16, 4]) || zone === 'town' && inRect(x, z, [34, -19, 66, 11]) || zone === 'fields' && inRect(x, z, [-22, 36, 22, 62])) continue;
        out.push({ kind: 'dtree', x, z, s: .95 + rnd() * .45, solid: true, r: .35, pine: zone === 'pass' || zone === 'forest' && rnd() < .35 }); left--;
      }
    }
    const late = this.ents.filter(e => e.late); return out.filter(o => !Object.values(this.R.rooms).some(r => o.x > r.rect[0] - 1.6 && o.z > r.rect[1] - 1.6 && o.x < r.rect[2] + 1.6 && o.z < r.rect[3] + 3) && !late.some(e => Math.abs(e.x - o.x) < e.hx + 1.1 && Math.abs(e.z - o.z) < e.hz + 1.1));
  }
  /** What a walker cannot cross, for the state of the world now. `open` answers yes/no questions about that state. */
  rebuild(open) {
    const g = this.grid, R = this.R;
    if (!this.base) {
      const [x0, z0, x1, z1] = R.bounds; g.solid.fill(0);
      g.each(x0, z0, x1, z1, (c, x, z) => { if (x < -23.7 || x > 119.7 || z < -71.7 || z > 71.7 || this.isWater(x, z, .15)) g.solid[c] = 1; });
      for (const w of R.walls) { const t = w.kind === 'stone' || w.kind === 'town' || w.kind === 'trees' ? .6 : .3; g.fillRect(Math.min(w.a[0], w.b[0]) - t, Math.min(w.a[1], w.b[1]) - t, Math.max(w.a[0], w.b[0]) + t, Math.max(w.a[1], w.b[1]) + t); }
      for (const o of this.scatter) if (o.solid) g.fillCircle(o.x, o.z, o.r + .3);
      for (const e of this.ents) if (e.solid && !e.gate && !e.work && !e.room && !e.stage) g.fillRect(e.x - e.hx - .22, e.z - e.hz - .22, e.x + e.hx + .22, e.z + e.hz + .22);
      for (const o of this.scenery) if (o.solid) g.fillRect(o.at[0] - o.half[0] - .22, o.at[1] - o.half[1] - .22, o.at[0] + o.half[0] + .22, o.at[1] + o.half[1] + .22);
      for (const x of [-7.4, 7.4]) g.fillCircle(x, -17.6, 1.1);
      g.fillRect(-20.4 + .001, 49.7, -20.1, 60.4);
      this.base = g.solid.slice();
    }
    g.solid.set(this.base);
    for (const e of this.ents) {
      if (e.gate) { if (!open('gate', e.gate)) g.fillRect(...e.rect); }
      else if (e.work && e.solid && open('work', e)) g.fillRect(e.x - e.hx - .2, e.z - Math.max(e.hz, .3) - .1, e.x + e.hx + .2, e.z + Math.max(e.hz, .3) + .1);
      else if (e.stage && e.solid && open('stage', e.stage)) g.fillRect(e.x - e.hx - .1, e.z - e.hz - .1, e.x + e.hx + .1, e.z + e.hz + .1);
    }
    if (open('stage', 1)) for (const f of R.courtyard_fence) g.fillRect(f[0], f[1] - .3, f[2], f[3] + .3);
    for (const [id, r] of Object.entries(R.rooms)) {
      if (!open('exists', id)) continue; const [x0, z0, x1, z1] = r.rect, t = Math.max(r.wall, .3) + .2, shut = !open('room', id);
      if (shut) { g.fillRect(x0 - t, z0 - t, x1 + t, z1 + t); continue; }
      g.fillRect(x0 - t, z0 - t, x1 + t, z0 + .1); g.fillRect(x0 - t, z0 - t, x0 + .1, z1 + t);
      const q = r.w / 2;
      if (r.door === 's') { g.fillRect(x1 - .1, z0 - t, x1 + t, z1 + t); g.fillRect(x0 - t, z1 - .1, r.at - q, z1 + t); g.fillRect(r.at + q, z1 - .1, x1 + t, z1 + t); }
      else { g.fillRect(x0 - t, z1 - .1, x1 + t, z1 + t); g.fillRect(x1 - .1, z0 - t, x1 + t, r.at - q); g.fillRect(x1 - .1, r.at + q, x1 + t, z1 + t); }
    }
    for (const e of this.ents) if (e.solid && e.room?.startsWith('in_')) g.fillRect(e.x - e.hx - .08, e.z - e.hz - .08, e.x + e.hx + .08, e.z + e.hz + .08);
    for (const r of open('solids') || []) g.fillRect(...r);
  }
}
