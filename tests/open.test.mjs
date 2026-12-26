// Opening the game when the host refuses a file for a moment.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { fetchData, fetchJson, FILES } from '../src/core/data.js'; import { raw } from './load.mjs'; import { FAILED } from '../tools/placeholders.mjs';
const R = raw(), ok = v => ({ ok: true, status: 200, json: async () => v }), W = [1, 1, 1];
/** A host: answer(file, how many times it has been asked, the request's options). */
const host = async (answer, go) => { const old = globalThis.fetch, asked = {}; globalThis.fetch = async (u, o) => { asked[u] = (asked[u] || 0) + 1; return answer(u, asked[u], o); }; try { return [await go(), asked]; } finally { globalThis.fetch = old; } };
const file = u => R[u.slice(5, -5)];
test('a file refused, cut short or lost on the way is asked for again, and only that file', async () => {
  const bad = { 'data/Design/masjid_stages.json': () => ({ ok: false, status: 503 }), [`data/${FILES[0]}.json`]: () => { throw new TypeError('Failed to fetch'); }, [`data/${FILES[1]}.json`]: () => ({ ok: true, status: 200, json: async () => JSON.parse('{"half') }) };
  const [D, asked] = await host((u, n, o) => { if (n > 1) assert.equal(o.cache, 'reload'); return bad[u] && n < 4 ? bad[u]() : ok(file(u)); }, () => fetchData('data/', W));
  assert.ok(D.hunt && D.items.snare); assert.equal(Object.keys(asked).length, FILES.length); for (const [u, n] of Object.entries(asked)) assert.equal(n, bad[u] ? 4 : 1, u);
});
test('a file that never comes stops after four tries, and is named', async () => { let n = 0; await assert.rejects(host(() => { n++; return { ok: false, status: 404 }; }, () => fetchJson('data/x.json', W)), /data\/x\.json: 404/); assert.equal(n, 4); });
test('the words the player sees are the ones the owner was shown', () => { const h = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'); for (const [, t] of FAILED) assert.ok(h.includes(t), t); });
test('no browser pop-ups: a page inside another, as in an arcade, may not open them', () => { const dir = new URL('../src/', import.meta.url), walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(new URL(e.name + '/', d)) : [new URL(e.name, d)]); for (const f of walk(dir)) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /(^|[^.\w])(window\.)?(prompt|confirm|alert)\(/, f.pathname); });
