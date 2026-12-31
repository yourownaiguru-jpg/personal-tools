// The venue: a FIBA-size basketball court (28 m x 15 m) with hoops, plus a "driveway" venue, and helpers for labels, zones and arrows.
/* global THREE */
import { makeBall as makeBallMesh } from './rig.js';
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
  const font = '800 54px "Trebuchet MS", system-ui, sans-serif';
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 56;
  c.width = w; c.height = 96;
  ctx.font = font;
  ctx.fillStyle = opt.bg || 'rgba(22,48,42,.88)';
  const r = 44;
  ctx.beginPath();
  ctx.moveTo(r, 4); ctx.arcTo(w - 4, 4, w - 4, 92, r); ctx.arcTo(w - 4, 92, 4, 92, r); ctx.arcTo(4, 92, 4, 4, r); ctx.arcTo(4, 4, w - 4, 4, r);
  ctx.fill();
  ctx.fillStyle = opt.fg || '#ffffff';
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  ctx.fillText(text, w / 2, 52);
  const tex = new T.CanvasTexture(c);
  tex.minFilter = T.LinearFilter;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  sp.scale.set(size * (w / 96), size, 1);
  sp.renderOrder = 20;
  return sp;
}


function plankTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#c4925a'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) {
    x.fillStyle = i % 2 ? 'rgba(255,225,170,.10)' : 'rgba(120,70,20,.07)';
    x.fillRect(i * 32, 0, 32, 256);
    x.fillStyle = 'rgba(90,50,10,.28)'; x.fillRect(i * 32, 0, 1.5, 256);
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(10, 10);
  t.anisotropy = 4;
  return t;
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
  const mat = new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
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

export function buildHall(scene) {
  const group = new T.Group();
  scene.add(group);
  const W = COURT.halfW, B = COURT.baseline, F = COURT.farBaseline;
  const cx = 0, cz = (B + F) / 2, len = F - B;

  // ---- the court venue
  const court = new T.Group(); group.add(court);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 70), new T.MeshStandardMaterial({ color: '#8a6a45', roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.002, cz); floor.receiveShadow = true; court.add(floor);
  const wood = new T.Mesh(new T.PlaneGeometry(W * 2 + 2.4, len + 2.4), new T.MeshStandardMaterial({ map: plankTexture(), roughness: 0.55 }));
  wood.rotation.x = -Math.PI / 2; wood.position.set(0, 0.002, cz); wood.receiveShadow = true; court.add(wood);
  const paintM = new T.MeshStandardMaterial({ color: '#3d6fb4', roughness: 0.6, transparent: true, opacity: 0.85 });
  for (const [z0, z1] of [[B, COURT.ftLine], [COURT.farHoop - COURT.ftLine, COURT.farHoop - B]]) {
    const p = new T.Mesh(new T.PlaneGeometry(COURT.keyHalfW * 2, z1 - z0), paintM);
    p.rotation.x = -Math.PI / 2; p.position.set(0, 0.005, (z0 + z1) / 2); p.receiveShadow = true; court.add(p);
  }
  makeLines(court);
  const hoopNear = makeHoop(); court.add(hoopNear);
  const hoopFar = makeHoop(); hoopFar.rotation.y = Math.PI; hoopFar.position.z = COURT.farHoop; court.add(hoopFar);
  // gym walls
  const wallM = new T.MeshStandardMaterial({ color: '#f1e6d2', roughness: 1 });
  const wallLow = new T.MeshStandardMaterial({ color: '#c9743f', roughness: 1 });
  const wall = (w, x, z, ry) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, 9), wallM); m.position.set(x, 4.5, z); m.rotation.y = ry; court.add(m);
    const lo = new T.Mesh(new T.PlaneGeometry(w, 2.2), wallLow); lo.position.set(x + Math.sin(ry) * -0.01, 1.1, z + Math.cos(ry) * 0.01); lo.rotation.y = ry; court.add(lo);
  };
  wall(70, 0, B - 5.5, 0); wall(70, 0, F + 5.5, Math.PI); wall(60, -W - 4.5, cz, Math.PI / 2); wall(60, W + 4.5, cz, -Math.PI / 2);

  // ---- the driveway / apartment venue: one hoop on a pole beside a wall
  const drive = new T.Group(); group.add(drive); drive.visible = false;
  const conc = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ color: '#b8b2a6', roughness: 0.95 }));
  conc.rotation.x = -Math.PI / 2; conc.position.set(0, 0.001, 8); conc.receiveShadow = true; drive.add(conc);
  const pad = new T.Mesh(new T.PlaneGeometry(7, 9), new T.MeshStandardMaterial({ color: '#a39d90', roughness: 0.95 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.003, 4); pad.receiveShadow = true; drive.add(pad);
  const house = new T.Mesh(new T.BoxGeometry(24, 6, 0.3), new T.MeshStandardMaterial({ color: '#f3dcc0', roughness: 1 }));
  house.position.set(0, 3, -2.6); house.receiveShadow = true; drive.add(house);
  const door = new T.Mesh(new T.BoxGeometry(3.2, 2.4, 0.05), new T.MeshStandardMaterial({ color: '#7d5a3c', roughness: 0.9 }));
  door.position.set(-5, 1.2, -2.42); drive.add(door);
  const win = new T.Mesh(new T.BoxGeometry(2.4, 1.4, 0.05), new T.MeshStandardMaterial({ color: '#9ccfe4', roughness: 0.3 }));
  win.position.set(5, 2.6, -2.42); drive.add(win);
  const fence = new T.Mesh(new T.BoxGeometry(0.15, 1.2, 14), new T.MeshStandardMaterial({ color: '#9b7a55', roughness: 1 }));
  fence.position.set(-4.3, 0.6, 5); drive.add(fence);
  const fence2 = fence.clone(); fence2.position.x = 4.3; drive.add(fence2);
  const hoops = [hoopNear, hoopFar];
  return { group, court, drive, hoops, setVenue(v) { court.visible = v !== 'driveway'; drive.visible = v === 'driveway'; hoopFar.visible = v !== 'driveway'; } };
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
