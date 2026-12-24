// The pace of a climb: what work pays at each level, so that 1 to 99 takes the hours the owner set. Fixed rewards never pass through here.
/** XP an hour that the climb asks for at each level: the exact table's step over the time that level should take. */
export function paceTable(xp, P) { const at = l => P.hours * ((l - 1) / 98) ** P.curve, out = [0]; for (let l = 1; l < 99; l++) out[l] = (xp[l + 1] - xp[l]) / (at(l + 1) - at(l)); out[99] = out[98]; return out; }
export const paceRules = {
  /** How many times its written XP one piece of work in this skill is worth now. */
  rate(skill) { const P = this.D.pace, B = P?.base[skill]; if (!B) return 1; const l = Math.min(99, this.level(skill)), b = B.length ? B[0] + (B[1] - B[0]) * (l - 1) / 98 : B; return P.table[l] / (b * 1000) * P.dial * (P.modes[this.s.mode] ?? 1); },
  /** What a piece of work pays now, trade, background and work clothes counted: for the panels to print. */
  pays(skill, xp) { const v = xp * this.rate(skill) * this.aptitude(skill) * this.dressed(skill); return v < 10 ? Math.round(v * 10) / 10 : Math.round(v); },
  /** XP for work. A part of a point is kept, so that small jobs lose nothing to rounding. */
  learn(skill, xp) { this.bondWork(skill); if (!this.D.pace?.base[skill]) return this.gain(skill, xp); const p = this.s.part ||= {}, v = xp * this.rate(skill) * this.aptitude(skill) * this.dressed(skill) + (p[skill] || 0), n = Math.floor(v + 1e-9); p[skill] = v - n; if (n > 0) this.gain(skill, n, true); },
};
