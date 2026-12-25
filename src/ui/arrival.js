// The ride in, on the page: it hides everything else, waits for the end or for Skip, and then hands over to the game exactly as a new game has always begun.
import { Ride } from '../world3d/arrival.js';
const $ = id => document.getElementById(id), NOT = /^(Shift|Control|Alt|AltGraph|Meta|OS|CapsLock|NumLock|ScrollLock|Fn|Unidentified|Audio.*|Volume.*|Media.*)$/;
export class Arrival {
  constructor(ui) { this.ui = ui; this.on = false; $('skip').addEventListener('click', () => this.end()); addEventListener('keydown', e => this.key(e), true); }
  /** Called when a traveller has been made, and from nowhere else. */
  start(slot) {
    const { ui } = this, plan = ui.g.rideIn(); if (!plan) return ui.begin(slot); this.slot = slot; try { ui.slots.write(slot, ui.g.save()); } catch { } // closed half-way, the save opens where the game starts
    this.on = true; ui.scene.ride?.leave(); ui.scene.titled = false; ui.scene.ride = new Ride(ui.scene, plan); $('front').hidden = true; const R = $('ride'); R.className = ''; R.hidden = false; $('skip').focus({ preventScroll: true }); ui.sound.start();
  }
  /** Any key skips; one still held down from the page before does not, nor one that belongs to the computer. */
  key(e) { if (!this.on) return; if (e.ctrlKey || e.metaKey || e.altKey || NOT.test(e.key) || /^F\d+$/.test(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) this.end(); }
  /** Called after each picture. */
  frame() { if (this.on && !this.ui.scene.ride.playing) this.end(true); }
  end(whole) {
    if (!this.on) return; this.on = false; const { ui } = this, S = ui.scene, g = ui.g; if (!whole) S.ride.leave(); S.clock = undefined; g.p.dir = -Math.PI / 2; S.settle(); const R = $('ride'); R.className = 'out'; setTimeout(() => { if (!this.on) R.hidden = true; }, 600); ui.begin(this.slot);
  }
}
