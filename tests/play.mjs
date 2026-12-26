// The whole game from a new save: node tests/play.mjs [class] [gender] [ending]
import { Bot } from './bot.mjs'; import { newGame } from './load.mjs'; import { K, STEPS } from './story.mjs';
export function play(cls = 'craftsman', gender = 'girl', ending = 'redeemed', log = () => {}) {
  const b = new Bot({ game: newGame(), cls, gender, karim: K[ending], log }); for (const [, f] of STEPS) f(b); return b;
}
if (process.argv[1]?.endsWith('play.mjs')) { const t = Date.now(), b = play(process.argv[2], process.argv[3], process.argv[4], console.log), g = b.g; console.log('hours', b.hours.toFixed(1), 'story', b.storyHours.toFixed(1), 'days', g.s.day, 'coins', g.s.coins, 'qp', g.s.qp, 'rests', b.rests, 'collapses', b.collapses, 'ending', g.s.flags.karim, 'wall', Date.now() - t, 'ms'); console.log(g.D.skills.map(k => `${k} ${g.level(k)}`).join(', ')); }
