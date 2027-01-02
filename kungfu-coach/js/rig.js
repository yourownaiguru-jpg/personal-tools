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
// rn / ln = the direction the palm (or the held pad's striking face) points. rfp/lfp = foot pitch (+ = toes up), rfr/lfr = foot roll (+ = sole turns outwards),
// rwb/lwb = bend of the wrist in degrees (+ = fingers back, as in a palm strike; - = fingers down, as in a hook)
// rfist/lfist = hand shape (0 open palm, 1 tight fist), hy = head turn (+ = looks to the player's left).
export const VEC_KEYS = ['ru', 'rf', 'rn', 'ln', 'lu', 'lf', 'rth', 'rsh', 'lth', 'lsh'];
export const NUM_KEYS = ['lean', 'twist', 'tilt', 'hp', 'lift', 'rfy', 'lfy', 'hy', 'rfp', 'lfp', 'rfr', 'lfr', 'rfist', 'lfist', 'rwb', 'lwb'];

export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, lift: 0, rfy: 0, lfy: 0, hy: 0, rfp: 0, lfp: 0, rfr: 0, lfr: 0, rfist: 0.3, lfist: 0.3, rwb: 0, lwb: 0,
  ru: [0.15, -1, 0.05], rf: [0.05, -1, -0.1], rn: [-1, 0, 0], ln: [1, 0, 0],
  lu: [-0.15, -1, 0.05], lf: [-0.05, -1, -0.1],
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

// ---------------------------------------------------------------- held pads and shields (the parent / coach holds them)
const HOLDS = { none: 0, mitt: 1, pads: 2, shield: 3 };

function padMesh(color = '#d8352b') {
  const g = new T.Group();
  const leather = mat(color, 0.45, 0.05);
  const body = ellipsoid(0.16, 0.115, 0.05, leather, 22, 14);
  body.position.z = 0.0; g.add(body);
  const face = new T.Mesh(new T.CircleGeometry(0.085, 24), new T.MeshStandardMaterial({ color: '#ffe9a8', roughness: 0.5 }));
  face.position.z = 0.0515; g.add(face);
  const ring = new T.Mesh(new T.RingGeometry(0.05, 0.062, 24), new T.MeshStandardMaterial({ color: color, roughness: 0.5 }));
  ring.position.z = 0.0525; g.add(ring);
  const strap = new T.Mesh(new T.TorusGeometry(0.045, 0.012, 6, 14), mat('#222', 0.8));
  strap.position.z = -0.05; g.add(strap);
  return g;
}
function shieldMesh() {
  const g = new T.Group();
  const w = 0.42, h = 0.68, r = 0.09;
  const s = new T.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const geo = new T.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 8 });
  geo.translate(0, 0, -0.07);
  const body = new T.Mesh(geo, mat('#1f4f9c', 0.5, 0.05)); body.castShadow = true; g.add(body);
  const stripe = new T.Mesh(new T.PlaneGeometry(w * 0.82, 0.07), new T.MeshStandardMaterial({ color: '#ffd23f', roughness: 0.5 }));
  stripe.position.z = 0.032; stripe.position.y = 0.12; g.add(stripe);
  const stripe2 = stripe.clone(); stripe2.position.y = -0.12; g.add(stripe2);
  const target = new T.Mesh(new T.CircleGeometry(0.075, 20), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 }));
  target.position.z = 0.033; g.add(target);
  for (const sy of [-0.08, 0.08]) { const hd = new T.Mesh(new T.TorusGeometry(0.04, 0.01, 6, 12, Math.PI), mat('#222', 0.8)); hd.position.set(0, sy, -0.085); hd.rotation.z = Math.PI / 2; g.add(hd); }
  return g;
}

// ---------------------------------------------------------------- actor
function ellipsoid(rx, ry, rz, m, w = 20, h = 14) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, w, h), m);
  mesh.scale.set(rx, ry, rz);
  mesh.castShadow = true;
  return mesh;
}

// A hand with a palm, four two-part fingers and a thumb. In its own frame the fingers point along +y and the palm faces -z.
// side: where the thumb is (+1 = +x). The shape is set every frame by setHandShape: 0 = open flat palm, 1 = tight fist (thumb wrapped over the fingers).
function makeHand(m, side = 1) {
  const g = new T.Group();
  const palm = ellipsoid(0.034, 0.03, 0.016, m, 14, 10); g.add(palm);
  const lens = [0.036, 0.042, 0.04, 0.032], xs = [-0.026, -0.009, 0.009, 0.026];
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const f = new T.Group(); f.position.set(xs[i], 0.026, 0);
    const a = ellipsoid(0.0078, lens[i] * 0.5, 0.0078, m, 8, 8); a.position.y = lens[i] * 0.5; f.add(a);
    const j = new T.Group(); j.position.y = lens[i];
    const b = ellipsoid(0.007, lens[i] * 0.42, 0.007, m, 8, 8); b.position.y = lens[i] * 0.42; j.add(b);
    f.add(j); g.add(f);
    fingers.push({ f, j, i });
  }
  const th = new T.Group(); th.position.set(side * 0.034, 0.004, -0.004);
  const t1 = ellipsoid(0.0098, 0.021, 0.0098, m, 8, 8); t1.position.y = 0.02; th.add(t1);
  const tj = new T.Group(); tj.position.y = 0.04;
  const t2 = ellipsoid(0.0088, 0.017, 0.0088, m, 8, 8); t2.position.y = 0.016; tj.add(t2); th.add(tj);
  g.add(th);
  g.scale.setScalar(1.15);
  g.userData = { fingers, th, tj, side, shape: -1 };
  setHandShape(g, 0.3);
  return g;
}
function setHandShape(g, c) {
  const u = g.userData;
  if (Math.abs(u.shape - c) < 1e-3) return;
  u.shape = c;
  for (const { f, j, i } of u.fingers) {
    const wf = Math.max(0, (c - 0.6) / 0.4);   // past curl 0.6 the far joint keeps folding, so a full fist puts the fingertips on the palm instead of leaving a claw
    f.rotation.x = -(0.04 + c * 1.35 + wf * 0.16);
    j.rotation.x = -(0.04 + c * 1.5 + wf * 0.76);
    f.rotation.z = (i - 1.5) * 0.07 * (1 - c) * (c < 0.15 ? 0.0 : 1); // flat palm keeps the fingers together
  }
  // thumb: out to the side when open, tucked against the palm when flat, wrapped across the fingers in a fist
  const tuck = c < 0.15 ? 1 : 0;
  u.th.rotation.z = -u.side * (0.7 - c * 0.95) * (1 - 0.0 * tuck) + (tuck ? u.side * 0.55 : 0);
  u.th.rotation.x = -0.2 - c * 0.85 + (tuck ? 0.15 : 0);
  u.tj.rotation.x = -0.3 - c * 0.7;
}

export function createActor(o = {}) {
  const scale = o.scale || 1;
  const skin = o.skin || '#e0a778';
  const shirt = o.shirt || '#e7e2d3';
  const trim = o.trim || '#b3261e';
  const pants = o.shorts || o.pants || '#1e2430';
  const hair = o.hair || '#2b1d14';
  const band = o.band || null;
  const shoe = o.shoe || '#14161a';
  const belt = o.belt || null;

  const root = new T.Group();          // world position + facing
  const scaler = new T.Group();        // uniform scale (kid vs adult)
  scaler.scale.setScalar(scale);
  root.add(scaler);

  const mSkin = mat(skin, 0.55), mShirt = mat(shirt, 0.78), mPants = mat(pants, 0.8), mHair = mat(hair, 0.7), mShoe = mat(shoe, 0.7);
  const mTrim = mat(trim, 0.6);
  const skinDark = new T.Color(skin).multiplyScalar(0.86);
  const mNose = mat('#' + skinDark.getHexString(), 0.6);

  const pelvis = ellipsoid(0.135, 0.1, 0.105, mPants);
  scaler.add(pelvis);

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
  // stand-up (mandarin) collar and a row of frog buttons down the front of the jacket
  const collar = new T.Mesh(new T.CylinderGeometry(0.058, 0.066, 0.045, 20, 1, true), new T.MeshStandardMaterial({ color: shirt, roughness: 0.78, side: T.DoubleSide }));
  collar.position.set(0, LEN.torso + 0.0, 0.0); collar.castShadow = true; torso.add(collar);
  const collarRim = new T.Mesh(new T.TorusGeometry(0.06, 0.008, 6, 20), mTrim); collarRim.rotation.x = Math.PI / 2; collarRim.position.set(0, LEN.torso + 0.022, 0); torso.add(collarRim);
  const placket = new T.Mesh(new T.PlaneGeometry(0.032, 0.34), mTrim);
  placket.position.set(0, 0.2, -0.0); torso.add(placket);
  placket.position.z = -0.12 * 0.84 * 1.0 - 0.012; placket.rotation.x = 0.0;
  for (let k = 0; k < 4; k++) {
    const y = 0.16 + k * 0.075, r = 0.118 - (y > 0.25 ? (y - 0.25) * 0.28 : 0);
    const bt = ball(0.014, mat('#f1d28a', 0.4, 0.5), 8, 6); bt.position.set(0, y, -(r * 0.84 + 0.003)); torso.add(bt);
  }
  if (belt) {
    const bg = new T.Group(); bg.scale.set(1.12, 1, 0.84); bg.position.y = 0.075;
    const bm = mat(belt, 0.6);
    const ring = new T.Mesh(new T.TorusGeometry(0.108, 0.02, 8, 30), bm); ring.rotation.x = Math.PI / 2; ring.castShadow = true; bg.add(ring);
    torso.add(bg);
    const knot = ellipsoid(0.03, 0.026, 0.022, bm, 10, 8); knot.position.set(0.04, 0.075, -0.105 * 0.84 - 0.01); torso.add(knot);
    for (const [dx, r] of [[0.03, 0.18], [0.055, -0.1]]) {
      const tl = new T.Mesh(new T.BoxGeometry(0.03, 0.2, 0.008), bm); tl.geometry.translate(0, -0.1, 0);
      tl.position.set(0.04 + dx * 0.5, 0.07, -0.105 * 0.84 - 0.015); tl.rotation.z = r; tl.castShadow = true; torso.add(tl);
    }
  }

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

  // arms in torso space: long jacket sleeves over the arm, round shoulder, elbow and hand
  const mk = (rd, rp, m) => limbMesh(rd, m, rp);
  const rSl = mk(0.05, 0.058, mShirt), lSl = mk(0.05, 0.058, mShirt);          // upper arm sleeve
  const rFs = mk(0.041, 0.05, mShirt), lFs = mk(0.041, 0.05, mShirt);          // forearm sleeve
  const rCuff = mk(0.043, 0.043, mTrim), lCuff = mk(0.043, 0.043, mTrim);
  const rSh = ball(0.064, mShirt, 14, 10), lSh = ball(0.064, mShirt, 14, 10);
  const rElb = ball(0.05, mShirt, 12, 10), lElb = ball(0.05, mShirt, 12, 10);
  const rHand = makeHand(mSkin, -1), lHand = makeHand(mSkin, 1);
  torso.add(rSl, lSl, rFs, lFs, rCuff, lCuff, rSh, lSh, rElb, lElb, rHand, lHand);
  const held = { type: o.holds || 'none', pads: [], shield: null };
  if (held.type === 'mitt' || held.type === 'pads') {
    const sides = held.type === 'mitt' ? 1 : 2;
    for (let q = 0; q < sides; q++) { const p = padMesh(o.padColor || '#d8352b'); torso.add(p); held.pads.push(p); }
  } else if (held.type === 'shield') { held.shield = shieldMesh(); torso.add(held.shield); }

  // legs in pelvis space: loose trousers to the ankle, cloth shoes with a white sole
  const rTh = mk(0.07, 0.092, mPants), lTh = mk(0.07, 0.092, mPants);
  const rLeg = mk(0.052, 0.064, mPants), lLeg = mk(0.052, 0.064, mPants);
  const rKn = ball(0.066, mPants, 12, 10), lKn = ball(0.066, mPants, 12, 10);
  const shoeOf = () => {
    const g = new T.Group();    // origin at the ankle; the toes point to -z
    const up = ellipsoid(0.054, 0.04, 0.125, mShoe, 16, 12); up.position.set(0, 0.0, -0.05); g.add(up);
    const sole = ellipsoid(0.057, 0.014, 0.13, mat('#f1efe8', 0.8), 14, 8); sole.position.set(0, -0.034, -0.05); g.add(sole);
    return g;
  };
  const rFoot = shoeOf(), lFoot = shoeOf();
  scaler.add(rTh, rLeg, lTh, lLeg, rKn, lKn, rFoot, lFoot);

  return {
    root, scaler, torso, head, held, o,
    parts: { rSl, lSl, rFs, lFs, rCuff, lCuff, rSh, lSh, rElb, lElb, rHand, lHand, rTh, rLeg, lTh, lLeg, rKn, lKn, rFoot, lFoot },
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
  let rth = dirOf(p.rth, new T.Vector3()), rsh = dirOf(p.rsh, new T.Vector3()), lth = dirOf(p.lth, new T.Vector3()), lsh = dirOf(p.lsh, new T.Vector3());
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

// Where the joints sit in the world for a pose (used to draw footprints and knee lines exactly where the feet and knees really are).
export function jointsWorld(pose, x, z, face, scale = 1) {
  const L = legs(pose, null);
  const c = Math.cos(face * D2R), s = Math.sin(face * D2R);
  const w = (v) => [x + (v.x * c + v.z * s) * scale, (v.y + L.dy + pose.lift) * scale, z + (-v.x * s + v.z * c) * scale];
  return { kneeR: w(L.kneeR), kneeL: w(L.kneeL), ankR: w(L.ankR), ankL: w(L.ankL), hipR: w(L.hipR), hipL: w(L.hipL) };
}
export const anklesWorld = (pose, face) => {
  const j = jointsWorld(pose, 0, 0, face, 1);
  return { R: [j.ankR[0], j.ankR[2]], L: [j.ankL[0], j.ankL[2]] };
};

const _m = new T.Matrix4();
// a frame whose +z axis is `n` and whose y axis is as close to "up" as possible
function frameFromNormal(n, q, upHint = UP) {
  const z = n.clone().normalize();
  let x = new T.Vector3().crossVectors(upHint, z);
  if (x.lengthSq() < 1e-4) x.set(1, 0, 0);
  x.normalize();
  const y = new T.Vector3().crossVectors(z, x).normalize();
  _m.makeBasis(x, y, z);
  q.setFromRotationMatrix(_m);
}

// state: { x, z, face (deg), pose: full pose, gait? }
export function applyState(actor, st) {
  const p = st.pose;
  const s = actor.o.scale || 1;
  actor.root.position.x = st.x;
  actor.root.position.z = st.z;
  actor.root.rotation.y = st.face * D2R;

  actor.torso.rotation.set(-p.lean * D2R, p.twist * D2R, -p.tilt * D2R);
  actor.head.rotation.set(p.hp * D2R, p.hy * D2R, 0);

  const { parts } = actor;
  const L = legs(p, st.gait);
  actor.scaler.position.y = (L.dy + p.lift) * s;
  const { kneeR, kneeL, ankR, ankL, hipR, hipL } = L;
  setLimb(parts.rTh, hipR, kneeR); setLimb(parts.rLeg, kneeR, ankR);
  setLimb(parts.lTh, hipL, kneeL); setLimb(parts.lLeg, kneeL, ankL);
  parts.rKn.position.copy(kneeR); parts.lKn.position.copy(kneeL);
  for (const [foot, ank, fy, fp, fr, sd] of [[parts.rFoot, ankR, p.rfy, p.rfp, p.rfr, 1], [parts.lFoot, ankL, p.lfy, p.lfp, p.lfr, -1]]) {
    foot.rotation.order = 'YXZ';
    foot.rotation.set(fp * D2R, fy * D2R, sd * fr * D2R);
    foot.position.set(ank.x, ank.y - LEN.sole + 0.045, ank.z);
  }
  actor.torso.position.y = 0.05;

  const shY = LEN.torso - 0.06;
  const shR = new T.Vector3(LEN.shW, shY, 0), shL = new T.Vector3(-LEN.shW, shY, 0);
  const elR = shR.clone().addScaledVector(dirOf(p.ru, V.c), LEN.upper);
  const wrR = elR.clone().addScaledVector(dirOf(p.rf, V.c), LEN.fore);
  const elL = shL.clone().addScaledVector(dirOf(p.lu, V.c), LEN.upper);
  const wrL = elL.clone().addScaledVector(dirOf(p.lf, V.c), LEN.fore);
  setLimb(parts.rSl, shR, elR); setLimb(parts.rFs, elR, wrR);
  setLimb(parts.lSl, shL, elL); setLimb(parts.lFs, elL, wrL);
  setLimb(parts.rCuff, new T.Vector3().lerpVectors(elR, wrR, 0.9), wrR); setLimb(parts.lCuff, new T.Vector3().lerpVectors(elL, wrL, 0.9), wrL);
  parts.rSh.position.copy(shR); parts.lSh.position.copy(shL);
  parts.rElb.position.copy(elR); parts.lElb.position.copy(elL);
  setHandShape(parts.rHand, p.rfist); setHandShape(parts.lHand, p.lfist);
  const handBasis = (hand, wr, fdir, ndir, bend) => {
    const d = dirOf(fdir, new T.Vector3());
    const pn = dirOf(ndir, new T.Vector3());
    pn.addScaledVector(d, -pn.dot(d));
    if (pn.lengthSq() < 1e-4) pn.set(0, 0, -1).addScaledVector(d, d.z);
    pn.normalize();
    const zA = pn.clone().negate();            // hand local +z is the back of the hand
    const xA = new T.Vector3().crossVectors(d, zA).normalize();
    _m.makeBasis(xA, d, zA);
    hand.quaternion.setFromRotationMatrix(_m);
    hand.rotateX(bend * D2R);
    hand.position.copy(wr).addScaledVector(V.c.set(0, 1, 0).applyQuaternion(hand.quaternion), 0.03);
    return pn;
  };
  const pnR = handBasis(parts.rHand, wrR, p.rf, p.rn, p.rwb);
  const pnL = handBasis(parts.lHand, wrL, p.lf, p.ln, p.lwb);

  // held pads and shield: the hand is behind the pad, the striking face points the way the palm points
  const hd = actor.held;
  if (hd.pads.length) {
    const hs = [[parts.rHand, pnR], [parts.lHand, pnL]];
    hd.pads.forEach((pad, i) => {
      const [hand, pn] = hs[i];
      pad.position.copy(hand.position).addScaledVector(pn, 0.06).addScaledVector(dirOf(i ? p.lf : p.rf, V.c), 0.03);
      frameFromNormal(pn, pad.quaternion);
    });
  }
  if (hd.shield) {
    const n = pnR.clone().add(pnL).normalize();
    hd.shield.position.addVectors(parts.rHand.position, parts.lHand.position).multiplyScalar(0.5).addScaledVector(n, 0.07);
    frameFromNormal(n, hd.shield.quaternion);
  }
  actor.root.updateMatrixWorld(true);
}
