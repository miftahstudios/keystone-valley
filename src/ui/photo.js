// Photo mode: the world stands still, the camera comes off its leash, and the screen is cleared. It changes nothing in the game.
import { btn, esc } from './panels.js';
const GREEN = '#0b6b3a', BRASS = '#d3a94f', REACH = 45, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), $ = id => document.getElementById(id);
export class Photo {
  constructor(ui) { this.ui = ui; this.on = false; this.frame = true; this.mark = true; this.keys = new Set(); addEventListener('keyup', e => this.keys.delete(this.ui.keys.at('C', e))); addEventListener('blur', () => this.keys.clear()); }
  open() {
    const u = this.ui, g = u.g, S = u.scene, E = S.eye; if (this.on || !u.playing || g.talk || g.fight || g.feast || S.placing || u.sleeping) return; u.close(); u.openPanel(null); u.menuAt(null); this.on = true; g.stop(); const d = E.getWorldDirection(E.position.clone());
    S.free = { x: E.position.x, y: E.position.y, z: E.position.z, yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(-d.y), fov: E.fov }; S.bare = true; S.hover = null; $('hud').hidden = true; $('hint').hidden = true; $('photo').hidden = false; this.draw();
  }
  close() { if (!this.on) return; const S = this.ui.scene; this.on = false; this.keys.clear(); S.free = null; S.bare = false; S.resize(); $('hud').hidden = false; $('photo').hidden = true; this.ui.dirty = true; }
  draw() { const K = this.ui.keys; $('photo').className = (this.frame ? 'framed ' : '') + (this.mark ? 'marked' : ''); $('photobar').innerHTML = `${btn('Take the picture', 'snap', { c: 'go' })}${btn('Green frame', 'photoframe', { c: 'pick ' + (this.frame ? 'on' : '') })}${btn('Watermark', 'photomark', { c: 'pick ' + (this.mark ? 'on' : '') })}${[['Closer', 'camUp'], ['Further', 'camDown'], ['Up', 'camHigh'], ['Down', 'camLow']].map(([t, k]) => btn(t, 'photomove', { arg: k, title: K.name(k) })).join('')}${btn('Back to the valley', 'photoend')}<p class="dim">Drag to look. ${esc(['camUp', 'camLeft', 'camDown', 'camRight'].map(k => K.name(k)).join(' '))} to move, ${esc(K.name('camHigh'))} and ${esc(K.name('camLow'))} for height, wheel to zoom.</p>`; }
  /** One stretch of movement, in metres along the view's own directions. The camera stays above ground and within reach of the traveller. */
  move(k, far) {
    const C = this.ui.scene.free, g = this.ui.g, L = this.ui.scene.land, s = Math.sin(C.yaw), c = Math.cos(C.yaw), v = { camUp: [-s, -c], camDown: [s, c], camLeft: [-c, s], camRight: [c, -s] }[k]; if (v) { C.x += v[0] * far; C.z += v[1] * far; } if (k === 'camHigh') C.y += far; if (k === 'camLow') C.y -= far;
    const dx = C.x - g.p.x, dz = C.z - g.p.z, d = Math.hypot(dx, dz); if (d > REACH) { C.x = g.p.x + dx / d * REACH; C.z = g.p.z + dz / d * REACH; } const low = L.flat(C.x, C.z) + .35; C.y = clamp(C.y, low, low + 40);
  }
  look(dx, dy) { const C = this.ui.scene.free; C.yaw += dx * .0032; C.pitch = clamp(C.pitch - dy * .0032, -1.2, 1.5); }
  zoom(d) { const C = this.ui.scene.free; C.fov = clamp(C.fov + d, 14, 75); }
  tick(dt) { for (const k of this.keys) this.move(k, dt * 7); }
  key(e) { const a = this.ui.keys.at('C', e); if (!a) return; if (a === 'pause' || a === 'photo') { e.preventDefault(); return this.close(); } if (a === 'snap') { if (/^(Space|Enter)$/.test(e.code) && e.target.closest?.('button')) return; e.preventDefault(); if (!e.repeat) this.snap(); return; } e.preventDefault(); this.keys.add(a); }
  /** The picture itself: the view as it is, with the frame and the mark drawn on. */
  render() {
    const S = this.ui.scene; S.draw(0); const w = S.cv.width, h = S.cv.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), u = Math.min(w, h); c.drawImage(S.cv, 0, 0);
    if (this.frame) { const b = Math.round(u * .035); c.fillStyle = GREEN; c.fillRect(0, 0, w, b); c.fillRect(0, h - b, w, b); c.fillRect(0, 0, b, h); c.fillRect(w - b, 0, b, h); c.strokeStyle = BRASS; c.lineWidth = Math.max(1.5, u * .003); c.strokeRect(b, b, w - 2 * b, h - 2 * b); }
    if (this.mark) { const f = Math.round(u * .034), m = u * (this.frame ? .062 : .03), r = f * .42; c.font = `600 ${f}px Optima,Candara,"Gill Sans","Segoe UI",sans-serif`; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = f * .4; c.fillStyle = '#fdf3d8'; c.fillText('Keystone Valley', w - m, h - m); const x = w - m - c.measureText('Keystone Valley').width - f * .75, y = h - m - f * .33; c.fillStyle = BRASS; for (const a of [0, Math.PI / 4]) { c.save(); c.translate(x, y); c.rotate(a); c.fillRect(-r * .72, -r * .72, r * 1.44, r * 1.44); c.restore(); } }
    return cv;
  }
  snap() { const u = this.ui; this.render().toBlob(b => { if (!b) return; const a = document.createElement('a'), at = URL.createObjectURL(b); a.href = at; a.download = `keystone-valley-day-${u.g.s.day}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(at), 4000); const f = $('photoflash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }, 'image/png'); u.sound.fx('tap'); }
}
