// A small cartoon child (or adult) built from primitives and posed by *directions*, not joint angles.
// The right hand holds a cricket bat (pose.hold = 'bat') or a ball (pose.hold = 'ball'); the bat's long axis runs from the hand towards the toe.
// Every limb segment is described by a direction vector in its parent's frame:
//   torso frame / pelvis frame:  x = player's right, y = up, z = BACK (the player faces -z).
// That makes poses easy to write ("upper arm points right-and-up") and safe to blend (lerp + normalise).
/* global THREE */
const T = THREE;
const D2R = Math.PI / 180;
const UP = new T.Vector3(0, 1, 0);

export const LEN = { thigh: 0.33, shin: 0.31, sole: 0.06, torso: 0.42, upper: 0.25, fore: 0.23, hipW: 0.075, shW: 0.16 };

// Direction-vector keys (blended with lerp + normalise) and scalar keys (plain lerp).
export const VEC_KEYS = ['ru', 'rf', 'rr', 'rn', 'lu', 'lf', 'rth', 'rsh', 'lth', 'lsh'];
export const NUM_KEYS = ['lean', 'twist', 'tilt', 'hp', 'lift', 'rfy', 'lfy', 'hy'];  // hy = head turn (+ looks to the player's left)
export const HOLDS = ['none', 'bat', 'ball'];

export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, lift: 0, rfy: 0, lfy: 0, hy: 0, hold: 'none',
  ru: [0.2, -1, 0.05], rf: [0.05, -0.4, -1], rr: [0, 0.7, -1], rn: [0, 0.7, 0.7 * -1],
  lu: [-0.2, -1, 0.05], lf: [-0.05, -0.8, -0.5],
  rth: [0.05, -1, 0], rsh: [0, -1, 0.02], lth: [-0.05, -1, 0], lsh: [0, -1, 0.02],
};

const _a = new T.Vector3();
const _b = new T.Vector3();

export function lerpPose(p, q, u) {
  const out = { hold: u < 0.5 ? p.hold : q.hold };
  for (const k of NUM_KEYS) out[k] = p[k] + (q[k] - p[k]) * u;
  for (const k of VEC_KEYS) {
    _a.fromArray(p[k]).normalize();
    _b.fromArray(q[k]).normalize();
    // slerp-like: lerp then normalise (fine for the angles used here)
    _a.lerp(_b, u);
    if (_a.lengthSq() < 1e-6) _a.fromArray(q[k]);
    _a.normalize();
    out[k] = [_a.x, _a.y, _a.z];
  }
  return out;
}

export function fullPose(partial) {
  const o = { hold: partial && partial.hold ? partial.hold : 'none' };
  for (const k of [...NUM_KEYS, ...VEC_KEYS]) o[k] = partial && partial[k] !== undefined ? partial[k] : BASE_POSE[k];
  return o;
}

function mat(color, rough = 0.62, metal = 0) {
  return new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}

function cyl(rTop, rBot, h, m, seg = 14) {
  const mesh = new T.Mesh(new T.CylinderGeometry(rTop, rBot, h, seg), m);
  mesh.castShadow = true;
  return mesh;
}
function ball(r, m, w = 18, h = 14) {
  const mesh = new T.Mesh(new T.SphereGeometry(r, w, h), m);
  mesh.castShadow = true;
  return mesh;
}
function limbMesh(r, m) {
  const mesh = new T.Mesh(new T.CylinderGeometry(r, r, 1, 12), m);
  mesh.castShadow = true;
  return mesh;
}
function setLimb(mesh, a, b) {
  const d = _b.copy(b).sub(a);
  const len = d.length();
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.scale.set(1, Math.max(len, 1e-4), 1);
  mesh.quaternion.setFromUnitVectors(UP, d.normalize());
}

// A junior cricket bat, about 0.74 m long. Origin = the lower (right) hand; local +y runs from the handle towards the toe;
// the hitting face points along local +z.
export function makeBat(wood = '#e9c98d', grip = '#2457c5') {
  const g = new T.Group();
  const handle = cyl(0.0145, 0.0145, 0.24, mat(grip, 0.85), 10);
  handle.position.y = -0.1; g.add(handle);
  const splice = cyl(0.046, 0.0145, 0.12, mat(wood, 0.6), 12);
  splice.scale.set(1, 1, 0.45); splice.position.y = 0.08; g.add(splice);
  const blade = new T.Mesh(new T.BoxGeometry(0.108, 0.42, 0.03), mat(wood, 0.55));
  blade.position.set(0, 0.35, 0); blade.castShadow = true; g.add(blade);
  const spine = new T.Mesh(new T.BoxGeometry(0.062, 0.38, 0.024), mat('#d4ae6b', 0.6));
  spine.position.set(0, 0.35, -0.022); spine.castShadow = true; g.add(spine);
  const toe = cyl(0.054, 0.054, 0.03, mat(wood, 0.55), 14);
  toe.rotation.x = Math.PI / 2; toe.scale.set(1, 1, 1); toe.position.set(0, 0.555, 0); toe.scale.y = 0.55; g.add(toe);
  const sweet = new T.Object3D(); sweet.position.set(0, 0.36, 0.02); g.add(sweet);
  g.userData.sweet = sweet;
  return g;
}

export const BALL_COLORS = { red: '#c2272d', white: '#f5f5ef', tennis: '#d7e84a' };
export function makeBall(kind = 'red', r = 0.0357) {
  const g = new T.Group();
  const col = BALL_COLORS[kind] || kind;
  const m = new T.Mesh(new T.SphereGeometry(r, 18, 14), new T.MeshStandardMaterial({ color: col, roughness: 0.45 }));
  m.castShadow = true; g.add(m);
  const seam = new T.Mesh(new T.TorusGeometry(r * 1.0, r * 0.07, 6, 28), new T.MeshStandardMaterial({ color: kind === 'tennis' ? '#ffffff' : '#f2e6c8', roughness: 0.6 }));
  g.add(seam);
  g.userData.mat = m.material;
  return g;
}
export function setBallKind(g, kind) {
  const col = BALL_COLORS[kind] || kind;
  g.userData.mat.color.set(col);
}

// ---------------------------------------------------------------- actor
export function createActor(o = {}) {
  const scale = o.scale || 1;
  const skin = o.skin || '#e0a778';
  const shirt = o.shirt || '#f08a24';
  const shorts = o.shorts || '#243b53';
  const hair = o.hair || '#2b1d14';
  const band = o.band || null;
  const shoe = o.shoe || '#ffffff';

  const root = new T.Group();          // world position + facing
  const scaler = new T.Group();        // uniform scale (kid vs adult)
  scaler.scale.setScalar(scale);
  root.add(scaler);

  const mSkin = mat(skin, 0.7), mShirt = mat(shirt, 0.7), mShorts = mat(shorts, 0.75), mHair = mat(hair, 0.85), mShoe = mat(shoe, 0.6);
  const mSleeve = mShirt;

  // pelvis
  const pelvis = cyl(0.115, 0.125, 0.15, mShorts);
  pelvis.position.y = 0.0;
  scaler.add(pelvis);

  // torso (group so we can lean/twist)
  const torso = new T.Group();
  torso.rotation.order = 'YXZ';
  torso.position.y = 0.05;
  scaler.add(torso);
  const chest = cyl(0.135, 0.115, LEN.torso - 0.02, mShirt, 18);
  chest.scale.set(1.18, 1, 0.78);
  chest.position.y = (LEN.torso - 0.02) / 2 + 0.02;
  torso.add(chest);
  const shoulderBar = cyl(0.05, 0.05, 0.34, mShirt, 12);
  shoulderBar.rotation.z = Math.PI / 2;
  shoulderBar.position.y = LEN.torso - 0.06;
  torso.add(shoulderBar);
  for (const s of [-1, 1]) { const sj = ball(0.058, mSleeve, 12, 10); sj.position.set(s * LEN.shW, LEN.torso - 0.06, 0); torso.add(sj); }
  const neck = cyl(0.04, 0.045, 0.07, mSkin, 10);
  neck.position.y = LEN.torso + 0.0;
  torso.add(neck);

  // head
  const head = new T.Group();
  head.position.y = LEN.torso + 0.17;
  head.rotation.order = 'YXZ';
  torso.add(head);
  const skull = ball(0.14, mSkin, 24, 18);
  head.add(skull);
  const hairCap = ball(0.148, mHair, 24, 18);
  hairCap.position.set(0, 0.022, 0.034);
  hairCap.scale.set(1, 1, 1);
  head.add(hairCap);
  if (o.ponytail) {
    const pt = ball(0.055, mHair, 12, 10); pt.position.set(0, 0.0, 0.16); head.add(pt);
    const tail = cyl(0.035, 0.012, 0.17, mHair, 10); tail.position.set(0, -0.07, 0.19); tail.rotation.x = -0.25; head.add(tail);
  }
  if (band) {
    const hb = new T.Mesh(new T.TorusGeometry(0.143, 0.016, 8, 28), mat(band, 0.6));
    hb.rotation.x = Math.PI / 2; hb.position.set(0, 0.045, 0.012); head.add(hb);
  }
  if (o.helmet) {
    const hc = mat(o.helmet, 0.45, 0.1);
    const dome = new T.Mesh(new T.SphereGeometry(0.168, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hc);
    dome.position.set(0, 0.012, 0.012); dome.castShadow = true; head.add(dome);
    const peak = new T.Mesh(new T.BoxGeometry(0.26, 0.012, 0.09), hc);
    peak.position.set(0, 0.062, -0.17); peak.rotation.x = 0.12; head.add(peak);
    const bar = mat('#8c949c', 0.35, 0.7);
    for (const y of [-0.02, -0.075]) { const b = new T.Mesh(new T.BoxGeometry(0.27, 0.011, 0.011), bar); b.position.set(0, y, -0.152); head.add(b); }
    for (const x of [-0.08, 0, 0.08]) { const b = new T.Mesh(new T.BoxGeometry(0.011, 0.07, 0.011), bar); b.position.set(x, -0.045, -0.153); head.add(b); }
    for (const sd of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(0.011, 0.09, 0.2), bar); b.position.set(sd * 0.137, -0.04, -0.07); b.rotation.y = sd * 0.35; head.add(b); }
  } else if (o.hat) {
    const hc = mat(o.hat, 0.8);
    const dome = new T.Mesh(new T.SphereGeometry(0.157, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hc);
    dome.position.set(0, 0.025, 0.012); head.add(dome);
    const brim = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.008, 24), hc); brim.position.set(0, 0.03, 0); brim.scale.set(1, 1, 1); head.add(brim);
  }
  const eyeM = new T.MeshBasicMaterial({ color: '#1b1b1b' });
  for (const s of [-1, 1]) {
    const e = new T.Mesh(new T.SphereGeometry(0.016, 8, 8), eyeM);
    e.position.set(s * 0.05, 0.0, -0.131); head.add(e);
    const cheek = new T.Mesh(new T.SphereGeometry(0.02, 8, 6), new T.MeshBasicMaterial({ color: '#e98a82', transparent: true, opacity: 0.55 }));
    cheek.position.set(s * 0.085, -0.04, -0.115); cheek.scale.z = 0.4; head.add(cheek);
  }
  const mouth = new T.Mesh(new T.TorusGeometry(0.03, 0.005, 6, 12, Math.PI), new T.MeshBasicMaterial({ color: '#7a2f2a' }));
  mouth.rotation.z = Math.PI; mouth.position.set(0, -0.045, -0.132);
  head.add(mouth);

  // arms (children of torso: segments are placed in torso space)
  const rUp = limbMesh(0.045, mSleeve), rFo = limbMesh(0.038, mSkin), lUp = limbMesh(0.045, mSleeve), lFo = limbMesh(0.038, mSkin);
  const rElb = ball(0.043, mSkin, 10, 8), lElb = ball(0.043, mSkin, 10, 8);
  const mGlove = mat(o.gloves || skin, 0.7);
  const hs = o.gloves ? 0.052 : 0.042;
  const rHand = ball(hs, mGlove, 12, 10), lHand = ball(hs, mGlove, 12, 10);
  torso.add(rUp, rFo, lUp, lFo, rElb, lElb, rHand, lHand);

  const bat = makeBat(o.bat || '#e9c98d', o.batGrip || '#2457c5');
  torso.add(bat);
  const held = makeBall(o.ball || 'red');
  held.scale.setScalar(1.7);
  torso.add(held);

  // legs (children of the scaler: pelvis frame)
  const rTh = limbMesh(0.078, mShorts), rSh = limbMesh(0.056, mSkin), lTh = limbMesh(0.078, mShorts), lSh = limbMesh(0.056, mSkin);
  const rKn = ball(0.058, mSkin, 10, 8), lKn = ball(0.058, mSkin, 10, 8);
  const mSock = mat('#f4f4f4', 0.8);
  const rSock = limbMesh(0.06, mSock), lSock = limbMesh(0.06, mSock);
  const rFoot = new T.Mesh(new T.BoxGeometry(0.095, 0.06, 0.22), mShoe), lFoot = new T.Mesh(new T.BoxGeometry(0.095, 0.06, 0.22), mShoe);
  rFoot.castShadow = lFoot.castShadow = true;
  const stripe = mat(shirt, 0.6);
  for (const f of [rFoot, lFoot]) { const st = new T.Mesh(new T.BoxGeometry(0.097, 0.012, 0.223), stripe); st.position.y = -0.005; f.add(st); }
  scaler.add(rTh, rSh, lTh, lSh, rKn, lKn, rSock, lSock, rFoot, lFoot);
  let rPad = null, lPad = null;
  if (o.pads) {
    const pm = mat('#f3f3ee', 0.75);
    rPad = limbMesh(0.074, pm); lPad = limbMesh(0.074, pm);
    scaler.add(rPad, lPad);
  }

  const actor = {
    root, scaler, torso, head, bat, held, o,
    parts: { rUp, rFo, lUp, lFo, rElb, lElb, rHand, lHand, rTh, rSh, lTh, lSh, rKn, lKn, rSock, lSock, rFoot, lFoot, rPad, lPad },
    hip: { y: 0 }, rootY: 0,
  };
  return actor;
}

const V = {
  a: new T.Vector3(), b: new T.Vector3(), c: new T.Vector3(), d: new T.Vector3(), e: new T.Vector3(),
  m: new T.Matrix4(), x: new T.Vector3(), y: new T.Vector3(), z: new T.Vector3(),
};
const dirOf = (arr, out) => out.set(arr[0], arr[1], arr[2]).normalize();

// state: { x, z, face (deg), pose: full pose }
export function applyState(actor, st) {
  const p = st.pose;
  const s = actor.o.scale || 1;
  actor.root.position.x = st.x;
  actor.root.position.z = st.z;
  actor.root.rotation.y = st.face * D2R;
  actor.scaler.rotation.y = 0;

  // torso
  actor.torso.rotation.set(-p.lean * D2R, p.twist * D2R, -p.tilt * D2R);
  actor.head.rotation.set(p.hp * D2R, p.hy * D2R, 0);

  // ---- legs in pelvis frame
  const { parts } = actor;
  const hipR = V.a.set(LEN.hipW, 0, 0), hipL = V.b.set(-LEN.hipW, 0, 0);
  const kneeR = new T.Vector3().copy(hipR).addScaledVector(dirOf(p.rth, V.c), LEN.thigh);
  const ankR = new T.Vector3().copy(kneeR).addScaledVector(dirOf(p.rsh, V.c), LEN.shin);
  const kneeL = new T.Vector3().copy(hipL).addScaledVector(dirOf(p.lth, V.c), LEN.thigh);
  const ankL = new T.Vector3().copy(hipL).addScaledVector(dirOf(p.lth, V.c), LEN.thigh).addScaledVector(dirOf(p.lsh, V.d), LEN.shin);
  const minY = Math.min(ankR.y, ankL.y) - LEN.sole;
  const dy = -minY + p.lift;
  actor.scaler.position.y = dy * s;
  setLimb(parts.rTh, hipR, kneeR); setLimb(parts.rSh, kneeR, ankR);
  setLimb(parts.lTh, hipL, kneeL); setLimb(parts.lSh, kneeL, ankL);
  parts.rKn.position.copy(kneeR); parts.lKn.position.copy(kneeL);
  // socks: lower third of shin
  const sockR = new T.Vector3().lerpVectors(kneeR, ankR, 0.55), sockL = new T.Vector3().lerpVectors(kneeL, ankL, 0.55);
  setLimb(parts.rSock, sockR, ankR); setLimb(parts.lSock, sockL, ankL);
  if (parts.rPad) {
    const pr = new T.Vector3().lerpVectors(kneeR, ankR, 0.04), pl = new T.Vector3().lerpVectors(kneeL, ankL, 0.04);
    const qr = new T.Vector3().lerpVectors(kneeR, ankR, 0.93), ql = new T.Vector3().lerpVectors(kneeL, ankL, 0.93);
    setLimb(parts.rPad, pr, qr); setLimb(parts.lPad, pl, ql);
  }
  // feet: flat on the sole plane under each ankle, turned by foot yaw (relative to the pelvis)
  for (const [foot, ank, fy] of [[parts.rFoot, ankR, p.rfy], [parts.lFoot, ankL, p.lfy]]) {
    foot.rotation.set(0, fy * D2R, 0);
    const fwd = V.e.set(0, 0, -1).applyAxisAngle(UP, fy * D2R);
    foot.position.set(ank.x + fwd.x * 0.05, ank.y - LEN.sole + 0.03, ank.z + fwd.z * 0.05);
  }
  // pelvis & torso sit at the hips
  actor.torso.position.y = 0.05;

  // ---- arms in torso frame
  const shY = LEN.torso - 0.06;
  const shR = V.a.set(LEN.shW, shY, 0).clone(), shL = V.b.set(-LEN.shW, shY, 0).clone();
  const elR = shR.clone().addScaledVector(dirOf(p.ru, V.c), LEN.upper);
  const wrR = elR.clone().addScaledVector(dirOf(p.rf, V.c), LEN.fore);
  const elL = shL.clone().addScaledVector(dirOf(p.lu, V.c), LEN.upper);
  const wrL = elL.clone().addScaledVector(dirOf(p.lf, V.c), LEN.fore);
  setLimb(parts.rUp, shR, elR); setLimb(parts.rFo, elR, wrR);
  setLimb(parts.lUp, shL, elL); setLimb(parts.lFo, elL, wrL);
  parts.rElb.position.copy(elR); parts.lElb.position.copy(elL);
  parts.rHand.position.copy(wrR).addScaledVector(dirOf(p.rf, V.c), 0.02);
  parts.lHand.position.copy(wrL).addScaledVector(dirOf(p.lf, V.c), 0.02);

  // ---- bat: origin at the right hand, long axis along rr (handle to toe), hitting face along rn
  const ax = dirOf(p.rr, V.y);
  const nm = dirOf(p.rn, V.z);
  nm.addScaledVector(ax, -nm.dot(ax));
  if (nm.lengthSq() < 1e-5) nm.set(0, 0, 1).addScaledVector(ax, -ax.z);
  nm.normalize();
  const xx = V.x.copy(ax).cross(nm).normalize(); // x = y x z
  V.m.makeBasis(xx, ax, nm);
  actor.bat.quaternion.setFromRotationMatrix(V.m);
  actor.bat.position.copy(parts.rHand.position);
  actor.bat.visible = p.hold === 'bat';
  actor.held.visible = p.hold === 'ball';
  actor.held.position.copy(parts.rHand.position).addScaledVector(dirOf(p.rf, V.c), 0.05);
  actor.root.updateMatrixWorld(true);
}

export function batSweetWorld(actor, out = new T.Vector3()) {
  actor.root.updateMatrixWorld(true);
  return actor.bat.userData.sweet.getWorldPosition(out);
}
export function handWorld(actor, out = new T.Vector3()) {
  actor.root.updateMatrixWorld(true);
  return actor.parts.rHand.getWorldPosition(out);
}
export function headWorld(actor, out = new T.Vector3()) {
  actor.root.updateMatrixWorld(true);
  return actor.head.getWorldPosition(out);
}
