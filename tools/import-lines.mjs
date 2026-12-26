// Reads the owner's filled Word document into data/web/owner_lines.json, matched by number. Not one word is changed.
//   node tools/import-lines.mjs "path to the filled document.docx"
// A line of more than three sentences is shown in more than one box, cut only between sentences. An empty line in the document always starts a new box. Where the owner has said what each box holds, the line is marked "whole" in placeholder-numbers.json and is cut at the empty lines alone.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), REG = path.join(here, 'placeholder-numbers.json'), OUT = path.join(here, '..', 'data', 'web', 'owner_lines.json');
/** One part of a Word file, by the zip's own directory. */
export function part(buf, name) {
  let e = buf.lastIndexOf('PK\x05\x06', undefined, 'latin1'), at = buf.readUInt32LE(e + 16); for (let n = buf.readUInt16LE(e + 10); n--;) { const l = buf.readUInt16LE(at + 28), f = buf.toString('utf8', at + 46, at + 46 + l), o = buf.readUInt32LE(at + 42), size = buf.readUInt32LE(at + 20), how = buf.readUInt16LE(at + 10); if (f === name) { const s = o + 30 + buf.readUInt16LE(o + 26) + buf.readUInt16LE(o + 28), d = buf.subarray(s, s + size); return (how ? zlib.inflateRawSync(d) : d).toString('utf8'); } at += 46 + l + buf.readUInt16LE(at + 30) + buf.readUInt16LE(at + 32); }
  throw new Error(`${name} is not in the file`);
}
const plain = p => [...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(br|cr)\b[^>]*>|<w:(tab)\/>/g)].map(m => m[2] ? '\n' : m[3] ? '\t' : m[1]).join('').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, '&');
/** { number: words } from the boxes: the table that follows each numbered heading. */
export function boxes(xml) {
  const out = {}; let n = 0; for (const [b] of xml.matchAll(/<w:tbl>.*?<\/w:tbl>|<w:p[ >].*?<\/w:p>/gs)) {
    if (!b.startsWith('<w:tbl>')) { const m = /w:val="Heading2"/.test(b) && plain(b).match(/^(\d+)\. /); if (m) n = +m[1]; continue; }
    if (!n) continue; const t = [...b.matchAll(/<w:p[ >].*?<\/w:p>/gs)].map(m => plain(m[0])).join('\n').replace(new RegExp(`^\\s*Line ${n}:`), '').trim(); if (out[n] !== undefined) throw new Error(`Number ${n} is there twice`); out[n] = t; n = 0;
  } return out;
}
/** Sentences keep every character, so putting them side by side again gives the line back. A dash or an ellipsis may begin one; a small letter never does. */
export const sentences = t => t.split(/(?<=[.!?]["”]?)\s+(?=[^a-z\s])/);
/** As few boxes as three sentences each allow, as even in length as they can be. */
export function split(t) {
  return t.split(/\n\s*\n/).flatMap(p => { const S = sentences(p.trim()), k = Math.ceil(S.length / 3); let best = null, low = Infinity; const go = (i, L) => { if (L.length === k) { if (i === S.length) { const m = Math.max(...L.map(x => x.length)); if (m < low) { low = m; best = L; } } return; } for (let n = 1; n <= 3 && i + n <= S.length; n++) go(i + n, [...L, S.slice(i, i + n).join(' ')]); }; go(0, []); return best; });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const reg = JSON.parse(fs.readFileSync(REG, 'utf8')), old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {}, lines = { ...old.lines }, sources = { ...old.sources }, B = boxes(part(fs.readFileSync(process.argv[2]), 'word/document.xml')); const WIKI = path.join(here, 'wiki', 'owner.json'), wiki = fs.existsSync(WIKI) ? JSON.parse(fs.readFileSync(WIKI, 'utf8')).lines : {}; let done = 0, cut = 0, web = 0; const empty = [];
  for (const [n, text] of Object.entries(B)) {
    const r = reg[n - 1]; if (!r) throw new Error(`Number ${n} was never given out`); if (r.key.startsWith('text:')) { if (text) console.log(`${n}: a change to a name or working text, to be made by hand (${r.what}): ${text}`); continue; } if (r.key.startsWith('wiki:')) { if (text) { wiki[r.key.slice(5)] = text; web++; } else empty.push(n); continue; } let t = text; const src = t.match(/^Source: .*?\n\s*\n/s); if (src) { sources[r.key] = src[0].trim(); t = t.slice(src[0].length).trim(); console.log(`${n}: a note on the source stands above the words. It is kept in the data and is not spoken.`); }
    if (!t) { empty.push(n); continue; } const L = r.whole ? t.split(/\n\s*\n/).map(p => p.trim()) : split(t); if (L.join(' ').replace(/\s+/g, ' ') !== t.replace(/\s+/g, ' ')) throw new Error(`Number ${n} did not come through whole`); lines[r.key] = L; done++; if (L.length > 1) cut++;
  }
  if (web) { fs.writeFileSync(WIKI, JSON.stringify({ _note: "The owner's own words for the wiki on the website, exactly as written. Written by tools/import-lines.mjs: change the Word document, not this file. An empty line begins a new paragraph.", lines: wiki }, null, 1) + '\n'); console.log(`${web} lines for the wiki. Now make its pages again: tools/wiki-export.mjs`); }
  if (done) fs.writeFileSync(OUT, JSON.stringify({ _note: "The owner's own words for the lines that were placeholders, exactly as written. Each string is one dialogue box. Written by tools/import-lines.mjs: change the Word document, not this file.", sources, lines }, null, 1) + '\n'); console.log(`${done} lines imported, ${cut} of them in more than one box. Left empty: ${empty.join(', ') || 'none'}.`);
}
