// What the use key would do at this moment, decided here and nowhere else. The key does it (ui.js, nearest), the line over the Resolve bar shows it, and the round button for a thumb shows it and presses the same key.
import { glyph } from './chrome.js'; import { icon } from './icons.js';
const REACH = 5, SLIDE = 24, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** Everything close enough to use, the closest first. How far away a thing is comes first, because that is the cheapest question. */
export const near = g => (g.cave ? g.cave.ents : [...g.world.ents, ...g.homeEnts()]).map(e => [g.gap(e, g.p.x, g.p.z), e]).filter(([d, e]) => d < REACH && g.present(e) && !(e.room && e.room !== g.room()) && !(g.nodes[e.id]?.left > 0) && g.verbs(e).some(v => v.verb !== 'examine')).sort((a, b) => a[0] - b[0]).map(([, e]) => e);
/** A verb and the thing it is done to, as the hint under the mouse says it. */
export const says = (v, e) => ['talk', 'pet', 'trade'].includes(v.verb) ? `${v.label} ${e.name}` : `${v.label}: ${e.name}`;
/** What the use key does now: the closest thing and the first thing that can be done with it, or null. `under` when it is being done already, so that pressing again would change nothing. */
export function deed(g) { const e = near(g)[0]; if (!e) return null; const v = g.verbs(e)[0]; return { e, verb: v.verb, label: v.label, says: says(v, e), under: g.act?.id === e.id && g.act.verb === v.verb }; }

/** One picture for each kind of deed, all of them signs and items the game had already. */
const SIGNS = { talk: 'talk', trade: 'shop', bank: 'bank', deposit: 'deposit', board: 'board', stage_board: 'stages', upgrade: 'upgrade', enter: 'show', knock: 'show', show: 'show', annex: 'annex', station: 'station', cook: 'kitchen', pet: 'pals', pilgrim: 'regard', dress: 'look', outfits: 'outfits', wardrobe: 'wardrobe', alloc: 'alloc', recover: 'inv', repair: 'work', cavework: 'work', ride: 'ride', cart: 'run', post: 'fight', survey: 'map', study: 'journal', letters: 'letters', guests: 'guests', souq: 'souq', orders: 'orders', ladder: 'ladder', steward: 'steward', sit: 'place', pickup: 'place', commission: 'commission', friend: 'friend' };
const THINGS = { rest: 'wood_bed', farm: 'wheat', clear: 'starter_axe', light: 'lamp_oil' };
/** Deeds the game has no picture for. They stand under a plain gold dot until one is drawn. */
export const BARE = ['gate', 'stairs', 'up', 'mark', 'cavemark', 'cavefind', 'drain', 'perch', 'feedfalcon'];
/** { sign } from the signs of the windows, { item } from the pictures in the pack, or null. */
export function signOf(g, v, e) {
  const D = g.D, N = D.nodes[e.kind]; if (v.verb === 'gather' && N) { const t = g.toolKind(e.kind); return D.hunt.beasts[e.kind] ? { sign: 'hunt' } : { item: t ? 'starter_' + t : N.item }; }
  if (v.verb === 'animal') return { item: D.web.animals[e.kind].item }; if (v.verb === 'work') return { sign: e.kind === 'doorstep' ? 'friend' : 'work' }; return SIGNS[v.verb] ? { sign: SIGNS[v.verb] } : THINGS[v.verb] ? { item: THINGS[v.verb] } : null;
}
const draw = (g, d) => { const s = signOf(g, d, d.e); return !s ? '<i class="dot"></i>' : s.sign ? glyph(s.sign) : `<img src="${icon(g.D, s.item, false, true)}" alt="">`; };

export class Deed {
  constructor(ui, line, knob, art = draw) {
    Object.assign(this, { ui, line, knob, art, touched: false, thumb: false, was: '', from: null, pressed: -1e9 }); line.hidden = knob.hidden = true;
    // The tap is followed on this element alone, because a second finger beside the thumb that walks makes no click of its own.
    knob.addEventListener('pointerdown', e => { if (e.button > 0) return; this.from = [e.pointerId, e.clientX, e.clientY]; try { knob.setPointerCapture(e.pointerId); } catch { } });
    knob.addEventListener('pointercancel', () => this.from = null);
    knob.addEventListener('pointerup', e => { const f = this.from; if (!f || f[0] !== e.pointerId) return; this.from = null; this.pressed = performance.now(); if (Math.hypot(e.clientX - f[1], e.clientY - f[2]) < SLIDE) this.press(); });
    knob.addEventListener('click', () => { if (performance.now() - this.pressed > 700) this.press(); }); // from a keyboard or a screen reader
  }
  /** Which hand was used last. From the first touch on, the button is there. */
  by(type) { this.thumb = type === 'touch'; this.touched ||= this.thumb; }
  /** Does the use key act here at all? A talk, a window, a fight, a hunt and the like keep their own buttons. */
  live() { const u = this.ui, g = u.g; return !!(u.playing && !u.win && !u.photo.on && !u.scene.placing && !u.sleeping && !g.talk && !g.fight && !g.feast && !g.hunt); }
  press() { this.ui.unstick(); this.ui.nearest(); }
  /** Looks again every frame, and writes only when the answer is a new one. */
  tick() {
    const on = this.live(), d = on ? deed(this.ui.g) : null, now = d && !d.under ? d : null, cap = this.ui.keys.name('use'), is = `${on}|${this.touched}|${this.thumb}|${cap}|${now ? now.e.id + '|' + now.verb + '|' + now.says : ''}`; if (is === this.was) return; this.was = is;
    const art = now ? this.art(this.ui.g, now) : '', L = this.line, K = this.knob, line = !!now && !this.thumb;
    L.innerHTML = line ? `<kbd>${esc(cap)}</kbd>${art}<span>${esc(now.says)}</span>` : ''; L.hidden = !line; K.hidden = !on || !this.touched; if (!this.touched) return;
    K.innerHTML = now ? `<b>${art}</b><span>${esc(now.says)}</span>` : '<b></b>'; K.classList.toggle('idle', !now); K.setAttribute('aria-disabled', !now); K.setAttribute('aria-label', now ? now.says : 'Nothing close enough to use.');
  }
}
