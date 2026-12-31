// A small cartoon child (or adult) built from primitives and posed by *directions*, not joint angles.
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
export const NUM_KEYS = ['lean', 'twist', 'tilt', 'hp', 'lift', 'rfy', 'lfy', 'hy'];

export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, lift: 0, rfy: 0, lfy: 0, hy: 0,
  ru: [0.2, -1, 0.05], rf: [0.05, -0.4, -1], rr: [0, 0.7, -1], rn: [0, 0.7, 0.7 * -1],
  lu: [-0.2, -1, 0.05], lf: [-0.05, -0.8, -0.5],
  rth: [0.05, -1, 0], rsh: [0, -1, 0.02], lth: [-0.05, -1, 0], lsh: [0, -1, 0.02],
};

// Polynomial smooth minimum (blend width k): exactly min(a, b) once the two differ by more than k, and never above it.
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const sst = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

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
// tapered limb: rDistal at the far end (+y after orientation), rProximal at the joint end
function limbMesh(rDistal, m, rProximal = rDistal) {
  const mesh = new T.Mesh(new T.CylinderGeometry(rDistal, rProximal, 1, 16), m);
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
  x.strokeStyle = 'rgba(255,255,255,.85)';
  x.lineWidth = 2;
  for (let i = 8; i < 128; i += 14) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.stroke();
    x.beginPath(); x.moveTo(0, i); x.lineTo(128, i); x.stroke();
  }
  const t = new T.CanvasTexture(c);
  return t;
}
let _strings;

export function makeRacket(frameColor = '#e9462f') {
  _strings = _strings || stringTexture();
  const g = new T.Group();
  const handle = cyl(0.016, 0.018, 0.19, mat('#2a2f33', 0.9));
  handle.position.y = 0.075; // grip centre ~ origin; handle runs from -0.02 to 0.17
  g.add(handle);
  const cap = ball(0.02, mat('#2a2f33', 0.9), 10, 8);
  cap.position.y = -0.02;
  g.add(cap);
  const shaft = cyl(0.007, 0.007, 0.27, mat('#c9ced3', 0.35, 0.6), 8);
  shaft.position.y = 0.3;
  g.add(shaft);
  const frameMat = mat(frameColor, 0.4, 0.2);
  const frame = new T.Mesh(new T.TorusGeometry(1, 0.045, 8, 40), frameMat);
  frame.scale.set(0.085, 0.115, 0.085);
  frame.position.y = 0.55;
  frame.castShadow = true;
  g.add(frame);
  const strings = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshBasicMaterial({ map: _strings, transparent: true, opacity: 0.75, side: T.DoubleSide, depthWrite: false }));
  strings.scale.set(0.083, 0.113, 1);
  strings.position.y = 0.55;
  g.add(strings);
  // marker for the sweet spot / head centre (used to attach shuttle flights)
  const head = new T.Object3D();
  head.position.y = 0.55;
  g.add(head);
  g.userData.head = head;
  return g;
}

// ---------------------------------------------------------------- actor
function ellipsoid(rx, ry, rz, m, w = 20, h = 14) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, w, h), m);
  mesh.scale.set(rx, ry, rz);
  mesh.castShadow = true;
  return mesh;
}

// A hand with a palm, four two-part fingers and a thumb. curl 0 = flat and open, 1 = tight fist. size scales the whole hand (gloves are bigger).
function makeHand(m, size = 1, curl = 0.5, side = 1) {
  const g = new T.Group();
  const palm = ellipsoid(0.034, 0.03, 0.016, m, 14, 10); palm.position.set(0, 0.0, 0); g.add(palm);
  const lens = [0.036, 0.042, 0.04, 0.032], xs = [-0.026, -0.009, 0.009, 0.026];
  for (let i = 0; i < 4; i++) {
    const f = new T.Group(); f.position.set(xs[i], 0.026, 0);
    const a = ellipsoid(0.0075, lens[i] * 0.5, 0.0075, m, 8, 8); a.position.y = lens[i] * 0.5; f.add(a);
    const j = new T.Group(); j.position.y = lens[i]; j.rotation.x = -(0.25 + curl * 1.0); // second joint bends towards the palm
    const b = ellipsoid(0.0068, lens[i] * 0.42, 0.0068, m, 8, 8); b.position.y = lens[i] * 0.42; j.add(b);
    f.add(j); f.rotation.x = -(0.05 + curl * 0.75); f.rotation.z = (i - 1.5) * 0.06 * (1 - curl);
    g.add(f);
  }
  const th = new T.Group(); th.position.set(side * 0.034, 0.004, -0.004); th.rotation.z = -side * (0.75 - curl * 0.25); th.rotation.x = -0.25 - curl * 0.35;
  const t1 = ellipsoid(0.0095, 0.021, 0.0095, m, 8, 8); t1.position.y = 0.02; th.add(t1);
  const tj = new T.Group(); tj.position.y = 0.04; tj.rotation.x = -0.3 - curl * 0.5;
  const t2 = ellipsoid(0.0085, 0.017, 0.0085, m, 8, 8); t2.position.y = 0.016; tj.add(t2); th.add(tj);
  g.add(th);
  g.scale.setScalar(size * 1.15);
  return g;
}

// Grip fingers: the four fingers and the thumb wrap around the racket handle (handle axis = racket local Y).
// Built in the racket's own frame so they move with the racket. Radii are the handle (1.7 cm) plus the finger (0.75 cm).
const GRIP_R = 0.0245, GRIP_FINGER_Y = [0.03, 0.012, -0.006, -0.024];
function buildGrip(m) {
  const g = new T.Group();
  g.userData.fingers = [];
  for (let i = 0; i < 4; i++) {
    const segs = [limbMesh(0.0075, m), limbMesh(0.007, m)];
    const joints = [ball(0.0078, m, 8, 6), ball(0.0072, m, 8, 6)];
    segs.forEach((x) => g.add(x)); joints.forEach((x) => g.add(x));
    g.userData.fingers.push({ segs, joints });
  }
  const tseg = [limbMesh(0.0092, m), limbMesh(0.0085, m)];
  const tjoint = [ball(0.0098, m, 8, 6), ball(0.009, m, 8, 6)];
  tseg.forEach((x) => g.add(x)); tjoint.forEach((x) => g.add(x));
  g.userData.thumb = { segs: tseg, joints: tjoint };
  return g;
}
// place the wrap: a0 is the angle (in the handle's cross-section) of the palm side, measured in the racket's xz plane
function placeGrip(g, a0) {
  const P = (a, y, r) => new T.Vector3(r * Math.cos(a), y, r * Math.sin(a));
  g.userData.fingers.forEach((f, i) => {
    const y = GRIP_FINGER_Y[i], s0 = a0 + 0.25, s1 = s0 + 1.2, s2 = s1 + 0.95;
    const p0 = P(s0, y, GRIP_R), p1 = P(s1, y, GRIP_R), p2 = P(s2, y, GRIP_R);
    setLimb(f.segs[0], p0, p1); setLimb(f.segs[1], p1, p2);
    f.joints[0].position.copy(p1); f.joints[1].position.copy(p2);
  });
  const th = g.userData.thumb, ta = a0 + Math.PI;
  const t0 = P(ta, 0.0, GRIP_R), t1 = P(ta - 0.35, 0.028, GRIP_R), t2 = P(ta - 0.6, 0.046, GRIP_R + 0.004);
  setLimb(th.segs[0], t0, t1); setLimb(th.segs[1], t1, t2);
  th.joints[0].position.copy(t1); th.joints[1].position.copy(t2);
}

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

  const mSkin = mat(skin, 0.55), mShirt = mat(shirt, 0.6), mShorts = mat(shorts, 0.7), mHair = mat(hair, 0.7), mShoe = mat(shoe, 0.45);
  const mSock = mat('#f6f6f6', 0.8);
  const skinDark = new T.Color(skin).multiplyScalar(0.86);
  const mNose = mat('#' + skinDark.getHexString(), 0.6);

  // pelvis: a soft rounded block under the shirt
  const pelvis = ellipsoid(0.13, 0.095, 0.1, mShorts);
  pelvis.position.y = 0.0;
  scaler.add(pelvis);

  // torso: one smooth lathe profile (waist, chest, shoulders), squashed front to back
  const torso = new T.Group();
  torso.rotation.order = 'YXZ';
  torso.position.y = 0.05;
  scaler.add(torso);
  const prof = [[0.0, 0.112], [0.05, 0.108], [0.13, 0.104], [0.23, 0.12], [0.31, 0.134], [0.37, 0.126], [0.41, 0.095], [0.435, 0.05], [0.445, 0.0]].map(([y, r]) => new T.Vector2(r, y));
  const chest = new T.Mesh(new T.LatheGeometry(prof, 28), mShirt);
  chest.scale.set(1.12, 1, 0.84);
  chest.castShadow = true;
  torso.add(chest);
  const neck = new T.Mesh(new T.CylinderGeometry(0.04, 0.048, 0.09, 14), mSkin);
  neck.position.y = LEN.torso + 0.01;
  neck.castShadow = true;
  torso.add(neck);
  const collar = new T.Mesh(new T.TorusGeometry(0.058, 0.013, 8, 22), mat(new T.Color(shirt).multiplyScalar(0.8), 0.6));
  collar.rotation.x = Math.PI / 2; collar.position.set(0, LEN.torso - 0.008, 0.0);
  torso.add(collar);

  // head: round, with ears, nose, brows and bigger eyes
  const head = new T.Group();
  head.position.y = LEN.torso + 0.19;
  head.rotation.order = 'YXZ';
  torso.add(head);
  head.add(ellipsoid(0.15, 0.155, 0.148, mSkin, 28, 20));
  const hairCap = ellipsoid(0.158, 0.16, 0.152, mHair, 28, 20);
  hairCap.position.set(0, 0.03, 0.036);
  head.add(hairCap);
  // a soft fringe across the forehead
  const fringe = ellipsoid(0.13, 0.05, 0.07, mHair, 18, 10);
  fringe.position.set(0, 0.105, -0.085); fringe.rotation.x = -0.25;
  head.add(fringe);
  for (const sd of [-1, 1]) {
    const ear = ellipsoid(0.024, 0.036, 0.02, mSkin, 10, 8);
    ear.position.set(sd * 0.146, -0.005, 0.0); head.add(ear);
  }
  if (o.ponytail) {
    const pt = ball(0.062, mHair, 14, 10); pt.position.set(0, 0.04, 0.165); head.add(pt);
    const tail = limbMesh(0.016, mHair, 0.05); tail.scale.set(1, 0.2, 1); tail.position.set(0, -0.06, 0.2); tail.rotation.x = -0.15; head.add(tail);
    const tie = new T.Mesh(new T.TorusGeometry(0.05, 0.01, 6, 14), mat('#ff5a8a', 0.5)); tie.position.set(0, 0.03, 0.175); head.add(tie);
  }
  if (band) {
    const hb = new T.Mesh(new T.TorusGeometry(0.152, 0.017, 8, 30), mat(band, 0.6));
    hb.rotation.x = Math.PI / 2; hb.position.set(0, 0.062, 0.012); hb.scale.set(1, 1, 0.97); head.add(hb);
  }
  const white = new T.MeshBasicMaterial({ color: '#ffffff' }), pupilM = new T.MeshBasicMaterial({ color: '#1b1b1b' });
  for (const sd of [-1, 1]) {
    const eye = ellipsoid(0.028, 0.031, 0.014, white, 12, 10); eye.position.set(sd * 0.056, 0.0, -0.136); head.add(eye);
    const pup = ellipsoid(0.017, 0.02, 0.01, pupilM, 10, 8); pup.position.set(sd * 0.056, -0.002, -0.147); head.add(pup);
    const glint = ellipsoid(0.005, 0.005, 0.004, white, 6, 6); glint.position.set(sd * 0.056 + 0.007, 0.007, -0.155); head.add(glint);
    const brow = new T.Mesh(new T.BoxGeometry(0.05, 0.009, 0.01), mHair); brow.position.set(sd * 0.058, 0.04, -0.137); brow.rotation.z = sd * -0.12; head.add(brow);
    const cheek = ellipsoid(0.026, 0.017, 0.008, new T.MeshBasicMaterial({ color: '#f08c82', transparent: true, opacity: 0.5 }), 10, 8); cheek.position.set(sd * 0.093, -0.048, -0.117); head.add(cheek);
  }
  const nose = ellipsoid(0.018, 0.016, 0.016, mNose, 10, 8); nose.position.set(0, -0.022, -0.148); head.add(nose);
  const mouth = new T.Mesh(new T.TorusGeometry(0.032, 0.0055, 6, 14, Math.PI), new T.MeshBasicMaterial({ color: '#7a2f2a' }));
  mouth.rotation.z = Math.PI; mouth.position.set(0, -0.062, -0.141); head.add(mouth);

  // arms in torso space: short sleeve over a skin arm, round shoulder, elbow and hand
  const mk = (rd, rp, m) => limbMesh(rd, m, rp);
  const rUp = mk(0.037, 0.043, mSkin), rFo = mk(0.031, 0.037, mSkin), lUp = mk(0.037, 0.043, mSkin), lFo = mk(0.031, 0.037, mSkin);
  const rSl = mk(0.052, 0.056, mShirt), lSl = mk(0.052, 0.056, mShirt);
  const rSh = ball(0.062, mShirt, 14, 10), lSh = ball(0.062, mShirt, 14, 10);
  const rElb = ball(0.038, mSkin, 12, 10), lElb = ball(0.038, mSkin, 12, 10);
  const rHand = makeHand(mSkin, 1, 0.75, 1), lHand = makeHand(mSkin, 1, 0.3, -1);
  torso.add(rUp, rFo, lUp, lFo, rSl, lSl, rSh, lSh, rElb, lElb, rHand, lHand);
  const racket = makeRacket(o.racket || '#e9462f');
  torso.add(racket);
  // the racket hand: palm stays, fingers and thumb are replaced by the wrap round the handle
  const gripMesh = buildGrip(mSkin);
  racket.add(gripMesh); racket.userData.grip = gripMesh;
  for (let k = 1; k <= 5; k++) rHand.children[k].visible = false;

  // legs in pelvis space: shorts over a skin leg, white sock, rounded shoe
  const rTh = mk(0.066, 0.084, mShorts), lTh = mk(0.066, 0.084, mShorts);
  const rLeg = mk(0.043, 0.056, mSkin), lLeg = mk(0.043, 0.056, mSkin);
  const rSock = mk(0.047, 0.052, mSock), lSock = mk(0.047, 0.052, mSock);
  const rKn = ball(0.058, mSkin, 12, 10), lKn = ball(0.058, mSkin, 12, 10);
  const shoeOf = () => {
    const g = new T.Group();
    const up = ellipsoid(0.056, 0.042, 0.125, mShoe, 16, 12); up.position.set(0, 0.012, 0); g.add(up);
    const sole = ellipsoid(0.058, 0.016, 0.13, mat('#2c3a40', 0.8), 14, 8); sole.position.set(0, -0.026, 0); g.add(sole);
    const swoosh = ellipsoid(0.058, 0.012, 0.06, mat(shirt, 0.5), 10, 8); swoosh.position.set(0, 0.012, -0.02); g.add(swoosh);
    return g;
  };
  const rFoot = shoeOf(), lFoot = shoeOf();
  scaler.add(rTh, rLeg, lTh, lLeg, rSock, lSock, rKn, lKn, rFoot, lFoot);

  return {
    root, scaler, torso, head, racket, o,
    parts: { rUp, rFo, lUp, lFo, rSl, lSl, rSh, lSh, rElb, lElb, rHand, lHand, rTh, rLeg, lTh, lLeg, rKn, lKn, rSock, lSock, rFoot, lFoot },
    hip: { y: 0 }, rootY: 0,
  };
}

const V = {
  a: new T.Vector3(), b: new T.Vector3(), c: new T.Vector3(), d: new T.Vector3(), e: new T.Vector3(),
  m: new T.Matrix4(), x: new T.Vector3(), y: new T.Vector3(), z: new T.Vector3(),
};
const dirOf = (arr, out) => out.set(arr[0], arr[1], arr[2]).normalize();

// Leg geometry of an authored pose in the pelvis frame (thigh and shin are directions). Returns knee/ankle points and the ground offset:
// the pelvis sits so the lower ankle is exactly one sole height above the floor.
function legs(p) {
  const out = {};
  const rth = dirOf(p.rth, new T.Vector3()), rsh = dirOf(p.rsh, new T.Vector3()), lth = dirOf(p.lth, new T.Vector3()), lsh = dirOf(p.lsh, new T.Vector3());
  const hipR = new T.Vector3(LEN.hipW, 0, 0), hipL = new T.Vector3(-LEN.hipW, 0, 0);
  out.kneeR = hipR.clone().addScaledVector(rth, LEN.thigh);
  out.ankR = out.kneeR.clone().addScaledVector(rsh, LEN.shin);
  out.kneeL = hipL.clone().addScaledVector(lth, LEN.thigh);
  out.ankL = out.kneeL.clone().addScaledVector(lsh, LEN.shin);
  out.hipR = hipR; out.hipL = hipL;
  out.dy = -(Math.min(out.ankR.y, out.ankL.y) - LEN.sole);
  return out;
}

// Two-bone leg IK in the pelvis frame: knee between hip and ankle, on the side of `pole` (the knee points that way).
function ik2(hip, ank, pole, outKnee) {
  const d = V.a.copy(ank).sub(hip);
  const reach = LEN.thigh + LEN.shin - 0.002, lo = Math.abs(LEN.thigh - LEN.shin) + 0.01;
  let D = d.length();
  if (D < 1e-6) { d.set(0, -1, 0); D = 1e-6; }
  d.multiplyScalar(1 / D);
  const Dc = Math.min(reach, Math.max(lo, D));
  const a1 = (LEN.thigh * LEN.thigh - LEN.shin * LEN.shin + Dc * Dc) / (2 * Dc);
  const h = Math.sqrt(Math.max(0, LEN.thigh * LEN.thigh - a1 * a1));
  const n = V.b.copy(pole).addScaledVector(d, -pole.dot(d));
  if (n.lengthSq() < 1e-10) n.set(0, 0, -1).addScaledVector(d, d.z);
  n.normalize();
  outKnee.copy(hip).addScaledVector(d, a1).addScaledVector(n, h);
  if (D > reach) ank.copy(hip).addScaledVector(d, reach); // out of reach: the ankle is pulled in (never happens with a sane plan)
  return outKnee;
}

// Foot-locked legs. feet = { R: {x, z, y, ...}, L: {...}, dip, poleK }: where each ankle must be in the WORLD (x, z metres, y above the floor
// in body units), driven by the footstep plan. The pelvis keeps the authored height (minus `dip`, the loading of the knees) but never
// higher than the stance legs can reach; knees follow the authored knee direction (so a lunge keeps its forward knee) plus a small
// forward-outward pole, and are exactly the authored ones at the ends of the step.
const _k = { R: new T.Vector3(), L: new T.Vector3() };
function legsIK(p, F, st, s) {
  const A = legs(p);
  const out = { hipR: A.hipR, hipL: A.hipL };
  let H = A.dy + p.lift - (F.dip || 0);
  const reach = LEN.thigh + LEN.shin - 0.0005;
  const px = st.x, pz = st.z;
  const c = Math.cos(st.face * D2R), sn = Math.sin(st.face * D2R);
  const tgt = {};
  const cap = [];
  for (const f of ['R', 'L']) {
    const T0 = F[f], dx = T0.x - px, dz = T0.z - pz;
    const lx = (dx * c - dz * sn) / s, lz = (dx * sn + dz * c) / s;
    tgt[f] = { x: lx, z: lz, y: T0.y };
    const hx = f === 'R' ? LEN.hipW : -LEN.hipW;
    const hd2 = (lx - hx) ** 2 + lz * lz;
    const grounded = 1 - sst(LEN.sole + 0.01, LEN.sole + 0.16, T0.y);
    cap.push(T0.y + Math.sqrt(Math.max(0.2, reach * reach - hd2)) + (1 - grounded) * 0.5); // out of reach: the ankle is pulled in a little instead of dropping the pelvis
  }
  H = smin(smin(H, cap[0], 0.01), cap[1], 0.01);
  const k = F.poleK ?? 0.03;
  for (const f of ['R', 'L']) {
    const hip = f === 'R' ? A.hipR : A.hipL, sd = f === 'R' ? 1 : -1;
    const ank = new T.Vector3(tgt[f].x, tgt[f].y - H, tgt[f].z);
    // authored knee direction as the main pole; a forward-outward default only fills in when the authored leg is almost straight
    const KA = V.c.copy(f === 'R' ? A.kneeR : A.kneeL).sub(hip);
    const u = V.d.copy(ank).sub(hip).normalize();
    const pole = V.e.copy(KA).addScaledVector(u, -KA.dot(u));
    const dflt = new T.Vector3(sd * 0.3, 0, -1);
    pole.addScaledVector(dflt, k);
    out.over = Math.max(out.over || 0, ank.distanceTo(hip) - (LEN.thigh + LEN.shin - 0.002));
    const knee = ik2(hip, ank, pole, _k[f]);
    out['knee' + f] = knee.clone(); out['ank' + f] = ank;
  }
  out.dy = H - p.lift;
  return out;
}

// Where the ankles sit relative to the root for a pose, already turned by `face` (degrees), as [x, z, height above the floor]: lets the
// footstep plans start and end exactly on the authored feet.
export function anklesWorld(pose, face) {
  const L = legs(pose);
  const c = Math.cos(face * D2R), s = Math.sin(face * D2R);
  const rot = (v) => [v.x * c + v.z * s, -v.x * s + v.z * c];
  return { R: [...rot(L.ankR), L.ankR.y + L.dy], L: [...rot(L.ankL), L.ankL.y + L.dy] };
}

// state: { x, z, face (deg), pose: full pose, feet? }  (feet: the footstep plan's ankle targets, see legsIK)
export function applyState(actor, st) {
  const p = st.pose;
  const s = actor.o.scale || 1;
  const L = st.feet ? legsIK(p, st.feet, st, s) : legs(p);
  actor.root.position.x = st.x + (L.shift ? L.shift.x : 0);
  actor.root.position.z = st.z + (L.shift ? L.shift.z : 0);
  actor.root.rotation.y = st.face * D2R;

  actor.torso.rotation.set(-p.lean * D2R, p.twist * D2R, -p.tilt * D2R);
  actor.head.rotation.set(p.hp * D2R, 0, 0);

  const { parts } = actor;
  actor.scaler.position.y = (L.dy + p.lift) * s;
  const { kneeR, kneeL, ankR, ankL, hipR, hipL } = L;
  setLimb(parts.rTh, hipR, kneeR); setLimb(parts.rLeg, kneeR, ankR);
  setLimb(parts.lTh, hipL, kneeL); setLimb(parts.lLeg, kneeL, ankL);
  parts.rKn.position.copy(kneeR); parts.lKn.position.copy(kneeL);
  const sockR = new T.Vector3().lerpVectors(kneeR, ankR, 0.5), sockL = new T.Vector3().lerpVectors(kneeL, ankL, 0.5);
  setLimb(parts.rSock, sockR, ankR); setLimb(parts.lSock, sockL, ankL);
  for (const [foot, ank, fyAuth, fd] of [[parts.rFoot, ankR, p.rfy, st.feet && st.feet.R], [parts.lFoot, ankL, p.lfy, st.feet && st.feet.L]]) {
    const fy = fd ? fd.yaw - st.face : fyAuth, pitch = fd ? fd.pitch || 0 : 0;
    foot.rotation.order = 'YXZ';
    foot.rotation.set(pitch * D2R, fy * D2R, 0);
    // the shoe pivots about the ankle: its centre is 5 cm ahead of and 2 cm below it
    V.e.set(0, -(LEN.sole - 0.04), -0.05).applyQuaternion(foot.quaternion);
    foot.position.set(ank.x + V.e.x, ank.y + V.e.y, ank.z + V.e.z);
  }
  actor.torso.position.y = 0.05;

  const shY = LEN.torso - 0.06;
  const shR = new T.Vector3(LEN.shW, shY, 0), shL = new T.Vector3(-LEN.shW, shY, 0);
  const elR = shR.clone().addScaledVector(dirOf(p.ru, V.c), LEN.upper);
  const wrR = elR.clone().addScaledVector(dirOf(p.rf, V.c), LEN.fore);
  const elL = shL.clone().addScaledVector(dirOf(p.lu, V.c), LEN.upper);
  const wrL = elL.clone().addScaledVector(dirOf(p.lf, V.c), LEN.fore);
  setLimb(parts.rUp, shR, elR); setLimb(parts.rFo, elR, wrR);
  setLimb(parts.lUp, shL, elL); setLimb(parts.lFo, elL, wrL);
  setLimb(parts.rSl, shR, new T.Vector3().lerpVectors(shR, elR, 0.5)); setLimb(parts.lSl, shL, new T.Vector3().lerpVectors(shL, elL, 0.5));
  parts.rSh.position.copy(shR); parts.lSh.position.copy(shL);
  parts.rElb.position.copy(elR); parts.lElb.position.copy(elL);
  for (const [hand, wr, dirArr] of [[parts.rHand, wrR, p.rf], [parts.lHand, wrL, p.lf]]) {
    const d = dirOf(dirArr, V.c);
    hand.position.copy(wr).addScaledVector(d, 0.03);
    hand.quaternion.setFromUnitVectors(UP, d);
  }

  const ax = dirOf(p.rr, V.y);
  const nm = dirOf(p.rn, V.z);
  nm.addScaledVector(ax, -nm.dot(ax));
  if (nm.lengthSq() < 1e-5) nm.set(0, 0, 1).addScaledVector(ax, -ax.z);
  nm.normalize();
  const xx = V.x.copy(ax).cross(nm).normalize();
  V.m.makeBasis(xx, ax, nm);
  actor.racket.quaternion.setFromRotationMatrix(V.m);
  actor.racket.position.copy(parts.rHand.position);
  if (actor.racket.userData.grip) {
    // palm side: where the wrist is, in the racket's frame (the handle axis is its Y)
    const pl = wrR.clone().sub(actor.racket.position).applyQuaternion(actor.racket.quaternion.clone().invert());
    placeGrip(actor.racket.userData.grip, Math.atan2(pl.z, pl.x));
  }
  actor.root.updateMatrixWorld(true);
  // diagnostics: ankle / knee / hip in pelvis space and the ankles in the world
  const dbg = actor.dbg || (actor.dbg = { ankW: { R: new T.Vector3(), L: new T.Vector3() }, kneeW: { R: new T.Vector3(), L: new T.Vector3() }, hipW: { R: new T.Vector3(), L: new T.Vector3() } });
  actor.scaler.localToWorld(dbg.ankW.R.copy(ankR)); actor.scaler.localToWorld(dbg.ankW.L.copy(ankL));
  actor.scaler.localToWorld(dbg.kneeW.R.copy(kneeR)); actor.scaler.localToWorld(dbg.kneeW.L.copy(kneeL));
  dbg.over = L.over || 0;
  actor.scaler.localToWorld(dbg.hipW.R.copy(hipR)); actor.scaler.localToWorld(dbg.hipW.L.copy(hipL));
}

export function racketHeadWorld(actor, out = new T.Vector3()) {
  actor.root.updateMatrixWorld(true);
  return actor.racket.userData.head.getWorldPosition(out);
}
