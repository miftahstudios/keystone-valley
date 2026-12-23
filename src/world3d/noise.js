// Seeded randomness and noise. Everything the 3D world draws grows out of these, so it is the same every time.
export const rng = s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, step = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const hash = (x, z) => { let h = Math.imul(x, 374761393) + Math.imul(z, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/** Smooth noise, -1..1. */
export function noise(x, z) { const a = Math.floor(x), b = Math.floor(z), u = x - a, v = z - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return lerp(lerp(hash(a, b), hash(a + 1, b), s), lerp(hash(a, b + 1), hash(a + 1, b + 1), s), t) * 2 - 1; }
/** A square of layered noise that repeats without a seam, 0..1. */
export function field(n, per, oct, seed) {
  const out = new Float32Array(n * n), R = rng(seed); let amp = 1;
  for (let o = 0; o < oct && per < n; o++, per *= 2, amp *= .52) {
    const L = new Float32Array(per * per).map(R);
    for (let y = 0; y < n; y++) { const f = y / n * per, y0 = f | 0, y1 = (y0 + 1) % per, a = f - y0, t = a * a * (3 - 2 * a); for (let x = 0; x < n; x++) { const g = x / n * per, x0 = g | 0, x1 = (x0 + 1) % per, b = g - x0, s = b * b * (3 - 2 * b); out[y * n + x] += amp * lerp(lerp(L[y0 * per + x0], L[y0 * per + x1], s), lerp(L[y1 * per + x0], L[y1 * per + x1], s), t); } }
  }
  let lo = 1e9, hi = -1e9; for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; } for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo); return out;
}
/** Seamless cells (stones): how deep inside a cell each point is, and which cell. */
export function cells(n, gx, gy, seed, jit = .8) {
  const R = rng(seed), X = [], Z = [], I = []; for (let i = 0; i < gx * gy; i++) { X.push(.5 + (R() - .5) * jit); Z.push(.5 + (R() - .5) * jit); I.push(R()); }
  const edge = new Float32Array(n * n), id = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * gx, v = y / n * gy, cx = u | 0, cy = v | 0; let a = 9, b = 9, k = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = ((cy + j + gy) % gy) * gx + (cx + i + gx) % gx, dx = cx + i + X[q] - u, dy = cy + j + Z[q] - v, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; k = q; } else if (d < b) b = d; } edge[y * n + x] = b - a; id[y * n + x] = I[k]; }
  return { edge, id };
}
