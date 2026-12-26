// The save format. Bump SAVE_VERSION when the shape changes and add a step to STEPS; old saves are walked forward.
export const SAVE_VERSION = 7;
const toBank = (s, id) => { (s.bank ||= {})[id] = (s.bank[id] || 0) + 1; (s.bankTab ||= {})[id] ??= 0; };
const STEPS = {
  // 1 -> 2: bank tabs came in; everything an older bank held goes to the first tab.
  1: s => { s.bankTab = Object.fromEntries(Object.keys(s.bank || {}).map(k => [k, 0])); s.v = 2; return s; },
  // 2 -> 3: the tool roll came in; every tool in the pack or the bank goes into it.
  2: s => { const roll = s.roll = {}, tool = id => /_(axe|pickaxe)$/.test(id), put = (id, n) => { roll[id] = (roll[id] || 0) + n; }; s.inv = (s.inv || []).map(x => { if (x && tool(x[0])) { put(...x); return null; } return x; }); for (const k of Object.keys(s.bank || {})) if (tool(k)) { put(k, s.bank[k]); delete s.bank[k]; } s.v = 3; return s; },
  // 3 -> 4: travelling companions went. What one was carrying goes to the bank chest, and their own quests close.
  3: s => { const bank = s.bank ||= {}, tab = s.bankTab ||= {}; for (const x of (s.inv || []).splice(28)) if (x) { bank[x[0]] = (bank[x[0]] || 0) + x[1]; tab[x[0]] ??= 0; } delete s.mate; for (const q of Object.keys(s.quests || {})) if (q.startsWith('road_')) delete s.quests[q]; if (s.track?.startsWith('road_')) delete s.track; s.v = 4; return s; },
  // 4 -> 5: the bow became a weapon and left the tool roll, for the pack or, when that is full, the bank; and arrows have a slot of their own.
  4: s => { if (s.roll?.hunting_bow) { delete s.roll.hunting_bow; const i = (s.inv ||= []).findIndex(x => !x); if (i >= 0) s.inv[i] = ['hunting_bow', 1]; else toBank(s, 'hunting_bow'); } s.ammo = 0; s.v = 5; return s; },
  // 5 -> 6: the wardrobe at home began to hold clothes, and the circle halls to give them.
  5: s => { s.wardrobe = { sets: {}, pieces: {} }; s.fits = {}; s.v = 6; return s; },
  // 6 -> 7: the falcon came in: how far its training is, its name, the day it was last fed, and whether it is on its perch at home.
  6: s => { s.falcon = { stage: 0, name: '', fed: 0, perch: false }; s.v = 7; return s; },
};
export function migrate(save, D) {
  if (!save || typeof save !== 'object' || !Number.isInteger(save.v)) throw new Error('This is not a Keystone Valley save.');
  if (save.v > SAVE_VERSION) throw new Error('This save was made by a newer version of the game.');
  let s = JSON.parse(JSON.stringify(save)); while (s.v < SAVE_VERSION) s = STEPS[s.v](s);
  if (D) { // an item the game no longer knows is dropped rather than breaking the pack
    s.inv = (s.inv || []).map(x => x && D.items[x[0]] ? x : null); for (const k of Object.keys(s.bank || {})) if (!D.items[k]) delete s.bank[k];
    for (const [k, T] of [['sets', D.clothes.sets], ['pieces', D.items]]) for (const id of Object.keys(s.wardrobe?.[k] || {})) if (!T[id]) delete s.wardrobe[k][id];
    for (const k of Object.keys(s.roll || {})) if (!D.tools[k]) delete s.roll[k];
    for (const [slot, id] of Object.entries(s.worn || {})) if (!D.items[id]) delete s.worn[slot];
    if (s.worn?.shield && D.items[s.worn.weapon]?.hands === 2) { const i = s.inv.findIndex(x => !x), id = s.worn.shield; delete s.worn.shield; if (i >= 0) s.inv[i] = [id, 1]; else toBank(s, id); } // both hands are on the weapon
    if (!s.worn?.ammo || !(s.ammo > 0)) { s.ammo = 0; delete s.worn?.ammo; }
  }
  return s;
}
/** Three slots over anything that behaves like localStorage. */
export class Slots {
  constructor(store) { this.store = store; } key(n) { return `keystone-valley:slot${n}`; }
  write(n, save) { this.store.setItem(this.key(n), JSON.stringify({ at: Date.now(), save })); }
  read(n) { const t = this.store.getItem(this.key(n)); return t ? JSON.parse(t).save : null; }
  info(n) { try { const t = this.store.getItem(this.key(n)); if (!t) return null; const { at, save } = JSON.parse(t); return { at, name: save.name, cls: save.cls, day: save.day, qp: save.qp, stage: save.stage, look: save.look, played: save.played, one: !!save.one, gold: !!save.awards?.journey_lamp }; } catch { return { broken: true }; } }
  clear(n) { this.store.removeItem(this.key(n)); }
}
