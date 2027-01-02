// A small cartoon child (or adult) built from primitives and posed by *directions*, not joint angles.
// Every limb segment is described by a direction vector in its parent's frame:
//   torso frame / pelvis frame:  x = player's right, y = up, z = BACK (the player faces -z).
// Hands: rpn / lpn is the direction the PALM faces (torso frame). A fist is shown when rfist / lfist > 0.5 (or a glove, if the
// actor wears gloves). A partner with `mitts` holds a pad on each palm: the pad face points the way the palm faces.
// Feet: rfy / lfy turn the foot (+ = toes to the left); rheel / lheel (0..1) lift the heel with the ball of the foot on the floor.
/* global THREE */
const T = THREE;
const D2R = Math.PI / 180;
const UP = new T.Vector3(0, 1, 0);

export const LEN = { thigh: 0.33, shin: 0.31, sole: 0.06, torso: 0.42, upper: 0.25, fore: 0.23, hipW: 0.075, shW: 0.16 };

// Direction-vector keys (blended with great-circle slerp) and scalar keys (plain Hermite).
export const VEC_KEYS = ['ru', 'rf', 'rpn', 'lu', 'lf', 'lpn', 'rth', 'rsh', 'lth', 'lsh'];
export const NUM_KEYS = ['lean', 'twist', 'tilt', 'hp', 'lift', 'rfy', 'lfy', 'hy', 'rheel', 'lheel', 'rfist', 'lfist', 'rope', 'hips'];

export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, lift: 0, rfy: 0, lfy: 0, hy: 0, rheel: 0, lheel: 0, rfist: 0, lfist: 0, rope: 0, hips: 0,
  ru: [0.2, -1, 0.05], rf: [0.05, -1, -0.15], rpn: [-1, 0, 0.1],
  lu: [-0.2, -1, 0.05], lf: [-0.05, -1, -0.15], lpn: [1, 0, 0.1],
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

// ---------------------------------------------------------------- foot geometry shared with poses.js (heel lift)
export const FOOT = { ball: 0.12, maxPitch: 0.55 };
// how much higher the ankle sits when the heel is lifted by `h` (0..1) with the ball of the foot on the floor
export function heelRise(h) {
  const a = FOOT.maxPitch * Math.max(0, Math.min(1, h));
  return FOOT.ball * Math.sin(a) + LEN.sole * (Math.cos(a) - 1);
}

// ---------------------------------------------------------------- actor
function ellipsoid(rx, ry, rz, m, w = 20, h = 14) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, w, h), m);
  mesh.scale.set(rx, ry, rz);
  mesh.castShadow = true;
  return mesh;
}

const mix2 = (a, b, u) => a + (b - a) * u;
// A hand: palm, four two-part fingers and a thumb. Local axes: fingers +y, palm faces -z. The right thumb is on -x, the left on +x.
// setCurl(c): 0 flat and open, 1 tight fist with the thumb folded over.
function makeHand(m, size = 1, side = 1) {
  const g = new T.Group();
  g.add(ellipsoid(0.034, 0.03, 0.016, m, 14, 10));
  const lens = [0.036, 0.042, 0.04, 0.032], xs = [-0.026, -0.009, 0.009, 0.026];
  const fing = [];
  for (let i = 0; i < 4; i++) {
    const f = new T.Group(); f.position.set(xs[i], 0.026, 0);
    const a = ellipsoid(0.0075, lens[i] * 0.5, 0.0075, m, 8, 8); a.position.y = lens[i] * 0.5; f.add(a);
    const j = new T.Group(); j.position.y = lens[i];
    const b = ellipsoid(0.0068, lens[i] * 0.42, 0.0068, m, 8, 8); b.position.y = lens[i] * 0.42; j.add(b);
    f.add(j); g.add(f); fing.push({ f, j, i });
  }
  const th = new T.Group(); th.position.set(-side * 0.034, 0.004, -0.004);
  const t1 = ellipsoid(0.0095, 0.021, 0.0095, m, 8, 8); t1.position.y = 0.02; th.add(t1);
  const tj = new T.Group(); tj.position.y = 0.04;
  const t2 = ellipsoid(0.0085, 0.017, 0.0085, m, 8, 8); t2.position.y = 0.016; tj.add(t2); th.add(tj);
  g.add(th);
  g.scale.setScalar(size * 1.15);
  let last = -1;
  g.userData.setCurl = (curl) => {
    curl = Math.max(0, Math.min(1, curl)); const tuck = g.userData.tuck ? 10 : 0;
    if (Math.abs(curl + tuck - last) < 0.004) return;
    last = curl + tuck;
    const w = Math.max(0, (curl - 0.6) / 0.4);   // past curl 0.6 the far joint keeps folding, so a full fist puts the fingertips on the palm instead of leaving a claw
    for (const { f, j, i } of fing) {
      j.rotation.x = -(0.25 + curl * 1.3 + w * 0.75);
      f.rotation.x = -(0.05 + curl * 1.45 + w * 0.05);
      f.rotation.z = (i - 1.5) * 0.06 * (1 - curl);
    }
    th.rotation.z = side * (0.75 - curl * 1.05);
    th.rotation.x = -0.25 - curl * 0.95;
    tj.rotation.x = -0.3 - curl * 0.5;
    const o = tuck ? 0 : w; // closing, the thumb comes round the outside and lies across the first two fingers
    th.position.set(-side * (0.034 - 0.001 * o), 0.004 - 0.022 * o, -0.004 - 0.018 * o); tj.rotation.z = -side * 0.95 * o;
    if (o) { th.rotation.z = side * mix2(0.12, -0.45, o); th.rotation.x = mix2(-0.82, -0.72, o); tj.rotation.x = mix2(-0.6, 0.55, o); }
    if (tuck) { th.rotation.z = -side * 1.2; th.rotation.x = -0.05; tj.rotation.x = 0; } // the mistake: the thumb lies under the fingers
  };
  g.userData.setCurl(0.45);
  return g;
}

// A bare fist: a compact block of knuckles (the hitting face is the +y end), four curled finger blocks on the palm side
// and the thumb folded OUTSIDE the fingers (never tucked inside).
function makeFist(m, mDark, size = 1, side = 1) {
  const g = new T.Group();
  const core = ellipsoid(0.035, 0.036, 0.03, m, 14, 10); core.position.set(0, 0.032, 0); g.add(core);
  const xs = [-0.0255, -0.0085, 0.0085, 0.0255];
  for (let i = 0; i < 4; i++) {
    const k = ellipsoid(0.0105, 0.0105, 0.0105, m, 8, 8); k.position.set(xs[i], 0.064, 0.004); g.add(k); // knuckles (hit with the first two)
    const f = ellipsoid(0.0092, 0.0165, 0.0092, m, 8, 8); f.position.set(xs[i], 0.044, -0.026); f.rotation.x = -0.15; g.add(f); // curled fingers
  }
  const th = ellipsoid(0.03, 0.0105, 0.0105, m, 8, 8); th.position.set(0, 0.034, -0.038); g.add(th); // thumb across the fingers
  const tip = ellipsoid(0.0085, 0.0085, 0.0085, mDark, 8, 8); tip.position.set(side * 0.026, 0.034, -0.038); g.add(tip);
  g.scale.setScalar(size * 1.15);
  return g;
}

// A boxing glove (knuckle face is +y, palm side is -z, thumb on the side), with a pale cuff.
function makeGlove(color, side = 1) {
  const g = new T.Group();
  const m = mat(color, 0.4, 0.05), mCuff = mat('#f4f1ea', 0.7), mLine = mat('#ffffff', 0.5);
  const main = ellipsoid(0.057, 0.066, 0.056, m, 20, 14); main.position.set(0, 0.052, 0.002); g.add(main);
  const top = ellipsoid(0.05, 0.04, 0.05, m, 16, 10); top.position.set(0, 0.088, 0.0); g.add(top);
  const thumb = ellipsoid(0.021, 0.04, 0.024, m, 12, 10); thumb.position.set(side * 0.05, 0.05, -0.02); thumb.rotation.z = -side * 0.25; g.add(thumb);
  const cuff = cyl(0.044, 0.046, 0.05, mCuff, 18); cuff.position.set(0, -0.008, 0.0); g.add(cuff);
  const band = new T.Mesh(new T.TorusGeometry(0.056, 0.006, 6, 24), mLine); band.rotation.x = Math.PI / 2; band.position.set(0, 0.02, 0.0); band.scale.set(1, 1, 0.97); g.add(band);
  g.scale.setScalar(1.12);
  return g;
}

// A coach's focus mitt: a round pad whose face points toward local -z (the way the holder's palm faces).
function makeMitt(color) {
  const g = new T.Group();
  const m = mat(color, 0.5), mRim = mat('#2a2f33', 0.7), mTarget = new T.MeshBasicMaterial({ color: '#fff2c6', side: T.DoubleSide });
  const body = ellipsoid(0.12, 0.125, 0.036, m, 24, 14); body.position.set(0, 0.04, -0.075); g.add(body);
  const rim = new T.Mesh(new T.TorusGeometry(0.113, 0.01, 8, 28), mRim); rim.position.set(0, 0.04, -0.07); g.add(rim);
  const spot = new T.Mesh(new T.RingGeometry(0.03, 0.05, 24), mTarget); spot.position.set(0, 0.04, -0.1125); spot.rotation.y = Math.PI; g.add(spot);
  return g;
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

  const mSkin = mat(skin, 0.55), mShirt = mat(shirt, 0.6), mShorts = mat(shorts, 0.5), mHair = mat(hair, 0.7), mShoe = mat(shoe, 0.45);
  const mSock = mat('#f6f6f6', 0.8);
  const skinDark = new T.Color(skin).multiplyScalar(0.86);
  const mNose = mat('#' + skinDark.getHexString(), 0.6);
  const sleeveless = !!o.vest;

  // pelvis: a soft rounded block under the shirt, with a waistband (the "belt" colour changes with the level)
  const pelvis = ellipsoid(0.13, 0.095, 0.1, mShorts);
  pelvis.position.y = 0.0;
  scaler.add(pelvis);
  if (o.belt) {
    const wb = new T.Mesh(new T.CylinderGeometry(0.128, 0.134, 0.05, 28), mat(o.belt, 0.55));
    wb.scale.set(1.04, 1, 0.84); wb.position.y = 0.075; wb.castShadow = true; scaler.add(wb);
  }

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
  const collar = new T.Mesh(new T.TorusGeometry(0.058, 0.013, 8, 22), mat(new T.Color(o.trim || shirt).multiplyScalar(o.trim ? 1 : 0.8), 0.6));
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
  if (o.headgear) { // padded headgear: cap over the top and back, ear pads, cheek pads and a strap (the face stays open)
    const mG = mat(o.headgear, 0.45, 0.05);
    const cap = new T.Mesh(new T.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, 1.28), mG);
    cap.scale.set(0.168, 0.172, 0.164); cap.position.set(0, 0.012, 0.022); cap.castShadow = true; head.add(cap);
    const back = ellipsoid(0.15, 0.1, 0.1, mG, 20, 12); back.position.set(0, -0.045, 0.07); head.add(back);
    for (const sd of [-1, 1]) {
      const pad = ellipsoid(0.034, 0.075, 0.07, mG, 14, 10); pad.position.set(sd * 0.158, -0.01, 0.01); head.add(pad);
      const cheek = ellipsoid(0.026, 0.05, 0.05, mG, 12, 10); cheek.position.set(sd * 0.125, -0.07, -0.06); cheek.rotation.y = sd * 0.5; head.add(cheek);
    }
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

  // arms in torso space: (short sleeve or none) over a skin arm, round shoulder, elbow and hand
  const mk = (rd, rp, m) => limbMesh(rd, m, rp);
  const rUp = mk(0.037, 0.043, mSkin), rFo = mk(0.031, 0.037, mSkin), lUp = mk(0.037, 0.043, mSkin), lFo = mk(0.031, 0.037, mSkin);
  const rSl = mk(0.052, 0.056, mShirt), lSl = mk(0.052, 0.056, mShirt);
  const rSh = ball(0.062, sleeveless ? mSkin : mShirt, 14, 10), lSh = ball(0.062, sleeveless ? mSkin : mShirt, 14, 10);
  if (sleeveless) { rSl.visible = false; lSl.visible = false; rSh.scale.setScalar(0.88); lSh.scale.setScalar(0.88); }
  const rElb = ball(0.038, mSkin, 12, 10), lElb = ball(0.038, mSkin, 12, 10);
  // each hand: an open hand, a bare fist, a glove and a mitt; the pose decides which one shows
  const hands = {};
  for (const [id, sd] of [['r', 1], ['l', -1]]) {
    const grp = new T.Group();
    const open = makeHand(mSkin, 1, sd), fist = makeFist(mSkin, mNose, 1, sd);
    const glove = o.gloves ? makeGlove(o.gloves, sd) : null, mitt = o.mitts ? makeMitt(o.mitts) : null;
    grp.add(open, fist);
    if (glove) grp.add(glove);
    if (mitt) grp.add(mitt);
    hands[id] = { grp, open, fist, glove, mitt };
  }
  torso.add(rUp, rFo, lUp, lFo, rSl, lSl, rSh, lSh, rElb, lElb, hands.r.grp, hands.l.grp);

  // a skipping rope (only when o.rope is set): the pose key `rope` is the angle of the loop
  let ropeSegs = null;
  if (o.rope) {
    ropeSegs = [];
    const rm = mat(o.rope, 0.5);
    for (let i = 0; i < 18; i++) { const s = cyl(0.007, 0.007, 1, rm, 6); torso.add(s); ropeSegs.push(s); }
    for (const id of ['r', 'l']) { const hd = cyl(0.016, 0.016, 1, mat('#2a2f33', 0.7), 10); hd.userData.rope = id; torso.add(hd); ropeSegs.push(hd); }
  }

  // legs in pelvis space: shorts over a skin leg, white sock, rounded shoe
  const rTh = mk(0.066, 0.084, mSkin), lTh = mk(0.066, 0.084, mSkin);
  const rThS = mk(0.07, 0.088, mShorts), lThS = mk(0.07, 0.088, mShorts);
  const rLeg = mk(0.043, 0.056, mSkin), lLeg = mk(0.043, 0.056, mSkin);
  const rSock = mk(0.047, 0.052, mSock), lSock = mk(0.047, 0.052, mSock);
  const rKn = ball(0.058, mSkin, 12, 10), lKn = ball(0.058, mSkin, 12, 10);
  const shoeOf = () => {
    const pivot = new T.Group();               // sits under the ball of the foot, on the floor, and yaws with the foot
    const tilt = new T.Group(); pivot.add(tilt);   // heel lift pitches about the ball of the foot
    const g = new T.Group(); g.position.set(0, 0.04, 0.07); tilt.add(g);
    const up = ellipsoid(0.056, 0.042, 0.125, mShoe, 16, 12); up.position.set(0, 0.012, 0); g.add(up);
    const sole = ellipsoid(0.058, 0.016, 0.13, mat('#2c3a40', 0.8), 14, 8); sole.position.set(0, -0.026, 0); g.add(sole);
    const swoosh = ellipsoid(0.058, 0.012, 0.06, mat(o.shoeAccent || shirt, 0.5), 10, 8); swoosh.position.set(0, 0.012, -0.02); g.add(swoosh);
    pivot.userData.tilt = tilt;
    return pivot;
  };
  const rFoot = shoeOf(), lFoot = shoeOf();
  scaler.add(rTh, rLeg, lTh, lLeg, rThS, lThS, rSock, lSock, rKn, lKn, rFoot, lFoot);

  return {
    root, scaler, torso, head, o, ropeSegs, hands,
    parts: { rUp, rFo, lUp, lFo, rSl, lSl, rSh, lSh, rElb, lElb, rHand: hands.r.grp, lHand: hands.l.grp, rTh, rThS, rLeg, lTh, lThS, lLeg, rKn, lKn, rSock, lSock, rFoot, lFoot },
    hip: { y: 0 }, rootY: 0,
  };
}

const V = {
  a: new T.Vector3(), b: new T.Vector3(), c: new T.Vector3(), d: new T.Vector3(), e: new T.Vector3(),
  m: new T.Matrix4(), x: new T.Vector3(), y: new T.Vector3(), z: new T.Vector3(),
};
const dirOf = (arr, out) => out.set(arr[0], arr[1], arr[2]).normalize();

// Leg geometry in the pelvis frame. Returns knee/ankle points and the ground offset.
function legs(p) {
  const out = {};
  const rth = dirOf(p.rth, new T.Vector3()), rsh = dirOf(p.rsh, new T.Vector3()), lth = dirOf(p.lth, new T.Vector3()), lsh = dirOf(p.lsh, new T.Vector3());
  const hipR = new T.Vector3(LEN.hipW, 0, 0), hipL = new T.Vector3(-LEN.hipW, 0, 0);
  out.kneeR = hipR.clone().addScaledVector(rth, LEN.thigh);
  out.ankR = out.kneeR.clone().addScaledVector(rsh, LEN.shin);
  out.kneeL = hipL.clone().addScaledVector(lth, LEN.thigh);
  out.ankL = out.kneeL.clone().addScaledVector(lsh, LEN.shin);
  out.hipR = hipR; out.hipL = hipL;
  // the pelvis sits so that the lowest SOLE (ankle minus any heel lift) is on the floor
  const hard = Math.min(out.ankR.y - heelRise(p.rheel), out.ankL.y - heelRise(p.lheel));
  out.dy = -(hard - LEN.sole);
  return out;
}

// Where the ankles sit relative to the root for a pose, already turned by `face` (degrees): lets lessons "plant" a foot on a footprint.
export function anklesWorld(pose, face) {
  const L = legs(pose);
  const c = Math.cos(face * D2R), s = Math.sin(face * D2R);
  const rot = (v) => [v.x * c + v.z * s, -v.x * s + v.z * c];
  return { R: rot(L.ankR), L: rot(L.ankL), dy: L.dy };
}

// state: { x, z, face (deg), pose: full pose }
export function applyState(actor, st) {
  const p = st.pose;
  const s = actor.o.scale || 1;
  actor.root.position.x = st.x;
  actor.root.position.z = st.z;
  actor.root.rotation.y = st.face * D2R;

  actor.torso.rotation.set(-p.lean * D2R, p.twist * D2R, -p.tilt * D2R);
  actor.head.rotation.set(p.hp * D2R, p.hy * D2R, 0);

  const { parts } = actor;
  const L = legs(p);
  actor.scaler.position.y = (L.dy + p.lift) * s;
  const { kneeR, kneeL, ankR, ankL, hipR, hipL } = L;
  setLimb(parts.rTh, hipR, kneeR); setLimb(parts.rLeg, kneeR, ankR);
  setLimb(parts.lTh, hipL, kneeL); setLimb(parts.lLeg, kneeL, ankL);
  setLimb(parts.rThS, hipR, V.a.lerpVectors(hipR, kneeR, 0.66)); setLimb(parts.lThS, hipL, V.a.lerpVectors(hipL, kneeL, 0.66));
  parts.rKn.position.copy(kneeR); parts.lKn.position.copy(kneeL);
  const sockR = new T.Vector3().lerpVectors(kneeR, ankR, 0.5), sockL = new T.Vector3().lerpVectors(kneeL, ankL, 0.5);
  setLimb(parts.rSock, sockR, ankR); setLimb(parts.lSock, sockL, ankL);
  for (const [foot, ank, fy, hl] of [[parts.rFoot, ankR, p.rfy, p.rheel], [parts.lFoot, ankL, p.lfy, p.lheel]]) {
    foot.rotation.set(0, fy * D2R, 0);
    const fwd = V.e.set(0, 0, -1).applyAxisAngle(UP, fy * D2R);
    const ground = ank.y - LEN.sole - heelRise(hl);
    foot.position.set(ank.x + fwd.x * FOOT.ball, ground, ank.z + fwd.z * FOOT.ball);
    foot.userData.tilt.rotation.x = -FOOT.maxPitch * Math.max(0, Math.min(1, hl));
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
  for (const [id, wr, dirArr, pnArr, fist] of [['r', wrR, p.rf, p.rpn, p.rfist], ['l', wrL, p.lf, p.lpn, p.lfist]]) {
    const H = actor.hands[id], grp = H.grp;
    const d = dirOf(dirArr, V.c);
    // hand frame: y along the forearm, local -z is the palm side (the direction `pn` the palm faces)
    const pn = dirOf(pnArr, V.d);
    const zz = V.z.copy(pn).multiplyScalar(-1); zz.addScaledVector(d, -zz.dot(d));
    if (zz.lengthSq() < 1e-5) zz.set(0, 0, 1).addScaledVector(d, -d.z);
    zz.normalize();
    const xx = V.x.copy(d).cross(zz).normalize();
    V.m.makeBasis(xx, d, zz);
    grp.quaternion.setFromRotationMatrix(V.m);
    grp.position.copy(wr).addScaledVector(d, H.glove ? 0.02 : 0.03);
    if (H.glove) { H.glove.visible = true; H.open.visible = false; H.fist.visible = false; }
    else { H.fist.visible = false; H.open.visible = true; H.open.userData.tuck = grp.userData.tuck; H.open.userData.setCurl(H.mitt ? 0.3 : fist < 0.02 ? 0 : 0.15 + 0.85 * fist); } // the fingers roll in, the thumb closes last
  }
  if (actor.ropeSegs) drawRope(actor, p, wrR, wrL);
  actor.root.updateMatrixWorld(true);
}

// the skipping rope: a half circle from hand to hand, turned about the line between the hands by p.rope degrees (0 = under the feet)
function drawRope(actor, p, wrR, wrL) {
  const segs = actor.ropeSegs, n = segs.length - 2;
  const mid = new T.Vector3().addVectors(wrR, wrL).multiplyScalar(0.5);
  const ax = new T.Vector3().subVectors(wrR, wrL); const half = ax.length() / 2; ax.normalize();
  const ang = p.rope * D2R, R = 0.87;
  const dir = new T.Vector3(0, -Math.cos(ang), -Math.sin(ang));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, s = Math.sin(Math.PI * u);
    pts.push(new T.Vector3().copy(mid).addScaledVector(ax, half * (1 - 2 * u)).addScaledVector(dir, R * Math.pow(s, 0.8)));
  }
  for (let i = 0; i < n; i++) setLimb(segs[i], pts[i], pts[i + 1]);
  for (const hd of segs.slice(n)) { const w = hd.userData.rope === 'r' ? wrR : wrL; setLimb(hd, new T.Vector3().copy(w).addScaledVector(ax, -0.05), new T.Vector3().copy(w).addScaledVector(ax, 0.05)); }
}

// world position of an actor's hand ('r' or 'l'), or knee
export function handWorld(actor, id = 'r', out = new T.Vector3()) {
  actor.root.updateMatrixWorld(true);
  return actor.hands[id].grp.getWorldPosition(out);
}
export function kneeWorld(actor, id = 'r', out = new T.Vector3()) {
  actor.root.updateMatrixWorld(true);
  return actor.parts[id === 'r' ? 'rKn' : 'lKn'].getWorldPosition(out);
}
