import { head, esc } from './panels.js'; import { glyph } from './chrome.js';
// The panel of a hunt under way: wind and stillness for the wait, the signs and the draw for the bow. By mouse, touch or keys.
const $ = id => document.getElementById(id), GAUGE = '<svg id="h-wind" viewBox="-22 -22 44 44" aria-hidden="true"><circle r="20" fill="#16262b" stroke="#5f7a7c"/><circle id="h-trail" r="4" fill="#f0bf4f"/><g id="h-blow"><path d="M-12 0H8M3-6L10 0L3 6" fill="none" stroke="#cfe6ec" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>';
const PLACE = { near: 'Too near the trail. Step back.', far: 'Too far. Come closer to the trail.', wind: 'Your scent blows onto the trail. Move round it.', '': 'A good stand. Keep still.' };
export class HuntPanel {
  constructor(ui) {
    this.ui = ui; const el = this.el = $('hunt'), up = () => { if (this.held) { this.held = false; this.loose(); } };
    el.addEventListener('pointerdown', e => { if (e.button > 0 || !e.target.closest('#h-draw')) return; e.preventDefault(); this.held = true; this.draw(); }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, up); el.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keyup', e => { if (this.space && e.code === this.space) { this.space = ''; this.loose(); } }); addEventListener('blur', () => { this.held = false; this.space = ''; if (ui.g.hunt) ui.g.hunt.draw = -1; });
  }
  take() { const g = this.ui.g; if (g.hunt?.bird ? g.falconPress() : g.huntTake()) this.ui.sound.fx('tap'); }
  draw() { if (this.ui.g.huntDraw()) this.ui.sound.fx('tap'); }
  loose() { if (this.ui.g.huntLoose() !== null) this.ui.sound.fx('pluck'); }
  /** Its key takes, or draws while it is held. True when the key was the hunt's own. */
  key(e, a) { const h = this.ui.g.hunt; if (a !== 'take' || /^(Space|Enter)$/.test(e.code) && e.target.closest?.('button:not(#h-draw,#h-take)')) return false; e.preventDefault(); if (e.repeat) return true; if (h.phase === 'aim') { this.space = e.code; this.draw(); } else if (h.phase === 'stand' || h.bird) this.take(); return true; }
  html(h) {
    const end = '<button type="button" class="btn" data-act="huntend">Leave</button>';
    if (h.bird) { const g = this.ui.g, c = g.falconCue(), n = h.run?.length || 0; return `<div class="row"><b>${n > 1 ? `${Math.max(0, h.i) + 1} of ${n}` : g.falconText('way')}</b><span id="h-say" role="status"></span></div>${g.falconFed() ? '' : `<p class="dim">${esc(g.falconText('hungry'))}</p>`}<div class="acts"><button type="button" class="btn" id="h-take" data-act="hunttake" ${c.act ? '' : 'disabled'}>${c.act ? g.falconText('do_' + c.act) : g.falconText('do_send')}</button>${end}</div>`; }
    if (h.phase === 'stand') return `<div class="h-row">${GAUGE}<div class="h-main"><div class="row"><b>Wind</b><span id="h-say" role="status"></span></div><div class="row"><b>Stillness</b><div class="bar" role="meter" aria-label="Stillness" aria-valuemin="0" aria-valuemax="100"><i id="h-still"></i></div></div></div></div><div class="acts"><button type="button" class="btn" id="h-take" data-act="hunttake">Take</button>${end}</div>`;
    if (h.phase === 'sign') { const s = this.ui.g.huntSign(); return `<div class="row"><b>Sign ${h.step + 1} of 3</b><span role="status">It points ${s.way}.</span></div><p class="dim">Walk to the mark it points at.</p><div class="acts">${end}</div>`; }
    if (h.phase === 'runs') return `<div class="row"><b>Snare</b><span role="status">${h.old.length ? 'Those tracks are old. Try another run.' : 'Three runs cross here.'}</span></div><p class="dim">Walk to the one with fresh tracks: dark, sharp prints in bent grass.</p><div class="acts">${end}</div>`;
    if (h.phase === 'set') return '<b>You set the snare.</b>';
    if (h.phase === 'aim') return `<div class="row"><b>Bow, ${this.ui.g.s.ammo} arrows</b><span id="h-say" role="status"></span></div><div class="bar" role="meter" aria-label="Draw" aria-valuemin="0" aria-valuemax="100"><i id="h-pull"></i></div><div class="acts"><button type="button" class="btn go" id="h-draw">Hold to draw</button>${end}</div>`;
    return '<b>You walk up to it.</b>';
  }
  say(id, t) { const e = $(id); if (e && e.textContent !== t) e.textContent = t; }
  tick() {
    const { g, scene } = this.ui, h = g.hunt, el = this.el; el.hidden = !h || !!g.talk || !!this.ui.win || !!g.fight; if (!h) { this.was = ''; this.view = null; this.held = false; this.space = ''; return; }
    const v = [scene.yaw, scene.pitch, scene.zoom]; if (this.view) { const d = v.reduce((a, x, i) => a + Math.abs(x - this.view[i]) * (i === 2 ? .5 : 1), 0); if (d > .001) g.huntStir(d * g.D.hunt.wait.turn * 2); } this.view = v;
    const cue = h.bird && g.falconCue(), key = h.bird ? [h.id, h.i, h.run?.length].join() : [h.id, h.phase, h.step, h.old?.length, h.draw < 0 ? g.s.ammo : 'drawn'].join(); if (key !== this.was) { this.was = key; el.innerHTML = head(esc(h.e.name), 'huntend').replace('<i class="sign"></i>', glyph('hunt')) + `<div class="body">${this.html(h)}</div>`; }
    if (h.bird) { const b = $('h-take'), say = $('h-say'), t = cue.act ? g.falconText('do_' + cue.act) : b.textContent; if (b.textContent !== t) b.textContent = t; if (b.disabled !== !cue.act) b.disabled = !cue.act; b.classList.toggle('go', cue.now); this.say('h-say', cue.say ? g.falconText('say_' + cue.say) : ''); say.className = cue.now ? 'good' : ''; return; } // the same button all the way through, so that a thumb or a key never loses it
    if (h.phase === 'stand') {
      const y = scene.yaw, turn = (x, z) => Math.atan2(x * Math.sin(y) + z * Math.cos(y), x * Math.cos(y) - z * Math.sin(y)), a = turn(h.e.x - g.p.x, h.e.z - g.p.z), bad = g.huntPlace(), near = g.huntNear(), b = $('h-take');
      $('h-trail').setAttribute('cx', Math.cos(a) * 14); $('h-trail').setAttribute('cy', Math.sin(a) * 14); $('h-blow').setAttribute('transform', `rotate(${turn(...h.wind) * 57.296})`); this.say('h-say', near ? 'Now!' : PLACE[bad]); $('h-say').className = near ? 'good' : bad ? 'bad' : ''; const s = Math.round((1 - h.stir) * 100), i = $('h-still'); i.style.width = s + '%'; i.parentNode.setAttribute('aria-valuenow', s); i.parentNode.classList.toggle('low', s < 40); b.classList.toggle('go', near);
    } else if (h.phase === 'aim') { const B = g.D.hunt.bow, on = h.draw >= 0, ok = on && !g.huntSway(); $('h-pull').style.width = Math.max(0, Math.min(1, h.draw / B.draw)) * 100 + '%'; this.say('h-say', g.bowBlock() ? g.bowBlock() : !h.beast.on || h.out ? 'It will come back.' : ok ? 'Steady. Let go!' : on ? 'Hold...' : 'Hold, and let go when it is steady.'); $('h-say').className = ok ? 'good' : ''; }
  }
}
