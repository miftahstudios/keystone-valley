// The masjid, by stage of its restoration, and the rooms a player can walk into.
import { C, KZ, css, hex, lift, mix, mul, rng } from './pen.js'; import { rug, FURN, table } from './things.js';
const WALL = hex('#e6d3a8'), FLOOR = hex('#b98f5c'), TILE = hex('#4f8f8b');
const frieze = (p, x0, x1, z, h) => { const n = Math.round((x1 - x0) / .42), w = (x1 - x0) / n; p.poly([[x0, z, h], [x1, z, h], [x1, z, h + .34], [x0, z, h + .34]]).fill(TILE); for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * w; p.poly([[x - .13, z, h + .17], [x, z, h + .3], [x + .13, z, h + .17], [x, z, h + .04]]).fill(C.white); p.poly([[x - .1, z, h + .08], [x + .1, z, h + .08], [x + .1, z, h + .26], [x - .1, z, h + .26]]).line(C.white, .02, .8); } };
const minaret = (p, x, z, full, lead, scaffold) => {
  p.shadow(x, z, 1.3, 1.2, .22); p.box(x, z, 1.02, 1.02, 0, 2.2, WALL); const top = full ? 9.4 : 4.1; p.cyl(x, z, .82, 2.2, top, WALL, { r1: .7 }); for (let h = 3; h < top - .6; h += 1.7) p.arch(x, z + .74, h, .28, .7, hex('#4b4239'));
  if (!full) { p.poly([[x - .74, z, 4.1], [x - .5, z, 4.6], [x - .2, z, 4.2], [x + .15, z, 4.75], [x + .45, z, 4.25], [x + .72, z, 4.4], [x + .74, z, 4]]).fill(mul(WALL, .86)); for (const s of [-1.15, 1.15]) p.box(x + s, z + 1.1, .05, .05, 0, 3.4, C.wood); for (const h of [1.6, 3.2]) p.box(x, z + 1.15, 1.25, .05, h, h + .1, C.wood); p.at(x + 1.5, z + 1.2, q => { for (const [a, b, r] of [[0, 0, .3], [.45, .1, .22], [.15, .3, .2]]) q.blob(a, b, r * .7, r, WALL); }); return; }
  p.cyl(x, z, 1.05, 7, 7.25, C.white); p.cyl(x, z, 1, 7.25, 7.6, TILE, { top: lift(WALL, .2) }); p.cyl(x, z, .6, 7.3, 9.4, WALL); p.arch(x, z + .55, 7.6, .5, 1.2, hex('#4b4239')); p.dome(x, z, .72, 9.4, lead, { finial: 1, tall: 1.35, ribs: [-.4, .4] });
  if (scaffold) { for (let i = 0; i < 6; i++) p.box(x + 1.35 + i * .22, z + 1 - i * .02, .13, .3, 0, 1.7 - i * .28, C.pale, { edge: .4 }); p.box(x + 1.2, z + .9, .25, .4, 1.7, 1.8, C.pale); }
};
/** The whole outside: drawn round (0, -13). */
export function masjid(p, stage) {
  const lead = stage >= 3 ? C.lead : C.lead0, z0 = -3.5, z1 = 3.5; p.shade(-5.5, z0, 5.5, z1, 4.4, .22);
  minaret(p, -7.4, -4.6, true, lead); minaret(p, 7.4, -4.6, stage >= 4, lead, stage >= 4);
  const wall = stage >= 2 ? lift(WALL, .3) : WALL, H = 3.9; p.box(0, 0, 5.55, 3.8, 0, H, wall, { top: stage >= 2 ? C.white : hex('#a59272') });
  if (stage < 2) { const R = rng(3); for (let i = 0; i < 6; i++) p.poly([[-4.6 + i * 1.7, -2.6 + R() * 3, H], [-3.6 + i * 1.7, -2.8 + R() * 3, H], [-3.7 + i * 1.7, -1.6 + R() * 3, H], [-4.7 + i * 1.7, -1.5 + R() * 3, H]]).fill(i % 2 ? C.wood : hex('#d8cba8')).line(C.dark, .03, .6); }
  p.box(0, 3.72, 5.62, .12, H - .05, H + .3, lift(wall, .2)); for (let x = -5.3; x <= 5.4; x += .66) p.poly([[x - .2, 3.84, H + .3], [x, 3.84, H + .62], [x + .2, 3.84, H + .3]]).fill(lift(wall, .1)).line(mul(wall, .6), .02, .5);
  frieze(p, -5.5, 5.5, 3.82, 3.15);
  for (const x of [-4.3, -2.7, 2.7, 4.3]) { p.arch(x, 3.82, .7, 1, 2.1, mul(wall, .7)); p.arch(x, 3.83, .8, .78, 1.85, hex('#38535c')); const c = p.c; c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(p.X(x + i * .2), p.Y(3.84, .8)); c.lineTo(p.X(x + i * .2), p.Y(3.84, 2.2)); } for (const h of [1.2, 1.65, 2.1]) { c.moveTo(p.X(x - .38), p.Y(3.84, h)); c.lineTo(p.X(x + .38), p.Y(3.84, h)); } p.line(C.pale, .04); }
  p.box(0, 3.95, 1.55, .2, 0, 3.6, lift(wall, .25)); p.poly([[-1.35, 4.16, .1], [1.35, 4.16, .1], [1.35, 4.16, 3.4], [-1.35, 4.16, 3.4]]).line(TILE, .12); p.arch(0, 4.17, 0, 2.1, 3, TILE); p.arch(0, 4.18, 0, 1.75, 2.75, hex('#3a2c20')); p.arch(-.95, 4.19, 0, .5, 2.2, C.wood); p.arch(.95, 4.19, 0, .5, 2.2, C.wood);
  p.cyl(0, -.4, 2.75, H, H + .85, wall); frieze(p, -1.6, 1.6, 1.68, H + .3); p.dome(0, -.4, 2.6, H + .85, lead, { finial: 1 }); for (const x of [-4.1, 4.1]) { p.cyl(x, .6, 1.02, H, H + .3, wall); p.dome(x, .6, .98, H + .3, lead, { finial: 1, ribs: [-.4, .4] }); }
  if (stage < 3) { const c = p.c; for (const [x, h, a, b] of [[-1.1, H + 1.7, .5, .7], [.7, H + 2.2, .55, .45], [1.4, H + 1.2, .4, .5], [-4.3, H + .8, .25, .3], [4.3, H + .9, .2, .3]]) { c.beginPath(); c.ellipse(p.X(x), p.Y(0, h), a * p.S, b * p.S, .3, 0, 7); p.fill(hex('#c2b28c'), .85); } }
  else for (const x of [-.7]) p.path([[x - .8, 0, H + 2.2], [x - .3, 0, H + 3]]).line(C.white, .1, .5);
}
export function houseOut(p, col = [.88, .8, .66]) { p.shade(-2.9, -2.4, 2.9, 2.4, 2.6); p.box(0, 0, 2.9, 2.4, 0, 2.6, col, { top: mul(col, .85) }); p.box(0, 2.3, 2.95, .1, 2.55, 2.8, lift(col, .25)); for (const s of [-1, 1]) p.box(s * 2.88, 0, .08, 2.4, 2.55, 2.8, lift(col, .2), { edge: .25 }); p.arch(0, 2.42, 0, 1.2, 2, mul(col, .62)); p.arch(0, 2.43, 0, .96, 1.82, hex('#3f6a66')); for (const x of [-1.8, 1.8]) { p.arch(x, 2.42, .85, .8, 1.15, mul(col, .6)); p.arch(x, 2.43, .92, .62, 1, hex('#3c4a55')); } p.poly([[-.9, 2.4, 2.25], [.9, 2.4, 2.25], [1, 3, 1.95], [-1, 3, 1.95]]).fill(hex('#4d7a4a')); }
export function studyOut(p, stage) { const w = lift(WALL, stage >= 3 ? .25 : 0); p.shade(-2.3, -2, 2.3, 2, 3); p.box(0, 0, 2.25, 2, 0, 2.7, w); frieze(p, -2.2, 2.2, 2.02, 2.2); p.arch(0, 2.03, 0, 1.3, 2, mul(w, .65)); p.arch(0, 2.04, 0, 1.05, 1.8, C.dark); p.cyl(0, 0, 1.55, 2.7, 3, w); p.dome(0, 0, 1.45, 3, stage >= 3 ? C.lead : C.lead0, { finial: 1 }); }
export function washOut(p, hx, hz) { p.shade(-hx, -hz, hx, hz, 2.2); p.box(0, 0, hx + .15, hz + .15, 0, 2.2, lift(WALL, .3), { top: C.white }); frieze(p, -hx, hx, hz + .17, 1.75); p.arch(hx > 1.05 && 0, hz + .18, 0, .8, 1.55, hex('#3f6a66')); }

/** A room seen from above with its roof off: floor, back and side walls, a low front wall. Drawn round its centre. */
export function room(p, r, floor, wall, H, tile) {
  const hx = (r.rect[2] - r.rect[0]) / 2, hz = (r.rect[3] - r.rect[1]) / 2, t = Math.max(r.wall, .3); p.box(0, 0, hx + t, hz + t, -.02, 0, mul(wall, .6), { edge: 0 });
  p.poly([[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]]).fill(floor); const c = p.c; c.beginPath(); if (tile) { for (let x = -hx; x < hx; x += .5) { c.moveTo(p.X(x), p.Y(-hz)); c.lineTo(p.X(x), p.Y(hz)); } } for (let z = -hz + .5; z < hz; z += .5) { c.moveTo(p.X(-hx), p.Y(z)); c.lineTo(p.X(hx), p.Y(z)); } p.line(mul(floor, .78), .025, .6);
  p.box(0, -hz - t / 2, hx + t, t / 2, 0, H, wall); for (const s of [-1, 1]) { p.box(s * (hx + t / 2), 0, t / 2, hz, 0, .5, wall); }
  if (r.door === 'e') { const cz = (r.rect[1] + r.rect[3]) / 2, d = r.at - cz; p.poly([[hx, d - r.w / 2], [hx + t, d - r.w / 2], [hx + t, d + r.w / 2], [hx, d + r.w / 2]]).fill(mul(floor, .9)); }
  p.poly([[-hx, -hz], [hx, -hz], [hx, -hz + .5], [-hx, -hz + .5]]).fill([.1, .06, .08], .16);
}
export function front(p, r, wall) { // the low wall on the near side, drawn after what is inside
  const hx = (r.rect[2] - r.rect[0]) / 2, hz = (r.rect[3] - r.rect[1]) / 2, t = Math.max(r.wall, .3), cx = (r.rect[0] + r.rect[2]) / 2, h = .5; if (r.door !== 's') return p.box(0, hz + t / 2, hx + t, t / 2, 0, h, wall);
  const d = r.at - cx, q = r.w / 2, seg = (a, b) => p.box((a + b) / 2, hz + t / 2, (b - a) / 2, t / 2, 0, h, wall); seg(-hx - t, d - q); seg(d + q, hx + t);
}
/** What stands in the prayer hall, by upgrade; back is behind the people, over is above them. */
export function hall(p, g) {
  const s = u => g.shows(u), red = hex('#8c3b34'), green = hex('#3d6b58');
  for (const x of [-4.2, -2.1, 2.1, 4.2]) { p.arch(x, -3.48, .8, .8, 1.7, mul(WALL, .7)); p.arch(x, -3.47, .88, .6, 1.45, hex('#6f97a3')); }
  if (s('rugs')) for (const [x, z] of [[-2.6, 0], [0, .6], [2.6, 0]]) p.at(x, z, q => rug(q, .9, 1.3, [red, green, hex('#3f6d8c')][(x + 2.6) / 2.6 | 0], C.brass));
  if (s('carpet_rows')) { p.poly([[-5, -3.1], [5, -3.1], [5, 3.1], [-5, 3.1]]).fill(red).line(C.brass, .08); for (let z = -2.6; z < 3; z += .95) { p.poly([[-4.8, z], [4.8, z], [4.8, z + .1], [-4.8, z + .1]]).fill(C.brass); for (let x = -4.4; x < 4.6; x += .8) p.arch(x, z + .8, .02, .46, .5, mul(red, .8)); } }
  if (s('mihrab')) { p.arch(0, -3.46, 0, 2, 2.9, C.stone); p.arch(0, -3.45, 0, 1.62, 2.6, TILE); p.arch(0, -3.44, 0, 1.2, 2.2, hex('#d8c49a')); p.arch(0, -3.43, 0, .9, 1.8, hex('#b79f72')); } else if (g.s.stage) { p.arch(0, -3.45, 0, 1.4, 2.2, mul(WALL, .82)); }
  if (s('minbar')) p.at(2.1, -2.5, q => { q.shadow(0, 0, .6, .8); for (let i = 0; i < 4; i++) q.box(0, .75 - i * .36, .42, .18, 0, .32 + i * .3, C.wood); for (const x of [-.42, .42]) q.poly([[x, .95, .7], [x, -.5, 2], [x, -.5, 1.6], [x, .95, .3]]).fill(C.pale).line(C.dark, .02); for (const x of [-.38, .38]) q.box(x, -.55, .05, .05, 1.2, 2.7, C.wood); q.dome(0, -.55, .42, 2.7, C.wood, { ribs: [] }); });
  if (s('lanterns')) for (const x of [-4.95, -1.3, 1.3, 4.95]) { p.box(x, -3.4, .1, .06, 1.75, 1.85, C.stone); p.box(x, -3.35, .1, .08, 1.85, 2.2, hex('#ffdf98')); }
  if (s('shoe_racks')) for (const x of [-2.9, 2.9]) p.at(x, 3.05, q => { q.box(0, 0, .75, .18, 0, .5, C.wood, { planks: 3 }); for (let i = 0; i < 5; i++) q.box(-.55 + i * .28, .05, .08, .1, .5, .56, [C.dark, C.pale, hex('#6d3a2b')][i % 3], { edge: .3 }); });
}
export function hallOver(p, g) {
  if (g.shows('women_section')) { p.at(-3.05, 0, q => { for (let i = 0; i < 7; i++) { const z = -2.8 + i * .82; q.poly([[0, z, 0], [0, z + .78, 0], [0, z + .78, 1.7], [0, z, 1.7]]).line(C.wood, .07); q.poly([[0, z + .1, .1], [.03, z + .78, 1.6]]).line(C.pale, .04); q.path([[0, z + .78, .1], [0, z, 1.6]]).line(C.pale, .04); q.path([[0, z, .85], [0, z + .78, .85]]).line(C.pale, .04); } }); }
  if (g.shows('hanging_lamps')) for (const [x, z] of [[-2.2, -.8], [0, .9], [2.4, -.4]]) { p.rod([x, z, 4.4], [x, z, 2.9], C.brass, .025); p.blob(x, z, 2.7, .2, hex('#ffd77e')); p.box(x, z, .12, .05, 2.86, 2.95, C.brass); }
}
export function washIn(p, r) { const hz = (r.rect[3] - r.rect[1]) / 2; for (let i = 0; i < 4; i++) { const z = -hz + .9 + i * 1.25; p.box(-.88, z, .12, .12, 0, .9, TILE); p.rod([-.76, z, .8], [-.55, z, .72], C.brass, .05); p.cyl(-.25, z, .18, 0, .34, C.stone); } }
export function studyIn(p) { p.at(1.2, -1.55, q => FURN.wood_shelves(q, .75, .22)); rug(p, 1.1, .8, hex('#3f6d8c'), C.brass); }
export { WALL, FLOOR, TILE };
