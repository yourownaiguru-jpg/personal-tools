// A small cartoon child (or adult) built from primitives and posed from simple numbers and directions.
// Arms: each segment is a direction vector in the torso frame (x = player's right, y = up, z = BACK; the player faces -z).
// Legs: each ankle is a TARGET point in the pelvis frame (same axes); a two-bone solver bends the knee towards the toes
// (or towards a chosen knee direction), so a foot placed on a footprint stays exactly there and knees line up with toes.
// The pelvis can be yawed (hy) separately from the chest (twist), which is what real stances and hip turns need.
/* global THREE */
const T = THREE;
const D2R = Math.PI / 180;
const UP = new T.Vector3(0, 1, 0);
const DOWN = new T.Vector3(0, -1, 0);

export const LEN = { thigh: 0.33, shin: 0.31, sole: 0.06, torso: 0.42, upper: 0.25, fore: 0.23, hipW: 0.075, shW: 0.16 };

export const VEC_KEYS = ['ru', 'rf', 'lu', 'lf'];
export const NUM_KEYS = [
  'lean', 'twist', 'tilt', 'hp', 'lift', 'hy',
  'rfy', 'lfy',                              // foot yaw (+ = toes to the left), relative to the pelvis
  'rax', 'ray', 'raz', 'lax', 'lay', 'laz',  // ankle targets in the pelvis frame
  'rky', 'lky',                              // knee direction: extra yaw from the toe direction (deg)
  'rc', 'lc',                                // hand curl 0 open .. 1 fist
  'rhr', 'lhr',                              // hand roll about the forearm: 0 handshake (thumb up), + palm turns down, - palm turns up
  'rfk', 'lfk',                              // 0 foot flat on the floor, 1 foot follows its shin (kicks)
  'rfp', 'lfp',                              // follow mode: toe point (+ = pointed along the shin)
  'rfr', 'lfr',                              // follow mode: roll of the foot about the shin (deg)
];

export const STAND_ANKLE_Y = -0.635;
export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, lift: 0, hy: 0,
  rfy: 0, lfy: 0,
  rax: 0.1, ray: STAND_ANKLE_Y, raz: 0, lax: -0.1, lay: STAND_ANKLE_Y, laz: 0,
  rky: 0, lky: 0, rc: 0.45, lc: 0.45, rhr: 0, lhr: 0,
  rfk: 0, lfk: 0, rfp: 0, lfp: 0, rfr: 0, lfr: 0,
  ru: [0.2, -1, 0.05], rf: [0.05, -0.8, -0.5],
  lu: [-0.2, -1, 0.05], lf: [-0.05, -0.8, -0.5],
};

const GAIT_K = 0.9, GAIT_ASIN = Math.asin(GAIT_K);
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25 + k * 0.125; };

const _a = new T.Vector3();
const _b = new T.Vector3();

export function lerpPose(p, q, u) {
  const out = {};
  for (const k of NUM_KEYS) out[k] = p[k] + (q[k] - p[k]) * u;
  for (const k of VEC_KEYS) {
    _a.fromArray(p[k]).normalize(); _b.fromArray(q[k]).normalize();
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

function mat(color, rough = 0.62, metal = 0) { return new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal }); }
function ball(r, m, w = 18, h = 14) { const mesh = new T.Mesh(new T.SphereGeometry(r, w, h), m); mesh.castShadow = true; return mesh; }
function limbMesh(rDistal, m, rProximal = rDistal) { const mesh = new T.Mesh(new T.CylinderGeometry(rDistal, rProximal, 1, 16), m); mesh.castShadow = true; return mesh; }
function setLimb(mesh, a, b) {
  const d = _b.copy(b).sub(a);
  const len = d.length();
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.scale.set(1, Math.max(len, 1e-4), 1);
  mesh.quaternion.setFromUnitVectors(UP, d.normalize());
}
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

function makeShield(color = '#d63a2f') {
  const g = new T.Group();
  const body = new T.Mesh(new T.BoxGeometry(0.4, 0.72, 0.12), mat(color, 0.55));
  body.castShadow = true; g.add(body);
  const face = new T.Mesh(new T.BoxGeometry(0.34, 0.66, 0.02), mat('#f4efe6', 0.7)); face.position.z = -0.065; g.add(face);
  for (const s of [-1, 1]) { const strap = new T.Mesh(new T.BoxGeometry(0.03, 0.3, 0.03), mat('#1c1f24', 0.8)); strap.position.set(s * 0.12, 0, 0.075); g.add(strap); }
  return g;
}
function makeMitt(color = '#e8b21c') {
  const g = new T.Group();
  const pad = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.05, 20), mat(color, 0.55)); pad.castShadow = true; g.add(pad);
  g.add(new T.Mesh(new T.CylinderGeometry(0.062, 0.062, 0.054, 20), mat('#1f2328', 0.7)));
  return g;
}

// ---------------------------------------------------------------- actor
export function createActor(o = {}) {
  const scale = o.scale || 1;
  const skin = o.skin || '#e0a778';
  const gi = o.gi !== false;
  const shirt = o.shirt || (gi ? '#f6f4ee' : '#f08a24');
  const shorts = o.shorts || (gi ? '#f1efe8' : '#243b53');
  const hair = o.hair || '#2b1d14';
  const band = o.band || null;
  const belt = o.belt || '#f2f2f2';

  const root = new T.Group();
  const scaler = new T.Group();
  scaler.scale.setScalar(scale);
  root.add(scaler);

  const mSkin = mat(skin, 0.55), mShirt = mat(shirt, 0.85), mShorts = mat(shorts, 0.85), mHair = mat(hair, 0.7);
  const mNose = mat('#' + new T.Color(skin).multiplyScalar(0.86).getHexString(), 0.6);
  const mHandM = o.mitt ? mat(o.mitt, 0.55) : mSkin;

  const hipG = new T.Group(); scaler.add(hipG);
  hipG.add(ellipsoid(0.13, 0.095, 0.1, mShorts));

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
  neck.position.y = LEN.torso + 0.01; neck.castShadow = true;
  torso.add(neck);
  let beltMat = null;
  if (gi) {
    const lap = mat(new T.Color(shirt).multiplyScalar(0.88), 0.9);
    for (const s of [-1, 1]) {
      const strip = new T.Mesh(new T.BoxGeometry(0.04, 0.3, 0.012), lap);
      strip.position.set(s * 0.03, 0.26, -0.112 - (s > 0 ? 0 : 0.005)); strip.rotation.z = -s * 0.2;
      torso.add(strip);
    }
    const pts = [];
    for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2; pts.push(new T.Vector3(Math.cos(a) * 0.128, 0.1, Math.sin(a) * 0.098)); }
    beltMat = mat(belt, 0.7);
    const bm = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 48, 0.019, 8, true), beltMat);
    bm.castShadow = true; torso.add(bm);
    const knot = new T.Mesh(new T.BoxGeometry(0.05, 0.05, 0.03), beltMat); knot.position.set(0, 0.1, -0.103); torso.add(knot);
    for (const s of [-1, 1]) {
      const tail = new T.Mesh(new T.BoxGeometry(0.032, 0.17, 0.01), beltMat);
      tail.position.set(s * 0.03, 0.02, -0.108); tail.rotation.z = s * 0.14; torso.add(tail);
    }
  } else {
    const collar = new T.Mesh(new T.TorusGeometry(0.058, 0.013, 8, 22), mat(new T.Color(shirt).multiplyScalar(0.8), 0.6));
    collar.rotation.x = Math.PI / 2; collar.position.set(0, LEN.torso - 0.008, 0);
    torso.add(collar);
  }
  root.userData.beltMat = beltMat;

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
  for (const sd of [-1, 1]) { const ear = ellipsoid(0.024, 0.036, 0.02, mSkin, 10, 8); ear.position.set(sd * 0.146, -0.005, 0); head.add(ear); }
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
    const eye = ellipsoid(0.028, 0.031, 0.014, white, 12, 10); eye.position.set(sd * 0.056, 0, -0.136); head.add(eye);
    const pup = ellipsoid(0.017, 0.02, 0.01, pupilM, 10, 8); pup.position.set(sd * 0.056, -0.002, -0.147); head.add(pup);
    const glint = ellipsoid(0.005, 0.005, 0.004, white, 6, 6); glint.position.set(sd * 0.056 + 0.007, 0.007, -0.155); head.add(glint);
    const brow = new T.Mesh(new T.BoxGeometry(0.05, 0.009, 0.01), mHair); brow.position.set(sd * 0.058, 0.04, -0.137); brow.rotation.z = sd * -0.12; head.add(brow);
    const cheek = ellipsoid(0.026, 0.017, 0.008, new T.MeshBasicMaterial({ color: '#f08c82', transparent: true, opacity: 0.5 }), 10, 8); cheek.position.set(sd * 0.093, -0.048, -0.117); head.add(cheek);
  }
  const nose = ellipsoid(0.018, 0.016, 0.016, mNose, 10, 8); nose.position.set(0, -0.022, -0.148); head.add(nose);
  const mouth = new T.Mesh(new T.TorusGeometry(0.032, 0.0055, 6, 14, Math.PI), new T.MeshBasicMaterial({ color: '#7a2f2a' }));
  mouth.rotation.z = Math.PI; mouth.position.set(0, -0.062, -0.141); head.add(mouth);

  const mk = (rd, rp, m) => limbMesh(rd, m, rp);
  const rUp = mk(0.037, 0.043, mSkin), rFo = mk(0.031, 0.037, mSkin), lUp = mk(0.037, 0.043, mSkin), lFo = mk(0.031, 0.037, mSkin);
  const sl = gi ? [0.062, 0.058] : [0.052, 0.056];
  const rSl = mk(sl[0], sl[1], mShirt), lSl = mk(sl[0], sl[1], mShirt);
  const rSl2 = gi ? mk(0.05, 0.058, mShirt) : null, lSl2 = gi ? mk(0.05, 0.058, mShirt) : null;
  const rSh = ball(0.062, mShirt, 14, 10), lSh = ball(0.062, mShirt, 14, 10);
  const rElb = ball(0.038, mSkin, 12, 10), lElb = ball(0.038, mSkin, 12, 10);
  const rHand = makeHand(mHandM, o.mitt ? 1.25 : 1, 1), lHand = makeHand(mHandM, o.mitt ? 1.25 : 1, -1);
  torso.add(rUp, rFo, lUp, lFo, rSl, lSl, rSh, lSh, rElb, lElb, rHand, lHand);
  if (gi) torso.add(rSl2, lSl2);

  const rTh = mk(gi ? 0.072 : 0.066, gi ? 0.088 : 0.084, mShorts), lTh = mk(gi ? 0.072 : 0.066, gi ? 0.088 : 0.084, mShorts);
  const legM = gi ? mShorts : mSkin;
  const rLeg = mk(gi ? 0.056 : 0.043, gi ? 0.07 : 0.056, legM), lLeg = mk(gi ? 0.056 : 0.043, gi ? 0.07 : 0.056, legM);
  const rKn = ball(gi ? 0.07 : 0.058, legM, 12, 10), lKn = ball(gi ? 0.07 : 0.058, legM, 12, 10);
  const footOf = () => {
    const g = new T.Group();
    g.add(ellipsoid(0.05, 0.03, 0.115, mSkin, 16, 12));
    const toes = ellipsoid(0.05, 0.02, 0.03, mSkin, 12, 8); toes.position.set(0, -0.006, -0.1); g.add(toes);
    const heel = ellipsoid(0.034, 0.03, 0.035, mSkin, 10, 8); heel.position.set(0, -0.004, 0.085); g.add(heel);
    return g;
  };
  const rFoot = footOf(), lFoot = footOf();
  hipG.add(rTh, rLeg, lTh, lLeg, rKn, lKn, rFoot, lFoot);

  const prop = o.prop || null;
  let shield = null, mittR = null, mittL = null;
  if (prop === 'shield') { shield = makeShield(o.propColor); torso.add(shield); }
  if (prop === 'mitts') { mittR = makeMitt(o.propColor); mittL = makeMitt(o.propColor); torso.add(mittR, mittL); }

  return {
    root, scaler, hipG, torso, head, o, shield, mittR, mittL,
    parts: { rUp, rFo, lUp, lFo, rSl, lSl, rSl2, lSl2, rSh, lSh, rElb, lElb, rHand, lHand, rTh, rLeg, lTh, lLeg, rKn, lKn, rFoot, lFoot },
  };
}

export function setBelt(actor, color) { const m = actor.root.userData.beltMat; if (m) m.color.set(color); }

const V = { c: new T.Vector3(), e: new T.Vector3(), m: new T.Matrix4() };
const dirOf = (arr, out) => out.set(arr[0], arr[1], arr[2]).normalize();
const sstep = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

// two-bone solver: knee for a hip and an ankle target. The knee bends towards (foot yaw + ky); pushed up if that is degenerate.
// kd (optional): the direction the knee points, when a toe direction cannot say it (a heel pulled up behind: knee down)
function solveLeg(hip, target, fy, ky, kd) {
  const d = new T.Vector3().subVectors(target, hip);
  let dist = d.length();
  const maxR = (LEN.thigh + LEN.shin) * 0.9985, minR = 0.1;
  if (dist > maxR) { d.multiplyScalar(maxR / dist); dist = maxR; }
  if (dist < minR) { d.multiplyScalar(minR / Math.max(dist, 1e-5)); dist = minR; }
  const dir = d.clone().divideScalar(dist);
  const a = (LEN.thigh * LEN.thigh - LEN.shin * LEN.shin + dist * dist) / (2 * dist);
  const hgt = Math.sqrt(Math.max(LEN.thigh * LEN.thigh - a * a, 0));
  const ang = (fy + ky) * D2R;
  const pole = kd ? new T.Vector3(...kd) : new T.Vector3(-Math.sin(ang), 0, -Math.cos(ang));
  pole.addScaledVector(dir, -pole.dot(dir));
  const pl = pole.length();
  if (pl < 0.4) {
    const up = new T.Vector3(0, 1, 0).addScaledVector(dir, -dir.y).normalize();
    const w = 1 - pl / 0.4;
    pole.multiplyScalar(pl > 1e-4 ? (1 - w) / pl : 0).addScaledVector(up, w);
  } else pole.divideScalar(pl);
  pole.normalize();
  const knee = hip.clone().addScaledVector(dir, a).addScaledVector(pole, hgt);
  return { knee, ankle: hip.clone().add(d) };
}

function legs(p, gait) {
  const out = {};
  const hipR = new T.Vector3(LEN.hipW, 0, 0), hipL = new T.Vector3(-LEN.hipW, 0, 0);
  const tr = new T.Vector3(p.rax, p.ray, p.raz), tl = new T.Vector3(p.lax, p.lay, p.laz);
  if (gait && gait.amp > 1e-4) {
    const S = 0.34 * gait.amp;
    for (const [t, ph] of [[tr, gait.phase], [tl, gait.phase + Math.PI]]) {
      const c = Math.asin(GAIT_K * Math.cos(ph)) / GAIT_ASIN;
      const sw = Math.max(0, -Math.sin(ph)), lift = sw * sw;
      t.x += gait.mx * c * S; t.z += gait.mz * c * S; t.y += lift * 0.17 * gait.amp;
    }
  }
  const R = solveLeg(hipR, tr, p.rfy, p.rky, p.rkd), L = solveLeg(hipL, tl, p.lfy, p.lky, p.lkd);
  out.kneeR = R.knee; out.ankR = R.ankle; out.kneeL = L.knee; out.ankL = L.ankle;
  out.hipR = hipR; out.hipL = hipL;
  const hard = Math.min(out.ankR.y, out.ankL.y), soft = smin(out.ankR.y, out.ankL.y, 0.08);
  const b = gait ? Math.min(1, gait.amp * 3) : 0, bb = b * b * (3 - 2 * b);
  out.dy = -(hard + (soft - hard) * bb - LEN.sole);
  return out;
}

export function anklesWorld(pose, face) {
  const L = legs(pose, null);
  const a = (face + pose.hy) * D2R, c = Math.cos(a), s = Math.sin(a);
  const rot = (v) => [v.x * c + v.z * s, -v.x * s + v.z * c];
  return { R: rot(L.ankR), L: rot(L.ankL) };
}

const _qf = new T.Quaternion(), _qs = new T.Quaternion(), _ql = new T.Quaternion(), _qx = new T.Quaternion(), _sv = new T.Vector3();
function footQuat(k, fy, fp, fr, knee, ankle, out) {
  _qf.setFromAxisAngle(UP, fy * D2R);
  if (k < 0.002) return out.copy(_qf);
  _sv.subVectors(ankle, knee).normalize();
  if (_sv.y > 0.9999) _qs.setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI); else _qs.setFromUnitVectors(DOWN, _sv);
  _ql.setFromAxisAngle(UP, (fy + fr) * D2R);
  _qx.setFromAxisAngle(new T.Vector3(1, 0, 0), -fp * D2R);
  _ql.multiply(_qx);
  _qs.multiply(_ql);
  return out.copy(_qf).slerp(_qs, Math.max(0, Math.min(1, k)));
}

function handQuat(d, side, roll, out) {
  const medial = new T.Vector3(-side, 0, 0);
  const a = medial.addScaledVector(d, -medial.dot(d));
  const b = new T.Vector3(0, -1, 0).addScaledVector(d, d.y);
  const w = 1 - sstep(a.length() * 1.6);
  const ref = a.clone().addScaledVector(b, w);
  if (ref.lengthSq() < 1e-6) ref.set(0, 0, -1).addScaledVector(d, d.z);
  ref.normalize();
  const n = ref.applyAxisAngle(d, -side * roll * D2R);
  const zl = n.clone().negate();
  const xl = new T.Vector3().crossVectors(d, zl).normalize();
  V.m.makeBasis(xl, d, zl);
  return out.setFromRotationMatrix(V.m);
}

// state: { x, z, face (deg), pose: full pose, gait? }
export function applyState(actor, st) {
  const p = st.pose;
  const s = actor.o.scale || 1;
  actor.root.position.x = st.x;
  actor.root.position.z = st.z;
  actor.root.rotation.y = st.face * D2R;
  actor.hipG.rotation.y = p.hy * D2R;
  actor.torso.rotation.set(-p.lean * D2R, (p.hy + p.twist) * D2R, -p.tilt * D2R);
  actor.head.rotation.set(p.hp * D2R, 0, 0);

  const { parts } = actor;
  const L = legs(p, st.gait);
  actor.scaler.position.y = (L.dy + p.lift) * s;
  const { kneeR, kneeL, ankR, ankL, hipR, hipL } = L;
  setLimb(parts.rTh, hipR, kneeR); setLimb(parts.rLeg, kneeR, ankR);
  setLimb(parts.lTh, hipL, kneeL); setLimb(parts.lLeg, kneeL, ankL);
  parts.rKn.position.copy(kneeR); parts.lKn.position.copy(kneeL);
  const fq = new T.Quaternion();
  for (const [foot, ank, knee, fy, k, fp, fr] of [[parts.rFoot, ankR, kneeR, p.rfy, p.rfk, p.rfp, p.rfr], [parts.lFoot, ankL, kneeL, p.lfy, p.lfk, p.lfp, p.lfr]]) {
    footQuat(k, fy, fp, fr, knee, ank, fq);
    foot.quaternion.copy(fq);
    const off = V.e.set(0, -0.02, -0.05).applyQuaternion(fq);
    foot.position.set(ank.x + off.x, ank.y + off.y + (k < 0.002 ? 0 : 0) - (k < 0.002 ? 0 : 0), ank.z + off.z);
    if (k < 0.002) foot.position.y = ank.y - LEN.sole + 0.04;
  }

  const shY = LEN.torso - 0.06;
  const shR = new T.Vector3(LEN.shW, shY, 0), shL = new T.Vector3(-LEN.shW, shY, 0);
  const elR = shR.clone().addScaledVector(dirOf(p.ru, V.c), LEN.upper);
  const wrR = elR.clone().addScaledVector(dirOf(p.rf, V.c), LEN.fore);
  const elL = shL.clone().addScaledVector(dirOf(p.lu, V.c), LEN.upper);
  const wrL = elL.clone().addScaledVector(dirOf(p.lf, V.c), LEN.fore);
  setLimb(parts.rUp, shR, elR); setLimb(parts.rFo, elR, wrR);
  setLimb(parts.lUp, shL, elL); setLimb(parts.lFo, elL, wrL);
  const mid = (a, b, f) => new T.Vector3().lerpVectors(a, b, f);
  setLimb(parts.rSl, shR, mid(shR, elR, 0.55)); setLimb(parts.lSl, shL, mid(shL, elL, 0.55));
  if (parts.rSl2) { setLimb(parts.rSl2, mid(shR, elR, 0.55), mid(elR, wrR, 0.5)); setLimb(parts.lSl2, mid(shL, elL, 0.55), mid(elL, wrL, 0.5)); }
  parts.rSh.position.copy(shR); parts.lSh.position.copy(shL);
  parts.rElb.position.copy(elR); parts.lElb.position.copy(elL);
  const hq = new T.Quaternion(), normals = {};
  for (const [hand, wr, dirArr, side, roll, curl, key] of [[parts.rHand, wrR, p.rf, 1, p.rhr, p.rc, 'R'], [parts.lHand, wrL, p.lf, -1, p.lhr, p.lc, 'L']]) {
    const d = dirOf(dirArr, new T.Vector3());
    hand.position.copy(wr).addScaledVector(d, 0.03);
    handQuat(d, side, roll, hq);
    hand.quaternion.copy(hq);
    hand.userData.setCurl(curl);
    normals[key] = new T.Vector3(0, 0, -1).applyQuaternion(hq);
  }
  if (actor.shield) {
    const m = mid(parts.rHand.position, parts.lHand.position, 0.5);
    actor.shield.position.set(m.x, m.y - 0.12, m.z - 0.1);
  }
  if (actor.mittR) {
    for (const [m, hand, nrm] of [[actor.mittR, parts.rHand, normals.R], [actor.mittL, parts.lHand, normals.L]]) {
      m.position.copy(hand.position).addScaledVector(nrm, 0.055);
      m.quaternion.setFromUnitVectors(UP, nrm);
    }
  }
  actor.root.updateMatrixWorld(true);
}

// World ground position and yaw (deg, same sense as `face`) of a foot, plus the knee position, after applyState.
export function footWorld(actor, side) {
  actor.root.updateMatrixWorld(true);
  const foot = side === 'R' ? actor.parts.rFoot : actor.parts.lFoot, knee = side === 'R' ? actor.parts.rKn : actor.parts.lKn;
  const p = foot.getWorldPosition(new T.Vector3()), k = knee.getWorldPosition(new T.Vector3());
  const f = new T.Vector3(0, 0, -1).applyQuaternion(foot.getWorldQuaternion(new T.Quaternion()));
  return { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(-f.x, -f.z) / D2R, knee: k };
}
