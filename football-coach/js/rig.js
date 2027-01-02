// A small cartoon child (or adult) built from primitives and posed by *directions*, not joint angles. Players hold no equipment: the ball is a separate object (see world.js / viewer.js).
// Every limb segment is described by a direction vector in its parent's frame:
//   torso frame / pelvis frame:  x = player's right, y = up, z = BACK (the player faces -z).
// That makes poses easy to write ("upper arm points right-and-up") and safe to blend (lerp + normalise).
/* global THREE */
import { freeHand, layOnBall } from './hand.js';
import { makeShoe, band as footBand } from './footlook.js';
const T = THREE;
const D2R = Math.PI / 180;
const UP = new T.Vector3(0, 1, 0);

export const LEN = { thigh: 0.33, shin: 0.31, sole: 0.06, torso: 0.42, upper: 0.25, fore: 0.23, hipW: 0.075, shW: 0.16 };

// Direction-vector keys (blended with lerp + normalise) and scalar keys (plain lerp).
export const VEC_KEYS = ['ru', 'rf', 'lu', 'lf', 'rth', 'rsh', 'lth', 'lsh'];
// roll / pitch tip the WHOLE body sideways (+ = to the player's right) or forwards (+ = head forward), for dives. rfp / lfp: foot pitch (+ = toes down).
export const NUM_KEYS = ['lean', 'twist', 'tilt', 'hp', 'lift', 'rfy', 'lfy', 'rfp', 'lfp', 'roll', 'pitch'];

export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, lift: 0, rfy: 0, lfy: 0, rfp: 0, lfp: 0, roll: 0, pitch: 0,
  ru: [0.2, -1, 0.05], rf: [0.05, -0.9, -0.1],
  lu: [-0.2, -1, 0.05], lf: [-0.05, -0.9, -0.1],
  rth: [0.05, -1, 0], rsh: [0, -1, 0.02], lth: [-0.05, -1, 0], lsh: [0, -1, 0.02],
};

const GAIT_K = 0.9, GAIT_ASIN = Math.asin(GAIT_K);
// Smooth minimum of the two ankle heights (polynomial, blend width k, centred so it is wrong by at most k/8 either way). Used
// for the pelvis while walking so it has no kink where the two ankles swap places.
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25 + k * 0.125; };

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
  const sockC = o.sock || shirt;

  const root = new T.Group();          // world position + facing
  const scaler = new T.Group();        // uniform scale (kid vs adult)
  scaler.scale.setScalar(scale);
  root.add(scaler);

  const mSkin = mat(skin, 0.55), mShirt = mat(shirt, 0.6), mShorts = mat(shorts, 0.7), mHair = mat(hair, 0.7);
  mSkin.userData.fine = o.fine !== false; // the player in front gets the finer hands, the others lighter ones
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

  // arms in torso space: short sleeve over a skin arm, round shoulder, elbow and hand (goalkeeper gloves are bigger and coloured)
  const mk = (rd, rp, m) => limbMesh(rd, m, rp);
  const rUp = mk(0.037, 0.043, mSkin), lUp = mk(0.037, 0.043, mSkin);
  const rSl = mk(0.052, 0.056, mShirt), lSl = mk(0.052, 0.056, mShirt);
  const rSh = ball(0.062, mShirt, 14, 10), lSh = ball(0.062, mShirt, 14, 10);
  const rElb = ball(0.038, mSkin, 12, 10), lElb = ball(0.038, mSkin, 12, 10);
  const gk = o.gloves ? 1.2 : 1;
  const rHand = freeHand(mSkin, { side: 1, size: gk, glove: o.gloves }), lHand = freeHand(mSkin, { side: -1, size: gk, glove: o.gloves }); // each hand brings its own forearm, in one skin
  torso.add(rUp, lUp, rSl, lSl, rSh, lSh, rElb, lElb, rHand, lHand);

  // legs in pelvis space: shorts over a skin leg, team sock, rounded boot
  const rTh = mk(0.066, 0.084, mShorts), lTh = mk(0.066, 0.084, mShorts);
  const rLeg = mk(0.043, 0.056, mSkin), lLeg = mk(0.043, 0.056, mSkin);
  const mSock = mat(sockC, 0.8);
  const rSock = mk(0.047, 0.052, mSock), lSock = mk(0.047, 0.052, mSock);
  const rKn = ball(0.058, mSkin, 12, 10), lKn = ball(0.058, mSkin, 12, 10);
  const mStripe = mat(o.stripe || '#222222', 0.5);
  const shoeOf = (sd) => makeShoe(sd, { color: shoe, accent: shirt, teach: !!o.rl }); // o.rl: blue right and orange left, for lessons about the feet
  const rFoot = shoeOf('R'), lFoot = shoeOf('L');
  if (o.rl) { footBand('R', rSock, 0.0505); footBand('L', lSock, 0.0505); }
  scaler.add(rTh, rLeg, lTh, lLeg, rSock, lSock, rKn, lKn, rFoot, lFoot);

  return {
    root, scaler, torso, head, o,
    parts: { rUp, lUp, rSl, lSl, rSh, lSh, rElb, lElb, rHand, lHand, rTh, rLeg, lTh, lLeg, rKn, lKn, rSock, lSock, rFoot, lFoot },
    hip: { y: 0 }, rootY: 0,
  };
}

const V = {
  a: new T.Vector3(), b: new T.Vector3(), c: new T.Vector3(), d: new T.Vector3(), e: new T.Vector3(),
  m: new T.Matrix4(), x: new T.Vector3(), y: new T.Vector3(), z: new T.Vector3(),
};
const dirOf = (arr, out) => out.set(arr[0], arr[1], arr[2]).normalize();

// Leg geometry in the pelvis frame. gait = { phase, amp, mx, mz } layers a stepping cycle on top of the pose
// (mx, mz = direction of travel in the body frame, z is BACK). Returns knee/ankle points and the ground offset.
function legs(p, gait) {
  const out = {};
  const rth = dirOf(p.rth, new T.Vector3()), rsh = dirOf(p.rsh, new T.Vector3()), lth = dirOf(p.lth, new T.Vector3()), lsh = dirOf(p.lsh, new T.Vector3());
  if (gait && gait.amp > 1e-4) {
    const A = 0.62 * gait.amp;
    for (const [th, sh, ph] of [[rth, rsh, gait.phase], [lth, lsh, gait.phase + Math.PI]]) {
      // thigh swing is a rounded triangle wave: the stance leg then moves back at a near-constant speed (no skating)
      const c = Math.asin(GAIT_K * Math.cos(ph)) / GAIT_ASIN;
      const sw = Math.max(0, -Math.sin(ph)), lift = sw * sw; // swing-phase lift, smooth (C1) at lift-off and touch-down
      th.x += gait.mx * c * A; th.z += gait.mz * c * A; th.y += lift * 0.34 * gait.amp;
      sh.z += lift * 0.62 * gait.amp; sh.y += lift * 0.18 * gait.amp;
      th.normalize(); sh.normalize();
    }
  }
  const hipR = new T.Vector3(LEN.hipW, 0, 0), hipL = new T.Vector3(-LEN.hipW, 0, 0);
  out.kneeR = hipR.clone().addScaledVector(rth, LEN.thigh);
  out.ankR = out.kneeR.clone().addScaledVector(rsh, LEN.shin);
  out.kneeL = hipL.clone().addScaledVector(lth, LEN.thigh);
  out.ankL = out.kneeL.clone().addScaledVector(lsh, LEN.shin);
  out.hipR = hipR; out.hipL = hipL;
  // standing the pelvis sits exactly on the lower ankle (feet land on their footprints); the smooth minimum fades in with the gait
  const hard = Math.min(out.ankR.y, out.ankL.y), soft = smin(out.ankR.y, out.ankL.y, 0.08);
  const b = gait ? Math.min(1, gait.amp * 3) : 0, bb = b * b * (3 - 2 * b);
  out.dy = -(hard + (soft - hard) * bb - LEN.sole);
  return out;
}

// state: { x, z, face (deg), pose: full pose, gait? }
export function applyState(actor, st) {
  const p = st.pose;
  const s = actor.o.scale || 1;
  actor.root.position.x = st.x;
  actor.root.position.z = st.z;
  actor.root.rotation.y = st.face * D2R;
  actor.scaler.rotation.set(-(p.pitch || 0) * D2R, 0, -(p.roll || 0) * D2R);

  actor.torso.rotation.set(-p.lean * D2R, p.twist * D2R, -p.tilt * D2R);
  actor.head.rotation.set(p.hp * D2R, 0, 0);

  const { parts } = actor;
  const L = legs(p, st.gait);
  actor.scaler.position.y = (L.dy + p.lift) * s;
  const { kneeR, kneeL, ankR, ankL, hipR, hipL } = L;
  setLimb(parts.rTh, hipR, kneeR); setLimb(parts.rLeg, kneeR, ankR);
  setLimb(parts.lTh, hipL, kneeL); setLimb(parts.lLeg, kneeL, ankL);
  parts.rKn.position.copy(kneeR); parts.lKn.position.copy(kneeL);
  const sockR = new T.Vector3().lerpVectors(kneeR, ankR, 0.5), sockL = new T.Vector3().lerpVectors(kneeL, ankL, 0.5);
  setLimb(parts.rSock, sockR, ankR); setLimb(parts.lSock, sockL, ankL);
  // feet: flat on the sole plane under each ankle, turned by foot yaw (relative to the pelvis) and pitched by foot pitch
  for (const [foot, ank, fy, fp] of [[parts.rFoot, ankR, p.rfy, p.rfp], [parts.lFoot, ankL, p.lfy, p.lfp]]) {
    foot.rotation.set(fp * D2R, fy * D2R, 0, 'YXZ');
    const off = V.e.set(0, -0.02, -0.05).applyEuler(foot.rotation);
    foot.position.set(ank.x + off.x, ank.y + off.y, ank.z + off.z);
  }
  actor.torso.position.y = 0.05;

  const shY = LEN.torso - 0.06;
  const shR = new T.Vector3(LEN.shW, shY, 0), shL = new T.Vector3(-LEN.shW, shY, 0);
  const elR = shR.clone().addScaledVector(dirOf(p.ru, V.c), LEN.upper);
  const wrR = elR.clone().addScaledVector(dirOf(p.rf, V.c), LEN.fore);
  const elL = shL.clone().addScaledVector(dirOf(p.lu, V.c), LEN.upper);
  const wrL = elL.clone().addScaledVector(dirOf(p.lf, V.c), LEN.fore);
  setLimb(parts.rUp, shR, elR);
  setLimb(parts.lUp, shL, elL);
  setLimb(parts.rSl, shR, new T.Vector3().lerpVectors(shR, elR, 0.5)); setLimb(parts.lSl, shL, new T.Vector3().lerpVectors(shL, elL, 0.5));
  parts.rSh.position.copy(shR); parts.lSh.position.copy(shL);
  parts.rElb.position.copy(elR); parts.lElb.position.copy(elL);
  for (const [hand, wr, dirArr] of [[parts.rHand, wrR, p.rf], [parts.lHand, wrL, p.lf]]) {
    const d = dirOf(dirArr, V.c);
    hand.position.copy(wr).addScaledVector(d, 0.03);
    hand.quaternion.setFromUnitVectors(UP, d); hand.userData.bend(null);
  }

  actor.root.updateMatrixWorld(true);
}

// ---- fingers round a ball held in two hands (throw-in, goalkeeper) ----
export const HELD_R = 0.11;
const W = { a: new T.Vector3(), f: new T.Vector3(), t: new T.Vector3(), w: new T.Vector3(), d: new T.Vector3(), tb: new T.Vector3(), h: new T.Vector3(), x: new T.Vector3(), q: new T.Quaternion(), pq: new T.Quaternion() };
// Lay `hand` (an actor's hand, already posed by applyState) on the ball centred at c: the palm on its surface, fingers and thumb spread over it.
// side: 1 right hand, -1 left hand. back: the player's backwards direction (world, unit). behind: 0..1, how strongly the thumb is turned to
// point back at the player (two-hand holds). applyState lets the hand go again on the next frame.
export function placeBallWrap(hand, elbow, c, side, back, behind = 0) {
  const { a, f, t, w, d, tb } = W;
  const hp = hand.getWorldPosition(W.h);
  a.copy(hp).sub(c); if (a.lengthSq() < 1e-8) a.copy(back); a.normalize(); // contact normal: ball centre -> palm
  // the finger direction is the hand's own +y (the forearm direction), laid onto the ball's surface at the contact point
  hand.getWorldQuaternion(W.q);
  f.set(0, 1, 0).applyQuaternion(W.q);
  t.copy(f).addScaledVector(a, -f.dot(a));
  const tl = t.length();
  // w: the player's backwards direction on the ball's surface at the contact point
  w.copy(back).addScaledVector(a, -back.dot(a));
  if (w.lengthSq() < 1e-6) w.set(0, 1, 0).addScaledVector(a, -a.y);
  w.normalize();
  // tb: the finger direction that turns the thumb back towards the player. With the palm right under (or on top of) the ball the
  // forearm says nothing about it, so the fingers point back (under: a wrist cocked for a shot) or forward (on top).
  if (Math.abs(a.y) > 0.75) tb.copy(w).multiplyScalar(a.y < 0 ? 1 : -1);
  else tb.crossVectors(w, a).multiplyScalar(side);
  // (a palm under the ball is a shooting hand: the wrist is cocked back whatever the forearm does)
  const k = Math.max(behind, tl < 0.5 ? 1 - tl / 0.5 : 0, a.y < -0.75 ? 0.85 : 0);
  if (tl > 1e-6) t.multiplyScalar(1 / tl); else t.copy(tb);
  t.multiplyScalar(1 - k).addScaledVector(tb, k);
  if (t.lengthSq() < 1e-6) t.copy(tb);
  t.addScaledVector(a, -t.dot(a)).normalize();
  layOnBall(hand, elbow, c, HELD_R, a, t);
}

// Both arms reach for a ball centred at c (world): a hand on each side, a little behind it overhead and a little under and in front of it
// at the chest, and the fingers spread over it. k 0..1 eases the hands onto the ball.
const G = { c: new T.Vector3(), d: new T.Vector3(), n: new T.Vector3(), q: new T.Quaternion() };
export function holdBall(actor, c, k = 1) {
  const { parts, torso } = actor, sc = actor.o.scale || 1, shY = LEN.torso - 0.06, back = new T.Vector3(0, 0, 1).applyQuaternion(torso.getWorldQuaternion(G.q));
  torso.worldToLocal(G.c.copy(c));
  const high = G.c.y > shY;
  for (const [s, up, sl, el, hand] of [[1, parts.rUp, parts.rSl, parts.rElb, parts.rHand], [-1, parts.lUp, parts.lSl, parts.lElb, parts.lHand]]) {
    const sh = new T.Vector3(s * LEN.shW, shY, 0), palm = new T.Vector3(s * 0.84, high ? -0.15 : -0.35, high ? 0.5 : -0.3).normalize().multiplyScalar(HELD_R / sc + 0.014).add(G.c);
    const fore = hand.position.clone().sub(el.position).normalize(), wr = palm.addScaledVector(fore, -0.03).lerp(hand.position.clone().addScaledVector(fore, -0.03), 1 - k);
    const d = G.d.copy(wr).sub(sh), L = Math.min(LEN.upper + LEN.fore - 0.002, d.length()); d.normalize();
    const x = (LEN.upper ** 2 - LEN.fore ** 2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, LEN.upper ** 2 - x * x));
    const n = G.n.copy(el.position).sub(sh); n.x += s * 0.05; n.addScaledVector(d, -n.dot(d)).normalize();
    const e = sh.clone().addScaledVector(d, x).addScaledVector(n, h), w = sh.clone().addScaledVector(d, L), f = w.clone().sub(e).normalize();
    setLimb(up, sh, e); setLimb(sl, sh, new T.Vector3().lerpVectors(sh, e, 0.5)); el.position.copy(e);
    hand.position.copy(w).addScaledVector(f, 0.03); hand.quaternion.setFromUnitVectors(UP, f);
    actor.root.updateMatrixWorld(true);
    if (k === 1) placeBallWrap(hand, el, c, s, back, high ? 0 : 0.3);
  }
}

// World position of a named point on an actor: rfoot / lfoot (just in front of the toe, at ball height), rhand, lhand, head, chest, hip.
export function pointWorld(actor, name, out = new T.Vector3()) {
  actor.root.updateMatrixWorld(true);
  const P = actor.parts;
  if (name === 'rfoot' || name === 'lfoot') {
    const f = name === 'rfoot' ? P.rFoot : P.lFoot;
    f.getWorldPosition(out);
    const dir = new T.Vector3(0, 0, -1).applyQuaternion(f.getWorldQuaternion(new T.Quaternion()));
    dir.y = 0; if (dir.lengthSq() > 1e-6) dir.normalize();
    out.addScaledVector(dir, 0.1 * (actor.o.scale || 1));
    out.y = Math.max(out.y + 0.04, 0.11);
    return out;
  }
  if (name === 'hands') {
    const l = P.lHand.getWorldPosition(new T.Vector3());
    P.rHand.getWorldPosition(out); out.add(l).multiplyScalar(0.5); out.y += 0.1; return out;
  }
  const map = { rhand: P.rHand, lhand: P.lHand, head: actor.head, chest: actor.torso };
  const o = map[name] || actor.torso;
  o.getWorldPosition(out);
  if (name === 'chest') out.y += 0.2;
  return out;
}
