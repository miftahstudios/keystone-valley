// How far up its own ladder a thing stands: 1 to 6, or 0 for what has no ladder. The item pictures show it as small notches, because the makes of one thing are otherwise told apart by their colour alone.
const TOOLS = ['starter', 'copper', 'iron', 'steel', 'gold', 'masterwork'], METALS = ['copper', 'iron', 'steel', 'silver', 'gold'];
export function rank(D, it) { if (it.tier) return D.equip.tiers.findIndex(t => t.id === it.tier) + 1; const m = /^([a-z]+)_(axe|pickaxe|ore|bar)$/.exec(it.id); return m ? (/axe/.test(m[2]) ? TOOLS : METALS).indexOf(m[1]) + 1 : 0; }
