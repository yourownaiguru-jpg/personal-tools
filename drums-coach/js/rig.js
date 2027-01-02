// A small cartoon child (or adult) built from primitives and posed by *directions*, not joint angles.
// Every limb segment is described by a direction vector in its parent's frame:
//   torso frame / pelvis frame:  x = player's right, y = up, z = BACK (the player faces -z).
// That makes poses easy to write ("upper arm points right-and-up") and safe to blend (lerp + normalise).
/* global THREE */
import { freeHand, pointOn, DIG } from './hand.js';
import { gripPose, gripTurn, gripReach, openOf } from './stickhold.js';
import { makeShoe, band as footBand } from './footlook.js';

const T = THREE;
const D2R = Math.PI / 180;
const UP = new T.Vector3(0, 1, 0);

export const LEN = { thigh: 0.33, shin: 0.31, sole: 0.06, torso: 0.42, upper: 0.25, fore: 0.23, hipW: 0.075, shW: 0.16 };

// Direction-vector keys (blended with lerp + normalise) and scalar keys (plain lerp).
export const VEC_KEYS = ['ru', 'rf', 'lu', 'lf', 'rth', 'rsh', 'lth', 'lsh'];
export const NUM_KEYS = ['lean', 'twist', 'tilt', 'hp', 'lift', 'rfy', 'lfy', 'hy', 'rfp', 'lfp'];

export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, lift: 0, rfy: 0, lfy: 0, hy: 0, rfp: 0, lfp: 0,
  ru: [0.2, -1, 0.05], rf: [0.05, -0.4, -1],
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

// A child-size drum stick (about 38 cm). The group origin is the grip point (the fulcrum, a third of the way up from the butt);
// +y runs along the stick towards the tip. userData.tip marks the tip (wooden bead).
export const STICK = { grip: 0.26, butt: 0.12, r: 0.0085 };
export function makeStick(color = '#d9b27c') {
  const g = new T.Group();
  const wood = mat(color, 0.55);
  const len = STICK.grip + STICK.butt;
  const shaft = new T.Mesh(new T.CylinderGeometry(0.0062, STICK.r, len - 0.045, 12), wood);
  shaft.position.y = (STICK.grip - STICK.butt) / 2 - 0.0225 + 0.0; shaft.castShadow = true;
  g.add(shaft);
  const taper = new T.Mesh(new T.CylinderGeometry(0.0036, 0.0062, 0.045, 12), wood);
  taper.position.y = STICK.grip - 0.045 / 2 - 0.0; taper.castShadow = true;
  g.add(taper);
  const bead = ball(0.0075, mat('#e8c892', 0.5), 10, 8); bead.scale.set(1, 1.35, 1); bead.position.y = STICK.grip + 0.003; g.add(bead);
  const butt = ball(STICK.r, wood, 10, 6); butt.scale.set(1, 0.4, 1); butt.position.y = -STICK.butt; g.add(butt);
  const tip = new T.Object3D(); tip.position.y = STICK.grip + 0.008; g.add(tip);
  g.userData.tip = tip;
  return g;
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

  const mSkin = mat(skin, 0.55), mShirt = mat(shirt, 0.6), mShorts = mat(shorts, 0.7), mHair = mat(hair, 0.7);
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
  if (o.muffs) { // hearing protection: ear defenders
    const mm = mat(o.muffs === true ? '#e8553d' : o.muffs, 0.5), mp = mat('#2b2f33', 0.7);
    for (const sd of [-1, 1]) {
      const cup = ellipsoid(0.05, 0.085, 0.085, mm, 16, 12); cup.position.set(sd * 0.168, 0.0, 0.0); head.add(cup);
      const pad = ellipsoid(0.02, 0.07, 0.07, mp, 12, 10); pad.position.set(sd * 0.145, 0.0, 0.0); head.add(pad);
    }
    const bandG = new T.Mesh(new T.TorusGeometry(0.17, 0.012, 8, 28, Math.PI), mp); bandG.rotation.z = 0; bandG.position.set(0, 0.0, 0.0); bandG.rotation.y = 0; head.add(bandG);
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
  // each hand brings its own forearm, in one skin; with a stick it takes the shape of the grip (stickhold.js)
  mSkin.userData.fine = o.fine !== false;
  const rHand = freeHand(mSkin, { side: 1 }), lHand = freeHand(mSkin, { side: -1 });
  for (const h of [rHand, lHand]) { h.userData.tips = Array.from({ length: 5 }, () => new T.Object3D()); h.userData.hand.g.add(...h.userData.tips); } // thumb, index ... little, for the finger numbers
  torso.add(rUp, lUp, rSl, lSl, rSh, lSh, rElb, lElb, rHand, lHand);
  const rStick = makeStick(o.stick), lStick = makeStick(o.stick);
  rStick.visible = lStick.visible = o.sticks !== false;
  torso.add(rStick, lStick);

  // legs in pelvis space: shorts over a skin leg, white sock, rounded shoe
  const rTh = mk(0.066, 0.084, mShorts), lTh = mk(0.066, 0.084, mShorts);
  const rLeg = mk(0.043, 0.056, mSkin), lLeg = mk(0.043, 0.056, mSkin);
  const rSock = mk(0.047, 0.052, mSock), lSock = mk(0.047, 0.052, mSock);
  const rKn = ball(0.058, mSkin, 12, 10), lKn = ball(0.058, mSkin, 12, 10);
  const shoeOf = (sd) => makeShoe(sd, { color: shoe, accent: shirt, teach: !!o.rl }); // o.rl: blue right and orange left shoe, so a foot can be named
  const rFoot = shoeOf('R'), lFoot = shoeOf('L');
  if (o.rl) { footBand('R', rSock, 0.0525); footBand('L', lSock, 0.0525); }
  scaler.add(rTh, rLeg, lTh, lLeg, rSock, lSock, rKn, lKn, rFoot, lFoot);

  return {
    root, scaler, torso, head, rStick, lStick, o,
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

// Two-bone arm IK in the torso frame: elbow between shoulder S and wrist W on the side of `pole` (elbow out, down and a little back).
function armIK(S, W, pole, out) {
  const d = V.a.copy(W).sub(S);
  let D = d.length();
  const reach = LEN.upper + LEN.fore - 0.002, lo = Math.abs(LEN.upper - LEN.fore) + 0.01;
  if (D < 1e-6) { d.set(0, -1, 0); D = 1e-6; }
  d.multiplyScalar(1 / D);
  const Dc = Math.min(reach, Math.max(lo, D));
  const a1 = (LEN.upper * LEN.upper - LEN.fore * LEN.fore + Dc * Dc) / (2 * Dc);
  const h = Math.sqrt(Math.max(0, LEN.upper * LEN.upper - a1 * a1));
  const n = V.b.copy(pole).addScaledVector(d, -pole.dot(d));
  if (n.lengthSq() < 1e-10) n.set(0, -1, 0);
  n.normalize();
  out.copy(S).addScaledVector(d, a1).addScaledVector(n, h);
  return D - reach; // > 0: the wrist is out of reach
}

const _q = new T.Quaternion();
const _sh = new T.Vector3(), _wr = new T.Vector3(), _dl = new T.Vector3(), _el = new T.Vector3(), _pole = new T.Vector3(), _grip = new T.Vector3();

const HAND_R = 0.035, _hatP = new T.Vector3(), _mid = new T.Vector3();
const TURNS = [-0.35, -0.15, 0.05, 0.3, 0.55, 0.8, 1.05], ROLLS = [-0.05, 0.25, 0.55, 0.85], POLE = 1.8;

// state: { x, z, face (deg), pose: full pose, feet?, hands? }
//   feet  = the ankle targets in the world (see legsIK)
//   hands = { R: { tip: [x, y, z] world, pitch (deg, + = tip up), roll (deg) }, L: {...} }: the stick tip is put exactly at `tip`, the
//           hand holds the stick at its grip point, and the arm is solved to reach it (arms then ignore the pose's arm vectors)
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
  actor.torso.position.y = 0.05;
  const { kneeR, kneeL, ankR, ankL, hipR, hipL } = L;
  setLimb(parts.rTh, hipR, kneeR); setLimb(parts.rLeg, kneeR, ankR);
  setLimb(parts.lTh, hipL, kneeL); setLimb(parts.lLeg, kneeL, ankL);
  parts.rKn.position.copy(kneeR); parts.lKn.position.copy(kneeL);
  const sockR = new T.Vector3().lerpVectors(kneeR, ankR, 0.5), sockL = new T.Vector3().lerpVectors(kneeL, ankL, 0.5);
  setLimb(parts.rSock, sockR, ankR); setLimb(parts.lSock, sockL, ankL);
  for (const [foot, ank, fyAuth, fpAuth, fd] of [[parts.rFoot, ankR, p.rfy, p.rfp, st.feet && st.feet.R], [parts.lFoot, ankL, p.lfy, p.lfp, st.feet && st.feet.L]]) {
    const fy = fd ? fd.yaw - st.face : fyAuth, pitch = fd ? fd.pitch || 0 : fpAuth || 0;
    foot.rotation.order = 'YXZ';
    foot.rotation.set(pitch * D2R, fy * D2R, 0);
    // the shoe pivots about the ankle: its centre is 5 cm ahead of and 2 cm below it
    V.e.set(0, -(LEN.sole - 0.04), -0.05).applyQuaternion(foot.quaternion);
    foot.position.set(ank.x + V.e.x, ank.y + V.e.y, ank.z + V.e.z);
  }

  const shY = LEN.torso - 0.06;
  const shR = new T.Vector3(LEN.shW, shY, 0), shL = new T.Vector3(-LEN.shW, shY, 0);
  let elR, wrR, elL, wrL, dirR = null, dirL = null;
  // how deep a point of the torso frame is inside the hi-hat (m), with room for the thickness of the hand round it
  const inHat = (p) => {
    const c = st.avoid; if (!c) return 0;
    const w = actor.torso.localToWorld(_hatP.copy(p));
    return Math.max(0, Math.min(c.r + HAND_R - Math.hypot(w.x - c.x, w.z - c.z), c.top + HAND_R - w.y, w.y - c.bottom + HAND_R));
  };
  const dbg = actor.dbg || (actor.dbg = { ankW: { R: new T.Vector3(), L: new T.Vector3() }, kneeW: { R: new T.Vector3(), L: new T.Vector3() }, hipW: { R: new T.Vector3(), L: new T.Vector3() }, tipW: { R: new T.Vector3(), L: new T.Vector3() }, miss: { R: 0, L: 0 }, bend: {}, hat: {} });
  const solved = {};
  if (st.hands) {
    actor.root.updateMatrixWorld(true);
    for (const side of ['R', 'L']) {
      const h = st.hands[side];
      if (!h) continue;
      const sd = side === 'R' ? 1 : -1;
      const sho = side === 'R' ? shR : shL;
      // everything in the torso frame (it carries the actor's scale)
      const tipL = actor.torso.worldToLocal(new T.Vector3(h.tip[0], h.tip[1], h.tip[2]));
      _sh.copy(sho);
      // stick heading: from the shoulder towards the target, in the horizontal plane of the world, turned inward so the two sticks make a V
      const sw = actor.torso.localToWorld(_sh.clone());
      let hx = h.tip[0] - sw.x, hz = h.tip[2] - sw.z;
      const hl = Math.hypot(hx, hz) || 1; hx /= hl; hz /= hl;
      const pr = (h.pitch ?? -10) * D2R, inv = actor.torso.getWorldQuaternion(new T.Quaternion()).invert(), up = new T.Vector3(0, 1, 0).applyQuaternion(inv);
      const dwl = new T.Vector3(), q = new T.Quaternion(), el = new T.Vector3(), open = openOf(h.pitch ?? -10);
      _pole.set(sd * POLE, -1, 0.1);
      // turn: how far the stick points inward (rad); roll: how far the thumb side is up (rad)
      const aim = (turn, roll) => {
        const bx = h.head ?? -sd * turn, cx = hx * Math.cos(bx) - hz * Math.sin(bx), cz = hx * Math.sin(bx) + hz * Math.cos(bx);
        dwl.set(cx * Math.cos(pr), Math.sin(pr), cz * Math.cos(pr)).applyQuaternion(inv).normalize(); // hand -> tip
        if (h.bare) _wr.copy(tipL).addScaledVector(dwl, -0.03);
        else {
          // the hand that holds this stick: its back is up, its fingers are more open the higher the tip is
          _el.crossVectors(dwl, up).normalize().multiplyScalar(sd * Math.tan(roll)).add(up);
          gripTurn(dwl, _el, open, sd, q); _wr.copy(tipL).addScaledVector(dwl, -STICK.grip - 0.008).sub(gripReach(q, sd, 1, _grip));
        }
        return armIK(sho, _wr, _pole, el);
      };
      // the turn and the roll that bend the wrist least, near the textbook hold: a soft choice between a few, so the arm moves smoothly
      const hat = () => Math.max(inHat(_wr), inHat(_mid.copy(_grip).add(_wr)), inHat(_mid.copy(_wr).lerp(el, 0.35))); // wrist, pinch and forearm
      let turn = 0.3, roll = ROLLS[1];
      if (!h.bare) {
        let W = 0, A = 0, B = 0;
        for (const a of TURNS) for (const r of ROLLS) {
          const miss = aim(a, r), f = _el.copy(_wr).sub(el).normalize(), b = Math.acos(Math.min(1, Math.max(-1, f.dot(V.e.set(0, 1, 0).applyQuaternion(q))))) / D2R;
          const w = Math.exp(-((b / 14) ** 2 + ((a - 0.42) / 0.4) ** 2 + ((r - 0.25) / 0.35) ** 2 + Math.max(0, miss + 0.012) * 900 + hat() * 900));
          W += w; A += w * a; B += w * r;
        }
        if (W > 0) { turn = A / W; roll = B / W; }
      }
      const over = aim(turn, roll);
      dbg.hat[side] = h.bare ? 0 : hat();
      const wrist = _wr.clone();
      if (over > 0) { const dd = wrist.clone().sub(sho).normalize(); wrist.copy(sho).addScaledVector(dd, LEN.upper + LEN.fore - 0.002); }
      const fdir = wrist.clone().sub(el).normalize();
      // the pivot of the grip is where the stick is pinched; it lies along dwl
      solved[side] = { el, wrist, fdir, dwl, q, open, bare: !!h.bare, gripPt: wrist.clone().add(gripReach(q, sd, 1, new T.Vector3())) };
      dbg.miss[side] = Math.max(0, over);
    }
  }
  const arm = (side, shoulder, uKey, fKey) => {
    const sv = solved[side];
    if (sv) return { el: sv.el, wr: sv.wrist, d: sv.fdir };
    const el = shoulder.clone().addScaledVector(dirOf(p[uKey], V.c), LEN.upper);
    const d = dirOf(p[fKey], new T.Vector3());
    return { el, wr: el.clone().addScaledVector(d, LEN.fore), d };
  };
  const aR = arm('R', shR, 'ru', 'rf'), aL = arm('L', shL, 'lu', 'lf');
  elR = aR.el; wrR = aR.wr; elL = aL.el; wrL = aL.wr; dirR = aR.d; dirL = aL.d;
  setLimb(parts.rUp, shR, elR);
  setLimb(parts.lUp, shL, elL);
  setLimb(parts.rSl, shR, new T.Vector3().lerpVectors(shR, elR, 0.5)); setLimb(parts.lSl, shL, new T.Vector3().lerpVectors(shL, elL, 0.5));
  parts.rSh.position.copy(shR); parts.lSh.position.copy(shL);
  parts.rElb.position.copy(elR); parts.lElb.position.copy(elL);
  for (const [hand, wr, d, side] of [[parts.rHand, wrR, dirR, 'R'], [parts.lHand, wrL, dirL, 'L']]) {
    const sv = solved[side], u = hand.userData, sd = side === 'R' ? 1 : -1;
    if (sv && !sv.bare) {
      hand.quaternion.copy(sv.q); hand.position.copy(wr).add(V.e.set(0, 0.03, 0).applyQuaternion(sv.q));
      u.hand.set({ pose: gripPose(sv.open), fore: V.e.copy(d).applyQuaternion(_q.copy(sv.q).invert()) });
      dbg.bend[side] = Math.acos(Math.min(1, Math.max(-1, V.e.y))) / D2R; // how far the wrist is bent
    } else {
      hand.quaternion.setFromUnitVectors(UP, d); hand.position.copy(wr).addScaledVector(d, 0.03);
      u.hand.set({ pose: u.rest });
    }
    u.tips.forEach((o, i) => { const k = (i + 4) % 5; o.position.copy(pointOn(u.hand, k, DIG[k].L - 0.008)); });
  }
  for (const [stick, side] of [[actor.rStick, 'R'], [actor.lStick, 'L']]) {
    const sv = solved[side];
    if (sv) { stick.position.copy(sv.gripPt); stick.quaternion.setFromUnitVectors(UP, sv.dwl); stick.visible = actor.o.sticks !== false; }
    else {
      // no solved grip: the stick rests along the forearm, pointing forward
      const w = side === 'R' ? wrR : wrL, d = side === 'R' ? dirR : dirL;
      stick.position.copy(w).addScaledVector(d, 0.06);
      stick.quaternion.setFromUnitVectors(UP, new T.Vector3(d.x * 0.3, d.y * 0.2 + 0.1, d.z - 0.2).normalize());
    }
  }
  actor.root.updateMatrixWorld(true);
  actor.rStick.userData.tip.getWorldPosition(dbg.tipW.R); actor.lStick.userData.tip.getWorldPosition(dbg.tipW.L);
  // diagnostics: ankle / knee / hip in pelvis space and the ankles in the world
  actor.scaler.localToWorld(dbg.ankW.R.copy(ankR)); actor.scaler.localToWorld(dbg.ankW.L.copy(ankL));
  actor.scaler.localToWorld(dbg.kneeW.R.copy(kneeR)); actor.scaler.localToWorld(dbg.kneeW.L.copy(kneeL));
  dbg.over = L.over || 0;
  actor.scaler.localToWorld(dbg.hipW.R.copy(hipR)); actor.scaler.localToWorld(dbg.hipW.L.copy(hipL));
}

// Footprint/ankle world positions are not needed for drumming, but the viewer wants the grip tip for checks.
export function stickTipWorld(actor, side, out = new T.Vector3()) {
  actor.root.updateMatrixWorld(true);
  return (side === 'R' ? actor.rStick : actor.lStick).userData.tip.getWorldPosition(out);
}
