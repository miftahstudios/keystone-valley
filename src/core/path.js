// The walk grid: half-metre cells over the whole world, and A* on it.
export const CELL = 0.5;
export class Grid {
  constructor([x0, z0, x1, z1]) {
    this.x0 = x0; this.z0 = z0; this.w = Math.ceil((x1 - x0) / CELL); this.h = Math.ceil((z1 - z0) / CELL);
    const n = this.w * this.h; this.solid = new Uint8Array(n); this.g = new Float32Array(n); this.from = new Int32Array(n); this.mark = new Uint32Array(n); this.closed = new Uint32Array(n); this.run = 0;
  }
  cx(x) { return Math.floor((x - this.x0) / CELL); } cz(z) { return Math.floor((z - this.z0) / CELL); }
  px(i) { return this.x0 + (i % this.w + 0.5) * CELL; } pz(i) { return this.z0 + (Math.floor(i / this.w) + 0.5) * CELL; }
  cell(x, z) { const i = this.cx(x), j = this.cz(z); return i < 0 || j < 0 || i >= this.w || j >= this.h ? -1 : j * this.w + i; }
  blocked(x, z) { const c = this.cell(x, z); return c < 0 || this.solid[c] === 1; }
  each(x0, z0, x1, z1, fn) {
    for (let j = Math.max(0, this.cz(z0)); j <= Math.min(this.h - 1, this.cz(z1)); j++) for (let i = Math.max(0, this.cx(x0)); i <= Math.min(this.w - 1, this.cx(x1)); i++) fn(j * this.w + i, this.x0 + (i + 0.5) * CELL, this.z0 + (j + 0.5) * CELL);
  }
  fillRect(x0, z0, x1, z1, v = 1) { this.each(x0, z0, x1, z1, (c, x, z) => { if (x > x0 && x < x1 && z > z0 && z < z1) this.solid[c] = v; }); }
  fillCircle(x, z, r, v = 1) { this.each(x - r, z - r, x + r, z + r, (c, a, b) => { if ((a - x) ** 2 + (b - z) ** 2 < r * r) this.solid[c] = v; }); }
  /** Nearest open cell to a point (a spiral search). */
  nearestOpen(x, z, max = 40) {
    const ci = this.cx(x), cj = this.cz(z); let best = -1, bd = 1e9;
    for (let r = 0; r <= max && best < 0; r++) for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
      if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || i < 0 || j < 0 || i >= this.w || j >= this.h) continue;
      const c = j * this.w + i; if (this.solid[c]) continue; const d = (this.px(c) - x) ** 2 + (this.pz(c) - z) ** 2; if (d < bd) { bd = d; best = c; }
    }
    return best;
  }
  /** A* from (x,z) to the first cell where goal(px,pz) holds; h is a lower bound on the metres left.
   *  With no such cell in reach it ends at the reached cell nearest to the goal. Returns { path: [[x,z]...], reached }. */
  find(x, z, goal, h) {
    const s = this.solid[this.cell(x, z)] ? this.nearestOpen(x, z) : this.cell(x, z); if (s < 0) return { path: [], reached: false };
    const run = ++this.run, { w, g, from, mark, closed, solid } = this, heap = [], F = [];
    const push = (c, f) => { let i = heap.length; heap.push(c); F.push(f); while (i) { const p = (i - 1) >> 1; if (F[p] <= f) break; heap[i] = heap[p]; F[i] = F[p]; i = p; } heap[i] = c; F[i] = f; };
    const pop = () => { const t = heap[0], c = heap.pop(), f = F.pop(), n = heap.length; if (n) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= n) break; if (k + 1 < n && F[k + 1] < F[k]) k++; if (F[k] >= f) break; heap[i] = heap[k]; F[i] = F[k]; i = k; } heap[i] = c; F[i] = f; } return t; };
    g[s] = 0; from[s] = -1; mark[s] = run; push(s, h(this.px(s), this.pz(s))); let end = -1, near = s, nd = Infinity;
    while (heap.length) {
      const c = pop(); if (closed[c] === run) continue; closed[c] = run; const X = this.px(c), Z = this.pz(c);
      if (goal(X, Z)) { end = c; break; }
      const hc = h(X, Z); if (hc < nd) { nd = hc; near = c; }
      const i = c % w;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz || i + dx < 0 || i + dx >= w) continue; const n = c + dz * w + dx; if (n < 0 || n >= solid.length || solid[n] || closed[n] === run) continue;
        if (dx && dz && (solid[c + dx] || solid[c + dz * w])) continue;
        const cost = g[c] + (dx && dz ? 0.70710678 : 0.5); if (mark[n] === run && cost >= g[n]) continue;
        g[n] = cost; mark[n] = run; from[n] = c; push(n, cost + h(this.px(n), this.pz(n)));
      }
    }
    const reached = end >= 0; if (!reached) end = near;
    const pts = []; for (let c = end; c >= 0; c = from[c]) pts.push([this.px(c), this.pz(c)]); pts.reverse();
    if (reached && pts.length < 2) return { path: pts, reached }; // the middle of this very cell is close enough, so step to it
    return { path: this.pull([[x, z], ...pts.slice(1)]), reached };
  }
  clear(ax, az, bx, bz) {
    const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.12) || 1, ox = -(bz - az) / (d || 1) * 0.16, oz = (bx - ax) / (d || 1) * 0.16;
    for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (this.blocked(x + ox, z + oz) || this.blocked(x - ox, z - oz)) return false; }
    return true;
  }
  pull(p) { // string-pulling: keep only the corners
    if (p.length < 3) return p.slice(1); const out = []; let a = 0;
    while (a < p.length - 1) { let b = a + 1; for (let k = Math.min(p.length - 1, a + 60); k > a + 1; k--) if (this.clear(...p[a], ...p[k])) { b = k; break; } out.push(p[b]); a = b; }
    return out;
  }
}
