// A small lit stage of its own, apart from the valley: heads for the talk medallions, and the whole figure for the making of a traveller.
import * as T from '../../vendor/three/three.module.js'; import { surface, U } from './material.js'; import { Kit, HUE, hex, tone } from './kit.js'; import { Person } from './people.js'; import { lerp } from './noise.js';
const HEAD = { yaw: .3, y: 1.7, r: 1.02 };
export class Stage {
  constructor(view) {
    this.view = view; const S = this.scene = new T.Scene(); this.eye = new T.PerspectiveCamera(24, 1, .1, 60); this.mat = surface({ fade: false, skinned: true }); this.hard = surface({ fade: false }); this.cache = new Map();
    this.key = new T.DirectionalLight(0xfff0da, 2.9); this.key.position.set(-2.2, 4.4, 4.2); this.key.target.position.set(0, .9, 0); this.key.castShadow = true; const s = this.key.shadow; s.mapSize.set(1024, 1024); s.bias = -.0006; s.normalBias = .02; Object.assign(s.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, near: 1, far: 12 });
    this.rim = new T.DirectionalLight(0x9fc4ff, 1.5); this.rim.position.set(2.6, 2.6, -3.2); this.fill = new T.HemisphereLight(0xe9f1ff, 0x8a7352, 1.35); S.add(this.key, this.key.target, this.rim, this.rim.target, this.fill);
    this.wall = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, c: { value: new T.Vector2(.5, .5) }, k: { value: 1 } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4( position.xy, 1., 1. ); }', fragmentShader: 'varying vec2 v; uniform vec3 a, b; uniform vec2 c; uniform float k; void main() { vec2 d = ( v - c ) * vec2( k, 1. ); gl_FragColor = vec4( mix( a, b, smoothstep( .05, .85, length( d ) ) ), 1. ); }' })); this.wall.frustumCulled = false; this.wall.renderOrder = -20; S.add(this.wall); this.turn = .35; this.spin = 1;
  }
  back(a, b, cx = .5, cy = .5, k = 1) { const u = this.wall.material.uniforms; u.a.value.setRGB(...a); u.b.value.setRGB(...b); u.c.value.set(cx, cy); u.k.value = k; }
  render() { const gl = this.view.gl, n = U.night.value, due = gl.shadowMap.needsUpdate; U.night.value = 0; this.scene.environment = this.view.scene.environment; this.scene.environmentIntensity = .45; gl.shadowMap.needsUpdate = true; gl.render(this.scene, this.eye); U.night.value = n; gl.shadowMap.needsUpdate = due; }
  turnBy(a) { this.turn += a; this.rest = 2.5; }
  wear(key, look) { if (this.worn === key) return; this.worn = key; const o = { worn: this.gear || undefined }; if (this.me) this.me.wear(look, o); else { this.me = new Person(look, this.mat, { ...o, seed: 3, scale: 1 }); this.scene.add(this.me.root); } this.me.pose(0, { x: 0, y: .17, z: 0, dir: 0, speed: 0, still: true }); }
  /** The whole figure on its plinth, drawn into its own canvas; called once a frame while a dressing screen is open. */
  tick(dt, still) {
    const c = this.cv2; if (!c?.isConnected || !this.me || !c.clientWidth) return false;
    if (!this.set) { const k = new Kit(12); k.foot = null; k.use('ashlar', HUE.stone).lathe(0, 0, 0, [[.98, -.5], [.98, .02], [.93, .06]], { seg: 48 }); k.use('ashlar', tone(HUE.stone, 1.06)).lathe(0, 0, 0, [[.86, .06], [.86, .12], [.82, .15], [0, .15]], { seg: 48 }); k.use('cloth', hex('#7c3527')).lathe(0, .15, 0, [[.7, 0], [.69, .018], [0, .018]], { seg: 48 }); k.use('cloth', hex('#d8b978')).lathe(0, .1515, 0, [[.6, .018], [.55, .0185]], { seg: 48 }); k.use('cloth', hex('#274d57')).lathe(0, .1518, 0, [[.4, .0185], [0, .019]], { seg: 8 }); this.set = k.mesh(this.hard); this.scene.add(this.set); }
    this.set.visible = this.me.root.visible = true; if ((this.rest = Math.max(0, (this.rest || 0) - dt)) === 0 && !still) this.turn += dt * .35; this.me.ry = this.turn; this.me.pose(dt, { x: 0, y: .17, z: 0, dir: Math.PI / 2 - this.turn, speed: 0, still: true });
    const gl = this.view.gl, cv = this.view.cv, r = gl.getPixelRatio(), d = Math.min(2, devicePixelRatio || 1), f = Math.min(1, cv.width / (c.clientWidth * d), cv.height / (c.clientHeight * d)), w = Math.round(c.clientWidth * d * f), h = Math.round(c.clientHeight * d * f), full = gl.getViewport(new T.Vector4()), E = this.eye, a = w / h;
    E.aspect = a; E.fov = 22; const far = Math.max(2.3, 1.2 / a) / 2 / Math.tan(11 * Math.PI / 180); const Z = this.zoom; if (Z) { E.position.set(0, Z.h + (Z.up || 0), far * Z.d); E.lookAt(0, Z.h, 0); } else { E.position.set(0, 1.4, far); E.lookAt(0, 1.02, 0); } E.updateProjectionMatrix(); this.back([.36, .47, .46], [.05, .085, .1], .5, .58, a);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.setViewport(0, 0, w / r, h / r); gl.setScissor(0, 0, w / r, h / r); gl.setScissorTest(true); this.render(); (this.x2d = c.getContext('2d')).drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h); gl.setScissorTest(false); gl.setViewport(full); return true;
  }
  /** One head, square, as a canvas. Kept, so a face is drawn once however often it speaks. */
  portrait(key, look) {
    let c = this.cache.get(key); if (c) return c; const gl = this.view.gl, cv = this.view.cv, r = gl.getPixelRatio(), px = Math.min(320, cv.width, cv.height), full = gl.getViewport(new T.Vector4());
    const p = new Person(look, this.mat, { seed: 4, scale: 1 }); p.pose(0, { x: 0, y: 0, z: 0, dir: Math.PI / 2, speed: 0, still: true }); p.ry = 0; p.root.rotation.y = 0; if (this.set) this.set.visible = false; if (this.me) this.me.root.visible = false; this.scene.add(p.root); p.B[4].rotation.set(.02, .08, 0);
    const E = this.eye; E.clearViewOffset(); E.fov = 24; E.aspect = 1; E.position.set(Math.sin(HEAD.yaw) * HEAD.r * 1.35, HEAD.y + .04, Math.cos(HEAD.yaw) * HEAD.r * 1.35); E.lookAt(0, HEAD.y - .085, 0); E.updateProjectionMatrix(); this.back([.30, .40, .42], [.055, .09, .11], .5, .6);
    gl.setViewport(0, 0, px / r, px / r); gl.setScissor(0, 0, px / r, px / r); gl.setScissorTest(true); this.render(); c = document.createElement('canvas'); c.width = c.height = 320; c.getContext('2d').drawImage(cv, 0, cv.height - px, px, px, 0, 0, 320, 320); gl.setScissorTest(false); gl.setViewport(full);
    this.scene.remove(p.root); p.mesh.geometry.dispose(); p.mesh.skeleton.dispose(); if (this.cache.size > 60) this.cache.clear(); this.cache.set(key, c); return c;
  }
}
