// The ride in: a scripted opening, once for each new game. Where everyone is and where the camera stands at any moment is worked out from that moment alone, so it is the same ride on every computer. No drawing here, and nothing here changes the game.
import { smooth } from './world.js';
const lerp = (a, b, t) => a + (b - a) * t, ease = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, NORTH = -Math.PI / 2, AXLE = .35, SEAT = .95, LAND = 1.55, SHAFT = 2.25, HEAD = 3.05, BESIDE = .8;
export class Arrival {
  /** `home` is where the game starts, `clock` the hour it starts at. */
  constructor(P, gender, home, clock) {
    this.P = P; this.home = home; this.clock = clock; this.driver = P.driver[gender === 'boy' ? 'boy' : 'girl']; const p = this.p = smooth(P.path, .25), s = this.s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const turn = p.findIndex(q => q[0] < 6); this.d0 = s[p.findIndex(q => q[0] <= P.from)]; this.d1 = s[p.findIndex((q, i) => i > turn && q[1] <= P.stop)]; this.run = (this.d1 - this.d0 - P.speed * P.brake / 2) / P.speed; this.stop = this.run + P.brake; this.secs = this.stop + P.ends;
    this.after = this.stop + P.goes + P.start_off / 2 + (s.at(-1) - HEAD - this.d1) / P.leaves - this.secs; // how long the caravan is still on its way when the game has begun
  }
  /** The place on the path this far along it. */
  at(d) { const s = this.s, p = this.p; d = Math.max(0, Math.min(s.at(-1), d)); let a = 0, b = s.length - 1; while (b - a > 1) { const m = a + b >> 1; if (s[m] <= d) a = m; else b = m; } const t = (d - s[a]) / (s[b] - s[a] || 1); return [lerp(p[a][0], p[b][0], t), lerp(p[a][1], p[b][1], t)]; }
  way(a, b) { const p = this.at(a), q = this.at(b); return Math.atan2(q[1] - p[1], q[0] - p[0]); }
  /** How far the cart has come, and how fast it goes. */
  gone(t) {
    const P = this.P; if (t <= this.run) return [this.d0 + P.speed * t, P.speed]; if (t < this.stop) { const q = t - this.run; return [this.d0 + P.speed * (this.run + q - q * q / P.brake / 2), P.speed * (1 - q / P.brake)]; }
    const q = t - this.stop - P.goes, k = P.start_off; if (q <= 0) return [this.d1, 0]; return q < k ? [this.d1 + P.leaves * q * q / k / 2, P.leaves * q / k] : [this.d1 + P.leaves * (q - k / 2), P.leaves];
  }
  cart(t) { const [d, v] = this.gone(t), a = this.at(d), dir = this.way(d, d + AXLE + SHAFT); return { d, v, dir, x: a[0] + Math.cos(dir) * AXLE, z: a[1] + Math.sin(dir) * AXLE }; }
  shot(t) { const S = this.P.shots; let from = 0; for (const o of S) { const till = o.until ?? this.secs; if (t < till || o === S.at(-1)) return [o, from, till]; from = till; } }
  /** Everything there is to draw at this moment. `up` and `sit` run from 1 on the cart to 0 on the ground. */
  now(t) {
    const P = this.P, cart = this.cart(t), { d, v, dir } = cart, b = this.at(d + AXLE + SHAFT), e = this.at(d + AXLE + HEAD), ed = this.way(d + AXLE + SHAFT, d + AXLE + HEAD + .6), q = t - this.stop, back = r => [cart.x - Math.cos(dir) * r, cart.z - Math.sin(dir) * r], [shot, from, till] = this.shot(t);
    let me; if (q < P.down[1]) { const k = ease(...P.down, q), [x, z] = back(lerp(SEAT, LAND, k)); me = { x, z, dir: dir + Math.PI, v: 0, sit: 1 - k, up: 1 - k * k }; }
    else { const c = this.cart(this.stop), a = [c.x - Math.cos(c.dir) * LAND, c.z - Math.sin(c.dir) * LAND], h = this.home, T = P.walk, k = ease(...T, q), n = (q - T[0]) / (T[1] - T[0]), on = n > 0 && n < 1, far = Math.hypot(h[0] - a[0], h[1] - a[1]); me = { x: lerp(a[0], h[0], k), z: lerp(a[1], h[1], k), dir: n <= 0 ? c.dir + Math.PI : n < .85 ? Math.atan2(h[1] - a[1], h[0] - a[0]) : NORTH, v: on ? 6 * n * (1 - n) * far / (T[1] - T[0]) : 0, sit: 0, up: 0 }; }
    return { t, shot: shot.id, over: t >= this.secs, gone: t >= this.secs + this.after, clock: t >= this.secs ? this.clock : lerp(...shot.light, (t - from) / (till - from)), cart, beast: { x: b[0], z: b[1], dir: this.way(d + AXLE + SHAFT - .4, d + AXLE + SHAFT + .5), v }, driver: { x: e[0] + Math.sin(ed) * BESIDE, z: e[1] - Math.cos(ed) * BESIDE, dir: ed, v }, me };
  }
  /** Where the camera stands: about a point `at`, `h` over the ground. `home` is the view the game will have, so the last shot ends in it. Tall: a phone held upright. Still: for someone who asked for less motion, one fixed view for each shot. */
  cam(t, home, { tall = 0, still = false } = {}) {
    const [S, from, till] = this.shot(t), P = this.P, last = S === P.shots.at(-1), q = t - this.stop, end = last ? this.stop : till, u = still ? .5 : Math.max(0, Math.min(1, (t - from) / (end - from))), when = still ? last ? this.stop : (from + till) / 2 : t, far = (tall ? S.tall : 1) * (still && S.about === 'cart' ? 1.7 : 1), o = {}; for (const k of ['yaw', 'pitch', 'dist', 'h']) o[k] = lerp(S.from[k], S.to[k], u); o.dist *= far;
    if (S.about === 'place') { const [a, b] = tall && S.tallAt || S.at; o.at = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; } else if (S.about === 'cart') { const c = this.cart(when), w = this.way(c.d - 5, c.d + 5); o.at = [c.x, c.z]; o.yaw += Math.atan2(-Math.cos(w), -Math.sin(w)); } else { const m = this.now(when).me; o.at = [m.x, m.z]; }
    if (last) { const k = still ? +(q > P.walk[1]) : ease(...P.settle, q); if (k >= 1) return { ...home, at: [...this.home] }; for (const n of ['yaw', 'pitch', 'dist', 'h']) o[n] = lerp(o[n], home[n], k); } return o;
  }
}
export const arrivalRules = {
  /** The ride of a game that has just been started, the first time it is asked for; null ever after, and for every save that has been opened. */
  rideIn() { if (!this.fresh || this.s.flags.ride_in) return null; this.s.flags.ride_in = true; return new Arrival(this.D.arrival, this.s.look.gender, [this.p.x, this.p.z], this.s.clock); },
};
