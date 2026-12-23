// The ground as real terrain: heights, blended surfaces, water you can see into, and the far hills.
import * as T from '../../vendor/three/three.module.js'; import { groundLayers, noiseTex } from './textures.js'; import { U } from './material.js'; import { noise, clamp, lerp, step } from './noise.js'; import { pathDist } from '../core/world.js';
const X0 = -32, Z0 = -80, SX = 160, SZ = 160, Q = 2, NX = SX * Q + 1, NZ = SZ * Q + 1, M = 1024, WATER = -.28;
export const AREA = [X0, Z0, SX, SZ];
/** Ground that must be level, whatever the hills do: [x0, z0, x1, z1, how far the level ground eases out]. */
const LEVEL = [[-10.5, -20, 17, -2, 5], [31, -19, 71, 13, 7], [-17, 4, -9, 12, 3], [-17.5, -18.5, -9.5, -10, 3], [82, 24, 98, 26, 3], [72, 0, 100, 8, 5], [84, 36, 118, 68, 6], [-21, 49, -9, 61, 4]];
const box = (x, z, r) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3]));
export const MACRO = `vec3 macro( vec2 w, vec3 c, sampler2D nt, float green ) { vec4 a = texture2D( nt, w * .011 ), b = texture2D( nt, w * .047 + .3 ); c *= .80 + .24 * a.g + .20 * b.r; vec3 warm = vec3( 1.22, 1.03, .60 ), cool = vec3( .74, .98, .70 ); return mix( c, c * mix( cool, warm, smoothstep( .28, .72, a.r * .6 + b.g * .4 ) ), green ); }`;
export class Land {
  constructor(world, D) { this.W = world; this.D = D; this.R = world.R; this.group = new T.Group(); this.bake(); this.masks(); this.ground(); this.water(); }
  /** Metres to the water's edge; less than nothing in the water. */
  wet(x, z) { const R = this.R; let d = Math.hypot(x - R.pond.pos[0], z - R.pond.pos[1]) - R.pond.r - Math.sin(Math.atan2(z - 8, x - 14.5) * 3) * .12; for (const s of this.W.streams) d = Math.min(d, pathDist(x, z, s) - R.stream_width / 2 + noise(x * .8, z * .8) * .16); return d; }
  sea(x, z) { const S = this.R.sea, wide = Math.max(0, x - 116) * 1.6, c = noise(z * .16, 4) * 1.1 + noise(z * .6, 9) * .3; return Math.max(S[0] - x + c, S[1] - wide - z, z - S[3] - wide); }
  shape(x, z) { // the hills alone
    let h = noise(x / 15 + 3, z / 15) * .62 + noise(x / 34, z / 34 + 9) * 1.05 + noise(x / 5.5, z / 5.5) * .09; const pass = step(20, 30, x) * step(76, 68, x) * step(-22, -34, z); h *= 1 + pass * .7;
    const out = Math.max(-25 - x, x - 121, -73 - z, z - 73, Math.min(x - 74, -25.5 - z)); if (out > 0) { const far = step(0, 26, out), up = step(0, 90, out), crag = Math.abs(noise(x / 17, z / 17)) * 7 + Math.abs(noise(x / 41 + 5, z / 41)) * 15, north = step(6, 30, x) * step(150, 90, x) * step(-40, -78, z); h += far * (3.2 + noise(x / 21, z / 21 + 2) * 2.2) + up * (9 + crag * .55) + north * (far * 9 + up * 26 + crag * (far * 1.3 + up)); } return h;
  }
  bake() {
    const H = this.H = new Float32Array(NX * NZ), F = new Float32Array(NX * NZ).fill(1), big = [...LEVEL]; for (const e of this.W.ents) if (e.solid !== false && e.hx * e.hz > .3 && !['silt', 'plot', 'upgrade'].includes(e.kind)) big.push([e.x - e.hx - .5, e.z - e.hz - .5, e.x + e.hx + .5, e.z + e.hz + .5, 2.6]); for (const r of Object.values(this.R.rooms)) big.push([...r.rect.map((v, i) => v + (i < 2 ? -1 : 1)), 3]); for (const d of this.R.docks) big.push([...d, 2]);
    for (const b of big) { const m = b[4], i0 = Math.max(0, Math.floor((b[0] - m - X0) * Q)), i1 = Math.min(NX - 1, Math.ceil((b[2] + m - X0) * Q)), j0 = Math.max(0, Math.floor((b[1] - m - Z0) * Q)), j1 = Math.min(NZ - 1, Math.ceil((b[3] + m - Z0) * Q)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * NX + i, f = step(0, m, box(X0 + i / Q, Z0 + j / Q, b)); if (f < F[k]) F[k] = f; } }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i / Q, z = Z0 + j / Q; H[j * NX + i] = this.carve(x, z, this.shape(x, z) * F[j * NX + i]); }
    this.decks = [...this.W.bridges.map(b => ({ ...b, bridge: true })), ...this.R.docks.map(r => ({ rect: r }))]; const half = new Uint16Array(NX * NZ); for (let i = 0; i < half.length; i++) half[i] = T.DataUtils.toHalfFloat(H[i]); this.hTex = new T.DataTexture(half, NX, NZ, T.RedFormat, T.HalfFloatType); this.hTex.minFilter = this.hTex.magFilter = T.LinearFilter; this.hTex.needsUpdate = true;
  }
  carve(x, z, h) { const s = this.sea(x, z), w = this.wet(x, z), dip = (d, slope, deep) => d < 0 ? WATER - .03 - step(0, deep, -d) * deep * .62 : lerp(WATER - .03, h, step(0, slope, d)); if (w < 2) h = dip(w, 1.9, 1.3); if (s < 6) h = Math.min(h, dip(s, 6, 6)); return h; }
  far(x, z) { return this.carve(x, z, this.shape(x, z)); }
  /** The height a foot stands at. */
  y(x, z) {
    for (const d of this.decks) { if (d.bridge) { const a = (x - d.x) * d.dx + (z - d.z) * d.dz, b = -(x - d.x) * d.dz + (z - d.z) * d.dx; if (Math.abs(a) < d.len / 2 + .3 && Math.abs(b) < d.w / 2) return Math.max(this.flat(x, z), this.deckY(a, d.len)); } else if (x > d.rect[0] && z > d.rect[1] && x < d.rect[2] && z < d.rect[3]) return .16; } return this.flat(x, z);
  }
  deckY(a, len) { return .1 + .34 * Math.cos(clamp(a / (len / 2 + .3), -1, 1) * Math.PI / 2); }
  flat(x, z) { const u = clamp((x - X0) * Q, 0, NX - 1.001), v = clamp((z - Z0) * Q, 0, NZ - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, H = this.H, k = j * NX + i; return lerp(lerp(H[k], H[k + 1], a), lerp(H[k + NX], H[k + NX + 1], a), b); }
  masks() {
    const R = this.R, cv = document.createElement('canvas'); cv.width = cv.height = M; const c = cv.getContext('2d', { willReadFrequently: true }), px = M / SX;
    const paint = (fn, blur) => { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, M, M); c.setTransform(px, 0, 0, px, -X0 * px, -Z0 * px); c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round'; fn(c); const d = c.getImageData(0, 0, M, M).data; let a = new Float32Array(M * M); for (let i = 0; i < a.length; i++) a[i] = d[i * 4]; const r = Math.max(1, Math.round(blur * px)); for (let k = 0; k < 2; k++) { a = sweep(a, r, 1, M); a = sweep(a, r, M, 1); } return a; };
    const sweep = (a, r, s, t) => { const o = new Float32Array(a.length), n = 2 * r + 1, at = i => i < 0 ? 0 : i >= M ? M - 1 : i; for (let j = 0; j < M; j++) { const b = j * t; let q = 0; for (let k = -r; k <= r; k++) q += a[b + at(k) * s]; o[b] = q / n; for (let i = 1; i < M; i++) { q += a[b + at(i + r) * s] - a[b + at(i - r - 1) * s]; o[b + i * s] = q / n; } } return o; };
    const line = (p, w) => { c.lineWidth = w; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }, rect = (a, b, x, z) => c.fillRect(a, b, x - a, z - b), reg = id => { const r = R.regions[id].rect, e = 40; return [r[0] <= -24 ? r[0] - e : r[0], r[1] <= -72 ? r[1] - e : r[1], r[2] >= 120 ? r[2] + e : r[2], r[3] >= 72 ? r[3] + e : r[3]]; }, spot = (x, z, r) => { c.beginPath(); c.arc(x, z, r, 0, 7); c.fill(); };
    const ch = [
      paint(() => { for (const r of this.W.roads) line(r.p, r.w * .92); for (const [x, z, r] of [[45.2, 3.6, 1.9], [42, 6.8, 2.1], [52.2, 3.6, 1.8], [35, 7.6, 1.8], [56.4, 4.8, 1.2], [52.5, -11.6, 2.2], [48, -10.8, 1.8], [-7.2, -10.6, 1.5], [-9.6, -4.6, 1.3], [10.6, 5.6, 1.4], [39, -5.6, 2], [57.5, -6.8, 1.8], [37, 9.4, 1.8], [59.7, 9.4, 1.6], [-13.2, -11.6, 1.4], [6, -5.2, 1.1]]) spot(x, z, r); rect(63, 2.4, 71, 5.8); }, .42),
      paint(() => { rect(...R.square); rect(-5.8, -10.4, 7.6, -3.5); rect(1.2, -3.6, 3.7, .6); rect(-3.6, -3.4, .6, -2.4); spot(50.5, 1.8, 2); spot(48.4, 3.8, 1.8); }, .1),
      paint(() => { rect(...reg('oasis')); line([[104, -26], [103.5, 0], [104, 26]], 11); rect(100, -24, 160, 25); }, 1.1), paint(() => { rect(...reg('pass')); rect(72, -112, 160, -27); }, 1.5),
      paint(() => { rect(...reg('fields')); }, 1.6), paint(() => { rect(...reg('forest')); }, 1.6), paint(() => { for (const s of this.W.streams) line(s, R.stream_width + 1.3); spot(...R.pond.pos, R.pond.r + .8); for (const p of Object.values(this.D.farm.plots)) rect(p[0] - 1, p[2] - 1, p[0] + 1, p[2] + 1); }, .32),
      paint(() => { c.globalAlpha = .95; for (const e of this.W.ents) if (e.solid && !e.gate) rect(e.x - e.hx - .2, e.z - e.hz - .2, e.x + e.hx + .2, e.z + e.hz + .2); for (const r of Object.values(R.rooms)) rect(r.rect[0] - .5, r.rect[1] - .5, r.rect[2] + .5, r.rect[3] + .5); spot(-7.4, -17.6, 1.4); spot(7.4, -17.6, 1.4); c.globalAlpha = .7; for (const o of this.W.scatter) spot(o.x, o.z, .75); for (const w of R.walls) line([w.a, w.b], w.kind === 'stone' || w.kind === 'town' ? 1 : .3); for (const q of R.courtyard_fence) line([[q[0], q[1]], [q[2], q[3]]], .3); c.globalAlpha = 1; }, .3)];
    const tex = o => { const d = new Uint8Array(M * M * 4); for (let i = 0; i < M * M; i++) for (let k = 0; k < 4; k++) d[i * 4 + k] = Math.min(255, ch[o + k][i]); const t = new T.DataTexture(d, M, M); t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }; this.mA = tex(0); this.mB = tex(4); this.ch = ch;
  }
  mask(k, x, z) { const i = Math.floor((x - X0) / SX * M), j = Math.floor((z - Z0) / SZ * M); return i < 0 || j < 0 || i >= M || j >= M ? 0 : this.ch[k][j * M + i] / 255; }
  ground() {
    U.noise.value ||= noiseTex(); const [col, nor] = groundLayers(), m = this.mat = new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: .7 });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { gCol: { value: col }, gNor: { value: nor }, mA: { value: this.mA }, mB: { value: this.mB }, uNoise: U.noise });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = transformed; vWN = normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nprecision highp sampler2DArray; uniform sampler2DArray gCol, gNor; uniform sampler2D mA, mB, uNoise; varying vec3 vWP, vWN; vec3 gN; float gR, gA;\n${MACRO}`).replace('#include <map_fragment>', `{
        vec2 w = vWP.xz; vec4 nz = texture2D( uNoise, w * .06 ), nf = texture2D( uNoise, w * .37 ); vec2 mu = ( w + ( nf.rg - .5 ) * .85 + ( nz.rg - .5 ) * 1.1 - vec2( ${X0}., ${Z0}. ) ) / ${SX}.; vec4 A = texture2D( mA, mu ), B = texture2D( mB, mu ); float pav = texture2D( mA, ( w + ( nf.rg - .5 ) * .34 - vec2( ${X0}., ${Z0}. ) ) / ${SX}. ).g; float ao = texture2D( mB, ( w - vec2( ${X0}., ${Z0}. ) ) / ${SX}. ).a;
        float W[ 8 ]; W[ 0 ] = 1.; W[ 5 ] = B.r * smoothstep( .3, .62, nz.r * .7 + B.r * .35 ); W[ 6 ] = B.g; W[ 0 ] *= ( 1. - W[ 5 ] ) * ( 1. - W[ 6 ] * .8 ); float o;
        #define OVER(k, v) o = clamp( v, 0., 1. ); W[ 0 ] *= 1. - o; W[ 1 ] *= 1. - o; W[ 2 ] *= 1. - o; W[ 3 ] *= 1. - o; W[ 4 ] *= 1. - o; W[ 5 ] *= 1. - o; W[ 6 ] *= 1. - o; W[ 7 ] *= 1. - o; W[ k ] = o;
        W[ 1 ] = W[ 2 ] = W[ 3 ] = W[ 4 ] = W[ 7 ] = 0.; OVER( 4, max( A.a * smoothstep( .1, .5, A.a + nz.g * .4 - .2 ), smoothstep( .84, .66, vWN.y ) ) ) OVER( 3, A.b ) OVER( 7, max( B.b, smoothstep( -.02, -.24, vWP.y ) ) * ( 1. - A.b ) ) OVER( 1, A.r * 1.15 ) OVER( 2, pav )
        vec2 dx = dFdx( w ), dy = dFdy( w ); vec4 c[ 8 ]; vec2 n[ 8 ]; float top = 0.; float S[ 8 ]; S[ 0 ] = .30; S[ 1 ] = .31; S[ 2 ] = .43; S[ 3 ] = .22; S[ 4 ] = .11; S[ 5 ] = .30; S[ 6 ] = .27; S[ 7 ] = .4;
        float alt = smoothstep( .45, .55, nz.g ); // written out eight times when it is compiled: an array read by a moving index is slow on small graphics chips
#pragma unroll_loop_start
for ( int i = 0; i < 8; i ++ ) { c[ i ] = vec4( 0. ); n[ i ] = vec2( 0. ); if ( W[ i ] > .04 ) { float l = float( UNROLLED_LOOP_INDEX ); vec2 u1 = w * S[ i ]; if ( UNROLLED_LOOP_INDEX == 2 || alt < .99 ) { c[ i ] = textureGrad( gCol, vec3( u1, l ), dx * S[ i ], dy * S[ i ] ); n[ i ] = textureGrad( gNor, vec3( u1, l ), dx * S[ i ], dy * S[ i ] ).xy * 2. - 1.; } if ( UNROLLED_LOOP_INDEX != 2 && alt > .01 ) { mat2 r = mat2( .80, .60, -.60, .80 ); vec2 u2 = r * w * S[ i ] * .71 + .37; vec4 c2 = textureGrad( gCol, vec3( u2, l ), r * dx * S[ i ] * .71, r * dy * S[ i ] * .71 ); vec2 n2 = textureGrad( gNor, vec3( u2, l ), r * dx * S[ i ] * .71, r * dy * S[ i ] * .71 ).xy * 2. - 1.; c[ i ] = mix( c[ i ], c2, alt ); n[ i ] = mix( n[ i ], n2 * r, alt ); } top = max( top, W[ i ] + c[ i ].a * .6 ); }
}
#pragma unroll_loop_end
        vec3 cc = vec3( 0. ); vec2 nn = vec2( 0. ); float sum = 0., grn = 0.;
#pragma unroll_loop_start
for ( int i = 0; i < 8; i ++ ) { if ( W[ i ] > .04 ) { float k = max( 0., W[ i ] + c[ i ].a * .6 - top + .2 ); cc += pow( c[ i ].rgb, vec3( 2.2 ) ) * k; nn += n[ i ] * k; sum += k; if ( UNROLLED_LOOP_INDEX == 0 || UNROLLED_LOOP_INDEX == 5 || UNROLLED_LOOP_INDEX == 6 ) grn += k; }
}
#pragma unroll_loop_end
cc /= sum; nn /= sum; grn /= sum;
        cc = macro( w, cc, uNoise, grn ) * 1.22; cc *= mix( vec3( 1. ), vec3( .42, .36, .32 ), ao * .85 ); float damp = smoothstep( .05, -.3, vWP.y ); cc *= 1. - damp * .45; diffuseColor.rgb = cc; gN = normalize( normalize( vWN ) + vec3( nn.x, 0., nn.y ) * 1.05 ); gR = mix( mix( .93, .8, pav ), .45, damp ); }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gR;').replace('#include <normal_fragment_maps>', 'normal = normalize( ( viewMatrix * vec4( gN, 0. ) ).xyz );');
    };
    const H = this.H, N = (i, j) => { const l = H[j * NX + Math.max(0, i - 1)], r = H[j * NX + Math.min(NX - 1, i + 1)], u = H[Math.max(0, j - 1) * NX + i], d = H[Math.min(NZ - 1, j + 1) * NX + i], a = (l - r) * Q / 2, b = (u - d) * Q / 2, q = 1 / Math.hypot(a, 1, b); return [a * q, q, b * q]; }, C = 40, idx = []; for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) { const a = j * (C + 1) + i; idx.push(a, a + C + 1, a + 1, a + 1, a + C + 1, a + C + 2); } const index = new T.Uint16BufferAttribute(idx, 1);
    for (let J = 0; J + C < NZ; J += C) for (let I = 0; I + C < NX; I += C) { const p = new Float32Array((C + 1) ** 2 * 3), n = new Float32Array(p.length); let k = 0; for (let j = 0; j <= C; j++) for (let i = 0; i <= C; i++) { p.set([X0 + (I + i) / Q, H[(J + j) * NX + I + i], Z0 + (J + j) / Q], k); n.set(N(I + i, J + j), k); k += 3; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setIndex(index); g.computeBoundingSphere(); const o = new T.Mesh(g, m); o.receiveShadow = true; o.renderOrder = 2; o.userData.ground = 1; this.group.add(o); }
    // the far country
    const P = [], G = 5, n0 = 36, tot = 32 + 2 * n0 + 1, I2 = []; for (let j = 0; j < tot; j++) for (let i = 0; i < tot; i++) { const x = X0 + (i - n0) * G, z = Z0 + (j - n0) * G, inn = i > n0 && i < n0 + 32 && j > n0 && j < n0 + 32; P.push(x, inn ? -3 : this.far(x, z) - .02, z); } for (let j = 0; j < tot - 1; j++) for (let i = 0; i < tot - 1; i++) { if (i > n0 && i < n0 + 31 && j > n0 && j < n0 + 31) continue; const a = j * tot + i; I2.push(a, a + tot, a + 1, a + 1, a + tot, a + tot + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I2); g.computeVertexNormals(); const far = new T.Mesh(g, m); far.renderOrder = 2; this.group.add(far);
  }
  water() {
    const P = [], I = [], add = (x, z, s) => { const k = P.length / 3; P.push(x, WATER, z, x + s, WATER, z, x, WATER, z + s, x + s, WATER, z + s); I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }; for (let z = Z0; z < Z0 + SZ; z++) for (let x = X0; x < X0 + SX; x++) if (Math.min(this.wet(x + .5, z + .5), this.sea(x + .5, z + .5)) < 1.1) add(x, z, 1); for (let z = -400; z < 440; z += 40) for (let x = 128; x < 520; x += 40) add(x, z, 40); for (let x = 124; x < 128; x += 4) for (let z = -80; z < 80; z += 4) if (this.sea(x + 2, z + 2) > 1.1) continue;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); this.waterU = { ...T.UniformsUtils.clone(T.UniformsLib.fog), uTime: U.time, uNoise: U.noise, uSun: U.sunDir, uSunC: U.sunCol, uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uH: { value: this.hTex }, uDay: { value: 1 } };
    const m = new T.ShaderMaterial({ uniforms: this.waterU, fog: true, transparent: true, depthWrite: false, vertexShader: `varying vec3 vW;
${T.ShaderChunk.fog_pars_vertex}
void main() { vW = position; vec3 p = position; vec4 mvPosition = viewMatrix * vec4( p, 1. ); gl_Position = projectionMatrix * mvPosition;
${T.ShaderChunk.fog_vertex}
}`,
      fragmentShader: `uniform float uTime, uDay; uniform sampler2D uNoise, uH; uniform vec3 uSun, uSunC, uTop, uHor; varying vec3 vW;
${T.ShaderChunk.fog_pars_fragment}
      void main() { vec2 w = vW.xz; vec2 hu = ( ( w - vec2( ${X0}., ${Z0}. ) ) * ${Q}. + .5 ) / vec2( ${NX}., ${NZ}. ); float bed = ( hu.x > 1. || hu.y > 1. || hu.x < 0. || hu.y < 0. ) ? -5. : texture2D( uH, hu ).r; float d = max( 0., ${WATER} - bed );
        vec4 a = texture2D( uNoise, w * .19 + uTime * vec2( .021, .034 ) ), b = texture2D( uNoise, w * .33 + uTime * vec2( -.033, .017 ) + .4 ), e = texture2D( uNoise, w * .035 + uTime * .006 ); vec2 q = ( a.ba + b.ba - 1. ) * .55 + ( e.ba - .5 ) * .35; vec3 n = normalize( vec3( q.x, 1.5, q.y ) ), v = normalize( cameraPosition - vW ), r = reflect( -v, n );
        float f = .03 + .97 * pow( 1. - max( 0., dot( v, n ) ), 5. ); vec3 sky = mix( uHor, uTop, smoothstep( 0., .65, r.y ) ); sky += uHor * .35 * smoothstep( .55, .8, texture2D( uNoise, r.xz * .3 / ( r.y + .3 ) + uTime * .003 ).r );
        vec3 shallow = vec3( .16, .42, .36 ), deep = vec3( .012, .10, .15 ); float k = 1. - exp( -d * 1.7 ); vec3 col = mix( shallow, deep, k ) * ( .12 + uDay ); col += pow( max( 0., a.r + b.g - 1. ), 1.5 ) * vec3( .25, .5, .42 ) * uDay * ( 1. - k * .7 ) * .6; col = mix( col, sky, clamp( f * 1.1 + .05, 0., .62 ) );
        vec3 h = normalize( uSun + v ); float sp = pow( max( 0., dot( n, h ) ), 260. ); vec4 g1 = texture2D( uNoise, w * 1.7 + uTime * .06 ); float gl = smoothstep( .70, .86, g1.r * .6 + a.g * .55 ) * pow( max( 0., dot( normalize( vec3( q.x * 2.2, 1., q.y * 2.2 ) ), h ) ), 18. ); col += uSunC * ( sp * 5. + gl * 1.3 );
        float foam = smoothstep( .55, .22, d * 5.2 + ( b.r - .5 ) * .9 + sin( uTime * .9 + d * 26. + a.r * 6. ) * .10 ); col = mix( col, vec3( .9, .95, .92 ) * ( .08 + uDay ), foam * .40 ); float al = clamp( mix( .5, .95, k ) + f * .4 + foam * .3, 0., 1. ) * smoothstep( 0., .05, d );
        gl_FragColor = vec4( col, al ); #include <tonemapping_fragment>\n #include <colorspace_fragment>\n #include <fog_fragment>\n }`.replace(/; #include/g, ';\n#include') }); this.waterMesh = new T.Mesh(g, m); this.waterMesh.renderOrder = 2; this.waterMesh.frustumCulled = false; this.group.add(this.waterMesh);
  }
}
