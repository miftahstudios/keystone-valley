// The fixed viewpoints the 3D conversion is judged from. On this computer, in the browser console:
//   (await import('/tests/views.mjs')).view('behind')      then .view('high' | 'masjid' | 'character' | 'evening' | ...)
// It plays in no save slot, so nothing of the player's is touched.
const { g, ui, scene } = window.kv;
const SHOTS = {
  behind: { p: [27.5, 2.1], dir: 0, t: 1010, cam: { yaw: -1.7, pitch: .34, dist: 9 } }, high: { p: [46, 1], dir: 1, t: 1000, cam: { yaw: .35, pitch: .92, dist: 38 } }, masjid: { p: [2.4, -1], dir: -1.57, t: 990, cam: { yaw: .42, pitch: .2, dist: 21, at: [0, 4.4, -12], solid: 1 } },
  character: { p: [47.6, .4], dir: 1.35, t: 1000, cam: { yaw: .15, pitch: .16, dist: 3, at: [47.6, 1.06, .4], solid: 1 } }, evening: { p: [46.6, .6], dir: -1, t: 1195, cam: { yaw: .5, pitch: .38, dist: 17 } }, square: { p: [48.5, .2], dir: 2.4, t: 1000, cam: { yaw: 0, pitch: .62, dist: 14.5 } }, pond: { p: [9, 6], dir: 0, t: 1000, cam: { yaw: -.9, pitch: .4, dist: 14 } }, court: { p: [2.4, -2], dir: -1.57, t: 1000, cam: { yaw: 0, pitch: .62, dist: 14.5 } }, night: { p: [2.4, -1], dir: -1.57, t: 1330, cam: { yaw: .42, pitch: .28, dist: 22, at: [0, 3, -11] } }, folk: { p: [45, 0], dir: 1.4, t: 1000, cam: { yaw: 0, pitch: .24, dist: 5.4, at: [46.4, 1.1, -2.6], solid: 1 } },
};
export function start(o = {}) { ui.slot = 0; g.start({ name: 'Look', cls: 'craftsman', look: { gender: o.gender || 'boy', skin: 2, ...(o.look || {}) } }); g.talk = null; ui.begin(0); g.talk = null; ui.talk(); g.s.stage = o.stage || 0; g.walk(); ui.sleeping = true; scene.titled = false; }
export function view(name, o = {}) {
  if (!ui.playing) start(o); const v = SHOTS[name]; if (o.stage !== undefined) { g.s.stage = o.stage; } [g.p.x, g.p.z] = v.p; g.p.dir = v.dir; g.stop(); g.s.clock = o.t ?? v.t; if (o.day) g.s.day = o.day; g.placeAll(); scene.sky.envAt = -1e9; const c = { ...v.cam, ...(o.cam || {}) }; scene.fixed = c.at ? c : { ...c }; scene.cam.x = g.p.x; scene.cam.z = g.p.z; scene.camY = scene.land.y(g.p.x, g.p.z); document.getElementById('hud').hidden = o.hud === undefined; for (let i = 0; i < 30; i++) scene.draw(.033); return { calls: scene.stats.n, tris: scene.stats.tris, load: Math.round(scene.stats.load) };
}
export const free = () => { scene.fixed = null; ui.sleeping = false; document.getElementById('hud').hidden = false; };
/** What a frame costs the graphics chip, by its own timer (Chrome and Edge only), in milliseconds. */
export async function cost(name, q, o = {}) {
  scene.setQuality(q); const v = view(name, o), gl = scene.gl.getContext(), X = gl.getExtension('EXT_disjoint_timer_query_webgl2'), L = []; if (!X) return { ...v, gpu: 'no timer' };
  for (let i = 0; i < 9; i++) { const t = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, t); scene.draw(.016); gl.endQuery(X.TIME_ELAPSED_EXT); gl.flush(); for (let n = 0; n < 60 && !gl.getQueryParameter(t, gl.QUERY_RESULT_AVAILABLE); n++) await new Promise(r => setTimeout(r, 4)); if (i) L.push(gl.getQueryParameter(t, gl.QUERY_RESULT) / 1e6); }
  let a = performance.now(); for (let i = 0; i < 10; i++) scene.draw(.016); const cpu = (performance.now() - a) / 10, gpu = L.reduce((p, c) => p + c, 0) / L.length; return { gpuMs: +gpu.toFixed(1), cpuMs: +cpu.toFixed(1), calls: v.calls, triangles: v.tris, pixels: scene.cv.width + 'x' + scene.cv.height };
}
/** The picture alone, with its markers, as a JPEG blob. */
export async function shot(name, o = {}, w = 1920, h = 1080) {
  const r = view(name, o), keep = scene.cv.getBoundingClientRect; scene.cv.getBoundingClientRect = () => ({ width: w / 1.5, height: h / 1.5 }); const q = scene.quality; scene.scale = 1; scene.quality = 2; const dpr = scene.gl.getPixelRatio(); scene.resize(); scene.gl.setPixelRatio(1.5); scene.gl.setSize(w / 1.5, h / 1.5, false); scene.gl.shadowMap.needsUpdate = true; scene.draw(.05); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(scene.cv, 0, 0, w, h); if (!o.bare) x.drawImage(scene.over, 0, 0, w, h); scene.cv.getBoundingClientRect = keep; scene.quality = q; scene.resize(); return new Promise(s => c.toBlob(s, 'image/jpeg', .9));
}
