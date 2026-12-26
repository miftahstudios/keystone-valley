import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { FILES, buildData } from '../src/core/data.js'; import { Game } from '../src/core/game.js';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
export const raw = () => Object.fromEntries(FILES.map(f => [f, JSON.parse(fs.readFileSync(path.join(dir, f + '.json'), 'utf8').replace(/^\uFEFF/, ''))]));
export const D = buildData(raw()); export const newGame = () => new Game(D);
/** For tests of other things: nobody in the road, no jobs, no beasts. tests/road.test.mjs is where those are tested. */
export const quietRoads = g => { g.tickOut = () => {}; g.beastOn = () => false; return g; };
