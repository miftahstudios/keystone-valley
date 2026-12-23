// How the traveller looks: which choices there are, who may change them, and for how much. The creator, the barber, the tailor
// and the wardrobe at home all read the same list, so they can never disagree.
const PAL = { hair: ['hair', 0], hat: ['cloth', 1], hijab: ['hijab', 1], top: ['cloth', { girl: 5, boy: 1 }], leg: ['cloth', 2], shoes: ['leather', 1] };
const NAME = { hair_style: 'Hair', hair: 'Hair colour', facial_hair: 'Beard', headwear: 'Headwear', hat: 'Headwear colour', hijab_style: 'Hijab', hijab: 'Hijab colour', top_style: { girl: 'Dress', boy: 'Clothes' }, top: 'Colour', leg_style: 'Below', leg: 'Colour below', hands: 'Hands', shoes: 'Shoes', shoe_size: 'Shoe size' };
const HEAD = ['hair_style', 'hair', 'facial_hair'], CLOTHES = ['hijab_style', 'hijab', 'headwear', 'hat', 'top_style', 'top', 'leg_style', 'leg', 'hands', 'shoes', 'shoe_size'];
export const WHERE = { barber: HEAD, tailor: CLOTHES, home: [...HEAD, ...CLOTHES], creator: [...HEAD, ...CLOTHES] };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** Every choice open to this look at this place: [{ key, name, value, list: [[value, label]] }] or, for colours, list: [{ name, rgb }]. */
export function choices(D, look, where = 'creator') {
  const sex = look.gender === 'boy' ? 'boy' : 'girl', O = D.creator.options[sex], P = D.creator.palettes, out = [], legs = sex === 'girl' ? look.top_style === 'tunic' : look.top_style !== 'thobe', nm = k => typeof NAME[k] === 'string' ? NAME[k] : NAME[k][sex];
  for (const key of WHERE[where]) {
    if ((key === 'leg_style' || key === 'leg') && !legs) continue; if (key === 'hat' && (sex === 'girl' || !look.headwear || look.headwear === 'none')) continue; if (key === 'hair' && sex === 'girl' || key === 'hijab' && sex === 'boy') continue;
    if (PAL[key]) { const [p, d] = PAL[key], list = P[p].filter(c => !(sex === 'boy' && c.women_only)); out.push({ key, name: nm(key), colour: true, list, value: look[key] || P[p][typeof d === 'object' ? d[sex] : d].rgb }); }
    else if (O[key]) out.push({ key, name: nm(key), list: O[key], value: look[key] || (key === 'shoe_size' ? 'regular' : O[key][0][0]) });
  }
  return out;
}
/** The class's starter clothes laid over a look; the face, hair and skin stay. */
export function outfit(D, look, cls) { const sex = look.gender === 'boy' ? 'boy' : 'girl', o = D.looks.outfits[cls][sex], out = { ...look }; for (const k of CLOTHES) if (k !== 'shoe_size') delete out[k]; for (const [k, v] of Object.entries(o)) out[k] = PAL[k] ? D.creator.palettes[PAL[k][0]].find(c => c.name === v).rgb : v; return out; }
export function randomLook(D, look, where = 'creator', rnd = Math.random) { let l = { ...look }; const any = a => a[Math.floor(rnd() * a.length)]; if (where === 'creator') l.skin = Math.floor(rnd() * D.skins.length); for (const key of WHERE[where]) { const c = choices(D, l, where).find(c => c.key === key); if (c) l[key] = c.colour ? any(c.list).rgb : any(c.list)[0]; } return l; }
export const lookRules = {
  lookFee(where) { return this.D.looks.fees[where] || 0; },
  /** Why this change cannot be made, or ''. */
  lookBlock(next, where) {
    const keys = WHERE[where]; if (!keys || where === 'creator') return 'That is not done here.'; const now = this.s.look, all = [...new Set([...Object.keys(now), ...Object.keys(next)])]; if (all.some(k => !keys.includes(k) && !same(now[k], next[k]))) return 'That is not done here.';
    const was = choices(this.D, now, where), then = choices(this.D, next, where); for (const c of then) if (!(c.colour ? c.list.some(x => same(x.rgb, c.value)) : c.list.some(x => x[0] === c.value))) return 'There is no such choice.';
    if (same(was.map(c => [c.key, c.value]), then.map(c => [c.key, c.value]))) return 'Nothing is changed yet.'; if (where === 'home' && !this.s.home.some(f => f.item === 'wardrobe')) return 'There is no wardrobe in your house.';
    const fee = this.lookFee(where); return this.s.coins < fee ? `That is ${fee} coins, and you have ${this.s.coins}.` : '';
  },
  setLook(next, where) { const why = this.lookBlock(next, where); if (why) { this.banner(why); return false; } const fee = this.lookFee(where); this.s.coins -= fee; this.s.look = JSON.parse(JSON.stringify(next)); this.banner(fee ? `Done, for ${fee} coins.` : 'You change, and close the wardrobe.'); this.emit('change'); this.autosave(); return true; },
};
