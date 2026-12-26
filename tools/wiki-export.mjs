// Hands the wiki over to the website: the finished pages as data, and the pictures they use. The website draws them and knows nothing of the game.
//   node tools/wiki-export.mjs <website folder> <pictures folder, made by wiki-pictures.mjs>
import fs from 'node:fs'; import path from 'node:path';
import { build, OWN } from './wiki/build.mjs'; import { GAME, SITE, TYPES, LABELS, PENDING } from './wiki/words.mjs'; import { D } from '../tests/load.mjs';
const [site, pics] = process.argv.slice(2); if (!site || !pics) { console.error('Say where the website is, and where the pictures are.'); process.exit(2); }
const W = build(), data = path.join(site, 'src/data/wiki'), img = path.join(site, 'public/wiki/img'), used = new Set(), missing = [];
/** Names a reader may look for that have no page of their own: the pieces of a set, and what they are called for a sister. */
const also = {}; for (const [i, s] of Object.entries(W.slugOf.item)) { const names = [D.items[i].name, D.items[i].nameHer].filter(n => n && n !== W.titles[s]); if (names.length) (also[s] ||= []).push(...names); }
const see = x => { if (x && typeof x === 'object') { if (typeof x.src === 'string') used.add(x.src); if (Array.isArray(x.icons)) x.icons.forEach(i => used.add(i)); Object.values(x).forEach(see); } };
see(W.pages); W.home.tiles.forEach(t => used.add(t.img)); used.add('views/town.webp');
for (const f of used) { const from = path.join(pics, f), to = path.join(img, f); if (!fs.existsSync(from)) { missing.push(f); continue; } fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); }
if (missing.length) { console.error('No picture for: ' + missing.join(', ')); process.exit(1); }
for (const d of fs.readdirSync(img)) for (const f of fs.readdirSync(path.join(img, d))) if (!used.has(d + '/' + f)) fs.rmSync(path.join(img, d, f)); // a picture no page asks for any more
fs.mkdirSync(data, { recursive: true }); const put = (f, x) => fs.writeFileSync(path.join(data, f), JSON.stringify(x, null, 1) + '\n');
put('pages.json', W.pages.map(p => ({ ...p, ...(also[p.slug] ? { also: [...new Set(also[p.slug])] } : {}) }))); put('site.json', { game: GAME, start: W.slugOf.guide.start, home: W.home, nav: W.nav, cats: W.cats, titles: W.titles, late: W.late, labels: LABELS, types: TYPES, words: SITE });
console.log(`${W.pages.length} pages, ${Object.keys(W.cats).length} categories, ${used.size} pictures, ${PENDING.filter(p => !OWN[p.at]).length} texts waiting for the owner`);
