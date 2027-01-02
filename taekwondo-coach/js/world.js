// The venues (dojang, yard, living-room corner), plus helpers for labels, floor marks, footprints and props.
/* global THREE */
import { makeShield, makePad, makeCone, makeBag } from './rig.js';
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

// Training area: the dojang (indoor), the yard (outdoor courtyard) and a small living-room corner. The kid trains around the origin facing -z.
export const AREA = { dojang: { hw: 8, hd: 10, h: 4.8 }, yard: { hw: 7, hd: 9, h: 99 }, room: { hw: 2.7, hd: 3.4, h: 2.6 } };

function koreanFlag() {
  const c = document.createElement('canvas'); c.width = 384; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#f7f7f2'; x.fillRect(0, 0, 384, 256);
  const cx = 192, cy = 128, r = 56;
  x.fillStyle = '#cd2e3a'; x.beginPath(); x.arc(cx, cy, r, Math.PI, 0); x.fill();
  x.fillStyle = '#0047a0'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI); x.fill();
  x.fillStyle = '#cd2e3a'; x.beginPath(); x.arc(cx + r / 2, cy, r / 2, Math.PI, 0); x.fill();
  x.fillStyle = '#0047a0'; x.beginPath(); x.arc(cx - r / 2, cy, r / 2, 0, Math.PI); x.fill();
  x.fillStyle = '#111';
  const tri = (px, py, ang, lines) => { x.save(); x.translate(px, py); x.rotate(ang); lines.forEach((broken, i) => { const yy = (i - 1) * 11; if (broken) { x.fillRect(-26, yy - 3, 22, 6); x.fillRect(4, yy - 3, 22, 6); } else x.fillRect(-26, yy - 3, 52, 6); }); x.restore(); };
  const a = Math.atan2(256, 384);
  tri(60, 40, -a, [0, 0, 0]); tri(324, 40, a, [1, 0, 1]); tri(60, 216, a, [0, 1, 0]); tri(324, 216, -a, [1, 1, 1]);
  const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
}
function bannerTex(text) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#12306b'; x.fillRect(0, 0, 768, 128);
  x.fillStyle = '#ffffff'; x.font = '800 70px "Trebuchet MS", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 384, 68);
  x.fillStyle = '#cd2e3a'; x.fillRect(0, 108, 768, 12);
  return new T.CanvasTexture(c);
}
function seams(group, x0, x1, z0, z1, y, step = 1, color = '#0b1630', opacity = 0.35) {
  const pts = [];
  for (let x = x0; x <= x1 + 1e-6; x += step) pts.push(x, y, z0, x, y, z1);
  for (let z = z0; z <= z1 + 1e-6; z += step) pts.push(x0, y, z, x1, y, z);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  group.add(new T.LineSegments(g, new T.LineBasicMaterial({ color, transparent: true, opacity })));
}

// kind: 'dojang' | 'yard' | 'room'. Returns { group, floor, lights, ceiling: [objects to hide from above], height }.
export function buildVenue(scene, kind = 'dojang') {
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
  const update = [];
  const ceiling = [];
  let floor, lights = [], height = AREA[kind].h;
  const A = AREA[kind], HW = A.hw, HD = A.hd, HH = A.h;
  const tiles = (w, d, col1, col2, inner) => {
    flat(w, d, pbr(tex.rubber({ size: 256, color: col1, rough: 0.55 }), w / 1.2, d / 1.2), 0.003);
    flat(inner, inner, pbr(tex.rubber({ size: 256, color: col2, rough: 0.55 }), inner / 1.2, inner / 1.2), 0.005);
    seams(group, -w / 2, w / 2, -d / 2, d / 2, 0.0065, 1, '#0a1226', 0.4);
  };

  if (kind === 'dojang') {
    floor = flat(HW * 2, HD * 2, pbr(tex.wood({ size: 512, planks: 12, len: 2, color: [190, 150, 105] }), HW * 2 / 1.8, HD * 2 / 1.8, { normalScale: new T.Vector2(0.6, 0.6) }), 0);
    tiles(8, 8, [36, 76, 150], [190, 58, 50], 6);
    const wallM = (w, h) => pbr(tex.concrete({ size: 256, color: [232, 230, 222], joints: 0 }), w / 8, h / 8, { normalScale: new T.Vector2(0.15, 0.15) });
    for (const zz of [-HD, HD]) plane(HW * 2, HH, wallM(HW * 2, HH), 0, HH / 2, zz, 0, zz < 0 ? 0 : Math.PI);
    for (const xx of [-HW, HW]) plane(HD * 2, HH, wallM(HD * 2, HH), xx, HH / 2, 0, 0, xx < 0 ? Math.PI / 2 : -Math.PI / 2);
    ceiling.push(plane(HW * 2, HD * 2, pbr(tex.concrete({ size: 256, color: [214, 214, 210], joints: 0 }), 4, 4), 0, HH, 0, Math.PI / 2));
    // padded lower wall panels in dojang blue, wooden trim
    const panels = [], trims = [];
    const along = (cx, cz, ry, len) => { const n = Math.round(len / 1.25), pw = len / n; for (let i = 0; i < n; i++) { const o = -len / 2 + (i + 0.5) * pw; panels.push(placed(boxGeo(pw - 0.04, 1.2, 0.07, 1.5), cx + o * Math.cos(ry), 0.65, cz - o * Math.sin(ry), 0, ry, 0)); } trims.push(placed(boxGeo(len, 0.07, 0.1, 1.5), cx, 1.28, cz, 0, ry, 0)); };
    along(0, HD - 0.04, 0, HW * 2); along(-HW + 0.04, 0, Math.PI / 2, HD * 2); along(HW - 0.04, 0, Math.PI / 2, HD * 2); along(0, -HD + 0.04, 0, HW * 2);
    const padT = tex.rubber({ size: 128, color: [255, 255, 255], rough: 0.7 });
    for (const k of [padT.map, padT.roughnessMap, padT.normalMap]) k.repeat.set(1, 1);
    const pm = new T.Mesh(mergeGeos(panels), new T.MeshStandardMaterial({ color: '#2a4f9a', map: padT.map, roughnessMap: padT.roughnessMap, normalMap: padT.normalMap, roughness: 1 })); pm.receiveShadow = true; group.add(pm);
    group.add(new T.Mesh(mergeGeos(trims), new T.MeshStandardMaterial({ color: '#c9a36b', roughness: 0.45 })));
    // mirror wall on the left, flag and banner on the far wall
    const mir = new T.Mesh(new T.PlaneGeometry(HD * 1.5, 2.3), new T.MeshStandardMaterial({ color: '#bcd6e0', roughness: 0.04, metalness: 0.9, envMapIntensity: 1.2 }));
    mir.position.set(-HW + 0.03, 2.35, 0); mir.rotation.y = Math.PI / 2; group.add(mir);
    const frame = new T.Mesh(new T.BoxGeometry(0.06, 2.4, HD * 1.5 + 0.1), new T.MeshStandardMaterial({ color: '#2b2f33', roughness: 0.5 })); frame.position.set(-HW + 0.02, 2.35, 0); group.add(frame);
    const flag = new T.Mesh(new T.PlaneGeometry(2.6, 1.73), new T.MeshBasicMaterial({ map: koreanFlag() })); flag.position.set(-2.4, 3.1, -HD + 0.05); group.add(flag);
    const ban = new T.Mesh(new T.PlaneGeometry(5.2, 0.87), new T.MeshBasicMaterial({ map: bannerTex('TAEKWONDO DOJANG') })); ban.position.set(2.2, 3.2, -HD + 0.05); group.add(ban);
    // props: shield rack and a heavy bag in the corner
    const rack = new T.Mesh(new T.BoxGeometry(1.8, 0.05, 0.4), new T.MeshStandardMaterial({ color: '#6b4a2e', roughness: 0.6 })); rack.position.set(5.2, 0.9, -HD + 0.35); group.add(rack);
    [['#2a64b8', -0.55], ['#d94a3a', 0], ['#2a64b8', 0.55]].forEach(([c, dx]) => { const sh = makeShield(c); sh.position.set(5.2 + dx, 1.25, -HD + 0.33); sh.rotation.y = Math.PI; sh.scale.setScalar(0.9); group.add(sh); });
    const bag = makeBag('#b03a2e'); bag.position.set(-6.2, 2.4, -HD + 1.4); group.add(bag);
    const cap = makeHallDetails({ width: HW * 2, depth: HD * 2, height: HH, kind: 'indoor', seed: 4, windows: false, bleachers: false, props: false, fixtureZ: [-6, -2, 2, 6] });
    group.add(cap); ceiling.push(cap); lights = cap.userData.lights;
    const wl = makeHallDetails({ width: HW * 2, depth: HD * 2, height: HH, kind: 'indoor', seed: 4, rafters: false, fixtures: false, bleachers: false, props: false });
    group.add(wl);
  } else if (kind === 'yard') {
    floor = flat(HW * 2 + 6, HD * 2 + 6, pbr(tex.concrete({ size: 256, color: [150, 152, 148], joints: 2 }), (HW * 2 + 6) / 4, (HD * 2 + 6) / 4), 0);
    tiles(8, 8, [36, 76, 150], [190, 58, 50], 6);
    const keep = { x0: -HW - 3.2, x1: HW + 3.2, z0: -HD - 3.2, z1: HD + 3.2 };
    const grass = makeGrass({ exclude: keep, area: { x0: -26, x1: 26, z0: -32, z1: 32 }, seed: 3 });
    group.add(grass); update.push(grass.userData.update);
    group.add(makeFence({ w: HW * 2 + 6.4, d: HD * 2 + 6.4, h: 2.8 }));
    const out = { x0: keep.x0 - 1.8, x1: keep.x1 + 1.8, z0: keep.z0 - 1.8, z1: keep.z1 + 1.8 };
    const area = { x0: -34, x1: 34, z0: -42, z1: 42 };
    for (const [sp, n, sd, h] of [['broadleaf', 13, 11, [7, 10.5]], ['conifer', 8, 21, [8, 12]], ['palm', 3, 31, [6, 8]]]) {
      const tg = makeTrees({ species: sp, count: n, area, exclude: out, seed: sd, height: h });
      group.add(tg); update.push(tg.userData.update);
    }
    group.add(makeSkyline({ haze: '#cfe7e4', radius: 80, seed: 5 }));
    group.add(makeHallDetails({ kind: 'outdoor', seed: 6, windows: false, bleachers: false, rafters: false, fixtures: false, props: false }));
    lights = [[15, 33, 21]];
  } else {
    floor = flat(HW * 2, HD * 2, pbr(tex.wood({ size: 512, planks: 10, len: 2, color: [196, 160, 118] }), HW * 2 / 1.8, HD * 2 / 1.8, { normalScale: new T.Vector2(0.5, 0.5) }), 0);
    const wallM = (w, h) => pbr(tex.concrete({ size: 256, color: [238, 228, 210], joints: 0 }), w / 6, h / 6, { normalScale: new T.Vector2(0.1, 0.1) });
    for (const zz of [-HD, HD]) plane(HW * 2, HH, wallM(HW * 2, HH), 0, HH / 2, zz, 0, zz < 0 ? 0 : Math.PI);
    for (const xx of [-HW, HW]) plane(HD * 2, HH, wallM(HD * 2, HH), xx, HH / 2, 0, 0, xx < 0 ? Math.PI / 2 : -Math.PI / 2);
    ceiling.push(plane(HW * 2, HD * 2, new T.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.95 }), 0, HH, 0, Math.PI / 2));
    // a 2 m x 2 m mat as the safe training square, with a rug-free border
    flat(2.2, 2.2, pbr(tex.rubber({ size: 256, color: [36, 76, 150], rough: 0.6 }), 2, 2), 0.004);
    seams(group, -1.1, 1.1, -1.1, 1.1, 0.0065, 0.55, '#0a1226', 0.35);
    const sofaM = new T.MeshStandardMaterial({ color: '#8a6f5a', roughness: 0.9 });
    const sofa = [placed(boxGeo(0.9, 0.42, 2.0, 2), HW - 0.65, 0.21, 0.3), placed(boxGeo(0.3, 0.55, 2.0, 2), HW - 0.25, 0.55, 0.3)];
    const sm = new T.Mesh(mergeGeos(sofa), sofaM); sm.castShadow = true; sm.receiveShadow = true; group.add(sm);
    const shelf = new T.Mesh(mergeGeos([placed(boxGeo(1.6, 0.9, 0.4, 2), -HW + 0.9, 0.45, -HD + 0.25), placed(boxGeo(1.0, 0.5, 0.06, 1), -HW + 0.9, 1.3, -HD + 0.04)]), new T.MeshStandardMaterial({ color: '#4a3a30', roughness: 0.6 })); shelf.castShadow = true; group.add(shelf);
    const table = new T.Mesh(mergeGeos([placed(boxGeo(0.9, 0.04, 0.9, 1), -HW + 0.7, 0.42, 1.8), placed(boxGeo(0.06, 0.4, 0.06, 1), -HW + 0.35, 0.2, 1.45), placed(boxGeo(0.06, 0.4, 0.06, 1), -HW + 1.05, 0.2, 2.15)]), new T.MeshStandardMaterial({ color: '#c9a36b', roughness: 0.5 })); table.castShadow = true; group.add(table);
    const win = new T.Mesh(new T.PlaneGeometry(1.8, 1.3), new T.MeshBasicMaterial({ color: new T.Color(1.3, 1.45, 1.6) })); win.position.set(0.8, 1.5, -HD + 0.02); group.add(win);
    const wf = new T.Mesh(new T.BoxGeometry(1.9, 1.4, 0.04), new T.MeshStandardMaterial({ color: '#f4f4f0' })); wf.position.set(0.8, 1.5, -HD + 0.0); group.add(wf);
    const lamp = new T.Mesh(new T.SphereGeometry(0.2, 16, 10), new T.MeshBasicMaterial({ color: new T.Color(2.2, 2.0, 1.7) })); lamp.position.set(0, HH - 0.2, 0); group.add(lamp); ceiling.push(lamp);
    lights = [[0, HH - 0.3, 0]];
  }
  group.userData.update = (t) => { for (const f of update) f(t); };
  return { group, floor, lights, ceiling, height, kind };
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#ffffff', '#9cc3b2', 0.75));
  const sun = new T.DirectionalLight('#fff6e8', 0.9);
  sun.position.set(5, 11, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -7; c.right = 7; c.top = 7; c.bottom = -7; c.near = 1; c.far = 30;
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 3;
  scene.add(sun);
  return sun;
}

// ---- props placed in the world by a lesson: { t: 'cone' | 'bag' | 'shield' | 'pad' | 'mat', x, z, y?, face?, c? }
export function buildProp(m) {
  let o;
  if (m.t === 'cone') o = makeCone(m.c || '#ff7a1a');
  else if (m.t === 'bag') { o = makeBag(m.c || '#b03a2e'); o.position.y = m.y ?? 0.62; }
  else if (m.t === 'shield') { o = makeShield(m.c || '#2a64b8'); o.position.y = m.y ?? 0.9; }
  else if (m.t === 'pad') { o = makePad(m.c || '#d94a3a'); o.position.y = m.y ?? 0.9; }
  else if (m.t === 'mat') {
    o = new T.Mesh(new T.PlaneGeometry(m.w || 1, m.d || 1), new T.MeshStandardMaterial({ color: m.c || '#2c5aa8', roughness: 0.7 }));
    o.rotation.x = -Math.PI / 2; o.position.y = 0.012;
  } else return new T.Group();
  const g = new T.Group(); g.add(o);
  g.position.set(m.x, 0, m.z); g.rotation.y = (m.face || 0) * Math.PI / 180;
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


// a footprint on the floor: blue = right foot, orange = left foot. yaw: degrees, 0 = toes point away from you (-z), + = toes to the left.
export function markFoot(m) {
  const g = new T.Group();
  const right = m.side === 'R';
  const col = parseColor(right ? '#2f7de1' : '#f08a24');
  const mt = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: m.o ?? 0.88, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const foot = new T.Group();
  const sole = new T.Mesh(new T.CircleGeometry(1, 20), mt); sole.scale.set(0.05, 0.1, 1); sole.position.y = -0.03; foot.add(sole);
  const ball = new T.Mesh(new T.CircleGeometry(1, 20), mt); ball.scale.set(0.058, 0.055, 1); ball.position.y = 0.06; foot.add(ball);
  const heel = new T.Mesh(new T.CircleGeometry(1, 16), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); heel.scale.set(0.03, 0.03, 1); heel.position.y = -0.1; foot.add(heel);
  foot.rotation.set(-Math.PI / 2, 0, (m.yaw || 0) * Math.PI / 180);
  foot.position.set(m.x, 0.016, m.z);
  g.add(foot);
  if (m.n !== undefined) {
    const lab = makeLabel(String(m.n), { size: m.ls || 0.26, bg: right ? 'rgba(30,90,170,.94)' : 'rgba(190,100,20,.94)' });
    lab.position.set(m.x + (right ? 0.07 : -0.07), m.ly ?? 0.3, m.z); g.add(lab);
  }
  return g;
}
// a vertical guide line (for "knee over toes", "chin up" ...) from the floor at (x, z) up to height h
export function markPlumb(m) {
  const g = new T.Group();
  const col = parseColor(m.c || '#ffd23f');
  const line = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, m.h || 0.6, 6), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, depthWrite: false }));
  line.position.set(m.x, (m.h || 0.6) / 2 + (m.y0 || 0), m.z); g.add(line);
  const dot = new T.Mesh(new T.SphereGeometry(0.03, 10, 8), new T.MeshBasicMaterial({ color: col, depthTest: false })); dot.position.set(m.x, (m.y0 || 0) + (m.h || 0.6), m.z); dot.renderOrder = 18; g.add(dot);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.22 }); l.position.set(m.x, (m.y0 || 0) + (m.h || 0.6) + 0.18, m.z); g.add(l); }
  return g;
}
// a glowing target spot in the air (where the kick or punch lands)
export function markSpot(m) {
  const g = new T.Group();
  const r = m.r || 0.09;
  const col = parseColor(m.c || '#ffd23f');
  const s = new T.Mesh(new T.SphereGeometry(r, 16, 12), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7, depthTest: false }));
  s.position.set(m.x, m.y, m.z); s.renderOrder = 17; g.add(s);
  const ring = new T.Mesh(new T.TorusGeometry(r * 1.5, 0.008, 6, 24), new T.MeshBasicMaterial({ color: '#ffffff', depthTest: false })); ring.position.copy(s.position); ring.renderOrder = 17; g.add(ring);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.24 }); l.position.set(m.x, m.y + 0.22, m.z); g.add(l); }
  return g;
}

export function buildMark(m) {
  switch (m.t) {
    case 'zone': return markZone(m);
    case 'disc': return markDisc(m);
    case 'label': return markLabel(m);
    case 'arrow': return markArrow(m);
    case 'ring': return markRing(m);
    case 'foot': return markFoot(m);
    case 'plumb': return markPlumb(m);
    case 'spot': return markSpot(m);
    default: return new T.Group();
  }
}
