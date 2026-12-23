// From the saved choices, or from what is worn, to what the figure maker needs.
export function playerLook(look, D) {
  const P = D.creator.palettes, girl = look.gender === 'girl', c = (k, pal, d) => look[k] || pal[d].rgb, shoes = c('shoes', P.leather, 1), o = { skin: D.skins[look.skin ?? 2], shoes, shoeSize: { small: .9, large: 1.13 }[look.shoe_size] || 1 };
  if (look.hands === 'gloves') o.gloves = shoes; if (look.hands === 'bracers') o.bracers = shoes; const top = c('top', P.cloth, girl ? 5 : 1), leg = c('leg', P.cloth, 2);
  if (girl) { Object.assign(o, { hijab: c('hijab', P.hijab, 1), hijabStyle: look.hijab_style || 'wrapped' }); if (look.top_style === 'tunic') Object.assign(o, look.leg_style === 'trousers' ? { style: 'shirt', shirt: top, trousers: leg, wide: true } : { style: 'dress', dress: leg, tunic: top }); else Object.assign(o, { style: 'dress', dress: top, abaya: look.top_style === 'abaya' }); }
  else { const hat = look.headwear && look.headwear !== 'none' ? c('hat', P.cloth, 1) : null, hair = c('hair', P.hair, 0); Object.assign(o, { hair, hairStyle: look.hair_style || 'crop', beard: look.facial_hair === 'none' ? null : hair, beardStyle: look.facial_hair, kufi: look.headwear === 'kufi' ? hat : null, cap: look.headwear === 'cap' ? hat : null }, look.top_style === 'thobe' ? { style: 'robe', robe: top } : { style: 'shirt', shirt: top, trousers: leg, belt: look.top_style !== 'shirt', sirwal: look.leg_style === 'sirwal' }); }
  return o;
}
export function wornLook(worn, D) { const o = {}, c = s => worn[s] && D.items[worn[s]].color; for (const s of ['cape', 'body', 'shield', 'head', 'weapon']) if (worn[s]) o[s] = c(s); o.staff = /staff/.test(worn.weapon || ''); return o; }
export const FOE = {
  enforcer: { style: 'shirt', skin: [.66, .48, .35], shirt: [.24, .25, .32], trousers: [.14, .14, .18], vest: [.42, .13, .13], belt: true, beard: [.12, .09, .07] }, raider: { style: 'shirt', skin: [.62, .45, .32], shirt: [.62, .5, .33], trousers: [.4, .32, .22], vest: [.35, .24, .15], belt: true, kufi: [.55, .28, .18], beard: [.12, .09, .07] },
};
