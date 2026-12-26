// The same shapes for less work. Corners that are alike in every way are kept once, and a second, shorter index is made for the
// shadow pass, which only cares where a corner stands. Nothing about the picture changes: the triangles are the same ones.
import * as T from '../../vendor/three/three.module.js';
/** For each corner, the number of the first one whose first `w` values are the same. All of a corner's values lie side by side in M, `row` to a corner, which is several times quicker to read than one list for each kind. */
function first(M, row, w, n, from) {
  let size = 1; while (size < n * 2) size <<= 1; const table = new Int32Array(size).fill(-1), out = new Uint32Array(n), mask = size - 1;
  for (let i = 0; i < n; i++) {
    if (from && from[i] !== i) { out[i] = out[from[i]]; continue; }
    const at = i * row; let h = -2128831035; for (let k = at, e = at + w; k < e; k++) { h = Math.imul(h ^ M[k], 16777619); h ^= h >>> 15; } h = (h ^ h >>> 13) & mask;
    for (; ; h = h + 1 & mask) { const j = table[h]; if (j < 0) { table[h] = i; out[i] = i; break; } const to = j * row; let k = 0; while (k < w && M[at + k] === M[to + k]) k++; if (k === w) { out[i] = j; break; } }
  } return out;
}
const bits = a => a.BYTES_PER_ELEMENT === 4 ? new Int32Array(a.buffer, a.byteOffset, a.length) : a;
function rows(L, n) { const row = L.reduce((q, a) => q + a.itemSize, 0), M = new Int32Array(n * row); let o = 0; for (const a of L) { const b = bits(a.array), s = a.itemSize; for (let i = 0; i < n; i++) for (let c = 0; c < s; c++) M[i * row + o + c] = b[i * s + c]; o += s; } return [M, row]; }
/** `cast` names what the shadow pass has to tell apart. */
export function weld(g, cast = ['position', 'skinIndex', 'skinWeight']) {
  const A = Object.entries(g.attributes), n = g.attributes.position.count; if (g.index || !n) return g; const near = A.filter(([k]) => cast.includes(k)).map(a => a[1]), [M, row] = rows([...near, ...A.filter(([k]) => !cast.includes(k)).map(a => a[1])], n), all = first(M, row, row, n), lite = first(M, row, near.reduce((q, a) => q + a.itemSize, 0), n, all), to = new Uint32Array(n); let m = 0; for (let i = 0; i < n; i++) if (all[i] === i) to[i] = m++;
  for (const [k, a] of A) { const s = a.itemSize, q = new a.array.constructor(m * s); for (let i = 0; i < n; i++) if (all[i] === i) for (let c = 0; c < s; c++) q[to[i] * s + c] = a.array[i * s + c]; g.setAttribute(k, new T.BufferAttribute(q, s, a.normalized)); }
  const I = new (m > 65535 ? Uint32Array : Uint16Array)(n * 2); for (let i = 0; i < n; i++) { I[i] = to[all[i]]; I[n + i] = to[lite[i]]; } g.setIndex(new T.BufferAttribute(I, 1)); g.setDrawRange(0, n); g.userData.lite = n; return g;
}
function before(r, o, c, s, g) { g.setDrawRange(g.userData.lite, g.userData.lite); } function after(r, o, c, s, g) { g.setDrawRange(0, g.userData.lite); }
/** Lets a mesh throw its shadow from the shorter index. */
export function thrifty(mesh) { if (mesh.geometry.userData.lite) { mesh.onBeforeShadow = before; mesh.onAfterShadow = after; } return mesh; }
/** One welded shape as several, by where its triangles lie, so that what is out of view can be passed over. The corners are shared. */
export function parts(g, size) {
  const n = g.userData.lite, I = g.index.array, P = g.attributes.position.array, cell = {}; for (let i = 0; i < n; i += 3) { const x = P[I[i] * 3], z = P[I[i] * 3 + 2]; (cell[`${Math.floor(x / size)},${Math.floor(z / size)}`] ||= []).push(i); }
  return Object.values(cell).map(L => { const q = new T.BufferGeometry(), J = new I.constructor(L.length * 6), m = L.length * 3, box = new T.Box3(), v = new T.Vector3(); L.forEach((t, k) => { for (let c = 0; c < 3; c++) { J[k * 3 + c] = I[t + c]; J[m + k * 3 + c] = I[n + t + c]; box.expandByPoint(v.fromArray(P, I[t + c] * 3)); } }); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new T.BufferAttribute(J, 1)); q.setDrawRange(0, m); q.userData.lite = m; q.userData.still = 1; q.boundingBox = box; q.boundingSphere = box.getBoundingSphere(new T.Sphere()); return q; });
}
