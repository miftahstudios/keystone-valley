// How far apart two colours look, to usual eyes and to eyes with deuteranopia (Machado, Oliveira and Fernandes 2009, the whole deficiency). Used by tests/launch.test.mjs, and in a browser on the item pictures.
const M = [[.367322, .860646, -.227968], [.280085, .672501, .047413], [-.01182, .04294, .968881]], lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, clamp = v => Math.max(0, Math.min(1, v)), f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
export const rgb = c => typeof c === 'string' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255) : c;
const lab = L => { const [r, g, b] = L, x = f((.4124 * r + .3576 * g + .1805 * b) / .95047), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
export const usual = c => lab(rgb(c).map(lin)), deutan = c => { const l = rgb(c).map(lin); return lab(M.map(r => clamp(r[0] * l[0] + r[1] * l[1] + r[2] * l[2]))); };
export const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Two pictures of the same size as RGBA bytes: the mean distance over everywhere that either has something. */
export function apart(A, B, eyes) { let sum = 0, n = 0; for (let i = 0; i < A.length; i += 4) { const a = A[i + 3] / 255, b = B[i + 3] / 255; if (a < .3 && b < .3) continue; const on = (P, k) => [0, 1, 2].map(j => (P[i + j] / 255) * k + .09 * (1 - k)); sum += far(eyes(on(A, a)), eyes(on(B, b))); n++; } return n ? sum / n : 0; }
