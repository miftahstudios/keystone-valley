// The thumb that turns the view on touch screens: which touch it is and how much a move of it turns. It holds no camera: ui.js hands the turn to the one the mouse and the two fingers use.
export const SLIP = 10, TURN = 270, TALL = 7 / 9; // how far a touch goes, in the page's pixels, before it is a drag; the degrees one stroke as wide as the screen turns; and how much slower up and down is than across, as with two fingers
/** Two touches are two thumbs, each with its own work, when they lie on the two halves of the screen and far apart. Any nearer they are two fingers of one hand, which turn and pinch the view together. */
export const thumbs = (a, b, w) => a[0] < w / 2 !== b[0] < w / 2 && Math.abs(a[0] - b[0]) >= Math.max(w / 2, 240);
export class Swipe {
  constructor() { this.on = false; this.id = null; this.x = this.y = this.at = 0; this.panels = []; }
  begin(id, x, y, at) { this.on = true; this.id = id; this.x = x; this.y = y; this.at = at; }
  /** What the move to this place turns and tilts the view by, on a screen this wide. */
  move(x, y, wide) { if (!this.on) return [0, 0]; const k = TURN * Math.PI / 180 / wide, d = [(x - this.x) * k, (y - this.y) * k * TALL]; this.x = x; this.y = y; return d; }
  /** Put away while the thumb may still be down: it is known until it lifts, so that it can neither tap nor start again. */
  drop() { this.on = false; }
  lift() { this.on = false; this.id = null; }
}
