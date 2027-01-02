// The ground: grass, pitch, creases, stumps, boundary rope, lights, plus helpers for labels, zones, arrows and props.
/* global THREE */
import { procTextures, makeTrees, makeGrass, mergeGeos, placed, boxGeo } from './scenery.js';
const T = THREE;

// Ground geometry in metres. z runs along the pitch: the batter's (striker's) stumps are at z = +10.06, the bowler's at z = -10.06.
// x runs across: the off side of a right-handed batter is +x, the leg side is -x.
export const PITCH = {
  half: 10.06,        // stumps to the middle: 22 yards = 20.12 m between the stumps
  popping: 8.84,      // popping crease: 1.22 m in front of the stumps
  halfW: 1.525,       // the pitch strip is 3.05 m wide
  stumpH: 0.711, stumpW: 0.2286,
  boundary: 34,       // boundary rope radius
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

export function makeStumps(h = PITCH.stumpH, w = PITCH.stumpW, color = '#f2e3b8') {
  const g = new T.Group();
  const m = new T.MeshStandardMaterial({ color, roughness: 0.6 });
  for (const x of [-w / 2 + 0.01, 0, w / 2 - 0.01]) {
    const st = new T.Mesh(new T.CylinderGeometry(0.019 * h / 0.711, 0.019 * h / 0.711, h, 10), m);
    st.position.set(x, h / 2, 0); st.castShadow = true; g.add(st);
  }
  for (const x of [-w / 4, w / 4]) {
    const b = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, w / 2 + 0.01, 8), new T.MeshStandardMaterial({ color: '#e9c98d', roughness: 0.6 }));
    b.rotation.z = Math.PI / 2; b.position.set(x, h + 0.008, 0); g.add(b);
  }
  return g;
}

// ---- scenery helpers (cricket specific)
const TAU = Math.PI * 2;
const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// a set of rectangles that together cover a disc (the scatter helpers only take rectangles to keep away from)
function discRects(R, n = 28, cx = 0, cz = 0) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const z0 = -R + (i / n) * 2 * R, z1 = -R + ((i + 1) / n) * 2 * R, zm = Math.min(Math.abs(z0), Math.abs(z1));
    const hw = Math.sqrt(Math.max(0, R * R - zm * zm));
    out.push({ x0: cx - hw, x1: cx + hw, z0: cz + z0, z1: cz + z1 });
  }
  return out;
}
function canvasTex(w, h, draw, repeat = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
// instanced copies of one geometry: list of [x, y, z, ry, scale, r, g, b]
function instances(geo, mat, list, { cast = true } = {}) {
  const im = new T.InstancedMesh(geo, mat, list.length);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(), ps = new T.Vector3(), col = new T.Color();
  list.forEach((it, i) => {
    q.setFromEuler(e.set(it[5] || 0, it[3] || 0, it[6] || 0)); const k = it[4] ?? 1;
    m4.compose(ps.set(it[0], it[1], it[2]), q, sc.set(k, k, k)); im.setMatrixAt(i, m4);
    if (it[7] !== undefined) im.setColorAt(i, col.set(it[7]));
  });
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.frustumCulled = false; im.castShadow = cast; im.receiveShadow = true;
  return im;
}

// Build the ground. opts.quality (0..1) scales the number of trees, grass tufts and flowers (phones pass about 0.45).
// Returns { group, floor, lights }: floor is null (grass does not mirror), lights are positions that cast light shafts (none outdoors).
export function buildHall(scene, opts = {}) {
  const Q = Math.max(0.2, Math.min(1, typeof opts === 'object' && opts.quality != null ? opts.quality : 1));
  const group = new T.Group();
  group.name = 'cricket-ground';
  scene.add(group);
  const R = PITCH.boundary;
  const tex = procTextures();
  const update = [];
  const R0 = mulberry(77);
  const pbr = (t, rx, ry, extra = {}) => {
    for (const k of [t.map, t.roughnessMap, t.normalMap]) k.repeat.set(rx, ry);
    return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1, ...extra });
  };
  const haze = scene.background && scene.background.isColor ? '#' + scene.background.getHexString() : '#bcd8ee';

  // ---- long grass all round (with tufts, flowers and pebbles beyond the rope)
  const grass = makeGrass({ area: { x0: -64, x1: 64, z0: -64, z1: 64 }, exclude: discRects(R + 1.2, 30), seed: 8, tufts: 5200, flowers: 180, pebbles: 300, groundSize: 640, quality: Q, y: -0.03 });
  group.add(grass); update.push(grass.userData.update);

  // ---- the outfield: mown PBR grass with mowing stripes laid over it
  const gt = tex.grass({ size: 512 });
  const field = new T.Mesh(new T.CircleGeometry(R, 96), pbr(gt, R * 2 / 4.6, R * 2 / 4.6, { color: '#b4d58f', normalScale: new T.Vector2(0.55, 0.55) }));
  field.rotation.x = -Math.PI / 2; field.receiveShadow = true; group.add(field);
  const stripes = canvasTex(512, 512, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    const n = 16, bw = w / n;
    for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? 'rgba(10,40,10,0.13)' : 'rgba(255,255,170,0.07)'; x.fillRect(i * bw, 0, bw, h); }
    // a soft darker ring just inside the rope where the roller turns
    const g = x.createRadialGradient(w / 2, h / 2, w * 0.455, w / 2, h / 2, w * 0.5); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,50,15,0.18)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  const strp = new T.Mesh(new T.CircleGeometry(R, 96), new T.MeshBasicMaterial({ map: stripes, transparent: true, depthWrite: false, fog: true }));
  strp.rotation.x = -Math.PI / 2; strp.position.y = 0.0025; strp.renderOrder = 1; group.add(strp);

  // ---- boundary rope (twisted white rope) and cones
  const ropeTex = canvasTex(64, 16, (x, w, h) => {
    x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(150,140,120,0.8)'; x.lineWidth = 3;
    for (let i = -2; i < 6; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 + 16, h); x.stroke(); }
  }, true);
  ropeTex.repeat.set(R * 8, 1);
  const rope = new T.Mesh(new T.TorusGeometry(R, 0.055, 8, 240), new T.MeshStandardMaterial({ map: ropeTex, roughness: 0.85 }));
  rope.rotation.x = Math.PI / 2; rope.position.y = 0.06; rope.castShadow = true; group.add(rope);
  const coneGeo = new T.ConeGeometry(0.1, 0.3, 14); coneGeo.translate(0, 0.15, 0);
  const cones = [];
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + 0.07; cones.push([Math.sin(a) * (R - 0.35), 0, Math.cos(a) * (R - 0.35), 0, 1]); }
  group.add(instances(coneGeo, new T.MeshStandardMaterial({ color: '#ff7a1a', roughness: 0.5 }), cones));

  // ---- the pitch strip: dry, worn clay with the heavy marks near each crease
  const clay = tex.sand({ size: 256, color: [190, 168, 112] });
  const pitchLen = PITCH.half * 2 + 3.6, pw = PITCH.halfW * 2;
  const strip = new T.Mesh(new T.PlaneGeometry(pw, pitchLen), pbr(clay, pw / 1.2, pitchLen / 1.2, { color: '#d9c590', normalScale: new T.Vector2(0.8, 0.8) }));
  strip.rotation.x = -Math.PI / 2; strip.position.y = 0.004; strip.receiveShadow = true; group.add(strip);
  const wear = canvasTex(128, 512, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    const blob = (cx, cy, rx, ry, col) => { x.save(); x.translate(cx, cy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, TAU); x.fill(); x.restore(); };
    for (const e of [0.12, 0.88]) { blob(w * 0.5, h * e, w * 0.42, h * 0.07, 'rgba(70,45,20,0.42)'); blob(w * 0.38, h * (e < 0.5 ? e + 0.1 : e - 0.1), w * 0.18, h * 0.05, 'rgba(60,40,15,0.3)'); blob(w * 0.64, h * (e < 0.5 ? e + 0.06 : e - 0.06), w * 0.14, h * 0.04, 'rgba(255,240,200,0.18)'); }
    x.fillStyle = 'rgba(255,255,230,0.07)'; for (let i = 0; i < 6; i++) x.fillRect(i * w / 6, 0, w / 12, h);   // roller stripes along the strip
    x.fillStyle = 'rgba(40,70,20,0.35)'; x.fillRect(0, 0, 4, h); x.fillRect(w - 4, 0, 4, h);                    // grassy edges
  });
  const wearM = new T.Mesh(new T.PlaneGeometry(pw, pitchLen), new T.MeshBasicMaterial({ map: wear, transparent: true, depthWrite: false }));
  wearM.rotation.x = -Math.PI / 2; wearM.position.y = 0.006; wearM.renderOrder = 2; group.add(wearM);

  // ---- creases and stumps (unchanged geometry)
  const lineMat = new T.MeshBasicMaterial({ color: '#f7f4ea' });
  const lw = 0.05;
  const line = (x0, z0, x1, z1) => {
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const l = Math.hypot(x1 - x0, z1 - z0) + lw;
    const m = new T.Mesh(new T.PlaneGeometry(lw, l), lineMat);
    m.rotation.set(-Math.PI / 2, 0, alongX ? Math.PI / 2 : 0);
    m.position.set((x0 + x1) / 2, 0.008, (z0 + z1) / 2);
    group.add(m);
  };
  for (const e of [-1, 1]) {
    const zb = e * PITCH.half, zp = e * PITCH.popping;
    line(-1.32, zb, 1.32, zb);                 // bowling crease
    line(-1.83, zp, 1.83, zp);                 // popping crease
    line(-1.32, zb + e * 0.4, -1.32, zb - e * 2.6); // return creases
    line(1.32, zb + e * 0.4, 1.32, zb - e * 2.6);
    const st = makeStumps(); st.position.set(0, 0, zb); group.add(st);
  }

  // ---- trees all round, a pavilion, sightscreen, scoreboard, hoardings
  const keep = discRects(R + 4.5, 30);
  const area = { x0: -66, x1: 66, z0: -66, z1: 66 };
  const trees = [['broadleaf', 52, 11, [9, 13]], ['conifer', 16, 21, [10, 14]], ['palm', 6, 31, [7, 10]]];
  for (const [sp, n, sd, h] of trees) {
    const tg = makeTrees({ species: sp, count: Math.max(2, Math.round(n * Q)), area, exclude: keep.concat([{ x0: -20, x1: 14, z0: R - 1, z1: R + 12 }]), seed: sd, height: h, castShadow: false });
    group.add(tg); update.push(tg.userData.update);
  }

  const wallTex = tex.brick({ size: 256, color: [168, 92, 64] }), plaster = tex.concrete({ size: 256, color: [236, 230, 214], joints: 0 }), tiles = tex.brick({ size: 256, color: [150, 64, 46] });
  const wood = tex.wood({ size: 256, planks: 6, len: 2, color: [140, 98, 62] });
  const matBrick = (w, h) => pbr(wallTex, w / 2, h / 2, { normalScale: new T.Vector2(0.9, 0.9) });
  // pavilion (behind the batter's end, face towards the pitch)
  const pav = new T.Group(); pav.position.set(-5, 0, R + 7); group.add(pav);
  const part = (geo, mat, x, y, z, cast = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; pav.add(m); return m; };
  const PW = 17, PD = 7, H1 = 3.2, H2 = 3.0;
  part(boxGeo(PW, H1, PD, 2), pbr(wallTex, PW / 2, H1 / 2, { normalScale: new T.Vector2(0.9, 0.9) }), 0, H1 / 2, 0);
  part(boxGeo(PW + 0.2, 0.25, PD + 0.2, 2), pbr(plaster, 4, 1), 0, H1 + 0.12, 0);
  part(boxGeo(PW - 3, H2, PD - 1.5, 2), pbr(plaster, 5, 1), 0, H1 + 0.25 + H2 / 2, 0.3);
  const roofM = pbr(tiles, 6, 2, { normalScale: new T.Vector2(1, 1), color: '#e8b8a0' });
  for (const sgn of [-1, 1]) { const r = part(new T.BoxGeometry(PW - 2, 0.16, 4.4), roofM, 0, H1 + H2 + 1.1, sgn * 1.85 + 0.3); r.rotation.x = -sgn * 0.5; }
  part(new T.BoxGeometry(PW - 2.1, 0.2, 0.3), new T.MeshStandardMaterial({ color: '#8a3a28', roughness: 0.8 }), 0, H1 + H2 + 2.02, 0.3);
  for (const sgn of [-1, 1]) part(new T.BoxGeometry(0.2, 2.4, 6.2), new T.MeshStandardMaterial({ color: '#efe8d6', roughness: 0.9 }), sgn * (PW - 3) / 2, H1 + 0.25 + H2 + 0.5, 0.3);
  // veranda: slab, roof, columns, railing along the front (z negative = towards the pitch)
  part(boxGeo(PW + 1, 0.16, 2.6, 2), pbr(wood, 6, 1), 0, H1 + 0.08, -PD / 2 - 1.1);
  part(new T.BoxGeometry(PW + 1.4, 0.14, 3.2), roofM, 0, H1 + 2.7, -PD / 2 - 1.2).rotation.x = 0.12;
  const colM = new T.MeshStandardMaterial({ color: '#f1ece0', roughness: 0.7 });
  for (let i = 0; i <= 8; i++) { const x = -PW / 2 - 0.3 + i * (PW + 0.6) / 8; part(new T.CylinderGeometry(0.07, 0.07, 2.65, 10), colM, x, H1 + 0.16 + 1.32, -PD / 2 - 2.3); }
  part(new T.BoxGeometry(PW + 0.8, 0.07, 0.07), colM, 0, H1 + 1.15, -PD / 2 - 2.3, false);
  // windows, doors
  const glass = new T.MeshStandardMaterial({ color: '#1f2d3a', roughness: 0.08, metalness: 0.4 });
  for (let i = 0; i < 5; i++) { part(new T.BoxGeometry(1.3, 1.7, 0.08), glass, -6.4 + i * 3.2, H1 + 1.4, -(PD - 1.5) / 2 + 0.3 - 0.04, false); }
  for (let i = 0; i < 3; i++) part(new T.BoxGeometry(1.5, 1.8, 0.08), glass, -4.5 + i * 4.5, 1.2, -PD / 2 - 0.04, false);
  part(new T.BoxGeometry(1.4, 2.3, 0.1), new T.MeshStandardMaterial({ color: '#4a2f1d', roughness: 0.6 }), 0, 1.15, -PD / 2 - 0.05, false);
  // flagpole
  part(new T.CylinderGeometry(0.04, 0.05, 5.5, 8), new T.MeshStandardMaterial({ color: '#cfd3d6', metalness: 0.6, roughness: 0.4 }), 5.5, H1 + H2 + 4.0, 0.3);
  const flagTex = canvasTex(96, 64, (x, w, h) => { x.fillStyle = '#1d4e9b'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2c230'; x.fillRect(0, h * 0.4, w, h * 0.2); x.fillStyle = '#fff'; x.beginPath(); x.arc(w * 0.25, h * 0.5, 9, 0, TAU); x.fill(); });
  const flag = part(new T.PlaneGeometry(1.5, 1.0), new T.MeshStandardMaterial({ map: flagTex, side: T.DoubleSide, roughness: 0.9 }), 6.25, H1 + H2 + 5.8, 0.3, false);
  update.push((t) => { flag.rotation.y = 0.25 * Math.sin(t * 1.6); });

  // sightscreen behind the bowler's end (rolling frame, white board) and a small scoreboard beside the pavilion
  const ss = new T.Group(); ss.position.set(0, 0, -R + 1.2); group.add(ss);
  const ssW = 9, ssH = 4.6;
  const board = new T.Mesh(new T.BoxGeometry(ssW, ssH, 0.14), new T.MeshStandardMaterial({ color: '#f5f4ee', roughness: 0.85 })); board.position.y = ssH / 2 + 0.5; board.castShadow = true; board.receiveShadow = true; ss.add(board);
  const frameM = new T.MeshStandardMaterial({ color: '#3a3f44', roughness: 0.5, metalness: 0.6 });
  for (const sx of [-ssW / 2, ssW / 2]) { const f = new T.Mesh(new T.BoxGeometry(0.12, ssH + 0.6, 0.3), frameM); f.position.set(sx, (ssH + 0.6) / 2 + 0.2, 0.1); f.castShadow = true; ss.add(f); }
  for (const sy of [0.5, ssH + 0.5]) { const f = new T.Mesh(new T.BoxGeometry(ssW + 0.1, 0.1, 0.2), frameM); f.position.set(0, sy, 0.05); ss.add(f); }
  for (const sx of [-ssW / 2 + 0.3, ssW / 2 - 0.3]) { const w = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.16, 14), frameM); w.rotation.z = Math.PI / 2; w.position.set(sx, 0.22, 0.1); ss.add(w); }
  const sb = new T.Group(); sb.position.set(-19, 0, R + 4); sb.rotation.y = 0; group.add(sb);
  const sbTex = canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#16301e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 40px monospace'; x.textAlign = 'center'; x.fillText('RUNS  54', w / 2, 52); x.fillText('WKTS   2', w / 2, 100); });
  const sbp = new T.Mesh(new T.PlaneGeometry(3.4, 1.7), new T.MeshStandardMaterial({ map: sbTex, roughness: 0.7 })); sbp.position.set(0, 3.6, -0.18); sbp.rotation.y = Math.PI; sb.add(sbp);
  const sbBody = new T.Mesh(new T.BoxGeometry(3.7, 2.0, 0.3), frameM); sbBody.position.set(0, 3.6, 0); sbBody.castShadow = true; sb.add(sbBody);
  for (const sx of [-1.5, 1.5]) { const l = new T.Mesh(new T.BoxGeometry(0.14, 2.8, 0.14), frameM); l.position.set(sx, 1.4, 0); l.castShadow = true; sb.add(l); }

  // advertising hoardings just outside the rope (not in front of the sightscreen or pavilion)
  const hoard = [];
  const hoardTex = canvasTex(128, 32, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, h - 3, w, 3); for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(8 + i * 30, 8, 18, 14); } });
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * TAU + 0.05, x = Math.sin(a) * (R + 1.4), z = Math.cos(a) * (R + 1.4);
    if (z > R - 6 && Math.abs(x + 5) < 12) continue;       // pavilion
    if (z < -R + 4 && Math.abs(x) < 6) continue;           // sightscreen
    hoard.push([x, 0.4, z, a + Math.PI, 1, 0, 0, ['#2f6fbf', '#e0a82e', '#c8452f', '#2e8b57', '#f2f2f2', '#7a4fb0'][i % 6]]);
  }
  group.add(instances(new T.BoxGeometry(2.6, 0.8, 0.06), new T.MeshStandardMaterial({ map: hoardTex, roughness: 0.7 }), hoard));

  // ---- kit and clutter at the edges: benches, bags, bottles, balls, a roller, spare stumps, leaves
  const bench = [], benchLeg = [];
  for (const [x, z, ry] of [[-14, R - 3.2, 0], [-9, R - 3.2, 0], [27, 12, -Math.PI / 2], [27, -4, -Math.PI / 2]]) {
    const c = Math.cos(ry), sn = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * sn, z - lx * sn + lz * c];
    for (let k = 0; k < 3; k++) { const [px, pz] = at(0, -0.15 + k * 0.15); bench.push(placed(boxGeo(2.0, 0.04, 0.13, 1.5), px, 0.46, pz, 0, ry, 0)); }
    for (const lx of [-0.85, 0.85]) { const [px, pz] = at(lx, 0); benchLeg.push(placed(boxGeo(0.05, 0.46, 0.4), px, 0.23, pz, 0, ry, 0)); }
  }
  const benchM = new T.Mesh(mergeGeos(bench), pbr(wood, 1, 1)); benchM.castShadow = true; benchM.receiveShadow = true; group.add(benchM);
  const legM = new T.Mesh(mergeGeos(benchLeg), frameM); legM.castShadow = true; group.add(legM);
  const fab = tex.rubber({ size: 128, color: [255, 255, 255], rough: 0.8 });
  const bagMat = (c) => new T.MeshStandardMaterial({ color: c, map: fab.map, normalMap: fab.normalMap, roughnessMap: fab.roughnessMap, roughness: 1 });
  const kit = [[-14.8, R - 3.7, 0.3, '#1f4e9b'], [-13.2, R - 3.75, -0.2, '#c8452f'], [-9.4, R - 3.7, 0.5, '#1d1f24'], [-8.2, R - 3.6, 0.1, '#e0a82e']];
  for (const [x, z, ry, c] of kit) {
    const body = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.95, 14), bagMat(c));
    body.rotation.z = Math.PI / 2; body.rotation.y = ry; body.position.set(x, 0.17, z); body.castShadow = true; body.receiveShadow = true; group.add(body);
    // a bat sticking out of the bag and a bottle beside it
    const bat = new T.Mesh(new T.BoxGeometry(0.1, 0.8, 0.03), new T.MeshStandardMaterial({ map: wood.map, color: '#e8d2a8', roughness: 0.6 })); bat.position.set(x + 0.1, 0.55, z - 0.05); bat.rotation.set(0.2, ry, 0.25); bat.castShadow = true; group.add(bat);
    const bt = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.22, 12), new T.MeshStandardMaterial({ color: '#8fd0ea', roughness: 0.12, transparent: true, opacity: 0.8 })); bt.position.set(x + 0.45, 0.11, z + 0.35); bt.castShadow = true; group.add(bt);
  }
  // balls strewn near the practice area, a roller and a bundle of spare stumps
  const ballGeo = new T.SphereGeometry(0.036, 12, 9), balls = [];
  for (let i = 0; i < 12; i++) { const a = R0() * TAU, r = R - 1 - R0() * 5; balls.push([Math.sin(a) * r, 0.036, Math.cos(a) * r, 0, 1, 0, 0, i % 4 === 0 ? '#f5f5ef' : '#c2272d']); }
  for (const [x, z] of [[-6.5, R - 4.2], [-5.9, R - 4.4], [-7.1, R - 4.5], [3.2, -R + 4.2], [3.7, -R + 4.0]]) balls.push([x, 0.036, z, 0, 1, 0, 0, '#c2272d']);
  group.add(instances(ballGeo, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45 }), balls, { cast: false }));
  const roller = new T.Group(); roller.position.set(11, 0, R - 2.5); roller.rotation.y = 0.5;
  const drum = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 1.1, 20), new T.MeshStandardMaterial({ color: '#3b6a3c', roughness: 0.55, metalness: 0.3 })); drum.rotation.z = Math.PI / 2; drum.position.y = 0.45; drum.castShadow = true; roller.add(drum);
  const handle = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1.4, 8), frameM); handle.position.set(0, 0.95, 0.5); handle.rotation.x = 0.9; roller.add(handle);
  group.add(roller);
  const spare = new T.Group(); spare.position.set(-3, 0, R - 3.4);
  for (let i = 0; i < 3; i++) { const sg = makeStumps(); sg.rotation.z = Math.PI / 2; sg.position.set(0, 0.02 + i * 0.002, 0); sg.rotation.y = 0.1 * i; sg.position.z = i * 0.18; spare.add(sg); }
  group.add(spare);
  // dry leaves and a few cones for a practice corner
  const leafGeo = new T.CircleGeometry(0.07, 6); leafGeo.rotateX(-Math.PI / 2); leafGeo.scale(1, 1, 1.5);
  const leaves = [], lcol = ['#9a6b2a', '#b98a35', '#7f5a24', '#a67c3a'];
  for (let i = 0; i < Math.round(160 * Q); i++) { const a = R0() * TAU, r = 6 + R0() * (R + 3); leaves.push([Math.sin(a) * r, 0.012 + R0() * 0.004, Math.cos(a) * r, R0() * TAU, 0.8 + R0() * 0.8, 0, 0, lcol[i % 4]]); }
  group.add(instances(leafGeo, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, side: T.DoubleSide }), leaves, { cast: false }));
  const pcones = [];
  for (let i = 0; i < 5; i++) pcones.push([20 + i * 1.2, 0, -R + 7 + (i % 2) * 0.6, 0, 1]);
  group.add(instances(coneGeo, new T.MeshStandardMaterial({ color: '#ffd23f', roughness: 0.5 }), pcones));

  group.userData.update = (t) => { for (const f of update) f(t); };
  return { group, floor: null, lights: [] };
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#ffffff', '#9fc58a', 0.8));
  const sun = new T.DirectionalLight('#fff6e8', 0.9);
  sun.position.set(6, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -13; c.right = 13; c.top = 13; c.bottom = -13; c.near = 1; c.far = 44;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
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

// a ring at height y around (x,z): the "serve below your waist" line, or a "hit here" height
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

// stumps standing on the ground at (x, z); m.face turns them; m.h sets the height (a painted wall wicket uses m.flat)
export function markStumps(m) {
  const g = markHolder();
  const st = makeStumps(m.h || PITCH.stumpH, m.w || PITCH.stumpW, m.color || '#f2e3b8');
  st.position.set(m.x, m.y || 0, m.z); st.rotation.y = (m.face || 0) * Math.PI / 180;
  g.add(st);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.36 }); l.position.set(m.x, (m.h || PITCH.stumpH) + 0.45, m.z); g.add(l); }
  return g;
}
function markHolder() { return new T.Group(); }
export function markCone(m) {
  const g = markHolder();
  const c = new T.Mesh(new T.ConeGeometry(0.11, 0.3, 14), new T.MeshStandardMaterial({ color: parseColor(m.c || '#ff8a1f'), roughness: 0.6 }));
  c.position.set(m.x, 0.15, m.z); c.castShadow = true; g.add(c);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.34 }); l.position.set(m.x, 0.65, m.z); g.add(l); }
  return g;
}
// a flat-faced box: a wall, a bench, a net (x, z centre; w across, d deep, h high)
export function markBox(m) {
  const g = markHolder();
  const b = new T.Mesh(new T.BoxGeometry(m.w, m.h, m.d), new T.MeshStandardMaterial({ color: parseColor(m.c || '#cfc6b8'), roughness: 0.9, transparent: m.o !== undefined, opacity: m.o ?? 1 }));
  b.position.set(m.x, m.h / 2 + (m.y || 0), m.z); b.castShadow = true; b.receiveShadow = true; g.add(b);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.36 }); l.position.set(m.x, m.h + (m.y || 0) + 0.4, m.z); g.add(l); }
  return g;
}

// a numbered footprint for a standing foot placement: m.n = 1, 2, 3 ...; m.r = true for the right foot (blue), false for the left (orange); m.face turns it
export function markFoot(m) {
  const g = new T.Group();
  const right = !!m.r;
  const foot = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({ color: right ? '#2f7de1' : '#f08a24', transparent: true, opacity: 0.88, depthWrite: false }));
  foot.scale.set(0.085, 0.17, 1); foot.rotation.x = -Math.PI / 2; foot.rotation.z = -((m.face ?? 0) + (m.turn || 0)) * Math.PI / 180;
  foot.position.set(m.x, 0.025, m.z);
  g.add(foot);
  if (m.n == null) return g;   // a foot that stays put: no number
  const lab = makeLabel(String(m.n), { size: 0.3, bg: right ? 'rgba(30,90,170,.92)' : 'rgba(190,100,20,.92)' });
  lab.position.set(m.x, 0.42, m.z); g.add(lab);
  return g;
}

export function buildMark(m) {
  switch (m.t) {
    case 'foot': return markFoot(m);
    case 'zone': return markZone(m);
    case 'disc': return markDisc(m);
    case 'label': return markLabel(m);
    case 'arrow': return markArrow(m);
    case 'ring': return markRing(m);
    case 'stumps': return markStumps(m);
    case 'cone': return markCone(m);
    case 'box': return markBox(m);
    default: return new T.Group();
  }
}
