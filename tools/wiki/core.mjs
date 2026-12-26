// The wiki's workbench: addresses, links and small pieces of text. Everything it says is read from the game's own tables, joined as the game joins them.
import { D, newGame } from '../../tests/load.mjs'; import { WORDS } from './words.mjs';
export { D };
let find; export const g = newGame(), I = D.items, ents = g.world.ents, used = new Set(), flags = [];
/** A sentence or a heading of the wiki's own. All of them are in words.mjs, so that the report can list every one. */
export const w = (key, v = {}) => { const t = WORDS[key]; if (t === undefined) throw new Error('No words for ' + key); used.add(key); return t.replace(/\{(\w+)\}/g, (_, k) => { if (v[k] === undefined || v[k] === '') throw new Error(`${key} needs ${k}`); return v[k]; }); };
export const plain = s => String(s).replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1'), up = s => s[0].toUpperCase() + s.slice(1), low = s => s[0].toLowerCase() + s.slice(1), num = n => (Math.round(n * 100) / 100).toLocaleString('en-GB'), pct = k => num(Math.round(k * 1000) / 10) + '%', uniq = L => [...new Set(L)];
export const list = L => L.length < 2 ? L[0] || '' : `${L.slice(0, -1).join(', ')} and ${L.at(-1)}`;
export const clock = m => { m = (m % 1440 + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

// ---------------------------------------------------------------- addresses: every subject gets one, and the first to ask for a name keeps it
export const slugify = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const RESERVED = ['category', 'search', 'img', 'home'], taken = new Set(RESERVED); export const slugOf = {}, titleOf = {}, late = new Set();
/** Back to an empty shelf, so that the pages can be made again from the start. */
export const reset = () => { for (const o of [slugOf, titleOf]) for (const k in o) delete o[k]; taken.clear(); RESERVED.forEach(s => taken.add(s)); late.clear(); pages.length = flags.length = 0; find = null; };
export const claim = (kind, id, title, tail, spoiler) => { let s = slugify(title); if (taken.has(s)) s += '-' + tail; if (taken.has(s)) throw new Error('Two pages at ' + s); taken.add(s); (slugOf[kind] ||= {})[id] = s; titleOf[s] = title; if (spoiler) late.add(s); return s; };
/** The same address for something that has no page of its own, such as a piece of a set. */
export const alias = (kind, id, slug) => { (slugOf[kind] ||= {})[id] = slug; };
/** A link, as the pages carry it: [[address|words]]. */
export const L = (kind, id, label) => { const s = slugOf[kind]?.[id]; if (!s) throw new Error(`Nothing to link to: ${kind} ${id}`); return `[[${s}|${label ?? titleOf[s]}]]`; };
export const skill = (k, label) => L('skill', k, label ?? k), item = (i, label) => L('item', i, label ?? I[i].name), thing = i => L('item', i, low(I[i].name)), who = (p, label) => slugOf.person[p] ? L('person', p, label ?? g.npcName(p)) : g.npcName(p);
export const coins = n => `${num(n)} coins`, bag = o => Object.entries(o || {}).map(([i, n]) => `${num(n)} ${thing(i)}`).join(', '), xp = o => Object.entries(o || {}).map(([k, n]) => `${num(n)} ${skill(k)} XP`).join(', '), level = (k, l) => `${skill(k)} ${l}`;

// ---------------------------------------------------------------- the pieces a page is made of
/** What the game says when a thing is looked at. */
export const seen = k => { const t = D.examine[k] || D.moreExamine[k]; if (!t) throw new Error('Nothing is said of ' + k); return t; };
export const p = text => { if (!text) throw new Error('An empty line'); return { t: 'p', text }; }, ul = items => ({ t: 'ul', items }), ol = items => ({ t: 'ol', items }), quote = text => ({ t: 'quote', text }), pic = (src, alt, cap) => ({ t: 'img', src, alt, ...(cap ? { cap } : {}) });
export const table = (cols, rows, o = {}) => ({ t: 'table', cols, rows: rows.map(r => r.map(c => c === undefined || c === null || c === '' ? '–' : String(c))), sort: rows.length > 3 && !o.still, ...(o.spoiler ? { spoiler: true } : {}), ...(o.keep ? { keep: true } : {}), ...(o.cap ? { cap: o.cap } : {}) });
export const section = (id, h, blocks, o = {}) => ({ id, h, blocks: blocks.flat().filter(b => b && !(b.items && !b.items.length) && !(b.rows && !b.rows.length)), ...o });
export const icon = i => ({ src: `icons/${i}.webp`, alt: I[i].name, w: 72, h: 72 });
export const pages = [];
export const page = P => { P.slug ||= slugOf[P.kind]?.[P.id]; if (!P.slug) throw new Error(`No address for ${P.type} ${P.id}`); P.title ||= titleOf[P.slug]; if (late.has(P.slug)) P.spoiler = true; P.facts = Object.fromEntries(Object.entries(P.facts || {}).filter(([, v]) => v !== undefined && v !== null && v !== '')); P.sections = (P.sections || []).filter(s => s && s.blocks.length); delete P.kind; pages.push(P); return P; };

// ---------------------------------------------------------------- where things stand
/** Inside the closed town's walls: past its gate, which is the one the story opens last. */
const TG = g.world.byId.town_gate; export const inClosed = e => e.zone === 'oasis' && (/^door_\d/.test(e.id) || ['town_stall', 'great_well', 'cart_town', 'town_hall', 'marwan', 'house_block_35', 'house_block_36'].includes(e.id) || e.kind === 'palm' && g.world.regionAt(e.x, e.z) === 'oasis' && closedBox(e.x, e.z));
const closedBox = (x, z) => { const L = ['town_stall', 'great_well', 'town_hall', 'house_block_35', 'house_block_36'].map(i => g.world.byId[i]).filter(Boolean), xs = L.map(e => e.x), zs = L.map(e => e.z); return x > Math.min(...xs) - 3 && x < Math.max(...xs) + 3 && z > Math.min(...zs) - 3 && z < Math.max(...zs) + 3; };
export const regionOf = e => inClosed(e) ? 'closed' : g.world.regionAt(e.x, e.z) || e.zone;
export const REGIONS = ['masjid', 'town', 'fields', 'port', 'pass', 'oasis', 'forest', 'closed'];
export const region = (r, label) => L('region', r, label);
/** The closed town is only named where a thing is found nowhere else, because its name is a late part of the story. */
export const regionsOf = E => REGIONS.filter((r, n, A) => E.some(e => regionOf(e) === r) && (r !== 'closed' || E.every(e => regionOf(e) === r))).map(r => region(r)).join(', ');

// ---------------------------------------------------------------- the last pass over a page: links in running text, and nothing late outside a fold
const names = () => {
  const N = [], put = (n, s, any) => { if (s && n) N.push([n, s, any]); };
  for (const [k, s] of Object.entries(slugOf.skill)) put(k, s); for (const [k, s] of Object.entries(slugOf.person)) { const n = g.npcName(k) || titleOf[s]; put(n, s); const short = n.replace(/^(Imam|Shaykh|Master|Captain|Factor) /, ''); if (short !== n) put(short, s); }
  for (const [k, s] of Object.entries(slugOf.quest)) if (/ /.test(titleOf[s])) put(titleOf[s], s); for (const [k, s] of Object.entries(slugOf.station)) put(titleOf[s], s, true); for (const s of Object.values(slugOf.node)) put(titleOf[s], s, true);
  const single = /^(stone|frame|beam|stool|shelves|shells|gem|snare|arrows)$/i; for (const [k, s] of Object.entries(slugOf.item)) if (titleOf[s] === I[k].name && !single.test(I[k].name)) put(I[k].name, s, true);
  for (const [n, k, i] of [['the masjid', 'place', 'masjid'], ['the library', 'place', 'library'], ['the guild hall', 'place', 'guild_hall'], ['the caravanserai', 'place', 'caravanserai'], ['the Port lighthouse', 'place', 'lighthouse'], ['Rest House', 'place', 'rest_house'], ['notice board', 'place', 'board'], ['Mountain Pass', 'region', 'pass'], ['the Pass', 'region', 'pass'], ['Deep Forest', 'region', 'forest'], ['Oasis Road', 'region', 'oasis'], ['the Oasis', 'region', 'oasis'], ['the Port', 'region', 'port'], ['the Fields', 'region', 'fields'], ['in Town', 'region', 'town'], ['the Valley Record', 'sys', 'record'], ['Sealed Letters', 'sys', 'letters'], ['Mastery Cloak', 'sys', 'cloaks'], ['Quest Points', 'sys', 'qp'], ['Resolve', 'sys', 'resolve'], ['Regard', 'sys', 'regard'], ['the closed town', 'region', 'closed'], ['the old cistern', 'sys', 'cistern']]) put(n, slugOf[k]?.[i]);
  return N.sort((a, b) => b[0].length - a[0].length);
};
export const lookup = () => { if (find) return find; const N = names(), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), exact = new Map(), loose = new Map(); for (const [n, s, any] of N) { if (!exact.has(n)) exact.set(n, s); if (any && !loose.has(n.toLowerCase())) loose.set(n.toLowerCase(), s); } return find = { re: new RegExp(`\\[\\[[^\\]]+\\]\\]|(?<![\\w'’-])(${N.map(([n, , any]) => any ? esc(n).replace(/[a-zA-Z]/g, c => `[${c.toLowerCase()}${c.toUpperCase()}]`) : esc(n)).join('|')})(?![\\w-])`, 'g'), to: m => exact.get(m) || loose.get(m.toLowerCase()) }; };
/** Words that give a late part of the story away, even where they are no link. */
const LATE = /The Old Cistern|Cistern and ablution|Minaret scaffold|[Cc]losed town|town in the east|Completionist Key|Hisham|old water works|deepest works/;
/** A link on the words themselves; “in Town” is found as two words, and only the second is the link. */
export const tie = (to, m) => m.startsWith('in ') ? `in [[${to}|${m.slice(3)}]]` : `[[${to}|${m}]]`;
export function finish(P) {
  const seen = new Set([P.slug]), F = lookup(), open = (s, spoil) => spoil || P.spoiler ? s : s.replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (m, to, t) => late.has(to) ? t : m);
  const run = (s, spoil) => { s = open(s, spoil); for (const m of s.matchAll(/\[\[([^|\]]+)\|/g)) seen.add(m[1]); return s.replace(F.re, (m, n) => { if (!n) return m; const to = F.to(m); if (!to || seen.has(to) || late.has(to) && !(spoil || P.spoiler)) return m; seen.add(to); return tie(to, m); }); };
  const has = r => { const t = Array.isArray(r) ? r.join(' ') : r; return LATE.test(plain(t)) || t.match(/\[\[([^|\]]+)\|/g)?.some(m => late.has(m.slice(2, -1))); };
  if (P.lead) P.lead = P.lead.map(b => b.text ? { ...b, text: run(b.text) } : b); for (const k in P.facts) P.facts[k] = open(P.facts[k]);
  for (const S of P.sections) {
    const out = []; for (const b of S.blocks) {
      const spoil = S.spoiler || b.spoiler;
      if (b.t === 'table') { const hide = !spoil && !P.spoiler && !b.keep ? b.rows.filter(has) : []; if (hide.length) { const rest = b.rows.filter(r => !has(r)), pics = R => b.icons ? { icons: R.map(r => b.icons[b.rows.indexOf(r)]) } : {}; if (rest.length) out.push({ ...b, ...pics(rest), rows: rest, sort: b.sort && rest.length > 3 }); out.push({ ...b, ...pics(hide), rows: hide, sort: false, spoiler: true }); } else out.push({ ...b, rows: b.rows.map(r => r.map(c => open(c, spoil))) }); }
      else if (b.items) { const hide = !spoil && !P.spoiler ? b.items.filter(has) : []; if (hide.length) { const rest = b.items.filter(r => !has(r)); if (rest.length) out.push({ ...b, items: rest.map(x => run(x)) }); out.push({ ...b, items: hide.map(x => run(x, true)), spoiler: true }); } else out.push({ ...b, items: b.items.map(x => run(x, spoil)) }); }
      else if (b.text) out.push({ ...b, text: run(b.text, spoil) }); else out.push(b);
    } S.blocks = out;
  }
  return P;
}
/** The line a search engine shows: 140 to 155 letters, from the page's own first words. */
export function describe(P, tail) { let s = plain([P.title + '.', ...(P.lead || []).filter(b => b.text).map(b => b.text), tail].join(' ')).replace(/\s+/g, ' ').replace(/["“”]/g, "'"); if (s.length < 140) s += ' ' + w('desc.more'); if (s.length > 155) { s = s.slice(0, 154); const cut = s.lastIndexOf(' '); s = s.slice(0, cut > 139 ? cut : 154).replace(/[\s,;:.—–-]+$/, '') + '…'; } return s; }
