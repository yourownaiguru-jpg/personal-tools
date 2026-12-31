// The ground: grass, pitch, creases, stumps, boundary rope, lights, plus helpers for labels, zones, arrows and props.
/* global THREE */
const T = THREE;

// Ground geometry in metres. z runs along the pitch: the batter's (striker's) stumps are at z = +10.06, the bowler's at z = -10.06.
// x runs across: the off side of a right-handed batter is +x, the leg side is -x.
export const PITCH = {
  half: 10.06,        // stumps to the middle: 22 yards = 20.12 m between the stumps
  popping: 8.84,      // popping crease: 1.22 m in front of the stumps
  halfW: 1.525,       // the pitch strip is 3.05 m wide
  stumpH: 0.711, stumpW: 0.2286,
  boundary: 34,       // boundary rope radius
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

export function makeStumps(h = PITCH.stumpH, w = PITCH.stumpW, color = '#f2e3b8') {
  const g = new T.Group();
  const m = new T.MeshStandardMaterial({ color, roughness: 0.6 });
  for (const x of [-w / 2 + 0.01, 0, w / 2 - 0.01]) {
    const st = new T.Mesh(new T.CylinderGeometry(0.019 * h / 0.711, 0.019 * h / 0.711, h, 10), m);
    st.position.set(x, h / 2, 0); st.castShadow = true; g.add(st);
  }
  for (const x of [-w / 4, w / 4]) {
    const b = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, w / 2 + 0.01, 8), new T.MeshStandardMaterial({ color: '#e9c98d', roughness: 0.6 }));
    b.rotation.z = Math.PI / 2; b.position.set(x, h + 0.008, 0); g.add(b);
  }
  return g;
}

export function buildHall(scene) {
  const group = new T.Group();
  scene.add(group);
  const R = PITCH.boundary;
  // outfield: a big grass disc with a lighter mown disc and a darker surround
  const sur = new T.Mesh(new T.PlaneGeometry(220, 220), new T.MeshStandardMaterial({ color: '#6f9d58', roughness: 1 }));
  sur.rotation.x = -Math.PI / 2; sur.position.y = -0.1; group.add(sur);
  const field = new T.Mesh(new T.CircleGeometry(R, 72), new T.MeshStandardMaterial({ color: '#86b86a', roughness: 1 }));
  field.rotation.x = -Math.PI / 2; field.receiveShadow = true; group.add(field);
  // boundary rope and a few cones as sight markers
  const rope = new T.Mesh(new T.TorusGeometry(R, 0.09, 8, 120), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 }));
  rope.rotation.x = Math.PI / 2; rope.position.y = 0.09; group.add(rope);
  // the pitch strip
  const strip = new T.Mesh(new T.PlaneGeometry(PITCH.halfW * 2, PITCH.half * 2 + 3.6), new T.MeshStandardMaterial({ color: '#d8c58f', roughness: 1 }));
  strip.rotation.x = -Math.PI / 2; strip.position.y = 0.004; strip.receiveShadow = true; group.add(strip);
  // creases
  const lineMat = new T.MeshBasicMaterial({ color: '#ffffff' });
  const lw = 0.05;
  const line = (x0, z0, x1, z1) => {
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const l = Math.hypot(x1 - x0, z1 - z0) + lw;
    const m = new T.Mesh(new T.PlaneGeometry(lw, l), lineMat);
    m.rotation.set(-Math.PI / 2, 0, alongX ? Math.PI / 2 : 0);
    m.position.set((x0 + x1) / 2, 0.008, (z0 + z1) / 2);
    group.add(m);
  };
  for (const e of [-1, 1]) {
    const zb = e * PITCH.half, zp = e * PITCH.popping;
    line(-1.32, zb, 1.32, zb);                 // bowling crease
    line(-1.83, zp, 1.83, zp);                 // popping crease
    line(-1.32, zb + e * 0.4, -1.32, zb - e * 2.6); // return creases
    line(1.32, zb + e * 0.4, 1.32, zb - e * 2.6);
    const st = makeStumps(); st.position.set(0, 0, zb); group.add(st);
  }
  // a few trees and a pavilion block in the distance so the ground feels like a place
  const trunk = new T.MeshStandardMaterial({ color: '#6b4a2f', roughness: 1 });
  const leaf = new T.MeshStandardMaterial({ color: '#4c8a45', roughness: 1 });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + 0.2, r = R + 6 + (i % 3) * 3;
    const t = new T.Mesh(new T.CylinderGeometry(0.25, 0.35, 2.6, 8), trunk); t.position.set(Math.sin(a) * r, 1.3, Math.cos(a) * r);
    const c = new T.Mesh(new T.SphereGeometry(2.2 + (i % 4) * 0.4, 12, 10), leaf); c.position.set(t.position.x, 4, t.position.z);
    group.add(t, c);
  }
  const pav = new T.Mesh(new T.BoxGeometry(14, 4, 5), new T.MeshStandardMaterial({ color: '#f1e8d6', roughness: 1 }));
  pav.position.set(-6, 2, R + 3); group.add(pav);
  const roof = new T.Mesh(new T.BoxGeometry(15, 0.5, 6), new T.MeshStandardMaterial({ color: '#b6513a', roughness: 1 }));
  roof.position.set(-6, 4.2, R + 3); group.add(roof);
  return group;
}

export function buildLights(scene, shadowSize = 2048) {
  scene.add(new T.HemisphereLight('#ffffff', '#9fc58a', 0.8));
  const sun = new T.DirectionalLight('#fff6e8', 0.9);
  sun.position.set(6, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  const c = sun.shadow.camera;
  c.left = -12; c.right = 12; c.top = 12; c.bottom = -12; c.near = 1; c.far = 40;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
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

// stumps standing on the ground at (x, z); m.face turns them; m.h sets the height (a painted wall wicket uses m.flat)
export function markStumps(m) {
  const g = markHolder();
  const st = makeStumps(m.h || PITCH.stumpH, m.w || PITCH.stumpW, m.color || '#f2e3b8');
  st.position.set(m.x, m.y || 0, m.z); st.rotation.y = (m.face || 0) * Math.PI / 180;
  g.add(st);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.36 }); l.position.set(m.x, (m.h || PITCH.stumpH) + 0.45, m.z); g.add(l); }
  return g;
}
function markHolder() { return new T.Group(); }
export function markCone(m) {
  const g = markHolder();
  const c = new T.Mesh(new T.ConeGeometry(0.11, 0.3, 14), new T.MeshStandardMaterial({ color: parseColor(m.c || '#ff8a1f'), roughness: 0.6 }));
  c.position.set(m.x, 0.15, m.z); c.castShadow = true; g.add(c);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.34 }); l.position.set(m.x, 0.65, m.z); g.add(l); }
  return g;
}
// a flat-faced box: a wall, a bench, a net (x, z centre; w across, d deep, h high)
export function markBox(m) {
  const g = markHolder();
  const b = new T.Mesh(new T.BoxGeometry(m.w, m.h, m.d), new T.MeshStandardMaterial({ color: parseColor(m.c || '#cfc6b8'), roughness: 0.9, transparent: m.o !== undefined, opacity: m.o ?? 1 }));
  b.position.set(m.x, m.h / 2 + (m.y || 0), m.z); b.castShadow = true; b.receiveShadow = true; g.add(b);
  if (m.label) { const l = makeLabel(m.label, { size: m.ls || 0.36 }); l.position.set(m.x, m.h + (m.y || 0) + 0.4, m.z); g.add(l); }
  return g;
}

// a numbered footprint for a standing foot placement: m.n = 1, 2, 3 ...; m.r = true for the right foot (blue), false for the left (orange); m.face turns it
export function markFoot(m) {
  const g = new T.Group();
  const right = !!m.r;
  const foot = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({ color: right ? '#2f7de1' : '#f08a24', transparent: true, opacity: 0.88, depthWrite: false }));
  foot.scale.set(0.085, 0.17, 1); foot.rotation.x = -Math.PI / 2; foot.rotation.z = -((m.face ?? 0) + (m.turn || 0)) * Math.PI / 180;
  foot.position.set(m.x, 0.025, m.z);
  g.add(foot);
  if (m.n == null) return g;   // a foot that stays put: no number
  const lab = makeLabel(String(m.n), { size: 0.3, bg: right ? 'rgba(30,90,170,.92)' : 'rgba(190,100,20,.92)' });
  lab.position.set(m.x, 0.42, m.z); g.add(lab);
  return g;
}

export function buildMark(m) {
  switch (m.t) {
    case 'foot': return markFoot(m);
    case 'zone': return markZone(m);
    case 'disc': return markDisc(m);
    case 'label': return markLabel(m);
    case 'arrow': return markArrow(m);
    case 'ring': return markRing(m);
    case 'stumps': return markStumps(m);
    case 'cone': return markCone(m);
    case 'box': return markBox(m);
    default: return new T.Group();
  }
}
