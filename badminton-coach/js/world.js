// The hall: floor, court markings, net, lights, plus helpers for labels, zones, arrows and the shuttle.
/* global THREE */
import { procTextures, makeTrees, scatter, makeGrass, makeSkyline, makeFence, makeHallDetails, mergeGeos, placed, boxGeo } from './scenery.js';
const T = THREE;

// Court geometry in metres. x runs across the court (right of the near player = +x); z runs along it, net at z = 0.
export const COURT = {
  halfW: 3.05,        // doubles side line
  halfL: 6.7,         // back boundary line
  singlesHalfW: 2.59, // singles side line (0.46 m inside)
  shortSvc: 1.98,     // short service line, from the net
  doublesLongSvc: 5.94, // doubles long service line: 0.76 m inside the back line
  netH: 1.55,
};

// A text pill that always faces the camera. opt.size is its height in metres; opt.minPx is the smallest height it may have
// on screen (layoutLabels grows it when the camera is far away), opt.prio orders it in the overlap pass (higher stays put).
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

function netTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 512, 128);
  x.strokeStyle = 'rgba(20,30,28,.75)';
  x.lineWidth = 2;
  for (let i = 0; i <= 512; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.stroke(); }
  for (let j = 0; j <= 128; j += 8) { x.beginPath(); x.moveTo(0, j); x.lineTo(512, j); x.stroke(); }
  const t = new T.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

// Build the venue. kind: 'indoor' (sports hall, default) or 'outdoor' (courtyard under open sky).
// Returns { group, floor, lights } where floor is the mesh a reflection pass should use and lights are fixture / sun positions for light shafts.
export function buildHall(scene, kind = 'indoor') {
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
  const W = COURT.halfW, L = COURT.halfL, S = COURT.singlesHalfW, SS = COURT.shortSvc, DL = COURT.doublesLongSvc;
  const update = [];
  let floor, lights = [];

  if (kind === 'indoor') {
    floor = flat(40, 44, pbr(tex.wood({ size: 512, planks: 12, len: 2 }), 40 / 1.8, 44 / 1.8, { normalScale: new T.Vector2(0.6, 0.6) }), 0);
    flat(COURT.halfW * 2 + 3.2, COURT.halfL * 2 + 3.2, pbr(tex.rubber({ size: 256, color: [34, 92, 78], rough: 0.6 }), 6.2 / 1.5, 16.6 / 1.5), 0.002);
    flat(COURT.halfW * 2, COURT.halfL * 2, pbr(tex.court({ size: 256 }), 6.1 / 1.5, 13.4 / 1.5, { normalScale: new T.Vector2(0.5, 0.5) }), 0.004);
  } else {
    floor = flat(20, 30, pbr(tex.concrete({ size: 256, color: [150, 152, 148], joints: 2 }), 20 / 4, 30 / 4), 0);
    flat(COURT.halfW * 2 + 3.2, COURT.halfL * 2 + 3.2, pbr(tex.court({ size: 256, color: [38, 98, 82], rough: 0.58 }), 6.2 / 1.5, 16.6 / 1.5), 0.002);
    flat(COURT.halfW * 2, COURT.halfL * 2, pbr(tex.court({ size: 256, color: [58, 146, 116] }), 6.1 / 1.5, 13.4 / 1.5, { normalScale: new T.Vector2(0.5, 0.5) }), 0.004);
  }
  floor.receiveShadow = true;

  // lines
  const lineMat = new T.MeshBasicMaterial({ color: '#ffffff' });
  const lw = 0.04;
  const lines = new T.Group(); group.add(lines);
  const line = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0) + lw;
    const m = new T.Mesh(new T.PlaneGeometry(lw, len), lineMat);
    // the plane's long axis is local y; after the -90 degree tilt it runs along z. Lines along x get a quarter turn first.
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    m.rotation.set(-Math.PI / 2, 0, alongX ? Math.PI / 2 : 0);
    m.position.set((x0 + x1) / 2, 0.007, (z0 + z1) / 2);
    lines.add(m);
  };
  line(-W, -L, W, -L); line(-W, L, W, L);
  line(-W, -L, -W, L); line(W, -L, W, L);
  line(-S, -L, -S, L); line(S, -L, S, L);
  line(-W, -SS, W, -SS); line(-W, SS, W, SS);
  line(0, -L, 0, -SS); line(0, SS, 0, L);
  line(-W, -DL, W, -DL); line(-W, DL, W, DL);

  // net
  const net = new T.Group(); group.add(net);
  const postM = new T.MeshStandardMaterial({ color: '#2b3a42', roughness: 0.5, metalness: 0.4 });
  for (const s of [-1, 1]) {
    const post = new T.Mesh(new T.CylinderGeometry(0.03, 0.035, COURT.netH, 12), postM);
    post.position.set(s * (W + 0.02), COURT.netH / 2, 0); post.castShadow = true; net.add(post);
    const foot = new T.Mesh(new T.CylinderGeometry(0.16, 0.18, 0.04, 16), postM);
    foot.position.set(s * (W + 0.02), 0.02, 0); net.add(foot);
  }
  const mesh = new T.Mesh(new T.PlaneGeometry(W * 2, 0.76), new T.MeshBasicMaterial({ map: netTexture(), transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false }));
  mesh.position.set(0, COURT.netH - 0.38, 0); net.add(mesh);
  const tape = new T.Mesh(new T.BoxGeometry(W * 2, 0.07, 0.025), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }));
  tape.position.set(0, COURT.netH - 0.035, 0); tape.castShadow = true; net.add(tape);

  if (kind === 'indoor') {
    const HW = 13, HD = 17, HH = 10;
    // upper walls: plaster, with a soft darker band; roof deck above
    const wallMat = (w, h) => pbr(tex.concrete({ size: 256, color: [226, 224, 216], joints: 0 }), w / 8, h / 8, { normalScale: new T.Vector2(0.15, 0.15) });
    for (const zz of [-HD, HD]) plane(HW * 2, HH, wallMat(HW * 2, HH), 0, HH / 2, zz, 0, zz < 0 ? 0 : Math.PI);
    for (const xx of [-HW, HW]) plane(HD * 2, HH, wallMat(HD * 2, HH), xx, HH / 2, 0, 0, xx < 0 ? Math.PI / 2 : -Math.PI / 2);
    plane(HW * 2, HD * 2, pbr(tex.concrete({ size: 256, color: [120, 124, 128], joints: 4 }), HW * 2 / 4, HD * 2 / 4), 0, HH, 0, Math.PI / 2);
    // padded wainscot panels (2.2 m) + trim, pilasters
    const panels = [], trims = [], pil = [];
    const wall = (len, place) => {
      const n = Math.round(len / 1.25), pw = len / n;
      for (let i = 0; i < n; i++) panels.push(place(-len / 2 + (i + 0.5) * pw, pw - 0.04));
    };
    const along = (cx, cz, ry, len) => wall(len, (o, w) => {
      const c = Math.cos(ry), s = Math.sin(ry);
      return placed(boxGeo(w, 2.1, 0.07, 1.5), cx + o * c, 1.15, cz - o * s, 0, ry, 0);
    });
    along(0, -HD + 0.04, 0, HW * 2); along(0, HD - 0.04, 0, HW * 2);
    along(-HW + 0.04, 0, Math.PI / 2, HD * 2); along(HW - 0.04, 0, Math.PI / 2, HD * 2);
    for (const [cx, cz, ry, len] of [[0, -HD + 0.07, 0, HW * 2], [0, HD - 0.07, 0, HW * 2], [-HW + 0.07, 0, Math.PI / 2, HD * 2], [HW - 0.07, 0, Math.PI / 2, HD * 2]]) {
      trims.push(placed(boxGeo(len, 0.08, 0.12, 1.5), cx, 2.24, cz, 0, ry, 0));
      trims.push(placed(boxGeo(len, 0.16, 0.1, 1.5), cx, 0.08, cz, 0, ry, 0));
    }
    for (let i = 0; i <= 4; i++) for (const zz of [-HD, HD]) pil.push(placed(boxGeo(0.45, HH, 0.3, 3), -HW + 0.5 + i * (HW * 2 - 1) / 4, HH / 2, zz + (zz < 0 ? 0.15 : -0.15)));
    for (let i = 0; i <= 6; i++) for (const xx of [-HW, HW]) pil.push(placed(boxGeo(0.3, HH, 0.45, 3), xx + (xx < 0 ? 0.15 : -0.15), HH / 2, -HD + 0.5 + i * (HD * 2 - 1) / 6));
    const padTex = tex.rubber({ size: 128, color: [255, 255, 255], rough: 0.7 });
    for (const k of [padTex.map, padTex.roughnessMap, padTex.normalMap]) k.repeat.set(1, 1);
    const padM = new T.Mesh(mergeGeos(panels), new T.MeshStandardMaterial({ color: '#2d6e66', map: padTex.map, roughnessMap: padTex.roughnessMap, normalMap: padTex.normalMap, roughness: 1 }));
    padM.receiveShadow = true; group.add(padM);
    const trimM = new T.Mesh(mergeGeos(trims), new T.MeshStandardMaterial({ color: '#c9a36b', roughness: 0.45 })); trimM.receiveShadow = true; group.add(trimM);
    const pilM = new T.Mesh(mergeGeos(pil), new T.MeshStandardMaterial({ color: '#c9cbc5', roughness: 0.9 })); pilM.receiveShadow = true; group.add(pilM);
    // far-end details: doors, exit sign, scoreboard, banner
    const doors = [placed(boxGeo(2.4, 2.5, 0.08, 1), -7, 1.25, -HD + 0.14), placed(boxGeo(2.4, 2.5, 0.08, 1), 7, 1.25, HD - 0.14)];
    const dm = new T.Mesh(mergeGeos(doors), new T.MeshStandardMaterial({ color: '#8f989c', roughness: 0.4, metalness: 0.5 })); group.add(dm);
    const exitM = new T.MeshBasicMaterial({ color: new T.Color(0.2, 1.6, 0.5) });
    const ex1 = new T.Mesh(new T.BoxGeometry(0.7, 0.22, 0.06), exitM); ex1.position.set(-7, 2.9, -HD + 0.16); group.add(ex1);
    const ex2 = ex1.clone(); ex2.position.set(7, 2.9, HD - 0.16); group.add(ex2);
    const sb = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#101418'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#ffb341'; x.font = '700 64px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('21 : 19', 128, 52); return new T.CanvasTexture(c); })();
    const board = new T.Mesh(new T.PlaneGeometry(2.6, 0.98), new T.MeshBasicMaterial({ map: sb, color: new T.Color(1.3, 1.3, 1.3) })); board.position.set(0, 5.2, -HD + 0.05); group.add(board);
    const bnr = new T.Mesh(new T.PlaneGeometry(6, 1.4), new T.MeshStandardMaterial({ color: '#1f5d73', roughness: 0.9, side: T.DoubleSide })); bnr.position.set(0, 4.0, HD - 0.05); bnr.rotation.y = Math.PI; group.add(bnr);

    const det = makeHallDetails({ width: HW * 2, depth: HD * 2, height: HH, kind: 'indoor', seed: 4 });
    group.add(det);
    lights = det.userData.lights;
    group.userData.windows = det.userData.windowPositions;
  } else {
    const hz = scene.background && scene.background.isColor ? '#' + scene.background.getHexString() : '#cfe7e4';
    const keep = { x0: -11.5, x1: 11.5, z0: -16.5, z1: 16.5 };
    const grass = makeGrass({ exclude: keep, area: { x0: -26, x1: 26, z0: -32, z1: 32 }, seed: 3 });
    group.add(grass); update.push(grass.userData.update);
    const fence = makeFence({ w: 21, d: 31, h: 2.8 }); group.add(fence);
    const out = { x0: -13, x1: 13, z0: -18, z1: 18 };
    const area = { x0: -34, x1: 34, z0: -42, z1: 42 };
    for (const [sp, n, sd, h] of [['broadleaf', 13, 11, [7, 10.5]], ['conifer', 8, 21, [8, 12]], ['palm', 3, 31, [6, 8]]]) {
      const tg = makeTrees({ species: sp, count: n, area, exclude: out, seed: sd, height: h });
      group.add(tg); update.push(tg.userData.update);
    }
    const bush = new T.IcosahedronGeometry(1, 2);
    for (let i = 0; i < bush.attributes.position.count; i++) { const p = bush.attributes.position, k = 0.85 + 0.3 * Math.abs(Math.sin(p.getX(i) * 7 + p.getZ(i) * 5)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k); }
    bush.computeVertexNormals();
    const gt = tex.grass({ size: 256 });
    const bm = scatter({ geometry: bush, material: new T.MeshStandardMaterial({ map: gt.map, normalMap: gt.normalMap, roughnessMap: gt.roughnessMap, color: '#7a9a60', roughness: 1 }), count: 26, area: { x0: -16, x1: 16, z0: -22, z1: 22 }, exclude: { x0: -11.4, x1: 11.4, z0: -16.4, z1: 16.4 }, seed: 9, scale: [0.45, 1.1], y: 0.3, colorJitter: 0.4, castShadow: true });
    group.add(bm);
    group.add(makeSkyline({ haze: hz, radius: 80, seed: 5 }));
    group.add(makeHallDetails({ kind: 'outdoor', seed: 6, windows: false, bleachers: false, rafters: false, fixtures: false }));
    lights = [[15, 33, 21]];
  }

  group.userData.update = (t) => { for (const f of update) f(t); };
  return { group, floor, lights };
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

// ---- shuttlecock
export function makeShuttle() {
  const g = new T.Group();
  const cork = new T.Mesh(new T.SphereGeometry(0.034, 14, 10), new T.MeshStandardMaterial({ color: '#f1d9a8', roughness: 0.5 }));
  cork.castShadow = true;
  const skirt = new T.Mesh(new T.CylinderGeometry(0.075, 0.022, 0.08, 16, 1, true), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, side: T.DoubleSide, transparent: true, opacity: 0.96 }));
  skirt.position.y = -0.055; skirt.castShadow = true;
  const ring = new T.Mesh(new T.TorusGeometry(0.075, 0.004, 6, 20), new T.MeshStandardMaterial({ color: '#d9d9d9' }));
  ring.rotation.x = Math.PI / 2; ring.position.y = -0.095;
  g.add(cork, skirt, ring);
  g.scale.setScalar(1.7);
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
    // at half the length of the path (not on its end point, where a player usually stands)
    let total = 0; for (let i = 1; i < n; i++) total += pts[i].distanceTo(pts[i - 1]);
    let left = total / 2, mid = pts[0].clone();
    for (let i = 1; i < n; i++) { const seg = pts[i].distanceTo(pts[i - 1]); if (left <= seg) { mid = pts[i - 1].clone().lerp(pts[i], seg ? left / seg : 0); break; } left -= seg; }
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
