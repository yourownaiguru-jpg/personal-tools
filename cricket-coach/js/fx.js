// Cinematic look: render-to-target post pipeline (bloom, god-rays, filmic tonemap + colour grade), procedural sky dome
// with a PMREM environment map, planar floor reflection, soft shadows, contact blobs, volumetric light shafts + dust
// and a quality governor. Everything is procedural (no network, no image files). three.js r128 global THREE.
/* global THREE */
const T = THREE;

// ------------------------------------------------------------------------------------------------ presets
export const PRESETS = {
  indoor: {
    sky: { top: '#4f79b0', horizon: '#c9dce6', sunDir: [0.37, 0.81, 0.51], sunColor: '#fff0d2', clouds: 0.5, turbidity: 2.5 },
    exposure: 0.88,
    outputGamma: 1.0,
    envIntensity: 0.3,
    grade: {
      lift: [0.0, 0.004, 0.012], gamma: [1.0, 1.0, 1.0], gain: [1.04, 1.0, 0.94],
      saturation: 1.08, contrast: 1.07,
      tint: { shadows: '#3b5f8c', highlights: '#ffd6a0' },
      vignette: 0.34, grain: 0.03,
      bloom: { strength: 0.25, threshold: 1.05, radius: 0.65 },
    },
    godrays: { sun: false, strength: 0.5 },
    shafts: [
      { from: [-4.5, 8.4, -5], dir: [0.12, -1, 0.05], length: 8.4, radius: 1.7, color: '#fff1d4', intensity: 0.9 },
      { from: [4.5, 8.4, -5], dir: [-0.12, -1, 0.05], length: 8.4, radius: 1.7, color: '#fff1d4', intensity: 0.9 },
      { from: [-4.5, 8.4, 5], dir: [0.12, -1, -0.05], length: 8.4, radius: 1.7, color: '#fff1d4', intensity: 0.9 },
      { from: [4.5, 8.4, 5], dir: [-0.12, -1, -0.05], length: 8.4, radius: 1.7, color: '#fff1d4', intensity: 0.9 },
      { from: [-12.6, 7.2, 1], dir: [0.62, -0.72, 0.12], length: 13, radius: 2.1, color: '#ffe6bd', intensity: 1.0 },
    ],
    reflectFloor: { mesh: null, strength: 0.85, roughness: 0.3 },
    shadow: { radius: 3.5, size: 2048, bias: -0.0004, normalBias: 0.02 },
    sun: { intensity: 0.8 },
    hemi: 0.45,
  },
  outdoor: {
    sky: { top: '#2f6fbf', horizon: '#bcd8ee', sunDir: [0.3, 0.42, -0.85], sunColor: '#fff3dc', clouds: 0.62, turbidity: 2.2 },
    exposure: 0.85,
    outputGamma: 1.0,
    envIntensity: 0.6,
    grade: {
      lift: [0.0, 0.003, 0.01], gamma: [1.0, 1.0, 1.0], gain: [1.05, 1.0, 0.93],
      saturation: 1.1, contrast: 1.08,
      tint: { shadows: '#34588a', highlights: '#ffd9a6' },
      vignette: 0.3, grain: 0.03,
      bloom: { strength: 0.3, threshold: 0.95, radius: 0.7 },
    },
    godrays: { sun: true, strength: 0.7 },
    shafts: [],
    reflectFloor: { mesh: null, strength: 0.28, roughness: 0.55 },
    shadow: { radius: 3.0, size: 2048, bias: -0.0004, normalBias: 0.025 },
    sun: { intensity: 0.95 },
    hemi: 0.5,
  },
  // open cricket ground: sun high and to the side so faces are lit, haze kept light so far trees are not washed out
  cricket: {
    sky: { top: '#1a5fc4', horizon: '#9fc6ec', sunDir: [0.62, 0.55, 0.3], sunColor: '#fff1d6', clouds: 0.75, turbidity: 1.2 },
    exposure: 0.9,
    outputGamma: 1.25,
    envIntensity: 0.55,
    grade: {
      lift: [0.0, 0.003, 0.01], gamma: [1.0, 1.0, 1.0], gain: [1.05, 1.0, 0.94],
      saturation: 1.12, contrast: 1.08,
      tint: { shadows: '#34588a', highlights: '#ffdca8' },
      vignette: 0.26, grain: 0.025,
      bloom: { strength: 0.22, threshold: 1.0, radius: 0.7 },
    },
    godrays: { sun: true, strength: 0.45 },
    shafts: [],
    reflectFloor: { mesh: null, strength: 0, roughness: 0.6 },
    shadow: { radius: 3.0, size: 2048, bias: -0.0004, normalBias: 0.03 },
    sun: { intensity: 1.0 },
    hemi: 0.5,
  },
};

function merge(a, b) {
  if (b === undefined) return a;
  if (Array.isArray(b) || b === null || typeof b !== 'object' || b.isObject3D) return b;
  const out = { ...(a && typeof a === 'object' && !Array.isArray(a) ? a : {}) };
  for (const k of Object.keys(b)) out[k] = merge(out[k], b[k]);
  return out;
}
const col = (c) => (c && c.isColor ? c.clone() : new T.Color(c));
const v3 = (a) => new T.Vector3(a[0], a[1], a[2]);

// ------------------------------------------------------------------------------------------------ shaders
const FS_VERT = 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const NOISE = `
float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash21(i), hash21(i+vec2(1,0)), f.x), mix(hash21(i+vec2(0,1)), hash21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
`;

const SKY_VERT = 'varying vec3 vDir; void main(){ vDir = position; vec4 p = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * p; }';
const SKY_FRAG = `
precision highp float;
varying vec3 vDir;
uniform vec3 uTop, uHorizon, uSunColor, uSunDir;
uniform float uClouds, uTurb, uTime, uEnv, uExposure;
${NOISE}
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 c = mix(uHorizon, uTop, pow(clamp(h, 0.0, 1.0), 0.5));
  if (h < 0.0) c = mix(uHorizon, uHorizon * 0.55, clamp(-h * 4.0, 0.0, 1.0));
  float sd = max(dot(d, uSunDir), 0.0);
  // haze band + sun glow (wider with turbidity)
  c += uHorizon * exp(-abs(h) * 6.0) * 0.1 * uTurb;
  float glow = pow(sd, 32.0) * 0.22 * uTurb + pow(sd, 6.0) * 0.07;
  float disc = smoothstep(0.99955, 0.99985, sd) * mix(30.0, 3.0, uEnv);
  c += uSunColor * (glow + disc);
  // procedural clouds on a plane above the viewer
  if (h > 0.015 && uClouds > 0.01) {
    vec2 p = d.xz / (h + 0.12) * 0.9 + vec2(uTime * 0.012, uTime * 0.005);
    float f = fbm(p);
    float f2 = fbm(p + uSunDir.xz * 0.12);
    float cover = mix(0.72, 0.36, uClouds);
    float dens = smoothstep(cover, cover + 0.28, f);
    float shade = clamp(0.55 + (f - f2) * 3.2, 0.0, 1.0);
    vec3 lit = mix(vec3(0.52, 0.58, 0.68), vec3(1.0) * (0.95 + 0.25 * uSunColor), shade);
    lit += uSunColor * pow(sd, 10.0) * 0.5 * (1.0 - dens * 0.5);
    float fade = smoothstep(0.015, 0.22, h);
    c = mix(c, lit, dens * fade * 0.92);
  }
  gl_FragColor = vec4(c * uExposure, 1.0);
  #include <encodings_fragment>
}`;

const BRIGHT_FRAG = `
precision highp float; varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThr;
void main(){
  vec3 a = texture2D(tSrc, vUv + uTexel * vec2(-1.0,-1.0)).rgb, b = texture2D(tSrc, vUv + uTexel * vec2(1.0,-1.0)).rgb;
  vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1.0,1.0)).rgb,  d = texture2D(tSrc, vUv + uTexel * vec2(1.0,1.0)).rgb;
  vec3 m = (a + b + c + d) * 0.25;
  float l = max(max(m.r, m.g), m.b);
  float k = max(l - uThr, 0.0); k = k * k / (k + 0.5);   // soft knee
  gl_FragColor = vec4(m * (k / max(l, 1e-4)), 1.0);
}`;
const DOWN_FRAG = `
precision highp float; varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel;
void main(){
  vec3 s = texture2D(tSrc, vUv).rgb * 4.0;
  s += texture2D(tSrc, vUv + uTexel * vec2(-1.0,-1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0,-1.0)).rgb;
  s += texture2D(tSrc, vUv + uTexel * vec2(-1.0,1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0,1.0)).rgb;
  gl_FragColor = vec4(s / 8.0, 1.0);
}`;
const UP_FRAG = `
precision highp float; varying vec2 vUv; uniform sampler2D tLow, tHigh; uniform vec2 uTexel; uniform float uMix;
void main(){
  vec3 s = texture2D(tLow, vUv + uTexel * vec2(-1.0, 0.0)).rgb + texture2D(tLow, vUv + uTexel * vec2(1.0, 0.0)).rgb
         + texture2D(tLow, vUv + uTexel * vec2(0.0, -1.0)).rgb + texture2D(tLow, vUv + uTexel * vec2(0.0, 1.0)).rgb;
  s += (texture2D(tLow, vUv + uTexel * vec2(-1.0,-1.0)).rgb + texture2D(tLow, vUv + uTexel * vec2(1.0,-1.0)).rgb
      + texture2D(tLow, vUv + uTexel * vec2(-1.0,1.0)).rgb + texture2D(tLow, vUv + uTexel * vec2(1.0,1.0)).rgb) * 0.5;
  s += texture2D(tLow, vUv).rgb * 2.0;
  s /= 10.0;
  gl_FragColor = vec4(texture2D(tHigh, vUv).rgb * (1.0 - uMix * 0.5) + s * uMix, 1.0);
}`;
const GOD_FRAG = `
precision highp float; varying vec2 vUv; uniform sampler2D tScene, tDepth; uniform vec2 uSun; uniform float uDecay, uDensity;
float lum(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
void main(){
  vec2 d = (uSun - vUv) * uDensity / 40.0;
  vec2 uv = vUv; float illum = 1.0; float acc = 0.0;
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  uv += d * j;
  for (int i = 0; i < 40; i++) {
    uv += d;
    vec2 q = clamp(uv, 0.001, 0.999);
    float sky = step(0.99999, texture2D(tDepth, q).x);
    float l = lum(texture2D(tScene, q).rgb);
    acc += sky * smoothstep(0.9, 3.0, l) * illum;
    illum *= uDecay;
  }
  gl_FragColor = vec4(vec3(acc / 40.0), 1.0);
}`;
const FINAL_FRAG = `
precision highp float; varying vec2 vUv;
uniform sampler2D tScene, tBloom, tGod; uniform vec2 uTexel;
uniform float uExposure, uBloom, uGod, uTime, uGrain, uVig, uSat, uContrast, uOutGamma, uAA;
uniform vec3 uLift, uGamma, uGain, uTintS, uTintH, uGodColor;
float lum(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float cl(vec3 c){ float l = lum(c); return l / (1.0 + l); }
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main(){
  vec3 c = texture2D(tScene, vUv).rgb;
  if (uAA > 0.5) {   // cheap edge-aware smoothing in lieu of MSAA
    vec3 n = texture2D(tScene, vUv + vec2(0.0, uTexel.y)).rgb, s = texture2D(tScene, vUv - vec2(0.0, uTexel.y)).rgb;
    vec3 e = texture2D(tScene, vUv + vec2(uTexel.x, 0.0)).rgb, w = texture2D(tScene, vUv - vec2(uTexel.x, 0.0)).rgb;
    float l0 = cl(c), ln = cl(n), ls = cl(s), le = cl(e), lw = cl(w);
    float mx = max(l0, max(max(ln, ls), max(le, lw))), mn = min(l0, min(min(ln, ls), min(le, lw)));
    float r = mx - mn;
    float k = smoothstep(0.04, 0.2, r) * 0.55;
    c = mix(c, (c * 2.0 + n + s + e + w) / 6.0, k);
  }
  c += texture2D(tBloom, vUv).rgb * uBloom;
  c += texture2D(tGod, vUv).r * uGodColor * uGod;
  c = aces(c * uExposure);
  c = pow(c, vec3(1.0 / uOutGamma));
  // colour grade (display-referred)
  c = (c - 0.5) * uContrast + 0.5;
  c = pow(max(c * uGain + uLift * (1.0 - c), 0.0), 1.0 / uGamma);
  float l = lum(c);
  float ws = 1.0 - smoothstep(0.0, 0.55, l), wh = smoothstep(0.45, 1.0, l);
  c += (uTintS - 0.5) * 0.22 * ws + (uTintH - 0.5) * 0.22 * wh;
  c = mix(vec3(lum(c)), c, uSat);
  vec2 q = vUv - 0.5; q.x *= 1.15;
  c *= 1.0 - uVig * smoothstep(0.25, 0.85, length(q)) * 1.35;
  float g = fract(sin(dot(vUv * 1000.0 + uTime, vec2(12.9898, 78.233))) * 43758.5453);
  c += (g - 0.5) * uGrain;
  c = max(c, 0.0);
  gl_FragColor = vec4(c, 1.0);
}`;

const SHAFT_VERT = `
varying vec3 vN; varying vec3 vV; varying vec3 vW; varying float vT;
uniform float uLen;
void main(){
  vT = clamp(-position.y / uLen, 0.0, 1.0);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  vN = normalize(normalMatrix * normal);
  vec4 mv = viewMatrix * wp;
  vV = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
const SHAFT_FRAG = `
precision highp float;
varying vec3 vN; varying vec3 vV; varying vec3 vW; varying float vT;
uniform vec3 uColor; uniform float uIntensity, uTime;
${NOISE}
void main(){
  float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
  float along = smoothstep(0.0, 0.07, vT) * pow(1.0 - vT, 1.3);
  float n = 0.75 + 0.5 * fbm(vW.xz * 0.45 + vW.y * 0.2 + vec2(uTime * 0.05, -uTime * 0.03));
  float near = smoothstep(0.6, 3.5, length(vV));
  float a = edge * along * n * near * uIntensity;
  gl_FragColor = vec4(uColor * a, a);
}`;
const DUST_VERT = `
attribute vec4 aSeed;
uniform float uTime, uLen, uR0, uR1, uScale, uSize;
varying float vA;
void main(){
  float t = fract(aSeed.x + uTime * (0.004 + aSeed.w * 0.006));
  float y = -uLen * t;
  float r = mix(uR0, uR1, t) * sqrt(aSeed.y) * 0.92;
  float ang = aSeed.z * 6.2831853 + uTime * (0.05 + aSeed.w * 0.1);
  vec3 p = vec3(cos(ang) * r + sin(uTime * 0.3 + aSeed.w * 40.0) * 0.08, y + sin(uTime * 0.21 + aSeed.z * 30.0) * 0.1, sin(ang) * r);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(uSize * uScale / max(-mv.z, 0.1), 1.0, 14.0);
  float tw = 0.55 + 0.45 * sin(uTime * (0.8 + aSeed.w * 2.0) + aSeed.z * 50.0);
  vA = tw * smoothstep(0.0, 0.08, t) * (1.0 - t) * (1.0 - smoothstep(0.55, 1.0, sqrt(aSeed.y)) * 0.5);
}`;
const DUST_FRAG = `
precision highp float; varying float vA; uniform vec3 uColor; uniform float uIntensity;
void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); a *= a;
  gl_FragColor = vec4(uColor * a * vA * uIntensity, a * vA * uIntensity); }`;

// shadow kernel: replace r128's tiny fixed PCF-soft kernel with a rotated Vogel disc that honours light.shadow.radius
function patchShadowChunk() {
  const C = T.ShaderChunk;
  if (C.__fxPatched || !C.shadowmap_pars_fragment) return;
  const src = C.shadowmap_pars_fragment;
  const a = src.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
  const b = src.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');
  if (a < 0 || b < 0 || b < a) return;
  const body = `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float fxRot = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
			shadow = 0.0;
			for ( int i = 0; i < 16; i ++ ) {
				float fxR = sqrt( ( float( i ) + 0.5 ) / 16.0 );
				float fxA = float( i ) * 2.39996323 + fxRot;
				shadow += texture2DCompare( shadowMap, shadowCoord.xy + vec2( cos( fxA ), sin( fxA ) ) * fxR * shadowRadius * texelSize, shadowCoord.z );
			}
			shadow /= 16.0;
		`;
  C.shadowmap_pars_fragment = src.slice(0, a) + body + src.slice(b);
  C.__fxPatched = true;
}

// ------------------------------------------------------------------------------------------------ Look
const LEVELS = [
  { name: 'high', dpr: 2, bloom: 4, god: true, refl: 0.5, reflEvery: 1, dust: 1, aa: true },
  { name: 'mid', dpr: 1.4, bloom: 3, god: true, refl: 0.35, reflEvery: 2, dust: 0.5, aa: true },
  { name: 'low', dpr: 1, bloom: 2, god: false, refl: 0, reflEvery: 1, dust: 0, aa: false },
  { name: 'plain', dpr: 1, bloom: 0, god: false, refl: 0, reflEvery: 1, dust: 0, aa: false, plain: true },
];

export class Look {
  constructor(renderer, scene, camera, preset = PRESETS.indoor) {
    this.renderer = renderer; this.scene = scene; this.camera = camera;
    this.time = 0; this.frame = 0;
    this.idleFps = 12;               // viewer re-renders at this rate while idle so clouds / dust keep drifting (0 = off)
    this.quality = 'auto'; this.level = 0; this._slow = 0; this._ema = 0; this._lastR = 0;
    this.w = 1; this.h = 1; this.dpr = 1;
    this.floor = null; this.blobs = []; this.shafts = [];
    this.ok = true;
    this._orig = { tm: renderer.toneMapping, enc: renderer.outputEncoding, shadowType: renderer.shadowMap.type };
    const gl = renderer.getContext();
    this.gl2 = !!(renderer.capabilities && renderer.capabilities.isWebGL2);
    const ext = renderer.extensions;
    this.hdr = this.gl2 && (ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float'));
    if (!this.gl2) this.ok = false;
    patchShadowChunk();
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    this.uTime = { value: 0 };
    this.sky = {
      uTop: { value: new T.Color() }, uHorizon: { value: new T.Color() }, uSunColor: { value: new T.Color() }, uSunDir: { value: new T.Vector3(0, 1, 0) },
      uClouds: { value: 0.5 }, uTurb: { value: 2 }, uTime: this.uTime, uEnv: { value: 0 }, uExposure: { value: 1 },
    };
    this.dome = new T.Mesh(new T.SphereGeometry(1, 32, 20), this._skyMat(false));
    this.dome.frustumCulled = false; this.dome.renderOrder = -1000; this.dome.name = 'fx-sky';
    scene.add(this.dome);
    this.shaftGroup = new T.Group(); this.shaftGroup.name = 'fx-shafts'; scene.add(this.shaftGroup);
    this.blobGroup = new T.Group(); this.blobGroup.name = 'fx-blobs'; scene.add(this.blobGroup);

    this.sunLight = null;
    scene.traverse((o) => { if (!this.sunLight && o.isDirectionalLight) this.sunLight = o; });
    if (!this.sunLight) { this.sunLight = new T.DirectionalLight('#ffffff', 0.9); scene.add(this.sunLight); }
    this.sunLight.castShadow = true;

    this.reflU = {
      tReflect: { value: null }, uReflMatrix: { value: new T.Matrix4() }, uReflStrength: { value: 0 },
      uReflRough: { value: 0.3 }, uReflTexel: { value: new T.Vector2(1 / 512, 1 / 512) },
    };
    this.vcam = new T.PerspectiveCamera();
    this._blobTex = null;
    this._pmrem = null;
    this._buildPipeline();
    this.setPreset(preset);
    this.setQuality('auto');
  }

  // ---- sky / environment
  _skyMat(env) {
    let side = T.BackSide;
    const u = {}; for (const k of Object.keys(this.sky)) u[k] = this.sky[k];
    if (env) { side = T.DoubleSide; u.uEnv = { value: 1 }; u.uExposure = { value: 1 }; u.uTime = { value: 0 }; }
    return new T.ShaderMaterial({ uniforms: u, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side, depthWrite: false, depthTest: false, fog: false });
  }

  _captureEnv(intensity) {
    try {
      if (!this._pmrem) this._pmrem = new T.PMREMGenerator(this.renderer);
      const es = new T.Scene();
      const m = this._skyMat(true);
      m.uniforms.uExposure.value = intensity;
      m.uniforms.uTime.value = 3.0;
      const d = new T.Mesh(new T.SphereGeometry(50, 32, 20), m);
      es.add(d);
      const rt = this._pmrem.fromScene(es);
      if (this._envRT) this._envRT.dispose();
      this._envRT = rt;
      this.scene.environment = rt.texture;
      d.geometry.dispose(); m.dispose();
    } catch (e) { this.scene.environment = null; }
  }

  // ---- pipeline resources
  _buildPipeline() {
    this.fsCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.quad = new T.Mesh(g, null); this.quad.frustumCulled = false;
    this.fsScene = new T.Scene(); this.fsScene.add(this.quad);
    const mk = (frag, uniforms) => new T.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
    const tx = () => ({ value: null }), v2 = () => ({ value: new T.Vector2() });
    this.mBright = mk(BRIGHT_FRAG, { tSrc: tx(), uTexel: v2(), uThr: { value: 1 } });
    this.mDown = mk(DOWN_FRAG, { tSrc: tx(), uTexel: v2() });
    this.mUp = mk(UP_FRAG, { tLow: tx(), tHigh: tx(), uTexel: v2(), uMix: { value: 0.65 } });
    this.mGod = mk(GOD_FRAG, { tScene: tx(), tDepth: tx(), uSun: v2(), uDecay: { value: 0.95 }, uDensity: { value: 0.9 } });
    this.mFinal = mk(FINAL_FRAG, {
      tScene: tx(), tBloom: tx(), tGod: tx(), uTexel: v2(), uExposure: { value: 1 }, uBloom: { value: 0.3 }, uGod: { value: 0 }, uTime: this.uTime,
      uGrain: { value: 0.03 }, uVig: { value: 0.3 }, uSat: { value: 1 }, uContrast: { value: 1 }, uOutGamma: { value: 1 }, uAA: { value: 1 },
      uLift: { value: new T.Vector3() }, uGamma: { value: new T.Vector3(1, 1, 1) }, uGain: { value: new T.Vector3(1, 1, 1) },
      uTintS: { value: new T.Color() }, uTintH: { value: new T.Color() }, uGodColor: { value: new T.Color() },
    });
    const bd = new Uint8Array([0, 0, 0, 255]);
    this.black = new T.DataTexture(bd, 1, 1, T.RGBAFormat); this.black.needsUpdate = true;
    this.targets = null;
  }

  _rt(w, h, depthTex, depth = false) {
    const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: this.hdr ? T.HalfFloatType : T.UnsignedByteType, depthBuffer: depth, stencilBuffer: false };
    const rt = new T.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), o);
    if (depthTex) { rt.depthTexture = new T.DepthTexture(rt.width, rt.height, T.UnsignedIntType); }
    rt.texture.generateMipmaps = false;
    return rt;
  }

  _disposeTargets() {
    if (!this.targets) return;
    const t = this.targets;
    [t.scene, t.god, t.refl, ...t.down, ...t.up].forEach((r) => { if (r) { if (r.depthTexture) r.depthTexture.dispose(); r.dispose(); } });
    this.targets = null;
  }

  _allocTargets() {
    this._disposeTargets();
    const R = this.renderer, size = R.getDrawingBufferSize(new T.Vector2());
    const bw = size.x, bh = size.y, L = LEVELS[Math.min(this.level, 2)];
    try {
      const t = { bw, bh, down: [], up: [] };
      t.scene = this._rt(bw, bh, true, true);
      for (let i = 0; i < 4; i++) { const w = bw >> (i + 1), h = bh >> (i + 1); t.down.push(this._rt(w, h)); t.up.push(this._rt(w, h)); }
      t.god = this._rt(bw >> 2, bh >> 2);
      t.refl = null;
      this.targets = t;
      this._allocRefl();
    } catch (e) { this.ok = false; this.targets = null; }
  }

  _allocRefl() {
    const t = this.targets; if (!t) return;
    if (t.refl) { t.refl.dispose(); t.refl = null; }
    const L = LEVELS[Math.min(this.level, 2)];
    if (L.refl > 0 && this.floor) {
      t.refl = this._rt(t.bw * L.refl, t.bh * L.refl, false, true);
      this.reflU.uReflTexel.value.set(1 / t.refl.width, 1 / t.refl.height);
    }
  }

  // ---- public API
  setPreset(p) {
    const P = this.P = merge(merge(PRESETS.indoor, {}), p || {});
    // keep a reflectFloor.mesh passed in a preset
    const s = P.sky, su = this.sky;
    su.uTop.value.copy(col(s.top)); su.uHorizon.value.copy(col(s.horizon)); su.uSunColor.value.copy(col(s.sunColor));
    su.uSunDir.value.copy(v3(s.sunDir).normalize());
    su.uClouds.value = s.clouds; su.uTurb.value = s.turbidity;
    if (this.scene.fog) this.scene.fog.color.copy(col(s.horizon));
    this.scene.background = null;
    // sun light + soft shadows
    const L = this.sunLight, sh = P.shadow || {};
    L.color.copy(col(s.sunColor));
    L.position.copy(su.uSunDir.value).multiplyScalar(14);
    if (L.target) { L.target.position.set(0, 0, 0); L.target.updateMatrixWorld(); }
    if (P.sun && P.sun.intensity != null) L.intensity = P.sun.intensity;
    if (P.hemi != null) this.scene.traverse((o) => { if (o.isHemisphereLight) o.intensity = P.hemi; });
    L.castShadow = true;
    const size = sh.size || 2048;
    if (L.shadow.mapSize.x !== size) { L.shadow.mapSize.set(size, size); if (L.shadow.map) { L.shadow.map.dispose(); L.shadow.map = null; } }
    L.shadow.radius = sh.radius ?? 3.5;
    L.shadow.bias = sh.bias ?? -0.0004;
    L.shadow.normalBias = sh.normalBias ?? 0.02;
    // grade
    const g = P.grade, u = this.mFinal.uniforms;
    u.uExposure.value = P.exposure; u.uOutGamma.value = P.outputGamma || 1;
    u.uLift.value.set(...g.lift); u.uGamma.value.set(...g.gamma); u.uGain.value.set(...g.gain);
    u.uSat.value = g.saturation; u.uContrast.value = g.contrast; u.uVig.value = g.vignette; u.uGrain.value = g.grain;
    u.uTintS.value.copy(col(g.tint.shadows)); u.uTintH.value.copy(col(g.tint.highlights));
    u.uGodColor.value.copy(col(s.sunColor));
    this.reflU.uReflStrength.value = P.reflectFloor.strength; this.reflU.uReflRough.value = P.reflectFloor.roughness;
    this._refreshStrength = P.reflectFloor.strength;
    this._captureEnv(P.envIntensity ?? 1);
    this.clearShafts();
    for (const sd of P.shafts || []) this.addShaft(sd);
    if (P.reflectFloor.mesh) this.setFloor(P.reflectFloor.mesh);
    this._applyQuality();
  }

  setQuality(q) {
    this.quality = q;
    this._slow = 0; this._ema = 0;
    if (q === 'high') this.level = 0; else if (q === 'low') this.level = 2; else this.level = 0;
    this._applyQuality();
  }

  resize(w, h, dpr) {
    this.w = w; this.h = h; if (dpr) this.dpr = dpr;
    this._applyQuality(true);
  }

  _applyQuality(force) {
    const L = LEVELS[this.level];
    const eff = Math.max(1, Math.min(this.dpr, L.dpr));
    const R = this.renderer;
    const changed = force || this._effDpr !== eff || !this.targets;
    this._effDpr = eff; this._L = L;
    if (L.plain) { R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = this.P.exposure; R.outputEncoding = (this.P.outputGamma || 1) > 1.05 ? T.sRGBEncoding : T.LinearEncoding; }
    else { R.toneMapping = T.NoToneMapping; R.outputEncoding = T.LinearEncoding; }
    if (changed) {
      R.setPixelRatio(eff);
      R.setSize(this.w, this.h, false);
      if (this.ok && !L.plain) this._allocTargets();
    } else if (this.targets) this._allocRefl();
    const dust = L.dust;
    for (const s of this.shafts) { s.dust.visible = dust > 0; s.dust.geometry.setDrawRange(0, Math.floor(s.nDust * dust)); }
    this.mFinal.uniforms.uAA.value = L.aa ? 1 : 0;
    this._needsEnvRecompile = true;
  }

  setFloor(mesh) {
    if (this.floor && this.floor !== mesh && this.floor.userData.__fxFloor) { /* leave patched material in place; strength goes to 0 when not floor */ this.floor.userData.__fxActive = false; }
    this.floor = mesh || null;
    if (!mesh) { this.reflU.uReflStrength.value = 0; this._allocRefl(); return; }
    mesh.userData.__fxActive = true;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const U = this.reflU;
    for (const m of mats) {
      if (!m || m.userData.__fxFloor) continue;
      m.userData.__fxFloor = true;
      const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
      m.onBeforeCompile = (shader, r) => {
        if (prev) prev.call(m, shader, r);
        Object.assign(shader.uniforms, U);
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec4 vReflUv; uniform mat4 uReflMatrix;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvReflUv = uReflMatrix * modelMatrix * vec4( transformed, 1.0 );');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec4 vReflUv; uniform sampler2D tReflect; uniform float uReflStrength, uReflRough; uniform vec2 uReflTexel;')
          .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `
            if ( uReflStrength > 0.001 && vReflUv.w > 0.0 ) {
              vec3 fxV = normalize( vViewPosition );
              float fxNdv = clamp( dot( normalize( normal ), fxV ), 0.0, 1.0 );
              float fxF = 0.1 + 0.9 * pow( 1.0 - fxNdv, 2.5 );
              vec2 fxUv = vReflUv.xy / vReflUv.w + ( normal.xy - normalize( vNormal ).xy ) * 0.12;
              float fxRough = clamp( roughnessFactor * ( 0.4 + uReflRough * 1.6 ), 0.0, 1.0 );
              float fxR = ( 0.6 + fxRough * 8.0 ) * uReflTexel.x;
              float fxRot = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
              vec3 fxAcc = vec3( 0.0 );
              for ( int i = 0; i < 10; i ++ ) {
                float fa = float( i ) * 2.39996323 + fxRot; float fr = sqrt( ( float( i ) + 0.5 ) / 10.0 );
                fxAcc += texture2D( tReflect, fxUv + vec2( cos( fa ), sin( fa ) ) * fr * fxR ).rgb;
              }
              fxAcc *= 0.1;
              vec2 fxE = smoothstep( 0.0, 0.06, fxUv ) * ( 1.0 - smoothstep( 0.94, 1.0, fxUv ) );
              float fxK = fxE.x * fxE.y * ( 1.0 - smoothstep( 0.3, 0.95, roughnessFactor ) ) * uReflStrength * fxF;
              outgoingLight = outgoingLight * ( 1.0 - 0.25 * fxK ) + fxAcc * fxK;
            }
            gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);
      };
      m.customProgramCacheKey = () => 'fxfloor' + (prevKey ? prevKey.call(m) : '');
      m.needsUpdate = true;
    }
    this.reflU.uReflStrength.value = this.P ? this.P.reflectFloor.strength : 0.5;
    this._allocRefl();
  }

  // contact-shadow blob under an object (follows its world x/z; fade=true shrinks the blob as the object rises)
  addBlob(obj, radius = 0.5, opts = {}) {
    if (!this._blobTex) {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      this._blobTex = new T.CanvasTexture(c);
    }
    const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: this._blobTex, transparent: true, depthWrite: false, opacity: opts.opacity ?? 0.6, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 2; m.frustumCulled = false;
    this.blobGroup.add(m);
    const b = { obj, mesh: m, r: radius, fade: !!opts.fade, o: opts.opacity ?? 0.6 };
    this.blobs.push(b);
    return b;
  }
  clearBlobs() { for (const b of this.blobs) { this.blobGroup.remove(b.mesh); b.mesh.material.dispose(); b.mesh.geometry.dispose(); } this.blobs.length = 0; }

  clearShafts() {
    for (const s of this.shafts) { this.shaftGroup.remove(s.cone, s.dust); s.cone.geometry.dispose(); s.cone.material.dispose(); s.dust.geometry.dispose(); s.dust.material.dispose(); }
    this.shafts.length = 0;
  }

  addShaft(d) {
    const len = d.length ?? 8, R = d.radius ?? 1.5, r0 = d.radius0 ?? Math.max(0.08, R * 0.1);
    const color = col(d.color || '#fff1d4'), inten = d.intensity ?? 0.2;
    const geo = new T.CylinderGeometry(r0, R, len, 28, 1, true);
    geo.translate(0, -len / 2, 0);
    const mat = new T.ShaderMaterial({
      vertexShader: SHAFT_VERT, fragmentShader: SHAFT_FRAG, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false,
      uniforms: { uLen: { value: len }, uColor: { value: color }, uIntensity: { value: inten }, uTime: this.uTime },
    });
    const cone = new T.Mesh(geo, mat); cone.frustumCulled = false; cone.renderOrder = 5;
    const from = v3(d.from), dir = v3(d.dir || [0, -1, 0]).normalize();
    cone.position.copy(from); cone.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), dir);
    // dust motes living inside the cone (positions are computed in the vertex shader from the seeds)
    const n = d.dust ?? 90;
    const seeds = new Float32Array(n * 4), pos = new Float32Array(n * 3);
    let s = 1234567 + this.shafts.length * 7919;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < n * 4; i++) seeds[i] = rnd();
    const pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('aSeed', new T.BufferAttribute(seeds, 4));
    const pm = new T.ShaderMaterial({
      vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false,
      uniforms: { uTime: this.uTime, uLen: { value: len }, uR0: { value: r0 }, uR1: { value: R }, uScale: { value: 600 }, uSize: { value: 0.035 }, uColor: { value: color.clone().lerp(new T.Color(1, 1, 1), 0.4) }, uIntensity: { value: Math.min(1.6, 2.5 + inten * 4) * 0.6 } },
    });
    const dust = new T.Points(pg, pm); dust.frustumCulled = false; dust.renderOrder = 6;
    dust.position.copy(cone.position); dust.quaternion.copy(cone.quaternion);
    this.shaftGroup.add(cone, dust);
    const rec = { cone, dust, nDust: n, def: d };
    this.shafts.push(rec);
    dust.geometry.setDrawRange(0, Math.floor(n * (this._L ? this._L.dust : 1)));
    dust.visible = !this._L || this._L.dust > 0;
    return rec;
  }

  update(dt) {
    this.time += dt;
    this.uTime.value = this.time % 3600;
    const R = this.renderer;
    const fy = this._floorY();
    for (const b of this.blobs) {
      const o = b.obj; if (!o) continue;
      o.getWorldPosition(this._tmp || (this._tmp = new T.Vector3()));
      const h = Math.max(0, this._tmp.y - fy), k = b.fade ? 1 / (1 + h * 1.6) : 1;
      b.mesh.position.set(this._tmp.x, fy + 0.013, this._tmp.z);
      const sc = b.r * 2 * (b.fade ? 0.6 + 0.8 * Math.min(1, h * 0.7) : 1);
      b.mesh.scale.set(sc, sc, 1);
      b.mesh.material.opacity = b.o * k;
      b.mesh.visible = o.visible !== false;
    }
  }

  _floorY() {
    if (!this.floor) return 0;
    this.floor.updateWorldMatrix(true, false);
    return this._fy = new T.Vector3().setFromMatrixPosition(this.floor.matrixWorld).y;
  }

  // ---- governor
  _govern() {
    const now = performance.now();
    if (this._lastR) {
      const gap = now - this._lastR;
      if (gap < 120 && gap > 1) {
        this._ema = this._ema ? this._ema * 0.9 + gap * 0.1 : gap;
        if (this.quality === 'auto') {
          this._slow = this._ema > 24 ? this._slow + 1 : Math.max(0, this._slow - 2);
          if (this._slow > 40 && this.level < 3) { this.level++; this._slow = 0; this._ema = 0; this._applyQuality(); }
        }
      }
    }
    this._lastR = now;
  }

  _pass(mat, target) {
    this.quad.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.fsScene, this.fsCam);
  }

  _placeDome(camPos, far) {
    this.dome.position.copy(camPos);
    this.dome.scale.setScalar(far * 0.8);
  }

  _reflectionPass() {
    const t = this.targets, F = this.floor, cam = this.camera, R = this.renderer;
    this.reflU.uReflStrength.value = 0;
    if (!t || !t.refl || !F || F.userData.__fxActive === false) return false;
    if (this._L.reflEvery > 1 && (this.frame % this._L.reflEvery) && this._reflReady) { this.reflU.uReflStrength.value = this.P.reflectFloor.strength; return true; }
    cam.updateMatrixWorld();
    const camPos = new T.Vector3().setFromMatrixPosition(cam.matrixWorld);
    const py = this._floorY();
    if (camPos.y <= py + 0.08) return false;
    const vc = this.vcam;
    vc.position.set(camPos.x, 2 * py - camPos.y, camPos.z);
    const q = new T.Quaternion().setFromRotationMatrix(cam.matrixWorld);
    const fwd = new T.Vector3(0, 0, -1).applyQuaternion(q), up = new T.Vector3(0, 1, 0).applyQuaternion(q);
    const tgt = camPos.clone().add(fwd); tgt.y = 2 * py - tgt.y;
    up.y *= -1;
    vc.up.copy(up); vc.lookAt(tgt);
    vc.near = cam.near; vc.far = cam.far;
    vc.updateMatrixWorld();
    vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
    vc.projectionMatrix.copy(cam.projectionMatrix);
    const M = this.reflU.uReflMatrix.value;
    M.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    M.multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    // oblique near plane: clip everything below the floor
    const plane = new T.Plane(new T.Vector3(0, 1, 0), -py);
    plane.applyMatrix4(vc.matrixWorldInverse);
    const cp = new T.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const pm = vc.projectionMatrix.elements;
    const qv = new T.Vector4(
      (Math.sign(cp.x) + pm[8]) / pm[0], (Math.sign(cp.y) + pm[9]) / pm[5], -1, (1 + pm[10]) / pm[14]);
    cp.multiplyScalar(2 / cp.dot(qv));
    pm[2] = cp.x; pm[6] = cp.y; pm[10] = cp.z + 1 - 0.003; pm[14] = cp.w;
    this._placeDome(vc.position, cam.far);
    F.visible = false;
    const bg = this.blobGroup.visible; this.blobGroup.visible = false;
    R.setRenderTarget(t.refl); R.clear();
    R.render(this.scene, vc);
    F.visible = true; this.blobGroup.visible = bg;
    this.reflU.tReflect.value = t.refl.texture;
    this.reflU.uReflStrength.value = this.P.reflectFloor.strength;
    this._reflReady = true;
    return true;
  }

  render() {
    const R = this.renderer, cam = this.camera, L = this._L;
    this.frame++;
    this._govern();
    const sky = this.sky;
    cam.updateMatrixWorld();
    const camPos = new T.Vector3().setFromMatrixPosition(cam.matrixWorld);
    // dust point size scale (pixels per world unit at distance 1)
    const sc = R.domElement.height * 0.5 * cam.projectionMatrix.elements[5];
    for (const s of this.shafts) s.dust.material.uniforms.uScale.value = sc;
    const t = this.targets;
    if (!this.ok || !t || L.plain) {
      this._placeDome(camPos, cam.far);
      R.setRenderTarget(null); R.render(this.scene, cam); return;
    }
    const refl = this._reflectionPass();
    this._placeDome(camPos, cam.far);
    // main pass (HDR linear, depth texture)
    const shadowAuto = R.shadowMap.autoUpdate;
    if (refl && this._reflReady) R.shadowMap.autoUpdate = false;
    R.setRenderTarget(t.scene); R.clear();
    R.render(this.scene, cam);
    R.shadowMap.autoUpdate = shadowAuto;
    const g = this.P.grade, u = this.mFinal.uniforms;
    // bloom
    const nb = L.bloom;
    let bloomTex = this.black;
    if (nb > 0 && g.bloom.strength > 0) {
      this.mBright.uniforms.tSrc.value = t.scene.texture;
      this.mBright.uniforms.uTexel.value.set(1 / t.scene.width, 1 / t.scene.height);
      this.mBright.uniforms.uThr.value = g.bloom.threshold;
      this._pass(this.mBright, t.down[0]);
      for (let i = 1; i < nb; i++) {
        this.mDown.uniforms.tSrc.value = t.down[i - 1].texture;
        this.mDown.uniforms.uTexel.value.set(1 / t.down[i - 1].width, 1 / t.down[i - 1].height);
        this._pass(this.mDown, t.down[i]);
      }
      let low = t.down[nb - 1].texture;
      this.mUp.uniforms.uMix.value = 0.4 + 0.5 * g.bloom.radius;
      for (let i = nb - 2; i >= 0; i--) {
        this.mUp.uniforms.tLow.value = low; this.mUp.uniforms.tHigh.value = t.down[i].texture;
        this.mUp.uniforms.uTexel.value.set(1 / t.down[i + 1].width, 1 / t.down[i + 1].height);
        this._pass(this.mUp, t.up[i]);
        low = t.up[i].texture;
      }
      bloomTex = nb > 1 ? low : t.down[0].texture;
    }
    // god rays from the sun
    let godOn = 0, godTex = this.black;
    if (L.god && this.P.godrays.sun) {
      const sd = sky.uSunDir.value;
      const fwd = new T.Vector3(0, 0, -1).transformDirection(cam.matrixWorld);
      const facing = fwd.dot(sd);
      if (facing > 0.02) {
        const sp = camPos.clone().addScaledVector(sd, 100).project(cam);
        const gu = this.mGod.uniforms;
        gu.tScene.value = t.scene.texture; gu.tDepth.value = t.scene.depthTexture;
        gu.uSun.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5);
        this._pass(this.mGod, t.god);
        godTex = t.god.texture;
        godOn = this.P.godrays.strength * Math.min(1, facing * 3);
      }
    }
    u.tScene.value = (this.debugView === 'refl' && t.refl) ? t.refl.texture : t.scene.texture; u.tBloom.value = bloomTex; u.tGod.value = godTex;
    u.uTexel.value.set(1 / t.scene.width, 1 / t.scene.height);
    u.uBloom.value = nb > 0 ? g.bloom.strength : 0; u.uGod.value = godOn;
    this._pass(this.mFinal, null);
  }

  dispose() {
    this._disposeTargets();
    this.clearShafts(); this.clearBlobs();
    this.scene.remove(this.dome, this.shaftGroup, this.blobGroup);
    this.dome.geometry.dispose(); this.dome.material.dispose();
    if (this._envRT) this._envRT.dispose();
    if (this._pmrem) this._pmrem.dispose();
    this.scene.environment = null;
    const R = this.renderer;
    R.toneMapping = this._orig.tm; R.outputEncoding = this._orig.enc;
    R.setRenderTarget(null);
  }
}
