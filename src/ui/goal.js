// The place a click or a tap has just sent the player to, from the press until they are there. It only watches the walk that the game is making: it moves nobody, and the save never hears of it.
export const FADE = .35, BEAT = 1.8; // seconds: how fast it goes once the player has arrived, and one breath
const apart = (a, b, c, d) => Math.hypot(a - c, b - d);
/** 1 at the full of a breath, 0 at the end of it, and evenly between. */
export const breath = t => (1 + Math.cos(t / BEAT * Math.PI * 2)) / 2;
export class Goal {
  /** at: the spot, or null; live: the player is on the way there; show: how much of it is left while it fades. */
  constructor(game) { this.g = game; this.mine = this.at = null; this.live = false; this.show = this.t = 0; }
  /** Right after a press was handed to the game. The mark stands where the walk will end, which is not always where the press was. */
  sent() {
    const p = this.g.p, end = this.g.busy() ? null : p.path.at(-1); this.t = 0; this.show = 1; this.live = !!end; this.mine = end ? { path: p.path, thing: p.target, end } : null; this.at = end ? [...end] : null;
  }
  /** Is this still the walk that was pressed for? The game may have found its way anew, to the same thing or the same spot. */
  same() { const p = this.g.p, M = this.mine, end = p.path.at(-1); return !!end && !p.steer && (p.path === M.path || (M.thing ? p.target === M.thing : !p.target && apart(...end, ...M.end) < .5)); }
  tick(dt) {
    const g = this.g, p = g.p, M = this.mine; this.t += dt;
    if (M && this.same()) { M.path = p.path; M.end = p.path.at(-1); this.live = !g.busy(); this.at = this.live ? [...M.end] : null; this.show = 1; return; }
    if (M) { const there = this.live && !p.path.length && !p.steer && !g.fight && apart(p.x, p.z, ...M.end) < .9; if (!g.onward) this.mine = null; /* held up on the road, the player means to go on */ this.live = false; if (!there) this.at = null; return; }
    if (this.at && (this.show -= dt / FADE) <= 0) this.at = null;
  }
}
