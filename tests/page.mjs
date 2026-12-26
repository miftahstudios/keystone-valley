// Plays the whole game on the real page: the canvas is clicked where a thing is drawn (touch: true taps instead), and menus are worked by their buttons.
// Open the game on this computer, then in the browser console:  (await import('/tests/page.mjs')).run()
// Training for a level is played by the rules alone, without the screen: it is the same few clicks, thousands of times over.
// Only time is hurried, and long walks are ordered straight from the pathfinder; everything else goes through the screen.
import { Bot } from './bot.mjs'; import { K, STEPS } from './story.mjs';
export function run({ cls = 'craftsman', gender = 'girl', ending = 'redeemed', touch = false, steps = STEPS } = {}) {
  const { g, scene, ui } = window.kv, cv = document.getElementById('world'), R = window.pageRun = { done: [], unclickable: {}, clicks: 0, buttons: 0, opened: {}, hunts: { wait: 0, bow: 0 }, worst: 0, error: null, finished: false };
  const paint = () => { const t = performance.now(); ui.down = false; ui.paint(); ui.hud(); R.worst = Math.max(R.worst, performance.now() - t); };
  const see = () => { scene.cam.x = g.p.x; scene.cam.z = g.p.z; scene.yaw = 0; scene.pitch = 1.05; scene.draw(.016); };
  const button = (act, arg) => { paint(); const b = [...document.querySelectorAll(`[data-act="${act}"]`)].find(b => (arg === undefined || b.dataset.arg === String(arg)) && b.offsetParent); if (!b) throw new Error(`no button on screen for ${act} ${arg ?? ''}`); if (b.disabled) return false; b.click(); R.buttons++; paint(); return true; };
  const mouse = (type, x, y, more = {}) => cv.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerType: touch ? 'touch' : 'mouse', pointerId: 1, button: 0, bubbles: true, ...more }));
  const hunting = () => { paint(); ui.hunt.view = null; ui.hunt.tick(); }, press = type => { const b = document.getElementById('h-draw'); if (!b?.offsetParent) throw new Error('no bow on screen'); b.dispatchEvent(new PointerEvent(type, { pointerType: touch ? 'touch' : 'mouse', pointerId: 1, button: 0, bubbles: true, cancelable: true })); };
  const near = e => { const out = () => e.room && g.room() !== e.room; for (let i = 0; i < 3 && (out() || g.gap(e, g.p.x, g.p.z) > 5); i++) { g.interact(e.id, bot.verb); let n = 0; while (g.p.target && (out() || g.gap(e, g.p.x, g.p.z) > 4) && !g.fight && n++ < 6000) g.tick(bot.dt); g.stop(); if (g.fight) return; } };
  const over = {
    start: o => { g.start(o); ui.begin(3); },
    interact(id, verb) {
      if (ui.win) ui.close(); const e = g.ent(id); bot.verb = verb; near(e); if (g.fight || g.talk) return true; /* someone just inside a door answers on the way in, and a highwayman stops people on the road */ const vs = g.verbs(e), v = verb || vs[0]?.verb; see(); paint(); const box = cv.getBoundingClientRect(); let at = null;
      for (const up of [.4, .1, .8, 1.2, 0]) for (const dx of [0, -.4, .4]) { const [x, y, front] = scene.at(e.x + dx * Math.max(.3, e.hx), e.z, up); if (!at && front && x > 0 && y > 0 && x < box.width && y < box.height && scene.pick(x, y, touch)?.id === id) at = [x, y]; }
      if (!at) { R.unclickable[id] = (R.unclickable[id] || 0) + 1; return g.interact(id, verb); } R.clicks++;
      if (vs[0]?.verb === v) { mouse('pointerdown', ...at); mouse('pointerup', ...at); } else { cv.dispatchEvent(new MouseEvent('contextmenu', { clientX: at[0], clientY: at[1], bubbles: true, cancelable: true })); if (!button('verb', `${id}|${v}`)) return false; }
      return !!(g.p.target || g.act || g.talk || g.fight || ui.win || bot.last !== undefined);
    },
    next: () => { ui.talk(); return button('next'); }, accept: () => { ui.talk(); return button('accept'); }, choose: i => { ui.talk(); return button('choose', i); },
    craft: (id, n) => { ui.show = 'all'; ui.dirty = true; paint(); const arg = [`${id}|${n}`, `${id}|5`, `${id}|1`].find(a => { const b = document.querySelector(`[data-act="make"][data-arg="${a}"]`); return b && !b.disabled; }); return arg ? button('make', arg) : false; },
    doOrder: (k, n) => { button('order', `${k}|${n}`) || button('order', `${k}|1`); }, buildStage: () => { const s = g.s.stage; button('dostage'); return g.s.stage > s; }, buildUpgrade: id => { button('doupgrade', id); return g.has(id); },
    withdraw: (id, n) => { ui.bq = 'X'; ui.x = n; ui.tab = -1; ui.dirty = true; return button('take', id); }, sell: (shop, id, n) => { button('qty', '10'); button('sell', `${id}|10`); if (g.count(id) && ui.sure === id) button('sell', `${id}|10`); return true; },
    startHunt: (id, how) => button('hunt', `${id}|${how}`), huntTake: () => { hunting(); R.hunts.wait++; return button('hunttake'); }, huntDraw: () => { hunting(); press('pointerdown'); return g.hunt?.draw >= 0; }, huntLoose: () => { hunting(); R.hunts.bow++; press('pointerup'); return true; },
    hold: () => button('hold'), eat: id => { paint(); if ([...document.querySelectorAll('#fight [data-act="eat"], #window [data-act="eat"]')].some(b => b.dataset.arg === id && b.offsetParent)) return button('eat', id); /* in a fight, and between two waves, the food is at hand */ const i = g.s.inv.findIndex(x => x?.[0] === id); ui.panel = 'inv'; ui.sel = -1; ui.dirty = true; button('sel', i); return button('use', i); }, nextWave: () => button('wave'), bankRun: () => button('bankrun'),
  };
  let bot; const face = new Proxy(g, { get: (t, k) => over[k] || (typeof t[k] === 'function' ? t[k].bind(t) : t[k]), set: (t, k, v) => { t[k] = v; return true; } });
  window.onerror = m => { R.error ||= String(m); }; g.on('open', o => { R.opened[o.panel] = (R.opened[o.panel] || 0) + 1; }); ui.sleeping = true; setInterval(() => { ui.sleeping = true; }, 50);
  bot = { dt: .2 }; bot = new Bot({ game: face, cls, gender, karim: K[ending] }); R.bot = bot; bot.train = (...a) => { const on = bot.g; bot.g = g; try { return Bot.prototype.train.apply(bot, a); } finally { bot.g = on; } }; let i = 0; const t0 = performance.now();
  const step = () => { if (R.error) return; if (i >= steps.length) { R.finished = true; R.seconds = (performance.now() - t0) / 1000; return; } const [name, f] = steps[i++]; try { f(bot); R.done.push(name); } catch (e) { R.error = `${name}: ${e.stack || e}`; return; } see(); paint(); setTimeout(step, 30); }; setTimeout(step, 30); return 'started';
}
