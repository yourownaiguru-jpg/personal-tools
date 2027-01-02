// The venues (a boxing gym, an outdoor courtyard and a living-room mat) plus helpers for labels, zones, arrows, footprints and props.
/* global THREE */
import { procTextures, makeTrees, scatter, makeGrass, makeSkyline, makeFence, makeHallDetails, mergeGeos, placed, boxGeo } from './scenery.js';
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
  ctx.fillStyle = opt.bg || 'rgba(40,24,24,.88)';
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
  // a name tag never covers what it names: however near the camera is, it stays under about a sixteenth of the picture's height
  const tall = sp.scale.y, wide = sp.scale.x / tall;
  sp.onBeforeRender = function (renderer, scene, camera) {
    if (this.userData.label?.laid) return; // already sized by layoutLabels
    const depth = -this.getWorldPosition(new THREE.Vector3()).applyMatrix4(camera.matrixWorldInverse).z; if (!(depth > 0)) return;
    const h = Math.min(tall, 0.062 * 2 * Math.tan((camera.fov * Math.PI) / 360) * depth);
    if (Math.abs(h - this.scale.y) > 1e-6) { this.scale.set(h * wide, h, 1); this.updateMatrixWorld(); }
  };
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
    sp.scale.set(hw * L.aspect, hw, 1); L.laid = true;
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

function textPanel(text, w, h, bg, fg, font = '800 64px "Trebuchet MS", sans-serif') {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
  const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
  const lines = text.split('\n'); lines.forEach((l, i) => x.fillText(l, c.width / 2, c.height * (i + 1) / (lines.length + 1)));
  return new T.CanvasTexture(c);
}

// ---------------------------------------------------------------- props
export function makeBag(h = 1.1, color = '#b3261e') {
  const g = new T.Group();
  const body = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, h, 24), new T.MeshStandardMaterial({ color, roughness: 0.5 }));
  body.position.y = h / 2; body.castShadow = true; g.add(body);
  for (const y of [h, 0]) { const cap = new T.Mesh(new T.SphereGeometry(0.19, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color, roughness: 0.5 })); cap.position.y = y; if (!y) cap.rotation.x = Math.PI; cap.castShadow = true; g.add(cap); }
  const band = new T.Mesh(new T.CylinderGeometry(0.195, 0.195, 0.07, 24), new T.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.6 }));
  band.position.y = h * 0.55; g.add(band);
  const chain = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 3, 6), new T.MeshStandardMaterial({ color: '#666d73', metalness: 0.8, roughness: 0.4 }));
  chain.position.y = h + 1.5 + 0.1; g.add(chain);
  return g;
}
function makeCone(color = '#ff7a1a') {
  const g = new T.Group(); const m = new T.MeshStandardMaterial({ color, roughness: 0.5 });
  const c = new T.Mesh(new T.ConeGeometry(0.1, 0.24, 16), m); c.position.y = 0.12; c.castShadow = true; g.add(c);
  const b = new T.Mesh(new T.BoxGeometry(0.22, 0.02, 0.22), m); b.position.y = 0.01; g.add(b);
  const w = new T.Mesh(new T.CylinderGeometry(0.052, 0.07, 0.04, 16), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 })); w.position.y = 0.13; g.add(w);
  return g;
}
function makeRing(w = 5, h = 0.9) {
  const g = new T.Group(); const hw = w / 2;
  const plat = new T.Mesh(new T.BoxGeometry(w + 0.8, h, w + 0.8), new T.MeshStandardMaterial({ color: '#2b3340', roughness: 0.6 })); plat.position.y = h / 2; plat.castShadow = true; plat.receiveShadow = true; g.add(plat);
  const can = new T.Mesh(new T.BoxGeometry(w + 0.7, 0.04, w + 0.7), new T.MeshStandardMaterial({ color: '#d9d4c8', roughness: 0.9 })); can.position.y = h + 0.02; can.receiveShadow = true; g.add(can);
  const skirt = new T.Mesh(new T.BoxGeometry(w + 0.82, 0.3, w + 0.82), new T.MeshStandardMaterial({ color: '#b3261e', roughness: 0.7 })); skirt.position.y = h * 0.72; g.add(skirt);
  const cols = ['#b3261e', '#b3261e', '#1f4fb3', '#1f4fb3'];
  [[-hw, -hw], [hw, -hw], [hw, hw], [-hw, hw]].forEach(([x, z], i) => {
    const post = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 1.5, 12), new T.MeshStandardMaterial({ color: '#8c949a', metalness: 0.7, roughness: 0.4 })); post.position.set(x, h + 0.75, z); post.castShadow = true; g.add(post);
    const pad = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.9, 12), new T.MeshStandardMaterial({ color: cols[i], roughness: 0.6 })); pad.position.set(x, h + 0.9, z); g.add(pad);
  });
  const rc = ['#f4f1ea', '#b3261e', '#1f4fb3'];
  [0.55, 0.9, 1.25].forEach((yy, k) => {
    [[-hw, -hw, hw, -hw], [hw, -hw, hw, hw], [hw, hw, -hw, hw], [-hw, hw, -hw, -hw]].forEach(([x0, z0, x1, z1]) => {
      const L = Math.hypot(x1 - x0, z1 - z0), r = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, L, 8), new T.MeshStandardMaterial({ color: rc[k], roughness: 0.5 }));
      r.position.set((x0 + x1) / 2, h + yy, (z0 + z1) / 2); r.rotation.set(x1 === x0 ? Math.PI / 2 : 0, 0, x1 === x0 ? 0 : Math.PI / 2); if (x1 === x0) r.rotation.set(Math.PI / 2, 0, 0); g.add(r);
    });
  });
  return g;
}

// ---------------------------------------------------------------- venues
// kind: 'gym' (boxing gym, default), 'yard' (courtyard under open sky), 'room' (living-room mat).
// Returns { group, floor, lights, ceiling, look } where ceiling lists objects to hide when the camera looks down from above.
export function buildVenue(scene, kind = 'gym') {
  const group = new T.Group();
  group.name = 'venue-' + kind;
  scene.add(group);
  const tex = procTextures();
  const pbr = (t, rx, ry, extra = {}) => {
    for (const k of [t.map, t.roughnessMap, t.normalMap]) k.repeat.set(rx, ry);
    return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1, ...extra });
  };
  const plane = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; group.add(m); return m; };
  const flat = (w, d, mat, y, x = 0, z = 0) => plane(w, d, mat, x, y, z, -Math.PI / 2);
  const update = [], ceiling = [];
  let floor, lights = [], look = 'indoor';

  const room = (HW, HD, HH, wallCol, panelCol) => {
    const wallMat = (w, h) => pbr(tex.concrete({ size: 256, color: wallCol, joints: 0 }), w / 8, h / 8, { normalScale: new T.Vector2(0.15, 0.15) });
    for (const zz of [-HD, HD]) plane(HW * 2, HH, wallMat(HW * 2, HH), 0, HH / 2, zz, 0, zz < 0 ? 0 : Math.PI);
    for (const xx of [-HW, HW]) plane(HD * 2, HH, wallMat(HD * 2, HH), xx, HH / 2, 0, 0, xx < 0 ? Math.PI / 2 : -Math.PI / 2);
    ceiling.push(plane(HW * 2, HD * 2, pbr(tex.concrete({ size: 256, color: [150, 152, 156], joints: 4 }), HW / 2, HD / 2), 0, HH, 0, Math.PI / 2));
    const panels = [], trims = [];
    const along = (cx, cz, ry, len) => {
      const n = Math.round(len / 1.25), pw = len / n;
      for (let i = 0; i < n; i++) { const o = -len / 2 + (i + 0.5) * pw, c = Math.cos(ry), s = Math.sin(ry); panels.push(placed(boxGeo(pw - 0.04, 2.1, 0.07, 1.5), cx + o * c, 1.15, cz - o * s, 0, ry, 0)); }
      trims.push(placed(boxGeo(len, 0.08, 0.12, 1.5), cx, 2.24, cz, 0, ry, 0)); trims.push(placed(boxGeo(len, 0.16, 0.1, 1.5), cx, 0.08, cz, 0, ry, 0));
    };
    along(0, -HD + 0.04, 0, HW * 2); along(0, HD - 0.04, 0, HW * 2); along(-HW + 0.04, 0, Math.PI / 2, HD * 2); along(HW - 0.04, 0, Math.PI / 2, HD * 2);
    const padTex = tex.rubber({ size: 128, color: [255, 255, 255], rough: 0.7 });
    for (const k of [padTex.map, padTex.roughnessMap, padTex.normalMap]) k.repeat.set(1, 1);
    const pm = new T.Mesh(mergeGeos(panels), new T.MeshStandardMaterial({ color: panelCol, map: padTex.map, roughnessMap: padTex.roughnessMap, normalMap: padTex.normalMap, roughness: 1 }));
    pm.receiveShadow = true; group.add(pm);
    const tm = new T.Mesh(mergeGeos(trims), new T.MeshStandardMaterial({ color: '#d9d4c8', roughness: 0.5 })); group.add(tm);
  };

  if (kind === 'gym') {
    const HW = 9, HD = 11, HH = 6.5;
    floor = flat(30, 34, pbr(tex.wood({ size: 512, planks: 12, len: 2, color: [160, 120, 84] }), 30 / 1.8, 34 / 1.8, { normalScale: new T.Vector2(0.6, 0.6) }), 0);
    // the training mat (red and blue): 8 m x 8 m
    flat(8.6, 8.6, pbr(tex.rubber({ size: 256, color: [28, 34, 48], rough: 0.7 }), 5, 5), 0.003);
    flat(8, 8, pbr(tex.court({ size: 256, color: [150, 36, 34], rough: 0.6 }), 5, 5, { normalScale: new T.Vector2(0.5, 0.5) }), 0.005);
    room(HW, HD, HH, [222, 218, 210], '#233a5c');
    // painted gym name and a round clock on the far wall
    const sign = new T.Mesh(new T.PlaneGeometry(5.2, 0.9), new T.MeshBasicMaterial({ map: textPanel('BOXING GYM', 5.2, 0.9, '#8c1d18', '#ffffff') })); sign.position.set(0, 3.9, -HD + 0.06); group.add(sign);
    const clk = new T.Mesh(new T.PlaneGeometry(1.4, 0.55), new T.MeshBasicMaterial({ map: textPanel('3:00', 1.4, 0.55, '#101418', '#ffb341', '700 150px monospace') })); clk.position.set(-5.5, 3.2, -HD + 0.06); group.add(clk);
    // mirror wall (side), posters
    const mir = new T.Mesh(new T.PlaneGeometry(HD * 1.1, 2.0), new T.MeshStandardMaterial({ color: '#a9bcc6', metalness: 0.5, roughness: 0.2 })); mir.position.set(-HW + 0.09, 1.7, 3); mir.rotation.y = Math.PI / 2; group.add(mir);
    const pst = [['STAY LOW\nKEEP YOUR\nHANDS UP', '#1f4fb3'], ['TECHNIQUE\nFIRST', '#2d6e66'], ['RESPECT\nYOUR PARTNER', '#8c1d18']];
    pst.forEach(([t, c], i) => { const p = new T.Mesh(new T.PlaneGeometry(1.1, 1.5), new T.MeshBasicMaterial({ map: textPanel(t, 1.1, 1.5, c, '#ffffff', '800 56px "Trebuchet MS", sans-serif') })); p.position.set(HW - 0.1, 2.4, -6 + i * 3.2); p.rotation.y = -Math.PI / 2; group.add(p); });
    // heavy bags on a rail along the right wall, and a boxing ring in the far corner
    for (let i = 0; i < 3; i++) { const b = makeBag(1.1, i === 1 ? '#1f4fb3' : '#b3261e'); b.position.set(HW - 1.1, 1.3, -1.5 + i * 2.4); b.scale.setScalar(1); group.add(b); }
    const ring = makeRing(4.6, 0.9); ring.position.set(-4.8, 0, -7.6); group.add(ring);
    const rail = new T.Mesh(new T.BoxGeometry(0.1, 0.1, 8), new T.MeshStandardMaterial({ color: '#4a5258', metalness: 0.8, roughness: 0.5 })); rail.position.set(HW - 1.1, 5.4, 0.5); ceiling.push(rail); group.add(rail);
    const det = makeHallDetails({ width: HW * 2, depth: HD * 2, height: HH, kind: 'indoor', seed: 7, bleachers: false, props: false });
    group.add(det); lights = det.userData.lights;
    det.traverse((o) => { if (o.isMesh && o.geometry) { o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.min.y > 2.9) ceiling.push(o); } });
  } else if (kind === 'room') {
    const HW = 3.6, HD = 4.4, HH = 2.7;
    floor = flat(HW * 2, HD * 2, pbr(tex.wood({ size: 512, planks: 8, len: 2, color: [190, 150, 108] }), HW * 2 / 1.5, HD * 2 / 1.5, { normalScale: new T.Vector2(0.5, 0.5) }), 0);
    room(HW, HD, HH, [232, 224, 210], '#7a6a58');
    // a yoga / exercise mat 2.2 x 2.2 m, cleared of furniture
    flat(2.4, 2.4, pbr(tex.rubber({ size: 256, color: [40, 90, 130], rough: 0.8 }), 2, 2), 0.004);
    const sofa = new T.Group(); const sm = new T.MeshStandardMaterial({ color: '#7d8a99', roughness: 0.9 });
    const sb = new T.Mesh(new T.BoxGeometry(2.1, 0.45, 0.9), sm); sb.position.y = 0.23; const sk = new T.Mesh(new T.BoxGeometry(2.1, 0.5, 0.2), sm); sk.position.set(0, 0.6, 0.35);
    for (const s of [-1, 1]) { const a = new T.Mesh(new T.BoxGeometry(0.18, 0.3, 0.9), sm); a.position.set(s * 1.0, 0.52, 0); sofa.add(a); }
    sofa.add(sb, sk); sofa.traverse((o) => { o.castShadow = true; }); sofa.position.set(0, 0, HD - 0.7); sofa.rotation.y = Math.PI; group.add(sofa);
    const tb = new T.Mesh(new T.BoxGeometry(1.0, 0.4, 0.5), new T.MeshStandardMaterial({ color: '#8c6a48', roughness: 0.6 })); tb.position.set(HW - 0.4, 0.2, -2.8); tb.castShadow = true; group.add(tb);
    const win = new T.Mesh(new T.PlaneGeometry(2.0, 1.4), new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.8, 2.0) })); win.position.set(0, 1.5, -HD + 0.06); group.add(win);
    const rug = new T.Mesh(new T.CircleGeometry(0.0001, 4), new T.MeshBasicMaterial()); group.add(rug);
    lights = [[0, 2.4, 0]];
  } else {
    look = 'outdoor';
    floor = flat(20, 30, pbr(tex.concrete({ size: 256, color: [150, 152, 148], joints: 2 }), 5, 7.5), 0);
    flat(9, 9, pbr(tex.court({ size: 256, color: [40, 110, 90], rough: 0.58 }), 6, 6), 0.004); // painted training square
    const keep = { x0: -11.5, x1: 11.5, z0: -16.5, z1: 16.5 };
    const grass = makeGrass({ exclude: keep, area: { x0: -26, x1: 26, z0: -32, z1: 32 }, seed: 3 });
    group.add(grass); update.push(grass.userData.update);
    group.add(makeFence({ w: 21, d: 31, h: 2.8 }));
    const out = { x0: -13, x1: 13, z0: -18, z1: 18 }, area = { x0: -34, x1: 34, z0: -42, z1: 42 };
    for (const [sp, n, sd, h] of [['broadleaf', 13, 11, [7, 10.5]], ['conifer', 8, 21, [8, 12]], ['palm', 3, 31, [6, 8]]]) {
      const tg = makeTrees({ species: sp, count: n, area, exclude: out, seed: sd, height: h }); group.add(tg); update.push(tg.userData.update);
    }
    const hz = scene.background && scene.background.isColor ? '#' + scene.background.getHexString() : '#cfe7e4';
    group.add(makeSkyline({ haze: hz, radius: 80, seed: 5 }));
    group.add(makeHallDetails({ kind: 'outdoor', seed: 6, windows: false, bleachers: false, rafters: false, fixtures: false }));
    lights = [[15, 33, 21]];
  }
  floor.receiveShadow = true;
  group.userData.update = (t) => { for (const f of update) f(t); };
  return { group, floor, lights, ceiling, look, kind };
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#ffffff', '#b5a79a', 0.75));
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

// ---- marks (zones, discs, arrows, labels, rings, footprints, props)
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
  const pts = m.pts.map(([x, z, yy]) => new T.Vector3(x, yy ?? y, z));
  const col = parseColor(m.c || '#ff5a36');
  const matl = new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, transparent: true, opacity: m.o ?? 0.95, depthWrite: false });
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
    positions.push(run[i].x + nrm.x, run[i].y, run[i].z + nrm.z, run[i].x - nrm.x, run[i].y, run[i].z - nrm.z);
    if (i < run.length - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setIndex(idx);
  g.add(new T.Mesh(geo, matl));
  const head = new T.Mesh(new T.ConeGeometry(w * 1.7, headLen * 1.3, 4), matl);
  head.position.copy(pts[n - 1]).addScaledVector(lastDir, -headLen * 0.55);
  head.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), lastDir);
  g.add(head);
  if (m.label) {
    const mid = pts[Math.floor(n / 2)];
    const l = makeLabel(m.label, { size: m.ls || 0.36 });
    l.position.set(mid.x, mid.y + (m.ly ?? 0.45), mid.z); g.add(l);
  }
  return g;
}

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

// a sole-shaped footprint lying on the floor. right = blue, left = orange. yawDeg: direction the toes point (world, 0 = toward -z, + = toward -x).
export function makeFootprint(right, yawDeg, label, opacity = 0.85) {
  const g = new T.Group();
  const col = right ? '#2f7de1' : '#f08a24';
  const m = new T.MeshBasicMaterial({ color: col, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const heel = new T.Mesh(new T.CircleGeometry(1, 20), m); heel.scale.set(0.045, 0.06, 1); heel.position.set(0, -0.05, 0);
  const ballM = new T.Mesh(new T.CircleGeometry(1, 20), m); ballM.scale.set(0.058, 0.085, 1); ballM.position.set(0, 0.06, 0);
  const arch = new T.Mesh(new T.PlaneGeometry(0.07, 0.1), m); arch.position.set(0.0, -0.0, 0);
  const inner = new T.Group(); inner.add(heel, ballM, arch);
  inner.rotation.x = -Math.PI / 2; // plane z -> world -z is "toes": local y=-0.06 (ball) maps to -z (forward)
  inner.rotation.z = 0;
  g.add(inner);
  g.rotation.y = (yawDeg * Math.PI) / 180;
  g.position.y = 0.02;
  if (label) { const l = makeLabel(label, { size: 0.2, bg: right ? 'rgba(30,90,170,.92)' : 'rgba(190,100,20,.92)' }); l.position.set(0, 0.42, 0); g.userData.label = l; }
  return g;
}

export function markProp(m) {
  const g = new T.Group();
  if (m.t === 'bag') { const b = makeBag(m.h || 1.1, m.c); b.position.set(m.x, m.y ?? 0.8, m.z); g.add(b); }
  else if (m.t === 'cone') { const c = makeCone(m.c); c.position.set(m.x, 0, m.z); g.add(c); if (m.label) { const l = makeLabel(m.label, { size: 0.3 }); l.position.set(m.x, 0.5, m.z); g.add(l); } }
  else if (m.t === 'mat') {
    const p = new T.Mesh(new T.BoxGeometry(m.x1 - m.x0, 0.02, m.z1 - m.z0), new T.MeshStandardMaterial({ color: m.c || '#2b6cb0', roughness: 0.8 })); p.position.set((m.x0 + m.x1) / 2, 0.012, (m.z0 + m.z1) / 2); p.receiveShadow = true; g.add(p);
    if (m.label) { const l = makeLabel(m.label, { size: 0.36 }); l.position.set((m.x0 + m.x1) / 2, 0.4, (m.z0 + m.z1) / 2); g.add(l); }
  } else if (m.t === 'rope') { // a rope laid on the floor as a line, or a high rope for bob-and-weave drills at height m.y
    const a = new T.Vector3(m.x0, m.y ?? 0.02, m.z0), b = new T.Vector3(m.x1, m.y ?? 0.02, m.z1), L = a.distanceTo(b);
    const r = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, L, 8), new T.MeshStandardMaterial({ color: m.c || '#ffd23f', roughness: 0.5 }));
    r.position.copy(a).add(b).multiplyScalar(0.5); r.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(r);
    for (const e of [a, b]) { const post = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, e.y, 8), new T.MeshStandardMaterial({ color: '#8c949a' })); post.position.set(e.x, e.y / 2, e.z); if (e.y > 0.1) g.add(post); }
    if (m.label) { const l = makeLabel(m.label, { size: 0.32 }); l.position.set((m.x0 + m.x1) / 2, (m.y ?? 0.02) + 0.35, (m.z0 + m.z1) / 2); g.add(l); }
  }
  return g;
}

// a 3D curved path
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
    case 'bag': case 'cone': case 'mat': case 'rope': return markProp(m);
    default: return new T.Group();
  }
}
