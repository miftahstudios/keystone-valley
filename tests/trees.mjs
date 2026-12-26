// Every tree the page really draws, and whether it can be used: read from the drawing itself, not from the data. Imported by the page (tests/touch.mjs, part `trees`) and by tools/trees.mjs.
export const SPECIES = { a: 'broadleaf', b: 'broadleaf', c: 'broadleaf', d: 'broadleaf', p1: 'pine', p2: 'pine', oak: 'old oak', hard: 'hardwood', palm: 'date palm', palm2: 'date palm' };
/** All trees drawn: { v: the model, x, z, s: its size }. */
export function drawn(scene) {
  const out = new Map(), take = (v, I) => { const m = I.instanceMatrix.array; for (let n = 0; n < (I.userData.all || I.count); n++) { const i = n * 16, s = Math.hypot(m[i], m[i + 1], m[i + 2]); if (s < .01) continue; const x = m[i + 12], z = m[i + 14]; out.set(`${v} ${x.toFixed(2)} ${z.toFixed(2)}`, { v, x, z, s }); } };
  for (const I of scene.nature.group.children) if (I.isInstancedMesh && SPECIES[I.userData.far]) take(I.userData.far, I); return [...out.values()];
}
/** For each: the way to it, whether the F key and a press find something to do there, and whether chopping gives wood. The player needs an axe that is good enough. */
export function audit(kv) {
  const { g, scene, ui } = kv, W = g.world, G = W.grid, start = G.cell(3, 10), seen = new Uint8Array(G.solid.length), q = [start]; seen[start] = 1; for (let i = 0; i < q.length; i++) for (const d of [1, -1, G.w, -G.w]) { const c = q[i] + d; if (c >= 0 && c < seen.length && !seen[c] && !G.solid[c] && Math.abs(G.px(c) - G.px(q[i])) < 1) { seen[c] = 1; q.push(c); } }
  const main = new Set(['tree', 'old_oak', 'hardwood_tree', 'palm', 'olive_tree']), ents = W.ents.filter(e => main.has(e.kind)), rows = [];
  for (const t of drawn(scene)) {
    let best = 1e9, at = null; const R = 3, near = []; for (let x = t.x - R; x <= t.x + R; x += .25) for (let z = t.z - R; z <= t.z + R; z += .25) { const c = G.cell(x, z); if (c < 0 || !seen[c]) continue; const px = G.px(c), pz = G.pz(c), d = Math.hypot(px - t.x, pz - t.z); near.push([d, px, pz]); if (d < best) { best = d; at = [px, pz]; } }
    const e = ents.map(e => [Math.hypot(e.x - t.x, e.z - t.z), e]).sort((a, b) => a[0] - b[0])[0], own = e && e[0] < .75 ? e[1] : null, row = { v: t.v, species: SPECIES[t.v], x: +t.x.toFixed(1), z: +t.z.toFixed(1), zone: W.regionAt(t.x, t.z) || '', gap: at ? +best.toFixed(2) : null, id: own?.id || '', twin: !!own && e[0] > .06, verb: '', f: false, gives: '' };
    if (own && at) {
      const v = g.verbs(own).find(v => v.verb !== 'examine'); row.verb = v?.label || ''; near.sort((a, b) => a[0] - b[0]); const was = [g.p.x, g.p.z]; let ok = null; for (const [d, x, z] of near) { if (d > 2.4) break; g.p.x = x; g.p.z = z; g.walk(); if (!g.near(own)) continue; ok ||= [x, z]; if (ui.nearby()[0] === own) { row.f = true; ok = [x, z]; break; } }
      if (ok) { g.p.x = ok[0]; g.p.z = ok[1]; g.walk(); g.s.resolve = 100; g.s.inv.fill(null); const sum = () => g.s.inv.reduce((n, i) => n + (i ? i[1] : 0), 0); if (row.f) { ui.panel = null; ui.nearest(); } else g.interact(own.id); for (let i = 0; i < 400 && !sum() && !g.fight; i++) g.tick(.1); row.gives = g.fight ? 'a fight first' : g.s.inv.filter(Boolean).map(i => i[0]).join(); g.stop(); g.fight = null; g.foes = []; g.nodes = {}; g.talk = null; } g.p.x = was[0]; g.p.z = was[1]; g.walk();
    } rows.push(row);
  } return rows;
}
