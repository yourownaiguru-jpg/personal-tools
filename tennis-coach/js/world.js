// The court: ground, tennis lines, net, windscreens, lights, plus helpers for labels, zones, arrows and the ball.
/* global THREE */
import { procTextures, makeTrees, scatter, makeGrass, makeSkyline, makeFence, makeHallDetails, mergeGeos, placed, boxGeo } from './scenery.js';
const T = THREE;

// Court geometry in metres (ITF). x runs across the court (right of the near player = +x); z runs along it, net at z = 0.
export const COURT = {
  halfW: 5.485,        // doubles side line (10.97 m wide)
  halfL: 11.885,       // baseline (23.77 m long)
  singlesHalfW: 4.115, // singles side line (8.23 m wide)
  svc: 6.4,            // service line, from the net
  netH: 0.914,         // net height in the centre
  postH: 1.07,         // net height at the posts
  postX: 6.4,          // posts stand 0.914 m outside the doubles lines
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

function netTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 16, 16);
  x.strokeStyle = 'rgba(15,25,20,.8)';
  x.lineWidth = 2;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(16, 0); x.moveTo(0, 0); x.lineTo(0, 16); x.stroke();
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(COURT.postX * 2 / 0.09, 1 / 0.09);
  t.anisotropy = 4;
  return t;
}

// a soft kit bag lying along z (capsule-like), w x h across and l long
function bagGeo(w, h, l) {
  const parts = [];
  const body = new T.CylinderGeometry(h / 2, h / 2, l, 14); body.rotateZ(Math.PI / 2); body.rotateY(Math.PI / 2); body.scale(w / h, 1, 1); parts.push(body);
  for (const s of [-1, 1]) { const cap = new T.SphereGeometry(h / 2, 14, 8); cap.scale(w / h, 1, 1); cap.translate(0, 0, s * l / 2); parts.push(cap); }
  return mergeGeos(parts.map((g) => { if (!g.attributes.normal) g.computeVertexNormals(); return g; }));
}

// Look presets for the two venues (merged over the defaults in fx.js): sun, sky, exposure and grade tuned for a blue hard court.
export const VENUE_LOOK = {
  outdoor: {
    sky: { top: '#2c6cc0', horizon: '#c4dcf0', sunDir: [0.5, 0.52, -0.69], sunColor: '#fff1d6', clouds: 0.6, turbidity: 2.2 },
    exposure: 0.88, envIntensity: 0.5,
    grade: { saturation: 1.22, contrast: 1.1, vignette: 0.26, bloom: { strength: 0.28, threshold: 1.0, radius: 0.7 } },
    godrays: { sun: true, strength: 0.6 },
    reflectFloor: { strength: 0.3, roughness: 0.5 },
    sun: { intensity: 1.0 }, hemi: 0.55,
  },
  indoor: {
    sky: { top: '#4f79b0', horizon: '#c9dce6', sunDir: [0.37, 0.81, 0.51], sunColor: '#fff0d2', clouds: 0.5, turbidity: 2.5 },
    exposure: 0.9, envIntensity: 0.34,
    shafts: [],
    reflectFloor: { strength: 0.6, roughness: 0.38 },
    sun: { intensity: 0.7 }, hemi: 0.5,
  },
};

const FENCE_Z = COURT.halfL + 6.4, FENCE_X = COURT.halfW + 3.66; // run-off areas: the fence stands on their edge

// Build the venue. kind: 'outdoor' (hard court, fence, grass, trees, sky; default) or 'indoor' (club hall).
// opts.quality 0.1..1 scales trees, grass blades, flowers and pebbles (phones use less).
// Returns { group, floor, floors, lights, stats }: floor (+ floors, the other reflective surfaces) is for the reflection pass, lights are fixture positions for light shafts.
export function buildHall(scene, kind = 'outdoor', opts = {}) {
  const q = Math.max(0.1, Math.min(1, opts.quality ?? 1));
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
  const W = COURT.halfW, L = COURT.halfL, S = COURT.singlesHalfW, V = COURT.svc;
  const SX = FENCE_X, SZ = FENCE_Z;
  const update = [];
  const lights = [];
  const po = (f) => ({ polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f });
  let floor, floors = [], fenceSides = null;

  // ---- playing surfaces (acrylic hard court: blue court, green run-off), shared by both venues
  const runoff = flat(SX * 2, SZ * 2, pbr(tex.court({ size: 256, color: [40, 100, 66], rough: 0.62 }), SX * 2 / 1.5, SZ * 2 / 1.5, { normalScale: new T.Vector2(0.5, 0.5), ...po(3) }), 0.002);
  const courtM = flat(W * 2, L * 2, pbr(tex.court({ size: 256, color: [38, 90, 164], rough: 0.5 }), W * 2 / 1.5, L * 2 / 1.5, { normalScale: new T.Vector2(0.5, 0.5), ...po(2) }), 0.004);
  floor = courtM; floors = [runoff];

  // ---- lines (unchanged geometry)
  const lineMat = new T.MeshStandardMaterial({ color: '#f4f4ee', roughness: 0.55, emissive: '#ffffff', emissiveIntensity: 0.12, ...po(1) });
  const lw = 0.06;
  const lines = new T.Group(); group.add(lines);
  const line = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0) + lw;
    const m = new T.Mesh(new T.PlaneGeometry(lw, len), lineMat);
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    m.rotation.set(-Math.PI / 2, 0, alongX ? Math.PI / 2 : 0);
    m.position.set((x0 + x1) / 2, 0.007, (z0 + z1) / 2);
    m.receiveShadow = true;
    lines.add(m);
  };
  line(-W, -L, W, -L); line(-W, L, W, L);          // baselines
  line(-W, -L, -W, L); line(W, -L, W, L);          // doubles side lines
  line(-S, -L, -S, L); line(S, -L, S, L);          // singles side lines
  line(-S, -V, S, -V); line(-S, V, S, V);          // service lines
  line(0, -V, 0, V);                                // centre service line
  line(0, -L, 0, -L + 0.2); line(0, L, 0, L - 0.2); // centre marks

  // ---- net: posts, mesh that dips to 0.914 m in the middle, white tape, centre strap
  const net = new T.Group(); group.add(net);
  const PX = COURT.postX;
  const postM = new T.MeshStandardMaterial({ color: '#2a343b', roughness: 0.4, metalness: 0.6 });
  for (const sg of [-1, 1]) {
    const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.055, COURT.postH, 12), postM);
    post.position.set(sg * PX, COURT.postH / 2, 0); post.castShadow = true; net.add(post);
    const crank = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.06, 10), postM); crank.rotation.z = Math.PI / 2; crank.position.set(sg * (PX + 0.06), 0.55, 0); net.add(crank);
  }
  const NS = 48;
  const topY = (x) => COURT.netH + (COURT.postH - COURT.netH) * Math.pow(Math.abs(x) / PX, 2.4);
  const geo = new T.PlaneGeometry(PX * 2, 1, NS, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); const top = topY(x); pos.setY(i, pos.getY(i) > 0 ? top : top - 0.86); }
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ map: netTexture(), transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }));
  net.add(mesh);
  const tapePts = [];
  for (let i = 0; i <= NS; i++) { const x = -PX + (2 * PX * i) / NS; tapePts.push(new T.Vector3(x, topY(x) + 0.0, 0)); }
  const tape = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(tapePts), NS * 2, 0.022, 6, false), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }));
  tape.castShadow = true; net.add(tape);
  const strap = new T.Mesh(new T.BoxGeometry(0.05, COURT.netH - 0.01, 0.012), new T.MeshStandardMaterial({ color: '#f3f3ee', roughness: 0.7 }));
  strap.position.set(0, (COURT.netH - 0.01) / 2, 0); net.add(strap);

  // ---- court furniture shared by both venues: umpire chair, benches with bags and bottles, ball hopper, cones, loose balls
  const steel = new T.MeshStandardMaterial({ color: '#59636a', roughness: 0.42, metalness: 0.8 });
  const addMesh = (geos, mat, cast = true) => { if (!geos.length) return null; const m = new T.Mesh(mergeGeos(geos), mat); m.castShadow = cast; m.receiveShadow = true; group.add(m); return m; };
  const benchWood = (() => { const t = tex.wood({ size: 256, planks: 4, len: 2, color: [158, 112, 72], seed: 21 }); for (const k of [t.map, t.roughnessMap, t.normalMap]) k.repeat.set(1, 1); return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1 }); })();
  {
    // umpire chair beside the net post
    const cx = -7.7, parts = [];
    for (const [dx, dz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) parts.push(placed(boxGeo(0.06, 2.0, 0.06), cx + dx, 1.0, dz));
    for (const yy of [0.5, 1.0, 1.5]) for (const dz of [-0.3, 0.3]) parts.push(placed(boxGeo(0.6, 0.04, 0.04), cx, yy, dz));
    parts.push(placed(boxGeo(0.64, 0.05, 0.62), cx, 2.0, 0)); parts.push(placed(boxGeo(0.64, 0.5, 0.05), cx, 2.28, -0.3));
    parts.push(placed(boxGeo(0.05, 0.05, 0.64), cx - 0.35, 2.3, 0)); parts.push(placed(boxGeo(0.05, 0.05, 0.64), cx + 0.35, 2.3, 0));
    addMesh(parts, new T.MeshStandardMaterial({ color: '#2f3f4a', roughness: 0.5, metalness: 0.5 }));
    const seat = new T.Mesh(boxGeo(0.56, 0.05, 0.52), new T.MeshStandardMaterial({ color: '#d9dde0', roughness: 0.6 })); seat.position.set(cx, 2.05, 0); seat.castShadow = true; group.add(seat);
  }
  {
    const benchPos = [[7.7, -3.2, Math.PI / 2], [-7.7, -4.6, -Math.PI / 2]];
    const slats = [], legs = [];
    for (const [x, z, ry] of benchPos) {
      const c = Math.cos(ry), s = Math.sin(ry), at = (lx, ly, lz) => [x + lx * c + lz * s, ly, z - lx * s + lz * c];
      for (let k = 0; k < 3; k++) slats.push(placed(boxGeo(0.14, 0.04, 1.8, 1.8), ...at(-0.17 + k * 0.17, 0.46, 0), 0, ry, 0));
      for (const lz of [-0.78, 0.78]) legs.push(placed(boxGeo(0.05, 0.46, 0.4), ...at(0, 0.23, lz), 0, ry, 0));
    }
    for (const m of [addMesh(slats, benchWood), addMesh(legs, steel)]) if (m) m.castShadow = true;
    const cols = ['#e2572b', '#1d5fa8'], fab = tex.rubber({ size: 128, color: [255, 255, 255], rough: 0.8 });
    benchPos.forEach(([x, z, ry], i) => {
      const c = Math.cos(ry), s = Math.sin(ry), at = (lx, ly, lz) => [x + lx * c + lz * s, ly, z - lx * s + lz * c];
      // racket bag
      const bag = new T.Mesh(bagGeo(0.3, 0.26, 0.78), new T.MeshStandardMaterial({ color: cols[i], map: fab.map, normalMap: fab.normalMap, roughnessMap: fab.roughnessMap, roughness: 1 }));
      bag.position.set(...at(0, 0.48 + 0.13, -0.35)); bag.rotation.y = ry + 0.15 * (i ? -1 : 1); bag.castShadow = true; bag.receiveShadow = true; group.add(bag);
      // towel and water bottle
      const towel = new T.Mesh(new T.BoxGeometry(0.34, 0.025, 0.5), new T.MeshStandardMaterial({ color: i ? '#f2f2f2' : '#ffd23f', roughness: 0.95 }));
      towel.position.set(...at(0, 0.495, 0.5)); towel.rotation.y = ry + 0.2; towel.castShadow = true; group.add(towel);
      const bt = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 0.22, 12), new T.MeshStandardMaterial({ color: ['#7cc7e8', '#9be0a0'][i], roughness: 0.12, transparent: true, opacity: 0.82 }));
      bt.position.set(...at(0.1, 0.6, 0.0)); bt.castShadow = true; group.add(bt);
      const cap = new T.Mesh(new T.CylinderGeometry(0.02, 0.026, 0.045, 10), new T.MeshStandardMaterial({ color: '#202428', roughness: 0.5 })); cap.position.set(bt.position.x, bt.position.y + 0.13, bt.position.z); group.add(cap);
    });
  }
  {
    // ball hopper (wire basket full of balls) and a few cones behind the far baseline corner
    const hx = 6.9, hz = 14.2;
    const wire = new T.MeshStandardMaterial({ color: '#c7ccd0', roughness: 0.35, metalness: 0.85 });
    const rings = [], posts = [];
    for (let k = 0; k < 4; k++) { const r = new T.TorusGeometry(0.17, 0.006, 5, 18); r.rotateX(Math.PI / 2); rings.push(placed(r, hx, 0.62 + k * 0.1, hz)); }
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU_; posts.push(placed(new T.CylinderGeometry(0.005, 0.005, 0.36, 4), hx + Math.cos(a) * 0.17, 0.78, hz + Math.sin(a) * 0.17)); }
    for (const [dx, dz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) posts.push(placed(new T.CylinderGeometry(0.007, 0.007, 0.62, 4), hx + dx, 0.31, hz + dz));
    addMesh(rings.concat(posts), wire);
    const bl = new T.SphereGeometry(0.0335, 10, 8);
    const ballM = new T.MeshStandardMaterial({ color: '#d4e63a', roughness: 0.9 });
    const ballsIn = new T.InstancedMesh(bl, ballM, 26); const m4 = new T.Matrix4();
    for (let i = 0; i < 26; i++) { const a = i * 2.4, rr = 0.1 * Math.sqrt((i % 9) / 9) + (i % 3) * 0.02; m4.makeTranslation(hx + Math.cos(a) * rr, 0.86 + (i % 4) * 0.02 + Math.floor(i / 13) * 0.045, hz + Math.sin(a) * rr); ballsIn.setMatrixAt(i, m4); }
    ballsIn.castShadow = true; group.add(ballsIn);
    // cones
    const cone = new T.ConeGeometry(0.1, 0.24, 14, 1, true); cone.translate(0, 0.12, 0); const base = new T.BoxGeometry(0.24, 0.015, 0.24); base.translate(0, 0.008, 0);
    const cones = [];
    for (const [x, z] of [[-7.2, 14.0], [-6.2, 14.0], [-5.2, 14.0], [-4.2, 14.0]]) { cones.push(placed(cone, x, 0, z)); cones.push(placed(base, x, 0, z)); }
    for (const g of cones) if (!g.attributes.normal) g.computeVertexNormals();
    const cm = addMesh(cones, new T.MeshStandardMaterial({ color: '#ff7a1a', roughness: 0.55, side: T.DoubleSide }));
    // loose balls lying about the run-off
    const looseM = new T.MeshStandardMaterial({ color: '#d4e63a', roughness: 0.9 });
    const loose = scatter({ geometry: bl, material: looseM, count: Math.max(3, Math.round(9 * q)), area: { x0: -SX + 0.6, x1: SX - 0.6, z0: -SZ + 0.6, z1: SZ - 0.6 }, exclude: [{ x0: -W - 0.3, x1: W + 0.3, z0: -L - 0.3, z1: L + 0.3 }], seed: 17, scale: [1, 1], y: 0.0335, colorJitter: 0.25, castShadow: true });
    group.add(loose);
  }

  if (kind === 'indoor') {
    const HW = 16, HD = 27, HH = 12; // roomy enough that every camera preset stands inside the hall
    // plaster walls, a dark green band, roof deck
    const wallMat = (w, h) => pbr(tex.concrete({ size: 256, color: [224, 222, 214], joints: 0 }), w / 8, h / 8, { normalScale: new T.Vector2(0.15, 0.15) });
    for (const zz of [-HD, HD]) plane(HW * 2, HH, wallMat(HW * 2, HH), 0, HH / 2, zz, 0, zz < 0 ? 0 : Math.PI);
    for (const xx of [-HW, HW]) plane(HD * 2, HH, wallMat(HD * 2, HH), xx, HH / 2, 0, 0, xx < 0 ? Math.PI / 2 : -Math.PI / 2);
    plane(HW * 2, HD * 2, pbr(tex.concrete({ size: 256, color: [120, 124, 128], joints: 4 }), HW * 2 / 4, HD * 2 / 4), 0, HH, 0, Math.PI / 2);
    // concrete slab outside the green run-off, so the hall floor is not bare
    const slab = flat(HW * 2, HD * 2, pbr(tex.concrete({ size: 256, color: [150, 152, 148], joints: 3 }), HW * 2 / 4, HD * 2 / 4, po(5)), 0);
    slab.userData.slab = true;
    floors.push(slab);
    const panels = [], trims = [], pil = [];
    const side = (cx, cz, ry, len) => { const n = Math.round(len / 1.25), pw = len / n; for (let i = 0; i < n; i++) { const o = -len / 2 + (i + 0.5) * pw, c = Math.cos(ry), s = Math.sin(ry); panels.push(placed(boxGeo(pw - 0.04, 2.6, 0.07, 1.5), cx + o * c, 1.3, cz - o * s, 0, ry, 0)); } };
    side(0, -HD + 0.04, 0, HW * 2); side(0, HD - 0.04, 0, HW * 2); side(-HW + 0.04, 0, Math.PI / 2, HD * 2); side(HW - 0.04, 0, Math.PI / 2, HD * 2);
    for (const [cx, cz, ry, len] of [[0, -HD + 0.07, 0, HW * 2], [0, HD - 0.07, 0, HW * 2], [-HW + 0.07, 0, Math.PI / 2, HD * 2], [HW - 0.07, 0, Math.PI / 2, HD * 2]]) {
      trims.push(placed(boxGeo(len, 0.08, 0.12, 1.5), cx, 2.64, cz, 0, ry, 0));
      trims.push(placed(boxGeo(len, 0.16, 0.1, 1.5), cx, 0.08, cz, 0, ry, 0));
    }
    for (let i = 0; i <= 5; i++) for (const zz of [-HD, HD]) pil.push(placed(boxGeo(0.45, HH, 0.3, 3), -HW + 0.5 + i * (HW * 2 - 1) / 5, HH / 2, zz + (zz < 0 ? 0.15 : -0.15)));
    for (let i = 0; i <= 11; i++) for (const xx of [-HW, HW]) pil.push(placed(boxGeo(0.3, HH, 0.45, 3), xx + (xx < 0 ? 0.15 : -0.15), HH / 2, -HD + 0.5 + i * (HD * 2 - 1) / 11));
    const padTex = tex.rubber({ size: 128, color: [255, 255, 255], rough: 0.7 });
    for (const k of [padTex.map, padTex.roughnessMap, padTex.normalMap]) k.repeat.set(1, 1);
    const padM = new T.Mesh(mergeGeos(panels), new T.MeshStandardMaterial({ color: '#1f5d4b', map: padTex.map, roughnessMap: padTex.roughnessMap, normalMap: padTex.normalMap, roughness: 1 }));
    padM.receiveShadow = true; group.add(padM);
    const trimM = new T.Mesh(mergeGeos(trims), new T.MeshStandardMaterial({ color: '#c9a36b', roughness: 0.45 })); trimM.receiveShadow = true; group.add(trimM);
    const pilM = new T.Mesh(mergeGeos(pil), new T.MeshStandardMaterial({ color: '#c9cbc5', roughness: 0.9 })); pilM.receiveShadow = true; group.add(pilM);
    // door, exit signs, scoreboard, sponsor banner
    const dm = new T.Mesh(mergeGeos([placed(boxGeo(2.4, 2.5, 0.08, 1), -6.5, 1.25, -HD + 0.14), placed(boxGeo(2.4, 2.5, 0.08, 1), 6.5, 1.25, HD - 0.14)]), new T.MeshStandardMaterial({ color: '#8f989c', roughness: 0.4, metalness: 0.5 })); group.add(dm);
    const exitM = new T.MeshBasicMaterial({ color: new T.Color(0.2, 1.6, 0.5) });
    const ex1 = new T.Mesh(new T.BoxGeometry(0.7, 0.22, 0.06), exitM); ex1.position.set(-6.5, 2.9, -HD + 0.16); group.add(ex1);
    const ex2 = ex1.clone(); ex2.position.set(6.5, 2.9, HD - 0.16); group.add(ex2);
    const sb = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#101418'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#ffb341'; x.font = '700 56px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('40 : 30', 128, 52); return new T.CanvasTexture(c); })();
    const board = new T.Mesh(new T.PlaneGeometry(2.6, 0.98), new T.MeshBasicMaterial({ map: sb, color: new T.Color(1.3, 1.3, 1.3) })); board.position.set(0, 5.4, -HD + 0.05); group.add(board);
    const bnr = new T.Mesh(new T.PlaneGeometry(7, 1.5), new T.MeshStandardMaterial({ color: '#1f5d73', roughness: 0.9, side: T.DoubleSide })); bnr.position.set(0, 4.2, HD - 0.05); bnr.rotation.y = Math.PI; group.add(bnr);
    // indoor net-light: the hall details (trusses, ducts, lamps, windows) come from scenery.js
    const det = makeHallDetails({ width: HW * 2, depth: HD * 2, height: HH, kind: 'indoor', seed: 4, bleachers: false, props: false });
    group.add(det);
    for (const p of det.userData.lights) lights.push(p);
    group.userData.windows = det.userData.windowPositions;
  } else {
    // ---- outdoor: concrete path round the fence, grass with tufts / flowers / pebbles, wire fence + windscreen, trees, hedges, floodlight poles, hills and city on the horizon
    const hz = scene.background && scene.background.isColor ? '#' + scene.background.getHexString() : '#c4dcf0';
    const keep = { x0: -SX - 1.3, x1: SX + 1.3, z0: -SZ - 1.3, z1: SZ + 1.3 };
    const path = flat(SX * 2 + 2.6, SZ * 2 + 2.6, pbr(tex.concrete({ size: 256, color: [168, 166, 158], joints: 2 }), (SX * 2 + 2.6) / 4, (SZ * 2 + 2.6) / 4, po(4)), 0.001);
    path.receiveShadow = true;
    const grass = makeGrass({ exclude: keep, area: { x0: -34, x1: 34, z0: -46, z1: 46 }, seed: 3, tufts: 3000, flowers: 240, pebbles: 280, quality: q });
    Object.assign(grass.userData.ground.material, po(6)); // the lowest layer: path, run-off, court and lines all sit in front of it
    group.add(grass); update.push(grass.userData.update);
    const fence = makeFence({ w: SX * 2, d: SZ * 2, h: 3.6 }); group.add(fence); fenceSides = fence.userData.sides;
    // windscreen: dark green fabric on the inside of the fence, lower 2 m (single-sided, so the camera outside still sees in)
    const fab = tex.rubber({ size: 128, color: [255, 255, 255], rough: 0.9 });
    const wsM = new T.MeshStandardMaterial({ color: '#2c5a46', map: fab.map, normalMap: fab.normalMap, roughnessMap: fab.roughnessMap, roughness: 1, side: T.FrontSide });
    for (const zz of [-SZ, SZ]) { const w = plane(SX * 2, 2.1, wsM, 0, 1.1, zz + (zz < 0 ? 0.05 : -0.05), 0, zz < 0 ? 0 : Math.PI); w.receiveShadow = false; }
    for (const xx of [-SX, SX]) { const w = plane(SZ * 2, 2.1, wsM, xx + (xx < 0 ? 0.05 : -0.05), 1.1, 0, 0, xx < 0 ? Math.PI / 2 : -Math.PI / 2); w.receiveShadow = false; }
    // trees only where no camera preset sits (beyond 18 m sideways, 32 m lengthways); one draw per species variant
    const area = { x0: -42, x1: 42, z0: -54, z1: 54 }, noTree = [{ x0: -18, x1: 18, z0: -32, z1: 32 }];
    const cnt = (n) => Math.max(2, Math.round(n * q));
    for (const [sp, n, sd, h] of [['broadleaf', 20, 11, [8, 12]], ['conifer', 11, 21, [9, 13]], ['palm', 4, 31, [7, 9]]]) {
      const tg = makeTrees({ species: sp, count: cnt(n), area, exclude: noTree, seed: sd, height: h, spacing: 4.5 });
      group.add(tg); update.push(tg.userData.update);
    }
    // shrubs and hedge clumps hugging the outside of the fence
    const bush = new T.IcosahedronGeometry(1, 2);
    for (let i = 0; i < bush.attributes.position.count; i++) { const p = bush.attributes.position, k = 0.85 + 0.3 * Math.abs(Math.sin(p.getX(i) * 7 + p.getZ(i) * 5)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k); }
    bush.computeVertexNormals();
    const gt = tex.grass({ size: 256 });
    const bm = scatter({ geometry: bush, material: new T.MeshStandardMaterial({ map: gt.map, normalMap: gt.normalMap, roughnessMap: gt.roughnessMap, color: '#7a9a60', roughness: 1 }), count: Math.max(8, Math.round(34 * q)), area: { x0: -17, x1: 17, z0: -26, z1: 26 }, exclude: [{ x0: -SX - 1.6, x1: SX + 1.6, z0: -SZ - 1.6, z1: SZ + 1.6 }, { x0: -3.5, x1: 3.5, z0: -40, z1: -22 }], seed: 9, scale: [0.45, 1.1], y: 0.3, colorJitter: 0.4, castShadow: true });
    group.add(bm);
    // fallen leaves on the path and run-off
    const leafG = new T.CircleGeometry(0.05, 6); leafG.rotateX(-Math.PI / 2);
    const leafM = new T.MeshStandardMaterial({ color: '#b98a3c', roughness: 0.9, side: T.DoubleSide });
    const leaves = scatter({ geometry: leafG, material: leafM, count: Math.round(60 * q), area: { x0: -SX - 1.2, x1: SX + 1.2, z0: -SZ - 1.2, z1: SZ + 1.2 }, exclude: [{ x0: -W - 0.1, x1: W + 0.1, z0: -L - 0.1, z1: L + 0.1 }], seed: 13, scale: [0.6, 1.4], y: 0.012, colorJitter: 0.55 });
    leaves.receiveShadow = false; group.add(leaves);
    // floodlight poles at the four fence corners (switched off in daylight)
    const poleG = [], headG = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * (SX + 0.9), z = sz * (SZ + 0.9);
      const p = new T.CylinderGeometry(0.1, 0.17, 9.5, 10); poleG.push(placed(p, x, 4.75, z));
      headG.push(placed(boxGeo(1.4, 0.55, 0.28, 1), x, 9.6, z, 0, Math.atan2(-sx, -sz), 0));
    }
    addMesh(poleG, new T.MeshStandardMaterial({ color: '#7d878d', roughness: 0.45, metalness: 0.7 }));
    addMesh(headG, new T.MeshStandardMaterial({ color: '#d4d9db', roughness: 0.3, metalness: 0.5, emissive: '#fff4d8', emissiveIntensity: 0.08 }));
    group.add(makeSkyline({ haze: hz, radius: 120, seed: 5 }));
    // the sun's god-rays are a screen-space effect (fx.js); no fixture shafts outdoors
  }

  group.userData.update = (t) => { for (const f of update) f(t); };
  return { group, floor, floors, lights, kind, fenceSides };
}

const TAU_ = Math.PI * 2;

// Kids' tennis (Tennis10s) courts drawn on top of the full court: red (about 11 m x 5.5 m) and orange (about 18 m x 6.4 m).
export function buildMini(kind) {
  const g = new T.Group();
  const spec = { red: { hl: 5.5, hw: 2.75, c: '#ff5a3d' }, orange: { hl: 9.0, hw: 3.2, c: '#ff9f1c' } }[kind];
  if (!spec) return g;
  const m = new T.MeshBasicMaterial({ color: spec.c, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 0 });
  const lw = 0.1;
  const add = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0) + lw;
    const p = new T.Mesh(new T.PlaneGeometry(lw, len), m);
    p.rotation.set(-Math.PI / 2, 0, Math.abs(x1 - x0) > Math.abs(z1 - z0) ? Math.PI / 2 : 0);
    p.position.set((x0 + x1) / 2, 0.009, (z0 + z1) / 2);
    g.add(p);
  };
  add(-spec.hw, -spec.hl, spec.hw, -spec.hl); add(-spec.hw, spec.hl, spec.hw, spec.hl);
  add(-spec.hw, -spec.hl, -spec.hw, spec.hl); add(spec.hw, -spec.hl, spec.hw, spec.hl);
  return g;
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#ffffff', '#9cc3b2', 0.75));
  const sun = new T.DirectionalLight('#fff6e8', 0.9);
  sun.position.set(7, 16, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -15; c.right = 15; c.top = 15; c.bottom = -15; c.near = 1; c.far = 45;
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 3;
  scene.add(sun);
  return sun;
}

// ---- tennis ball (a little bigger than life so it can be seen from far away)
export function makeBall(color = '#d9e83a') {
  const g = new T.Group();
  const b = new T.Mesh(new T.SphereGeometry(0.0335, 18, 14), new T.MeshStandardMaterial({ color, roughness: 0.8 }));
  b.castShadow = true;
  const seam = new T.Mesh(new T.TorusGeometry(0.0335, 0.0026, 6, 24, Math.PI * 1.6), new T.MeshBasicMaterial({ color: '#ffffff' }));
  seam.rotation.y = Math.PI / 2;
  g.add(b, seam);
  g.scale.setScalar(2.1);
  g.userData.mats = [b.material];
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
  const d = new T.Mesh(new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ffd23f'), transparent: true, opacity: m.o ?? 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  d.rotation.x = -Math.PI / 2; d.position.set(m.x, 0.014, m.z); g.add(d);
  const ring = new T.Mesh(new T.RingGeometry(r * 0.88, r, 32), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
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
  const matl = new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, transparent: true, opacity: m.o ?? 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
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
    case 'mini': return buildMini(m.k);
    case 'foot': {   // one numbered footprint: x, z, foot 'R' (blue) or 'L' (orange), n = the step number, face = degrees (0 = toes toward the net)
      const g = new T.Group();
      const right = m.foot !== 'L', fr = (m.face || 0) * Math.PI / 180;
      const ang = Math.atan2(-Math.sin(fr), -Math.cos(fr));
      const f = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({ color: right ? '#2f7de1' : '#f08a24', transparent: true, opacity: 0.88, depthWrite: false }));
      f.scale.set(0.09, 0.18, 1); f.rotation.x = -Math.PI / 2; f.rotation.z = ang + Math.PI; f.position.set(m.x, 0.022, m.z);
      g.add(f);
      if (m.n !== undefined) {
        const l = makeLabel(String(m.n), { size: m.ls || 0.3, bg: right ? 'rgba(30,90,170,.92)' : 'rgba(190,100,20,.92)' });
        l.position.set(m.x, 0.42, m.z); g.add(l);
      }
      return g;
    }
    case 'wall': {   // a practice wall: x0..x1 along the wall at depth z, height h, with a line at 0.9 m
      const g = new T.Group();
      const w = new T.Mesh(new T.BoxGeometry(m.x1 - m.x0, m.h, 0.2), new T.MeshStandardMaterial({ color: '#d8d2c4', roughness: 0.95 }));
      w.position.set((m.x0 + m.x1) / 2, m.h / 2, m.z); w.castShadow = true; g.add(w);
      const ln = new T.Mesh(new T.BoxGeometry(m.x1 - m.x0, 0.04, 0.02), new T.MeshBasicMaterial({ color: '#1fa64a' }));
      ln.position.set((m.x0 + m.x1) / 2, 0.9, m.z + 0.11); g.add(ln);
      return g;
    }
    default: return new T.Group();
  }
}
