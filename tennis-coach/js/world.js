// The court: ground, tennis lines, net, windscreens, lights, plus helpers for labels, zones, arrows and the ball.
/* global THREE */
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

export function buildHall(scene) {
  const group = new T.Group();
  scene.add(group);
  const SX = COURT.halfW + 3.66, SZ = COURT.halfL + 6.4; // run-off areas
  const ground = new T.Mesh(new T.PlaneGeometry(240, 240), new T.MeshStandardMaterial({ color: '#58915a', roughness: 1, polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 4 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  group.add(ground);
  const surround = new T.Mesh(new T.PlaneGeometry(SX * 2, SZ * 2), new T.MeshStandardMaterial({ color: '#3f8a5c', roughness: 0.85, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 3 }));
  surround.rotation.x = -Math.PI / 2; surround.position.y = 0.002; surround.receiveShadow = true;
  group.add(surround);
  const mat = new T.Mesh(new T.PlaneGeometry(COURT.halfW * 2, COURT.halfL * 2), new T.MeshStandardMaterial({ color: '#3b78b8', roughness: 0.8, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }));
  mat.rotation.x = -Math.PI / 2; mat.position.y = 0.004; mat.receiveShadow = true;
  group.add(mat);

  // lines
  const lineMat = new T.MeshBasicMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const lw = 0.06;
  const lines = new T.Group(); group.add(lines);
  const line = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0) + lw;
    const m = new T.Mesh(new T.PlaneGeometry(lw, len), lineMat);
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    m.rotation.set(-Math.PI / 2, 0, alongX ? Math.PI / 2 : 0);
    m.position.set((x0 + x1) / 2, 0.007, (z0 + z1) / 2);
    lines.add(m);
  };
  const W = COURT.halfW, L = COURT.halfL, S = COURT.singlesHalfW, V = COURT.svc;
  line(-W, -L, W, -L); line(-W, L, W, L);          // baselines
  line(-W, -L, -W, L); line(W, -L, W, L);          // doubles side lines
  line(-S, -L, -S, L); line(S, -L, S, L);          // singles side lines
  line(-S, -V, S, -V); line(-S, V, S, V);          // service lines
  line(0, -V, 0, V);                                // centre service line
  line(0, -L, 0, -L + 0.2); line(0, L, 0, L - 0.2); // centre marks

  // net: posts, mesh that dips to 0.914 m in the middle, white tape
  const net = new T.Group(); group.add(net);
  const PX = COURT.postX;
  const postM = new T.MeshStandardMaterial({ color: '#27323a', roughness: 0.5, metalness: 0.4 });
  for (const sg of [-1, 1]) {
    const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.055, COURT.postH, 12), postM);
    post.position.set(sg * PX, COURT.postH / 2, 0); post.castShadow = true; net.add(post);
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

  // windscreens (low, dark green) so the court feels like a real one; single-sided, so the camera can always see through from outside
  const wallM = new T.MeshStandardMaterial({ color: '#2f5d46', roughness: 1 });
  for (const zz of [-SZ, SZ]) {
    const w = new T.Mesh(new T.PlaneGeometry(SX * 2, 3), wallM); w.position.set(0, 1.5, zz); w.rotation.y = zz < 0 ? 0 : Math.PI; group.add(w);
  }
  for (const xx of [-SX, SX]) {
    const w = new T.Mesh(new T.PlaneGeometry(SZ * 2, 3), wallM); w.position.set(xx, 1.5, 0); w.rotation.y = xx < 0 ? Math.PI / 2 : -Math.PI / 2; group.add(w);
  }
  return group;
}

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
