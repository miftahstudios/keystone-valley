// Every surface texture, painted in code when the game opens. No image files, no outside art.
import * as T from '../../vendor/three/three.module.js'; import { field, cells, clamp, lerp, step, rng } from './noise.js';
const N = 512, wrap = i => i & (N - 1);
let F; const fields = () => F ||= { a: field(N, 4, 6, 1), b: field(N, 8, 6, 2), c: field(N, 32, 4, 3), d: field(N, 128, 2, 4), e: field(N, 3, 3, 5) };
/** Paint layers into a pair of texture arrays: colour (sRGB) + height, and normals made from the heights. */
function layers(list) {
  const C = new Uint8Array(N * N * 4 * list.length), M = new Uint8Array(N * N * 4 * list.length), px = [0, 0, 0, 0], H = new Float32Array(N * N);
  list.forEach(([bump, fn], L) => {
    const o = L * N * N * 4; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; fn(px, i, x, y); H[i] = px[3]; const q = o + i * 4; C[q] = clamp(px[0]) * 255; C[q + 1] = clamp(px[1]) * 255; C[q + 2] = clamp(px[2]) * 255; C[q + 3] = clamp(px[3]) * 255; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, dx = (H[y * N + wrap(x - 1)] - H[y * N + wrap(x + 1)]) * bump, dy = (H[wrap(y - 1) * N + x] - H[wrap(y + 1) * N + x]) * bump, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), q = o + i * 4; M[q] = (dx * l * .5 + .5) * 255; M[q + 1] = (dy * l * .5 + .5) * 255; M[q + 2] = clamp(H[i]) * 255; M[q + 3] = 255; }
  });
  return [C, M].map(d => { const t = new T.DataArrayTexture(d, N, N, list.length); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; });
}
const ramp = (p, a, b, t) => { p[0] = lerp(a[0], b[0], t); p[1] = lerp(a[1], b[1], t); p[2] = lerp(a[2], b[2], t); }, dim = (p, k) => { p[0] *= k; p[1] *= k; p[2] *= k; };
export const GROUND = { grass: 0, dirt: 1, paving: 2, sand: 3, rock: 4, field: 5, forest: 6, mud: 7 };
export function groundLayers() {
  const { a, b, c, d, e } = fields(), peb = cells(N, 40, 40, 11, .9), flag = cells(N, 7, 7, 12, .62), leaf = cells(N, 34, 34, 13, 1), R = rng(77), hue = Array.from({ length: 6 }, R);
  // thousands of short strokes: what makes turf read as turf
  const blade = new Float32Array(N * N); for (let k = 0; k < 15000; k++) { let x = R() * N, y = R() * N; const an = -1.57 + (R() - .5) * 1.7, l = 5 + R() * 12, v = .3 + R() * .7; for (let i = 0; i < l; i++) { const q = wrap(y | 0) * N + wrap(x | 0), h = v * (.35 + .65 * i / l); if (h > blade[q]) blade[q] = h; x += Math.cos(an); y += Math.sin(an); } }
  return layers([
    [5, (p, i) => { const g = blade[i], t = clamp(g * .75 + b[i] * .3); ramp(p, [.2, .27, .09], [.52, .6, .23], t); p[0] += (a[i] - .5) * .12; p[1] += (a[i] - .5) * .05; p[3] = .12 + g * .62 + b[i] * .2; }],
    [7, (p, i) => { const s = step(.06, .3, peb.edge[i]) * (peb.id[i] > .72 ? 1 : 0); ramp(p, [.42, .3, .19], [.66, .51, .34], b[i] * .6 + c[i] * .4); if (s > .3) ramp(p, [.5, .44, .36], [.74, .68, .58], peb.id[i] * 3.2 - 2.3); dim(p, .86 + d[i] * .22); p[3] = .25 + b[i] * .25 + s * .4 + c[i] * .1; }],
    [9, (p, i) => { const g = step(.03, .11, flag.edge[i]), k = flag.id[i]; ramp(p, [.55, .5, .43], [.79, .73, .62], k * .75 + b[i] * .25); p[0] += (k * 7 % 1 - .5) * .06; dim(p, .84 + c[i] * .24); if (g < 1) { const q = [p[0], p[1], p[2]]; ramp(p, [.3, .27, .18], q, g); } p[3] = g * (.62 + k * .16) + c[i] * .1 + .06; }],
    [5, (p, i, x, y) => { const w = Math.sin((y + a[i] * 90 + e[i] * 60) * Math.PI * 2 / 32) * .5 + .5; ramp(p, [.76, .62, .41], [.93, .81, .58], b[i] * .5 + w * .3 + d[i] * .2); p[3] = .3 + w * .22 + d[i] * .1 + b[i] * .15; }],
    [13, (p, i, x, y) => { const s = y / N * 6 + a[i] * 3.2 + e[i] * 1.6, f = s - Math.floor(s), k = hue[(Math.floor(s) + 66) % 6], r = 1 - Math.abs(b[i] * 2 - 1), crack = 1 - step(.0, .035, Math.abs(c[wrap(y >> 1) * N + x] * .35 + a[wrap(x + 200) + y * N] * .65 - .5)); ramp(p, [.46, .42, .37], [.7, .64, .55], k * .4 + b[i] * .5 + f * .15); dim(p, (.74 + step(0, .16, f) * .2 + c[i] * .12) * (1 - crack * .22)); p[3] = .15 + step(0, .14, f) * .3 + (1 - f) * .12 + r * .2 + c[i] * .14 - crack * .16; }],
    [5, (p, i) => { const g = blade[i]; ramp(p, [.42, .36, .16], [.76, .68, .34], g * .75 + b[i] * .3); p[1] += (a[i] - .5) * .1; p[3] = .15 + g * .55 + b[i] * .2; }],
    [7, (p, i) => { const k = leaf.id[i], g = step(.04, .16, leaf.edge[i]); ramp(p, [.2, .2, .09], [.36, .33, .15], b[i]); if (k > .45) { const q = k * 13 % 1; ramp(p, q < .5 ? [.4, .28, .12] : [.3, .33, .12], q < .5 ? [.58, .4, .17] : [.46, .46, .18], c[i]); dim(p, .7 + g * .35); } p[3] = .2 + (k > .45 ? g * .35 * k : 0) + b[i] * .3; }],
    [5, (p, i) => { ramp(p, [.3, .23, .15], [.5, .4, .27], b[i]); dim(p, .9 + d[i] * .15); p[3] = .15 + b[i] * .3; }],
  ]);
}
/** The surfaces things are built of. Pale, so that each object's own colour tints them. The number is repeats per metre. */
export const SURF = { plain: [0, .5, .8], plaster: [1, .33, .92], ashlar: [2, .42, .88], wood: [3, .55, .78], roof: [4, .5, .82], cloth: [5, 1.4, .95], bark: [6, .7, .95], rock: [7, .4, .9], zellige: [8, .9, .3], lead: [9, .5, .42], straw: [10, .9, .95], rubble: [11, .5, .92] };
export function surfaceLayers() {
  const { a, b, c, d, e } = fields(), rub = cells(N, 6, 8, 21, .7), chip = cells(N, 5, 5, 22, 1), R = rng(5), hue = Array.from({ length: 64 }, R), grey = (p, v) => { p[0] = p[1] = p[2] = v; };
  const bricks = (x, y, rows, cols, m) => { const v = y / N * rows, r = v | 0, u = (x / N * cols + (r % 2) * .5) % cols, q = u | 0, fu = u - q, fv = v - r, w = cols / rows; return [step(0, m, Math.min(fu / w, (1 - fu) / w, fv, 1 - fv)), hue[(r * 7 + q * 3) % 64], fu, fv]; };
  return layers([
    [2, (p, i) => { grey(p, .74 + b[i] * .1); p[3] = .5 + d[i] * .08; }],
    [5, (p, i) => { const crack = 1 - step(.0, .022, chip.edge[i] + (c[i] - .5) * .05), pit = step(.66, .8, c[i]); grey(p, .66 + a[i] * .16 + b[i] * .08 - crack * .16 - pit * .05); p[2] -= a[i] * .025; p[3] = .5 + b[i] * .24 + d[i] * .08 - crack * .3 - pit * .15; }],
    [9, (p, i, x, y) => { const [m, k] = bricks(x, y, 6, 4, .07); grey(p, lerp(.42, .62 + k * .2 + c[i] * .12, m)); p[2] -= k * .03; p[3] = m * (.6 + k * .1) + c[i] * .14 + b[i] * .1; }],
    [7, (p, i, x, y) => { const v = y / N * 6, r = v | 0, f = v - r, gap = step(0, .05, Math.min(f, 1 - f)), w = wrap((y * 5) + (r * 131)), grain = c[w * N + wrap((x >> 3) + r * 60)] * .6 + d[w * N + wrap((x >> 4) + r * 37)] * .4, knot = Math.sin((f * 14 + a[wrap(y + r * 90) * N + x] * 9)) * .5 + .5; const t = (.56 + hue[r] * .16 + grain * .16 + knot * .1) * (.45 + gap * .55); p[0] = t; p[1] = t * .97; p[2] = t * .93; p[3] = gap * .6 + grain * .22 + knot * .1; }],
    [11, (p, i, x, y) => { const v = y / N * 5, r = v | 0, f = v - r, u = x / N * 9 + (r % 2) * .5, q = (u | 0) % 9, g = u - (u | 0), arc = Math.sqrt(Math.max(0, 1 - Math.pow((g - .5) * 2, 2))), lip = step(0, .1, f); const t = (.5 + hue[(r * 11 + q * 5) % 64] * .28 + b[i] * .12) * (.42 + arc * .5) * (.62 + lip * .38); p[0] = t; p[1] = t * (.92 + hue[(q * 9 + r) % 64] * .1); p[2] = t * .9; p[3] = arc * .5 * lip + (1 - f) * .3; }],
    [4, (p, i, x, y) => { const s = 8, u = Math.sin(x / s * Math.PI * 2 * .5), v = Math.sin(y / s * Math.PI * 2 * .5), w = ((x / s | 0) + (y / s | 0)) & 1 ? Math.abs(u) : Math.abs(v); grey(p, .66 + w * .1 + b[i] * .1); p[3] = .3 + w * .3 + b[i] * .2; }],
    [10, (p, i, x, y) => { const g = Math.abs(Math.sin((x / N * 14 + a[i] * 2.4 + b[wrap(y >> 1) * N + x] * .9) * Math.PI)), k = Math.pow(g, .6); const t = .42 + k * .3 + c[i] * .14; p[0] = t; p[1] = t * .95; p[2] = t * .88; p[3] = k * .7 + c[i] * .25; }],
    [10, (p, i) => { grey(p, .56 + b[i] * .2 + c[i] * .1 + (a[i] - .5) * .1); p[1] -= .01; p[2] -= .03; p[3] = b[i] * .6 + c[i] * .3; }],
    [6, (p, i, x, y) => { // an eight-pointed star and cross, the oldest pattern there is for a tiled wall
      const s = N / 4, u = ((x % s) / s - .5) * 2, v = ((y % s) / s - .5) * 2, sq = Math.max(Math.abs(u), Math.abs(v)), di = (Math.abs(u) + Math.abs(v)) * .7071, star = Math.min(sq, di) / .62, r = Math.hypot(u, v); const k = hue[((x / s | 0) * 5 + (y / s | 0) * 11) % 64], line = Math.min(Math.abs(star - 1), Math.abs(Math.min(sq, di) / .36 - 1), Math.abs(r / .16 - 1)) < .07; if (star < 1) r < .16 ? ramp(p, [.86, .66, .25], [.9, .72, .3], k) : Math.min(sq, di) < .36 ? ramp(p, [.93, .9, .8], [.98, .95, .86], k) : ramp(p, [.06, .34, .4], [.1, .46, .5], k); else ramp(p, [.1, .2, .42], [.14, .28, .52], k); if (line) { p[0] = .92; p[1] = .88; p[2] = .76; } dim(p, .8 + c[i] * .12); p[3] = line ? .35 : .6 + k * .06; }],
    [6, (p, i, x, y) => { const f = y / N * 3 % 1, seam = step(0, .04, Math.min(f, 1 - f)); grey(p, (.62 + a[i] * .16 + b[i] * .08) * (.7 + seam * .3)); p[2] += .02; p[3] = .4 + seam * .3 + b[i] * .14; }],
    [8, (p, i, x, y) => { const w = c[wrap(y >> 3) * N + x] * .6 + d[wrap(y >> 4) * N + x] * .4; grey(p, .5 + w * .36); p[2] -= .06; p[3] = w; }],
    [11, (p, i) => { const g = step(.02, .16, rub.edge[i]); grey(p, lerp(.4, .56 + rub.id[i] * .22 + c[i] * .12, g)); p[2] -= rub.id[i] * .04; p[3] = g * (.55 + rub.id[i] * .15) + c[i] * .16; }],
  ]);
}
const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
/** Four pictures on one sheet: broad leaves, needles, a palm frond, small shrub leaves. */
export const foliage = () => canvas(1024, 1024, c => {
  const R = rng(9), leaf = (x, y, l, w, a, v) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .45, -w, l, 0); c.quadraticCurveTo(l * .45, w, 0, 0); c.fillStyle = `rgb(${v * 1.02 | 0},${v | 0},${v * .8 | 0})`; c.fill(); c.strokeStyle = `rgba(255,255,220,.22)`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(2, 0); c.lineTo(l * .9, 0); c.stroke(); c.restore(); };
  c.save(); for (let i = 0; i < 175; i++) { const t = i / 175, a = R() * 6.283, r = Math.sqrt(R()) * 176 * (1 - t * .28); leaf(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 42 + R() * 30, 12 + R() * 7, a + (R() - .5) * 1.9, 105 + t * 120 + R() * 28); } c.restore();
  for (let k = 0; k < 13; k++) { const y0 = 30 + k * 36; for (let i = 0; i < 54; i++) { const x = 530 + i * 8.6, w = (1 - i / 60) * 44 * Math.sin(Math.min(1, k / 3 + .4) * 1.57); c.strokeStyle = `rgb(${96 + R() * 80 | 0},${112 + R() * 84 | 0},${88 + R() * 60 | 0})`; c.lineWidth = 3.4; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x + 17, y0 + s * w * (.55 + R() * .5)); c.stroke(); } } c.strokeStyle = 'rgb(105,85,60)'; c.lineWidth = 4; c.beginPath(); c.moveTo(525, y0); c.lineTo(995, y0); c.stroke(); }
  for (let i = 0; i < 74; i++) { const x = 16 + i * 6.4, l = 112 * Math.sin(Math.PI * Math.min(1, .16 + i / 90)), v = 130 + R() * 70; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, 768); c.quadraticCurveTo(x + 26, 768 + s * l * .6, x + 48 + R() * 12, 768 + s * l); c.strokeStyle = `rgb(${v * .98 | 0},${v | 0},${v * .66 | 0})`; c.lineWidth = 5.4; c.stroke(); } } c.strokeStyle = 'rgb(190,170,105)'; c.lineWidth = 7; c.beginPath(); c.moveTo(4, 768); c.lineTo(490, 768); c.stroke();
  for (let i = 0; i < 260; i++) { const t = i / 260, a = R() * 6.283, r = Math.sqrt(R()) * 196 * (1 - t * .2); leaf(768 + Math.cos(a) * r, 768 + Math.sin(a) * r, 22 + R() * 14, 8 + R() * 4, R() * 6.28, 100 + t * 125 + R() * 30); }
});
/** Two noises for sky, water and wind, in one small picture. */
export const noiseTex = () => { const { a, b, c } = fields(), d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { const x = i % N, y = i / N | 0; d[i * 4] = a[i] * 255; d[i * 4 + 1] = b[i] * 255; d[i * 4 + 2] = clamp((b[y * N + wrap(x + 2)] - b[y * N + wrap(x - 2)]) * 5 + .5) * 255; d[i * 4 + 3] = clamp((b[wrap(y + 2) * N + x] - b[wrap(y - 2) * N + x]) * 5 + .5) * 255; } const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
export const glowTex = () => canvas(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
