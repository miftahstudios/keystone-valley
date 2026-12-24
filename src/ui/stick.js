// The thumb stick for touch screens: it shows where the thumb came down and says which way and how hard it is pushed. It moves nobody: ui.js hands its push to the same walker the keys use.
export const REACH = 64, REST = 12, WAKE = 24, SLOW = .2; // in the page's pixels: the ring, the still middle, and how far a touch goes before it is no longer a tap; then the slowest walk, as a part of the pace
/** How much of the walking pace a push of so many pixels asks for: nothing in the middle, a slow walk just outside it, all of it at the ring. */
export const pace = d => d <= REST ? 0 : d >= REACH ? 1 : SLOW + (1 - SLOW) * ((d - REST) / (REACH - REST)) ** 1.5;
export class Stick {
  constructor(el) { this.el = el; this.panel = null; this.at = 0; this.knob = el?.firstElementChild; this.on = false; this.id = null; this.x = this.y = this.k = this.kx = this.ky = this.x0 = this.y0 = this.px = this.py = 0; }
  begin(id, x, y) { this.on = true; this.id = id; this.x0 = x; this.y0 = y; if (this.el) { this.el.style.transform = `translate(${x}px,${y}px)`; this.el.hidden = false; } this.move(x, y); }
  /** x and y point the way on the screen, up being forward; k is how much of the pace. */
  move(x, y) { if (!this.on) return; this.px = x; this.py = y; const dx = x - this.x0, dy = y - this.y0, d = Math.hypot(dx, dy), n = d > REACH ? REACH / d : 1; this.x = d ? dx / d : 0; this.y = d ? -dy / d || 0 : 0; this.k = pace(d); this.kx = dx * n; this.ky = dy * n; if (this.knob) this.knob.style.transform = `translate(${this.kx}px,${this.ky}px)`; }
  /** Put away while the thumb may still be down: that thumb is known until it lifts, so that it can neither tap nor start again. */
  drop() { this.on = false; this.x = this.y = this.k = 0; if (this.el) this.el.hidden = true; }
  lift() { this.drop(); this.id = null; }
}
