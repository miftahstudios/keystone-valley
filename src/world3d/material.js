// One surface material for everything that is built, carved, sewn or alive. Each vertex says which texture layer it wears,
// how rough and metallic it is, how high it stands above its own base (for the dark of a wall's foot) and whether it glows.
import * as T from '../../vendor/three/three.module.js'; import { surfaceLayers, foliage, noiseTex } from './textures.js';
/** Shared by every shader, set once a frame. */
export const U = { time: { value: 0 }, night: { value: 0 }, sunDir: { value: new T.Vector3(0, 1, 0) }, sunCol: { value: new T.Color() }, player: { value: new T.Vector3(0, 0, -10) }, spot: { value: new T.Vector4(0, 0, -10, 0) }, cut: { value: new T.Vector4(0, 0, 0, 0) }, cutY: { value: 99 }, wallY: { value: 99 }, wind: { value: 1 }, noise: { value: null }, see: { value: 1 }, focus: { value: new T.Vector3() }, stir: { value: 1 }, cloud: { value: new T.Vector3() } };
/** The soft shade of a passing cloud, 0 to 1. U.cloud: how far the clouds have drifted, and how dark their shade is. */
export const CLOUD = 'uniform vec3 uCloud; float cloudShade( sampler2D tx, vec2 w ) { return uCloud.z * smoothstep( .50, .68, texture2D( tx, w * .0062 - uCloud.xy ).r * .8 + texture2D( tx, w * .021 - uCloud.xy * 2. ).g * .2 ); }';
// A warm grade after the filmic curve: a little more colour, a little lift in the darks.
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{[^}]*\}/, `vec3 CustomToneMapping( vec3 color ) { vec3 c = ACESFilmicToneMapping( color ); float l = dot( c, vec3( .2126, .7152, .0722 ) ); c = mix( vec3( l ), c, 1.16 ); c = mix( c, c * vec3( 1.035, 1.005, .95 ), smoothstep( .15, .8, l ) ); return clamp( c + vec3( .004, .005, .010 ) * ( 1. - l ), 0., 1. ); }`);
// A lamp that is out of reach or unlit costs nothing: most of the day that is all of them.
T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replace('RE_Direct( directLight', 'if ( directLight.visible ) RE_Direct( directLight')
  // nor is the sun's shadow looked up on a side that is turned from the sun and dark already
  .replace('( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap', '( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0. ) ? getShadow( directionalShadowMap');
/** Hides whatever stands between the camera and the traveller, and opens the room they are in. */
export const SEE = { pars: `uniform vec3 uPlayer; uniform vec4 uSpot; uniform vec4 uCut; uniform float uCutY; uniform float uWallY; uniform float uSee; varying vec3 vWP;
  float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( .06711056, .00583715 ) ) ) ); }
  void opening( vec3 at, float wide ) { vec3 f = -vViewPosition; float t = dot( f, at ) / dot( at, at ); if ( t < .94 && t > .02 ) { float r = length( f - at * t ) / ( ( .35 + t * .75 ) * wide ); if ( smoothstep( .75, 1.5, r ) < ign( gl_FragCoord.xy ) ) discard; } }
  void seeThrough( float top ) { if ( vWP.y > top && vWP.x > uCut.x && vWP.z > uCut.y && vWP.x < uCut.z && vWP.z < uCut.w ) discard;
    if ( uSee > .5 ) { opening( uPlayer, 1. ); if ( uSpot.w > 0. ) opening( uSpot.xyz, uSpot.w ); } }`,
  uni: s => { s.uniforms.uPlayer = U.player; s.uniforms.uSpot = U.spot; s.uniforms.uCut = U.cut; s.uniforms.uCutY = U.cutY; s.uniforms.uWallY = U.wallY; s.uniforms.uSee = U.see; },
  world: `#include <project_vertex>
    vec4 wq = vec4( transformed, 1. );
    #ifdef USE_INSTANCING
      wq = instanceMatrix * wq;
    #endif
    vWP = ( modelMatrix * wq ).xyz;` };
let arrays; const surf = () => arrays ||= surfaceLayers();
export function surface({ fade = true, skinned = false } = {}) {
  U.noise.value ||= noiseTex(); const [col, nor] = surf(), m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, envMapIntensity: 1 });
  m.onBeforeCompile = s => {
    SEE.uni(s); Object.assign(s.uniforms, { uCol: { value: col }, uNor: { value: nor }, uNight: U.night, uNoise: U.noise, uTime: U.time, uStir: U.stir });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aM; attribute vec2 aT; uniform float uTime, uStir; varying vec4 vM; varying vec2 vT; varying vec2 vSt; varying vec3 vWP;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvM = aM; vT = aT; vSt = uv;${skinned ? '' : `
        if ( aT.x > 99. ) { float q = uTime * 1.6 - transformed.x * .8 - transformed.z * .6 - transformed.y * .9; transformed += uStir * ( aT.x - 100. ) * ( sin( q ) * .6 + sin( q * 2.3 + 1. ) * .3 + .25 ) * vec3( .055, .03, .065 ); } // cloth that stirs`}`).replace('#include <project_vertex>', SEE.world);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nprecision highp sampler2DArray; uniform sampler2DArray uCol; uniform sampler2DArray uNor; uniform float uNight; uniform sampler2D uNoise; varying vec4 vM; varying vec2 vT; varying vec2 vSt; ${SEE.pars}`)
      .replace('#include <map_fragment>', `float wall = step( 63.5, vM.x ); ${fade ? 'seeThrough( wall > .5 ? uWallY : uCutY );' : ''}
        vec3 st = vec3( vSt, floor( vM.x - 64. * wall + .5 ) ); vec4 tx = texture( uCol, st ); vec4 nx = texture( uNor, st ); diffuseColor.rgb *= pow( tx.rgb, vec3( 2.2 ) ) * 1.85;
        ${skinned ? '' : `vec4 gr = texture2D( uNoise, vWP.xz * .11 + vWP.y * vec2( .09, .13 ) ); diffuseColor.rgb *= .82 + gr.r * .36; diffuseColor.rgb *= mix( vec3( .56, .5, .43 ), vec3( 1. ), smoothstep( -.06, .55 + gr.g * .5, vT.x ) );`}
        if ( ! gl_FrontFacing && min( uCutY, uWallY ) < 50. ) diffuseColor.rgb = vec3( .2, .13, .08 );`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( vM.y + ( .5 - nx.b ) * .25, .06, 1. );').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vM.z;')
      .replace('#include <normal_fragment_maps>', `{ vec3 e1 = dFdx( vViewPosition ), e2 = dFdy( vViewPosition ); vec2 s1 = dFdx( vSt ), s2 = dFdy( vSt ); vec3 q1 = cross( e2, normal ), q0 = cross( normal, e1 ); vec3 tt = q1 * s1.x + q0 * s2.x, bb = q1 * s1.y + q0 * s2.y; float dd = max( dot( tt, tt ), dot( bb, bb ) ); if ( dd > 0. ) { float k = inversesqrt( dd ); vec2 n2 = ( nx.xy * 2. - 1. ) * vM.w; normal = normalize( normal - ( tt * n2.x + bb * n2.y ) * k * -1. ); } }`)
      .replace('#include <emissivemap_fragment>', `if ( vT.y > 5. ) totalEmissiveRadiance += diffuseColor.rgb * ( vT.y - 5. ); else if ( vT.y > 0. ) totalEmissiveRadiance += vec3( 1., .52, .17 ) * vT.y * uNight; ${skinned ? 'totalEmissiveRadiance += diffuseColor.rgb * uNight * .10;' : ''}`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= .62 + nx.b * .5;');
  }; m.customProgramCacheKey = () => 'kv-surf' + fade + skinned; return m;
}
/** Leaves: cards with soft, round normals, light through them, and wind. */
export function leaves() {
  U.noise.value ||= noiseTex(); const m = new T.MeshLambertMaterial({ map: foliage(), vertexColors: true, side: T.DoubleSide, alphaTest: .42, alphaToCoverage: true });
  m.onBeforeCompile = s => {
    SEE.uni(s); Object.assign(s.uniforms, { uTime: U.time, uWind: U.wind, uSun: U.sunDir, uSunC: U.sunCol });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway; uniform float uTime; uniform float uWind; varying vec3 vWP;').replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 at = instanceMatrix[ 3 ].xyz;
      #else
        vec3 at = modelMatrix[ 3 ].xyz;
      #endif
      float ph = uTime * 1.1 + at.x * .35 + at.z * .27; transformed.xz += uWind * aSway * vec2( sin( ph ) + .4 * sin( ph * 2.3 + position.y ), cos( ph * .8 ) ) * .055; transformed += uWind * aSway * .018 * sin( uTime * 4.3 + position.zxy * 5. );`).replace('#include <project_vertex>', SEE.world);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSun; uniform vec3 uSunC;').replace('#include <lights_lambert_pars_fragment>', `#include <lights_lambert_pars_fragment>\n${SEE.pars}`).replace('#include <map_fragment>', 'seeThrough( uCutY );\n#include <map_fragment>').replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
      .replace('#include <emissivemap_fragment>', `{ vec3 vd = normalize( vViewPosition ); vec3 sv = normalize( ( viewMatrix * vec4( uSun, 0. ) ).xyz ); float th = pow( max( 0., dot( -vd, sv ) ), 3. ) * .5 + .12; totalEmissiveRadiance += diffuseColor.rgb * vec3( 1.1, 1.05, .5 ) * uSunC * th * .32; }`).replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= 1.25;');
  }; m.customProgramCacheKey = () => 'kv-leaf'; return m;
}
