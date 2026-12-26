// Opens every home and public room in turn and shows it with the roof off. In the console on this computer:
//   const R = await import('/tests/rooms.mjs'); R.show('B')          the keys are those of data/web/homes.json; R.all lists them
// It plays in no save slot, like tests/views.mjs.
import * as V from './views.mjs'; const { g, scene, D } = window.kv;
export const all = Object.keys(D.homes.homes);
/** A player who has earned every door, at a time of day when somebody of the house is in, if there is one. */
export function show(key, o = {}) {
  const h = D.homes.homes[key], r = D.regions.rooms[h.room].rect, x = (r[0] + r[2]) / 2, z = (r[1] + r[3]) / 2; V.start({ gender: o.gender || h.gender || 'girl', stage: 5 });
  Object.assign(g.s.flags, { town_open: true }); for (const q of [...D.questOrder, ...D.miniOrder]) g.s.quests[q].state = 'done'; for (const k in g.s.gates) g.s.gates[k] = true; for (const e of g.world.ents) if (e.work === 'silt') g.s.works[e.id] = 1; if (!Object.hasOwn(g, 'regard')) g.regard = () => 100; g.s.day = o.day || 2;
  let t = o.t; if (!t) { t = 720; let best = 0; for (let m = 400; m < 1300; m += 30) { g.s.clock = m; g.p.x = 3; g.p.z = 24; g.walk(); g.placeAll(); const n = g.folk.filter(e => e.room === h.room && !e.in).length; if (n > best) { best = n; t = m; } } }
  g.s.clock = t; g.p.x = h.inside[0]; g.p.z = h.inside[1] + .55; g.p.dir = -1.57; g.walk(); g.placeAll(); scene.camY = scene.land.y(x, z); scene.sky.envAt = -1e9; scene.fixed = { yaw: 0, pitch: .98, dist: h.room === 'in_S' ? 10.5 : 8, at: [x, scene.land.y(x, z) + .55, z + .1], ...(o.cam || {}) }; document.getElementById('hud').hidden = true; for (let i = 0; i < 20; i++) scene.draw(.033);
  return { key, t, people: g.folk.filter(e => e.room === h.room && !e.in).map(e => e.id), shut: g.roomShut(h.room) };
}
/** Several rooms side by side, laid over the page: sheet(['A', 'B']). Press it to put it away. */
export function sheet(keys, o = {}) {
  const n = keys.length, cols = o.cols || Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), c = document.createElement('canvas'), w = innerWidth / cols, h = innerHeight / rows, d = 1; c.width = innerWidth * d; c.height = innerHeight * d; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:999'; c.onclick = () => c.remove(); document.querySelectorAll('canvas.sheet').forEach(x => x.remove()); c.className = 'sheet'; const x = c.getContext('2d'), out = []; x.fillStyle = '#1c2a24'; x.fillRect(0, 0, c.width, c.height);
  keys.forEach((k, i) => { out.push(show(k, o)); const s = scene.cv, a = w / h, sw = Math.min(s.width, s.height * a), sh = sw / a, X = (i % cols) * w * d, Y = Math.floor(i / cols) * h * d; scene.draw(.001); x.drawImage(s, (s.width - sw) / 2, (s.height - sh) / 2, sw, sh, X, Y, w * d, h * d); x.font = `600 ${15 * d}px sans-serif`; x.fillStyle = '#000a'; x.fillRect(X, Y, 330 * d, 24 * d); x.fillStyle = '#fff'; x.fillText(`${g.world.byId[D.homes.homes[k].house].name}${k.length === 1 && 'OPQR'.includes(k) ? ', ' + { O: 'the Port', P: 'the Mountain Pass', Q: 'the Oasis', R: 'the Deep Forest' }[k] : ''}`, X + 8 * d, Y + 17 * d); }); document.body.append(c); return out;
}
/** The prayer hall with every addition built, at prayer unless told otherwise. */
export function masjid(o = {}) { V.start({ gender: o.gender || 'girl', stage: 5 }); g.s.upgrades = o.up || D.upgrades.map(u => u.id); for (const q of [...D.questOrder, ...D.miniOrder]) g.s.quests[q].state = 'done'; for (const k in g.s.gates) g.s.gates[k] = true; g.s.day = 2; g.s.clock = o.t || 1202; g.p.x = o.x ?? 3.2; g.p.z = o.z ?? -9.95; g.walk(); g.placeAll(); for (let i = 0; i < 20; i++) g.tick(.1); scene.camY = 0; scene.sky.envAt = -1e9; scene.fixed = { yaw: 0, pitch: .85, dist: 13, at: [0, .6, -12.8], ...(o.cam || {}) }; document.getElementById('hud').hidden = true; for (let i = 0; i < 20; i++) scene.draw(.033); return g.folk.filter(e => e.room === 'hall').map(e => [e.id, e.x, e.z]); }
