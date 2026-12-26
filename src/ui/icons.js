// Item pictures, drawn in code and kept as small images.
import { C, css, hex, lift, mul } from '../render/pen.js'; import { rank } from './rank.js';
const cache = new Map();
/** `bare` leaves out the notches of its step on the ladder: it then stands for the kind of thing, not for one of them. */
export function icon(D, id, her = false, bare = false) { const key = bare ? id + ':bare' : her && D.items[id]?.nameHer ? id + ':her' : id;
  if (cache.has(key)) return cache.get(key); const n = 72, cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d', { willReadFrequently: true }); c.scale(n / 36, n / 36); c.lineCap = c.lineJoin = 'round'; const it = D.items[id], col = it.color || [.6, .6, .6];
  c.fillStyle = 'rgba(8,12,18,.28)'; c.beginPath(); c.ellipse(18, 30, 11, 2.6, 0, 0, 7); c.fill(); draw(c, id, it, col, key === id + ':her'); if (!bare) notches(c, rank(D, it)); const u = cv.toDataURL(); cache.set(key, u); return u;
}
/** One notch for each step up the ladder, along the top. */
function notches(c, n) { for (let i = 0; i < n; i++) { c.beginPath(); c.roundRect(1.6 + i * 4.6, 1.2, 3.1, 4.6, 1); c.lineWidth = 1.7; c.strokeStyle = '#10180f'; c.stroke(); c.fillStyle = '#fff3cf'; c.fill(); } }
function draw(c, id, it, col, her) {
  const f = (k, a) => { c.fillStyle = typeof k === 'string' ? k : css(k, a); c.fill(); }, s = (k = mul(col, .45), w = 1.1) => { c.strokeStyle = typeof k === 'string' ? k : css(k); c.lineWidth = w; c.stroke(); }, P = (...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.closePath(); }, O = (x, y, a, b = a, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); }, L = (k, w, ...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); s(k, w); }, B = (x, y, w, h, k = col) => { c.beginPath(); c.roundRect(x, y, w, h, 1.6); f(k); s(mul(k, .5)); };
  const hi = lift(col, .35), lo = mul(col, .7);
  if (/_axe$/.test(id)) { L(C.wood, 3, 12, 30, 21, 8); P(17, 7, 27, 5, 30, 14, 20, 15); f(col); s(); return L(hi, 1.2, 27, 6, 29.4, 13); }
  if (/_pickaxe$/.test(id)) { L(C.wood, 3, 13, 31, 20, 9); c.beginPath(); c.moveTo(7, 15); c.quadraticCurveTo(19, 1, 31, 15); c.quadraticCurveTo(20, 8, 7, 15); f(col); return s(); }
  if (/^raw_(fish|deep)|^cooked_(fish|deep)|^smoked/.test(id)) { P(8, 18, 3, 11, 3, 25); f(lo); s(); O(19, 18, 12, 6.5); f(col); s(); O(18, 20, 9, 3.2); f(hi, .8); O(26, 16.5, 1.1); f('#1c1a18'); if (/^cooked|^smoked/.test(id)) for (const x of [13, 17, 21]) L(mul(col, .5), 1.3, x, 14, x + 2, 22); return; }
  if (/_bar$/.test(id)) { P(6, 25, 10, 15, 28, 13, 31, 23); f(col); s(); P(10, 15, 28, 13, 26, 17, 11, 19); return f(hi); }
  if (/_ore$/.test(id) || ['stone', 'cut_stone', 'clay'].includes(id)) { if (id === 'cut_stone') { B(7, 13, 22, 14); P(7, 14, 11, 9, 32, 9, 29, 14); f(hi); return s(); } const k = /_ore/.test(id) ? hex('#8c8478') : col; P(6, 26, 9, 14, 17, 9, 26, 12, 31, 25, 20, 29); f(k); s(mul(k, .5)); P(9, 14, 17, 9, 18, 17, 11, 20); f(lift(k, .3)); if (/_ore/.test(id)) for (const [x, y] of [[14, 22], [21, 16], [24, 23], [17, 13]]) { O(x, y, 2.1, 1.6); f(col); } return; }
  switch (id) {
    case 'logs': case 'hardwood': case 'oak_timber': case 'old_oak_beam': case 'beam': for (const [x, y] of id === 'beam' || id === 'old_oak_beam' ? [[7, 13]] : [[5, 19], [9, 10]]) { B(x, y, 22, 8.5); O(x + 22, y + 4.2, 3, 4.2); f(lift(col, .45)); s(); O(x + 22, y + 4.2, 1.2, 1.9); s(lo, .8); } return;
    case 'hunting_bow': c.beginPath(); c.moveTo(11, 5); c.quadraticCurveTo(31, 9, 24, 18); c.quadraticCurveTo(31, 27, 11, 31); s(C.dark, 4.4); s(col, 2.8); return L(C.white, 1, 11, 5, 11, 31);
    case 'snare': c.beginPath(); c.moveTo(9, 31); c.lineTo(8, 8); s(C.dark, 4); s(C.wood, 2.6); c.beginPath(); c.moveTo(8, 9); c.quadraticCurveTo(14, 3, 21, 9); s(col, 2.2); c.beginPath(); c.ellipse(21, 19, 7.5, 9.5, 0, 0, 7); s(C.dark, 4); s(col, 2.4); return;
    case 'arrow': for (const x of [-6, 0, 6]) { L(col, 1.8, 10 + x, 29, 24 + x * .6, 8); L(C.white, 3.2, 10 + x, 29, 12.4 + x * .93, 25.4); P(24 + x * .6 + 2, 4.6, 24 + x * .6 + 2.2, 9.6, 24 + x * .6 - 2.4, 8); f(C.iron); } return;
    case 'planks': for (const [x, y] of [[5, 21], [7, 15], [5, 9]]) { B(x, y, 25, 5); L(lo, .8, x + 4, y + 2.5, x + 20, y + 2.5); } return;
    case 'frame': c.beginPath(); c.rect(8, 7, 20, 21); s(C.dark, 5); s(col, 3.2); return L(col, 2.6, 8, 28, 28, 7);
    case 'bread': O(18, 19, 12, 7.5); f(col); s(); for (const x of [12, 17, 22]) L(lift(col, .6), 1.6, x, 15, x + 2.5, 21); return;
    case 'wheat': case 'flax': case 'herbs': case 'herb_bundle': for (let i = -2; i < 3; i++) { L(id === 'herbs' ? C.leaf : lo, 1.5, 18, 30, 18 + i * 4.2, 9 + Math.abs(i) * 2); for (let k = 0; k < 3; k++) { O(18 + i * 4.2 * (1 - k * .16), 9 + Math.abs(i) * 2 + k * 3.4, 1.9, 2.4, i * .3); f(k % 2 ? col : hi); } } if (id === 'herb_bundle') { O(18, 24, 4.6, 3.2); f(C.rope); s(C.dark); } return L(C.rope, 2, 14, 25, 22, 25);
    case 'herb_tea': case 'milk': P(9, 14, 27, 14, 24, 28, 12, 28); f(C.white); s(C.stoneD); c.beginPath(); c.arc(27.5, 19, 4, -1.3, 1.6); s(C.stoneD, 1.6); O(18, 14, 9, 2.8); f(id === 'milk' ? '#fffdf6' : col); s(C.stoneD, .8); if (id !== 'milk') for (const x of [15, 20]) { c.beginPath(); c.moveTo(x, 10); c.quadraticCurveTo(x - 3, 7, x, 4); s('rgba(255,255,255,.7)', 1.2); } return;
    case 'clay_pot': c.beginPath(); c.moveTo(13, 9); c.quadraticCurveTo(4, 19, 12, 29); c.lineTo(24, 29); c.quadraticCurveTo(32, 19, 23, 9); c.closePath(); f(col); s(); O(18, 9, 5.5, 2); f(lo); s(); return L(hi, 1.4, 9.5, 18, 26.5, 18);
    case 'cloth': case 'sailcloth': case 'pelt': case 'woven_rug': B(6, 10, 24, 17); if (id === 'woven_rug') { for (const x of [11, 18, 25]) { P(x, 14, x + 3, 18.5, x, 23, x - 3, 18.5); f(C.brass); } } else for (const y of [15, 20]) L(lo, 1, 7, y, 29, y + 1.5); return;
    case 'bound_book': case 'copied_ledger': case 'copied_almanac': case 'pressed_atlas': B(8, 7, 20, 23); B(10.5, 7, 17, 21, C.white); B(8, 6, 18, 22); if (id === 'copied_almanac') { O(17, 18, 3.4); f(C.brass); } if (id === 'pressed_atlas') { L(C.brass, 1.4, 12, 22, 22, 14); L(C.brass, 1.4, 12, 14, 22, 22); } if (id === 'copied_ledger') for (const y of [16, 20]) L(C.brass, 1.4, 12, y, 22, y); return L(C.brass, 1.4, 12, 11, 22, 11);
    case 'nails': for (const [x, r] of [[11, -.2], [18, .1], [25, .25]]) { c.save(); c.translate(x, 18); c.rotate(r); P(-1.4, -9, 1.4, -9, .4, 11, -.4, 11); f(col); O(0, -9, 3.4, 1.4); f(hi); s(); c.restore(); } return;
    case 'folded_hinge': case 'iron_fittings': c.beginPath(); c.arc(13, 14, 5, 0, 7); s(col, 3); B(18, 12, 13, 4.5); B(8, 23, 22, 4.5); for (const x of [11, 18, 26]) { O(x, 25.2, 1.1); f('#26282c'); } return;
    case 'gem': case 'cut_gem': case 'turquoise': case 'onyx': case 'agate': P(18, 29, 6, 15, 11, 8, 25, 8, 30, 15); f(col); s(); P(6, 15, 11, 8, 25, 8, 30, 15); f(hi); P(13, 15, 18, 29, 23, 15); f(lift(col, .15)); return;
    case 'key_gold': case 'key_brass': case 'masjid_key': case 'house_key': c.beginPath(); c.arc(12, 13, 5, 0, 7); s(col, 3); L(col, 3, 16, 17, 28, 29); return L(col, 2.4, 24, 25, 27, 22, 27.5, 28.5, 30, 26);
    case 'olives': for (const [x, y] of [[12, 19], [20, 14], [22, 23]]) { O(x, y, 4.4, 5.2, .5); f(col); s(); O(x - 1.2, y - 1.8, 1, 1.5, .5); f(hi); } return L(C.leaf, 1.6, 8, 10, 28, 8);
    case 'honey': P(10, 12, 26, 12, 28, 28, 8, 28); f(col); s(); B(9, 8, 18, 4.5, C.dark); return L(hi, 1.8, 12, 16, 11.5, 25);
    case 'sketch_map': case 'route_map': case 'valley_chart': P(5, 10, 14, 7, 22, 10, 31, 7, 31, 26, 22, 29, 14, 26, 5, 29); f(col); s(); L(lo, .9, 14, 7, 14, 26); L(lo, .9, 22, 10, 22, 29); return L('#a3352a', 1.6, 8, 24, 13, 18, 20, 20, 27, 12);
    case 'valley_lantern': L(C.iron, 1.8, 13, 9, 18, 5, 23, 9); B(10, 9, 16, 3, col); B(11.5, 12, 13, 13, hex('#ffe3a0')); for (const x of [12, 18, 24]) L(col, 1.6, x, 12, x, 25); return B(9, 25, 18, 4, col);
    case 'port_compass': O(18, 18, 12); f(C.brass); s(); O(18, 18, 9); f(C.white); P(18, 10, 20.5, 18, 15.5, 18); f('#b04a30'); P(18, 26, 20.5, 18, 15.5, 18); return f(col);
    case 'pass_pin': c.beginPath(); c.arc(18, 17, 9, .5, 5.8); s(col, 3.6); O(25.5, 13, 2.4); f(col); s(); O(25.5, 21.5, 2.4); f(col); s(); return L(hi, 2, 8, 30, 27, 8);
    case 'oasis_flask': B(15, 4, 6, 5, C.dark); O(18, 20, 10.5, 10.5); f(col); s(); O(18, 20, 6.5); s(hi, 1.2); return L(C.rope, 1.6, 9, 14, 15, 8);
    case 'forest_charm': O(18, 18, 11); f(col); s(); L(hi, 1.8, 18, 27, 18, 18); for (const [x, y] of [[18, 12], [13.5, 15.5], [22.5, 15.5]]) { O(x, y, 3.6); f(hi); } return;
    case 'brass_lamp_stand': B(12, 27, 12, 3, col); L(col, 3, 18, 27, 18, 14); O(18, 13, 7, 3.2); f(col); s(); P(18, 3, 21, 10, 15, 10); return f('#ffcf7a');
    case 'harbour_model': P(5, 22, 31, 22, 26, 29, 10, 29); f(col); s(); L(C.dark, 1.8, 18, 22, 18, 5); P(19.5, 6, 29, 20, 19.5, 20); f(C.white); return s(C.stoneD);
    case 'stone_case': B(5, 9, 26, 19, C.dark); for (const [x, y, k] of [[11, 15, '#8c8478'], [18, 15, '#c2b59b'], [25, 15, '#6d7680'], [11, 23, '#a8683f'], [18, 23, '#3fb3b0'], [25, 23, '#5c5a66']]) { O(x, y, 2.9, 2.5); f(k); s('rgba(0,0,0,.4)', .7); } return;
    case 'sand_glass': P(11, 8, 25, 8, 19, 18, 25, 28, 11, 28, 17, 18); f('#dbe8e6'); s(C.stoneD); P(18, 20, 23.5, 28, 12.5, 28); f(col); B(8, 5, 20, 3.4, C.wood); return B(8, 27.6, 20, 3.4, C.wood);
    case 'oak_relief': B(6, 6, 24, 24); B(9, 9, 18, 18, lo); L(hi, 2.4, 18, 26, 18, 18); for (const [x, y] of [[18, 13], [13.5, 16.5], [22.5, 16.5]]) { O(x, y, 3.8); f(hi); } return;
    case 'lattice_panel': B(6, 6, 24, 24); for (let i = 0; i < 4; i++) { L(lo, 1.4, 8, 8 + i * 6.6, 28 - i * 6.6, 28); L(lo, 1.4, 8 + i * 6.6, 8, 28, 28 - i * 6.6); L(lo, 1.4, 8, 28 - i * 6.6, 28 - i * 6.6, 8); L(lo, 1.4, 8 + i * 6.6, 28, 28, 8 + i * 6.6); } return;
    case 'trade_bale': B(6, 10, 24, 18); for (const x of [13, 23]) L(C.rope, 2, x, 10, x, 28); O(18, 19, 3.4); f('#a3352a'); return s();
    case 'weaver_comb': B(6, 9, 24, 7); for (let i = 0; i < 8; i++) L(col, 1.6, 7.6 + i * 3, 16, 7.6 + i * 3, 28); return;
    case 'copy_satchel': c.beginPath(); c.arc(18, 14, 9, Math.PI, 0); s(lo, 2); B(6, 13, 24, 16); P(6, 13, 30, 13, 26, 21, 10, 21); f(hi); s(); return B(16, 19, 4, 4, C.brass);
    case 'builders_level': B(4, 14, 28, 9); O(18, 18.5, 6, 2.6); f('#cfe6b8'); s(); O(19, 18, 1.9, 1.6); return f(C.white);
    case 'dates': for (const [x, y] of [[13, 15], [21, 14], [17, 22], [25, 22]]) { O(x, y, 4.2, 5.6, .4); f(col); s(); O(x - 1, y - 2, 1, 1.6, .4); f(hi); } return;
    case 'raw_hare': case 'cooked_hare': c.beginPath(); c.moveTo(29, 9); c.quadraticCurveTo(34, 20, 22, 25); c.quadraticCurveTo(14, 28, 11, 22); c.quadraticCurveTo(10, 14, 18, 9); c.quadraticCurveTo(25, 4, 29, 9); f(col); s(); O(22, 15, 5.5, 3.4, -.5); f(hi); L(C.white, 3, 12.5, 23.5, 6, 29); for (const [x, y] of [[4.6, 28], [7.4, 30.6]]) { O(x, y, 2); f(C.white); } return;
    case 'raw_fowl': case 'cooked_fowl': O(19, 20, 12, 8.6); f(col); s(); O(16, 16.5, 6, 3.4, -.3); f(hi); c.beginPath(); c.ellipse(24, 21, 6, 4, .5, 0, 7); f(mul(col, .88)); s(); for (const [x, y] of [[29, 25], [26, 28]]) { L(C.white, 2.4, x - 1.5, y - 1.5, x + 4, y + 2.5); O(x + 4, y + 2.6, 1.9); f(C.white); } return;
    case 'raw_meat': case 'cooked_meat': O(19, 18, 10.5, 8, -.3); f(col); s(); O(21, 17, 5, 3.6, -.3); f(hi); return L(C.white, 3.4, 6, 27, 11, 23);
    case 'wool': for (const [x, y, r] of [[12, 19, 6], [19, 15, 7], [25, 20, 6], [18, 23, 6]]) { O(x, y, r); f(col); s(lo, .8); } return;
    case 'birds_nest': O(18, 21, 13, 7); f(col); s(); O(18, 19, 9, 4); f(lo); for (const x of [14, 18.5, 23]) { O(x, 17.5, 2.6, 3.4); f('#cfe0dc'); } return;
    case 'khadijah_box': B(6, 15, 24, 14); B(5, 10, 26, 6, lift(col, .2)); for (const x of [10, 18, 26]) { P(x - 2.5, 22, x, 19, x + 2.5, 22, x, 25); f('#efe6d2'); } return;
    case 'missing_quire': B(8, 7, 20, 23); L(lo, 1.2, 12, 13, 24, 13); L(lo, 1.2, 12, 23, 24, 23); return L('#7a5a34', 2, 8, 18, 28, 18);
    case 'nura_plane': B(5, 18, 26, 9); P(15, 18, 20, 8, 23, 9, 20, 18); f('#aeb6ba'); s(); O(9, 15, 3.4); f(lo); return s();
    case 'caravan_bell': P(13, 9, 23, 9, 27, 26, 9, 26); f(col); s(); O(18, 28, 2.6); f(lo); s(); L(lo, 1.6, 21, 13, 19, 18, 22, 24); return L(css(col), 2.6, 15, 9, 15, 5, 21, 5, 21, 9);
    case 'tariq_axehead': P(7, 12, 17, 12, 30, 7, 30, 28, 17, 22, 7, 22); f(col); s(); O(12, 17, 2.4); return f(lo);
    case 'journey_lamp': P(12, 12, 24, 12, 27, 25, 9, 25); f('#ffe39a'); s(); B(8, 25, 20, 4); P(11, 12, 18, 5, 25, 12); f(col); s(); return L(css(col), 2, 18, 13, 18, 25);
    case 'lamp_oil': case 'cist_ewer': P(15, 6, 21, 6, 21, 11, 26, 18, 26, 27, 22, 30, 14, 30, 10, 27, 10, 18, 15, 11); f(col); s(); return id === 'lamp_oil' ? B(15, 4, 6, 4, C.dark) : L(css(col), 2.4, 26, 17, 31, 13, 30, 23);
    case 'pit_prop': for (const x of [10, 21]) B(x, 5, 5, 26, C.wood); return B(6, 5, 24, 4, C.dark);
    case 'cist_plumb': L(css(C.rope), 1.6, 18, 3, 18, 14); P(12, 14, 24, 14, 24, 20, 18, 31, 12, 20); f(col); return s();
    case 'cist_plan': B(6, 9, 24, 18); L(lo, 1.4, 9, 14, 20, 14, 20, 23, 27, 23); return L(lo, 1.4, 12, 14, 12, 23);
    case 'cist_weights': for (const [x, y, r] of [[11, 22, 7], [22, 23, 5.5], [29, 25, 3.5]]) { O(x, y, r); f(col); s(); } return;
    case 'cist_herbs': case 'cist_seedjar': for (const x of id === 'cist_herbs' ? [5, 14, 23] : [12]) { const w = id === 'cist_herbs' ? 8 : 13; B(x, 13, w, 16); B(x + 1, 9, w - 2, 4, C.dark); } return;
    case 'cist_drawknife': B(8, 14, 20, 6); L(css(C.wood), 3.6, 7, 15, 7, 25); return L(css(C.wood), 3.6, 29, 15, 29, 25);
    case 'lime_plaster': P(6, 28, 12, 14, 18, 10, 25, 15, 31, 28); f(col); return s(C.stoneD);
    case 'shells': for (const [x, y, r] of [[12, 20, 7], [24, 22, 5.5]]) { c.beginPath(); c.arc(x, y + 4, r, Math.PI, 0); c.lineTo(x, y + 7); c.closePath(); f(col); s(); for (const k of [-.6, 0, .6]) L(lo, .8, x, y + 6, x + k * r, y - r * .5 + 4); } return;
    case 'garden_basket': for (const [x, y, r, k] of [[12, 14, 4.6, '#b8472f'], [18, 11.5, 5, '#6f9a3e'], [24.5, 14, 4.6, '#d79a35']]) { O(x, y, r); f(k); s('#3a2a1c'); } P(6, 16, 30, 16, 26.5, 29, 9.5, 29); f(col); s(); for (const y of [20, 24.5]) L(lo, 1.4, 7.5, y, 28.5, y); for (const x of [13, 18, 23]) L(lo, 1.2, x, 17, x, 28.5); return;
    case 'road_meal': B(8, 13, 20, 15, C.rope); L(C.dark, 1.6, 8, 20, 28, 20); return L(C.dark, 1.6, 18, 13, 18, 28);
    case 'wood_bed': B(6, 12, 24, 14, C.wood); B(8, 14, 20, 9, hex('#4f7a55')); return B(8, 13, 6, 10, C.white);
    case 'wood_table': case 'wood_stool': B(6, 13, 24, 5); L(C.dark, 3, 10, 19, 10, 28); return L(C.dark, 3, 26, 19, 26, 28);
    case 'wardrobe': case 'wood_shelves': case 'kitchen_dresser': B(8, 6, 20, 24); for (const y of [13, 21]) L(C.dark, 1.6, 9, y, 27, y); for (const x of [12, 16, 21]) L(css(C.brass), 2.4, x, 8.5, x, 12); return;
  }
  if (it.slot === 'cape') { P(12, 6, 24, 6, 30, 30, 6, 30); f(col); s(); return L(it.trim || C.brass, it.trim ? 3 : 1.8, ...(it.trim ? [7, 28, 29, 28] : [12, 7, 24, 7])); }
  if (it.fit) { const t = it.top, over = it.cut; if (it.slot === 'head') { if (over.hat === 'band') { c.beginPath(); c.ellipse(18, 18, 13, 6, 0, 0, 7); s(col, 5); return L(col, 4, 29, 20, 32, 29); } if (over.hat === 'brim') { c.beginPath(); c.ellipse(18, 24, 15, 4.5, 0, 0, 7); f(col); s(); } c.beginPath(); c.arc(18, 22, 9.5, Math.PI, 0); c.closePath(); f(col); s(); if (over.hat === 'wrap') { for (const y of [22, 17.5, 14]) L(y === 17.5 ? lo : col, 4, y / 2 - 2, y, 38 - y / 2, y - 1.5); return; } return L(t, 3, 9, 21, 27, 21); }
    if (it.slot === 'body') { P(11, 7, 15, 9, 21, 9, 25, 7, 33, 17, 29, 21, 26, 17, 26, 32, 10, 32, 10, 17, 7, 21, 3, 17); f(col); s(); if (over.over === 'vest') { P(11, 8, 16, 9, 15, 26, 10, 26); f(t); P(25, 8, 20, 9, 21, 26, 26, 26); return f(t); } if (over.over === 'apron') { P(14, 12, 22, 12, 24, 30, 12, 30); return f(t); } return L(t, 4, 10, 21, 26, 21); } }
  if (it.slot === 'head') { c.beginPath(); c.arc(18, 19, 10, Math.PI, 0); c.lineTo(28, 25); c.lineTo(8, 25); c.closePath(); f(col); s(); return L(hi, 1.6, 9, 21, 27, 21); }
  if (it.slot === 'body') { P(11, 7, 15, 9, 21, 9, 25, 7, 32, 13, 28, 18, 26, 16, 26, 30, 10, 30, 10, 16, 8, 18, 4, 13); f(col); s(); return L(hi, 1.2, 18, 10, 18, 29); }
  if (it.slot === 'legs' && her) { P(12, 6, 24, 6, 31, 30, 5, 30); f(col); s(); L(lo, 1, 15, 8, 12, 29); L(lo, 1, 21, 8, 24, 29); return L(hi, 1.6, 7, 28, 29, 28); }
  if (it.slot === 'legs') { P(10, 6, 26, 6, 28, 30, 20, 30, 18, 15, 16, 30, 8, 30); f(col); return s(); }
  if (it.slot === 'hands') { for (const x of [11, 24]) { B(x - 5, 10, 10, 13); B(x - 6, 21, 12, 6, lo); } return; }
  if (it.slot === 'feet') { for (const x of [6, 18]) { P(x, 9, x + 7, 9, x + 7, 20, x + 13, 24, x + 13, 28, x, 28); f(col); s(); } return; }
  if (it.slot === 'shield') { O(18, 18, 12.5); f(col); s(undefined, 1.6); O(18, 18, 9); s(hi, 1.2); O(18, 18, 3); return f(C.brass); }
  if (it.slot === 'weapon') { const st = /staff/.test(id); L(mul(col, .5), st ? 4.4 : 7, 8, 30, 27, 6); L(col, st ? 2.8 : 5, 8, 30, 27, 6); return st && id !== 'wooden_staff' ? L(C.iron, 3.4, 25, 8.5, 27, 6) : 0; }
  if (it.slot === 'ring') { c.beginPath(); c.arc(18, 21, 8, 0, 7); s(col, 3.4); if (/turq|onyx|agate/.test(id)) { O(18, 12, 3.8); f(/turq/.test(id) ? '#3fb3b0' : /onyx/.test(id) ? '#22222a' : '#b5562f'); s(col); } return; }
  if (it.slot === 'neck') { c.beginPath(); c.arc(18, 11, 11, .2, 2.95); s(col, 2.4); O(18, 24, 3.4); f(col); return s(); }
  O(18, 19, 10); f(col); s();
}
