// E0: the tool roll, the two bank presets, levels counted past the cap, and the methods that filled the training audit.
export const PRESETS = { road: 'For the road', forge: 'For the forge' };
/** The owner's table is the classic running sum; this carries the same sum on past the last level it lists. */
export function virtualTable(T, to = 126) { const out = T.slice(); let sum = 0; for (let l = 1; l < to; l++) { sum += Math.floor(l + 300 * 2 ** (l / 7)); if (l + 1 >= T.length) out[l + 1] = Math.floor(sum / 8); } return out; }
export const kitRules = {
  virtual(skill) { const x = this.s.xp[skill], V = this.D.curves[skill]?.v || this.D.xpv; let l = this.level(skill); if (l < this.D.xp.length - 1) return l; while (l + 1 < V.length && V[l + 1] <= x) l++; return l; },
  shownProgress(skill, past) { const p = this.progress(skill); if (!past || p.next) return p; const l = this.virtual(skill), V = this.D.curves[skill]?.v || this.D.xpv, a = V[l], b = V[l + 1]; return { level: l, xp: p.xp, at: a, next: b, part: b ? (p.xp - a) / (b - a) : 1 }; },

  // ---- the tool roll: tools live in it, never in the pack or the bank
  tools() { return Object.keys(this.D.tools).filter(id => this.s.roll[id]); },

  // ---- bank presets. Until the player keeps a pack of their own, each has a sensible one worked out from the bank.
  presetWants(which) {
    const mine = this.s.presets[which]; if (mine) return mine; const D = this.D, has = id => this.have(id);
    if (which === 'forge') return Object.fromEntries(['copper_ore', 'iron_ore', 'copper_bar', 'iron_bar', 'steel_bar', 'planks'].filter(has).map(k => [k, 28]));
    const food = Object.keys(D.items).filter(k => D.items[k].food && !D.items[k].gift && has(k)).sort((a, b) => D.items[b].food - D.items[a].food)[0]; return { ...(food ? { [food]: 12 } : {}), ...(has('herb_tea') ? { herb_tea: 2 } : {}) };
  },
  keepPreset(which) { const o = {}; for (const s of this.s.inv) if (s && !this.D.items[s[0]].kept) o[s[0]] = (o[s[0]] || 0) + s[1]; if (!Object.keys(o).length) return this.banner('Your pack is empty. Fill it the way you want it first.'); this.s.presets[which] = o; this.banner(`Kept. "${PRESETS[which]}" now packs ${this.text(o)}.`); this.emit('change'); },
  usePreset(which) {
    const want = this.presetWants(which); if (!Object.keys(want).length) return this.banner('There is nothing in the bank for this yet.'); this.depositAll(); const short = [];
    for (const [id, n] of Object.entries(want)) { const k = Math.min(n, this.s.bank[id] || 0, this.space(id)); if (k) { this.add(id, k); this.s.bank[id] -= k; if (!this.s.bank[id]) delete this.s.bank[id]; } if (k < n && this.s.presets[which]) short.push(`${n - k} ${this.lower(id)}`); }
    this.banner(`Packed "${PRESETS[which]}".${short.length ? ` Short of ${short.join(', ')}.` : ''}`); this.checkQuests(); this.emit('change');
  },

  // ---- the new ways to train
  /** Something that may be done once each game day. */
  today(key) { return this.s.daily[key] === this.s.day; },
  bearing(e) {
    const far = this.D.farSurveys.includes(e.id); if (this.today(e.id)) return this.banner('You have measured from this post today. The brass plate shines.');
    this.s.daily[e.id] = this.s.day; this.learn('Cartography', this.D.bearing[far ? 'far' : 'near']); this.banner('You take the bearings again and check them against the last.'); this.event('bearing'); this.emit('change');
  },
  readMark(e) {
    const m = this.D.marks[e.id]; if (this.s.marks.includes(e.id)) return this.emit('examine', m.text); if (this.level('Scholarship') < m.level) return this.banner(`The mark is worn. Reading it needs Scholarship ${m.level}.`);
    this.s.marks.push(e.id); this.emit('examine', m.text); this.gain('Scholarship', m.xp); this.note(`Builders' marks read: ${this.s.marks.length} of ${Object.keys(this.D.marks).length}.`); this.event('mark'); this.emit('change'); this.autosave();
  },
  orderBlock(o) { const k = o.skill || 'Trading'; if (this.level(k) < o.level) return `Needs ${k} ${o.level}.`; if (this.today('order:' + o.id)) return 'Filled today. It is open again tomorrow.'; const m = this.missing({ [o.item]: o.n }); return m.length ? `Still needed: ${m.join(', ')}.` : ''; },
  orderPay(o) { return Math.round(o.coins * (this.power('port', 3) ? 1.1 : 1)); },
  fillOrder(id) { const o = this.D.orders.find(x => x.id === id), why = this.orderBlock(o); if (why) { this.banner(why); return false; } this.remove(o.item, o.n); this.s.daily['order:' + id] = this.s.day; const pay = this.orderPay(o); this.s.coins += pay; this.learn('Trading', o.xp); this.banner(`Order filled: ${o.n} ${this.lower(o.item)} for ${pay} coins.`); this.emit('coins', pay); this.event('standing:' + id); this.emit('change'); this.autosave(); return true; },
};
