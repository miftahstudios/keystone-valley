// The front page, the three saves, and the making of a traveller.
import { btn, esc, origins, reading } from './panels.js'; import { field, swatch, rows, pick } from './look.js'; import { outfit, randomLook } from '../core/looks.js';
export function mountFront(ui) {
  const F = document.getElementById('front'), D = ui.g.D; let m = null, ask = 0;
  const clean = l => l.trim().replace(/\s+/g, ' ');
  function title() {
    m = null; ui.doll.hide(); F.hidden = false; F.className = ''; F.innerHTML = `<main class="title"><h1>Keystone Valley</h1><p>Gather, build and trade. Mend the roads, and the masjid at the heart of the valley, one stage at a time.</p>${[1, 2, 3].map(i => { const s = ui.slots.info(i); if (!s) return `<div class="slot">${btn(`New traveller<small>Save ${i}, empty</small>`, 'new', { arg: i })}</div>`; if (s.broken) return `<div class="slot">${btn(`Save ${i} cannot be read<small>It may be damaged.</small>`, 'none', { off: true })}${btn('Delete', 'del', { arg: i })}</div>`; return `<div class="slot">${btn(`${s.gold ? `<span class="gold">${esc(s.name)}</span>` : esc(s.name)}<small>${s.one ? 'One Journey. ' : ''}${D.classes[s.cls]?.name || ''}, day ${s.day}, ${s.qp} Quest Points, masjid stage ${s.stage} of 5</small>`, 'load', { arg: i, c: 'go' })}${ask === i ? btn('Yes, delete it', 'delyes', { arg: i }) + btn('Keep', 'delno') : btn('Delete', 'del', { arg: i })}</div>`; }).join('')}<div class="reads"><h2>Reading</h2>${reading(ui.set)}</div><div class="acts">${btn('Settings', 'settings')}${btn('Credits', 'credits')}</div><p id="fmsg" class="bad" role="alert"></p></main>`;
  }
  const fresh = (gender, skin = 2, cls = 'craftsman') => outfit(D, { gender, skin }, cls), group = (name, html) => `<fieldset><legend>${name}</legend>${html}</fieldset>`;
  function make() {
    const l = m.look, girl = l.gender === 'girl', side = F.querySelector('.choose')?.scrollTop, top = F.scrollTop, had = document.activeElement?.dataset; F.className = 'solid';
    const press = (label, act, arg, on, c = '') => btn(label, act, { arg, c: `pick ${c} ${on ? 'on' : ''}` });
    F.innerHTML = `<div class="maker"><div class="show"><p class="hint">Drag to turn</p></div><div class="choose"><h1>Your traveller</h1>${group('Who you are', `<div class="field"><label for="who">Name</label><input id="who" type="text" maxlength="18" autocomplete="off" value="${esc(m.name)}" placeholder="Traveller"></div>${field('You are', press('A sister', 'who', 'girl', girl) + press('A brother', 'who', 'boy', !girl))}${field('Skin', D.skins.map((c, i) => swatch(c, (l.skin ?? 2) === i, 'skin', i, `Skin tone ${i + 1}`)).join(''))}`)}${group('Your trade', `<div class="classes">${D.classOrder.map(c => press(`<b>${D.classes[c].name}</b><small>${esc(D.classes[c].perk)} Learns ${esc(D.classes[c].skills.join(', '))} 10% faster.</small>`, 'cls', c, m.cls === c)).join('')}</div><p class="dim">Choosing a trade puts on its starting clothes. Change them below as you like.</p>`)}${group('Where you come from', `<div class="classes">${origins(D, m.bg, 'bg')}</div><p class="dim">Chosen once, and never changed. Each brings four goals of its own.</p>`)}${group('How hard the valley is', `<div class="classes">${Object.entries(D.people.modes).map(([k, o]) => press(`<b>${o.name}</b><small>${esc(o.text)}</small>`, 'mode', k, m.mode === k)).join('')}</div>${field('One Journey', press('Off', 'one', '', !m.one) + press('On', 'one', '1', m.one))}<p class="dim">${m.one ? 'One save, kept as you go. You cannot go back to an earlier one. Finish the story this way and your name is written in gold.' : 'With One Journey on, the game keeps a single save as you go, and nothing can be taken back.'}</p>`)}${group('Your looks', rows(D, l, 'creator'))}</div><div class="acts foot">${btn('Set out', 'go', { c: 'go' })}${btn('Surprise me', 'any')}${btn('Start again', 'reset')}${btn('Back', 'back')}</div></div>`;
    F.scrollTop = top; if (side) F.querySelector('.choose').scrollTop = side; if (had?.act) [...F.querySelectorAll(`[data-act="${had.act}"]`)].find(b => b.dataset.arg === had.arg)?.focus({ preventScroll: true }); ui.doll.show(F, l);
  }
  F.addEventListener('input', e => { if (e.target.id === 'who') m.name = e.target.value; }); F.addEventListener('submit', e => e.preventDefault());
  F.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, arg = b.dataset.arg; ui.sound.wake();
    switch (a) {
      case 'new': m = { slot: +arg, name: '', cls: 'craftsman', bg: 'caravan', mode: 'standard', one: false, look: fresh('girl') }; make(); F.scrollTop = 0; return;
      case 'load': try { ui.g.load(ui.slots.read(+arg)); ui.begin(+arg); } catch (x) { document.getElementById('fmsg').textContent = `That save would not open: ${x.message}`; } return;
      case 'text': case 'contrast': ui.act(a, arg); title(); return F.querySelector(`[data-act="${a}"][data-arg="${arg}"]`)?.focus();
      case 'settings': case 'credits': return ui.open({ panel: a });
      case 'del': ask = +arg; return title(); case 'delyes': ui.slots.clear(+arg); ask = 0; return title(); case 'delno': ask = 0; return title(); case 'back': return title();
      case 'who': if (arg !== m.look.gender) m.look = fresh(arg, m.look.skin, m.cls); return make(); case 'bg': m.bg = arg; return make(); case 'mode': m.mode = arg; return make(); case 'one': m.one = !!arg; return make(); case 'cls': m.cls = arg; m.look = outfit(D, m.look, arg); return make(); case 'skin': m.look = { ...m.look, skin: +arg }; return make();
      case 'lookopt': case 'lookcol': m.look = pick(D, m.look, 'creator', a, arg); return make(); case 'any': m.look = randomLook(D, m.look); return make(); case 'reset': m.look = fresh(m.look.gender, 2, m.cls); return make();
      case 'go': { const s = m; m = null; ui.doll.hide(); ui.g.start({ name: clean(s.name) || 'Traveller', cls: s.cls, look: s.look, bg: s.bg, mode: s.mode, one: s.one }); ui.arrival.start(s.slot); }
    }
  });
  /** Back from a window: what was changed there shows here too. */
  const back = act => { if (m) return; title(); F.querySelector(`[data-act="${act}"]`)?.focus({ preventScroll: true }); };
  title(); return { title, back };
}
