// The falcon and the forest bird, drawn in code: a body, a head that turns, two wings that fold, and where the player's own bird is
// from one moment to the next. The rules decide everything that matters; what is here only shows it.
import * as T from '../../vendor/three/three.module.js'; import { Kit, HUE, hex, tone } from './kit.js'; import { clamp, lerp, step, noise } from './noise.js';
/** The height of the bar of a perch, and the size the birds are drawn at: a little larger than life, to be seen from the camera. */
export const BAR = 1.03; const SIZE = 1.3, FACE = dir => Math.PI / 2 - dir, WAITS = /^(study|wudu)/;
const LOOK = [{ back: hex('#5f6e7e'), bar: hex('#3d4854'), breast: hex('#f1e6cf'), hood: hex('#333c47') }, { back: hex('#8f6b45'), bar: hex('#5d4329'), breast: hex('#f2e2c2'), hood: hex('#74532f') }], YELLOW = hex('#e2b03a'), HORN = hex('#2b2e33'), LEATHER = hex('#6f4426');
const turned = (d, by) => Math.atan2(Math.sin(d), Math.cos(d)) * by, part = (seed, fn, mat) => { const k = new Kit(seed); k.foot = null; k.jit = .02; fn(k); return k.mesh(mat); }, flat = (k, pts, y, t) => k.at(0, y, 0, 0, () => k.slab(pts, -t / 2, t), Math.PI / 2);
/** Where the player's own falcon is, or the one in a lesson: on the glove, on the perch at home, in the air or set down in a hunt, high up while the hands are busy, or nowhere to be seen. It waits outside the masjid. */
export function where(g) {
  const h = g.hunt?.bird ? g.hunt : null; if (g.cave || !h && !g.falconOwned()) return null;
  if (h) { const b = h.bird; return { on: b.on, x: b.x, z: b.z, y: b.y, dir: b.dir, look: h.phase === 'sit' && g.falconCue().now }; }
  if (g.s.falcon.perch) { const e = g.world.byId.home_perch; return { on: 'perch', x: e.x, z: e.z, y: BAR, dir: Math.PI / 2 }; }
  if (WAITS.test(g.room() || '')) return null; return { on: g.act || g.fight || g.hunt ? 'high' : 'glove' };
}
export class Falcon {
  constructor(mat, look = 0) {
    const C = LOOK[look], root = this.root = new T.Group(), tilt = this.tilt = new T.Group(), head = this.head = new T.Group(); root.scale.setScalar(SIZE); root.add(tilt); this.t = look * 9.1; this.ph = 0; this.f = 0; this.lk = 0; this.hy = 0; this.ry = 0;
    tilt.add(part(3, k => {
      k.use('plaster', C.back, { bump: .4 }).at(0, 0, 0, 0, () => k.lathe(0, 0, 0, [[0, -.15], [.026, -.13], [.05, -.06], [.06, .02], [.052, .08], [.036, .125], [0, .14]], { seg: 12 }), Math.PI / 2); k.use('plaster', C.breast, { bump: .3 }).at(0, -.02, .028, 0, () => k.ball(0, 0, 0, 1, { seg: 12, rings: 7 }), 0, 0, [.05, .048, .098]);
      k.use('plain', C.bar); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.ball(s * (.012 + (i % 3) * .013), -.064 + (i % 3) * .006, -.03 + i * .013, .0045, { seg: 5, rings: 3 }); k.use('plaster', C.back); flat(k, [[-.024, -.1], [.024, -.1], [.036, -.3], [0, -.31], [-.036, -.3]], .004, .008); k.use('plaster', C.bar); for (const z of [-.17, -.215, -.26]) k.box(0, .009, z, .06, .004, .014);
    }, mat));
    head.position.set(0, .02, .135); head.add(part(5, k => { k.use('plaster', C.breast, { bump: .2 }).ball(0, 0, 0, .037, { seg: 12 }); k.use('plaster', C.hood, { bump: .2 }).at(0, .008, -.004, 0, () => k.ball(0, 0, 0, 1, { seg: 12, rings: 7 }), 0, 0, [.0385, .034, .039]); for (const s of [-1, 1]) { k.use('plaster', C.hood).ball(s * .026, -.014, .016, .011, { seg: 7, rings: 5, sy: 1.6 }); k.use('plain', YELLOW, { r: .3 }).ball(s * .0275, .006, .021, .0092, { seg: 8, rings: 5 }); k.use('plain', hex('#120d0a'), { r: .1 }).ball(s * .0295, .006, .023, .0076, { seg: 8, rings: 5 }); } k.use('plain', YELLOW).ball(0, .001, .034, .0115, { seg: 8, rings: 5 }); k.use('plain', HORN, { r: .3 }).tube([[0, .002, .036], [0, -.001, .05], [0, -.012, .056], [0, -.02, .053]], [.0105, .0085, .0045, .001], { seg: 7 }); }, mat)); tilt.add(head);
    this.wings = [1, -1].map(s => { const g = new T.Group(), M = pts => pts.map(([x, z]) => [x * s, z]); g.rotation.order = 'YXZ'; g.position.set(s * .04, .028, .062); g.add(part(7, k => { k.use('plaster', C.back, { bump: .4 }); flat(k, M([[0, .03], [.15, .05], [.21, .032], [.27, -.075], [.14, -.105], [0, -.115]]), 0, .012); for (let i = 0; i < 6; i++) { const a = i / 5; k.use('plaster', i % 2 ? C.bar : tone(C.back, .84)); flat(k, M([[.17 + a * .02, .034 - i * .012], [.24, .022 - i * .016], [.47 - a * .16, -.105 - a * .012], [.445 - a * .16, -.115 - a * .008], [.18, -.05 - i * .008]]), -.004 - i * .0012, .005); } k.use('plaster', C.breast); flat(k, M([[.01, .02], [.14, .034], [.2, -.06], [.12, -.085], [.01, -.095]]), -.009, .004); }, mat)); tilt.add(g); return g; });
    this.legs = part(9, k => { for (const s of [-1, 1]) { k.use('plaster', C.breast).rod([s * .024, .115, .008], [s * .021, .058, .004], .022, .012, { seg: 8 }); k.use('plain', YELLOW, { r: .5 }).rod([s * .021, .06, .004], [s * .021, .012, .004], .0075, .007, { seg: 6 }); for (const [x, z] of [[-.014, .03], [0, .036], [.014, .03], [0, -.022]]) { k.use('plain', YELLOW, { r: .5 }).rod([s * .021, .012, .004], [s * .021 + x, .004, z], .0062, .005, { seg: 5 }); k.use('plain', HORN).ball(s * .021 + x, .001, z, .0048, { seg: 5, rings: 3 }); } k.use('cloth', LEATHER).tube([[s * .021, .03, -.002], [s * .034, -.03, -.022], [s * .03, -.1, -.026]], [.004, .0035, .003], { seg: 4 }); } }, mat); root.add(this.legs);
  }
  /** o: { x, y, z, dir, fly 0 to 1, glide, look: the way of the player as an angle, climb } */
  pose(dt, o) {
    this.t += dt; this.f += ((o.fly || 0) - this.f) * Math.min(1, dt * 8); const f = this.f, t = this.t, R = this.root; this.ry += turned(FACE(o.dir) - this.ry, Math.min(1, dt * 9)); R.position.set(o.x, o.y, o.z); R.rotation.y = this.ry; this.ph += dt * (o.glide ? 0 : 19) * (f > .05); const on = typeof o.look === 'number'; this.lk += ((on ? 1 : 0) - this.lk) * Math.min(1, dt * 10);
    const beat = o.glide ? .16 + Math.sin(t * 1.3) * .03 : Math.sin(this.ph) * .62 + .08, br = Math.sin(t * 2.1) * .012, pitch = lerp(-1.02 + br, -.06 - clamp(o.climb || 0, -.7, .7), f); this.tilt.rotation.x = pitch; this.tilt.rotation.z = (o.bank || 0) * f; this.tilt.position.y = lerp(.135, .05, f); this.legs.visible = f < .55;
    const want = on ? clamp(turned(FACE(o.look) - this.ry, 1), -2.5, 2.5) : clamp(noise(t * .35, 3 + this.ry) * 2.2, -1.2, 1.2) * (1 - f); this.hy += (want - this.hy) * Math.min(1, dt * (on ? 12 : 5)); this.head.rotation.order = 'YXZ'; this.head.rotation.set(-pitch * (1 - f * .4), 0, 0); this.head.rotation.y = 0; this.head.quaternion.premultiply(Q.setFromAxisAngle(UP.set(0, Math.cos(pitch), -Math.sin(pitch)), this.hy));
    const open = Math.max(f, this.lk * .3); this.wings.forEach((w, i) => { const s = i ? -1 : 1; w.rotation.set(lerp(1.3, 0, open), s * lerp(1.42, 0, open), s * beat * f); w.scale.x = lerp(.66, 1, open); });
  }
}
const Q = new T.Quaternion(), UP = new T.Vector3();
/** A bird of the forest floor: round, long in the tail and quick on its feet. */
export class Fowl {
  constructor(mat) {
    const root = this.root = new T.Group(); this.ph = 0; this.ry = 0; this.mv = 0; this.t = 3; const body = this.body = part(11, k => {
      k.use('plaster', hex('#a8683a'), { bump: .5 }).at(0, .2, 0, 0, () => k.lathe(0, 0, 0, [[0, -.16], [.05, -.13], [.09, -.04], [.092, .04], [.06, .12], [0, .15]], { seg: 12 }), Math.PI / 2 - .12); k.use('plaster', hex('#7a4526')).at(0, .215, -.02, 0, () => k.ball(0, 0, 0, 1, { seg: 12, rings: 6 }), 0, 0, [.095, .075, .12]); k.use('plain', hex('#f0dcae')); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, a = (i >> 1) / 7; k.ball(s * (.088 - Math.abs(a - .5) * .03), .19 + (i % 3) * .022, -.09 + a * .16, .007, { seg: 5, rings: 3 }); }
      k.use('plaster', hex('#8a5a34')); flat(k, [[-.03, -.12], [.03, -.12], [.016, -.46], [0, -.48], [-.016, -.46]], .225, .012); k.use('plaster', hex('#4c3320')); for (let i = 0; i < 6; i++) k.box(0, .233, -.18 - i * .045, .046 - i * .004, .004, .012);
      k.use('plaster', hex('#2f6a55')).rod([0, .25, .1], [0, .335, .145], .036, .024, { seg: 10 }); k.use('plain', HUE.white).rod([0, .262, .107], [0, .274, .113], .0365, .0345, { seg: 10 }); k.use('plaster', hex('#2f6a55')).ball(0, .35, .152, .029, { seg: 10 }); for (const s of [-1, 1]) { k.use('plain', hex('#c23a2a')).ball(s * .02, .352, .164, .012, { seg: 8, rings: 5 }); k.use('plain', hex('#140e0a'), { r: .1 }).ball(s * .029, .356, .168, .005, { seg: 6, rings: 4 }); } k.use('straw', hex('#d8c48c')).rod([0, .348, .176], [0, .338, .205], .009, .002, { seg: 6 });
    }, mat); root.add(body); this.legs = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .034, .15, 0); g.add(part(13, k => { k.use('plain', hex('#a9967a')).rod([0, 0, 0], [0, -.145, .006], .009, .007, { seg: 6 }); for (const x of [-.018, 0, .018]) k.rod([0, -.142, .004], [x, -.147, .045], .006, .004, { seg: 5 }); }, mat)); root.add(g); return g; });
  }
  pose(dt, o) { this.t += dt; this.ry += turned(FACE(o.dir) - this.ry, Math.min(1, dt * 9)); this.root.position.set(o.x, o.y, o.z); this.root.rotation.y = this.ry; const v = o.speed || 0; this.mv += (Math.min(1, v / .5) - this.mv) * Math.min(1, dt * 8); this.ph += dt * (6 + v * 5) * (v > .02); const m = this.mv, s = Math.sin(this.ph); this.legs[0].rotation.x = s * .75 * m; this.legs[1].rotation.x = -s * .75 * m; this.body.position.y = Math.abs(Math.cos(this.ph)) * .014 * m; this.body.rotation.x = -.05 * m + Math.sin(this.t * 1.7) * .02; }
}
/** The glove of the hand that carries it: a leather cuff over the sleeve. */
const cuff = mat => part(15, k => { k.use('cloth', hex('#7a4a28'), { r: .7 }).lathe(0, -.1, 0, [[.012, 0], [.04, .012], [.047, .05], [.045, .1], [.058, .2], [.064, .215], [.06, .22]], { seg: 12 }); k.use('cloth', hex('#a87440')).lathe(0, .09, 0, [[.06, 0], [.066, .01], [.066, .02], [.06, .03]], { seg: 12 }); }, mat);
/** The falconer's birds on their perch, and the player's own wherever it is. */
export class Birds {
  constructor(scene) { this.s = scene; this.all = {}; this.at = new T.Vector3(); this.a = 0; }
  bird(id, look) { if (!this.all[id]) { this.all[id] = new Falcon(this.s.solid, look); this.s.scene.add(this.all[id].root); } const b = this.all[id]; b.root.visible = true; return b; }
  /** What has to be seen in a lesson or a hunt with it, however thick the leaves are: the mark, the open ground, the game or the bird. */
  spot(dt) {
    const g = this.s.g, h = g.hunt; if (!h?.bird) { this.seen = null; return null; } const F = g.D.falcon, b = h.bird, q = h.phase === 'wait' ? F.marks[h.run[h.i] === 'near' ? 'near' : 'far'] : h.phase !== 'cover' ? [b.x, b.z, b.y] : h.beast.on ? [h.beast.x, h.beast.z, .3] : h.how === 'train' ? [...F.yard.route[F.yard.open], .3] : [h.e.x, h.e.z, .3];
    V.set(q[0], this.s.land.y(q[0], q[1]) + q[2], q[1]); return this.seen ? this.seen.lerp(V, 1 - Math.exp(-dt * 9)) : this.seen = V.clone();
  }
  /** Whether the player's left arm carries it now, for the way the figure stands. */
  carried() { return !this.s.titled && !this.s.g.eve && where(this.s.g)?.on === 'glove'; }
  draw(dt, sh, me, away, F, R) {
    const { g, land: L } = this.s; for (const b of Object.values(this.all)) b.root.visible = false; const e = g.world.byId.camp_perch, q = this.s.titled || away || g.eve ? null : where(g), lesson = !!g.hunt?.bird && !g.falconOwned();
    if (!g.cave && Math.hypot(e.x - F.x, e.z - F.z) < R) { const y = L.flat(e.x, e.z) + BAR; this.bird('camp', 1).pose(dt, { x: e.x + .24, y, z: e.z, dir: Math.PI / 2 }); if (!g.falconOwned() && !lesson) this.bird('taught', 0).pose(dt, { x: e.x - .24, y, z: e.z, dir: Math.PI / 2 }); }
    const hand = me.B[7], glove = !!q && q.on !== 'perch'; if (glove && this.cuff?.parent !== hand) { this.cuff ||= cuff(this.s.solid); hand.add(this.cuff); } if (this.cuff) this.cuff.visible = glove; if (!q) { this.on = ''; return; }
    const b = this.bird('own', 0), P = g.p, to = V; let dir = q.dir ?? P.dir, fly = 0, glide = false, bank = 0;
    if (q.on === 'glove') { hand.updateWorldMatrix(true, false); to.set(0, -.045, .045).applyMatrix4(hand.matrixWorld); to.y += .035; } else if (q.on === 'high') { this.a += dt * (this.s.reduced ? .3 : .85); const h = L.y(P.x, P.z); to.set(P.x + Math.cos(this.a) * 3.4, h + 5.4, P.z + Math.sin(this.a) * 3.4); } else to.set(q.x, L.y(q.x, q.z) + q.y, q.z);
    const d = to.distanceTo(this.at), told = q.on === 'air' || q.on === 'still' || g.hunt?.bird && q.on === 'glove'; if (this.on !== q.on) { this.landed = !this.on; this.on = q.on; } if (told || this.landed && q.on !== 'high' || d > 22 || !dt) { this.at.copy(to); this.landed = true; fly = q.on === 'air' || q.on === 'high' ? 1 : 0; }
    else { const v = Math.min(d, dt * 7.5); if (d > .02) { dir = Math.atan2(to.z - this.at.z, to.x - this.at.x); this.at.addScaledVector(V2.subVectors(to, this.at), v / Math.max(d, 1e-6)); } fly = 1; if (q.on !== 'high' && d < .12) this.landed = true; } if (q.on === 'high' && d < 1.5) { glide = true; bank = -.32; dir = this.a + Math.PI / 2; }
    b.pose(dt, { x: this.at.x, y: this.at.y, z: this.at.z, dir, fly, glide, bank, look: q.look ? Math.atan2(P.z - this.at.z, P.x - this.at.x) : undefined }); if (q.on !== 'glove') sh.push([this.at.x, L.y(this.at.x, this.at.z), this.at.z, q.on === 'high' ? .16 : .24]);
  }
}
const V = new T.Vector3(), V2 = new T.Vector3();
/** On a small screen the falcon's work is watched from between the player and the place it flies to, so that both are in the picture. How far the view stands from the player: half the way, and never more than three metres. */
export function leaning(g, narrow) {
  const h = g.hunt; if (!narrow || !h?.bird || !h.run && !h.beast.on) return [0, 0]; const k = h.run?.[h.i], q = k && k !== 'catch' ? g.D.falcon.marks[k === 'near' ? 'near' : 'far'] : h.beast.on ? [h.beast.x, h.beast.z] : null; if (!q) return [0, 0];
  const x = (q[0] - g.p.x) / 2, z = (q[1] - g.p.z) / 2, d = Math.hypot(x, z); return d > 3 ? [x * 3 / d, z * 3 / d] : [x, z];
}
