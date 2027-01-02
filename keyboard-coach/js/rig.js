// A small cartoon child (or adult) built from primitives and posed by *directions*, not joint angles.
// Every limb segment is described by a direction vector in its parent's frame:
//   torso frame / pelvis frame:  x = player's right, y = up, z = BACK (the player faces -z).
// That makes poses easy to write ("upper arm points right-and-up") and safe to blend (lerp + normalise).
/* global THREE */
import { makePlayHand, shapeHand, tipOf, padR, FINGER_COLORS } from './hands.js';
export { FINGER_COLORS };

const T = THREE;
const D2R = Math.PI / 180;
const UP = new T.Vector3(0, 1, 0);

export const LEN = { thigh: 0.33, shin: 0.31, sole: 0.06, torso: 0.42, upper: 0.25, fore: 0.23, hipW: 0.075, shW: 0.16 };

// Direction-vector keys (blended with lerp + normalise) and scalar keys (plain lerp).
export const VEC_KEYS = ['ru', 'rf', 'lu', 'lf', 'rth', 'rsh', 'lth', 'lsh'];
// ikr / ikl: 1 = that arm and hand follow the keyboard performance (perform.js), 0 = they follow the authored directions. rfp / lfp: foot pitch (toes up).
// A hand that does not play: rc / lc how closed it is (0 flat, 0.4 easy, 1 a fist), rup right thumb up, rpt right first finger pointing,
// shk shaking loosely from the wrist, spr opening wide and relaxing again (both keep moving while the pose is held).
export const NUM_KEYS = ['lean', 'twist', 'tilt', 'hp', 'lift', 'rfy', 'lfy', 'hy', 'ikr', 'ikl', 'rfp', 'lfp', 'rc', 'lc', 'rup', 'rpt', 'shk', 'spr'];

export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, lift: 0, rfy: 0, lfy: 0, hy: 0, ikr: 0, ikl: 0, rfp: 0, lfp: 0, rc: 0.4, lc: 0.4, rup: 0, rpt: 0, shk: 0, spr: 0,
  ru: [0.2, -1, 0.05], rf: [0.05, -0.4, -1],
  lu: [-0.2, -1, 0.05], lf: [-0.05, -0.4, -1],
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

// ---------------------------------------------------------------- actor
function ellipsoid(rx, ry, rz, m, w = 20, h = 14) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, w, h), m);
  mesh.scale.set(rx, ry, rz);
  mesh.castShadow = true;
  return mesh;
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
  mSkin.userData.fine = o.fine !== false; // the player gets the finer hands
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
  const rUp = mk(0.037, 0.043, mSkin), lUp = mk(0.037, 0.043, mSkin);
  const rSl = mk(0.052, 0.056, mShirt), lSl = mk(0.052, 0.056, mShirt);
  const rSh = ball(0.062, mShirt, 14, 10), lSh = ball(0.062, mShirt, 14, 10);
  const rElb = ball(0.038, mSkin, 12, 10), lElb = ball(0.038, mSkin, 12, 10);
  const rHand = makePlayHand(mSkin, 1), lHand = makePlayHand(mSkin, -1); // each hand brings its own forearm, in one skin
  torso.add(rUp, lUp, rSl, lSl, rSh, lSh, rElb, lElb, rHand, lHand);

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

  // a stool or bench under the child; its height follows the pelvis (see applyState)
  let seat = null;
  if (o.seat) {
    seat = new T.Group();
    const wide = o.seat === 'bench', sw = wide ? 0.26 : 0.17, sd = wide ? 0.16 : 0.17;
    const mTop = mat(o.seatColor || '#8b3a3a', 0.6), mLeg = mat('#2b2f33', 0.4, 0.7);
    const top = new T.Mesh(wide ? new T.BoxGeometry(sw * 2, 0.055, sd * 2) : new T.CylinderGeometry(sw, sw, 0.055, 28), mTop);
    top.position.set(0, -0.0275, 0.03); top.castShadow = true; top.receiveShadow = true; seat.add(top);
    seat.userData.legs = [];
    for (const [lx, lz] of wide ? [[-sw + 0.03, -sd + 0.03], [sw - 0.03, -sd + 0.03], [-sw + 0.03, sd + 0.0], [sw - 0.03, sd + 0.0]] : [[-0.1, -0.08], [0.1, -0.08], [-0.1, 0.1], [0.1, 0.1]]) {
      const leg = new T.Mesh(new T.CylinderGeometry(0.014, 0.012, 1, 8), mLeg); leg.position.x = lx; leg.position.z = lz + 0.03; leg.castShadow = true; seat.add(leg); seat.userData.legs.push(leg);
    }
    root.add(seat);
  }
  return {
    root, scaler, torso, head, o, seat,
    parts: { rUp, lUp, rSl, lSl, rSh, lSh, rElb, lElb, rHand, lHand, rTh, rLeg, lTh, lLeg, rKn, lKn, rSock, lSock, rFoot, lFoot },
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

// Two-bone arm IK in the torso frame: elbow between shoulder and wrist, bent towards `pole`.
function armIK(sh, wr, pole, out) {
  const d = V.a.copy(wr).sub(sh), D0 = d.length();
  const reach = LEN.upper + LEN.fore - 0.003, lo = Math.abs(LEN.upper - LEN.fore) + 0.01;
  const D = Math.min(reach, Math.max(lo, D0));
  d.multiplyScalar(1 / (D0 || 1));
  const a1 = (LEN.upper * LEN.upper - LEN.fore * LEN.fore + D * D) / (2 * D);
  const h = Math.sqrt(Math.max(0, LEN.upper * LEN.upper - a1 * a1));
  const n = V.b.copy(pole).addScaledVector(d, -pole.dot(d));
  if (n.lengthSq() < 1e-10) n.set(0, -1, 0);
  n.normalize();
  out.copy(sh).addScaledVector(d, a1).addScaledVector(n, h);
  return out;
}

const _M = new T.Matrix4(), _Q = new T.Quaternion(), _inv = new T.Matrix4(), _p3 = new T.Vector3(), _one = new T.Vector3(1, 1, 1);
const WRIST_PITCH = -0.1;

// state: { x, z, face (deg), pose: full pose, hands?: { R, L } (see perform.js), nums?: bool }
export function applyState(actor, st) {
  const p = st.pose;
  const s = actor.o.scale || 1;
  const L = legs(p);
  actor.root.position.x = st.x;
  actor.root.position.z = st.z;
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
  for (const [foot, ank, fy, pitch] of [[parts.rFoot, ankR, p.rfy, p.rfp], [parts.lFoot, ankL, p.lfy, p.lfp]]) {
    foot.rotation.order = 'YXZ';
    foot.rotation.set(pitch * D2R, fy * D2R, 0);
    // the shoe pivots about the ankle: its centre is 5 cm ahead of and 2 cm below it
    V.e.set(0, -(LEN.sole - 0.04), -0.05).applyQuaternion(foot.quaternion);
    foot.position.set(ank.x + V.e.x, ank.y + V.e.y, ank.z + V.e.z);
  }
  actor.torso.position.y = 0.05;
  if (actor.seat) {
    // the seat top sits just under the thighs; the legs reach the floor
    const top = (L.dy + p.lift) * s - 0.092 * s;
    actor.seat.position.y = top; actor.seat.position.z = 0;
    actor.seat.scale.setScalar(s);
    for (const lg of actor.seat.userData.legs) { const hgt = Math.max(0.05, top / s - 0.055); lg.scale.y = hgt; lg.position.y = -0.055 - hgt / 2; }
  }
  actor.root.updateMatrixWorld(true);

  const shY = LEN.torso - 0.06;
  const shR = new T.Vector3(LEN.shW, shY, 0), shL = new T.Vector3(-LEN.shW, shY, 0);
  const sides = [
    { key: 'R', sh: shR, up: p.ru, fo: p.rf, w: p.ikr, hand: parts.rHand, sd: 1 },
    { key: 'L', sh: shL, up: p.lu, fo: p.lf, w: p.ikl, hand: parts.lHand, sd: -1 },
  ];
  for (const a of sides) {
    // authored arm (directions)
    const elA = a.sh.clone().addScaledVector(dirOf(a.up, V.c), LEN.upper);
    const dF = dirOf(a.fo, new T.Vector3());
    const wrA = elA.clone().addScaledVector(dF, LEN.fore);
    // the hand orientation of the authored arm: palm down, fingers along the forearm (palms to the thighs when the arm hangs)
    const qA = handBasis(dF, a.sd, new T.Quaternion());
    let el = elA, wr = wrA, q = qA, w = 0, hs = st.hands && st.hands[a.key];
    if (a.w > 0.001 && hs) {
      w = Math.min(1, a.w);
      // wrist target: in the world, then into the torso frame
      const ww = new T.Vector3(hs.wrist[0], hs.wrist[1], hs.wrist[2]);
      const wl = actor.torso.worldToLocal(ww);
      const pole = new T.Vector3(a.sd * 0.55, -0.8, 0.35);
      const elI = armIK(a.sh, wl, pole, new T.Vector3());
      // hand frame from the performance: fingers forward (yaw about the vertical), palm down
      const yaw = (hs.yaw || 0), pit = hs.pitch ?? WRIST_PITCH;
      const Y = new T.Vector3(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), -Math.cos(yaw) * Math.cos(pit));
      const X = new T.Vector3().crossVectors(Y, new T.Vector3(0, 1, 0)).normalize(), Z = new T.Vector3().crossVectors(X, Y);
      _M.makeBasis(X, Y, Z);
      const qW = new T.Quaternion().setFromRotationMatrix(_M);
      actor.torso.getWorldQuaternion(_Q);
      const qI = _Q.clone().invert().multiply(qW);
      a.goal = { p: wl.clone(), q: qI.clone() }; el = elA.clone().lerp(elI, w); wr = wrA.clone().lerp(wl, w); q = qA.clone().slerp(qI, w);
    }
    a.el = el; a.wrp = wr; a.q = q; a.w2 = w;
  }
  for (const a of sides) {
    const upM = a.key === 'R' ? parts.rUp : parts.lUp, slM = a.key === 'R' ? parts.rSl : parts.lSl;
    const shM = a.key === 'R' ? parts.rSh : parts.lSh, elM = a.key === 'R' ? parts.rElb : parts.lElb;
    const wrist = a.wrp;
    setLimb(upM, a.sh, a.el);
    setLimb(slM, a.sh, new T.Vector3().lerpVectors(a.sh, a.el, 0.5));
    shM.position.copy(a.sh); elM.position.copy(a.el);
    a.hand.position.copy(wrist); a.hand.quaternion.copy(a.q);
    if (p.shk > 0.001 && a.w2 < 0.5) a.hand.quaternion.multiply(_Q.setFromAxisAngle(_p3.set(1, 0, 0), p.shk * 0.75 * Math.sin((st.t || 0) * 15 + (a.sd > 0 ? 0 : 1.2)) - 0.35 * p.shk));
  }
  actor.torso.updateMatrixWorld(true);
  // fingers: solved so every fingertip lands on its key
  const toT = new T.Matrix4().copy(actor.torso.matrixWorld).invert(), down = new T.Vector3(0, -0.88, -0.47).transformDirection(toT);
  const spread = p.spr * (0.5 - 0.5 * Math.cos((st.t || 0) * Math.PI / 2));
  for (const a of sides) {
    const hs = st.hands && st.hands[a.key], play = a.w2 > 0.001 && hs;
    const tips = play ? hs.digits.map((d) => new T.Vector3(d.x, d.y + padR(d.f) * s - d.press * hs.travel + d.lift * 0.011 + d.hover, d.z).applyMatrix4(toT)) : null;
    shapeHand(a.hand, { low: st.nums === 2, on: play ? hs.digits.map((d) => (d ? d.press : 0)) : null, goal: a.goal, elbow: a.el, tips, w: play ? a.w2 : 0, down, free: a.key === 'R' ? { curl: p.rc, up: p.rup, point: p.rpt, spread } : { curl: p.lc, spread } });
    a.hand.userData.labs.forEach((lab, i) => { const d = play && hs.digits[i]; lab.visible = !!st.nums && a.w2 > 0.5 && (st.nums < 2 || (!!d && d.press > 0.5)); }); // from the side only the finger that plays has its number
    // numbers belong to a hand that plays
  }
  actor.root.updateMatrixWorld(true);
  // diagnostics: ankle / knee / hip in pelvis space and the ankles in the world
  const dbg = actor.dbg || (actor.dbg = { ankW: { R: new T.Vector3(), L: new T.Vector3() }, kneeW: { R: new T.Vector3(), L: new T.Vector3() }, hipW: { R: new T.Vector3(), L: new T.Vector3() } });
  actor.scaler.localToWorld(dbg.ankW.R.copy(ankR)); actor.scaler.localToWorld(dbg.ankW.L.copy(ankL));
  actor.scaler.localToWorld(dbg.kneeW.R.copy(kneeR)); actor.scaler.localToWorld(dbg.kneeW.L.copy(kneeL));
  actor.scaler.localToWorld(dbg.hipW.R.copy(hipR)); actor.scaler.localToWorld(dbg.hipW.L.copy(hipL));
}

// orientation of a hand whose fingers point along d, palm down (palm toward the thigh when the arm hangs), in the torso frame
function handBasis(d, sd, out) {
  const Y = d.clone();
  let X;
  if (Math.abs(Y.y) > 0.85) { X = new T.Vector3(0, 0, sd * (Y.y < 0 ? 1 : -1)); }
  else X = new T.Vector3().crossVectors(Y, new T.Vector3(0, 1, 0)).normalize();
  const Z = new T.Vector3().crossVectors(X, Y).normalize();
  X.crossVectors(Y, Z).normalize();
  _M.makeBasis(X, Y, Z);
  return out.setFromRotationMatrix(_M);
}

// Where a fingertip really touches (diagnostics and tests): the lowest point of the drawn tip of digit 1..5 of the right ('R') or left ('L') hand, in the world
export function fingertipWorld(actor, hand, f, out = new T.Vector3()) {
  const g = hand === 'R' ? actor.parts.rHand : actor.parts.lHand;
  actor.root.updateMatrixWorld(true); tipOf(g, f, out).applyMatrix4(g.matrixWorld); out.y -= padR(f) * (actor.o.scale || 1);
  return out;
}
