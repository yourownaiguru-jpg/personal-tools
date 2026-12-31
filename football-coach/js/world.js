// The grounds: three venues (a small-sided pitch, a full-size pitch and an apartment yard), lights, plus helpers for labels, zones, arrows, goals, cones and the ball.
/* global THREE */
const T = THREE;

// Metres. x runs across the pitch (the near player's right is +x); z runs along it, the halfway line is z = 0. The near player faces -z.
export const PITCH = {
  small: { halfW: 10, halfL: 16, goalW: 4, goalH: 1.9, goalD: 1.2, circle: 2.5, boxW: 10, boxD: 4, spot: 6 },       // 5v5 / 7v7 style
  full: { halfW: 34, halfL: 52.5, goalW: 7.32, goalH: 2.44, goalD: 2, circle: 9.15, boxW: 40.32, boxD: 16.5, sixW: 18.32, sixD: 5.5, spot: 11 },
  yard: { halfW: 4, halfL: 6 },
};
// per-venue render settings: fog distance and shadow area
export const VENUE_CFG = {
  small: { bg: '#bfe3f5', fog: [55, 130], shadow: 11 },
  full: { bg: '#bfe3f5', fog: [260, 520], shadow: 85 },
  yard: { bg: '#d9e6ee', fog: [28, 60], shadow: 9 },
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


// ---------------------------------------------------------------- ball
let _ballTex;
function ballTexture() {
  if (_ballTex) return _ballTex;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 128);
  x.fillStyle = '#1d2733';
  const dots = [[32, 40], [96, 40], [160, 40], [224, 40], [64, 90], [128, 90], [192, 90], [0, 90], [256, 90], [128, 12], [30, 118], [158, 118]];
  for (const [px, py] of dots) {
    x.beginPath();
    for (let k = 0; k < 5; k++) { const ang = -Math.PI / 2 + (k * 2 * Math.PI) / 5; x.lineTo(px + 17 * Math.cos(ang), py + 17 * Math.sin(ang)); }
    x.closePath(); x.fill();
  }
  _ballTex = new T.CanvasTexture(c);
  return _ballTex;
}
export const BALL_R = 0.11;
export function makeBall(r = BALL_R, color = '#ffffff') {
  const m = new T.Mesh(new T.SphereGeometry(r, 20, 14), new T.MeshStandardMaterial({ map: ballTexture(), color, roughness: 0.5 }));
  m.castShadow = true;
  const g = new T.Group(); g.add(m);
  return g;
}

// ---------------------------------------------------------------- goals and cones
export function makeGoal(w = 4, h = 1.9, d = 1.2, color = '#ffffff') {
  const g = new T.Group();
  const pm = new T.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.2 });
  const r = Math.max(0.045, w * 0.009);
  for (const s of [-1, 1]) {
    const p = new T.Mesh(new T.CylinderGeometry(r, r, h, 10), pm); p.position.set(s * w / 2, h / 2, 0); p.castShadow = true; g.add(p);
    const back = new T.Mesh(new T.CylinderGeometry(r * 0.6, r * 0.6, h * 0.9, 8), pm); back.position.set(s * w / 2, h * 0.45, d); g.add(back);
    const side = new T.Mesh(new T.CylinderGeometry(r * 0.5, r * 0.5, d, 8), pm); side.rotation.x = Math.PI / 2; side.position.set(s * w / 2, h * 0.92, d / 2); g.add(side);
  }
  const bar = new T.Mesh(new T.CylinderGeometry(r, r, w + r * 2, 10), pm); bar.rotation.z = Math.PI / 2; bar.position.set(0, h, 0); bar.castShadow = true; g.add(bar);
  const nm = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false });
  const back = new T.Mesh(new T.PlaneGeometry(w, h * 0.92), nm); back.position.set(0, h * 0.46, d); g.add(back);
  const top = new T.Mesh(new T.PlaneGeometry(w, d), nm); top.rotation.x = Math.PI / 2; top.position.set(0, h * 0.92, d / 2); g.add(top);
  for (const s of [-1, 1]) { const sd = new T.Mesh(new T.PlaneGeometry(d, h * 0.92), nm); sd.rotation.y = Math.PI / 2; sd.position.set(s * w / 2, h * 0.46, d / 2); g.add(sd); }
  return g; // opens towards -z (the back of the net is at +z); rotate by PI to face +z
}
export function makeCone(color = '#ff7a1a', s = 1) {
  const g = new T.Group();
  const c = new T.Mesh(new T.ConeGeometry(0.1 * s, 0.24 * s, 14), new T.MeshStandardMaterial({ color, roughness: 0.5 }));
  c.position.y = 0.12 * s; c.castShadow = true; g.add(c);
  const b = new T.Mesh(new T.BoxGeometry(0.24 * s, 0.02 * s, 0.24 * s), new T.MeshStandardMaterial({ color, roughness: 0.6 }));
  b.position.y = 0.01 * s; g.add(b);
  const st = new T.Mesh(new T.CylinderGeometry(0.052 * s, 0.075 * s, 0.05 * s, 12), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }));
  st.position.y = 0.12 * s; g.add(st);
  return g;
}
function flag(color = '#ffd23f') {
  const g = new T.Group();
  const pole = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 1.5, 6), new T.MeshStandardMaterial({ color: '#f5f5f5' })); pole.position.y = 0.75; g.add(pole);
  const cl = new T.Mesh(new T.PlaneGeometry(0.4, 0.28), new T.MeshBasicMaterial({ color, side: T.DoubleSide })); cl.position.set(0.2, 1.35, 0); g.add(cl);
  return g;
}

// ---------------------------------------------------------------- venues
function stripeTexture(c1, c2, n = 2) {
  const c = document.createElement('canvas');
  c.width = 8; c.height = 64 * n;
  const x = c.getContext('2d');
  for (let i = 0; i < n * 2; i++) { x.fillStyle = i % 2 ? c2 : c1; x.fillRect(0, i * 32, 8, 32); }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
function flat(w, d, mat, x, z, y) {
  const m = new T.Mesh(new T.PlaneGeometry(w, d), mat);
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; return m;
}
function tree(x, z, s = 1) {
  const g = new T.Group();
  const tr = new T.Mesh(new T.CylinderGeometry(0.2 * s, 0.28 * s, 2 * s, 8), new T.MeshStandardMaterial({ color: '#7a5535', roughness: 1 })); tr.position.y = s; g.add(tr);
  const cr = new T.Mesh(new T.SphereGeometry(1.5 * s, 12, 10), new T.MeshStandardMaterial({ color: '#3f8f4a', roughness: 1 })); cr.position.y = 3 * s; cr.scale.y = 1.15; g.add(cr);
  g.position.set(x, 0, z); return g;
}

function pitchLines(group, P, lw, withBoxes) {
  const lm = new T.MeshBasicMaterial({ color: '#ffffff' });
  const line = (x0, z0, x1, z1) => {
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const len = Math.hypot(x1 - x0, z1 - z0) + lw;
    const m = new T.Mesh(new T.PlaneGeometry(lw, len), lm);
    m.rotation.set(-Math.PI / 2, 0, alongX ? Math.PI / 2 : 0);
    m.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2);
    group.add(m);
  };
  const W = P.halfW, L = P.halfL;
  line(-W, -L, W, -L); line(-W, L, W, L); line(-W, -L, -W, L); line(W, -L, W, L); line(-W, 0, W, 0);
  const ring = (r, a0, a1, cx, cz, rot) => {
    const m = new T.Mesh(new T.RingGeometry(r - lw / 2, r + lw / 2, 64, 1, a0, a1 - a0), lm);
    m.rotation.x = -Math.PI / 2; m.rotation.z = rot || 0; m.position.set(cx, 0.012, cz); group.add(m);
  };
  ring(P.circle, 0, Math.PI * 2, 0, 0);
  const dot = (x, z, r = 0.14) => { const m = new T.Mesh(new T.CircleGeometry(r, 16), lm); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.013, z); group.add(m); };
  dot(0, 0);
  for (const s of [-1, 1]) {
    const gz = s * L;
    // penalty / keeper box
    line(-P.boxW / 2, gz, -P.boxW / 2, gz - s * P.boxD); line(P.boxW / 2, gz, P.boxW / 2, gz - s * P.boxD); line(-P.boxW / 2, gz - s * P.boxD, P.boxW / 2, gz - s * P.boxD);
    dot(0, gz - s * P.spot);
    if (P.sixW) { line(-P.sixW / 2, gz, -P.sixW / 2, gz - s * P.sixD); line(P.sixW / 2, gz, P.sixW / 2, gz - s * P.sixD); line(-P.sixW / 2, gz - s * P.sixD, P.sixW / 2, gz - s * P.sixD); }
    // penalty arc (the part outside the box)
    if (P.sixW) {
      const r = P.circle, cz = gz - s * P.spot;
      const ang = Math.acos(Math.abs(P.boxD - P.spot) / r);
      const mid = s > 0 ? Math.PI / 2 : -Math.PI / 2; // the ring is drawn in x/y; after the tilt, y becomes -z
      ring(r, mid - ang, mid + ang, 0, cz, 0);
    }
  }
  // corner arcs
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const f = flag(); f.position.set(sx * W, 0, sz * L); group.add(f);
  }
}

export function buildPitch(scene) {
  const root = new T.Group(); scene.add(root);
  const venues = {};

  // ---- small-sided pitch
  {
    const g = new T.Group(); venues.small = g; root.add(g);
    const P = PITCH.small;
    g.add(flat(160, 160, new T.MeshStandardMaterial({ color: '#3c8444', roughness: 1 }), 0, 0, 0));
    const tex = stripeTexture('#4c9a50', '#459249', 1); tex.repeat.set(1, (P.halfL * 2) / 4);
    g.add(flat(P.halfW * 2 + 3, P.halfL * 2 + 3, new T.MeshStandardMaterial({ map: tex, roughness: 0.95 }), 0, 0, 0.004));
    pitchLines(g, P, 0.1);
    for (const s of [-1, 1]) {
      const gl = makeGoal(P.goalW, P.goalH, P.goalD); gl.position.z = s * P.halfL; gl.rotation.y = s < 0 ? Math.PI : 0; g.add(gl); // the net always sits behind the goal line
    }
    // low fence + trees for depth
    const fm = new T.MeshStandardMaterial({ color: '#8fa7b3', roughness: 0.8 });
    for (const s of [-1, 1]) {
      const f1 = new T.Mesh(new T.BoxGeometry(P.halfW * 2 + 6, 0.5, 0.08), fm); f1.position.set(0, 0.25, s * (P.halfL + 3.5)); g.add(f1);
      const f2 = new T.Mesh(new T.BoxGeometry(0.08, 0.5, P.halfL * 2 + 7), fm); f2.position.set(s * (P.halfW + 3), 0.25, 0); g.add(f2);
    }
    for (let i = -3; i <= 3; i++) { g.add(tree(i * 7 + 2, -P.halfL - 9, 1.2)); g.add(tree(i * 7 - 2, P.halfL + 10, 1.1)); }
    for (let i = -2; i <= 2; i++) { g.add(tree(-P.halfW - 9, i * 9, 1.2)); g.add(tree(P.halfW + 9, i * 9 + 3, 1.2)); }
  }

  // ---- full-size pitch
  {
    const g = new T.Group(); venues.full = g; root.add(g);
    const P = PITCH.full;
    g.add(flat(700, 700, new T.MeshStandardMaterial({ color: '#3c8444', roughness: 1 }), 0, 0, 0));
    const tex = stripeTexture('#4c9a50', '#459249', 1); tex.repeat.set(1, (P.halfL * 2) / 10);
    g.add(flat(P.halfW * 2 + 6, P.halfL * 2 + 6, new T.MeshStandardMaterial({ map: tex, roughness: 0.95 }), 0, 0, 0.004));
    pitchLines(g, P, 0.18);
    for (const s of [-1, 1]) {
      const gl = makeGoal(P.goalW, P.goalH, P.goalD); gl.position.z = s * P.halfL; gl.rotation.y = s < 0 ? Math.PI : 0; g.add(gl);
    }
    // stands: simple coloured blocks
    const sm = new T.MeshStandardMaterial({ color: '#8d9aa3', roughness: 1 });
    for (const s of [-1, 1]) {
      const st = new T.Mesh(new T.BoxGeometry(P.halfW * 2 + 20, 5, 6), sm); st.position.set(0, 2.5, s * (P.halfL + 18)); g.add(st);
      const st2 = new T.Mesh(new T.BoxGeometry(6, 5, P.halfL * 2 + 20), sm); st2.position.set(s * (P.halfW + 16), 2.5, 0); g.add(st2);
    }
  }

  // ---- apartment yard
  {
    const g = new T.Group(); venues.yard = g; root.add(g);
    const P = PITCH.yard;
    g.add(flat(120, 120, new T.MeshStandardMaterial({ color: '#8c9aa3', roughness: 1 }), 0, 0, 0));
    const tile = new T.MeshStandardMaterial({ color: '#c9b9a3', roughness: 0.9 });
    g.add(flat(P.halfW * 2, P.halfL * 2, tile, 0, 0, 0.004));
    // tile lines
    const tl = new T.MeshBasicMaterial({ color: '#b3a38c' });
    for (let i = -P.halfW + 1; i < P.halfW; i += 1) g.add(flat(0.02, P.halfL * 2, tl, i, 0, 0.006));
    for (let j = -P.halfL + 1; j < P.halfL; j += 1) g.add(flat(P.halfW * 2, 0.02, tl, 0, j, 0.006));
    // the wall at the far end (a brick wall for wall-passing) and the apartment block behind it
    const brick = new T.MeshStandardMaterial({ color: '#c47a5a', roughness: 1 });
    const wall = new T.Mesh(new T.BoxGeometry(P.halfW * 2 + 2, 2.4, 0.3), brick); wall.position.set(0, 1.2, -P.halfL - 0.15); wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
    const block = new T.Mesh(new T.BoxGeometry(34, 22, 4), new T.MeshStandardMaterial({ color: '#e7dccd', roughness: 1 })); block.position.set(0, 11, -P.halfL - 5); g.add(block);
    const win = new T.MeshBasicMaterial({ color: '#8fb3cc' });
    for (let r = 0; r < 5; r++) for (let c = -7; c <= 7; c++) { const w = new T.Mesh(new T.PlaneGeometry(1.2, 1.5), win); w.position.set(c * 2.2, 5 + r * 3.8, -P.halfL - 2.98); g.add(w); }
    // side buildings and a low boundary wall behind the player
    const side = new T.MeshStandardMaterial({ color: '#d8cfc2', roughness: 1 });
    for (const s of [-1, 1]) {
      const b = new T.Mesh(new T.BoxGeometry(3, 16, P.halfL * 2 + 14), side); b.position.set(s * (P.halfW + 2.5), 8, -2); g.add(b);
    }
    const lowW = new T.Mesh(new T.BoxGeometry(P.halfW * 2 + 5, 1.1, 0.25), new T.MeshStandardMaterial({ color: '#b9ad9d', roughness: 1 })); lowW.position.set(0, 0.55, P.halfL + 0.4); g.add(lowW);
    g.add(tree(-P.halfW - 1.4, P.halfL - 0.5, 0.9)); g.add(tree(P.halfW + 1.4, P.halfL - 0.5, 0.9));
    // planter box
    const pl = new T.Mesh(new T.BoxGeometry(1.4, 0.5, 0.5), new T.MeshStandardMaterial({ color: '#7a5535', roughness: 1 })); pl.position.set(-P.halfW + 0.8, 0.25, P.halfL - 0.4); g.add(pl);
  }

  const set = (name) => { for (const [k, g] of Object.entries(venues)) g.visible = k === name; };
  set('small');
  return { root, venues, set };
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#ffffff', '#8fb58a', 0.8));
  const sun = new T.DirectionalLight('#fff6e8', 0.85);
  sun.position.set(5, 11, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -11; c.right = 11; c.top = 11; c.bottom = -11; c.near = 1; c.far = 40;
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

// a ring at height y around (x,z): a "hit here" height or a target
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
    case 'cone': { const c = makeCone(m.c || '#ff7a1a', m.s || 1); c.position.set(m.x, 0, m.z); return c; }
    case 'ball': { const b = makeBall(); b.position.set(m.x, m.y ?? BALL_R, m.z); return b; }
    case 'goal': { const gl = makeGoal(m.w || 4, m.h || 1.9, m.d || 1.2, m.c || '#ffffff'); gl.position.set(m.x, 0, m.z); gl.rotation.y = ((m.face ?? 0) * Math.PI) / 180; return gl; }
    case 'wall': { const w = new T.Mesh(new T.BoxGeometry(m.w || 3, m.h || 1.5, 0.2), new T.MeshStandardMaterial({ color: m.c || '#c47a5a', roughness: 1 })); w.position.set(m.x, (m.h || 1.5) / 2, m.z); w.castShadow = true; return w; }
    default: return new T.Group();
  }
}
