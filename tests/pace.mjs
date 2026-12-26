// How long the whole game takes, tier by tier, on one save: node tests/pace.mjs [class]
import { play } from './play.mjs';
export const ORDER = ['Construction', 'Trading', 'Smithing', 'Cooking', 'Scholarship', 'Cartography', 'Defence', 'Carpentry', 'Crafting', 'Weaving', 'Mining', 'Herbalism', 'Farming', 'Fishing', 'Woodcutting', 'Hunting', 'Animal Care', 'Attack', 'Strength'];
export function mastery(b, log = () => {}) { for (const k of ORDER) { const h = b.hours, l = b.g.level(k); b.train(k, 99); log(`${k.padEnd(12)} from ${l}: ${(b.hours - h).toFixed(1)} h, at ${b.hours.toFixed(1)}`); } }
if (process.argv[1]?.endsWith('pace.mjs')) {
  const b = play(process.argv[2] || 'student', 'girl', 'redeemed'), f = x => x.toFixed(1); console.log(`story ${f(b.storyHours)} h, of it ${f(b.storyGrind)} training; masjid whole at ${f(b.masjidHours)}`); console.log(b.g.D.skills.map(k => `${k} ${b.g.level(k)}`).join(', ')); mastery(b, console.log); console.log('all nineteen at 99:', f(b.hours), 'h');
}
