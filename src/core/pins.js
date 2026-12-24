// What the player keeps in sight: up to three things, from the quests in hand, the region tasks and the Valley Record. Only what the game already counts is read here.
export const PINS = 3;
const how = ([a, b]) => b > 1 ? `${a}/${b}` : '';
export const pinRules = {
  /** One pinned thing as the tracker shows it, or null when it is done, not begun, or nothing at all. */
  pinRow(key) {
    const [kind, a, t, i] = String(key).split(':'), D = this.D;
    if (kind === 'quest') { if (!D.quests[a] || this.q(a)?.state !== 'active') return null; const o = this.objective(a); return { key, title: D.quests[a].name, text: o.text, count: o.count || '' }; }
    if (kind === 'task') { const R = D.tasks.regions[a], q = R?.tiers[t]?.[i]; return q && !this.taskDone(a, t, i) ? { key, title: R.name, text: q.text, count: how(this.goal(q.goal)) } : null; }
    if (kind === 'record') { const r = D.record.find(r => r.id === a); return r && !this.s.record[a] ? { key, title: r.name, text: r.text, count: how(this.goal(r.goal)) } : null; }
    return null;
  },
  pins() { return this.s.pins.map(k => this.pinRow(k)).filter(Boolean); },
  isPinned(key) { return this.s.pins.includes(key) && !!this.pinRow(key); },
  /** Room for one more? */
  pinRoom() { return this.pins().length < PINS; },
  /** Puts a thing on the tracker, or takes it off again. What is done has left by itself. */
  pin(key) {
    const live = this.pins().map(p => p.key), on = live.includes(key); if (!on && (live.length >= PINS || !this.pinRow(key))) return false;
    this.s.pins = on ? live.filter(k => k !== key) : [...live, key]; this.emit('change'); return true;
  },
  /** The notice board the player stands at, if there is one within reach. */
  boardHere() { return this.cave ? null : this.world.ents.find(e => e.kind === 'board' && this.present(e) && this.near(e)) || null; },
};
