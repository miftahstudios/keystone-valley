// The gold mark at the place a click or a tap sent the player to: a ring on the ground, a pin that stands in it, and a soft light above. When it stands and where is ../ui/goal.js.
import * as T from '../../vendor/three/three.module.js'; import { breath } from '../ui/goal.js';
export const RING = .62, PIN = 1.7, LIGHT = 6.5, HALF = .6; // metres: the ring's half width, the pin's height, the light's height and half its width
const lit = h => new T.Color(h).toArray(), GOLD = lit('#f7b928'), PALE = lit('#ffd65c'), DARK = lit('#2a1a06'), UNDER = .5; // how much of the pin and the ring shows through what stands before them
const paint = (o = {}) => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, fog: false, forceSinglePass: true, ...o });
const shape = (at, col, idx) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); g.setIndex(idx); return g; };
/** Bands from the middle out: gold between two thin dark edges, so that it reads on sand as well as on grass. */
function ring() { const N = 56, B = [[.36, DARK, 0], [.41, DARK, .7], [.42, GOLD, 1], [.57, GOLD, 1], [.58, DARK, .7], [RING, DARK, 0]], at = [], col = [], idx = []; for (const [r, c, a] of B) for (let i = 0; i <= N; i++) { const q = i / N * Math.PI * 2; at.push(Math.cos(q) * r, 0, Math.sin(q) * r); col.push(...c, a); } for (let b = 0; b < B.length - 1; b++) for (let i = 0; i < N; i++) { const p = b * (N + 1) + i, q = p + N + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); } return shape(at, col, idx); }
/** A map pin, point down, lit from one side, inside a thin dark shell that is its outline. */
function pin() {
  const N = 18, P = [[0, .02], [.035, .3], [.09, .85], [.19, 1.2], [.245, 1.4], [.215, 1.56], [.12, 1.67], [0, PIN]], at = [], col = [], idx = []; for (const shell of [1, 0]) { const k0 = at.length / 3; for (let j = 0; j < P.length; j++) for (let i = 0; i <= N; i++) { const q = i / N * Math.PI * 2, r = P[j][0] + shell * .035, x = Math.cos(q), z = Math.sin(q), a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)], up = (a[0] - b[0]) / (Math.hypot(b[1] - a[1], b[0] - a[0]) || 1), l = Math.max(.42, Math.min(1.1, .74 + .3 * (z * .8 + x * .3) + .34 * up)); at.push(x * r, P[j][1] + shell * (j === P.length - 1 ? .035 : 0), z * r); col.push(...(shell ? DARK : GOLD.map(v => Math.min(1, v * l))), 1); }
    for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < N; i++) { const p = k0 + j * (N + 1) + i, q = p + N + 1; idx.push(...(shell ? [p, p + 1, q, q, p + 1, q + 1] : [p, q, p + 1, q, q + 1, p + 1])); } } return shape(at, col, idx);
}
/** One upright sheet, strongest in its middle and at its foot and nothing at its edges, turned to the eye. */
function light() { const M = 8, H = 10, at = [], col = [], idx = []; for (let j = 0; j <= H; j++) for (let i = 0; i <= M; i++) { const u = i / M * 2 - 1, v = j / H; at.push(u * HALF, v * LIGHT, 0); col.push(...PALE, Math.cos(u * Math.PI / 2) ** 1.6 * (1 - v) ** .8); } for (let j = 0; j < H; j++) for (let i = 0; i < M; i++) { const p = j * (M + 1) + i, q = p + M + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); } return shape(at, col, idx); }
export class GoalMark {
  constructor() {
    this.group = new T.Group(); this.group.visible = false; this.wide = RING * 2; this.pin = PIN; this.tall = LIGHT; this.key = '';
    this.ring = new T.Mesh(ring(), paint({ side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); this.pinM = new T.Mesh(pin(), paint({ depthWrite: true })); this.light = new T.Mesh(light(), paint({ side: T.DoubleSide })); this.under = [this.ring, this.pinM].map(m => new T.Mesh(m.geometry, paint({ side: m.material.side, depthFunc: T.GreaterDepth }))); // a tree or a roof before it dims the mark, and never hides it
    [...this.under, this.ring, this.light, this.pinM].forEach((m, i) => { m.renderOrder = 4 + i; m.frustumCulled = false; this.group.add(m); });
  }
  /** Once for each new place: the ring is laid along the ground there. */
  lay(x, z, y) { const a = this.ring.geometry.attributes.position, y0 = y(x, z); this.group.position.set(x, y0, z); for (let i = 0; i < a.count; i++) a.setY(i, Math.max(-.5, Math.min(.5, y(x + a.getX(i), z + a.getZ(i)) - y0)) + .11); a.needsUpdate = true; }
  draw(goal, y, yaw, still, p) {
    const at = goal.at; this.group.visible = !!at; if (!at) { this.key = ''; return; } const key = at.join(); if (key !== this.key) { this.key = key; this.lay(...at, y); } const b = still ? 1 : breath(goal.t), k = goal.show;
    this.ring.scale.set(1 + b * .12, 1, 1 + b * .12); this.ring.material.opacity = k * (.75 + .25 * b); this.pinM.material.opacity = k; this.light.rotation.y = yaw; this.light.scale.x = .85 + .15 * b; this.light.material.opacity = k * (.5 + .25 * b);
    const f = Math.max(0, Math.min(1, (Math.hypot(at[0] - p.x, at[1] - p.z) - 1.6) / 1.5)); this.under[0].scale.copy(this.ring.scale); for (const m of this.under) { m.visible = f > 0; m.material.opacity = k * UNDER * f; } // close by, it would show through the traveller
  }
}
