// The venue: a FIBA-size basketball court (28 m x 15 m) with hoops, plus a "driveway" venue, and helpers for labels, zones and arrows.
/* global THREE */
import { makeBall as makeBallMesh, BALL_R } from './rig.js';
import { procTextures, makeTrees, scatter, makeGrass, makeSkyline, makeHallDetails, mergeGeos, placed, boxGeo } from './scenery.js';
const T = THREE;

// Court geometry in metres. The near hoop is at the origin (x = 0, z = 0) and its rim is at 3.05 m.
// x runs across the court, z runs along it away from the near baseline. Players facing the hoop face -z.
export const COURT = {
  halfW: 7.5, baseline: -1.575, farBaseline: 26.425, halfway: 12.425, farHoop: 24.85,
  keyHalfW: 2.45, ftLine: 4.225, ftR: 1.8, restricted: 1.25, three: 6.75, cornerX: 6.6,
  rimH: 3.05, rimR: 0.2286, boardZ: -0.375,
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
  c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 256, 128);
  x.strokeStyle = 'rgba(255,255,255,.95)';
  x.lineWidth = 3;
  for (let i = 0; i <= 256; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 16, 128); x.stroke(); x.beginPath(); x.moveTo(i, 0); x.lineTo(i - 16, 128); x.stroke(); }
  const t = new T.CanvasTexture(c);
  t.wrapS = T.RepeatWrapping;
  return t;
}

// One hoop: pole, backboard, ring and net. `rim` holds the parts that move when the hoop is lowered (mini-basketball).
export function makeHoop() {
  const g = new T.Group();
  const steel = new T.MeshStandardMaterial({ color: '#3a4552', roughness: 0.5, metalness: 0.4 });
  const pole = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 4.4, 14), steel);
  pole.position.set(0, 2.2, -1.9); pole.castShadow = true; g.add(pole);
  const padM = new T.MeshStandardMaterial({ color: '#2b5fa8', roughness: 0.8 });
  const pad = new T.Mesh(new T.BoxGeometry(0.4, 1.6, 0.4), padM);
  pad.position.set(0, 0.8, -1.9); g.add(pad);
  const rim = new T.Group(); g.add(rim);
  const arm = new T.Mesh(new T.BoxGeometry(0.1, 0.1, 1.5), steel);
  arm.position.set(0, 3.0, -1.15); arm.castShadow = true; g.add(arm); // fixed arm (stays); rim group lowers the board and ring
  const board = new T.Mesh(new T.BoxGeometry(1.8, 1.05, 0.04), new T.MeshStandardMaterial({ color: '#dff0f6', roughness: 0.2, transparent: true, opacity: 0.55 }));
  board.position.set(0, 3.425 - COURT.rimH, COURT.boardZ - 0.02); board.castShadow = true; rim.add(board);
  const frameM = new T.MeshBasicMaterial({ color: '#ffffff' });
  const sq = new T.Mesh(new T.PlaneGeometry(0.59, 0.45), new T.MeshBasicMaterial({ color: '#e4572e', wireframe: false, transparent: true, opacity: 0.0 }));
  rim.add(sq);
  const edge = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.8, 1.05, 0.045)), new T.LineBasicMaterial({ color: '#ffffff' }));
  edge.position.copy(board.position); rim.add(edge);
  const inner = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(0.59, 0.45, 0.046)), new T.LineBasicMaterial({ color: '#e4572e' }));
  inner.position.set(0, 3.05 - COURT.rimH + 0.2 + 0.0, COURT.boardZ - 0.02); rim.add(inner);
  const ring = new T.Mesh(new T.TorusGeometry(COURT.rimR + 0.01, 0.012, 8, 40), new T.MeshStandardMaterial({ color: '#e4572e', roughness: 0.4, metalness: 0.3 }));
  ring.rotation.x = Math.PI / 2; ring.position.set(0, 0, 0); ring.castShadow = true; rim.add(ring);
  // bracket from board to ring
  const br = new T.Mesh(new T.BoxGeometry(0.06, 0.02, 0.17), new T.MeshStandardMaterial({ color: '#e4572e' }));
  br.position.set(0, 0, COURT.boardZ + 0.13); rim.add(br);
  // net: open cone hanging from the ring. Its origin is the ring, so scaling y stretches it downward.
  const net = new T.Group(); rim.add(net);
  const geo = new T.CylinderGeometry(COURT.rimR, 0.12, 0.42, 20, 1, true); geo.translate(0, -0.21, 0);
  const nm = new T.Mesh(geo, new T.MeshBasicMaterial({ map: netTexture(), transparent: true, side: T.DoubleSide, depthWrite: false }));
  net.add(nm);
  g.userData = { rim, net, setHeight(h) { rim.position.y = h; arm.visible = h > 2.9; } };
  rim.position.y = COURT.rimH;
  return g;
}

// court lines helper: thin white strips lying on the floor
function makeLines(root) {
  const lw = 0.05;
  const mat = new T.MeshBasicMaterial({ color: new T.Color(1.08, 1.08, 1.08), side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  const line = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0) + lw;
    const m = new T.Mesh(new T.PlaneGeometry(lw, len), mat);
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    m.rotation.set(-Math.PI / 2, 0, alongX ? Math.PI / 2 : 0);
    m.position.set((x0 + x1) / 2, 0.009, (z0 + z1) / 2);
    root.add(m);
  };
  // arc around (cx, cz): phi measured from +z toward +x, in degrees
  const arc = (cx, cz, r, phi0, phi1) => {
    const a0 = (90 - phi1) * Math.PI / 180, a1 = (90 - phi0) * Math.PI / 180;
    const m = new T.Mesh(new T.RingGeometry(r - lw / 2, r + lw / 2, 64, 1, a0, a1 - a0), mat);
    m.rotation.x = Math.PI / 2; m.position.set(cx, 0.009, cz);
    root.add(m);
  };
  const W = COURT.halfW, B = COURT.baseline, F = COURT.farBaseline, H = COURT.halfway;
  line(-W, B, W, B); line(-W, F, W, F); line(-W, B, -W, F); line(W, B, W, F); line(-W, H, W, H);
  // centre circle
  arc(0, H, COURT.ftR, 0, 360);
  const near = (cz, dir) => { // dir +1 for the near end, -1 for the far end (mirrored)
    const Z = (z) => cz + dir * z;
    const K = COURT.keyHalfW;
    line(-K, Z(B), -K, Z(COURT.ftLine)); line(K, Z(B), K, Z(COURT.ftLine)); line(-K, Z(COURT.ftLine), K, Z(COURT.ftLine));
    // three-point: two straight lines and an arc
    const phi0 = Math.asin(COURT.cornerX / COURT.three) * 180 / Math.PI;
    const zc = Math.sqrt(COURT.three * COURT.three - COURT.cornerX * COURT.cornerX);
    line(-COURT.cornerX, Z(B), -COURT.cornerX, Z(zc)); line(COURT.cornerX, Z(B), COURT.cornerX, Z(zc));
    // free-throw circle (solid half away from the basket, dashed half inside the key)
    if (dir > 0) { arc(0, Z(COURT.ftLine), COURT.ftR, 0, 180); for (let k = 0; k < 6; k++) arc(0, Z(COURT.ftLine), COURT.ftR, 190 + k * 28, 205 + k * 28); }
    else { arc(0, Z(COURT.ftLine), COURT.ftR, 180, 360); for (let k = 0; k < 6; k++) arc(0, Z(COURT.ftLine), COURT.ftR, 10 + k * 28, 25 + k * 28); }
    if (dir > 0) arc(0, cz, COURT.three, -phi0, phi0); else arc(0, cz, COURT.three, 180 - phi0, 180 + phi0);
    if (dir > 0) arc(0, cz, COURT.restricted, 0, 180); else arc(0, cz, COURT.restricted, 180, 360);
    line(-COURT.restricted, cz, -COURT.restricted, Z(COURT.boardZ)); line(COURT.restricted, cz, COURT.restricted, Z(COURT.boardZ));
  };
  near(0, 1); near(COURT.farHoop, -1);
}

// ------------------------------------------------------------------ the venues
// Two venues share one group each: the indoor GYM (court) and the outdoor DRIVEWAY (drive). Everything is procedural (scenery.js).
// buildHall(scene, { quality: 'high' | 'low' | 'auto' }) returns
//   { group, court, drive, hoops, setVenue(v), venue, info, update(t), stats }
// where info[venue] = { floor, extraFloors, lights (shaft sources), preset ('indoor' | 'outdoor'), fog: [near, far], ceiling (group hidden from above) }.
const HALL = { HW: 13, HD: 19.5, HH: 9.5 }; // gym interior half width / half depth / height (m)

function qualityFactor(q) {
  if (q === 'low') return 0.45;
  if (q === 'high') return 1;
  const small = typeof window !== 'undefined' && Math.min(window.innerWidth || 1000, window.innerHeight || 1000) < 700;
  const coarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
  const mem = typeof navigator !== 'undefined' && navigator.deviceMemory ? navigator.deviceMemory : 8;
  return small || coarse || mem <= 4 ? 0.5 : 1;
}

export function buildHall(scene, opts = {}) {
  const qf = qualityFactor(opts.quality || 'auto');
  const group = new T.Group();
  group.name = 'hall';
  scene.add(group);
  const tex = procTextures();
  const texSize = qf < 0.8 ? 256 : 512;
  const pbr = (t, rx, ry, extra = {}) => {
    for (const k of [t.map, t.roughnessMap, t.normalMap]) k.repeat.set(rx, ry);
    return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1, ...extra });
  };
  const update = [];
  const stats = { qf };

  // one ball mesh shared (geometry + material) by every loose ball in the venues
  const ballProto = makeBallMesh().userData.mesh;
  const looseBall = (parent, x, z, y = BALL_R, ry = 0) => { const b = ballProto.clone(); b.position.set(x, y, z); b.rotation.set(0.4 * Math.sin(x * 7 + z), ry, 0.3 * Math.cos(z * 5)); b.castShadow = true; b.receiveShadow = true; parent.add(b); return b; };
  const meshOf = (geos, mat, parent, cast = true) => { if (!geos.length) return null; const m = new T.Mesh(mergeGeos(geos), mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const plane = (parent, w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; parent.add(m); return m; };
  const flat = (parent, w, d, mat, x, y, z) => plane(parent, w, d, mat, x, y, z, -Math.PI / 2);
  const capsuleGeo = (r, len) => { // a duffel bag: a cylinder with two round ends, lying along z
    const body = new T.CylinderGeometry(r, r, len, 14); body.rotateX(Math.PI / 2);
    const parts = [body];
    for (const s of [-1, 1]) { const cap = new T.SphereGeometry(r, 14, 8); cap.translate(0, 0, s * len / 2); parts.push(cap); }
    return mergeGeos(parts.map((g) => { if (!g.attributes.normal) g.computeVertexNormals(); return g; }));
  };

  // =============================================================== GYM
  const court = new T.Group(); court.name = 'gym'; group.add(court);
  const { HW, HD, HH } = HALL;
  const cz = (COURT.baseline + COURT.farBaseline) / 2, len = COURT.farBaseline - COURT.baseline;
  const G = new T.Group(); G.position.set(0, 0, cz); court.add(G); // hall-centred frame: x across, z along the court, origin at the centre of the court

  // floor: one big maple floor (it carries the planar reflection) with the painted keys on top
  const woodTex = tex.wood({ size: texSize, planks: 12, len: 2, color: [186, 128, 74], seed: 7 });
  const woodMat = pbr(woodTex, HD * 2 / 1.8, HW * 2 / 1.8, { normalScale: new T.Vector2(0.55, 0.55) });
  for (const k of [woodTex.map, woodTex.roughnessMap, woodTex.normalMap]) { k.center.set(0.5, 0.5); k.rotation = Math.PI / 2; } // planks run along the court
  const gymFloor = flat(G, HW * 2, HD * 2, woodMat, 0, 0, 0);
  const extraFloors = [];
  const paintM = new T.MeshStandardMaterial({ color: '#1c56b4', roughness: 0.4, transparent: true, opacity: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  const paintBorder = new T.MeshStandardMaterial({ color: '#c9622b', roughness: 0.42, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  // out-of-bounds apron in a darker stain, so the court reads clearly on the wood
  const apronGeo = new T.ShapeGeometry((() => { const sh = new T.Shape(), w = COURT.halfW + 2.6, l = len / 2 + 2.6; sh.moveTo(-w, -l); sh.lineTo(w, -l); sh.lineTo(w, l); sh.lineTo(-w, l); sh.lineTo(-w, -l); const h = new T.Path(), iw = COURT.halfW, il = len / 2; h.moveTo(-iw, -il); h.lineTo(-iw, il); h.lineTo(iw, il); h.lineTo(iw, -il); h.lineTo(-iw, -il); sh.holes.push(h); return sh; })());
  const apron = new T.Mesh(apronGeo, new T.MeshStandardMaterial({ color: '#7a4a24', roughness: 0.4, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
  apron.rotation.x = -Math.PI / 2; apron.position.set(0, 0.003, 0); apron.receiveShadow = true; G.add(apron); extraFloors.push(apron);
  for (const [z0, z1] of [[COURT.baseline, COURT.ftLine], [COURT.farHoop - COURT.ftLine, COURT.farHoop - COURT.baseline]]) {
    const p = new T.Mesh(new T.PlaneGeometry(COURT.keyHalfW * 2, z1 - z0), paintM);
    p.rotation.x = -Math.PI / 2; p.position.set(0, 0.005, (z0 + z1) / 2 - cz); p.receiveShadow = true; G.add(p); extraFloors.push(p);
  }
  // centre circle disc, lightly painted
  const cc = new T.Mesh(new T.CircleGeometry(COURT.ftR, 48), paintBorder);
  cc.rotation.x = -Math.PI / 2; cc.position.set(0, 0.004, COURT.halfway - cz); G.add(cc); extraFloors.push(cc);
  // centre logo: a ball icon in the middle circle
  {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.translate(128, 128); x.fillStyle = '#e8702a'; x.beginPath(); x.arc(0, 0, 100, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#1b1b1b'; x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 100, 0, Math.PI * 2); x.moveTo(-100, 0); x.lineTo(100, 0); x.moveTo(0, -100); x.lineTo(0, 100);
    x.moveTo(-70, -70); x.quadraticCurveTo(-30, 0, -70, 70); x.moveTo(70, -70); x.quadraticCurveTo(30, 0, 70, 70); x.stroke();
    const lg = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshStandardMaterial({ map: new T.CanvasTexture(c), transparent: true, roughness: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    lg.rotation.x = -Math.PI / 2; lg.position.set(0, 0.006, COURT.halfway - cz); lg.receiveShadow = true; G.add(lg); extraFloors.push(lg);
  }

  // court lines (white), the same helper as always, now drawn in the court frame
  const lines = new T.Group(); lines.position.z = 0; court.add(lines);
  makeLines(lines);

  // hoops
  const hoopNear = makeHoop(); group.add(hoopNear); // on the group (not the gym) so the driveway has a hoop too
  const hoopFar = makeHoop(); hoopFar.rotation.y = Math.PI; hoopFar.position.z = COURT.farHoop; group.add(hoopFar);
  const hoops = [hoopNear, hoopFar];

  // ---- gym shell: plaster walls, padded wainscot, pilasters, doors, banners, scoreboard
  const plaster = (w, h) => pbr(tex.concrete({ size: 256, color: [232, 222, 202], joints: 0 }), w / 6, h / 6, { normalScale: new T.Vector2(0.18, 0.18) });
  for (const zz of [-HD, HD]) plane(G, HW * 2, HH, plaster(HW * 2, HH), 0, HH / 2, zz, 0, zz < 0 ? 0 : Math.PI);
  for (const xx of [-HW, HW]) plane(G, HD * 2, HH, plaster(HD * 2, HH), xx, HH / 2, 0, 0, xx < 0 ? Math.PI / 2 : -Math.PI / 2);
  // wainscot (padded panels) + top trim + skirting
  const panels = [], trims = [], pil = [];
  const wallRuns = [[0, -HD + 0.04, 0, HW * 2], [0, HD - 0.04, Math.PI, HW * 2], [-HW + 0.04, 0, Math.PI / 2, HD * 2], [HW - 0.04, 0, -Math.PI / 2, HD * 2]];
  for (const [cx, cz0, ry, ln] of wallRuns) {
    const n = Math.round(ln / 1.25), pw = ln / n, c = Math.cos(ry), s = Math.sin(ry);
    for (let i = 0; i < n; i++) { const o = -ln / 2 + (i + 0.5) * pw; panels.push(placed(boxGeo(pw - 0.04, 2.1, 0.07, 1.5), cx + o * c, 1.15, cz0 - o * s, 0, ry, 0)); }
    const inward = new T.Vector3(Math.sin(ry), 0, Math.cos(ry)); // the room side of this wall
    trims.push(placed(boxGeo(ln, 0.08, 0.12, 1.5), cx + inward.x * 0.04, 2.24, cz0 + inward.z * 0.04, 0, ry, 0));
    trims.push(placed(boxGeo(ln, 0.16, 0.1, 1.5), cx + inward.x * 0.04, 0.08, cz0 + inward.z * 0.04, 0, ry, 0));
  }
  for (let i = 0; i <= 4; i++) for (const zz of [-HD, HD]) pil.push(placed(boxGeo(0.45, HH, 0.3, 3), -HW + 0.6 + i * (HW * 2 - 1.2) / 4, HH / 2, zz + (zz < 0 ? 0.15 : -0.15)));
  for (let i = 0; i <= 8; i++) for (const xx of [-HW, HW]) pil.push(placed(boxGeo(0.3, HH, 0.45, 3), xx + (xx < 0 ? 0.15 : -0.15), HH / 2, -HD + 0.6 + i * (HD * 2 - 1.2) / 8));
  const padTex = tex.rubber({ size: 128, color: [255, 255, 255], rough: 0.7 });
  for (const k of [padTex.map, padTex.roughnessMap, padTex.normalMap]) k.repeat.set(1, 1);
  meshOf(panels, new T.MeshStandardMaterial({ color: '#b9582c', map: padTex.map, roughnessMap: padTex.roughnessMap, normalMap: padTex.normalMap, roughness: 1 }), G, false);
  meshOf(trims, new T.MeshStandardMaterial({ color: '#d9c7a6', roughness: 0.45 }), G, false);
  meshOf(pil, new T.MeshStandardMaterial({ color: '#d3cfc3', roughness: 0.9 }), G, false);
  // stanchion pads on the end walls behind each hoop, doors, exit signs
  const doorMat = new T.MeshStandardMaterial({ color: '#7e8a90', roughness: 0.4, metalness: 0.55 });
  meshOf([placed(boxGeo(2.4, 2.5, 0.08, 1), -8, 1.25, -HD + 0.14), placed(boxGeo(2.4, 2.5, 0.08, 1), 8, 1.25, HD - 0.14), placed(boxGeo(0.08, 2.5, 2.4, 1), HW - 0.14, 1.25, -7), placed(boxGeo(0.08, 2.5, 2.4, 1), -HW + 0.14, 1.25, 7)], doorMat, G, false);
  const exitM = new T.MeshBasicMaterial({ color: new T.Color(0.2, 1.6, 0.5) });
  for (const [x, z, ry] of [[-8, -HD + 0.16, 0], [8, HD - 0.16, 0], [HW - 0.16, -7, Math.PI / 2], [-HW + 0.16, 7, Math.PI / 2]]) { const e = new T.Mesh(new T.BoxGeometry(0.7, 0.22, 0.06), exitM); e.position.set(x, 2.95, z); e.rotation.y = ry; G.add(e); }
  // scoreboard + banners
  const sbTex = (() => { const c = document.createElement('canvas'); c.width = 384; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#0d1115'; x.fillRect(0, 0, 384, 128); x.fillStyle = '#ffb341'; x.font = '700 70px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('42  :  38', 192, 56); x.font = '700 22px monospace'; x.fillStyle = '#9fe0ff'; x.fillText('HOME     Q3     GUEST', 192, 108); return new T.CanvasTexture(c); })();
  const sb = new T.Mesh(new T.PlaneGeometry(3.6, 1.2), new T.MeshBasicMaterial({ map: sbTex, color: new T.Color(1.25, 1.25, 1.25) })); sb.position.set(3.1, 6.2, HD - 0.06); sb.rotation.y = Math.PI; G.add(sb);
  const sbFrame = new T.Mesh(new T.BoxGeometry(3.8, 1.4, 0.1), new T.MeshStandardMaterial({ color: '#1c2227', roughness: 0.5, metalness: 0.4 })); sbFrame.position.set(3.1, 6.2, HD - 0.1); G.add(sbFrame);
  const banner = (x, z, ry, col, txt) => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = col; g.fillRect(0, 0, 128, 256); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 5; g.strokeRect(7, 7, 114, 242);
    g.translate(64, 128); g.rotate(-Math.PI / 2); g.fillStyle = 'rgba(255,255,255,.92)'; g.font = '800 26px "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 2);
    const m = new T.Mesh(new T.PlaneGeometry(1.8, 3.2), new T.MeshStandardMaterial({ map: new T.CanvasTexture(c), roughness: 0.9 })); m.position.set(x, 4.1, z); m.rotation.y = ry; G.add(m);
  };
  banner(-HW + 0.06, -5, Math.PI / 2, '#1f5d73', 'CHAMPIONS'); banner(-HW + 0.06, 10, Math.PI / 2, '#8a2f3a', 'TEAMWORK');
  banner(HW - 0.06, -10, -Math.PI / 2, '#2e6a3c', 'HUSTLE'); banner(HW - 0.06, 0, -Math.PI / 2, '#6b4a1c', 'FAIR PLAY');

  // ---- windows (side walls), bleachers, benches
  const winDet = makeHallDetails({ width: HW * 2, depth: HD * 2, height: HH, kind: 'indoor', seed: 4, windows: true, bleachers: false, rafters: false, fixtures: false, props: false });
  G.add(winDet);
  const winPos = winDet.userData.windowPositions || [];
  // bleachers: tiers that rise towards the wall, on the right side (the left side keeps the windows clear for the sun shafts)
  {
    const wt = tex.wood({ size: 256, planks: 6, len: 2, color: [176, 128, 82], seed: 9 });
    const wm = new T.MeshStandardMaterial({ map: wt.map, roughnessMap: wt.roughnessMap, normalMap: wt.normalMap, roughness: 1 });
    const steel = new T.MeshStandardMaterial({ color: '#4a5258', roughness: 0.5, metalness: 0.8 });
    const seats = [], frame = [], L = 14, tiers = 4, x0 = HW - 0.15;
    for (let t = 0; t < tiers; t++) {
      const y = 0.4 * (t + 1), x = x0 - 0.45 - (tiers - 1 - t) * 0.8;
      seats.push(placed(boxGeo(0.7, 0.06, L, 1.8), x, y, 0)); seats.push(placed(boxGeo(0.04, 0.38, L, 1.8), x - 0.33, y - 0.2, 0));
      for (let k = 0; k <= 7; k++) frame.push(placed(boxGeo(0.05, y, 0.05), x + 0.28, y / 2, -L / 2 + k * L / 7));
    }
    const xf = x0 - 0.45 - (tiers - 1) * 0.8 - 0.4;
    frame.push(placed(boxGeo(0.04, 0.04, L), xf, 0.95, 0));
    for (let k = 0; k <= 4; k++) frame.push(placed(boxGeo(0.04, 0.9, 0.04), xf, 0.5, -L / 2 + k * L / 4));
    meshOf(seats, wm, G); meshOf(frame, steel, G);
  }
  // team benches with bags, bottles and towels, on both sides of the halfway line
  {
    const benchTex = tex.wood({ size: 256, planks: 4, len: 2, color: [150, 106, 70], seed: 21 });
    const benchWood = new T.MeshStandardMaterial({ map: benchTex.map, roughnessMap: benchTex.roughnessMap, normalMap: benchTex.normalMap, roughness: 1 });
    const steel = new T.MeshStandardMaterial({ color: '#3c4449', roughness: 0.5, metalness: 0.8 });
    const slats = [], legs = [];
    const spots = [[-8.9, 3, Math.PI / 2], [-8.9, -3.5, Math.PI / 2], [8.9, -1.5, -Math.PI / 2], [8.9, 5.5, -Math.PI / 2]];
    for (const [x, z, ry] of spots) {
      const c = Math.cos(ry), s = Math.sin(ry), at = (lx, ly, lz) => [x + lx * c + lz * s, ly, z - lx * s + lz * c];
      for (let k = 0; k < 3; k++) slats.push(placed(boxGeo(0.14, 0.04, 2.4, 1.8), ...at(-0.17 + k * 0.17, 0.46, 0), 0, ry, 0));
      for (const lz of [-1.05, 1.05]) legs.push(placed(boxGeo(0.05, 0.46, 0.4), ...at(0, 0.23, lz), 0, ry, 0));
    }
    meshOf(slats, benchWood, G); meshOf(legs, steel, G);
    const cols = ['#e2572b', '#2a64b8', '#1d1f24', '#d9a521'];
    const fab = tex.rubber({ size: 128, color: [255, 255, 255], rough: 0.8 });
    const bagG = capsuleGeo(0.15, 0.62);
    spots.forEach(([x, z, ry], i) => {
      const c = Math.cos(ry), s = Math.sin(ry), at = (lx, ly, lz) => [x + lx * c + lz * s, ly, z - lx * s + lz * c];
      const bag = new T.Mesh(bagG, new T.MeshStandardMaterial({ color: cols[i % 4], map: fab.map, normalMap: fab.normalMap, roughnessMap: fab.roughnessMap, roughness: 1 }));
      bag.position.set(...at(0, 0.64, -0.7)); bag.rotation.y = ry + 0.2 * (i - 1.5); bag.castShadow = true; bag.receiveShadow = true; G.add(bag);
      const bt = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 0.2, 12), new T.MeshStandardMaterial({ color: ['#7cc7e8', '#e8e8e8', '#9be0a0'][i % 3], roughness: 0.12, transparent: true, opacity: 0.82 }));
      bt.position.set(...at(0.0, 0.58, 0.55)); bt.castShadow = true; G.add(bt);
      const towel = new T.Mesh(new T.BoxGeometry(0.34, 0.025, 0.5), new T.MeshStandardMaterial({ color: ['#f2f2ee', '#8ec6e6', '#f2c27a'][i % 3], roughness: 1 }));
      towel.position.set(...at(-0.05, 0.495, 0.1)); towel.rotation.y = ry + 0.25 * i; towel.castShadow = true; G.add(towel);
      const bp = at(0.5, BALL_R, 0.3); looseBall(G, bp[0], bp[2], BALL_R, i);
    });
  }
  // ball cart in the corner behind the near baseline, a stack of cones, loose balls and bottles on the apron
  {
    const steel = new T.MeshStandardMaterial({ color: '#2f3a42', roughness: 0.4, metalness: 0.8 });
    const cx0 = -9.4, cz0 = -HD + 2.2, parts = [];
    for (const [dx, dz] of [[-0.5, -0.35], [0.5, -0.35], [-0.5, 0.35], [0.5, 0.35]]) parts.push(placed(boxGeo(0.04, 0.8, 0.04), cx0 + dx, 0.45, cz0 + dz));
    for (const y of [0.2, 0.82]) { parts.push(placed(boxGeo(1.08, 0.03, 0.04), cx0, y, cz0 - 0.35)); parts.push(placed(boxGeo(1.08, 0.03, 0.04), cx0, y, cz0 + 0.35)); parts.push(placed(boxGeo(0.04, 0.03, 0.74), cx0 - 0.52, y, cz0)); parts.push(placed(boxGeo(0.04, 0.03, 0.74), cx0 + 0.52, y, cz0)); }
    meshOf(parts, steel, G);
    for (let i = 0; i < 8; i++) looseBall(G, cx0 - 0.3 + (i % 3) * 0.3, cz0 - 0.2 + Math.floor(i / 3) * 0.2, 0.34, i);
    looseBall(G, cx0 + 1.4, cz0 + 0.3, BALL_R, 2); looseBall(G, -5.9, -HD + 3.6 + 0.0, BALL_R, 5);
    looseBall(G, 8.9, HD - 4, BALL_R, 1); looseBall(G, 9.6, 12.5, BALL_R, 3);
    const cone = new T.ConeGeometry(0.1, 0.24, 14), base = new T.BoxGeometry(0.22, 0.015, 0.22);
    const cm = new T.MeshStandardMaterial({ color: '#ff7a1a', roughness: 0.55 });
    for (let k = 0; k < 4; k++) { const c1 = new T.Mesh(cone, cm); c1.position.set(9.5, 0.12 + 0.0, -HD + 2.6 + k * 0.0); c1.position.z = -HD + 2.4 + k * 0.32; c1.castShadow = true; G.add(c1); const b1 = new T.Mesh(base, cm); b1.position.set(9.5, 0.008, c1.position.z); G.add(b1); }
    const bm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, transparent: true, opacity: 0.8 });
    for (const [x, z, c] of [[-8.3, 8.2, 0xe6f2ff], [8.4, 14, 0xbfe9c8], [-8.5, -6.2, 0xffe2b5]]) { const m = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 0.22, 12), bm.clone()); m.material.color.setHex(c); m.position.set(x, 0.11, z); m.castShadow = true; G.add(m); }
  }

  // ---- ceiling: roof deck, trusses, ducts, high-bay fixtures (this group is hidden when the camera looks down from above it)
  const ceiling = new T.Group(); ceiling.name = 'gym-ceiling'; G.add(ceiling);
  plane(ceiling, HW * 2, HD * 2, pbr(tex.concrete({ size: 256, color: [120, 124, 128], joints: 4 }), HW * 2 / 4, HD * 2 / 4), 0, HH, 0, Math.PI / 2);
  ceiling.add(makeHallDetails({ width: HW * 2, depth: HD * 2, height: HH, kind: 'indoor', seed: 4, windows: false, bleachers: false, rafters: true, fixtures: false, props: false }));
  const lights = [];
  {
    const housing = [], cables = [], pan = [];
    const fy = HH - 2.7, rowsX = [-4.6, 4.6], zs = [-14, -7, 0, 7, 14];
    for (const x of rowsX) for (const z of zs) {
      const hg = new T.CylinderGeometry(0.2, 0.42, 0.24, 18); housing.push(placed(hg, x, fy, z));
      const dg = new T.CircleGeometry(0.4, 18); dg.rotateX(Math.PI / 2); // faces down
      pan.push(placed(dg, x, fy - 0.125, z));
      for (const sx of [-0.18, 0.18]) cables.push(placed(new T.CylinderGeometry(0.008, 0.008, HH - fy, 4), x + sx, fy + (HH - fy) / 2, z));
      lights.push({ from: [x, fy - 0.15, z + cz], dir: [0, -1, 0], length: fy - 0.1, radius: 1.9, color: '#fff1d4', intensity: 0.9 });
    }
    meshOf(housing, new T.MeshStandardMaterial({ color: '#2b3034', roughness: 0.4, metalness: 0.7 }), ceiling, false);
    meshOf(cables, new T.MeshStandardMaterial({ color: '#4a5258', roughness: 0.5, metalness: 0.8 }), ceiling, false);
    const pm = meshOf(pan, new T.MeshBasicMaterial({ color: new T.Color(2.4, 2.25, 1.9), side: T.DoubleSide }), ceiling, false); pm.receiveShadow = false;
  }
  // soft sun shafts coming through the left windows
  winPos.filter((p) => p[0] < 0).forEach((p, i) => { if (i % 2 === 1) lights.push({ from: [p[0] + 0.15, p[1], p[2] + cz], dir: [0.64, -0.7, 0.14], length: 13.5, radius: 2.2, color: '#ffe6bd', intensity: 1.0 }); });

  // =============================================================== DRIVEWAY
  const drive = new T.Group(); drive.name = 'driveway'; group.add(drive); drive.visible = false;
  const lawn = makeGrass({ exclude: [{ x0: -4.9, x1: 4.9, z0: -2.6, z1: 14.2 }, { x0: -11.5, x1: 11.5, z0: -10, z1: -2.3 }], area: { x0: -24, x1: 24, z0: -10, z1: 32 }, seed: 3, quality: qf, tufts: 3600, flowers: 260, pebbles: 300, y: 0 });
  drive.add(lawn); update.push(lawn.userData.update);
  // paved slab, an acrylic play pad on it, kerb stones
  const concT = tex.concrete({ size: texSize >> 1 || 256, color: [176, 172, 164], joints: 2 });
  const slab = flat(drive, 9.6, 16.8, pbr(concT, 9.6 / 4, 16.8 / 4, { normalScale: new T.Vector2(0.45, 0.45) }), 0, 0.004, 5.8);
  const padT = tex.court({ size: 256, color: [150, 66, 50], rough: 0.5 });
  const pad = flat(drive, 7, 9, pbr(padT, 7 / 1.5, 9 / 1.5, { normalScale: new T.Vector2(0.5, 0.5) }), 0, 0.006, 3.6);
  const padLine = new T.MeshBasicMaterial({ color: '#f4efe4' });
  for (const [x0, z0, x1, z1] of [[-3.5, -0.9, 3.5, -0.9], [-3.5, 8.1, 3.5, 8.1], [-3.5, -0.9, -3.5, 8.1], [3.5, -0.9, 3.5, 8.1]]) {
    const l = Math.hypot(x1 - x0, z1 - z0) + 0.06; const m = new T.Mesh(new T.PlaneGeometry(0.06, l), padLine);
    m.rotation.set(-Math.PI / 2, 0, Math.abs(x1 - x0) > 0 ? Math.PI / 2 : 0); m.position.set((x0 + x1) / 2, 0.008, (z0 + z1) / 2); drive.add(m);
  }
  const kerbG = [placed(boxGeo(0.18, 0.1, 16.8, 1), -4.9, 0.05, 5.8), placed(boxGeo(0.18, 0.1, 16.8, 1), 4.9, 0.05, 5.8), placed(boxGeo(9.98, 0.1, 0.18, 1), 0, 0.05, 14.3)];
  meshOf(kerbG, pbr(tex.concrete({ size: 128, color: [196, 192, 184], joints: 0 }), 1, 1), drive, false);

  // the house: brick front, roof, windows, door with steps and a lamp
  {
    const brickT = tex.brick({ size: 256, color: [168, 92, 66] });
    const front = plane(drive, 24, 6, pbr(brickT, 24 / 0.9, 6 / 0.6, { normalScale: new T.Vector2(0.8, 0.8) }), 0, 3, -2.45);
    const sideM = pbr(tex.brick({ size: 256, color: [168, 92, 66] }), 8 / 0.9, 6 / 0.6);
    for (const sx of [-12, 12]) plane(drive, 8, 6, sideM, sx, 3, -6.45, 0, sx < 0 ? -Math.PI / 2 : Math.PI / 2);
    // roof (shallow hip, seen from above) and eaves
    const roofT = tex.rubber({ size: 256, color: [118, 66, 54], rough: 0.8 });
    const roof = new T.Mesh(boxGeo(24.8, 0.35, 9, 1.5), pbr(roofT, 1, 1, { normalScale: new T.Vector2(0.9, 0.9) })); roof.position.set(0, 6.15, -6.3); roof.castShadow = true; roof.receiveShadow = true; drive.add(roof);
    const eave = new T.Mesh(boxGeo(24.8, 0.22, 0.4, 1), new T.MeshStandardMaterial({ color: '#f1ece0', roughness: 0.7 })); eave.position.set(0, 5.95, -1.9); eave.castShadow = true; drive.add(eave);
    // windows with frames, sills and shutters
    const frames = [], sills = [], glass = [];
    for (const [x, y, w, h] of [[-8.6, 3.2, 2.0, 1.6], [-1.2, 3.2, 2.6, 1.6], [5.2, 3.2, 2.0, 1.6], [9.4, 3.2, 2.0, 1.6], [-8.6, 0.0, 0, 0]]) {
      if (!w) continue;
      frames.push(placed(boxGeo(w + 0.2, 0.1, 0.12, 1), x, y + h / 2 + 0.05, -2.4), placed(boxGeo(w + 0.2, 0.1, 0.12, 1), x, y - h / 2 - 0.05, -2.4));
      frames.push(placed(boxGeo(0.1, h, 0.12, 1), x - w / 2 - 0.05, y, -2.4), placed(boxGeo(0.1, h, 0.12, 1), x + w / 2 + 0.05, y, -2.4), placed(boxGeo(0.06, h, 0.1, 1), x, y, -2.4), placed(boxGeo(w, 0.06, 0.1, 1), x, y, -2.4));
      sills.push(placed(boxGeo(w + 0.5, 0.08, 0.3, 1), x, y - h / 2 - 0.12, -2.3));
      glass.push(placed(new T.PlaneGeometry(w, h), x, y, -2.38));
    }
    meshOf(frames, new T.MeshStandardMaterial({ color: '#f4f0e6', roughness: 0.55 }), drive, false);
    meshOf(sills, new T.MeshStandardMaterial({ color: '#cfc9bb', roughness: 0.8 }), drive, false);
    const gl = meshOf(glass, new T.MeshStandardMaterial({ color: '#233845', roughness: 0.04, metalness: 0.55 }), drive, false);
    // upper windows
    const up = []; for (const x of [-8.6, -1.2, 5.2, 9.4]) { up.push(placed(boxGeo(2.1, 0.08, 0.1, 1), x, 5.15, -2.4)); }
    // door + steps + lamp
    const doorT = tex.wood({ size: 256, planks: 5, len: 2, color: [108, 70, 44], seed: 31 });
    const door = new T.Mesh(boxGeo(1.5, 2.4, 0.08, 1.4), new T.MeshStandardMaterial({ map: doorT.map, roughnessMap: doorT.roughnessMap, normalMap: doorT.normalMap, roughness: 1 })); door.position.set(-5, 1.2, -2.38); door.castShadow = true; drive.add(door);
    meshOf([placed(boxGeo(1.8, 0.14, 0.14, 1), -5, 2.47, -2.38), placed(boxGeo(0.14, 2.4, 0.14, 1), -5.87, 1.2, -2.38), placed(boxGeo(0.14, 2.4, 0.14, 1), -4.13, 1.2, -2.38)], new T.MeshStandardMaterial({ color: '#f4f0e6', roughness: 0.55 }), drive, false);
    meshOf([placed(boxGeo(2.6, 0.16, 0.9, 1), -5, 0.08, -1.95), placed(boxGeo(2.1, 0.16, 0.6, 1), -5, 0.24, -2.1)], pbr(tex.concrete({ size: 128, color: [186, 180, 170], joints: 0 }), 1, 1), drive);
    const knob = new T.Mesh(new T.SphereGeometry(0.04, 10, 8), new T.MeshStandardMaterial({ color: '#c8a24a', metalness: 0.9, roughness: 0.3 })); knob.position.set(-4.4, 1.15, -2.31); drive.add(knob);
    const lamp = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.2, 1.5) })); lamp.position.set(-3.8, 2.7, -2.3); drive.add(lamp);
    // rain pipes, a meter box, a hose reel and a pot plant
    meshOf([placed(new T.CylinderGeometry(0.05, 0.05, 6, 8), -11.3, 3, -2.3), placed(new T.CylinderGeometry(0.05, 0.05, 6, 8), 11.3, 3, -2.3)], new T.MeshStandardMaterial({ color: '#5c6468', roughness: 0.4, metalness: 0.7 }), drive, false);
    const pot = new T.Mesh(new T.CylinderGeometry(0.3, 0.22, 0.45, 14), new T.MeshStandardMaterial({ color: '#b5683e', roughness: 0.85 })); pot.position.set(-3.1, 0.23, -1.7); pot.castShadow = true; drive.add(pot);
    const bush = new T.IcosahedronGeometry(0.42, 2); bush.scale(1, 0.9, 1);
    const gt = tex.grass({ size: 256 });
    const plant = new T.Mesh(bush, new T.MeshStandardMaterial({ map: gt.map, normalMap: gt.normalMap, roughnessMap: gt.roughnessMap, color: '#6f9a58', roughness: 1 })); plant.position.set(-3.1, 0.75, -1.7); plant.castShadow = true; drive.add(plant);
  }
  // wooden fences down both sides and across the back, with a gate
  {
    const wt = tex.wood({ size: 256, planks: 8, len: 2, color: [168, 124, 84], seed: 41 });
    const fm = new T.MeshStandardMaterial({ map: wt.map, roughnessMap: wt.roughnessMap, normalMap: wt.normalMap, roughness: 1 });
    const boards = [], posts = [];
    const run = (x0, z0, x1, z1) => {
      const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 0.16), ry = -Math.atan2(z1 - z0, x1 - x0);
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, h = 1.5 + 0.06 * Math.sin(i * 3.7); boards.push(placed(boxGeo(0.14, h, 0.03, 1.2), x0 + (x1 - x0) * t, h / 2, z0 + (z1 - z0) * t, 0, ry, 0)); }
      const np = Math.ceil(l / 2.4); for (let i = 0; i <= np; i++) posts.push(placed(boxGeo(0.12, 1.7, 0.12, 1.2), x0 + (x1 - x0) * i / np, 0.85, z0 + (z1 - z0) * i / np));
      for (const y of [0.3, 1.1]) boards.push(placed(boxGeo(l, 0.08, 0.04, 1.2), (x0 + x1) / 2, y, (z0 + z1) / 2 - 0.035 * Math.cos(ry), 0, ry, 0));
    };
    run(-5.6, -2.4, -5.6, 16.4); run(5.6, -2.4, 5.6, 16.4); run(-5.6, 16.4, 5.6, 16.4);
    meshOf(boards, fm, drive); meshOf(posts, new T.MeshStandardMaterial({ map: wt.map, roughnessMap: wt.roughnessMap, normalMap: wt.normalMap, color: '#9b8268', roughness: 1 }), drive);
  }
  // trees, hedge and far scenery
  const treeArea = { x0: -34, x1: 34, z0: -12, z1: 46 }, treeOut = [{ x0: -12.5, x1: 12.5, z0: -12, z1: -1.5 }, { x0: -7.4, x1: 7.4, z0: -12, z1: 18 }];
  for (const [sp, n, sd, h] of [['broadleaf', 14, 11, [7, 10.5]], ['conifer', 8, 21, [8, 12]], ['palm', 4, 31, [6, 8]]]) {
    const tg = makeTrees({ species: sp, count: Math.max(3, Math.round(n * qf)), area: treeArea, exclude: treeOut, seed: sd, height: h });
    drive.add(tg); update.push(tg.userData.update);
  }
  {
    const bush = new T.IcosahedronGeometry(1, 2);
    const bp = bush.attributes.position;
    for (let i = 0; i < bp.count; i++) { const k = 0.85 + 0.3 * Math.abs(Math.sin(bp.getX(i) * 7 + bp.getZ(i) * 5)); bp.setXYZ(i, bp.getX(i) * k, bp.getY(i) * k * 0.8, bp.getZ(i) * k); }
    bush.computeVertexNormals();
    const gt = tex.grass({ size: 256 });
    const bm = new T.MeshStandardMaterial({ map: gt.map, normalMap: gt.normalMap, roughnessMap: gt.roughnessMap, color: '#7a9a60', roughness: 1 });
    drive.add(scatter({ geometry: bush, material: bm, count: Math.round(34 * qf) + 6, area: { x0: -20, x1: 20, z0: -2, z1: 28 }, exclude: [{ x0: -6.4, x1: 6.4, z0: -3, z1: 17.6 }, { x0: -12, x1: 12, z0: -12, z1: -1 }], seed: 9, scale: [0.45, 1.1], y: 0.3, colorJitter: 0.4, castShadow: true }));
    // a hedge along the front of the house
    drive.add(scatter({ geometry: bush, material: bm, count: 16, area: { x0: -11, x1: 11, z0: -1.9, z1: -1.7 }, exclude: [{ x0: -7, x1: -2.8, z0: -3, z1: 0 }], seed: 12, scale: [0.35, 0.55], y: 0.28, colorJitter: 0.3, castShadow: true }));
  }
  const skyline = makeSkyline({ haze: '#bcd8ee', radius: 80, seed: 5 });
  drive.add(skyline);
  // loose details: balls, cones, bottles, leaves, a skipping rope
  {
    looseBall(drive, 2.3, 1.3, BALL_R, 0.5); looseBall(drive, -4.1, 7.5, BALL_R, 1.2); looseBall(drive, 7.6, 11.0, BALL_R, 0.2);
    const cone = new T.ConeGeometry(0.1, 0.24, 14), cm = new T.MeshStandardMaterial({ color: '#ff7a1a', roughness: 0.55 });
    for (const [x, z] of [[4.2, 0.4], [4.35, 0.6], [4.1, 0.75]]) { const c1 = new T.Mesh(cone, cm); c1.position.set(x, 0.12, z); c1.castShadow = true; drive.add(c1); }
    const bm = new T.MeshStandardMaterial({ color: '#8fd0ee', roughness: 0.12, transparent: true, opacity: 0.8 });
    for (const [x, z] of [[-4.2, 1.2], [4.3, 9.4]]) { const m = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 0.22, 12), bm); m.position.set(x, 0.11, z); m.castShadow = true; drive.add(m); }
    const leaf = new T.CircleGeometry(0.05, 7); leaf.scale(1, 1.5, 1); leaf.rotateX(-Math.PI / 2);
    const lm = new T.MeshStandardMaterial({ color: '#b98a3a', roughness: 0.9, side: T.DoubleSide });
    drive.add(scatter({ geometry: leaf, material: lm, count: Math.round(90 * qf) + 10, area: { x0: -4.8, x1: 4.8, z0: -2.3, z1: 14.2 }, seed: 17, scale: [0.7, 1.5], y: 0.012, colorJitter: 0.5 }));
    // a flat water-bottle puddle-free chalk mark: hopscotch squares on the slab
    const ch = new T.MeshBasicMaterial({ color: '#f6f1e2', transparent: true, opacity: 0.55, depthWrite: false });
    for (let k = 0; k < 6; k++) { const m = new T.Mesh(new T.PlaneGeometry(0.34, 0.34), ch); m.rotation.x = -Math.PI / 2; m.position.set(-4.0 + (k % 2) * 0.36, 0.009, 11.0 + Math.floor(k / 2) * 0.36 + 0.0); drive.add(m); }
  }

  // ---- bookkeeping
  const info = {
    court: { floor: gymFloor, extraFloors, lights, preset: 'indoor', fog: [70, 170], ceiling, ceilingY: HH - 0.4 },
    driveway: { floor: slab, extraFloors: [pad], lights: [], preset: 'outdoor', fog: [60, 150], ceiling: null },
  };
  const out = {
    group, court, drive, hoops, info, venue: 'court', stats,
    setVenue(v) {
      const dv = v === 'driveway';
      court.visible = !dv; drive.visible = dv; hoopFar.visible = !dv; out.venue = dv ? 'driveway' : 'court';
    },
    update(t) { for (const f of update) f(t); },
  };
  out.floor = gymFloor; // (the viewer asks info[venue].floor)
  return out;
}


export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#ffffff', '#d8b890', 0.8));
  const sun = new T.DirectionalLight('#fff4e0', 0.85);
  sun.position.set(7, 15, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -11; c.right = 11; c.top = 11; c.bottom = -11; c.near = 1; c.far = 40;
  sun.target.position.set(0, 0, 5);
  scene.add(sun.target);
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
  const l = makeLabel(m.text, { size: (m.s || 0.42) * 0.7, bg: m.bg, fg: m.fg });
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

// a ring at height y around (x,z): a "reach up to here" height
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

// a traffic cone (or a bottle marker) standing on the floor
export function markCone(m) {
  const g = new T.Group();
  const cone = new T.Mesh(new T.ConeGeometry(0.1, 0.26, 14), new T.MeshStandardMaterial({ color: m.c || '#ff7a1a', roughness: 0.6 }));
  cone.position.set(m.x, 0.13, m.z); cone.castShadow = true; g.add(cone);
  const base = new T.Mesh(new T.BoxGeometry(0.22, 0.02, 0.22), new T.MeshStandardMaterial({ color: m.c || '#ff7a1a' }));
  base.position.set(m.x, 0.01, m.z); g.add(base);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.34 }); l.position.set(m.x, 0.65, m.z); g.add(l); }
  return g;
}

// a basketball lying on the floor (or at height m.y)
export function markBall(m) {
  const g = new T.Group();
  const b = makeBallMesh(); b.position.set(m.x, m.y ?? 0.12, m.z); g.add(b);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.34 }); l.position.set(m.x, (m.y ?? 0.12) + 0.4, m.z); g.add(l); }
  return g;
}

// a plain line on the floor between points [x, z], optionally dashed look via lower opacity
export function markLine(m) {
  const g = new T.Group();
  const n = m.pts.length;
  for (let i = 0; i < n - 1; i++) {
    const [x0, z0] = m.pts[i], [x1, z1] = m.pts[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    const s = new T.Mesh(new T.PlaneGeometry(m.w || 0.06, len), new T.MeshBasicMaterial({ color: parseColor(m.c || '#ffffff'), transparent: true, opacity: m.o ?? 0.9, depthWrite: false }));
    s.rotation.order = 'YXZ'; s.rotation.x = -Math.PI / 2; s.rotation.y = Math.atan2(x1 - x0, z1 - z0);
    s.position.set((x0 + x1) / 2, 0.02, (z0 + z1) / 2); g.add(s);
  }
  return g;
}

export function buildMark(m) {
  switch (m.t) {
    case 'zone': return markZone(m);
    case 'disc': return markDisc(m);
    case 'label': return markLabel(m);
    case 'arrow': return markArrow(m);
    case 'ring': return markRing(m);
    case 'cone': return markCone(m);
    case 'ball': return markBall(m);
    case 'line': return markLine(m);
    default: return new T.Group();
  }
}
