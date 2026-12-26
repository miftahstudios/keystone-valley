// The time a player has really spent in the valley, in seconds. The pictures may come slowly, or the game's own step be held back, and it still counts every second.
/** The longest wait between two pictures that still counts as playing. Longer, and the computer was asleep. */
const LONGEST = 5;
export class Played {
  last = null; was = false;
  /** Called with every picture. `t` is in milliseconds; `on` is false on the front page and in the pause menu. Gives the seconds to add. */
  step(t, on) { const s = this.was && on && this.last !== null ? Math.min(LONGEST, Math.max(0, (t - this.last) / 1000)) : 0; this.last = t; this.was = on; return s; }
  /** The page went out of sight: what passes until the next picture is not play. */
  away() { this.last = null; this.was = false; }
}
