// The drawing hand. Everything is drawn in metres and seen from the south, tilted: the ground is squashed by KZ and
// heights rise by KH. A box shows its top and its south face.
export const KZ = .78, KH = .74;
export const css = (c, a = 1) => { const f = v => Math.round(Math.max(0, Math.min(1, v)) * 255); return a === 1 ? `rgb(${f(c[0])},${f(c[1])},${f(c[2])})` : `rgba(${f(c[0])},${f(c[1])},${f(c[2])},${a})`; };
export const mul = (c, k) => c.map(v => v * k), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lift = (c, t) => mix(c, [1, .96, .84], t);
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const rng = s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
export const C = { wood: hex('#8a6238'), dark: hex('#5b3f26'), pale: hex('#c49a62'), stone: hex('#a9a294'), stoneD: hex('#7f796e'), plaster: hex('#efe4cb'), white: hex('#f7f1e2'), lead: hex('#7d93a3'), lead0: hex('#8f8a78'), brass: hex('#c9a04a'), clay: hex('#b5673e'), iron: hex('#55585e'), leaf: hex('#5f7f3a'), leafD: hex('#46632f'), water: hex('#4f8f9e'), rope: hex('#cbb27c'), fire: hex('#ff9c3a') };

export class Pen {
  constructor(ctx, S) { this.c = ctx; this.S = S; this.ox = 0; this.oz = 0; }
  X(x) { return (x + this.ox) * this.S; } Y(z, h = 0) { return (z + this.oz) * this.S * KZ - h * this.S * KH; }
  at(x, z, fn) { const [a, b] = [this.ox, this.oz]; this.ox += x; this.oz += z; fn(this); this.ox = a; this.oz = b; return this; }
  fill(c, a) { this.c.fillStyle = Array.isArray(c) ? css(c, a) : c; this.c.fill(); return this; }
  line(c, w = .03, a = 1) { this.c.strokeStyle = typeof c === 'string' ? c : css(c, a); this.c.lineWidth = Math.max(.6, w * this.S); this.c.stroke(); return this; }
  poly(pts) { const c = this.c; c.beginPath(); pts.forEach(([x, z, h], i) => i ? c.lineTo(this.X(x), this.Y(z, h)) : c.moveTo(this.X(x), this.Y(z, h))); c.closePath(); return this; }
  path(pts) { const c = this.c; c.beginPath(); pts.forEach(([x, z, h], i) => i ? c.lineTo(this.X(x), this.Y(z, h)) : c.moveTo(this.X(x), this.Y(z, h))); return this; }
  oval(x, z, h, rx, ry = rx * KZ) { this.c.beginPath(); this.c.ellipse(this.X(x), this.Y(z, h), Math.max(.1, rx * this.S), Math.max(.1, ry * this.S), 0, 0, 7); return this; }
  shadow(x, z, rx, rz = rx, a = .2) { const c = this.c; c.beginPath(); c.ellipse(this.X(x + rx * .22), this.Y(z + rz * .1), rx * 1.12 * this.S, rz * KZ * 1.06 * this.S, 0, 0, 7); return this.fill([.12, .1, .16], a); }
  shade(x0, z0, x1, z1, tall, a = .2) { const k = tall * .45; return this.poly([[x0, z1], [x1, z1], [x1 + k, z1 - k * .5], [x1 + k, z0 - k * .5], [x0 + k, z0 - k * .5], [x0, z0]]).fill([.12, .1, .16], a); }
  /** A box: centre, half-sizes, bottom and top. */
  box(x, z, hx, hz, h0, h1, col, o = {}) {
    const c = this.c, X = this.X(x - hx), W = 2 * hx * this.S, t = this.Y(z + hz, h1), b = this.Y(z + hz, h0), k = this.Y(z - hz, h1);
    c.fillStyle = css(o.top || lift(col, .22)); c.fillRect(X, k, W, t - k + .6); c.fillStyle = css(o.front || mul(col, .86)); c.fillRect(X, t, W, b - t);
    if (o.planks) { c.beginPath(); for (let i = 1; i < o.planks; i++) { const y = t + (b - t) * i / o.planks; c.moveTo(X, y); c.lineTo(X + W, y); } this.line(mul(col, .62), .025, .7); }
    if (o.boards) { c.beginPath(); for (let i = 1; i < o.boards; i++) { const q = X + W * i / o.boards; c.moveTo(q, k); c.lineTo(q, b); } this.line(mul(col, .62), .025, .6); }
    if (o.edge !== 0) { c.beginPath(); c.rect(X, k, W, b - k); c.moveTo(X, t); c.lineTo(X + W, t); this.line(mul(col, .5), .025, o.edge ?? .55); } return this;
  }
  /** An upright round thing. */
  cyl(x, z, r, h0, h1, col, o = {}) {
    const c = this.c, X = this.X(x), R = r * this.S, r1 = (o.r1 ?? r) * this.S, t = this.Y(z, h1), b = this.Y(z, h0), g = c.createLinearGradient(X - R, 0, X + R, 0); g.addColorStop(0, css(lift(col, .16))); g.addColorStop(.45, css(col)); g.addColorStop(1, css(mul(col, .66)));
    c.beginPath(); c.moveTo(X - r1, t); c.lineTo(X - R, b); c.ellipse(X, b, R, R * KZ, 0, Math.PI, 0, true); c.lineTo(X + r1, t); c.closePath(); c.fillStyle = g; c.fill();
    if (o.cap !== 0) { c.beginPath(); c.ellipse(X, t, r1, r1 * KZ, 0, 0, 7); c.fillStyle = css(o.top || lift(col, .25)); c.fill(); if (o.edge !== 0) this.line(mul(col, .55), .02, .5); } return this;
  }
  /** A pointed dome standing at height h0. */
  dome(x, z, r, h0, col, o = {}) {
    const c = this.c, X = this.X(x), Y = this.Y(z, h0), R = r * this.S, H = R * (o.tall || 1.12), g = c.createLinearGradient(X - R, Y - H, X + R, Y); g.addColorStop(0, css(lift(col, .45))); g.addColorStop(.4, css(col)); g.addColorStop(1, css(mul(col, .58)));
    c.beginPath(); c.moveTo(X - R, Y); c.bezierCurveTo(X - R * 1.06, Y - H * .55, X - R * .55, Y - H * .86, X, Y - H * 1.12); c.bezierCurveTo(X + R * .55, Y - H * .86, X + R * 1.06, Y - H * .55, X + R, Y); c.ellipse(X, Y, R, R * KZ * .5, 0, 0, Math.PI); c.closePath(); c.fillStyle = g; c.fill(); this.line(mul(col, .5), .025, .5);
    c.beginPath(); for (const k of o.ribs || [-.6, -.22, .22, .6]) { c.moveTo(X + R * k, Y + R * KZ * .5 * Math.sqrt(1 - k * k)); c.quadraticCurveTo(X + R * k * 1.15, Y - H * .7, X, Y - H * 1.1); } this.line(mul(col, .6), .02, .35);
    if (o.finial) { const q = r * .3 * this.S, top = Y - H * 1.1; c.beginPath(); c.moveTo(X, top); c.lineTo(X, top - q); this.line(C.brass, .06); c.beginPath(); c.arc(X, top - q * 1.55, q * .52, -.75, Math.PI + .75); this.line(C.brass, .08); } return this;
  }
  /** A pointed-arch opening on a south face. */
  arch(x, z, h0, w, h, col, a) { const c = this.c, X = this.X(x), b = this.Y(z, h0), t = this.Y(z, h0 + h), W = w / 2 * this.S, m = b + (t - b) * .6; c.beginPath(); c.moveTo(X - W, b); c.lineTo(X - W, m); c.quadraticCurveTo(X - W, t + (m - t) * .35, X, t); c.quadraticCurveTo(X + W, t + (m - t) * .35, X + W, m); c.lineTo(X + W, b); c.closePath(); return this.fill(col, a); }
  blob(x, z, h, r, col) { const c = this.c, X = this.X(x), Y = this.Y(z, h), R = r * this.S, g = c.createRadialGradient(X - R * .35, Y - R * .4, R * .1, X, Y, R); g.addColorStop(0, css(lift(col, .3))); g.addColorStop(.6, css(col)); g.addColorStop(1, css(mul(col, .72))); c.beginPath(); c.arc(X, Y, R, 0, 7); c.fillStyle = g; c.fill(); return this; }
  rod(a, b, col, w = .06) { return this.path([a, b]).line(col, w); }
}
