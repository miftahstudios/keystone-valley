// The whole wiki, from the game's data to finished page records. Nothing here is drawn and nothing is written to disk: see ../wiki-export.mjs.
import { D, g, I, ents, w, used, flags, claim, alias, slugOf, titleOf, late, pages, finish, describe, plain, up, lookup, reset, REGIONS, L } from './core.mjs';
import { WORDS, PENDING } from './words.mjs'; import fs from 'node:fs';
import { TWENTY, STATION, NODE, stationName, nodeName, buildSkills, buildStations, buildNodes } from './skills.mjs';
import { LATE, ACT, buildQuests } from './quests.mjs'; import { singles, isLate, TIERS, GROUPS, groupTitle, buildItems, buildSets, nowhere } from './items.mjs';
import { PEOPLE, LATEP, titled, buildPeople } from './people.mjs'; import { PLACES, HALLS, REGION_TITLE, buildRegions, buildPlaces } from './places.mjs'; import { SYSTEMS, nameOf, buildSystems } from './systems.mjs'; import { INDEX, indexTitle, buildGuides, buildIndexes, home } from './guides.mjs';

/** Every address, given out once and in this order, so that the plain name goes to whatever a reader is most likely to mean by it. */
function addresses() {
  for (const k of TWENTY) claim('skill', k, k, 'skill'); for (const r of ['valley', ...REGIONS]) claim('region', r, REGION_TITLE(r), 'region', r === 'closed');
  for (const k of Object.keys(INDEX)) claim('index', k, indexTitle(k), 'list'); for (const [id, t] of [['start', 'title.start'], ['controls', 'title.controls'], ['combat', 'title.combat']]) claim('guide', id, w(t), 'guide');
  for (const X of SYSTEMS) claim('sys', X.id, nameOf(X), 'system', X.late); for (const P of PLACES) claim('place', P.id, up(P.name()), 'place', P.late); for (const [h, H] of HALLS) claim('place', 'hall_' + h, H.name, 'hall');
  for (const k of PEOPLE) claim('person', k, titled(k), 'person', LATEP.includes(k)); for (const q of [...D.questOrder, ...D.miniOrder]) claim('quest', q, D.quests[q].name, 'quest', LATE.has(q));
  for (const s of Object.values(D.clothes.sets)) claim('set', s.id, s.name, 'set'); for (const t of TIERS) claim('set', 'armour_' + t.id, `${t.name} armour`, 'armour');
  for (const at of [...Object.keys(STATION), 'oven', 'study_desk']) claim('station', at, stationName(at), 'station'); for (const k of Object.keys(NODE)) claim('node', k, nodeName(k), 'place'); claim('node', 'plot', ents.find(e => e.kind === 'plot').name, 'place');
  for (const i of singles) if (i.id === 'key_gold') alias('item', i.id, slugOf.sys.key); else claim('item', i.id, i.name, 'item', isLate(i)); alias('item', 'key_brass', slugOf.sys.key);
  for (const s of Object.values(D.clothes.sets)) for (const p of Object.values(s.pieces)) alias('item', p, slugOf.set[s.id]); for (const t of TIERS) for (const i of t.pieces) alias('item', i.id, slugOf.set['armour_' + t.id]);
}

/** The boxes of links at the foot of related pages: a title, and rows of [heading, links]. Late things go in rows of their own, behind a fold. */
function navboxes() {
  const N = {}, link = s => `[[${s}|${titleOf[s]}]]`, split = (id, title, rows) => { const out = []; for (const [h, S] of rows) { const open = S.filter(s => !late.has(s)), hid = S.filter(s => late.has(s)); if (open.length) out.push({ h, links: open.map(link) }); if (hid.length) out.push({ h, links: hid.map(link), spoiler: true }); } N[id] = { title, rows: out }; };
  const at = kind => Object.entries(slugOf[kind]), idx = k => link(slugOf.index[k]);
  const hall = Object.values(D.halls.halls), others = TWENTY.filter(k => !hall.some(h => h.skills.includes(k))); split('skills', idx('skills'), [...hall.map(h => [h.name, h.skills.map(k => slugOf.skill[k])]), [w('nav.others'), others.map(k => slugOf.skill[k])]]);
  split('quests', idx('quests'), [...D.acts.acts.map(a => [a.n >= 4 ? w('nav.act', { n: a.n }) : w('act', { n: a.n, name: a.name }), a.quests.map(q => slugOf.quest[q])]), [w('h.mini'), D.miniOrder.map(q => slugOf.quest[q])]]);
  split('regions', idx('regions'), [[w('nav.valley'), ['valley', 'masjid', 'town', 'fields'].map(r => slugOf.region[r])], [w('nav.beyond'), ['port', 'pass', 'oasis', 'forest', 'closed'].map(r => slugOf.region[r])]]);
  split('places', idx('places'), [[w('nav.places'), PLACES.filter(P => !P.shopId).map(P => slugOf.place[P.id])], [w('h.shops'), PLACES.filter(P => P.shopId).map(P => slugOf.place[P.id])], [w('nav.halls'), HALLS.map(([h]) => slugOf.place['hall_' + h])]]);
  split('people', idx('people'), [[w('index.people'), PEOPLE.map(k => slugOf.person[k])]]);
  for (const k of Object.keys(GROUPS)) split('items-' + k, idx(k === 'weapons' ? k : 'items-' + k), [[groupTitle(k), pages.filter(p => p.type === 'item' && p.cats[0] === k).map(p => p.slug)], [w('nav.more'), Object.keys(GROUPS).filter(x => x !== k).map(x => slugOf.index[x === 'weapons' ? x : 'items-' + x])]]);
  const C = Object.values(D.clothes.sets), sets = k => C.filter(s => s.kind === k).map(s => slugOf.set[s.id]); split('clothing', idx('clothing'), [[w('h.workclothes'), sets('work')], [w('h.roadclothes'), sets('road')], [w('h.tradeclothes'), sets('garb')]]); split('armour', idx('armour'), [[w('index.armour'), TIERS.map(t => slugOf.set['armour_' + t.id])]]);
  split('stations', idx('stations'), [[w('index.stations'), at('station').map(x => x[1])]]); const by = {}; for (const [k, s] of at('node')) (by[NODE[k]?.skill || 'Farming'] ||= []).push(s); split('gathering', idx('gathering'), Object.entries(by));
  const kinds = { h1: ['housing', 'stages', 'qp', 'key', 'resolve', 'running', 'calendar', 'saving'], h2: ['trades', 'origins', 'modes'], h3: ['money', 'caravans', 'orders'], h4: ['regard', 'letters', 'record', 'tasks', 'ledger', 'projects', 'cloaks', 'pals', 'events', 'steward', 'marks', 'cistern'], h5: ['hunting', 'jobs', 'highwaymen', 'foes', 'caravan_defence'] }, rows = Object.entries(kinds).map(([k, S]) => [w('nav.' + k), S.map(x => slugOf.sys[x])]); split('systems', idx('systems'), rows);
  split('combat', link(slugOf.guide.combat), [[w('nav.h5'), kinds.h5.map(x => slugOf.sys[x])], [w('nav.gear'), [slugOf.index.weapons, slugOf.index.armour, slugOf.place.sparring]], [w('index.skills'), D.combat.skills.map(k => slugOf.skill[k])]]); split('guides', w('nav.guides'), [[w('nav.guides'), ['start', 'controls', 'combat'].map(k => slugOf.guide[k])]]);
  return N;
}
const CATS = ['skills', 'combat', 'quests', 'act-1', 'act-2', 'act-3', 'act-4', 'act-5', 'miniquests', 'regions', 'masjid', 'town', 'fields', 'port', 'pass', 'oasis', 'forest', 'places', 'circles', 'people', 'items', ...Object.keys(GROUPS), 'clothing', 'work-clothes', 'trade-clothes', 'armour', 'stations', 'gathering', 'systems', 'trade', 'guides', 'indexes'];
const catTitle = c => c.startsWith('act-') ? +c.slice(4) >= 4 ? w('nav.act', { n: c.slice(4) }) : w('act', { n: c.slice(4), name: D.acts.acts[+c.slice(4) - 1].name }) : REGIONS.includes(c) ? REGION_TITLE(c) : GROUPS[c] ? groupTitle(c) : ({ combat: () => w('index.combat'), miniquests: () => w('h.mini'), circles: () => w('nav.halls'), 'work-clothes': () => w('h.workclothes'), 'trade-clothes': () => w('h.tradeclothes'), trade: () => w('title.money'), guides: () => w('nav.guides'), indexes: () => w('nav.indexes') })[c]?.() || w('index.' + c);

/** Where a numbered line will stand: 'person:barber' is the page of the barber. */
export const slugFor = at => { const [kind, id] = at.split(':'); return slugOf[kind]?.[id]; };
/** The owner's words for the numbered lines, by the place where they stand: written by tools/import-lines.mjs. */
const FILE = new URL('./owner.json', import.meta.url); export const OWN = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')).lines : {};
export function build(own = OWN) {
  reset(); nowhere.length = 0; addresses(); buildSkills(); buildQuests(); buildSets(); buildItems(); buildRegions(); buildPlaces(); buildPeople(); buildSystems(); buildGuides(); buildStations(); buildNodes(); buildIndexes();
  const N = navboxes(), H = home(), todo = at => { const p = PENDING.find(p => p.at === at); if (!p) throw new Error('No number for the text of ' + at); return p.n; };
  const said = L => L.flatMap(b => b.t !== 'todo' ? [b] : own[b.at] ? own[b.at].split(/\n\s*\n/).map(t => ({ t: 'p', text: t.trim().replace(/\s*\n\s*/g, ' ') })) : [{ ...b, n: b.n || todo(b.at) }]);
  for (const P of pages) { if (P.lead) P.lead = said(P.lead); for (const s of P.sections) s.blocks = said(s.blocks); P.desc = describe(P, P.tail); delete P.tail; finish(P); P.nav ||= []; for (const n of P.nav) if (!N[n]) throw new Error('No box of links ' + n); if (P.type !== 'index' && !P.sections.length) flags.push({ kind: 'bare', slug: P.slug }); }
  H.welcome = said(H.welcome); H.desc = w('desc.home'); H.links = Object.fromEntries(Object.entries(slugOf.index).map(([k, s]) => [k, s]));
  const cats = {}; for (const c of CATS) { const inn = pages.filter(p => p.cats.includes(c)).sort((a, b) => a.title < b.title ? -1 : 1); if (inn.length) cats[c] = { title: catTitle(c), pages: inn.map(p => p.slug), desc: '' }; } for (const p of pages) for (const c of p.cats) if (!cats[c]) throw new Error('No such category: ' + c);
  for (const c in cats) { let s = `${cats[c].title}. ${w('desc.cat')}`; if (s.length < 140) s += ' ' + w('desc.catmore'); cats[c].desc = s.length > 155 ? s.slice(0, s.lastIndexOf(' ', 153)).replace(/[\s,;:.]+$/, '') + '…' : s; }
  // the standing rule of 24 December 2026: no quest waits for a skill that has nothing to do with it. The game's own test holds the list of what is related; here, only that a quest asks for a skill it uses, teaches or stands behind a road for
  for (const q of Object.values(D.quests)) for (const k of Object.keys(q.skills || {})) if (!q.rewards.xp?.[k] && !related(q, k)) flags.push({ kind: 'gate', quest: q.id, skill: k });
  return { pages: pages.slice(), home: H, nav: N, cats, slugOf, slugFor, used, flags, nowhere: nowhere.slice(), titles: { ...titleOf }, late: [...late] };
}
/** Does the quest itself use this skill, in a step, a work or something it wants made? */
const related = (q, k) => { const things = q.stages.flatMap(s => [...Object.keys({ ...(s.needs || {}), ...(s.wants || {}) }), ...(/^(make|gather|cook):/.test(s.on || '') ? [s.on.split(':')[1]] : [])]).concat(Object.values(D.works).filter(x => x.quest === q.id).flatMap(x => (x.parts || [x]).flatMap(p => Object.keys(p.items || {})))), seen = new Set(), dig = i => { if (seen.has(i)) return; seen.add(i); for (const r of Object.values(D.recipes)) if (r.out === i) { if (r.skill === k) hit = true; r.in.forEach(([x]) => dig(x)); } for (const d of Object.values(D.nodes)) if (d.item === i && d.skill === k) hit = true; if (k === 'Cooking' && D.cook.some(c => c[1] === i)) hit = true; }; let hit = Object.values(D.works).some(x => x.quest === q.id && x.skill === k); things.forEach(dig); return hit; };
