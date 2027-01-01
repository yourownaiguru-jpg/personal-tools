// The music corner: a warm room with a wood floor, a rug, a window with light shafts, shelves, a plant and a music stand.
// Also the label, mark and arrow helpers the 3D lessons use.
/* global THREE */
import { procTextures, mergeGeos, placed, boxGeo } from './scenery.js';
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


// Build the venue. kind: 'room' (a home music corner) or 'small' (a flat: a mat and a folding stool in a small space).
// Returns { group, floor, lights, ceilY }: floor is the mesh the reflection pass uses, lights are the window light shafts.
export function buildRoom(scene, kind = 'room') {
  const group = new T.Group();
  group.name = 'room-' + kind;
  scene.add(group);
  const tex = procTextures();
  const small = kind === 'small';
  const HW = small ? 1.55 : 2.7, HD = small ? 1.9 : 3.0, HH = small ? 2.45 : 2.75;
  const pbr = (t, rx, ry, extra = {}) => {
    for (const k of [t.map, t.roughnessMap, t.normalMap]) k.repeat.set(rx, ry);
    return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1, ...extra });
  };
  const plane = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; group.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, ry = 0, cast = true) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = cast; m.receiveShadow = true; group.add(m); return m; };
  const std = (c, r = 0.7, mt = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: mt });

  // floor, walls, ceiling
  const floor = plane(HW * 2, HD * 2, pbr(tex.wood({ size: 512, planks: 10, len: 2, color: [168, 120, 78], seed: 5 }), HW * 2 / 1.6, HD * 2 / 1.6, { normalScale: new T.Vector2(0.5, 0.5) }), 0, 0, 0, -Math.PI / 2);
  const wallM = (w, h) => pbr(tex.concrete({ size: 256, color: [236, 226, 208], joints: 0 }), w / 3, h / 3, { normalScale: new T.Vector2(0.12, 0.12), color: new T.Color(1.55, 1.5, 1.4) });
  plane(HW * 2, HH, wallM(HW * 2, HH), 0, HH / 2, -HD, 0, 0);          // front wall (faces +z)
  plane(HW * 2, HH, wallM(HW * 2, HH), 0, HH / 2, HD, 0, Math.PI);     // back wall (faces -z)
  plane(HD * 2, HH, wallM(HD * 2, HH), -HW, HH / 2, 0, 0, Math.PI / 2);  // left wall
  plane(HD * 2, HH, wallM(HD * 2, HH), HW, HH / 2, 0, 0, -Math.PI / 2);  // right wall
  plane(HW * 2, HD * 2, std('#f3eee4', 0.95), 0, HH, 0, Math.PI / 2);   // ceiling (hidden in the top view)
  // skirting boards and a picture rail
  const trimM = std('#f6f1e6', 0.6);
  box(HW * 2, 0.1, 0.02, trimM, 0, 0.05, -HD + 0.01, 0, false); box(HW * 2, 0.1, 0.02, trimM, 0, 0.05, HD - 0.01, 0, false);
  box(0.02, 0.1, HD * 2, trimM, -HW + 0.01, 0.05, 0, 0, false); box(0.02, 0.1, HD * 2, trimM, HW - 0.01, 0.05, 0, 0, false);

  // rug under the music corner
  const rugT = tex.rubber({ size: 256, color: [150, 70, 54], rough: 0.95 });
  const rug = plane(small ? 1.9 : 2.7, small ? 1.6 : 2.0, pbr(rugT, small ? 2.2 : 3, 2.4, { color: '#d98a6a' }), 0, 0.006, -0.2, -Math.PI / 2);
  rug.receiveShadow = true;
  const rugB = plane((small ? 1.9 : 2.7) - 0.28, (small ? 1.6 : 2.0) - 0.28, new T.MeshStandardMaterial({ color: '#f1e3c8', roughness: 1 }), 0, 0.007, -0.2, -Math.PI / 2);
  rugB.material.polygonOffset = true; rugB.material.polygonOffsetFactor = -1;

  // window on the left wall (with a bright pane, frame, curtains)
  const wy = 1.45, wz = small ? -0.5 : -0.8, ww = small ? 1.1 : 1.5, wh = 1.3;
  const sky = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#cfe6f7'); g.addColorStop(1, '#fff8e6'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); return new T.CanvasTexture(c); })();
  const pane = new T.Mesh(new T.PlaneGeometry(ww, wh), new T.MeshBasicMaterial({ map: sky, color: new T.Color(1.5, 1.5, 1.5), side: T.DoubleSide }));
  pane.position.set(-HW + 0.01, wy, wz); pane.rotation.y = Math.PI / 2; group.add(pane);
  const frameM = std('#ffffff', 0.5);
  box(0.06, 0.06, ww + 0.1, frameM, -HW + 0.03, wy + wh / 2, wz, 0, false); box(0.06, 0.06, ww + 0.1, frameM, -HW + 0.03, wy - wh / 2, wz, 0, false);
  box(0.06, wh, 0.05, frameM, -HW + 0.03, wy, wz, 0, false); box(0.05, 0.05, ww, frameM, -HW + 0.03, wy, wz, 0, false);
  box(0.06, wh, 0.05, frameM, -HW + 0.03, wy, wz - ww / 2, 0, false); box(0.06, wh, 0.05, frameM, -HW + 0.03, wy, wz + ww / 2, 0, false);
  const curt = std('#e8b94a', 0.95);
  box(0.04, wh + 0.5, 0.32, curt, -HW + 0.07, wy + 0.1, wz - ww / 2 - 0.2, 0, false); box(0.04, wh + 0.5, 0.32, curt, -HW + 0.07, wy + 0.1, wz + ww / 2 + 0.2, 0, false);
  box(0.03, 0.03, ww + 0.9, std('#7a5a3a', 0.5), -HW + 0.07, wy + wh / 2 + 0.28, wz, 0, false);

  // the guitar stool is added by the viewer (its height follows the child). Furniture:
  if (!small) {
    // bookshelf on the right wall, with books
    const wood = std('#8a5a38', 0.6);
    const sx = HW - 0.2, sz = -1.3;
    box(0.34, 1.9, 1.3, wood, sx, 0.95, sz);
    const colors = ['#c0412f', '#2f6fa3', '#e0a43a', '#3d8a63', '#7a4f9b', '#d9d2c0'];
    for (let r = 0; r < 4; r++) {
      box(0.36, 0.03, 1.28, std('#6d4527', 0.6), sx, 0.3 + r * 0.45, sz, 0, false);
      let z0 = sz - 0.58;
      for (let i = 0; i < 9; i++) { const w = 0.05 + ((i * 7 + r * 3) % 5) * 0.012, h = 0.24 + ((i * 5 + r) % 4) * 0.03; box(0.22, h, w, std(colors[(i + r) % colors.length], 0.7), sx - 0.02, 0.315 + r * 0.45 + h / 2, z0 + w / 2, 0, false); z0 += w + 0.01; }
    }
    // plant
    const pot = new T.Mesh(new T.CylinderGeometry(0.15, 0.11, 0.3, 16), std('#b5583a', 0.8)); pot.position.set(-HW + 0.4, 0.15, 1.8); pot.castShadow = true; group.add(pot);
    const leafM = std('#3f8a4f', 0.75);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const leaf = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), leafM); leaf.scale.set(0.5, 1.5, 0.3); leaf.position.set(-HW + 0.4 + Math.cos(a) * 0.12, 0.62 + (i % 3) * 0.08, 1.8 + Math.sin(a) * 0.12); leaf.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5); leaf.castShadow = true; group.add(leaf); }
    // a guitar case leaning on the back wall, and a framed poster
    box(0.42, 1.0, 0.12, std('#2b2b30', 0.7), 1.4, 0.5, HD - 0.15, 0.1);
    box(0.34, 0.9, 0.02, std('#3d3d44', 0.5), 1.4, 0.5, HD - 0.215, 0.1, false);
    const post = box(0.9, 0.62, 0.025, std('#fffdf6', 0.6), 0.0, 1.55, -HD + 0.02, 0, false);
    box(0.7, 0.42, 0.01, std('#e5a63c', 0.7), 0.0, 1.55, -HD + 0.04, 0, false);
    const cushion = box(0.4, 0.12, 0.4, std('#2f6fa3', 0.9), 1.5, 0.06, 1.3, 0.4); cushion.scale.y = 1;
  } else {
    box(0.6, 0.04, 0.9, std('#4a8c8c', 0.9), 0.0, 0.02, 0.9, 0, false);       // a folded yoga mat
    box(0.26, 0.8, 0.1, std('#2b2b30', 0.7), 1.1, 0.4, HD - 0.12, 0.05);        // the guitar bag
    box(0.9, 0.62, 0.025, std('#fffdf6', 0.6), 0.0, 1.5, -HD + 0.02, 0, false);
  }
  // a music stand to the child's right
  const stand = new T.Group();
  const sm = std('#1d1f24', 0.4, 0.6);
  const pole = new T.Mesh(new T.CylinderGeometry(0.01, 0.012, 0.95, 8), sm); pole.position.y = 0.475; stand.add(pole);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const leg = new T.Mesh(new T.CylinderGeometry(0.007, 0.007, 0.34, 6), sm); leg.position.set(Math.cos(a) * 0.12, 0.08, Math.sin(a) * 0.12); leg.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15); stand.add(leg); }
  const desk = new T.Group(); desk.position.y = 0.98; desk.rotation.x = -0.25;
  const sheetT = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 192; const x = c.getContext('2d'); x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 256, 192); x.strokeStyle = '#222'; x.lineWidth = 1.5;
    for (let r = 0; r < 4; r++) for (let l = 0; l < 5; l++) { x.beginPath(); x.moveTo(16, 24 + r * 42 + l * 6); x.lineTo(240, 24 + r * 42 + l * 6); x.stroke(); }
    x.fillStyle = '#222'; for (let r = 0; r < 4; r++) for (let n = 0; n < 7; n++) { x.beginPath(); x.ellipse(30 + n * 30, 30 + r * 42 + ((n * 3 + r) % 5) * 3, 5, 3.6, -0.3, 0, 7); x.fill(); } return new T.CanvasTexture(c); })();
  const sheet = new T.Mesh(new T.PlaneGeometry(0.42, 0.31), new T.MeshStandardMaterial({ map: sheetT, roughness: 0.9, side: T.DoubleSide })); sheet.castShadow = true; desk.add(sheet);
  const lip = new T.Mesh(new T.BoxGeometry(0.44, 0.02, 0.03), sm); lip.position.set(0, -0.16, 0.012); desk.add(lip);
  stand.add(desk);
  stand.position.set(small ? -0.85 : -1.15, 0, small ? -0.9 : -1.2); stand.rotation.y = -0.8;
  group.add(stand);
  // ceiling light (a paper lantern)
  const lamp = new T.Mesh(new T.SphereGeometry(0.2, 18, 12), new T.MeshBasicMaterial({ color: new T.Color(1.8, 1.7, 1.45) })); lamp.position.set(0, HH - 0.3, -0.2); group.add(lamp);
  box(0.01, 0.3, 0.01, std('#333'), 0, HH - 0.15, -0.2, 0, false);

  const lights = [
    { from: [-HW + 0.05, wy + 0.1, wz], dir: [0.78, -0.62, 0.06], length: small ? 2.6 : 3.6, radius: small ? 0.5 : 0.6, color: '#ffeccb', intensity: 0.8 },
    { from: [-HW + 0.05, wy - 0.1, wz + 0.45], dir: [0.8, -0.58, 0.08], length: small ? 2.4 : 3.3, radius: 0.35, color: '#ffe3b4', intensity: 0.6 },
  ];
  group.userData.update = () => {};
  return { group, floor, lights, ceilY: HH - 0.05, kind };
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#fff6ea', '#b89478', 0.8));
  const sun = new T.DirectionalLight('#fff0d8', 0.95);
  sun.position.set(-2.8, 3.6, 1.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -2.4; c.right = 2.4; c.top = 2.4; c.bottom = -2.4; c.near = 0.5; c.far = 12;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.01;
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

export function buildMark(m) {
  switch (m.t) {
    case 'zone': return markZone(m);
    case 'disc': return markDisc(m);
    case 'label': return markLabel(m);
    case 'arrow': return markArrow(m);
    case 'ring': return markRing(m);
    default: return new T.Group();
  }
}
