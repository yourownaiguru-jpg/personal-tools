// A small cartoon child (or adult) built from primitives and posed by *directions*, not joint angles.
// The right hand holds a cricket bat (pose.hold = 'bat') or a ball (pose.hold = 'ball'); the bat's long axis runs from the hand towards the toe.
// Every limb segment is described by a direction vector in its parent's frame:
//   torso frame / pelvis frame:  x = player's right, y = up, z = BACK (the player faces -z).
// That makes poses easy to write ("upper arm points right-and-up") and safe to blend (lerp + normalise).
/* global THREE */
import { Hold, ballHand } from './hold.js';

const T = THREE;
const D2R = Math.PI / 180;
const UP = new T.Vector3(0, 1, 0);

export const LEN = { thigh: 0.33, shin: 0.31, sole: 0.06, torso: 0.42, upper: 0.25, fore: 0.23, hipW: 0.075, shW: 0.16 };

// Direction-vector keys (blended with lerp + normalise) and scalar keys (plain lerp).
export const VEC_KEYS = ['ru', 'rf', 'rr', 'rn', 'lu', 'lf', 'rth', 'rsh', 'lth', 'lsh'];
export const NUM_KEYS = ['lean', 'twist', 'tilt', 'hp', 'lift', 'rfy', 'lfy', 'hy', 'two', 'gl', 'gp'];  // hy = head turn (+ looks to the player's left); two = 1: the left hand is on the bat too, more than 1 opens a gap between the hands; gl: 0 firm to 1 loose fingers; gp: bottom hand turned round the handle (degrees), for showing a wrong grip
export const HOLDS = ['none', 'bat', 'ball'];

export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, lift: 0, rfy: 0, lfy: 0, hy: 0, two: 0, gl: 0, gp: 0, hold: 'none',
  ru: [0.2, -1, 0.05], rf: [0.05, -0.4, -1], rr: [0, 0.7, -1], rn: [0, 0.7, 0.7 * -1],
  lu: [-0.2, -1, 0.05], lf: [-0.05, -0.8, -0.5],
  rth: [0.05, -1, 0], rsh: [0, -1, 0.02], lth: [-0.05, -1, 0], lsh: [0, -1, 0.02],
};

const GAIT_K = 0.9, GAIT_ASIN = Math.asin(GAIT_K);
// Smooth minimum of the two ankle heights (polynomial, blend width k, centred so it is wrong by at most k/8 either way). Used
// for the pelvis while walking so it has no kink where the two ankles swap places.
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25 + k * 0.125; };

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
// tapered limb: rDistal at the far end (+y after orientation), rProximal at the joint end
function limbMesh(rDistal, m, rProximal = rDistal) {
  const mesh = new T.Mesh(new T.CylinderGeometry(rDistal, rProximal, 1, 16), m);
  mesh.castShadow = true;
  return mesh;
}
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
  g.userData.sweet = sweet; g.userData.length = 0.57;
  // the line the two Vs follow: between the middle of the back and the outside edge
  const v = new T.Mesh(new T.BoxGeometry(0.005, 0.24, 0.0016), new T.MeshBasicMaterial({ color: '#35e08a' })); v.position.set(0.0107, -0.1, -0.0107); v.rotation.y = Math.PI * 0.75; v.visible = false; g.add(v);
  g.userData.lit = { edge: v };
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
  const lid = !!(o.helmet || o.hat); // under a helmet or a cap only a little hair shows, at the neck
  const hairCap = lid ? ellipsoid(0.15, 0.13, 0.145, mHair, 28, 20) : ellipsoid(0.158, 0.16, 0.152, mHair, 28, 20);
  hairCap.position.set(0, lid ? 0.0 : 0.03, lid ? 0.02 : 0.036);
  head.add(hairCap);
  const fringe = ellipsoid(0.13, 0.05, 0.07, mHair, 18, 10);
  fringe.position.set(0, 0.105, -0.085); fringe.rotation.x = -0.25;
  if (!lid) head.add(fringe);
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
  if (o.helmet) {
    const hc = mat(o.helmet, 0.45, 0.1);
    const dome = new T.Mesh(new T.SphereGeometry(0.176, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hc);
    dome.position.set(0, 0.02, 0.012); dome.castShadow = true; head.add(dome);
    const peak = new T.Mesh(new T.BoxGeometry(0.27, 0.012, 0.09), hc);
    peak.position.set(0, 0.07, -0.18); peak.rotation.x = 0.12; head.add(peak);
    const bar = mat('#8c949c', 0.35, 0.7);
    for (const y of [-0.02, -0.075]) { const b = new T.Mesh(new T.BoxGeometry(0.28, 0.011, 0.011), bar); b.position.set(0, y, -0.158); head.add(b); }
    for (const x of [-0.08, 0, 0.08]) { const b = new T.Mesh(new T.BoxGeometry(0.011, 0.07, 0.011), bar); b.position.set(x, -0.045, -0.159); head.add(b); }
    for (const sd of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(0.011, 0.09, 0.2), bar); b.position.set(sd * 0.145, -0.04, -0.07); b.rotation.y = sd * 0.35; head.add(b); }
  } else if (o.hat) {
    const hc = mat(o.hat, 0.8);
    const dome = new T.Mesh(new T.SphereGeometry(0.166, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hc);
    dome.position.set(0, 0.04, 0.012); head.add(dome);
    const brim = new T.Mesh(new T.CylinderGeometry(0.21, 0.21, 0.008, 24), hc); brim.position.set(0, 0.045, 0); head.add(brim);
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

  // arms in torso space: short sleeve over a skin arm, round shoulder, elbow and hand (gloves are bigger and round)
  const mk = (rd, rp, m) => limbMesh(rd, m, rp);
  const rUp = mk(0.037, 0.043, mSkin), rFo = mk(0.031, 0.037, mSkin), lUp = mk(0.037, 0.043, mSkin), lFo = mk(0.031, 0.037, mSkin);
  const rSl = mk(0.052, 0.056, mShirt), lSl = mk(0.052, 0.056, mShirt);
  const rSh = ball(0.062, mShirt, 14, 10), lSh = ball(0.062, mShirt, 14, 10);
  const rElb = ball(0.038, mSkin, 12, 10), lElb = ball(0.038, mSkin, 12, 10);
  const mGlove = mat(o.gloves || skin, 0.6);
  const g = o.gloves ? 1.25 : 1;
  const rHand = makeHand(mGlove, g, 0.7, 1), lHand = makeHand(mGlove, g, 0.7, -1);
  torso.add(rUp, rFo, lUp, lFo, rSl, lSl, rSh, lSh, rElb, lElb, rHand, lHand);

  const bat = makeBat(o.bat || '#e9c98d', o.batGrip || '#2457c5');
  torso.add(bat);
  // gloves on the bat, rebuilt round the handle for every pose (hold.js); fingers on the ball, seam up
  const hold = new Hold(mGlove, { r: 0.0148, size: o.gloves ? 1.12 : 1 }), hold2 = new Hold(mGlove, { side: -1, r: 0.0148, size: o.gloves ? 1.12 : 1, y: o.gloves ? -0.1 : -0.09 });
  bat.add(hold.g, hold2.g); bat.userData.hold = hold; bat.userData.hold2 = hold2;
  hold2.y0 = hold2.y;
  if (o.gloves) hold.nail.visible = hold2.nail.visible = false;
  const seamHand = ballHand(mGlove, { r: 0.0357 * 1.4, size: 1.1 }); torso.add(seamHand);
  const held = makeBall(o.ball || 'red');
  held.scale.setScalar(1.4 * 1.1);
  torso.add(held);

  // legs in pelvis space: shorts over a skin leg, white sock, rounded shoe
  const rTh = mk(0.066, 0.084, mShorts), lTh = mk(0.066, 0.084, mShorts);
  const rLeg = mk(0.043, 0.056, mSkin), lLeg = mk(0.043, 0.056, mSkin);
  const rSock = mk(0.047, 0.052, mSock), lSock = mk(0.047, 0.052, mSock);
  const rKn = ball(0.058, mSkin, 12, 10), lKn = ball(0.058, mSkin, 12, 10);
  const shoeOf = () => {
    const g2 = new T.Group();
    const up = ellipsoid(0.056, 0.042, 0.125, mShoe, 16, 12); up.position.set(0, 0.012, 0); g2.add(up);
    const sole = ellipsoid(0.058, 0.016, 0.13, mat('#2c3a40', 0.8), 14, 8); sole.position.set(0, -0.026, 0); g2.add(sole);
    const swoosh = ellipsoid(0.058, 0.012, 0.06, mat(shirt, 0.5), 10, 8); swoosh.position.set(0, 0.012, -0.02); g2.add(swoosh);
    return g2;
  };
  const rFoot = shoeOf(), lFoot = shoeOf();
  scaler.add(rTh, rLeg, lTh, lLeg, rSock, lSock, rKn, lKn, rFoot, lFoot);
  let rPad = null, lPad = null;
  if (o.pads) {
    const pm = mat('#f3f3ee', 0.75);
    rPad = limbMesh(0.08, pm, 0.088); lPad = limbMesh(0.08, pm, 0.088);
    scaler.add(rPad, lPad);
  }

  const actor = {
    root, scaler, torso, head, bat, held, seamHand, o,
    parts: { rUp, rFo, lUp, lFo, rSl, lSl, rSh, lSh, rElb, lElb, rHand, lHand, rTh, rLeg, lTh, lLeg, rKn, lKn, rSock, lSock, rFoot, lFoot, rPad, lPad },
    hip: { y: 0 }, rootY: 0,
  };
  return actor;
}

const _seam = new T.Quaternion().setFromAxisAngle(UP, Math.PI / 2); // the seam runs over the top, between the first two fingers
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

// Where the ankles sit relative to the root for a pose, already turned by `face` (degrees).
export function anklesWorld(pose, face) {
  const L = legs(pose, null);
  const c = Math.cos(face * D2R), s = Math.sin(face * D2R);
  const rot = (v) => [v.x * c + v.z * s, -v.x * s + v.z * c];
  return { R: rot(L.ankR), L: rot(L.ankL) };
}

// state: { x, z, face (deg), pose: full pose, gait? }
export function applyState(actor, st) {
  const p = st.pose;
  const s = actor.o.scale || 1;
  actor.root.position.x = st.x;
  actor.root.position.z = st.z;
  actor.root.rotation.y = st.face * D2R;
  actor.scaler.rotation.y = 0;

  actor.torso.rotation.set(-p.lean * D2R, p.twist * D2R, -p.tilt * D2R);
  actor.head.rotation.set(p.hp * D2R, p.hy * D2R, 0);

  const { parts } = actor;
  const L = legs(p, st.gait);
  actor.scaler.position.y = (L.dy + p.lift) * s;
  const { kneeR, kneeL, ankR, ankL, hipR, hipL } = L;
  setLimb(parts.rTh, hipR, kneeR); setLimb(parts.rLeg, kneeR, ankR);
  setLimb(parts.lTh, hipL, kneeL); setLimb(parts.lLeg, kneeL, ankL);
  parts.rKn.position.copy(kneeR); parts.lKn.position.copy(kneeL);
  const sockR = new T.Vector3().lerpVectors(kneeR, ankR, 0.5), sockL = new T.Vector3().lerpVectors(kneeL, ankL, 0.5);
  setLimb(parts.rSock, sockR, ankR); setLimb(parts.lSock, sockL, ankL);
  if (parts.rPad) {
    const pr = new T.Vector3().lerpVectors(kneeR, ankR, 0.04), pl = new T.Vector3().lerpVectors(kneeL, ankL, 0.04);
    const qr = new T.Vector3().lerpVectors(kneeR, ankR, 0.93), ql = new T.Vector3().lerpVectors(kneeL, ankL, 0.93);
    setLimb(parts.rPad, pr, qr); setLimb(parts.lPad, pl, ql);
  }
  for (const [foot, ank, fy] of [[parts.rFoot, ankR, p.rfy], [parts.lFoot, ankL, p.lfy]]) {
    foot.rotation.set(0, fy * D2R, 0);
    const fwd = V.e.set(0, 0, -1).applyAxisAngle(UP, fy * D2R);
    foot.position.set(ank.x + fwd.x * 0.05, ank.y - LEN.sole + 0.04, ank.z + fwd.z * 0.05);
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

  // ---- bat: origin at the right hand, long axis along rr (handle to toe), hitting face along rn
  const ax = dirOf(p.rr, V.y);
  const nm = dirOf(p.rn, V.z);
  nm.addScaledVector(ax, -nm.dot(ax));
  if (nm.lengthSq() < 1e-5) nm.set(0, 0, 1).addScaledVector(ax, -ax.z);
  nm.normalize();
  const xx = V.x.copy(ax).cross(nm).normalize(); // x = y x z
  V.m.makeBasis(xx, ax, nm);
  actor.bat.quaternion.setFromRotationMatrix(V.m);
  const bat = p.hold === 'bat', two = bat && p.two > 0.5, { hold, hold2 } = actor.bat.userData;
  actor.bat.visible = bat; parts.rHand.visible = p.hold === 'none'; parts.lHand.visible = !two; hold2.g.visible = two;
  if (bat) hold.place(actor.bat, wrR, dirOf(p.rf, V.c), { palm: (-95 + p.gp) * D2R, loose: p.gl });
  if (two) { hold2.y = hold2.y0 - Math.max(0, p.two - 1) * 0.1; // the top hand reaches for the handle, so both hands stay on the bat all the way through a swing
    const far = elL.clone().sub(shL), pole = far.addScaledVector(shL.clone().sub(wrL).normalize(), 0.001), r = hold2.reach(actor.bat, shL, LEN.upper, LEN.fore, pole, { palm: 175 * D2R });
    setLimb(parts.lUp, shL, r.elbow); setLimb(parts.lFo, r.elbow, r.wrist); setLimb(parts.lSl, shL, new T.Vector3().lerpVectors(shL, r.elbow, 0.5)); parts.lElb.position.copy(r.elbow);
    parts.lHand.position.copy(r.wrist).addScaledVector(r.fore, 0.03);
    hold2.place(actor.bat, r.wrist, r.fore, { palm: 175 * D2R, move: false, loose: p.gl });
  }
  // ---- ball: in the fingers, seam up
  const { held, seamHand } = actor; held.visible = seamHand.visible = p.hold === 'ball';
  if (held.visible) {
    seamHand.position.copy(parts.rHand.position).addScaledVector(dirOf(p.rf, V.c), -0.012); seamHand.quaternion.copy(parts.rHand.quaternion);
    held.quaternion.copy(seamHand.quaternion).multiply(_seam); held.position.copy(seamHand.userData.ball).multiplyScalar(1.1).applyQuaternion(seamHand.quaternion).add(seamHand.position);
  }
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
