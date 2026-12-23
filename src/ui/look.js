// The dressing screen: the live figure on its stage, and the rows of choices beside it. The creator, the barber, the tailor and the wardrobe share it.
import { btn, esc } from './panels.js'; import { choices } from '../core/looks.js'; import { playerLook } from '../world3d/looks.js';
const css = c => `rgb(${c.map(v => Math.round(v * 255)).join(',')})`, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const field = (name, inner) => `<div class="field"><span>${name}</span><div class="opts">${inner}</div></div>`;
export const swatch = (rgb, on, act, arg, name) => `<button type="button" class="sw ${on ? 'on' : ''}" style="background:${css(rgb)}" data-act="${act}" data-arg="${esc(arg)}" title="${esc(name)}" aria-label="${esc(name)}" aria-pressed="${!!on}"></button>`;
export const rows = (D, look, where) => choices(D, look, where).map(c => field(esc(c.name), c.colour ? c.list.map((x, i) => swatch(x.rgb, eq(x.rgb, c.value), 'lookcol', `${c.key}|${i}`, x.name)).join('') : c.list.map(([v, t]) => btn(esc(t), 'lookopt', { arg: `${c.key}|${v}`, c: 'sm pick ' + (v === c.value ? 'on' : '') })).join(''))).join('');
/** One click on the rows: gives the look that follows from it. */
export const pick = (D, look, where, act, arg) => { const [k, v] = arg.split('|'); if (act === 'lookopt') return { ...look, [k]: v }; const c = choices(D, look, where).find(c => c.key === k); return c?.list[+v] ? { ...look, [k]: c.list[+v].rgb } : look; };
export class Doll {
  constructor(scene, D) {
    this.scene = scene; this.D = D; const c = this.cv = document.createElement('canvas'); c.className = 'doll'; c.tabIndex = 0; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'How your traveller looks. Drag, or use the left and right arrows, to turn.'); let x = null;
    c.addEventListener('pointerdown', e => { x = e.clientX; try { c.setPointerCapture(e.pointerId); } catch { } }); c.addEventListener('pointermove', e => { if (x === null) return; this.stage.turnBy((e.clientX - x) * .012); x = e.clientX; }); for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, () => x = null);
    c.addEventListener('keydown', e => { const d = { ArrowLeft: -.3, ArrowRight: .3 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); this.stage.turnBy(d); } });
  }
  get stage() { return this.scene.dressing(); }
  /** Put the figure in its frame (kept across repaints) and dress it if anything changed. */
  show(host, look) { const at = host.querySelector('.show'); if (!at) return this.hide(); if (this.cv.parentNode !== at) at.prepend(this.cv); this.stage.wear(JSON.stringify(look), playerLook(look, this.D)); this.stage.cv2 = this.cv; }
  hide() { if (this.scene.stage) this.scene.stage.cv2 = null; this.cv.remove(); }
}
