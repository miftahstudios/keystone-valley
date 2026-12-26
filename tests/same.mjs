// Does the picture still look the same? Run keep() on the build to compare with, change the code, reload, then diff().
//   const S = await import('/tests/same.mjs'); await S.keep();   ... reload ...   await S.diff()
// Every view is drawn from the same moment, so two runs of one build differ by nothing. The pictures stay in this browser's own cache.
import * as V from './views.mjs'; import { U } from '../src/world3d/material.js';
const { g, scene } = window.kv, VIEWS = ['square', 'behind', 'high', 'masjid', 'court', 'character', 'folk', 'pond', 'evening', 'night'], BOX = 'kv-same';
async function* pictures(q) {
  V.start({ gender: 'girl', stage: 3 }); scene.setQuality(q); g.tick = () => {}; const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
  for (const v of VIEWS) { V.view(v, { stage: 3 }); for (const b of [scene.hero, ...scene.folk.values()]) { b.t = b.seed || 1; b.ph = 1; b.mv = 0; b.actT = 0; if (b.run) b.run = 0; } U.time.value = 100; g.p.dir = 1; for (const b of [scene.hero, ...scene.folk.values()]) b.ry = 0; scene.gl.shadowMap.needsUpdate = true; scene.draw(1e-9); c.width = scene.cv.width; c.height = scene.cv.height; x.drawImage(scene.cv, 0, 0); yield [v, x.getImageData(0, 0, c.width, c.height), c]; }
}
export async function keep(q = 2, tag = 'before') { const C = await caches.open(BOX), out = []; for await (const [v, , c] of pictures(q)) { await C.put(`/same/${tag}/${q}/${v}`, new Response(await new Promise(r => c.toBlob(r, 'image/png')))); out.push(v); } return out; }
export async function diff(q = 2, tag = 'before') {
  const C = await caches.open(BOX), out = {}; for await (const [v, now] of pictures(q)) {
    const r = await C.match(`/same/${tag}/${q}/${v}`); if (!r) { out[v] = 'nothing kept'; continue; } const b = await createImageBitmap(await r.blob()), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); const was = x.getImageData(0, 0, b.width, b.height).data, D = now.data; if (was.length !== D.length) { out[v] = 'another size'; continue; }
    let sum = 0, big = 0, max = 0; for (let i = 0; i < D.length; i += 4) { const d = Math.max(Math.abs(D[i] - was[i]), Math.abs(D[i + 1] - was[i + 1]), Math.abs(D[i + 2] - was[i + 2])); sum += d; if (d > 16) big++; if (d > max) max = d; } const n = D.length / 4; out[v] = { mean: +(sum / n).toFixed(3), over16: +(big / n * 100).toFixed(3) + '%', max };
  } return out;
}
