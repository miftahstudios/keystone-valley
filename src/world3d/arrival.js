// The ride in, drawn: the cart, its donkey, the carter who leads it, and the player as the game itself draws them (scene.me), sat on the tail of the cart. Where everything is comes from core/arrival.js.
import * as T from '../../vendor/three/three.module.js'; import { Kit } from './kit.js'; import { PROP, wheel } from './props.js'; import { Person, Beast } from './people.js'; import { lerp } from './noise.js';
const DECK = .65, HIPS = .45, AXLE = [-.35, .44, .64], ROUND = .465, DONKEY = 1.38;
export class Ride {
  constructor(scene, plan) {
    this.S = scene; this.R = plan; this.t = 0; const make = (f, seed) => { const k = new Kit(seed); f(k); return k.mesh(scene.solid); }, C = this.cart = new T.Group(); C.rotation.order = 'YXZ'; C.add(make(k => PROP.cart(k, {}, 'ride'), 9)); this.wheels = [-1, 1].map(s => { const m = make(wheel, 9); m.material = scene.solid; m.position.set(AXLE[0], AXLE[1], AXLE[2] * s); C.add(m); return m; });
    this.beast = new Beast('donkey', scene.body, 4); this.beast.root.scale.setScalar(DONKEY); this.driver = new Person(plan.driver, scene.body, { seed: 6 }); this.driver.toolMat = scene.mat; this.all = [C, this.beast.root, this.driver.root]; scene.scene.add(...this.all); this.step(0);
  }
  /** While this is so the picture is the ride's; after it only the caravan is still on its way. */
  get playing() { return !this.n.over; }
  step(dt) {
    const S = this.S, n = this.n = this.R.now(this.t += dt); if (n.over) { if (S.fixed === this.view) S.fixed = null; return; }
    const c = this.R.cam(this.t, S.homeView(), { tall: S.W < S.H, still: S.reduced }); if (this.shot !== n.shot) { this.shot = n.shot; S.nature.quality(Math.min(S.quality, n.shot === 'approach' ? 1 : 2)); } /* grass is thinner where it is only seen from afar */ this.view = S.fixed = { yaw: c.yaw, pitch: c.pitch, dist: c.dist, at: [c.at[0], S.land.y(...c.at) + c.h, c.at[1]], solid: true }; S.clock = n.clock;
  }
  draw(dt, sh) {
    const S = this.S, L = S.land, n = this.n, c = n.cart, ax = [c.x - Math.cos(c.dir) * .35, c.z - Math.sin(c.dir) * .35], y0 = L.y(...ax), y1 = L.y(n.beast.x, n.beast.z), C = this.cart, up = Math.atan2(y1 - y0, 2.25), k = S.reduced ? 0 : 1; // the road is uneven: the cart leans with it, and rocks a little as it rolls
    C.position.set(c.x, y0 + Math.sin(up) * .35, c.z); C.rotation.set(Math.sin(c.d * 1.9) * .012 * k, -c.dir, up + Math.sin(c.d * 2.7) * .008 * k); for (const w of this.wheels) w.rotation.z = -c.d / ROUND;
    this.beast.pose(dt, { x: n.beast.x, y: y1, z: n.beast.z, dir: n.beast.dir, speed: n.beast.v * .8 }); this.driver.pose(dt, { x: n.driver.x, y: L.y(n.driver.x, n.driver.z), z: n.driver.z, dir: n.driver.dir, speed: n.driver.v, hold: true }); sh.push([c.x, y0, c.z, 1.15], [n.beast.x, y1, n.beast.z, .8], [n.driver.x, L.y(n.driver.x, n.driver.z), n.driver.z, .52]);
  }
  /** The player, from the cart to the ground. */
  player(dt, sh) { const S = this.S, me = S.me(), m = this.n.me, y = S.land.y(m.x, m.z), deck = this.cart.position.y - Math.sin(this.cart.rotation.z) * .95 + DECK - HIPS; me.root.visible = true; me.hold(''); me.pose(dt, { x: m.x, y: lerp(y, deck, m.up), z: m.z, dir: m.dir, speed: m.v, sit: m.sit, still: true }); if (m.up < 1) sh.push([m.x, y, m.z, .52]); }
  leave() { const S = this.S; S.scene.remove(...this.all); for (const o of this.cart.children) o.geometry.dispose(); for (const b of [this.beast, this.driver]) { b.mesh.geometry.dispose(); b.mesh.skeleton.dispose(); } if (S.fixed === this.view) S.fixed = null; S.clock = undefined; S.ride = null; S.nature.quality(S.quality); }
}
