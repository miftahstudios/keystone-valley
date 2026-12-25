// Where a spot of the valley falls on a map, and back again. A map is { cx, cz: the spot in its middle, span: metres across, turn: the way the view faces, round }.
export const RIM = 13, REACH = 15; // how far inside the rim a far marker waits, and how near to it a press counts, in points on the screen
/** On a map `size` points wide: { x, y, out: whether it lies beyond the round map and waits at its rim }. */
export function place(x, z, { cx, cz, span, turn = 0, round = false }, size, rim = RIM) {
  const k = size / span, a = (x - cx) * k, b = (z - cz) * k, cos = Math.cos(turn), sin = Math.sin(turn); let X = a * cos - b * sin, Y = a * sin + b * cos; const d = Math.hypot(X, Y), m = size / 2 - rim, out = round && d > m; if (out) { X *= m / d; Y *= m / d; } return { x: size / 2 + X, y: size / 2 + Y, out };
}
/** The ground under a point of the map. */
export function spot(X, Y, { cx, cz, span, turn = 0 }, size) { const k = span / size, a = (X - size / 2) * k, b = (Y - size / 2) * k, cos = Math.cos(turn), sin = Math.sin(turn); return [cx + a * cos + b * sin, cz - a * sin + b * cos]; }
/** Is this press on the marker? The flag stands up from its spot, so its middle is a little higher. */
export function hit(marker, X, Y, view, size) { if (!marker) return false; const p = place(...marker, view, size); return Math.hypot(p.x + 3 - X, p.y - 6 - Y) < REACH; }
/** The flag itself, its foot on the spot. u: how many of the canvas's points make one on the screen. */
export function drawFlag(c, x, y, u) {
  c.save(); c.translate(x, y); c.scale(u, u); c.lineJoin = c.lineCap = 'round'; const pole = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -15); }, cloth = () => { c.beginPath(); c.moveTo(0, -15.5); c.lineTo(11, -11.5); c.lineTo(0, -7); c.closePath(); };
  c.strokeStyle = '#14100b'; c.lineWidth = 4.6; pole(); c.stroke(); cloth(); c.stroke(); c.strokeStyle = '#fff6d6'; c.lineWidth = 2; pole(); c.stroke(); c.fillStyle = '#1f9d57'; cloth(); c.fill(); c.beginPath(); c.arc(0, 0, 2.2, 0, 7); c.fillStyle = '#fff6d6'; c.fill(); c.restore();
}
/** The place the player is walking to: a gold dot in a gold ring, so that it is not taken for one of the small yellow people. */
export function goalDot(c, x, y, u) { c.save(); c.translate(x, y); c.scale(u, u); for (const [r, f] of [[8, '#14100b'], [6.6, '#ffd873'], [4.9, '#14100b'], [3.9, '#f5b92e']]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = f; c.fill(); } c.restore(); }
