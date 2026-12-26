import { fetchData } from './core/data.js'; import { Game } from './core/game.js'; import { Slots } from './core/save.js'; import { Scene } from './world3d/scene.js'; import { UI } from './ui/ui.js'; import { Sound, wire } from './audio/sound.js'; import { Played } from './core/played.js';
const front = document.getElementById('front'), store = (() => { try { localStorage.setItem('keystone-valley:test', '1'); localStorage.removeItem('keystone-valley:test'); return localStorage; } catch { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => m[k] = v, removeItem: k => delete m[k] }; } })();
try {
  const D = await fetchData(), g = new Game(D), set = { master: .7, music: .6, ambience: .7, effects: .7, quality: 3, walls: 0, zoom: innerWidth < 760 ? 2 : 3 }; try { Object.assign(set, JSON.parse(store.getItem('keystone-valley:settings')) || {}); } catch { }
  g.s.look = { gender: 'girl', skin: 2 }; const cv = document.getElementById('world'), scene = new Scene(cv, g), sound = new Sound(set); scene.setZoom(set.zoom); scene.setQuality(set.quality); scene.wallView = set.walls = [0, 1, 2].includes(set.walls) ? set.walls : 0; scene.reduced = matchMedia('(prefers-reduced-motion:reduce)').matches; wire(g, sound); const ui = new UI(g, scene, sound, new Slots(store), set); new ResizeObserver(() => scene.resize()).observe(cv); scene.resize();
  const played = new Played(); addEventListener('visibilitychange', () => played.away());
  let last = performance.now(), wander = 0; const frame = t => {
    const dt = Math.min(.1, Math.max(0, (t - last) / 1000)); last = t; try {
      g.spent(played.step(t, !document.hidden && (ui.arrival.on || ui.playing && !ui.paused()))); ui.rate(t);
      if (ui.arrival.on) sound.tick(dt, g); else if (ui.playing) { scene.titled = false; if (!ui.sleeping && !ui.photo.on && !ui.paused() && ui.win?.panel !== 'map') g.tick(dt); ui.frame(dt); sound.tick(dt, g); } else { ui.idle(); wander += dt; g.tickPeople(dt); g.p.x = (innerWidth > 760 ? -6 : 0) + Math.sin(wander * .05) * 1.5; g.p.z = -9.5 + Math.sin(wander * .037); scene.titled = true; }
      const dressed = scene.stage?.tick(dt, scene.reduced); if (ui.playing || ui.arrival.on || !dressed) scene.draw(ui.photo.on ? 0 : dt); ui.arrival.frame(); } catch (e) { if (!frame.said) { frame.said = 1; console.error(e); } } requestAnimationFrame(frame); }; requestAnimationFrame(frame);
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.kv = { g, scene, ui, sound, D }; // for testing on this computer only
  opening.clear();
} catch (e) { console.error(e); opening.fail(String(e.message || e)); } // opening is in index.html, so that it is there when this file is not
