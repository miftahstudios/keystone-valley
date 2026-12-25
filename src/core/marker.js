// A spot the player has marked for themselves. A guide only: nothing else in the rules reads it.
const HALF = 72, MIDDLE = 48; // the valley reaches 72 metres each way from here
export const markerRules = {
  /** Marks a spot, in place of the one before. Not in the cistern: its map is another one. */
  setMarker(x, z) { if (this.cave) return false; const r = v => Math.round(v * 10) / 10; this.s.marker = [r(Math.max(MIDDLE - HALF, Math.min(MIDDLE + HALF, x))), r(Math.max(-HALF, Math.min(HALF, z)))]; this.emit('change'); return true; },
  clearMarker() { this.s.marker = null; this.emit('change'); },
};
/** The marker of a save, if it is one. */
export const goodMarker = m => Array.isArray(m) && m.length === 2 && m.every(Number.isFinite) ? m : null;
