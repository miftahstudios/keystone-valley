// Clothing sets: the skill outfits, the Traveller's Set and the class garbs. Clothes, never armour. Data: web/clothes.json.
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
/** Yellow metal, near enough: no piece a man can wear may have this colour. */
export const golden = ([r, g, b]) => r > .5 && g / r > .66 && g / r < .92 && b / r < .55;
/** The pieces as items, and the sets with their colours read. */
export function buildClothes(C, items) {
  const sets = {};
  for (const [id, s] of Object.entries(C.sets)) {
    const set = sets[id] = { ...s, id, name: s.kind === 'garb' ? s.who : s.kind === 'road' ? "Traveller's Set" : `${s.who} outfit`, col: Object.fromEntries(['head', 'body', 'legs', 'feet', 'top'].map(k => [k, hex(s[k])])), pieces: {}, price: C.prices[s.kind] }, short = s.who.replace(/ garb$/, '');
    for (const slot of C.slots) {
      const N = C.nouns[slot], noun = slot === 'head' ? N[s.hat] : slot === 'legs' ? N.boy : N, pid = `fit_${id}_${slot}`; set.pieces[slot] = pid;
      items[pid] = { id: pid, name: `${short} ${noun}`, short: noun[0].toUpperCase() + noun.slice(1), color: set.col[slot], top: set.col.top, slot, material: C.materials[slot], fit: id, cut: { hat: s.hat, over: s.over }, single: true, noLedger: true,
        examine: s.kind === 'work' ? `Work clothes. While you wear it, ${s.skill} training gives 1% more XP, and one more for all four pieces.` : s.kind === 'road' ? 'Clothes for the road. All four together help you walk faster along it, outside the towns.' : 'Clothes of your trade. They do nothing but look the part.' };
      if (slot === 'legs') items[pid].nameHer = `${short} ${N.girl}`;
    }
  }
  return { ...C, sets };
}
export const clothesRules = {
  /** How many pieces of this set are on. */
  fitWorn(id) { const S = this.D.clothes.sets[id]; return Object.entries(S.pieces).filter(([k, p]) => this.s.worn[k] === p).length; },
  /** The set worn whole, or null. */
  fitWhole() { const f = this.D.items[this.s.worn.body]?.fit; return f && this.fitWorn(f) === 4 ? this.D.clothes.sets[f] : null; },
  /** What the outfit adds to training in its own skill: 1% a piece, and 1% more for the four. */
  outfitXp(skill) { const C = this.D.clothes; let n = 0; for (const k of C.slots) { const f = this.D.items[this.s.worn[k]]?.fit; if (f && C.sets[f].skill === skill) n++; } return n * C.xp.piece + (n === C.slots.length ? C.xp.whole : 0); },
  /** What a cloak adds to the same training. None does today: no approved perk gives XP. */
  cloakXp(skill) { return this.D.cloaks[skill]?.gives?.xp && this.perk(skill) ? this.D.cloaks[skill].gives.xp : 0; },
  /** The stacking rule. Class, background and outfit are different sources and all apply; of the outfit and a cloak only the larger does. Training only: fixed rewards never pass through here. */
  dressed(skill) { return 1 + Math.max(this.outfitXp(skill), this.cloakXp(skill)); },

  // ---- the road
  /** Inside a town: the whole of Town, and near any house's door elsewhere. The same edges the highwaymen keep outside. */
  inTown(x = this.p.x, z = this.p.z) { const W = this.world, d = this.D.clothes.road.clear; return W.regionAt(x, z) === 'town' || Object.values(this.D.homes.homes).some(({ door: [a, b] }) => Math.hypot(x - a, z - b) <= d); },
  setPace() { return !this.cave && this.fitWhole()?.kind === 'road' && this.world.roadDist(this.p.x, this.p.z) <= .3 && !this.inTown() ? this.D.clothes.road.speed : 1; },

  // ---- buying
  /** What this seller has for this player: a hall its own skills' outfits, the tailor the player's class garb, a caravan post the Traveller's Set. */
  fitsAt(shop) { const S = Object.values(this.D.clothes.sets), hall = shop.startsWith('circle_') && this.D.halls.halls[shop.slice(7)]; return shop === 'tailor' ? S.filter(s => s.cls === this.s.cls) : shop === 'caravan' ? S.filter(s => s.kind === 'road') : hall ? S.filter(s => hall.skills.includes(s.skill)) : []; },
  fitPrice(shop, set, slot) { const S = this.fitsAt(shop).find(s => s.id === set); return S ? this.asks(shop, S.price[slot]) : 0; },
  fitBlock(shop, set, slot) { const p = this.fitPrice(shop, set, slot); if (!p) return 'That is not sold here.'; if (this.s.coins < p) return `Not enough coins: that is ${p}, and you have ${this.s.coins}.`; const n = slot === 'set' ? 4 : 1; return this.s.inv.filter(x => !x).length < n ? n > 1 ? 'Your pack needs four free places.' : 'Your pack is full.' : ''; },
  /** One piece, or the four together (slot 'set') for a little less. */
  buyFit(shop, set, slot) { const why = this.fitBlock(shop, set, slot); if (why) { this.banner(why); return false; } const S = this.D.clothes.sets[set], p = this.fitPrice(shop, set, slot); this.s.coins -= p; for (const id of slot === 'set' ? Object.values(S.pieces) : [S.pieces[slot]]) this.add(id); this.banner(`Bought the ${slot === 'set' ? S.name : this.lower(S.pieces[slot])} for ${p} coins.`); this.emit('change'); this.autosave(); return true; },

  // ---- a hall's thanks: its ladder finished, one whole outfit of the player's choosing, once
  fitClaim(hall) { return this.s.fits[hall] ? 'taken' : this.rung(hall).rounds ? 'open' : 'shut'; },
  claimFit(hall, set) { const S = this.D.clothes.sets[set]; if (this.fitClaim(hall) !== 'open' || !this.D.halls.halls[hall].skills.includes(S?.skill)) return false; this.s.fits[hall] = set; this.give(Object.fromEntries(Object.values(S.pieces).map(id => [id, 1]))); this.banner(`The ${S.name} is yours.`); this.emit('change'); this.autosave(); return true; },

  // ---- the wardrobe at home: whole sets as one entry each, and single pieces
  wardrobeBlock() { return !this.s.home.some(f => f.item === 'wardrobe') ? 'There is no wardrobe in your house.' : this.room() !== 'house' ? 'Your wardrobe is at home.' : ''; },
  /** Sets the player has all of, worn or in the pack. */
  setsHere() { return Object.values(this.D.clothes.sets).filter(S => Object.entries(S.pieces).every(([k, id]) => this.s.worn[k] === id || this.count(id))); },
  piecesHere() { return [...new Set(this.s.inv.filter(x => x && this.D.items[x[0]].fit).map(x => x[0]))]; },
  stowSet(set) { const why = this.wardrobeBlock(), S = this.D.clothes.sets[set]; if (why || !this.setsHere().includes(S)) { this.banner(why || 'You do not have the whole set with you.'); return false; } for (const [k, id] of Object.entries(S.pieces)) if (!this.remove(id)) delete this.s.worn[k]; const W = this.s.wardrobe.sets; W[set] = (W[set] || 0) + 1; this.banner(`You hang up the ${S.name}.`); this.emit('change'); this.autosave(); return true; },
  stowPiece(id) { const why = this.wardrobeBlock(); if (why || !this.D.items[id]?.fit || !this.remove(id)) { if (why) this.banner(why); return false; } const W = this.s.wardrobe.pieces; W[id] = (W[id] || 0) + 1; this.emit('change'); this.autosave(); return true; },
  /** Into the pack, or straight on: what was worn goes to the pack. Everything fits, or nothing moves. */
  takeSet(set, wear) {
    const why = this.wardrobeBlock(), W = this.s.wardrobe.sets, S = this.D.clothes.sets[set], P = S && Object.entries(S.pieces); if (why || !W[set]) { if (why) this.banner(why); return false; } const free = this.s.inv.filter(x => !x).length, off = P.map(([k]) => this.s.worn[k]).filter(Boolean), need = wear ? off.length : 4;
    if (free < need) { this.banner(`Your pack needs ${need} free ${need === 1 ? 'place' : 'places'} for that.`); return false; } if (!--W[set]) delete W[set]; for (const [k, id] of P) if (wear) { this.s.found[id] ??= this.s.day; this.s.worn[k] = id; } else this.add(id); if (wear) for (const id of off) this.add(id); this.banner(wear ? `You put on the ${S.name}.` : `You take out the ${S.name}.`); this.emit('change'); this.autosave(); return true;
  },
  takePiece(id) { const why = this.wardrobeBlock(), W = this.s.wardrobe.pieces; if (why || !W[id]) { if (why) this.banner(why); return false; } if (!this.add(id)) { this.banner('Your pack is full.'); return false; } if (!--W[id]) delete W[id]; this.emit('change'); this.autosave(); return true; },
};
