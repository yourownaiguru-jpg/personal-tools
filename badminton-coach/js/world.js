// The hall: floor, court markings, net, lights, plus helpers for labels, zones, arrows and the shuttle.
/* global THREE */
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

export function buildHall(scene) {
  const group = new T.Group();
  scene.add(group);

  // hall floor (warm wood) and the court mat (green) with a darker surround
  const wood = new T.Mesh(new T.PlaneGeometry(40, 44), new T.MeshStandardMaterial({ color: '#9fb8b3', roughness: 0.9 }));
  wood.rotation.x = -Math.PI / 2; wood.receiveShadow = true;
  group.add(wood);
  const surround = new T.Mesh(new T.PlaneGeometry(COURT.halfW * 2 + 3.2, COURT.halfL * 2 + 3.2), new T.MeshStandardMaterial({ color: '#2a6f59', roughness: 0.8 }));
  surround.rotation.x = -Math.PI / 2; surround.position.y = 0.002; surround.receiveShadow = true;
  group.add(surround);
  const mat = new T.Mesh(new T.PlaneGeometry(COURT.halfW * 2, COURT.halfL * 2), new T.MeshStandardMaterial({ color: '#3d9a73', roughness: 0.75 }));
  mat.rotation.x = -Math.PI / 2; mat.position.y = 0.004; mat.receiveShadow = true;
  group.add(mat);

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
  const W = COURT.halfW, L = COURT.halfL, S = COURT.singlesHalfW, SS = COURT.shortSvc, DL = COURT.doublesLongSvc;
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

  // back walls and a gentle skyline so the hall feels like a room
  const wallM = new T.MeshStandardMaterial({ color: '#cfe8e6', roughness: 1 });
  const wallLow = new T.MeshStandardMaterial({ color: '#7fb3a8', roughness: 1 });
  for (const zz of [-17, 17]) {
    const w = new T.Mesh(new T.PlaneGeometry(44, 10), wallM); w.position.set(0, 5, zz); w.rotation.y = zz < 0 ? 0 : Math.PI; group.add(w);
    const lo = new T.Mesh(new T.PlaneGeometry(44, 2.4), wallLow); lo.position.set(0, 1.2, zz + (zz < 0 ? 0.01 : -0.01)); lo.rotation.y = zz < 0 ? 0 : Math.PI; group.add(lo);
  }
  for (const xx of [-13, 13]) {
    const w = new T.Mesh(new T.PlaneGeometry(44, 10), wallM); w.position.set(xx, 5, 0); w.rotation.y = xx < 0 ? Math.PI / 2 : -Math.PI / 2; group.add(w);
    const lo = new T.Mesh(new T.PlaneGeometry(44, 2.4), wallLow); lo.position.set(xx + (xx < 0 ? 0.01 : -0.01), 1.2, 0); lo.rotation.y = xx < 0 ? Math.PI / 2 : -Math.PI / 2; group.add(lo);
  }
  return group;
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
