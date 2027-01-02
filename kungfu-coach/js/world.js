// The venues (dojo, courtyard, living room) plus helpers for labels, zones, arrows, footprints and props.
/* global THREE */
import { procTextures, makeTrees, scatter, makeGrass, makeSkyline, makeFence, makeHallDetails, mergeGeos, placed, boxGeo } from './scenery.js';
const T = THREE;


export function makeLabel(text, opt = {}) {
  const size = (opt.size || 0.5) * 0.62;   // this coach draws its labels smaller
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
  ctx.fillStyle = opt.bg || 'rgba(22,48,42,.88)';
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


const LOOKS = { dojo: 'indoor', courtyard: 'outdoor', room: 'room' };
export const lookFor = (kind) => LOOKS[kind] || 'indoor';

// Build a venue. kind: 'dojo' (training hall with a mat), 'courtyard' (stone yard, trees, bamboo) or 'room' (a small living room with a mat).
// Returns { group, floor, lights, ceiling } where ceiling lists the objects to hide in the top view.
export function buildHall(scene, kind = 'dojo') {
  const group = new T.Group();
  group.name = 'hall-' + kind;
  scene.add(group);
  const tex = procTextures();
  const pbr = (t, rx, ry, extra = {}) => {
    for (const k of [t.map, t.roughnessMap, t.normalMap]) k.repeat.set(rx, ry);
    return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1, ...extra });
  };
  const plane = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; group.add(m); return m; };
  const flat = (w, d, mat, y) => plane(w, d, mat, 0, y, 0, -Math.PI / 2);
  const box = (w, h, d, mat, x, y, z, cast = true) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; group.add(m); return m; };
  const std = (color, rough = 0.7, metal = 0) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const update = [], ceiling = [];
  let floor, lights = [];

  if (kind === 'dojo') {
    const HW = 11, HD = 15.5, HH = 5.6;
    floor = flat(40, 44, pbr(tex.wood({ size: 512, planks: 14, len: 2, color: [158, 112, 72] }), 40 / 1.8, 44 / 1.8, { normalScale: new T.Vector2(0.6, 0.6) }), 0);
    // training mat: dark red with a black border and white edge lines
    flat(9.6, 12.2, pbr(tex.rubber({ size: 256, color: [20, 22, 26], rough: 0.8 }), 6, 7), 0.003);
    flat(8.8, 11.4, pbr(tex.court({ size: 256, color: [150, 36, 34], rough: 0.7 }), 5.5, 7, { normalScale: new T.Vector2(0.4, 0.4) }), 0.005);
    const wm = new T.MeshBasicMaterial({ color: '#f3e7c8' });
    for (const [w, d, x, z] of [[8.8, 0.05, 0, -5.7], [8.8, 0.05, 0, 5.7], [0.05, 11.4, -4.4, 0], [0.05, 11.4, 4.4, 0]]) { const m = new T.Mesh(new T.PlaneGeometry(w, d), wm); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.007, z); group.add(m); }
    // a centre circle for forms
    const circ = new T.Mesh(new T.RingGeometry(1.4, 1.44, 48), wm); circ.rotation.x = -Math.PI / 2; circ.position.set(0, 0.007, 0); group.add(circ);
    // walls: warm plaster above dark timber panelling
    const plaster = (w, h) => pbr(tex.concrete({ size: 256, color: [232, 222, 200], joints: 0 }), w / 8, h / 8, { normalScale: new T.Vector2(0.15, 0.15) });
    for (const zz of [-HD, HD]) plane(HW * 2, HH, plaster(HW * 2, HH), 0, HH / 2, zz, 0, zz < 0 ? 0 : Math.PI);
    for (const xx of [-HW, HW]) plane(HD * 2, HH, plaster(HD * 2, HH), xx, HH / 2, 0, 0, xx < 0 ? Math.PI / 2 : -Math.PI / 2);
    const roof = plane(HW * 2, HD * 2, std('#3a2c22', 0.9), 0, HH, 0, Math.PI / 2); ceiling.push(roof);
    const timber = (() => { const t = tex.wood({ size: 256, planks: 5, len: 2, color: [92, 58, 38], seed: 11 }); for (const k of [t.map, t.roughnessMap, t.normalMap]) k.repeat.set(3, 1); return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1 }); })();
    box(HW * 2, 1.1, 0.08, timber, 0, 0.55, -HD + 0.05, false); box(HW * 2, 1.1, 0.08, timber, 0, 0.55, HD - 0.05, false);
    box(0.08, 1.1, HD * 2, timber, -HW + 0.05, 0.55, 0, false); box(0.08, 1.1, HD * 2, timber, HW - 0.05, 0.55, 0, false);
    // red lacquered pillars with gold caps
    const red = std('#a8261f', 0.35, 0.05), gold = std('#d9a93f', 0.3, 0.7);
    for (const z of [-HD + 0.3, -5, 0, 5, HD - 0.3]) for (const s of [-1, 1]) {
      const px = s * (HW - 0.3);
      const p = new T.Mesh(new T.CylinderGeometry(0.2, 0.22, HH, 16), red); p.position.set(px, HH / 2, z); p.castShadow = true; group.add(p);
      const cap = new T.Mesh(new T.CylinderGeometry(0.26, 0.2, 0.18, 16), gold); cap.position.set(px, HH - 0.3, z); group.add(cap);
      const base = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.12, 16), std('#2a2522', 0.6)); base.position.set(px, 0.06, z); group.add(base);
    }
    // ceiling beams (hidden in the top view)
    for (let i = -6; i <= 6; i++) { const b = box(HW * 2, 0.3, 0.32, timber, 0, HH - 0.2, i * 2.4, true); ceiling.push(b); }
    for (const x of [-7, 0, 7]) { const b = box(0.34, 0.3, HD * 2, timber, x, HH - 0.5, 0, true); ceiling.push(b); }
    // paper lanterns hang from the beams and glow
    const lanternMat = new T.MeshBasicMaterial({ color: new T.Color(2.0, 0.55, 0.3) });
    for (const [x, z] of [[-6, -8], [6, -8], [-6, 0], [6, 0], [-6, 8], [6, 8]]) {
      const l = new T.Mesh(new T.SphereGeometry(0.32, 16, 12), lanternMat); l.scale.y = 1.15; l.position.set(x, HH - 1.6, z); group.add(l); ceiling.push(l);
      const cord = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 1.1, 4), std('#222')); cord.position.set(x, HH - 0.95, z); group.add(cord); ceiling.push(cord);
      lights.push([x * 0.6, HH - 1.8, z]);
    }
    // mirror wall at the far end, and a scroll banner on the near-side wall
    const mirror = new T.MeshStandardMaterial({ color: '#9fb3bd', roughness: 0.08, metalness: 0.45 });
    for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.PlaneGeometry(4.2, 2.4), mirror); m.position.set(-6.3 + i * 4.2, 2.3, -HD + 0.04); group.add(m); box(4.3, 0.08, 0.05, gold, -6.3 + i * 4.2, 3.55, -HD + 0.03, false); }
    const sc = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#9d1f1a'; x.fillRect(0, 0, 256, 512); x.strokeStyle = '#e1b14d'; x.lineWidth = 10; x.strokeRect(10, 10, 236, 492); x.fillStyle = '#f6dc9a'; x.font = '700 150px "Songti SC","STSong","Noto Serif CJK SC",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('\u6b66', 128, 180); x.fillText('\u5fb7', 128, 350); return new T.CanvasTexture(c); })();
    const banner = new T.Mesh(new T.PlaneGeometry(1.2, 2.4), new T.MeshStandardMaterial({ map: sc, roughness: 0.9 })); banner.position.set(HW - 0.07, 3.1, 3); banner.rotation.y = -Math.PI / 2; group.add(banner);
    box(0.06, 0.06, 1.4, gold, HW - 0.06, 4.33, 3, false);
    // wooden benches, pad rack, bottles
    const stoolM = timber;
    for (const z of [-3, 3]) { box(0.4, 0.04, 1.8, stoolM, -HW + 1.0, 0.46, z); for (const dz of [-0.8, 0.8]) box(0.4, 0.44, 0.05, stoolM, -HW + 1.0, 0.22, z + dz); }
    box(0.12, 1.3, 1.6, std('#2a2522', 0.6), HW - 0.7, 0.65, -6, true);
    for (let i = 0; i < 3; i++) { const p = new T.Mesh(new T.SphereGeometry(1, 14, 10), std(['#d8352b', '#1f4f9c', '#d8352b'][i], 0.5)); p.scale.set(0.05, 0.14, 0.17); p.position.set(HW - 0.82, 0.35 + i * 0.35, -6); group.add(p); }
    const bm = new T.MeshStandardMaterial({ color: '#cfe9ff', roughness: 0.12, transparent: true, opacity: 0.8 });
    for (const [x, z] of [[-5.1, 3.5], [5.2, -2.0]]) { const b = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 0.22, 12), bm); b.position.set(x, 0.11, z); group.add(b); }
    // cones (tidy stack) at the mat edge
    for (const [x, z] of [[-4.9, -5.4], [-4.7, -5.4]]) { const c = new T.Mesh(new T.ConeGeometry(0.14, 0.3, 16), std('#ff7a1a', 0.6)); c.position.set(x, 0.15, z); c.castShadow = true; group.add(c); }
  } else if (kind === 'courtyard') {
    floor = flat(34, 40, pbr(tex.concrete({ size: 256, color: [168, 160, 148], joints: 4 }), 34 / 5, 40 / 5, { normalScale: new T.Vector2(0.5, 0.5) }), 0);
    flat(10, 13, pbr(tex.concrete({ size: 256, color: [190, 176, 150], joints: 2 }), 10 / 3, 13 / 3), 0.003);
    const hz = scene.background && scene.background.isColor ? '#' + scene.background.getHexString() : '#cfe7e4';
    const grass = makeGrass({ exclude: { x0: -12, x1: 12, z0: -16, z1: 16 }, area: { x0: -30, x1: 30, z0: -36, z1: 36 }, seed: 3 });
    group.add(grass); update.push(grass.userData.update);
    // low white wall with a dark tile cap around the yard
    const wallM = std('#efe8d8', 0.9), capM = std('#3b3f45', 0.6);
    for (const [w, d, x, z] of [[24, 0.3, 0, -16], [24, 0.3, 0, 16], [0.3, 32, -12, 0], [0.3, 32, 12, 0]]) { box(w, 1.6, d, wallM, x, 0.8, z); box(w + 0.1, 0.12, d + 0.2, capM, x, 1.66, z); }
    const out = { x0: -13, x1: 13, z0: -17.5, z1: 17.5 }, area = { x0: -36, x1: 36, z0: -44, z1: 44 };
    for (const [sp, n, sd, h] of [['broadleaf', 12, 11, [7, 10.5]], ['conifer', 6, 21, [8, 12]]]) { const tg = makeTrees({ species: sp, count: n, area, exclude: out, seed: sd, height: h }); group.add(tg); update.push(tg.userData.update); }
    // bamboo clumps
    const bamM = std('#7aa04a', 0.55), nodeM = std('#5d8236', 0.6);
    for (const [cx, cz] of [[-10.5, -13], [-9.5, 4], [10.5, -9], [10.8, 8], [-10.8, 12]]) for (let i = 0; i < 9; i++) {
      const hgt = 4.5 + ((i * 37 + cx * 3) % 20) / 10, ox = ((i * 53) % 10) / 10 - 0.5, oz = ((i * 29) % 10) / 10 - 0.5;
      const c = new T.Mesh(new T.CylinderGeometry(0.035, 0.045, hgt, 6), bamM); c.position.set(cx + ox * 1.2, hgt / 2, cz + oz * 1.2); c.rotation.set(oz * 0.08, 0, -ox * 0.08); c.castShadow = true; group.add(c);
      for (let k = 1; k < 6; k++) { const n = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.03, 6), nodeM); n.position.set(c.position.x - ox * 0.05 * k, (hgt / 6) * k, c.position.z); group.add(n); }
      const leaf = new T.Mesh(new T.IcosahedronGeometry(0.55, 1), std('#6f9a45', 0.8)); leaf.scale.set(1, 0.6, 1); leaf.position.set(c.position.x, hgt - 0.2, c.position.z); group.add(leaf);
    }
    // a small red pavilion in the far corner (kept out of the top view of the mat)
    const red = std('#a8261f', 0.4);
    for (const [x, z] of [[-10.6, -13.6], [-7.6, -13.6], [-10.6, -10.8], [-7.6, -10.8]]) { const p = new T.Mesh(new T.CylinderGeometry(0.11, 0.12, 3.0, 10), red); p.position.set(x, 1.5, z); p.castShadow = true; group.add(p); }
    const roof = new T.Mesh(new T.ConeGeometry(2.6, 1.1, 4), std('#3a3f46', 0.7)); roof.rotation.y = Math.PI / 4; roof.position.set(-9.1, 3.55, -12.2); roof.castShadow = true; group.add(roof);
    group.add(makeSkyline({ haze: hz, radius: 80, seed: 5 }));
    lights = [[15, 33, 21]];
  } else {
    // small living room: a 4.6 m x 5.8 m room with a mat on the floor, sofa and table pushed to the walls
    const HW = 2.5, HD = 3.2, HH = 2.7;
    floor = flat(40, 44, pbr(tex.wood({ size: 512, planks: 8, len: 2, color: [196, 160, 118] }), 40 / 2.2, 44 / 2.2, { normalScale: new T.Vector2(0.5, 0.5) }), 0);
    const w = (ww, hh) => pbr(tex.concrete({ size: 256, color: [238, 232, 220], joints: 0 }), ww / 8, hh / 8, { normalScale: new T.Vector2(0.1, 0.1) });
    for (const zz of [-HD, HD]) plane(HW * 2, HH, w(HW * 2, HH), 0, HH / 2, zz, 0, zz < 0 ? 0 : Math.PI);
    for (const xx of [-HW, HW]) plane(HD * 2, HH, w(HD * 2, HH), xx, HH / 2, 0, 0, xx < 0 ? Math.PI / 2 : -Math.PI / 2);
    const roof = plane(HW * 2, HD * 2, std('#f4efe6', 0.95), 0, HH, 0, Math.PI / 2); ceiling.push(roof);
    const lamp = new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 0.05, 20), new T.MeshBasicMaterial({ color: new T.Color(2.0, 1.9, 1.6) })); lamp.position.set(0, HH - 0.04, 0); group.add(lamp); ceiling.push(lamp);
    // the mat: 2.2 m x 2.6 m (blue puzzle mat)
    flat(2.2, 2.6, pbr(tex.court({ size: 256, color: [38, 92, 150], rough: 0.7 }), 3, 3.4), 0.004);
    const mline = new T.MeshBasicMaterial({ color: '#f3f1e8' });
    for (const [ww, dd, x, z] of [[2.2, 0.03, 0, -1.3], [2.2, 0.03, 0, 1.3], [0.03, 2.6, -1.1, 0], [0.03, 2.6, 1.1, 0]]) { const m = new T.Mesh(new T.PlaneGeometry(ww, dd), mline); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.007, z); group.add(m); }
    // furniture pushed to the walls
    const fab = std('#8a6f58', 0.9), wood = std('#6b4a32', 0.6);
    box(1.9, 0.42, 0.85, fab, 0.4, 0.21, HD - 0.5); box(1.9, 0.5, 0.2, fab, 0.4, 0.62, HD - 0.12); box(0.18, 0.28, 0.85, fab, -0.62, 0.55, HD - 0.5); box(0.18, 0.28, 0.85, fab, 1.42, 0.55, HD - 0.5);
    box(1.2, 0.04, 0.55, wood, -HW + 0.4, 0.42, -1.6); for (const [dx, dz] of [[-0.55, -0.22], [0.55, -0.22], [-0.55, 0.22], [0.55, 0.22]]) box(0.04, 0.4, 0.04, wood, -HW + 0.4 + dx * 0.0 + dz * 0.0 + 0.0, 0.2, -1.6 + dz * 1.0 + dx * 0.0 - dx * 0.0);
    box(0.5, 0.6, 1.5, wood, HW - 0.3, 0.3, -1.6); box(0.06, 0.75, 1.15, std('#101214', 0.3), HW - 0.1, 1.2, -1.6);
    const win = new T.Mesh(new T.PlaneGeometry(1.6, 1.3), new T.MeshBasicMaterial({ color: new T.Color(1.9, 2.1, 2.4) })); win.position.set(0, 1.5, -HD + 0.03); group.add(win);
    box(1.8, 0.06, 0.06, wood, 0, 2.2, -HD + 0.07, false);
    for (const s of [-1, 1]) box(0.4, 2.0, 0.06, std('#c8a77b', 0.95), s * 1.05, 1.2, -HD + 0.1, false);
    const rug = new T.Mesh(new T.CircleGeometry(0.55, 24), std('#b65d3a', 0.95)); rug.rotation.x = -Math.PI / 2; rug.position.set(1.7, 0.004, 0.2); group.add(rug);
    lights = [[0.2, HH - 0.2, -HD + 0.3]];
  }
  group.userData.update = (t) => { for (const f of update) f(t); };
  group.userData.ceiling = ceiling;
  return { group, floor, lights, ceiling, kind };
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#ffffff', '#9cc3b2', 0.75));
  const sun = new T.DirectionalLight('#fff6e8', 0.9);
  sun.position.set(5, 11, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -9; c.right = 9; c.top = 9; c.bottom = -9; c.near = 1; c.far = 30;
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 3;
  scene.add(sun);
  return sun;
}


// ---- footprints and props
// a footprint on the floor. side 'R' (blue) or 'L' (orange); yaw in degrees like an actor's facing (0 = toes toward -z, + = toward the left)
export function markFoot(m) {
  const g = new T.Group();
  const right = m.side === 'R';
  const col = right ? '#2f7de1' : '#f08a24';
  const mat = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: m.o ?? 0.88, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const sole = new T.Group();
  const ball = new T.Mesh(new T.CircleGeometry(1, 20), mat); ball.scale.set(0.058, 0.1, 1); ball.position.y = 0.06; sole.add(ball);
  const heel = new T.Mesh(new T.CircleGeometry(1, 16), mat); heel.scale.set(0.045, 0.06, 1); heel.position.y = -0.1; sole.add(heel);
  const arch = new T.Mesh(new T.PlaneGeometry(0.05, 0.12), mat); arch.position.y = -0.03; sole.add(arch);
  const toe = new T.Mesh(new T.ConeGeometry(0.03, 0.07, 3), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  toe.position.y = 0.23; sole.add(toe);
  sole.scale.setScalar(1.3);
  sole.rotation.x = -Math.PI / 2; sole.rotation.z = (m.yaw || 0) * Math.PI / 180;   // after the tilt, local +y = toes = -z
  sole.position.set(m.x, 0.02, m.z);
  g.add(sole);
  if (m.n != null) { const l = makeLabel(String(m.n), { size: 0.3, bg: right ? 'rgba(30,90,170,.92)' : 'rgba(190,100,20,.92)' }); l.position.set(m.x, m.ly ?? 0.3, m.z); g.add(l); }
  return g;
}

// a dashed vertical line from a point to the floor ("the knee stays above the toes")
export function markVline(m) {
  const g = new T.Group();
  const col = parseColor(m.c || '#1fa64a');
  const n = 9, hgt = m.y;
  for (let i = 0; i < n; i += 2) {
    const seg = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, hgt / n, 5), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, depthWrite: false }));
    seg.position.set(m.x, (i + 0.5) * hgt / n, m.z); g.add(seg);
  }
  const d = new T.Mesh(new T.SphereGeometry(0.035, 10, 8), new T.MeshBasicMaterial({ color: col, depthTest: false })); d.position.set(m.x, hgt, m.z); d.renderOrder = 12; g.add(d);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.3, bg: m.bg || 'rgba(20,110,60,.92)' }); l.position.set(m.x + (m.lx ?? 0), hgt + 0.18, m.z); g.add(l); }
  return g;
}

// simple props: cone, mat tile, hanging bag, stool (a target to step over), focus pad on a stand
export function markProp(m) {
  const g = new T.Group();
  const std = (c, r = 0.6) => new T.MeshStandardMaterial({ color: c, roughness: r });
  if (m.p === 'cone') {
    const c = new T.Mesh(new T.ConeGeometry(0.12, 0.3, 16), std(m.c || '#ff7a1a')); c.position.set(m.x, 0.15, m.z); c.castShadow = true; g.add(c);
    const b = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.02, 16), std(m.c || '#ff7a1a')); b.position.set(m.x, 0.01, m.z); g.add(b);
  } else if (m.p === 'mat') {
    const r = new T.Mesh(new T.BoxGeometry(m.w || 1, 0.03, m.d || 1), std(m.c || '#2b6cb0', 0.8)); r.position.set(m.x, 0.016, m.z); r.receiveShadow = true; g.add(r);
  } else if (m.p === 'bag') {
    const b = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.9, 18), std(m.c || '#7a1f1a', 0.5)); b.position.set(m.x, 0.95, m.z); b.castShadow = true; g.add(b);
    const rope = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 1.2, 4), std('#222')); rope.position.set(m.x, 1.95, m.z); g.add(rope);
  } else if (m.p === 'line') {
    const len = Math.hypot(m.x1 - m.x, m.z1 - m.z);
    const l = new T.Mesh(new T.PlaneGeometry(0.05, len), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ffffff'), transparent: true, opacity: 0.9, depthWrite: false }));
    l.rotation.x = -Math.PI / 2; l.rotation.z = Math.atan2(m.x1 - m.x, m.z1 - m.z) * -1 + Math.PI; l.position.set((m.x + m.x1) / 2, 0.012, (m.z + m.z1) / 2); g.add(l);
  } else if (m.p === 'target') {   // a pad on a stand at height m.y
    const pole = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, m.y, 8), std('#555')); pole.position.set(m.x, m.y / 2, m.z); g.add(pole);
    const pad = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.06, 20), std('#d8352b', 0.5)); pad.rotation.x = Math.PI / 2; pad.position.set(m.x, m.y, m.z + 0.04 * (m.dir ?? 1)); g.add(pad);
    const base = new T.Mesh(new T.CylinderGeometry(0.18, 0.2, 0.03, 16), std('#333')); base.position.set(m.x, 0.015, m.z); g.add(base);
  }
  return g;
}

export function markCircle(m) {   // a plain ring on the floor
  const g = new T.Group();
  const r = new T.Mesh(new T.RingGeometry(m.r - 0.03, m.r, 48), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ffd23f'), transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide }));
  r.rotation.x = -Math.PI / 2; r.position.set(m.x, 0.014, m.z); g.add(r);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.34 }); l.position.set(m.x, 0.5, m.z); g.add(l); }
  return g;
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

export function buildMark(m) {
  switch (m.t) {
    case 'zone': return markZone(m);
    case 'disc': return markDisc(m);
    case 'label': return markLabel(m);
    case 'arrow': return markArrow(m);
    case 'ring': return markRing(m);
    case 'foot': return markFoot(m);
    case 'vline': return markVline(m);
    case 'prop': return markProp(m);
    case 'circle': return markCircle(m);
    default: return new T.Group();
  }
}
