// Puts exactly what a host needs in dist/keystone-valley: node tools/package.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'dist', 'keystone-valley');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'icon.svg', 'css', 'src', 'data', 'vendor']) fs.cpSync(path.join(root, f), path.join(out, f), { recursive: true });
fs.writeFileSync(path.join(out, '.nojekyll'), '');
let n = 0, b = 0; const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { n++; b += fs.statSync(p).size; } } }; walk(out);
console.log(`${n} files, ${(b / 1024).toFixed(0)} KB, in ${path.relative(process.cwd(), out) || out}`);
