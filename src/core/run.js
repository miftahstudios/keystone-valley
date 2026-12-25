// Walking and running: one switch, one pool of energy, fixed rates (data/web/design.json, run). It is the player's alone. No skill, no weight and nothing worn changes the energy, and nothing here is rolled.
export const newRun = () => ({ on: false, energy: 100, spent: false });
export const runRules = {
  /** Would a step taken now be a run? The switch may be on while the player walks: after the energy has run out it waits until there is enough of it again. */
  get running() { const r = this.s.run; return r.on && !r.spent; },
  /** How many times the walking pace a whole step is now. */
  runPace() { return this.running ? this.D.web.run.pace : 1; },
  /** How the step looks: how much of a whole walking step it is, and past that how much of a run. */
  gait() { const p = this.p, R = this.D.web.run, k = p.moving ? (p.steer ? p.steer[2] : 1) * this.runPace() : 0; return [Math.min(1, k), Math.max(0, k - 1) / (R.pace - 1)]; },
  toggleRun() { this.s.run.on = !this.s.run.on; this.emit('change'); return this.s.run.on; },
  /** After each step. A push of the thumb stick that goes no faster than a walk is a walk. */
  tickRun(dt) {
    const r = this.s.run, R = this.D.web.run, p = this.p;
    if (p.moving && this.running && !(p.steer && p.steer[2] * R.pace <= 1)) { if ((r.energy -= dt * 100 / R.empties) <= 0) { r.energy = 0; r.spent = true; } return; }
    if (r.energy < 100) r.energy = Math.min(100, r.energy + dt * 100 / R.fills[p.moving ? 'walking' : 'standing']); if (r.spent && r.energy >= R.resume) r.spent = false;
  },
};
