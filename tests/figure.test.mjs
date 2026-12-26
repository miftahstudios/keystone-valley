// The figure maker: every creator choice builds a sound figure, and no two choices of a kind build the same one.
import test from 'node:test'; import assert from 'node:assert/strict'; import { D, newGame } from './load.mjs';
import { figure } from '../src/world3d/figure.js'; import { playerLook, npcLook } from '../src/world3d/looks.js';
const sum = g => { let h = 0; for (const k of ['position', 'color']) for (const v of g.attributes[k].array) { assert.ok(Number.isFinite(v), k); h = Math.imul(h ^ Math.round(v * 1e5), 16777619); } return h + ':' + g.attributes.position.count; };
for (const gender of ['girl', 'boy']) test(`every choice of a ${gender} shows`, () => {
  for (const [key, list] of Object.entries(D.creator.options[gender])) { const base = { gender, skin: 2, ...(key === 'leg_style' && gender === 'girl' ? { top_style: 'tunic' } : {}) }, seen = new Map(); for (const [v] of list) { const s = sum(figure(playerLook({ ...base, [key]: v }, D))); assert.ok(!seen.has(s), `${key}: ${v} looks the same as ${seen.get(s)}`); seen.set(s, v); } }
  assert.equal(new Set(D.skins.map((_, skin) => sum(figure(playerLook({ gender, skin }, D))))).size, D.skins.length);
});
test("a sister's look never carries hair, and her covering is always there", () => { for (const [v] of D.creator.options.girl.hijab_style) { const l = playerLook({ gender: 'girl', hijab_style: v, hair_style: 'curls', hair: [1, 0, 0] }, D); assert.ok(l.hijab); assert.ok(!l.hair && !l.hairStyle && !l.beard); } });
test('everyone in the valley has a figure and a face of their own', () => { const N = newGame().world.ents.filter(e => e.kind === 'npc'), forms = new Set(N.map(e => JSON.stringify(npcLook(e).form))); assert.equal(forms.size, N.length); for (const e of N) sum(figure(npcLook(e))); });
