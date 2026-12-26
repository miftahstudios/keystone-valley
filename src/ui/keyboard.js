// The player's own keys: what is pressed, what the screen calls each key, and the list in Settings where a key is changed. Which key may do what is keys.js.
import { ACTIONS, GROUPS, shipped, clean, kept, find, bind, allowed, label } from './keys.js';
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), OF = Object.fromEntries(ACTIONS.map(a => [a.id, a]));
export class Keys {
  constructor(ui, set) {
    this.ui = ui; this.map = clean(set.keys); this.printed = {}; this.wait = this.asks = null; this.said = '';
    navigator.keyboard?.getLayoutMap?.().then(m => { this.printed = Object.fromEntries(m); this.show(); ui.html = {}; ui.dirty = true; }).catch(() => { }); // what is printed on this keyboard, where the browser tells
    addEventListener('keyup', e => { if (e.code === this.took) { this.took = ''; e.preventDefault(); } }, true); // a button in focus is not pressed by the key it was waiting for
  }
  at(where, e) { return find(this.map, where, e.code); }
  name(id, i = 0) { return label(this.map[id][i], this.printed); }
  /** A small key for a button. */
  cap(id) { return `<kbd>${esc(this.name(id))}</kbd>`; }
  /** The keys that stand on the page for good: the ribbon, and the knobs round the small map. */
  show() { for (const k of document.querySelectorAll('[data-key]')) k.textContent = this.name(k.dataset.key); for (const b of document.querySelectorAll('[data-title]')) { const [t, id] = b.dataset.title.split('|'); b.title = `${t} (${this.name(id)})`; } }
  set(map) { this.map = map; const k = kept(map); if (Object.keys(k).length) this.ui.set.keys = k; else delete this.ui.set.keys; this.wait = this.asks = null; this.ui.held.clear(); this.ui.scene.spin = this.ui.scene.tilt = 0; this.show(); this.ui.html = {}; this.ui.keepSet(); }
  // ---- changing one
  start(arg) { const [id, i] = arg.split('|'), same = this.wait && this.wait.id === id && this.wait.i === +i; this.asks = null; this.said = ''; this.wait = same ? null : { id, i: +i }; }
  stop() { this.wait = this.asks = null; this.said = ''; }
  reset() { this.set(shipped()); this.said = 'Every key is as it was.'; }
  swap() { const s = this.asks; if (!s?.swap) return; this.set(s.swap); this.said = 'The two keys have changed places.'; }
  /** The key that was pressed for the action that waits. */
  take(e) {
    if (e.repeat) return; e.preventDefault(); e.stopPropagation(); const { id, i } = this.wait, c = e.code, was = this.map[id][i]; if (/^(Control|Alt|Meta|OS)/.test(c) || !c) return; this.took = c; this.ui.dirty = true;
    if (e.key.length === 1 && !e.shiftKey && !this.printed[c]) this.printed[c] = e.key; const N = label(c, this.printed); if (!allowed(c)) { this.said = `${N} belongs to the browser. Press another key.`; return; } if (c === was) { this.stop(); return; }
    const r = bind(this.map, id, i, c); if (r.map) { this.set(r.map); this.said = `${OF[id].name}: ${N}.`; return; } this.asks = { id, i, code: c, clash: r.clash, swap: r.swap }; this.wait = null;
  }
  html(btn) {
    const W = this.wait, A = this.asks, at = (id, i) => W?.id === id && W.i === i, N = A && label(A.code, this.printed), who = A && [...new Set(A.clash.map(c => `“${c.name}”`))].join(' and ');
    const one = a => `<li><span>${a.name}</span><span class="caps">${a.keys.map((_, i) => btn(at(a.id, i) ? 'Press a key' : esc(this.name(a.id, i)), 'bind', { arg: `${a.id}|${i}`, c: 'sm key ' + (at(a.id, i) ? 'on' : ''), title: `Change the key of “${a.name}”` })).join('')}</span></li>`;
    const tell = (id) => A?.id === id ? `<li class="clash" role="alert"><p>${esc(N)} is already ${who}. ${A.swap ? 'Change the two over, or choose another key.' : 'Those two cannot change places. Choose another key.'}</p><div class="acts">${A.swap ? btn('Change them over', 'keyswap', { c: 'sm go' }) : ''}${btn('Choose another key', 'bind', { arg: `${A.id}|${A.i}`, c: 'sm' })}${btn('Leave it', 'keystop', { c: 'sm' })}</div></li>` : '';
    return `<p class="dim">Choose a key to change it, then press the new one. Choose it again to leave it as it is.</p><p class="said" role="status">${esc(this.said)}</p>${GROUPS.map(g => `<h4 class="kg">${g}</h4><ul class="binds">${ACTIONS.filter(a => a.group === g).map(a => one(a) + tell(a.id)).join('')}</ul>`).join('')}<div class="acts">${btn('Reset controls to defaults', 'keyreset')}</div>`;
  }
}
