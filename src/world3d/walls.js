// The three ways to see the walls. A way of looking and nothing else: the rules, the paths, the doors and the people never hear of it.
export const VIEWS = ['Full walls', 'Half walls', 'No walls'], [FULL, HALF, NONE] = [0, 1, 2];
/** How much of a wall is left when a room is opened from above, in metres over its floor. It has always been so. */
export const OPEN = room => room === 'hall' ? 1.9 : room === 'in_S' ? 1.75 : 1.35;
/** Where the walls end in this view, when with full walls they would end at `open`. Without walls it is under their feet. */
export const wallTop = (view, open) => view === NONE ? -9 : view === HALF ? open / 2 : open;
const THICK = .5, TALL = 4.4;
/** The building that stands between the camera and the traveller, the nearest to the traveller if there are more, or null. `was` is the one that is open now: it closes a little later than it opens, so that nothing flickers at its edge. */
export function between(eye, me, rooms, was = null, shut = () => false, ground = () => 0) {
  let best = null, at = -1; for (const id in rooms) { if (shut(id)) continue; const r = rooms[id].rect, m = THICK + (id === was ? .8 : 0), y = ground((r[0] + r[2]) / 2, (r[1] + r[3]) / 2), lo = [r[0] - m, y, r[1] - m], hi = [r[2] + m, y + (id === 'hall' ? 5.2 : TALL), r[3] + m]; let a = 0, b = 1; for (let i = 0; i < 3; i++) { const d = me[i] - eye[i] || 1e-9, p = (lo[i] - eye[i]) / d, q = (hi[i] - eye[i]) / d; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } if (a <= b && b > at) { at = b; best = id; } } return best;
}
