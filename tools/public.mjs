// Puts the public copy together in a folder that is its own repository: the game as a host serves it, the tests, the tools they need, and the reports that the data, the tests and the tools name, with their pictures.
//   node tools/public.mjs <folder>     README.md there is left as it is, and so is everything git keeps
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = process.argv[2]; if (!out || !fs.existsSync(path.join(out, '.git'))) throw new Error('Name the folder of the public repository.');
/** Always with it: docs/LAUNCH-REPORT.md. The owner's working papers, and the tools that read a project which is not here, stay out. */
const OUT = /^(docs\/(PLACEHOLDER-LINES|EVERYTHING-OPEN).*|tools\/(open-decisions\.json|sync-data\.mjs|extract-godot\.mjs))$/;
const kept = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean), has = new Set(kept), read = f => fs.readFileSync(path.join(root, f), 'utf8');
/** The reports, found by following every mention. */
export const reports = () => {
  const L = new Set(), add = f => { if (has.has(f) && !OUT.test(f) && f.startsWith('docs/')) L.add(f); }; for (const f of kept) if (/^(src|data|tests|tools)\/.*\.(m?js|json)$/.test(f)) for (const [m] of read(f).matchAll(/docs\/[\w./-]+\.(md|docx|mjs)/g)) add(m);
  for (const f of L) if (f.endsWith('.md')) for (const m of read(f).matchAll(/\]\(([^)#\s:]+)(?:#[^)]*)?\)|(docs\/[\w./-]+\.(?:md|docx|mjs))/g)) add(m[2] || path.posix.join(path.posix.dirname(f), m[1])); return [...L];
};
const files = [...kept.filter(f => /^(index\.html|icon\.svg|package\.json|\.gitattributes|(css|src|data|vendor|tests|tools)\/.*)$/.test(f) && !OUT.test(f)), ...reports()];
for (const e of fs.readdirSync(out)) if (!['.git', 'README.md'].includes(e)) fs.rmSync(path.join(out, e), { recursive: true, force: true });
for (const f of files) { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.copyFileSync(path.join(root, f), path.join(out, f)); } fs.writeFileSync(path.join(out, '.nojekyll'), ''); fs.writeFileSync(path.join(out, '.gitignore'), 'node_modules/\ndist/\n*.log\n');
const P = JSON.parse(read('package.json')); delete P.scripts.extract; fs.writeFileSync(path.join(out, 'package.json'), JSON.stringify(P, null, 2) + '\n'); console.log(`${files.length} files, ${(files.reduce((a, f) => a + fs.statSync(path.join(root, f)).size, 0) / 1048576).toFixed(1)} MB`);
