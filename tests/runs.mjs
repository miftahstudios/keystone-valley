import test from 'node:test'; import assert from 'node:assert/strict'; import { play } from './play.mjs';
export function runs(list) {
  for (const [cls, gender, ending] of list) test(`the whole game, new save to finish: ${cls}, ${gender}, ${ending} ending`, () => {
    const { g } = play(cls, gender, ending); assert.ok(g.D.questOrder.every(q => g.isDone(q))); assert.equal(g.s.stage, 5); assert.equal(g.s.upgrades.length, 10); assert.equal(g.s.flags.karim, ending); assert.ok(g.s.flags.story); assert.equal(g.s.qp, 31);
  });
}
