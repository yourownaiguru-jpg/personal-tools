// The grounds: three venues (a small-sided pitch, a full-size pitch and an apartment yard), lights, plus helpers for labels, zones, arrows, goals, cones and the ball.
/* global THREE */
import { procTextures, makeTrees, makeGrass, makeSkyline, makeFence, mergeGeos, placed, boxGeo } from './scenery.js';
const T = THREE;

// Metres. x runs across the pitch (the near player's right is +x); z runs along it, the halfway line is z = 0. The near player faces -z.
export const PITCH = {
  small: { halfW: 10, halfL: 16, goalW: 4, goalH: 1.9, goalD: 1.2, circle: 2.5, boxW: 10, boxD: 4, spot: 6 },       // 5v5 / 7v7 style
  full: { halfW: 34, halfL: 52.5, goalW: 7.32, goalH: 2.44, goalD: 2, circle: 9.15, boxW: 40.32, boxD: 16.5, sixW: 18.32, sixD: 5.5, spot: 11 },
  yard: { halfW: 4, halfL: 6 },
};
// per-venue render settings: fog distance and shadow area
// refl: strength of the planar floor reflection (0 = off: a wide grass pitch gains nothing from it); fog is tuned so far trees and hills keep their colour
export const VENUE_CFG = {
  small: { bg: '#bfe3f5', fog: [70, 230], shadow: 14, refl: 0.2 },
  full: { bg: '#bfe3f5', fog: [330, 800], shadow: 85, refl: 0 },
  yard: { bg: '#d9e6ee', fog: [45, 170], shadow: 10, refl: 0.5, sun: [0.5, 0.62, 0.55] },
};

export function makeLabel(text, opt = {}) {
  const size = opt.size || 0.5;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  const font = '800 56px "Trebuchet MS", system-ui, sans-serif';
  ctx.font = font;
  const w = Math.max(96, Math.ceil(ctx.measureText(text).width) + 56);
  c.width = w; c.height = 96;
  ctx.font = font;
  const r = 44;
  const pill = () => { ctx.beginPath(); ctx.moveTo(r, 4); ctx.arcTo(w - 4, 4, w - 4, 92, r); ctx.arcTo(w - 4, 92, 4, 92, r); ctx.arcTo(4, 92, 4, 4, r); ctx.arcTo(4, 4, w - 4, 4, r); ctx.closePath(); };
  pill();
  ctx.fillStyle = opt.bg || 'rgba(22,48,42,.92)';
  ctx.fill();
  // a light rim keeps the pill readable on the green court and on the dark surround alike
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke();
  ctx.fillStyle = opt.fg || '#ffffff';
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  ctx.fillText(text, w / 2, 51);
  const tex = new T.CanvasTexture(c);
  tex.minFilter = T.LinearFilter;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  sp.scale.set(size * (w / 96), size, 1);
  sp.renderOrder = 20;
  if (opt.anchor === 'bottom') sp.center.set(0.5, 0);
  sp.userData.label = { text, size, aspect: w / 96, minPx: opt.minPx ?? 22, prio: opt.prio ?? 3, cx: sp.center.x, cy: sp.center.y, ox: 0, oy: 0 };
  return sp;
}

// Keeps label sprites legible and apart, in screen space. Call it after the camera is placed and before rendering.
// Each label keeps its designed world size but never drops below its minPx on screen (a wide top-down shot would
// otherwise shrink "You" to a few pixels); then, from the highest priority down, a label that would cover one already
// placed is nudged to the nearest free spot (above, below, left or right of what it hits) by shifting the sprite's centre.
const _v = new T.Vector3();
export function layoutLabels(sprites, camera, W, H, smooth = 0) {
  camera.updateMatrixWorld();
  const k = 2 * Math.tan((camera.fov * Math.PI) / 360) / H; // world units per pixel at depth 1
  const items = [];
  for (const sp of sprites) {
    const L = sp.userData.label;
    sp.getWorldPosition(_v);
    const depth = -_v.clone().applyMatrix4(camera.matrixWorldInverse).z;
    if (depth <= camera.near) continue;
    const wpp = k * depth;
    const hw = Math.min(Math.max(L.size, L.minPx * wpp), Math.max(26, H * 0.062) * wpp); // a name tag never covers what it names
    sp.scale.set(hw * L.aspect, hw, 1);
    _v.project(camera);
    const h = hw / wpp, w = h * L.aspect;
    const left = (_v.x + 1) / 2 * W - L.cx * w, bottom = (1 - _v.y) / 2 * H + L.cy * h;
    items.push({ sp, L, w, h, x0: left, y0: bottom - h });
  }
  items.sort((a, b) => b.L.prio - a.L.prio);
  const placed = [], gap = 2;
  const hit = (x, y, w, h) => { let s = 0; for (const r of placed) { const ox = Math.min(x + w, r.x + r.w) - Math.max(x, r.x), oy = Math.min(y + h, r.y + r.h) - Math.max(y, r.y); if (ox > -gap && oy > -gap) s += (ox + gap) * (oy + gap); } return s; };
  for (const it of items) {
    const { w, h, x0, y0 } = it;
    const outOf = (x, y) => Math.max(0, -x) + Math.max(0, x + w - W) + Math.max(0, -y) + Math.max(0, y + h - H);
    let best = { dx: 0, dy: 0, s: hit(x0, y0, w, h) + outOf(x0, y0) * h * 4, d: 0 };
    if (best.s > 0) {
      const cands = [];
      // first choice: the same spot, slid back inside the frame
      { const cx = Math.max(-x0, Math.min(0, W - w - x0)), cy = Math.max(-y0, Math.min(0, H - h - y0)); cands.push([cx, 0], [0, cy], [cx, cy]); }
      for (const r of placed) cands.push([0, r.y - gap - h - y0], [0, r.y + r.h + gap - y0], [r.x - gap - w - x0, 0], [r.x + r.w + gap - x0, 0]);
      for (const [dx, dy] of cands.slice()) for (const r of placed) cands.push([dx, dy + r.y - gap - h - (y0 + dy)], [dx, dy + r.y + r.h + gap - (y0 + dy)]);
      for (const [dx, dy] of cands) {
        const d = Math.hypot(dx, dy * 1.2);
        if (d > 4 * h + w) continue;
        const x = x0 + dx, y = y0 + dy;
        const s = hit(x, y, w, h) + outOf(x, y) * h * 4;
        if (s < best.s - 1e-6 || (s <= best.s + 1e-6 && d < best.d)) best = { dx, dy, s, d };
      }
    }
    const L = it.L;
    if (smooth > 0 && smooth < 1) { L.ox += (best.dx - L.ox) * smooth; L.oy += (best.dy - L.oy) * smooth; } else { L.ox = best.dx; L.oy = best.dy; }
    it.sp.center.set(L.cx - L.ox / w, L.cy + L.oy / h);
    placed.push({ x: x0 + best.dx, y: y0 + best.dy, w, h });
  }
}


// ---------------------------------------------------------------- ball
let _ballTex;
function ballTexture() {
  if (_ballTex) return _ballTex;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 128);
  x.fillStyle = '#1d2733';
  const dots = [[32, 40], [96, 40], [160, 40], [224, 40], [64, 90], [128, 90], [192, 90], [0, 90], [256, 90], [128, 12], [30, 118], [158, 118]];
  for (const [px, py] of dots) {
    x.beginPath();
    for (let k = 0; k < 5; k++) { const ang = -Math.PI / 2 + (k * 2 * Math.PI) / 5; x.lineTo(px + 17 * Math.cos(ang), py + 17 * Math.sin(ang)); }
    x.closePath(); x.fill();
  }
  _ballTex = new T.CanvasTexture(c);
  return _ballTex;
}
export const BALL_R = 0.11;
export function makeBall(r = BALL_R, color = '#ffffff') {
  const m = new T.Mesh(new T.SphereGeometry(r, 20, 14), new T.MeshStandardMaterial({ map: ballTexture(), color, roughness: 0.5 }));
  m.castShadow = true;
  const g = new T.Group(); g.add(m);
  return g;
}

// ---------------------------------------------------------------- goals and cones
export function makeGoal(w = 4, h = 1.9, d = 1.2, color = '#ffffff') {
  const g = new T.Group();
  const pm = new T.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.2 });
  const r = Math.max(0.045, w * 0.009);
  for (const s of [-1, 1]) {
    const p = new T.Mesh(new T.CylinderGeometry(r, r, h, 10), pm); p.position.set(s * w / 2, h / 2, 0); p.castShadow = true; g.add(p);
    const back = new T.Mesh(new T.CylinderGeometry(r * 0.6, r * 0.6, h * 0.9, 8), pm); back.position.set(s * w / 2, h * 0.45, d); g.add(back);
    const side = new T.Mesh(new T.CylinderGeometry(r * 0.5, r * 0.5, d, 8), pm); side.rotation.x = Math.PI / 2; side.position.set(s * w / 2, h * 0.92, d / 2); g.add(side);
  }
  const bar = new T.Mesh(new T.CylinderGeometry(r, r, w + r * 2, 10), pm); bar.rotation.z = Math.PI / 2; bar.position.set(0, h, 0); bar.castShadow = true; g.add(bar);
  const nm = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false });
  const back = new T.Mesh(new T.PlaneGeometry(w, h * 0.92), nm); back.position.set(0, h * 0.46, d); g.add(back);
  const top = new T.Mesh(new T.PlaneGeometry(w, d), nm); top.rotation.x = Math.PI / 2; top.position.set(0, h * 0.92, d / 2); g.add(top);
  for (const s of [-1, 1]) { const sd = new T.Mesh(new T.PlaneGeometry(d, h * 0.92), nm); sd.rotation.y = Math.PI / 2; sd.position.set(s * w / 2, h * 0.46, d / 2); g.add(sd); }
  return g; // opens towards -z (the back of the net is at +z); rotate by PI to face +z
}
export function makeCone(color = '#ff7a1a', s = 1) {
  const g = new T.Group();
  const c = new T.Mesh(new T.ConeGeometry(0.1 * s, 0.24 * s, 14), new T.MeshStandardMaterial({ color, roughness: 0.5 }));
  c.position.y = 0.12 * s; c.castShadow = true; g.add(c);
  const b = new T.Mesh(new T.BoxGeometry(0.24 * s, 0.02 * s, 0.24 * s), new T.MeshStandardMaterial({ color, roughness: 0.6 }));
  b.position.y = 0.01 * s; g.add(b);
  const st = new T.Mesh(new T.CylinderGeometry(0.052 * s, 0.075 * s, 0.05 * s, 12), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }));
  st.position.y = 0.12 * s; g.add(st);
  return g;
}
function flag(color = '#ffd23f') {
  const g = new T.Group();
  const pole = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 1.5, 6), new T.MeshStandardMaterial({ color: '#f5f5f5' })); pole.position.y = 0.75; g.add(pole);
  const cl = new T.Mesh(new T.PlaneGeometry(0.4, 0.28), new T.MeshBasicMaterial({ color, side: T.DoubleSide })); cl.position.set(0.2, 1.35, 0); g.add(cl);
  return g;
}

// ---------------------------------------------------------------- venues
const cache = {};
const once = (k, f) => cache[k] || (cache[k] = f());
function canvasTex(w, h, draw, repeat = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; }; };

// shared PBR material helper: the procedural textures come with their own repeat, set per use
const TEX = () => once('tex', () => procTextures());
function pbr(t, rx, ry, extra = {}) {
  for (const k of [t.map, t.roughnessMap, t.normalMap]) k.repeat.set(rx, ry);
  return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1, ...extra });
}
function flat(w, d, mat, x, z, y) {
  const m = new T.Mesh(new T.PlaneGeometry(w, d), mat);
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; return m;
}
const solid = (geos, mat, cast = true) => { const m = new T.Mesh(mergeGeos(geos), mat); m.castShadow = cast; m.receiveShadow = true; return m; };

// mown stripes: the PBR grass is darkened / lightened in bands across the pitch (no derivatives needed, so it works on any GPU)
function stripeMat(mat, bandW, strength = 1) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vStripeP;').replace('#include <project_vertex>', '#include <project_vertex>\nvStripeP = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vStripeP;
      float fxH( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
      float fxN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( fxH( i ), fxH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( fxH( i + vec2( 0.0, 1.0 ) ), fxH( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }`).replace('#include <map_fragment>', `#include <map_fragment>
      float fxS = smoothstep( -0.18, 0.18, sin( vStripeP.y * 3.14159265 / ${bandW.toFixed(3)} ) );
      diffuseColor.rgb *= mix( vec3( ${(1 - 0.16 * strength).toFixed(3)}, ${(1 - 0.12 * strength).toFixed(3)}, ${(1 - 0.17 * strength).toFixed(3)} ), vec3( ${(1 + 0.1 * strength).toFixed(3)}, ${(1 + 0.08 * strength).toFixed(3)}, ${(1 + 0.04 * strength).toFixed(3)} ), fxS );
      // large soft patches break the 5 m texture repeat: lusher and drier areas
      float fxP = fxN( vStripeP * 0.11 ) * 0.6 + fxN( vStripeP * 0.37 + 7.0 ) * 0.4;
      diffuseColor.rgb *= mix( vec3( 0.88, 0.97, 0.86 ), vec3( 1.06, 1.04, 0.98 ), fxP );`);
  };
  mat.customProgramCacheKey = () => 'pitchstripes' + bandW + strength;
  return mat;
}

// a soft worn / dusty patch (goalmouths, centre spot)
function wornPatch(x, z, w, d, y = 0.008, color = 'rgba(122,98,62,', a = 0.5) {
  const t = once('worn' + color + a, () => canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, color + a + ')'); g.addColorStop(0.6, color + (a * 0.45) + ')'); g.addColorStop(1, color + '0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m;
}

function pitchLines(group, P, lw) {
  const lm = new T.MeshStandardMaterial({ color: '#f3f5ee', roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const line = (x0, z0, x1, z1) => {
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const len = Math.hypot(x1 - x0, z1 - z0) + lw;
    const m = new T.Mesh(new T.PlaneGeometry(lw, len), lm);
    m.rotation.set(-Math.PI / 2, 0, alongX ? Math.PI / 2 : 0);
    m.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2); m.receiveShadow = true;
    group.add(m);
  };
  const W = P.halfW, L = P.halfL;
  line(-W, -L, W, -L); line(-W, L, W, L); line(-W, -L, -W, L); line(W, -L, W, L); line(-W, 0, W, 0);
  const ring = (r, a0, a1, cx, cz, rot) => {
    const m = new T.Mesh(new T.RingGeometry(r - lw / 2, r + lw / 2, 64, 1, a0, a1 - a0), lm);
    m.rotation.x = -Math.PI / 2; m.rotation.z = rot || 0; m.position.set(cx, 0.012, cz); m.receiveShadow = true; group.add(m);
  };
  ring(P.circle, 0, Math.PI * 2, 0, 0);
  const dot = (x, z, r = 0.14) => { const m = new T.Mesh(new T.CircleGeometry(r, 16), lm); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.013, z); group.add(m); };
  dot(0, 0);
  for (const s of [-1, 1]) {
    const gz = s * L;
    line(-P.boxW / 2, gz, -P.boxW / 2, gz - s * P.boxD); line(P.boxW / 2, gz, P.boxW / 2, gz - s * P.boxD); line(-P.boxW / 2, gz - s * P.boxD, P.boxW / 2, gz - s * P.boxD);
    dot(0, gz - s * P.spot);
    if (P.sixW) { line(-P.sixW / 2, gz, -P.sixW / 2, gz - s * P.sixD); line(P.sixW / 2, gz, P.sixW / 2, gz - s * P.sixD); line(-P.sixW / 2, gz - s * P.sixD, P.sixW / 2, gz - s * P.sixD); }
    if (P.sixW) {
      const r = P.circle, cz = gz - s * P.spot;
      const ang = Math.acos(Math.abs(P.boxD - P.spot) / r);
      const mid = s > 0 ? Math.PI / 2 : -Math.PI / 2; // the ring is drawn in x/y; after the tilt, y becomes -z
      ring(r, mid - ang, mid + ang, 0, cz, 0);
    }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const f = flag(); f.position.set(sx * W, 0, sz * L); group.add(f); }
}

// a floodlight tower: pole, lamp bank (bright, so it blooms) and a light shaft aimed at (tx, 0, tz)
function floodlight(g, lights, x, z, h, tx, tz, opt = {}) {
  const steel = once('steel', () => new T.MeshStandardMaterial({ color: '#8c959b', roughness: 0.45, metalness: 0.8 }));
  const pole = new T.Mesh(new T.CylinderGeometry(h * 0.012 + 0.04, h * 0.018 + 0.07, h, 8), steel); pole.position.set(x, h / 2, z); pole.castShadow = true; g.add(pole);
  const head = new T.Group(); head.position.set(x, h, z);
  const w = opt.w || 1.8, hh = opt.h || 1.1, k = Math.max(1, h / 10);
  const frame = new T.Mesh(new T.BoxGeometry(w * k, hh * k, 0.12 * k), steel); head.add(frame);
  const lampM = once('lamp', () => new T.MeshBasicMaterial({ color: new T.Color(3.2, 3.0, 2.5) }));
  const cols = 4, rows = 3;
  const lamps = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) lamps.push(placed(new T.CylinderGeometry(0.17 * k, 0.17 * k, 0.05 * k, 10).rotateX(Math.PI / 2), (i - (cols - 1) / 2) * w * k / cols, (j - (rows - 1) / 2) * hh * k / rows, 0.09 * k));
  head.add(new T.Mesh(mergeGeos(lamps), lampM));
  const dir = new T.Vector3(tx - x, -h, tz - z).normalize();
  head.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), dir);
  g.add(head);
  lights.push({ from: [x + dir.x * 0.6 * k, h + dir.y * 0.6 * k, z + dir.z * 0.6 * k], dir: [dir.x, dir.y, dir.z], length: opt.length || h * 1.25, radius: opt.radius || h * 0.38, color: '#fff1d0', intensity: opt.intensity ?? 0.45 });
}

// a crowd stand along local +x, rising away from the pitch (local +z). Built at the origin, then placed by the caller.
function stand(len, rows, rowD, rowH, quality, seed, colors) {
  const g = new T.Group(), r = rngOf(seed), tex = TEX();
  const concrete = pbr(tex.concrete({ size: 256, color: [172, 172, 166], joints: 0 }), len / 3, (rows * rowD) / 3, { normalScale: new T.Vector2(0.25, 0.25) });
  const steps = [];
  for (let i = 0; i < rows; i++) steps.push(placed(boxGeo(len, (i + 1) * rowH, rowD, 3), 0, ((i + 1) * rowH) / 2, i * rowD + rowD / 2));
  g.add(solid(steps, concrete, false));
  // seats: one instanced box per seat, in the club colours
  const sx = 0.52 + (1 - quality) * 0.6, nPer = Math.floor(len / sx);
  const seatG = new T.BoxGeometry(0.42, 0.34, 0.4);
  const seats = new T.InstancedMesh(seatG, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }), nPer * rows);
  const m4 = new T.Matrix4(), col = new T.Color();
  const people = [];
  let n = 0;
  for (let i = 0; i < rows; i++) for (let k = 0; k < nPer; k++) {
    const x = (k - (nPer - 1) / 2) * sx, y = (i + 1) * rowH + 0.17, z = i * rowD + rowD * 0.62;
    m4.makeTranslation(x, y, z); seats.setMatrixAt(n, m4);
    const band = Math.floor((k / nPer) * colors.length + (i % 2) * 0.0);
    col.set(colors[Math.min(colors.length - 1, band)]).multiplyScalar(0.85 + 0.2 * r()); seats.setColorAt(n, col);
    if (r() < 0.62 * quality) people.push([x, y + 0.17, z - 0.06]);
    n++;
  }
  seats.instanceMatrix.needsUpdate = true; seats.instanceColor.needsUpdate = true; seats.receiveShadow = true;
  g.add(seats);
  if (people.length) {
    const body = new T.BoxGeometry(0.4, 0.5, 0.26); body.translate(0, 0.28, 0);
    const head = new T.IcosahedronGeometry(0.12, 0); head.translate(0, 0.68, 0);
    const pg = mergeGeos([body, head].map((q) => { if (!q.attributes.normal) q.computeVertexNormals(); return q; }));
    const crowd = new T.InstancedMesh(pg, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), people.length);
    const pal = ['#d94a3c', '#f2f2f2', '#2f6fbf', '#f2c230', '#2b2f36', '#4aa05a', '#e98fb0', '#8a8f98', '#ffffff'];
    people.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); crowd.setMatrixAt(i, m4); col.set(pal[Math.floor(r() * pal.length)]).multiplyScalar(0.8 + 0.3 * r()); crowd.setColorAt(i, col); });
    crowd.instanceMatrix.needsUpdate = true; crowd.instanceColor.needsUpdate = true; crowd.receiveShadow = true;
    g.add(crowd);
  }
  // back wall and a hand rail along the front
  g.add(solid([placed(boxGeo(len, rows * rowH + 3, 0.4, 3), 0, (rows * rowH + 3) / 2, rows * rowD + 0.2)], concrete, true));
  const rail = new T.Mesh(new T.BoxGeometry(len, 0.07, 0.07), once('steel', () => new T.MeshStandardMaterial({ color: '#8c959b', roughness: 0.45, metalness: 0.8 })));
  rail.position.set(0, rowH + 1.0, -0.1); g.add(rail);
  return g;
}

function bench(len = 2.2, color = '#9a6b3d') {
  const g = new T.Group();
  const wood = once('bw' + color, () => new T.MeshStandardMaterial({ color, roughness: 0.8 })), steel = once('steel', () => new T.MeshStandardMaterial({ color: '#8c959b', roughness: 0.45, metalness: 0.8 }));
  const seat = new T.Mesh(new T.BoxGeometry(len, 0.05, 0.4), wood); seat.position.y = 0.45; seat.castShadow = true; g.add(seat);
  const back = new T.Mesh(new T.BoxGeometry(len, 0.4, 0.04), wood); back.position.set(0, 0.7, -0.19); back.rotation.x = -0.12; back.castShadow = true; g.add(back);
  for (const s of [-1, 1]) { const l = new T.Mesh(new T.BoxGeometry(0.05, 0.45, 0.4), steel); l.position.set(s * (len / 2 - 0.15), 0.225, 0); g.add(l); }
  return g;
}

// training clutter: cones, balls, a bottle, a bib, a ball bag
function clutter(g, pts, quality = 1) {
  const r = rngOf(77);
  const cone = makeCone('#ff7a1a', 1), bag = new T.Group();
  const bagM = once('bag', () => new T.MeshStandardMaterial({ color: '#2f6fbf', roughness: 0.8 }));
  const bb = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.9, 12).rotateZ(Math.PI / 2), bagM); bb.position.y = 0.2; bb.castShadow = true; bag.add(bb);
  const strap = new T.Mesh(new T.TorusGeometry(0.2, 0.012, 6, 14).rotateY(Math.PI / 2), once('bagS', () => new T.MeshStandardMaterial({ color: '#fff', roughness: 0.6 }))); strap.position.set(0.1, 0.2, 0); bag.add(strap);
  const bottle = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.22, 10), new T.MeshStandardMaterial({ color: '#7fc4ee', roughness: 0.25, transparent: true, opacity: 0.8 })); bottle.position.y = 0.11; bottle.castShadow = true;
  const bibs = new T.Mesh(new T.PlaneGeometry(0.42, 0.34), new T.MeshStandardMaterial({ color: '#f4d03f', roughness: 0.9, side: T.DoubleSide })); bibs.rotation.x = -Math.PI / 2; bibs.position.y = 0.015;
  for (const [x, z, what] of pts) {
    const o = what === 'cone' ? cone.clone() : what === 'bag' ? bag.clone() : what === 'bottle' ? bottle.clone() : what === 'bib' ? bibs.clone() : makeBall();
    o.position.set(x, what === 'ball' ? BALL_R : 0, z); o.rotation.y = r() * 6.28; g.add(o);
  }
}

const SUN = [0.42, 0.5, -0.62];

export function buildPitch(scene, opts = {}) {
  const quality = opts.quality ?? 1;
  const root = new T.Group(); root.name = 'pitch-root'; scene.add(root);
  const venues = {}, floors = {}, lights = {}, updaters = [];
  const tex = TEX();
  const q = (n, lo = 1) => Math.max(lo, Math.round(n * quality));
  const grassMat = (rx, ry, extra = {}) => pbr(tex.grass({ size: 512 }), rx, ry, { normalScale: new T.Vector2(0.7, 0.7), ...extra });
  const hz = '#a9d0f2';

  const BUILD = {
    // ---- small-sided pitch: grass, a fence, a clubhouse, floodlights, trees and hills
    small() {
      const g = new T.Group(); const L = []; const P = PITCH.small;
      const grass = makeGrass({ exclude: { x0: -P.halfW - 2.2, x1: P.halfW + 2.2, z0: -P.halfL - 2.2, z1: P.halfL + 2.2 }, area: { x0: -34, x1: 34, z0: -44, z1: 44 }, seed: 3, tufts: q(5200, 600), flowers: q(260, 40), pebbles: q(300, 40), groundSize: 300, quality: 1 });
      g.add(grass); updaters.push(grass.userData.update); Object.assign(grass.userData.ground.material, { polygonOffset: true, polygonOffsetFactor: 6, polygonOffsetUnits: 6 });
      const pm = stripeMat(grassMat((P.halfW * 2 + 3) / 4, (P.halfL * 2 + 3) / 4, { roughness: 0.82 }), 2.0);
      const floor = flat(P.halfW * 2 + 3, P.halfL * 2 + 3, pm, 0, 0, 0.004); g.add(floor); floors.small = floor;
      for (const s of [-1, 1]) g.add(wornPatch(0, s * (P.halfL - 0.7), 6, 2.6)); g.add(wornPatch(0, 0, 1.6, 1.6, 0.008, 'rgba(122,98,62,', 0.3));
      pitchLines(g, P, 0.1);
      for (const s of [-1, 1]) { const gl = makeGoal(P.goalW, P.goalH, P.goalD); gl.position.z = s * P.halfL; gl.rotation.y = s < 0 ? Math.PI : 0; g.add(gl); }
      // low painted boards round the pitch, a wire fence outside them
      const boardM = pbr(tex.concrete({ size: 256, color: [70, 120, 150], joints: 0 }), 6, 1, { color: '#9fc4dc', roughness: 0.7 });
      const boards = [];
      for (const s of [-1, 1]) { boards.push(placed(boxGeo(P.halfW * 2 + 6, 0.5, 0.08, 1), 0, 0.25, s * (P.halfL + 3.5))); boards.push(placed(boxGeo(0.08, 0.5, P.halfL * 2 + 7, 1), s * (P.halfW + 3), 0.25, 0)); }
      g.add(solid(boards, boardM));
      g.add(makeFence({ w: P.halfW * 2 + 12, d: P.halfL * 2 + 14, h: 2.4 }));
      // clubhouse behind one goal, benches on the near touchline
      const hall = new T.Group(); hall.position.set(-6, 0, -P.halfL - 13);
      const wallT = pbr(tex.brick({ size: 256, color: [176, 108, 80] }), 3, 1, { roughness: 0.95 });
      const hb = new T.Mesh(boxGeo(12, 3.6, 5, 2), wallT); hb.position.y = 1.8; hb.castShadow = true; hb.receiveShadow = true; hall.add(hb);
      const roof = new T.Mesh(new T.BoxGeometry(12.8, 0.25, 5.8), new T.MeshStandardMaterial({ color: '#4d5560', roughness: 0.6, metalness: 0.4 })); roof.position.y = 3.75; roof.castShadow = true; hall.add(roof);
      const glassM = once('glass', () => new T.MeshStandardMaterial({ color: '#9fc8de', roughness: 0.08, metalness: 0.85 }));
      for (let i = -2; i <= 2; i++) { const w = new T.Mesh(new T.PlaneGeometry(1.5, 1.2), glassM); w.position.set(i * 2.2, 2.0, 2.52); hall.add(w); }
      const door = new T.Mesh(new T.PlaneGeometry(1.2, 2.1), new T.MeshStandardMaterial({ color: '#2f6fbf', roughness: 0.5 })); door.position.set(5, 1.05, 2.52); hall.add(door);
      g.add(hall);
      for (const x of [-4, 4]) { const b = bench(2.4); b.position.set(P.halfW + 4.3, 0, x); b.rotation.y = -Math.PI / 2; g.add(b); }
      clutter(g, [[-P.halfW - 1.2, 3, 'cone'], [-P.halfW - 1.2, 4.2, 'cone'], [-P.halfW - 1.6, 7, 'bag'], [P.halfW + 1.4, -2, 'ball'], [P.halfW + 1.9, -3, 'ball'], [P.halfW + 1.2, 1.4, 'bottle'], [P.halfW + 2.0, 2.0, 'bib'], [-P.halfW - 2.0, -6, 'ball']], quality);
      for (const [x, z] of [[-P.halfW - 4, -P.halfL - 4], [P.halfW + 4, -P.halfL - 4], [-P.halfW - 4, P.halfL + 4], [P.halfW + 4, P.halfL + 4]]) floodlight(g, L, x, z, 9.5, 0, 0, { length: 11, radius: 3.4, intensity: 0.32 });
      const out = { x0: -P.halfW - 6.5, x1: P.halfW + 6.5, z0: -P.halfL - 7.5, z1: P.halfL + 7.5 };
      const area = { x0: -48, x1: 48, z0: -58, z1: 58 };
      for (const [sp, n, sd, h] of [['broadleaf', q(15, 5), 11, [7, 11]], ['conifer', q(8, 3), 21, [8, 12]]]) { const tg = makeTrees({ species: sp, count: n, area, exclude: out, seed: sd, height: h, spacing: 5 }); g.add(tg); updaters.push(tg.userData.update); }
      g.add(makeSkyline({ haze: hz, radius: 95, seed: 5, city: false }));
      return { g, L };
    },

    // ---- full-size pitch: striped grass, tiered stands with a crowd, boards, dugouts, floodlight towers, trees, hills
    full() {
      const g = new T.Group(); const L = []; const P = PITCH.full;
      const grass = makeGrass({ exclude: { x0: -P.halfW - 4, x1: P.halfW + 4, z0: -P.halfL - 4, z1: P.halfL + 4 }, area: { x0: -60, x1: 60, z0: -85, z1: 85 }, seed: 8, tufts: q(1400, 200), flowers: q(80, 10), pebbles: q(80, 10), groundSize: 700 });
      g.add(grass); updaters.push(grass.userData.update); Object.assign(grass.userData.ground.material, { polygonOffset: true, polygonOffsetFactor: 6, polygonOffsetUnits: 6 });
      const pm = stripeMat(grassMat((P.halfW * 2 + 6) / 5, (P.halfL * 2 + 6) / 5, { roughness: 0.85 }), 5.25, 1.1);
      const floor = flat(P.halfW * 2 + 6, P.halfL * 2 + 6, pm, 0, 0, 0.004); g.add(floor); floors.full = floor;
      for (const s of [-1, 1]) g.add(wornPatch(0, s * (P.halfL - 3), 14, 8)); g.add(wornPatch(0, 0, 4, 4, 0.008, 'rgba(122,98,62,', 0.3));
      pitchLines(g, P, 0.18);
      for (const s of [-1, 1]) { const gl = makeGoal(P.goalW, P.goalH, P.goalD); gl.position.z = s * P.halfL; gl.rotation.y = s < 0 ? Math.PI : 0; g.add(gl); }
      // running track / apron
      const apron = pbr(tex.rubber({ size: 256, color: [176, 84, 62], rough: 0.8 }), (P.halfW * 2 + 16) / 4, (P.halfL * 2 + 16) / 4, { polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 3 });
      g.add(flat(P.halfW * 2 + 16, P.halfL * 2 + 16, apron, 0, 0, 0.002));
      // advertising boards
      const adT = once('ads', () => canvasTex(512, 64, (c, w, h) => { const cols = ['#d9402e', '#1f5d9e', '#f2c230', '#1e8f5a', '#ffffff', '#222a33']; for (let i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.fillRect(i * 85, 0, 86, h); c.fillStyle = i === 4 || i === 2 ? '#222' : '#fff'; c.fillRect(i * 85 + 12, 24, 62, 6); c.fillRect(i * 85 + 22, 38, 42, 5); } }, true));
      const adM = new T.MeshStandardMaterial({ map: adT, roughness: 0.5, emissive: new T.Color('#ffffff'), emissiveMap: adT, emissiveIntensity: 0.25 });
      const ads = (len, rx, rz, ry) => { const t = adT.clone(); t.needsUpdate = true; t.repeat.set(len / 6, 1); const m = new T.Mesh(new T.BoxGeometry(len, 0.9, 0.1), new T.MeshStandardMaterial({ map: t, roughness: 0.5, emissive: new T.Color('#ffffff'), emissiveMap: t, emissiveIntensity: 0.25 })); m.position.set(rx, 0.45, rz); m.rotation.y = ry; m.castShadow = true; g.add(m); };
      for (const s of [-1, 1]) { ads(P.halfW * 2 + 8, 0, s * (P.halfL + 5), 0); ads(P.halfL * 2 + 8, s * (P.halfW + 5), 0, Math.PI / 2); }
      // stands on all four sides (the end stands are low so the high camera sees over them); crowd on the sides
      const colors = ['#c43a30', '#c43a30', '#f2f2f2', '#c43a30', '#c43a30', '#f2f2f2'];
      const rowsEnd = 8, rowsSide = 12, rowD = 0.85, rowH = 0.42;
      for (const s of [-1, 1]) {
        const e = stand(P.halfW * 2 + 24, rowsEnd, rowD, rowH, quality, 31 + s, colors);
        e.position.set(0, 0, s * (P.halfL + 12)); e.rotation.y = s < 0 ? Math.PI : 0; g.add(e);
        const sd = stand(P.halfL * 2 + 24, rowsSide, rowD, rowH, quality, 41 + s, colors);
        sd.position.set(s * (P.halfW + 12), 0, 0); sd.rotation.y = s < 0 ? -Math.PI / 2 : Math.PI / 2; g.add(sd);
        // roof over the side stand: a flat canopy on posts
        const roofM = once('roofM', () => new T.MeshStandardMaterial({ color: '#d7dde1', roughness: 0.55, metalness: 0.35 }));
        const roofY = rowsSide * rowH + 4.2, rz0 = P.halfW + 12;
        const roof = new T.Mesh(new T.BoxGeometry(11, 0.3, P.halfL * 2 + 24), roofM); roof.position.set(s * (rz0 + 5.4), roofY, 0); roof.castShadow = true; g.add(roof);
        const posts = []; for (let k = -4; k <= 4; k++) posts.push(placed(new T.CylinderGeometry(0.16, 0.2, roofY, 8), s * (rz0 + 10.8), roofY / 2, k * 14));
        g.add(solid(posts, once('steel', () => new T.MeshStandardMaterial({ color: '#8c959b', roughness: 0.45, metalness: 0.8 }))));
      }
      // dugouts, tunnel mouth, scoreboard
      for (const z of [-6, 6]) { const dg = new T.Group(); dg.position.set(P.halfW + 4.2, 0, z * 1.6);
        const sh = new T.Mesh(new T.BoxGeometry(2.2, 0.08, 5), new T.MeshStandardMaterial({ color: '#c8d4dc', roughness: 0.2, transparent: true, opacity: 0.55 })); sh.position.y = 2.2; dg.add(sh);
        const bn = bench(4.6, '#40454d'); bn.rotation.y = -Math.PI / 2; bn.position.set(0.6, 0, 0); dg.add(bn); g.add(dg); }
      const sb = canvasTex(256, 96, (c) => { c.fillStyle = '#10151a'; c.fillRect(0, 0, 256, 96); c.fillStyle = '#ffb341'; c.font = '700 54px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('2 - 1', 128, 50); });
      const board = new T.Mesh(new T.PlaneGeometry(10, 3.75), new T.MeshBasicMaterial({ map: sb, color: new T.Color(1.2, 1.2, 1.2) })); board.position.set(0, rowsEnd * rowH + 5.2, P.halfL + 12 + rowsEnd * rowD + 0.45); g.add(board);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) floodlight(g, L, sx * (P.halfW + 26), sz * (P.halfL + 20), 42, sx * 12, sz * 18, { w: 5, h: 3.2, length: 55, radius: 17, intensity: 0.38 });
      // trees and hills outside the ground
      const out = { x0: -P.halfW - 40, x1: P.halfW + 40, z0: -P.halfL - 36, z1: P.halfL + 36 };
      const area = { x0: -150, x1: 150, z0: -170, z1: 170 };
      for (const [sp, n, sd, h] of [['broadleaf', q(30, 8), 12, [9, 14]], ['conifer', q(16, 4), 22, [10, 16]]]) { const tg = makeTrees({ species: sp, count: n, area, exclude: out, seed: sd, height: h, spacing: 9 }); g.add(tg); updaters.push(tg.userData.update); }
      g.add(makeSkyline({ haze: hz, radius: 340, seed: 6 }));
      return { g, L };
    },

    // ---- apartment yard: tiles, brick wall, balconies, plants, the odd bicycle
    yard() {
      const g = new T.Group(); const L = []; const P = PITCH.yard;
      const ground = flat(120, 120, pbr(tex.concrete({ size: 256, color: [170, 160, 146], joints: 3 }), 30, 30, { polygonOffset: true, polygonOffsetFactor: 6, polygonOffsetUnits: 6 }), 0, 0, 0); g.add(ground);
      const tileM = pbr(tex.concrete({ size: 256, color: [232, 196, 146], joints: 4 }), P.halfW * 2 / 2, P.halfL * 2 / 2, { roughness: 0.62 });
      const floor = flat(P.halfW * 2, P.halfL * 2, tileM, 0, 0, 0.004); g.add(floor); floors.yard = floor;
      // the wall at the far end (brick, for wall-passing) with a chalked target, and the apartment block behind it
      const brickM = pbr(tex.brick({ size: 256 }), (P.halfW * 2 + 2) / 2.2, 2.4 / 2.2, { roughness: 0.95 });
      const wall = new T.Mesh(boxGeo(P.halfW * 2 + 2, 2.4, 0.3, 1.6), brickM); wall.position.set(0, 1.2, -P.halfL - 0.15); wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
      const chalk = new T.Mesh(new T.PlaneGeometry(2.4, 1.2), new T.MeshBasicMaterial({ map: once('chalk', () => canvasTex(128, 64, (c) => { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.strokeRect(6, 6, 116, 52); c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(6 + i * 19, 6); c.lineTo(6 + i * 19, 58); c.stroke(); } })), transparent: true, depthWrite: false })); chalk.position.set(0, 1.0, -P.halfL + 0.005); g.add(chalk);
      const plaster = pbr(tex.concrete({ size: 256, color: [246, 226, 190], joints: 0 }), 5, 5, { normalScale: new T.Vector2(0.2, 0.2), roughness: 0.95 });
      const block = new T.Mesh(boxGeo(34, 24, 4, 5), plaster); block.position.set(0, 12, -P.halfL - 5); block.castShadow = true; block.receiveShadow = true; g.add(block);
      const glassM = new T.MeshStandardMaterial({ color: '#86aac4', roughness: 0.12, metalness: 0.55, emissive: '#16222e' });
      const frameM = new T.MeshStandardMaterial({ color: '#f1efe8', roughness: 0.6 });
      const wins = [], frames = [], rails = [];
      for (let r = 0; r < 5; r++) for (let c = -7; c <= 7; c++) {
        wins.push(placed(new T.PlaneGeometry(1.2, 1.5), c * 2.2, 5 + r * 3.8, -P.halfL - 2.97));
        frames.push(placed(boxGeo(1.4, 0.08, 0.2, 1), c * 2.2, 4.2 + r * 3.8, -P.halfL - 2.9));
        if ((r + c) % 3 === 0) { rails.push(placed(boxGeo(1.8, 0.05, 0.05, 1), c * 2.2, 4.9 + r * 3.8 - 0.5 + 0.5, -P.halfL - 2.6)); rails.push(placed(boxGeo(1.8, 0.04, 0.04, 1), c * 2.2, 4.5 + r * 3.8, -P.halfL - 2.6)); }
      }
      g.add(solid(wins, glassM, false)); g.add(solid(frames, frameM, false)); g.add(solid(rails, once('steel', () => new T.MeshStandardMaterial({ color: '#8c959b', roughness: 0.45, metalness: 0.8 })), false));
      // washing on a line and an air-conditioner or two
      const cloth = [['#d94a3c', -4], ['#f2f2f2', -3.3], ['#2f6fbf', -2.5], ['#f2c230', -1.8]].map(([c, x]) => { const m = new T.Mesh(new T.PlaneGeometry(0.5, 0.7), new T.MeshStandardMaterial({ color: c, roughness: 0.95, side: T.DoubleSide })); m.position.set(x + 8.2, 6.6, -P.halfL - 2.2); return m; });
      cloth.forEach((m) => g.add(m));
      for (const [x, y] of [[-6.6, 8.8], [3.3, 12.6], [8.8, 5.0]]) { const ac = new T.Mesh(new T.BoxGeometry(0.9, 0.6, 0.4), new T.MeshStandardMaterial({ color: '#e8e8e4', roughness: 0.6 })); ac.position.set(x, y, -P.halfL - 2.75); g.add(ac); }
      // side buildings and a low boundary wall behind the player
      const sideM = pbr(tex.concrete({ size: 256, color: [240, 214, 178], joints: 0 }), 4, 3, { normalScale: new T.Vector2(0.2, 0.2), roughness: 0.95 });
      for (const s of [-1, 1]) { const b = new T.Mesh(boxGeo(3, 16, P.halfL * 2 + 14, 5), sideM); b.position.set(s * (P.halfW + 2.5), 8, -2); b.castShadow = true; b.receiveShadow = true; g.add(b); }
      const lowW = new T.Mesh(boxGeo(P.halfW * 2 + 5, 1.1, 0.25, 1.5), pbr(tex.concrete({ size: 256, color: [190, 178, 160], joints: 0 }), 4, 1, { roughness: 0.95 })); lowW.position.set(0, 0.55, P.halfL + 0.4); lowW.castShadow = true; lowW.receiveShadow = true; g.add(lowW);
      // plants: planter boxes with flowers, pots, small trees, a bench, a bicycle
      const soil = new T.MeshStandardMaterial({ color: '#4a3524', roughness: 1 });
      const pl = new T.Mesh(new T.BoxGeometry(1.4, 0.5, 0.5), once('planter', () => new T.MeshStandardMaterial({ color: '#8a6038', roughness: 0.9 }))); pl.position.set(-P.halfW + 0.8, 0.25, P.halfL - 0.4); pl.castShadow = true; g.add(pl);
      const bush = new T.IcosahedronGeometry(0.4, 1); const bm = new T.Mesh(bush, new T.MeshStandardMaterial({ map: tex.grass({ size: 256 }).map, color: '#7da05a', roughness: 1 })); bm.scale.set(1.6, 0.8, 0.9); bm.position.set(-P.halfW + 0.8, 0.62, P.halfL - 0.4); bm.castShadow = true; g.add(bm);
      for (const [x, z, c] of [[P.halfW - 0.6, P.halfL - 0.7, '#e66b4f'], [P.halfW - 1.4, P.halfL - 0.6, '#f2c230'], [-P.halfW + 2.4, P.halfL - 0.7, '#d9779f'], [P.halfW - 0.5, -P.halfL + 0.8, '#c85a3a'], [-P.halfW + 0.5, -P.halfL + 0.7, '#e66b4f']]) {
        const pot = new T.Mesh(new T.CylinderGeometry(0.22, 0.16, 0.34, 12), new T.MeshStandardMaterial({ color: c, roughness: 0.8 })); pot.position.set(x, 0.17, z); pot.castShadow = true; g.add(pot);
        const leaf = new T.Mesh(new T.IcosahedronGeometry(0.26, 1), new T.MeshStandardMaterial({ color: '#4f8a3c', roughness: 0.9 })); leaf.position.set(x, 0.55, z); leaf.scale.y = 1.2; leaf.castShadow = true; g.add(leaf);
      }
      const bn = bench(1.8); bn.position.set(P.halfW - 0.35, 0, 1.0); bn.rotation.y = -Math.PI / 2; g.add(bn);
      const bike = new T.Group(); const bm2 = once('bike', () => new T.MeshStandardMaterial({ color: '#d94a3c', roughness: 0.4, metalness: 0.5 }));
      for (const s of [-1, 1]) { const w = new T.Mesh(new T.TorusGeometry(0.3, 0.02, 6, 20), once('tire', () => new T.MeshStandardMaterial({ color: '#222', roughness: 0.9 }))); w.position.set(0, 0.32, s * 0.45); w.rotation.y = Math.PI / 2; bike.add(w); }
      const fr = new T.Mesh(new T.BoxGeometry(0.04, 0.04, 0.95), bm2); fr.position.set(0, 0.55, 0); fr.rotation.x = 0.2; bike.add(fr);
      bike.position.set(-P.halfW + 0.4, 0, -2.4); bike.rotation.y = 0.15; bike.traverse((o) => { o.castShadow = true; }); g.add(bike);
      clutter(g, [[2.9, 4.6, 'ball'], [-2.8, -4.0, 'cone'], [-3.3, -4.2, 'bottle'], [3.2, -1.2, 'bag']], quality);
      for (const [x, z, sd] of [[-P.halfW + 0.6, P.halfL + 1.5, 61], [P.halfW - 0.6, P.halfL + 1.6, 62]]) { const tg = makeTrees({ species: 'broadleaf', count: 1, area: { x0: x - 0.1, x1: x + 0.1, z0: z - 0.1, z1: z + 0.1 }, height: [4.6, 5.4], seed: sd, spacing: 1, exclude: null }); g.add(tg); updaters.push(tg.userData.update); }
      // a slanting beam of sun between the buildings
      L.push({ from: [-1, 14, -P.halfL - 6], dir: [-SUN[0], -SUN[1] * 1.1, -SUN[2]], length: 17, radius: 2.8, color: '#ffe8bd', intensity: 0.42 });
      g.add(makeSkyline({ haze: hz, radius: 120, seed: 7 }));
      return { g, L };
    },
  };

  const build = (name) => {
    if (venues[name]) return venues[name];
    const { g, L } = BUILD[name]();
    g.name = 'venue-' + name; g.visible = false; root.add(g);
    venues[name] = g; lights[name] = L;
    return g;
  };
  const set = (name) => { build(name); for (const [k, g] of Object.entries(venues)) g.visible = k === name; };
  set('small');
  return { root, venues, floors, lights, build, set, update: (t) => { for (const f of updaters) f(t); }, sun: SUN };
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#ffffff', '#8fb58a', 0.8));
  const sun = new T.DirectionalLight('#fff6e8', 0.85);
  sun.position.set(5, 11, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -11; c.right = 11; c.top = 11; c.bottom = -11; c.near = 1; c.far = 40;
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 3;
  scene.add(sun);
  return sun;
}

// ---- marks (zones, discs, arrows, labels, rings)
const parseColor = (c) => new T.Color(c);

export function markZone(m) {
  const w = m.x1 - m.x0, d = m.z1 - m.z0;
  const mesh = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ffd23f'), transparent: true, opacity: m.o ?? 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set((m.x0 + m.x1) / 2, 0.011, (m.z0 + m.z1) / 2);
  const g = new T.Group(); g.add(mesh);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.42 }); l.position.set((m.x0 + m.x1) / 2, 0.55, (m.z0 + m.z1) / 2); g.add(l); }
  return g;
}

export function markDisc(m) {
  const g = new T.Group();
  const r = m.r || 0.3;
  const d = new T.Mesh(new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ffd23f'), transparent: true, opacity: m.o ?? 0.55, depthWrite: false }));
  d.rotation.x = -Math.PI / 2; d.position.set(m.x, 0.014, m.z); g.add(d);
  const ring = new T.Mesh(new T.RingGeometry(r * 0.88, r, 32), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(m.x, 0.016, m.z); g.add(ring);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.38 }); l.position.set(m.x, m.ly ?? 0.5, m.z); g.add(l); }
  return g;
}

export function markLabel(m) {
  const g = new T.Group();
  const l = makeLabel(m.text, { size: m.s || 0.42, bg: m.bg, fg: m.fg });
  l.position.set(m.x, m.y ?? 1.0, m.z);
  g.add(l);
  return g;
}

// a flat arrow lying on the floor (or lifted by m.y) along a list of [x, z] points
export function markArrow(m) {
  const g = new T.Group();
  const y = m.y ?? 0.03;
  const w = m.w || 0.09;
  const pts = m.pts.map(([x, z]) => new T.Vector3(x, y, z));
  const col = parseColor(m.c || '#ff5a36');
  const matl = new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, transparent: true, opacity: m.o ?? 0.95, depthWrite: false });
  // build a flat ribbon
  const positions = [], idx = [];
  const n = pts.length;
  const lastDir = pts[n - 1].clone().sub(pts[n - 2]).normalize();
  const headLen = Math.min(0.5, pts[n - 1].distanceTo(pts[n - 2]) * 0.6);
  const end = pts[n - 1].clone().addScaledVector(lastDir, -headLen);
  const run = pts.slice(0, n - 1).concat([end]);
  for (let i = 0; i < run.length; i++) {
    const a = run[Math.max(0, i - 1)], b = run[Math.min(run.length - 1, i + 1)];
    const dir = b.clone().sub(a).normalize();
    const nrm = new T.Vector3(-dir.z, 0, dir.x).multiplyScalar(w / 2);
    positions.push(run[i].x + nrm.x, y, run[i].z + nrm.z, run[i].x - nrm.x, y, run[i].z - nrm.z);
    if (i < run.length - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setIndex(idx);
  g.add(new T.Mesh(geo, matl));
  const head = new T.Mesh(new T.ConeGeometry(w * 1.7, headLen * 1.3, 4), matl);
  head.position.copy(pts[n - 1]).addScaledVector(lastDir, -headLen * 0.55);
  head.rotation.x = Math.PI / 2; // cone points +y; lay it flat
  head.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), lastDir);
  g.add(head);
  if (m.label) {
    const mid = pts[Math.floor(n / 2)];
    const l = makeLabel(m.label, { size: m.ls || 0.36 });
    l.position.set(mid.x, y + (m.ly ?? 0.45), mid.z); g.add(l);
  }
  return g;
}

// a ring at height y around (x,z): a "hit here" height or a target
export function markRing(m) {
  const g = new T.Group();
  const ring = new T.Mesh(new T.RingGeometry(m.r - 0.025, m.r, 40), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ff5a36'), side: T.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(m.x, m.y, m.z);
  const disc = new T.Mesh(new T.CircleGeometry(m.r, 40), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ff5a36'), side: T.DoubleSide, transparent: true, opacity: 0.16, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.set(m.x, m.y, m.z);
  g.add(ring, disc);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.36 }); l.position.set(m.x + m.r + 0.2, m.y + 0.12, m.z); g.add(l); }
  return g;
}

// a 3D curved path (for flight lines): returns Mesh with drawRange control via geometry
export function tubeFor(points, color, radius = 0.02, opacity = 0.9) {
  const curve = new T.CatmullRomCurve3(points);
  const geo = new T.TubeGeometry(curve, Math.max(24, points.length * 2), radius, 6, false);
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ color: parseColor(color), transparent: true, opacity, depthWrite: false }));
  mesh.userData.total = geo.index.count;
  return mesh;
}

export function buildMark(m) {
  switch (m.t) {
    case 'zone': return markZone(m);
    case 'disc': return markDisc(m);
    case 'label': return markLabel(m);
    case 'arrow': return markArrow(m);
    case 'ring': return markRing(m);
    case 'cone': { const c = makeCone(m.c || '#ff7a1a', m.s || 1); c.position.set(m.x, 0, m.z); return c; }
    case 'ball': { const b = makeBall(); b.position.set(m.x, m.y ?? BALL_R, m.z); return b; }
    case 'goal': { const gl = makeGoal(m.w || 4, m.h || 1.9, m.d || 1.2, m.c || '#ffffff'); gl.position.set(m.x, 0, m.z); gl.rotation.y = ((m.face ?? 0) * Math.PI) / 180; return gl; }
    case 'wall': { const w = new T.Mesh(new T.BoxGeometry(m.w || 3, m.h || 1.5, 0.2), new T.MeshStandardMaterial({ color: m.c || '#c47a5a', roughness: 1 })); w.position.set(m.x, (m.h || 1.5) / 2, m.z); w.castShadow = true; return w; }
    default: return new T.Group();
  }
}
