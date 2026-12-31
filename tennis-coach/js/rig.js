// A small cartoon child (or adult) built from primitives and posed by *directions*, not joint angles.
// Extra: `lh` > 0 puts the left hand on the racket, that many metres up from the right hand (0.09 = two-handed grip, 0.2 = hand on the throat).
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
export const NUM_KEYS = ['lean', 'twist', 'tilt', 'hp', 'lift', 'rfy', 'lfy', 'hy', 'lh'];

export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, lift: 0, rfy: 0, lfy: 0, hy: 0, lh: 0,
  ru: [0.2, -1, 0.05], rf: [0.05, -0.4, -1], rr: [0, 0.7, -1], rn: [0, 0.7, 0.7 * -1],
  lu: [-0.2, -1, 0.05], lf: [-0.05, -0.8, -0.5],
  rth: [0.05, -1, 0], rsh: [0, -1, 0.02], lth: [-0.05, -1, 0], lsh: [0, -1, 0.02],
};

const _a = new T.Vector3();
const _b = new T.Vector3();

export function lerpPose(p, q, u) {
  const out = {};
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
  const o = {};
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

function stringTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 128, 128);
  x.strokeStyle = 'rgba(255,255,255,.8)';
  x.lineWidth = 2;
  for (let i = 8; i < 128; i += 16) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.stroke();
    x.beginPath(); x.moveTo(0, i); x.lineTo(128, i); x.stroke();
  }
  return new T.CanvasTexture(c);
}
let _strings;

// A junior tennis racket (about 58 cm). Origin = where the right hand holds the handle; +y runs up the shaft to the head; +z = face normal.
export function makeRacket(frameColor = '#1d5fa8') {
  _strings = _strings || stringTexture();
  const g = new T.Group();
  const handle = cyl(0.017, 0.019, 0.2, mat('#23282c', 0.9));
  handle.position.y = 0.06; // runs from -0.04 to 0.16
  g.add(handle);
  const cap = ball(0.022, mat('#23282c', 0.9), 10, 8);
  cap.position.y = -0.04;
  g.add(cap);
  const throat = cyl(0.03, 0.012, 0.11, mat(frameColor, 0.4, 0.2), 10);
  throat.position.y = 0.215;
  g.add(throat);
  const frame = new T.Mesh(new T.TorusGeometry(1, 0.05, 8, 40), mat(frameColor, 0.4, 0.2));
  frame.scale.set(0.1, 0.135, 0.1);
  frame.position.y = 0.4;
  frame.castShadow = true;
  g.add(frame);
  const strings = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshBasicMaterial({ map: _strings, transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false }));
  strings.scale.set(0.097, 0.131, 1);
  strings.position.y = 0.4;
  g.add(strings);
  // marker for the sweet spot / head centre (used to attach ball flights)
  const head = new T.Object3D();
  head.position.y = 0.4;
  g.add(head);
  g.userData.head = head;
  return g;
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
  const rHand = ball(0.042, mSkin, 12, 10), lHand = ball(0.042, mSkin, 12, 10);
  torso.add(rUp, rFo, lUp, lFo, rElb, lElb, rHand, lHand);

  const racket = makeRacket(o.racket || '#1d5fa8');
  racket.visible = !o.noRacket;
  torso.add(racket);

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

  const actor = {
    root, scaler, torso, head, racket, o,
    parts: { rUp, rFo, lUp, lFo, rElb, lElb, rHand, lHand, rTh, rSh, lTh, lSh, rKn, lKn, rSock, lSock, rFoot, lFoot },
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
  actor.head.rotation.set(p.hp * D2R, 0, 0);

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
  setLimb(parts.rUp, shR, elR); setLimb(parts.rFo, elR, wrR);
  parts.rElb.position.copy(elR);
  parts.rHand.position.copy(wrR).addScaledVector(dirOf(p.rf, V.c), 0.02);

  // ---- racket: origin at the right hand, long axis along rr, face normal near rn
  const ax = dirOf(p.rr, V.y);
  const nm = dirOf(p.rn, V.z);
  nm.addScaledVector(ax, -nm.dot(ax));
  if (nm.lengthSq() < 1e-5) nm.set(0, 0, 1).addScaledVector(ax, -ax.z);
  nm.normalize();
  const xx = V.x.copy(ax).cross(nm).normalize(); // x = y × z
  V.m.makeBasis(xx, ax, nm);
  actor.racket.quaternion.setFromRotationMatrix(V.m);
  actor.racket.position.copy(parts.rHand.position);

  // ---- left arm: free (direction vectors) or on the racket (two-handed grip / hand on the throat) by two-bone IK
  const elL0 = shL.clone().addScaledVector(dirOf(p.lu, V.c), LEN.upper);
  const wrL0 = elL0.clone().addScaledVector(dirOf(p.lf, V.c), LEN.fore);
  let elL = elL0, handL = wrL0.clone().addScaledVector(dirOf(p.lf, V.c), 0.02);
  const wgt = Math.min(1, Math.max(0, (p.lh || 0) / 0.04));
  if (wgt > 0) {
    const target = parts.rHand.position.clone().addScaledVector(ax, p.lh);
    const wr = wrL0.clone().lerp(target, wgt);
    const to = wr.clone().sub(shL);
    const maxd = LEN.upper + LEN.fore - 0.004;
    let dist = to.length();
    if (dist > maxd) { to.multiplyScalar(maxd / dist); dist = maxd; wr.copy(shL).add(to); }
    const dn = to.clone().normalize();
    const aa = (LEN.upper * LEN.upper - LEN.fore * LEN.fore + dist * dist) / (2 * dist);
    const hh = Math.sqrt(Math.max(0, LEN.upper * LEN.upper - aa * aa));
    const pole = new T.Vector3(-0.45, -1, 0.15);
    pole.addScaledVector(dn, -pole.dot(dn)).normalize();
    elL = shL.clone().addScaledVector(dn, aa).addScaledVector(pole, hh);
    handL = wr.clone();
    setLimb(parts.lUp, shL, elL); setLimb(parts.lFo, elL, wr);
  } else {
    setLimb(parts.lUp, shL, elL0); setLimb(parts.lFo, elL0, wrL0);
  }
  parts.lElb.position.copy(elL);
  parts.lHand.position.copy(handL);
  actor.root.updateMatrixWorld(true);
}

export function handWorld(actor, left = false, out = new T.Vector3()) {
  actor.root.updateMatrixWorld(true);
  return actor.torso.localToWorld(out.copy((left ? actor.parts.lHand : actor.parts.rHand).position));
}

export function racketHeadWorld(actor, out = new T.Vector3()) {
  actor.root.updateMatrixWorld(true);
  return actor.racket.userData.head.getWorldPosition(out);
}
