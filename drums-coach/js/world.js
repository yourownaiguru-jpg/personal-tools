// The practice room: a home music corner (wood floor, rug, soft window light, foam panels, shelf, plant) and a small-space variant
// (a bedroom corner with a table for the practice pad), plus helpers for labels, rings, lines and floor marks.
/* global THREE */
import { procTextures, mergeGeos, placed, boxGeo } from './scenery.js';
import { PARTS } from './layout.js';
const T = THREE;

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
  ctx.fillStyle = opt.bg || 'rgba(40,28,52,.88)';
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

function rugTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 400;
  const x = c.getContext('2d');
  x.fillStyle = '#5b3b57'; x.fillRect(0, 0, 512, 400);
  x.strokeStyle = '#e8c27a'; x.lineWidth = 10; x.strokeRect(22, 22, 468, 356);
  x.strokeStyle = '#e8c27a'; x.lineWidth = 3; x.strokeRect(44, 44, 424, 312);
  x.fillStyle = '#3f6f8a';
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { x.save(); x.translate(80 + i * 44, 80 + j * 40); x.rotate(Math.PI / 4); x.fillRect(-9, -9, 18, 18); x.restore(); }
  x.fillStyle = 'rgba(255,255,255,.06)';
  for (let i = 0; i < 3000; i++) x.fillRect((i * 7919) % 512, (i * 104729) % 400, 2, 1);
  const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
}

// Build the room. kind: 'corner' (the home music corner, default) or 'small' (a small bedroom: table, chair and a practice pad).
// Returns { group, floor, lights } (lights: where the window light shafts start).
export function buildRoom(scene, kind = 'corner') {
  const group = new T.Group(); group.name = 'room-' + kind; scene.add(group);
  const tex = procTextures();
  const pbr = (t, rx, ry, extra = {}) => {
    for (const k of [t.map, t.roughnessMap, t.normalMap]) k.repeat.set(rx, ry);
    return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1, ...extra });
  };
  const small = kind === 'small';
  const X0 = small ? -1.7 : -2.9, X1 = small ? 1.7 : 2.9, Z0 = small ? -1.5 : -2.5, Z1 = small ? 2.6 : 3.9, H = small ? 2.6 : 2.9;
  const W = X1 - X0, D = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;
  const plane = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; group.add(m); return m; };
  // floor: wood planks
  const floor = plane(W, D, pbr(tex.wood({ size: 512, planks: 10, len: 2, color: small ? [188, 150, 106] : [168, 128, 88] }), W / 1.8, D / 1.8, { normalScale: new T.Vector2(0.6, 0.6) }), cx, 0, cz, -Math.PI / 2);
  // walls (face inwards; the camera can see through the wall nearest to it)
  const paint = small ? [206, 224, 226] : [232, 218, 196];
  const wallM = (w, h) => pbr(tex.concrete({ size: 256, color: paint, joints: 0 }), w / 3, h / 3, { normalScale: new T.Vector2(0.12, 0.12) });
  plane(W, H, wallM(W, H), cx, H / 2, Z0, 0, 0);
  plane(W, H, wallM(W, H), cx, H / 2, Z1, 0, Math.PI);
  plane(D, H, wallM(D, H), X0, H / 2, cz, 0, Math.PI / 2);
  plane(D, H, wallM(D, H), X1, H / 2, cz, 0, -Math.PI / 2);
  plane(W, D, new T.MeshStandardMaterial({ color: '#f3efe8', roughness: 0.95 }), cx, H, cz, Math.PI / 2);
  // skirting boards
  const trims = [];
  for (const [x, z, ry, len] of [[cx, Z0 + 0.03, 0, W], [cx, Z1 - 0.03, 0, W], [X0 + 0.03, cz, Math.PI / 2, D], [X1 - 0.03, cz, Math.PI / 2, D]]) trims.push(placed(boxGeo(len, 0.11, 0.035, 1), x, 0.055, z, 0, ry, 0));
  group.add(new T.Mesh(mergeGeos(trims), new T.MeshStandardMaterial({ color: '#f5f1ea', roughness: 0.5 })));

  const lights = [];
  // window on the left wall, with curtains; its light falls into the room
  const winZ = small ? 0.6 : -0.4, winY = 1.55, winW = small ? 1.1 : 1.5, winH = 1.25;
  {
    const glow = new T.Mesh(new T.PlaneGeometry(winW, winH), new T.MeshBasicMaterial({ color: new T.Color(1.9, 2.0, 2.2) }));
    glow.position.set(X0 + 0.005, winY, winZ); glow.rotation.y = Math.PI / 2; group.add(glow);
    const fr = [];
    fr.push(placed(boxGeo(0.06, winH + 0.12, 0.06), X0 + 0.03, winY, winZ - winW / 2 - 0.03), placed(boxGeo(0.06, winH + 0.12, 0.06), X0 + 0.03, winY, winZ + winW / 2 + 0.03));
    fr.push(placed(boxGeo(0.06, 0.06, winW + 0.12), X0 + 0.03, winY + winH / 2 + 0.03, winZ), placed(boxGeo(0.06, 0.06, winW + 0.12), X0 + 0.03, winY - winH / 2 - 0.03, winZ));
    fr.push(placed(boxGeo(0.04, winH, 0.03), X0 + 0.03, winY, winZ), placed(boxGeo(0.04, 0.03, winW), X0 + 0.03, winY, winZ));
    group.add(new T.Mesh(mergeGeos(fr), new T.MeshStandardMaterial({ color: '#f7f3ea', roughness: 0.5 })));
    const cur = [];
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) cur.push(placed(boxGeo(0.07, 1.9, 0.07), X0 + 0.08, 1.45, winZ + s * (winW / 2 + 0.12 + i * 0.07)));
    group.add(new T.Mesh(mergeGeos(cur), new T.MeshStandardMaterial({ color: small ? '#e9a35f' : '#c4553f', roughness: 0.9 })));
    lights.push({ from: [X0 + 0.15, winY + 0.35, winZ - 0.3], dir: [0.82, -0.52, 0.22], length: small ? 3.6 : 5.2, radius: 0.7, color: '#fff0d0', intensity: 0.8 });
    lights.push({ from: [X0 + 0.15, winY - 0.15, winZ + 0.35], dir: [0.8, -0.55, 0.3], length: small ? 3.4 : 5.0, radius: 0.6, color: '#ffe8bd', intensity: 0.6 });
  }

  if (!small) {
    // rug under the kit
    const rug = new T.Mesh(new T.PlaneGeometry(2.5, 2.0), new T.MeshStandardMaterial({ map: rugTexture(), roughness: 1 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0.1, 0.004, -0.55); rug.receiveShadow = true; group.add(rug);
    // acoustic foam panels on the wall in front of the kit
    const pan = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) pan.push(placed(boxGeo(0.58, 0.58, 0.07, 1), -1.1 + i * 0.62, 1.2 + j * 0.62, Z0 + 0.05));
    const foam = new T.Mesh(mergeGeos(pan), pbr(tex.rubber({ size: 128, color: [58, 62, 74], rough: 0.95 }), 1, 1)); foam.receiveShadow = true; group.add(foam);
    // shelf with books on the right wall
    const shelf = [], books = [];
    for (const y of [1.5, 1.05, 0.6]) shelf.push(placed(boxGeo(0.28, 0.04, 1.4), X1 - 0.16, y, -0.2));
    group.add(new T.Mesh(mergeGeos(shelf), new T.MeshStandardMaterial({ color: '#8a5a38', roughness: 0.6 })));
    const cols = ['#c0392b', '#2b6cb0', '#e0b43c', '#2f9e8f', '#8e5bd6', '#e07b39'];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) {
      const g = placed(boxGeo(0.2, 0.2 + (i % 3) * 0.03, 0.05, 1), X1 - 0.16, 0.7 + r * 0.45 + 0.1 + (i % 3) * 0.015, -0.85 + i * 0.1 + r * 0.01);
      const col = new T.Color(cols[(i + r * 2) % cols.length]);
      const n = g.attributes.position.count, ca = new Float32Array(n * 3); for (let k = 0; k < n; k++) { ca[k * 3] = col.r; ca[k * 3 + 1] = col.g; ca[k * 3 + 2] = col.b; }
      g.setAttribute('color', new T.BufferAttribute(ca, 3)); books.push(g);
    }
    group.add(new T.Mesh(mergeGeos(books), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })));
    // a plant in the far corner
    const pot = new T.Mesh(new T.CylinderGeometry(0.17, 0.13, 0.32, 18), new T.MeshStandardMaterial({ color: '#b5623e', roughness: 0.8 })); pot.position.set(X1 - 0.4, 0.16, Z0 + 0.4); pot.castShadow = true; group.add(pot);
    for (let i = 0; i < 9; i++) { const l = new T.Mesh(new T.SphereGeometry(0.17, 12, 8), new T.MeshStandardMaterial({ color: new T.Color().setHSL(0.3 + 0.03 * (i % 3), 0.5, 0.28 + 0.03 * (i % 4)), roughness: 0.85 })); l.scale.set(1, 0.55, 0.5); l.position.set(X1 - 0.4 + Math.cos(i * 2.2) * 0.14, 0.55 + (i % 4) * 0.13, Z0 + 0.4 + Math.sin(i * 2.2) * 0.14); l.rotation.set(0.6 * Math.cos(i), i, 0.5); l.castShadow = true; group.add(l); }
    // a framed picture
    const frame = new T.Mesh(new T.BoxGeometry(0.7, 0.5, 0.03), new T.MeshStandardMaterial({ color: '#2a2a2e', roughness: 0.5 })); frame.position.set(1.0, 1.9, Z0 + 0.03); group.add(frame);
    const art = new T.Mesh(new T.PlaneGeometry(0.62, 0.42), new T.MeshStandardMaterial({ color: '#e9a35f', roughness: 0.9 })); art.position.set(1.0, 1.9, Z0 + 0.05); group.add(art);
    // floor lamp with a warm glow
    const lamp = new T.Group();
    const pole = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1.45, 8), new T.MeshStandardMaterial({ color: '#2a2a2e', metalness: 0.7, roughness: 0.4 })); pole.position.y = 0.72; lamp.add(pole);
    const shade = new T.Mesh(new T.CylinderGeometry(0.1, 0.17, 0.26, 20, 1, true), new T.MeshBasicMaterial({ color: new T.Color(1.9, 1.35, 0.8), side: T.DoubleSide })); shade.position.y = 1.55; lamp.add(shade);
    lamp.position.set(-2.55, 0, -1.9); group.add(lamp);
  } else {
    // small bedroom: a table with the practice pad, a bed edge and a rug
    const rug = new T.Mesh(new T.PlaneGeometry(1.8, 1.3), new T.MeshStandardMaterial({ map: rugTexture(), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.004, 0.7); rug.receiveShadow = true; group.add(rug);
    const wood = new T.MeshStandardMaterial({ color: '#b98b5e', roughness: 0.5 });
    const top = new T.Mesh(new T.BoxGeometry(1.1, 0.04, 0.6), wood); top.position.set(0, 0.5, -0.43); top.castShadow = true; top.receiveShadow = true; group.add(top);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lg = new T.Mesh(new T.BoxGeometry(0.05, 0.5, 0.05), wood); lg.position.set(sx * 0.5, 0.25, -0.43 + sz * 0.25); lg.castShadow = true; group.add(lg); }
    const bed = new T.Mesh(new T.BoxGeometry(1.1, 0.4, 2.0), new T.MeshStandardMaterial({ color: '#7f9cc9', roughness: 0.95 })); bed.position.set(X1 - 0.6, 0.2, 0.9); bed.castShadow = true; bed.receiveShadow = true; group.add(bed);
    const pil = new T.Mesh(new T.BoxGeometry(0.7, 0.12, 0.35), new T.MeshStandardMaterial({ color: '#f1ece2', roughness: 0.95 })); pil.position.set(X1 - 0.6, 0.46, 0.0); group.add(pil);
    const shelf = new T.Mesh(new T.BoxGeometry(0.9, 0.04, 0.22), wood); shelf.position.set(0.3, 1.5, Z0 + 0.12); group.add(shelf);
  }
  group.userData.bounds = { X0, X1, Z0, Z1, H };
  return { group, floor, lights };
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#fff4e4', '#a98f78', 0.75));
  const sun = new T.DirectionalLight('#fff0d8', 0.95);
  sun.position.set(-4.2, 5.8, 3.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -2.6; c.right = 2.6; c.top = 2.6; c.bottom = -2.6; c.near = 1; c.far = 16;
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 3;
  scene.add(sun);
  return sun;
}

// ---- marks. All are plain 3D things at world positions; `voice` puts them on a part of the kit.
const parseColor = (c) => new T.Color(c);
const at = (m, lift = 0) => {
  if (m.voice) { const c = PARTS[m.voice].c; return [c[0], c[1] + lift, c[2]]; }
  return [m.x ?? 0, (m.y ?? 0) + lift, m.z ?? 0];
};
function hexA(hex, a) { const c = new T.Color(hex); return `rgba(${Math.round(c.r * 255 * 0.8)},${Math.round(c.g * 255 * 0.8)},${Math.round(c.b * 255 * 0.8)},${a})`; }

// a name tag above a part, or at x, y, z
export function markTag(m) {
  const g = new T.Group();
  const p = at(m, m.dy ?? 0.14);
  const l = makeLabel(m.text || PARTS[m.voice].short, { size: m.s || 0.12, bg: m.bg || (m.voice ? hexA(PARTS[m.voice].color, 0.92) : undefined) });
  l.position.set(p[0] + (m.dx || 0), p[1], p[2] + (m.dz || 0)); g.add(l);
  return g;
}

// a glowing ring on the playing surface: "hit here"
export function markRing(m) {
  const g = new T.Group();
  const p = at(m, 0.012);
  const r = m.r ?? (m.voice ? PARTS[m.voice].r * 0.78 : 0.08);
  const col = parseColor(m.c || (m.voice ? PARTS[m.voice].color : '#ffd23f'));
  const ring = new T.Mesh(new T.RingGeometry(r - 0.012, r, 40), new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(p[0], p[1], p[2]); ring.renderOrder = 15;
  const disc = new T.Mesh(new T.CircleGeometry(r, 40), new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, transparent: true, opacity: 0.25, depthWrite: false, depthTest: false }));
  disc.rotation.x = -Math.PI / 2; disc.position.set(p[0], p[1] + 0.001, p[2]); disc.renderOrder = 14;
  g.add(ring, disc);
  if (m.text) { const l = makeLabel(m.text, { size: m.s || 0.1, bg: m.bg }); l.position.set(p[0], p[1] + (m.dy ?? 0.12), p[2]); g.add(l); }
  return g;
}

export function markLabel(m) {
  const g = new T.Group();
  const l = makeLabel(m.text, { size: m.s || 0.12, bg: m.bg, fg: m.fg });
  l.position.set(m.x ?? 0, m.y ?? 1.0, m.z ?? 0); g.add(l);
  return g;
}

// a floor disc (feet flat here)
export function markDisc(m) {
  const g = new T.Group();
  const r = m.r || 0.12;
  const col = parseColor(m.c || '#ffd23f');
  const d = new T.Mesh(new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: m.o ?? 0.5, depthWrite: false, depthTest: false }));
  d.rotation.x = -Math.PI / 2; d.position.set(m.x, m.y ?? 0.012, m.z); d.renderOrder = 12; g.add(d);
  if (m.text) { const l = makeLabel(m.text, { size: m.s || 0.1, bg: m.bg }); l.position.set(m.x, (m.y ?? 0) + (m.dy ?? 0.14), m.z); g.add(l); }
  return g;
}

// a straight guide line between two points, with an optional label in the middle (the "straight back" line, the 90 degree line)
export function markLine(m) {
  const g = new T.Group();
  const a = new T.Vector3(...m.a), b = new T.Vector3(...m.b), d = b.clone().sub(a);
  const r = m.w ?? 0.006;
  const col = parseColor(m.c || '#ffd23f');
  const mesh = new T.Mesh(new T.CylinderGeometry(r, r, 1, 8), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false }));
  mesh.position.copy(a).addScaledVector(d, 0.5); mesh.scale.y = d.length(); mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); mesh.renderOrder = 13;
  g.add(mesh);
  for (const p of [a, b]) { const dot = new T.Mesh(new T.SphereGeometry(r * 2.2, 10, 8), new T.MeshBasicMaterial({ color: col, depthTest: false })); dot.position.copy(p); dot.renderOrder = 13; g.add(dot); }
  if (m.text) { const mid = a.clone().addScaledVector(d, 0.5); const l = makeLabel(m.text, { size: m.s || 0.1, bg: m.bg }); l.position.set(mid.x + (m.dx || 0), mid.y + (m.dy ?? 0.08), mid.z + (m.dz || 0)); g.add(l); }
  return g;
}

// an arrow in space (a straight shaft with a cone), for "go this way"
export function markArrow(m) {
  const g = new T.Group();
  const a = new T.Vector3(...m.a), b = new T.Vector3(...m.b), d = b.clone().sub(a), len = d.length(); d.normalize();
  const col = parseColor(m.c || '#ff5a36');
  const mat = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false });
  const w = m.w ?? 0.008, hl = Math.min(0.06, len * 0.4);
  const shaft = new T.Mesh(new T.CylinderGeometry(w, w, len - hl, 8), mat);
  shaft.position.copy(a).addScaledVector(d, (len - hl) / 2); shaft.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); shaft.renderOrder = 13; g.add(shaft);
  const head = new T.Mesh(new T.ConeGeometry(w * 3, hl, 12), mat);
  head.position.copy(b).addScaledVector(d, -hl / 2); head.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); head.renderOrder = 13; g.add(head);
  if (m.text) { const mid = a.clone().lerp(b, 0.5); const l = makeLabel(m.text, { size: m.s || 0.1, bg: m.bg }); l.position.set(mid.x + (m.dx || 0), mid.y + (m.dy ?? 0.08), mid.z + (m.dz || 0)); g.add(l); }
  return g;
}

export function buildMark(m) {
  switch (m.t) {
    case 'tag': return markTag(m);
    case 'ring': return markRing(m);
    case 'label': return markLabel(m);
    case 'disc': return markDisc(m);
    case 'line': return markLine(m);
    case 'arrow': return markArrow(m);
    default: return new T.Group();
  }
}
