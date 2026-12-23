// Shops, the market's demand surges, and the trade carts.
const M = (1n << 64n) - 1n;
/** Godot's RandomNumberGenerator (PCG32, default stream): the same day rolls the same surge as the original. */
export class GodotRng {
  constructor(seed) { this.inc = (1442695040888963407n << 1n) | 1n; this.st = 0n; this.next(); this.st = (this.st + BigInt(seed)) & M; this.next(); }
  next() { const o = this.st; this.st = (o * 6364136223846793005n + (this.inc & M)) & M; const x = Number((((o >> 18n) ^ o) >> 27n) & 0xffffffffn), r = Number(o >> 59n); return ((x >>> r) | (x << ((32 - r) & 31))) >>> 0; }
  range(a, b) { if (a >= b) return a; const n = b - a + 1, t = (4294967296 - n) % n; let r; do r = this.next(); while (r < t); return a + r % n; }
}
export const tradeRules = {
  buyPrice(shop, id) { let p = this.D.shops[shop].buy[id]; if (!p) return 0; p = Math.max(1, Math.round(p * this.mode.buy * (this.friendAt(shop) ? 1 - this.D.people.regard.price : 1))); if (this.s.cls === 'merchant') p = Math.max(1, Math.floor(p * .9)); return p; },
  sellPrice(shop, id) {
    let p = this.D.shops[shop].sell[id]; if (!p) return 0; if (this.surging(shop, id)) p *= 2; if (this.s.cls === 'merchant') p = Math.ceil(p * 1.25);
    if (shop === 'port') { if (this.s.flags.karim === 'redeemed') p = Math.ceil(p * 1.2); if (this.s.flags.karim === 'bitter') p = Math.max(1, Math.floor(p * .8)); }
    p = Math.max(1, Math.round(p * this.mode.sell * (this.friendAt(shop) ? 1 + this.D.people.regard.price : 1))); const ask = this.buyPrice(shop, id); return ask ? Math.min(p, ask) : p; // a shop never pays more than it charges
  },
  sellBlock(shop, id) { if (!this.count(id)) return 'You have none to sell.'; if (this.D.items[id].kept) return `You had better keep the ${this.lower(id)}: it is not for sale.`; return this.sellPrice(shop, id) ? '' : `${this.name(id)} is not bought here.`; },
  /** What the player paid for bought goods is remembered, so that Trading XP comes from profit only (owner's ruling 6a). */
  sell(shop, id, n, anyway) {
    const why = this.sellBlock(shop, id); if (why) { this.banner(why); return 0; } const need = anyway ? 0 : this.neededCount(id); n = Math.min(n, this.count(id) - need); if (n < 1) { this.banner(`Your quest still needs the ${this.lower(id)}. Sell again to sell it anyway.`); this.emit('needed', id); return 0; }
    const p = this.sellPrice(shop, id), total = p * n, paid = this.s.paid ||= {}, b = paid[id]; let profit = total;
    if (b) { const k = Math.min(n, b.n), cost = b.cost * k / b.n; profit = total - cost; b.n -= k; b.cost -= cost; if (b.n <= 0) delete paid[id]; }
    this.remove(id, n); this.s.coins += total; this.banner(`Sold ${n} x ${this.name(id)} for ${total} coins.`); if (profit > 0) this.learn('Trading', Math.max(1, Math.floor(profit / 4))); this.event(`sell:${shop}`, n); this.emit('coins', total); this.emit('change'); return n;
  },
  canBuy(shop, id, n) { const p = this.buyPrice(shop, id); return p ? Math.max(0, Math.min(n, Math.floor(this.s.coins / p), this.space(id))) : 0; },
  buy(shop, id, n) { const k = this.canBuy(shop, id, n), p = this.buyPrice(shop, id); if (k < 1) { this.banner(this.s.coins < p ? `Not enough coins: that is ${p}, and you have ${this.s.coins}.` : 'Your pack is full.'); return 0; } this.s.coins -= p * k; this.add(id, k); const b = (this.s.paid ||= {})[id] ||= { n: 0, cost: 0 }; b.n += k; b.cost += p * k; this.banner(`Bought ${k} x ${this.name(id)} for ${p * k} coins.`); this.checkQuests(); this.emit('change'); return k; },
  surging(shop, id) { const u = this.s.surge; return !!(this.s.flags.town_open && u && u.shop === shop && u.item === id && this.s.day <= u.until); },
  newDay() { if (this.s.flags.town_open && (!this.s.surge || this.s.day > this.s.surge.until)) this.rollSurge(); },
  rollSurge() {
    const S = this.s, shops = ['omar', ...['port', 'oasis'].filter(g => S.gates[g]), ...(S.flags.town_open ? ['town'] : []), ...(S.gates.forest ? ['forest'] : [])], r = new GodotRng(S.day * 7919 + 101), shop = shops[r.range(0, shops.length - 1)], goods = this.D.surgeGoods[shop];
    S.surge = { shop, item: goods[r.range(0, goods.length - 1)], until: S.day + this.D.tuning.SURGE_DAYS - 1 }; this.note(this.marketNews());
  },
  marketNews() { const u = this.s.surge; if (!u || !this.s.flags.town_open || this.s.day > u.until) return ''; const p = this.sellPrice(u.shop, u.item); return `Market news: ${this.name(u.item)} is in demand at ${this.D.shopNames[u.shop]} — ${p} coins each until day ${u.until}.`; },

  // ---------------------------------------------------------------- caravans
  dests(from) { const s = this.s, d = []; if (from !== 'valley') d.push('valley'); if (from !== 'port' && s.gates.port) d.push('port'); if (from !== 'oasis' && s.gates.oasis) d.push('oasis'); if (from !== 'town' && s.flags.town_open && s.flags.karim === 'redeemed') d.push('town'); return d; },
  useCart(e) {
    const c = this.s.caravan, H = this.D.hubName; this.talkNpc = null;
    if (c) { if (e.hub === c.dest) return this.deliver(); if (e.hub !== c.from) return this.banner(`Your caravan is loaded for ${H[c.dest]}. Walk the road with it.`); return this.askChoice(`The caravan stands loaded for ${H[c.dest]} — ${this.loadCount()} goods on the cart.`, [{ value: 'unload', label: 'Unload it all back into your pack' }, { value: 'leave', label: 'Leave it loaded' }], v => { if (v === 'unload') { this.give(c.load); this.s.caravan = null; this.cart = null; this.amb.pending = 0; this.banner('The caravan is unloaded.'); } }); }
    if (e.hub === 'town' && this.s.flags.karim !== 'redeemed') return this.banner('No caravan runs to the closed town yet — the route needs an organizer, and the guild keeps its carts elsewhere.');
    const d = this.dests(e.hub); if (!d.length) return this.banner('No other market is open to a caravan yet — the roads must be restored first.');
    const goods = this.tradeGoods(e.hub), n = Object.values(goods).reduce((a, b) => a + b, 0); if (!n) return this.banner('You have no trade goods to load. Make something worth carrying first.');
    this.askChoice(`The carter will load every trade good in your pack: ${n} in all. Where does the caravan run?`, [...d.map(v => ({ value: v, label: `Run a caravan to ${H[v]}` })), { value: '', label: 'Not now' }], v => { if (v) this.setOut(e.hub, v, e); });
  },
  tradeGoods(hub) { const out = {}; for (const id of Object.keys(this.D.shops[this.D.hubShop[hub]].sell)) if (!/_(axe|pickaxe)$/.test(id) && this.count(id)) out[id] = this.count(id); return out; },
  loadCount() { return Object.values(this.s.caravan?.load || {}).reduce((a, b) => a + b, 0); },
  setOut(from, dest, e) {
    const load = this.tradeGoods(from); this.take(load); this.s.caravan = { from, dest, load, start: Object.values(load).reduce((a, b) => a + b, 0) }; this.cart = { x: e.x, z: e.z + 1.6, dir: 0 }; this.armCaravan(dest);
    this.banner(`Caravan loaded: ${this.loadCount()} goods for ${this.D.hubName[dest]}. Stay with the cart — the road is not safe.`); this.emit('change'); this.autosave();
  },
  armCaravan(dest, left) { const a = this.amb = { pending: 0, forced: '', cool: 0, inside: '', warn: null }; if (dest === 'port' && this.atStage('enforcers_road', 'road')) Object.assign(a, { pending: 1, forced: 'enforcer' }); if (dest === 'oasis' && this.atStage('caravan_through', 'run') && this.s.caravan.start >= 10) Object.assign(a, { pending: left ?? 2, forced: 'raider' }); if (this.s.caravan) this.s.caravan.ambushesLeft = a.pending; },
  deliver() {
    const c = this.s.caravan, shop = this.D.hubShop[c.dest], n = this.loadCount(); let earned = 0; for (const [id, k] of Object.entries(c.load)) earned += this.sellPrice(shop, id) * k; if (this.perk('Trading')) earned = Math.round(earned * 1.05);
    this.s.coins += earned; this.learn('Trading', 6 * n); this.s.caravan = null; this.cart = null; this.amb.pending = 0; for (const id of Object.keys(c.load)) delete this.s.paid?.[id];
    this.banner(`Delivered! ${n} goods sold at ${this.D.hubName[c.dest]} for ${earned} coins.`); this.emit('coins', earned); this.event(`deliver:${c.dest}`, c.start); this.emit('change'); this.autosave();
  },
  tickRoad(dt) {
    const c = this.s.caravan, a = this.amb, p = this.p; if (!c) return;
    if (this.cart) { const tx = p.x - Math.cos(p.dir) * 2.4, tz = p.z - Math.sin(p.dir) * 2.4, k = Math.min(1, dt * 2.2), dx = (tx - this.cart.x) * k, dz = (tz - this.cart.z) * k; if (p.moving) { this.cart.x += dx; this.cart.z += dz; if (Math.hypot(dx, dz) > .003) this.cart.dir = Math.atan2(dz, dx); } }
    if (a.cool > 0) a.cool -= dt; const inR = r => p.x >= r[0] && p.z >= r[1] && p.x < r[0] + r[2] && p.z < r[1] + r[3];
    if (a.warn) { a.warn.t -= dt; if (!inR(this.D.ambush[a.warn.zone].rect)) { a.warn = null; this.note('You slip off the road and the moment passes. Whatever was coming, it missed you.'); } else if (a.warn.t <= 0) { const k = a.warn.kind; a.warn = null; this.ambush(k); } return; }
    if (this.fight || this.talk || a.cool > 0) return; const zone = Object.keys(this.D.ambush).find(z => inR(this.D.ambush[z].rect)) || ''; if (!zone) { a.inside = ''; return; } if (a.inside === zone) return; a.inside = zone;
    const sure = a.pending > 0, kind = sure && a.forced || this.D.ambush[zone].kind; if (!sure && this.rnd() >= .3) return;
    if (this.level('Cartography') >= 10) { a.warn = { kind, zone, t: 4 }; this.banner('Ambush coming! Your surveyor\'s eye catches it first. Leave the road, or stand and hold.'); } else this.ambush(kind);
  },
  ambush(kind) { if (this.fight) return; if (this.amb.pending > 0) this.amb.pending--; this.s.caravan.ambushesLeft = this.amb.pending; this.startFight([kind, kind], 'caravan'); },
};
