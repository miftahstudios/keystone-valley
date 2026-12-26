// Which key does what. A key is known by its place on the keyboard (e.code), so a change holds whatever letters are printed there. Nothing here listens: ui.js asks what a key means where the player is.
/** Where a key can be live: W in the valley, H on a hunt (the valley's keys go on working there), T in a talk, F in a fight, P placing furniture, C photo mode. */
const VALLEY = 'WH', ALL = 'WHTFPC', MOST = 'WHTFP';
export const GROUPS = ['Walking and doing', 'Panels', 'The view', 'In a fight', 'In a talk', 'On a hunt', 'Placing furniture', 'Photo mode'];
const row = (g, live, L) => L.map(([id, name, ...keys]) => ({ id, name, keys, live: typeof live === 'string' ? live : live[id] || VALLEY, group: GROUPS[g] }));
export const ACTIONS = [
  ...row(0, { run: MOST }, [['up', 'Walk up', 'KeyW', 'ArrowUp'], ['down', 'Walk down', 'KeyS', 'ArrowDown'], ['left', 'Walk left', 'KeyA'], ['right', 'Walk right', 'KeyD'], ['run', 'Walk or run', 'KeyX'], ['use', 'Use the nearest thing', 'KeyF'], ['choose', 'Choose from the things close by', 'KeyC'], ['pick', 'Pick up the nearest furniture', 'KeyG']]),
  ...row(1, { pause: ALL, photo: 'WHC' }, [['inv', 'Inventory', 'Digit1'], ['equip', 'Equipment', 'Digit2'], ['skills', 'Skills', 'Digit3'], ['quests', 'Quests', 'Digit4'], ['journal', 'Journal', 'Digit5'], ['map', 'Map', 'KeyM'], ['letters', 'The Sealed Letter in hand', 'KeyL'], ['photo', 'Photo mode', 'KeyP'], ['pause', 'Close, or open Settings', 'Escape']]),
  ...row(2, { walls: MOST }, [['turnL', 'Turn the view left', 'KeyQ', 'ArrowLeft'], ['turnR', 'Turn the view right', 'KeyE', 'ArrowRight'], ['raise', 'Raise the view', 'KeyR', 'PageUp'], ['lower', 'Lower the view', 'KeyT', 'PageDown'], ['closer', 'Closer', 'Equal'], ['further', 'Further', 'Minus'], ['see', 'See inside buildings', 'KeyV'], ['walls', 'Full walls, half walls or no walls', 'KeyB']]),
  ...row(3, 'F', [['hold', 'Hold your ground', 'Space'], ['heavy', 'Heavy hold', 'KeyE'], ['brace', 'Brace', 'KeyQ']]),
  ...row(4, 'T', [['next', 'Next line', 'Space', 'Enter']]),
  ...row(5, 'H', [['take', 'Take, or hold to draw the bow', 'Space']]),
  ...row(6, 'P', [['pushU', 'Move it up', 'ArrowUp'], ['pushD', 'Move it down', 'ArrowDown'], ['pushL', 'Move it left', 'ArrowLeft'], ['pushR', 'Move it right', 'ArrowRight'], ['spin', 'Turn it', 'KeyR'], ['put', 'Put it down', 'Enter']]),
  ...row(7, 'C', [['camUp', 'Forward', 'KeyW', 'ArrowUp'], ['camDown', 'Back', 'KeyS', 'ArrowDown'], ['camLeft', 'Left', 'KeyA', 'ArrowLeft'], ['camRight', 'Right', 'KeyD', 'ArrowRight'], ['camHigh', 'Up', 'KeyR'], ['camLow', 'Down', 'KeyF'], ['snap', 'Take the picture', 'Enter']]),
];
const BY = Object.fromEntries(ACTIONS.map(a => [a.id, a])), meet = (a, b) => [...a].some(c => b.includes(c));
/** The number keys choose a reply in a talk. They are printed on the replies and cannot be changed. */
const REPLY = { id: 'reply', name: 'Choose a reply, in a talk', live: 'T' }, isReply = c => /^(Digit|Numpad)[1-9]$/.test(c);
export const shipped = () => Object.fromEntries(ACTIONS.map(a => [a.id, [...a.keys]]));
const PAD = { NumpadEnter: 'Enter', NumpadAdd: 'Equal', NumpadSubtract: 'Minus' };
/** A key of the number pad stands for its twin above the letters. */
export const plain = c => PAD[c] || (/^Numpad\d$/.test(c) ? c.replace('Numpad', 'Digit') : c);
/** What this key does here, or undefined. */
export const find = (map, where, code) => { const at = c => ACTIONS.find(a => a.live.includes(where) && map[a.id].includes(c))?.id; return at(code) || at(plain(code)); };
/** May this key be given to an action? Not the ones the browser or the computer keeps for itself. */
export const allowed = c => typeof c === 'string' && /^(Key[A-Z]|Digit\d|Numpad\w+|Arrow\w+|Page(Up|Down)|Home|End|Insert|Delete|Space|Enter|Escape|Backspace|Shift(Left|Right)|Minus|Equal|Bracket(Left|Right)|Semicolon|Quote|Backquote|Backslash|Comma|Period|Slash|Intl\w+)$/.test(c);
/** Who has this key already, among all that can be pressed at the same moment. */
export function clashes(map, id, i, code) { const L = ACTIONS.flatMap(a => meet(a.live, BY[id].live) ? map[a.id].map((c, j) => c === code && !(a.id === id && i === j) ? { id: a.id, i: j, name: a.name } : null).filter(Boolean) : []); if (isReply(code) && meet(BY[id].live, REPLY.live)) L.push({ id: REPLY.id, i: 0, name: REPLY.name }); return L; }
/** Gives an action a key. { map } when it is done; { clash, swap } when the key has work already, swap being what changing the two over would make, or null where that would put two on one key. */
export function bind(map, id, i, code) {
  const next = Object.fromEntries(Object.entries(map).map(([k, v]) => [k, [...v]])), old = map[id][i], C = clashes(map, id, i, code); next[id][i] = code; if (!C.length) return { map: next };
  if (C.some(c => c.id === REPLY.id)) return { clash: C, swap: null }; for (const c of C) next[c.id][c.i] = old; const good = [{ id, i }, ...C].every(c => !clashes(next, c.id, c.i, next[c.id][c.i]).length); return good && C.every(c => c.id === id) ? { map: next } : { clash: C, swap: good ? next : null };
}
/** Only what differs from the shipped keys, for the settings. */
export const kept = map => Object.fromEntries(ACTIONS.filter(a => a.keys.some((c, i) => map[a.id][i] !== c)).map(a => [a.id, [...map[a.id]]]));
/** The whole map from what was kept. Anything that cannot be right gives the shipped keys back. */
export function clean(saved) {
  const m = shipped(); if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return m;
  for (const [id, k] of Object.entries(saved)) { if (!BY[id] || !Array.isArray(k) || k.length !== BY[id].keys.length || !k.every(allowed)) return shipped(); m[id] = [...k]; }
  return ACTIONS.every(a => m[a.id].every((c, i) => !clashes(m, a.id, i, c).length)) ? m : shipped();
}
const NAME = { Space: 'Space', Escape: 'Esc', Enter: 'Enter', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', PageUp: 'Page Up', PageDown: 'Page Down', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Backquote: '`', Backslash: '\\', Comma: ',', Period: '.', Slash: '/', NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num *', NumpadDivide: 'Num /', NumpadDecimal: 'Num .', NumpadEnter: 'Num Enter' };
/** What to call a key on the screen. `printed` says what stands on it, where the browser knows. */
export const label = (c, printed = {}) => { const p = printed[c]; if (p && p.trim() && !/^Numpad/.test(c)) return p.length === 1 ? p.toUpperCase() : p; return NAME[c] || (/^Key|^Digit/.test(c) ? c.slice(-1) : /^Numpad\d/.test(c) ? `Num ${c.slice(-1)}` : c); };
