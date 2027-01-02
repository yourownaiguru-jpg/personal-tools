// A small cartoon child (or parent) sitting cross-legged, built from primitives and posed by *targets*:
//  - the body (back lean, twist, head) by a few angles;
//  - each hand by the position of the wrist, the direction of the fingers, the palm normal, and five finger curls (thumb to little);
//    (kept as 21 joint angles, see hand.js); the arms are solved by two-bone IK, so a finger lands exactly where the lesson says it should;
//  - the legs by thigh/shin direction vectors in the pelvis frame (x right, y up, z BACK; the player faces -z).
// Wrist targets are in metres in the actor's root frame (x right, y above the mat, z back), so a tabla stays put whatever the child's size.
/* global THREE */
import { HAND, basis, fingersFrom } from './hand.js';
import { Hand, pointOn, DIG } from './skinhand.js';
const T = THREE;
const D2R = Math.PI / 180;
const UP = new T.Vector3(0, 1, 0);

export const LEN = { thigh: 0.33, shin: 0.31, torso: 0.42, upper: 0.25, fore: 0.23, hipW: 0.085, shW: 0.16 };

export const QN = 21; // joint angles of one hand: 4 for each finger, 5 for the thumb
const qKeys = (s) => Array.from({ length: QN }, (_, i) => s + 'q' + i);
export const NUM_KEYS = ['lean', 'twist', 'tilt', 'hp', 'hy', 'lift',
  'rx', 'ry', 'rz', 'lx', 'ly', 'lz', ...qKeys('r'), ...qKeys('l'), 'rel', 'lel'];
export const VEC_KEYS = ['rd', 'rn', 'ld', 'ln', 'rth', 'rsh', 'lth', 'lsh'];

export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, hy: 0, lift: 0,
  rx: 0.17, ry: 0.2, rz: -0.12, lx: -0.17, ly: 0.2, lz: -0.12,
  ...Object.fromEntries(['r', 'l'].flatMap((s) => fingersFrom([0.25, 0.25, 0.25, 0.25, 0.25]).flat().map((x, i) => [s + 'q' + i, x]))), rel: 0.2, lel: 0.2,
  rd: [0.3, -0.2, -0.9], rn: [0, -1, 0], ld: [-0.3, -0.2, -0.9], ln: [0, -1, 0],
  // cross-legged ("sukhasana"): thighs out and forward, knees low, shins crossed in front
  rth: [0.8, -0.2, -0.57], rsh: [-0.93, 0.0, -0.36], lth: [-0.8, -0.2, -0.57], lsh: [0.93, 0.05, -0.36],
};

export function fullPose(partial) {
  const o = {};
  for (const k of [...NUM_KEYS, ...VEC_KEYS]) o[k] = partial && partial[k] !== undefined ? partial[k] : BASE_POSE[k];
  return o;
}

function mat(color, rough = 0.62, metal = 0) { return new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal }); }
function ball(r, m, w = 18, h = 14) { const mesh = new T.Mesh(new T.SphereGeometry(r, w, h), m); mesh.castShadow = true; return mesh; }
function ellipsoid(rx, ry, rz, m, w = 20, h = 14) { const mesh = new T.Mesh(new T.SphereGeometry(1, w, h), m); mesh.scale.set(rx, ry, rz); mesh.castShadow = true; return mesh; }
function limbMesh(rDistal, m, rProximal = rDistal) { const mesh = new T.Mesh(new T.CylinderGeometry(rDistal, rProximal, 1, 16), m); mesh.castShadow = true; return mesh; }
const _b = new T.Vector3();
function setLimb(mesh, a, b) {
  const d = _b.copy(b).sub(a);
  const len = d.length();
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.scale.set(1, Math.max(len, 1e-4), 1);
  mesh.quaternion.setFromUnitVectors(UP, d.normalize());
}

// ---------------------------------------------------------------- label sprite (finger numbers, billboards)
// A small numbered pin: the badge stands off to one side (lean -1 ... 1) and a thin line leads down to the fingertip, so the finger itself stays in view.
// It keeps the same size on the screen at any distance.
export function fingerLabel(text, lean = 0, bg = '#e0457b') {
  const c = document.createElement('canvas'); c.width = 240; c.height = 160;
  const x = c.getContext('2d'), bx = 120 + lean * 84, by = 34;
  for (const [w, col] of [[9, '#ffffff'], [5, bg]]) { x.lineWidth = w; x.strokeStyle = col; x.beginPath(); x.moveTo(bx, by); x.lineTo(120, 158); x.stroke(); }
  x.fillStyle = bg; x.beginPath(); x.arc(bx, by, 29, 0, Math.PI * 2); x.fill();
  x.lineWidth = 5; x.strokeStyle = '#ffffff'; x.stroke();
  x.fillStyle = '#ffffff'; x.font = '800 42px "Trebuchet MS", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, bx, by + 3);
  const tex = new T.CanvasTexture(c); tex.minFilter = T.LinearFilter;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false }));
  sp.renderOrder = 30; sp.scale.set(0.195, 0.13, 1); sp.center.set(0.5, 0);
  return sp;
}

export function createActor(o = {}) {
  const scale = o.scale || 1;
  const skin = o.skin || '#d9a273';
  const shirt = o.shirt || '#f2a93b';
  const pants = o.pants || '#f4efe4';
  const hair = o.hair || '#2b1d14';

  const root = new T.Group();
  const scaler = new T.Group();
  scaler.scale.setScalar(scale);
  root.add(scaler);

  const mSkin = mat(skin, 0.55), mShirt = mat(shirt, 0.7), mPants = mat(pants, 0.8), mHair = mat(hair, 0.7);
  const skinDark = new T.Color(skin).multiplyScalar(0.86);
  mSkin.userData.fine = o.fine !== false;
  const mNose = mat('#' + skinDark.getHexString(), 0.6);

  const pelvis = ellipsoid(0.15, 0.1, 0.12, mPants); scaler.add(pelvis);
  const torso = new T.Group(); torso.rotation.order = 'YXZ'; torso.position.y = 0.05; scaler.add(torso);
  const prof = [[0.0, 0.114], [0.05, 0.11], [0.13, 0.104], [0.23, 0.12], [0.31, 0.134], [0.37, 0.126], [0.41, 0.095], [0.435, 0.05], [0.445, 0.0]].map(([y, r]) => new T.Vector2(r, y));
  const chest = new T.Mesh(new T.LatheGeometry(prof, 28), mShirt); chest.scale.set(1.12, 1, 0.84); chest.castShadow = true; torso.add(chest);
  // kurta: a loose skirt that falls over the lap
  const kurta = new T.Mesh(new T.CylinderGeometry(0.135, 0.19, 0.2, 24, 1, true), new T.MeshStandardMaterial({ color: shirt, roughness: 0.75, side: T.DoubleSide }));
  kurta.scale.set(1.15, 1, 0.9); kurta.position.y = -0.04; kurta.castShadow = true; torso.add(kurta);
  const neck = new T.Mesh(new T.CylinderGeometry(0.04, 0.048, 0.09, 14), mSkin); neck.position.y = LEN.torso + 0.01; neck.castShadow = true; torso.add(neck);
  const collar = new T.Mesh(new T.TorusGeometry(0.058, 0.013, 8, 22), mat(new T.Color(shirt).multiplyScalar(0.78), 0.6)); collar.rotation.x = Math.PI / 2; collar.position.set(0, LEN.torso - 0.008, 0); torso.add(collar);

  const head = new T.Group(); head.position.y = LEN.torso + 0.19; head.rotation.order = 'YXZ'; torso.add(head);
  head.add(ellipsoid(0.15, 0.155, 0.148, mSkin, 28, 20));
  const hairCap = ellipsoid(0.158, 0.16, 0.152, mHair, 28, 20); hairCap.position.set(0, 0.03, 0.036); head.add(hairCap);
  const fringe = ellipsoid(0.13, 0.05, 0.07, mHair, 18, 10); fringe.position.set(0, 0.105, -0.085); fringe.rotation.x = -0.25; head.add(fringe);
  for (const sd of [-1, 1]) { const ear = ellipsoid(0.024, 0.036, 0.02, mSkin, 10, 8); ear.position.set(sd * 0.146, -0.005, 0); head.add(ear); }
  if (o.ponytail) {
    const pt = ball(0.062, mHair, 14, 10); pt.position.set(0, 0.04, 0.165); head.add(pt);
    const tail = limbMesh(0.016, mHair, 0.05); tail.scale.set(1, 0.2, 1); tail.position.set(0, -0.06, 0.2); tail.rotation.x = -0.15; head.add(tail);
    const tie = new T.Mesh(new T.TorusGeometry(0.05, 0.01, 6, 14), mat('#ff5a8a', 0.5)); tie.position.set(0, 0.03, 0.175); head.add(tie);
  }
  if (o.bindi) { const b = ellipsoid(0.012, 0.012, 0.004, new T.MeshBasicMaterial({ color: '#b3122a' }), 8, 6); b.position.set(0, 0.058, -0.148); head.add(b); }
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

  // arms live in the scaler frame (the IK is solved there); sleeves cover the upper arm, the forearm is bare
  const mk = (rd, rp, m) => limbMesh(rd, m, rp);
  const arms = {};
  for (const s of ['r', 'l']) {
    const a = {
      up: mk(0.037, 0.043, mSkin), sl: mk(0.052, 0.058, mShirt), cuff: mk(0.046, 0.05, mShirt),
      sh: ball(0.064, mShirt, 14, 10), elb: ball(0.038, mSkin, 12, 10), skin: new Hand(mSkin, { side: s === 'r' ? 1 : -1 }), // hand, wrist and forearm in one skin
    };
    a.hand = { group: a.skin.g };
    scaler.add(a.up, a.sl, a.cuff, a.sh, a.elb, a.skin.g);
    arms[s] = a;
  }
  // fingertip labels (finger numbers), hidden until a lesson asks for them
  const labels = { r: [], l: [] };
  for (const s of ['r', 'l']) {
    for (let i = 0; i < 5; i++) { const sp = fingerLabel(String(i + 1), (s === 'r' ? 1 : -1) * [1, 0.62, 0, -0.62, -1][i]); sp.visible = false; scaler.add(sp); labels[s].push(sp); }
  }

  // legs in the pelvis frame: pyjama over a skin ankle, bare feet
  const legs = {};
  for (const s of ['r', 'l']) {
    legs[s] = { th: mk(0.066, 0.086, mPants), sh: mk(0.044, 0.058, mPants), kn: ball(0.06, mPants, 12, 10), ank: mk(0.036, 0.04, mSkin), foot: new T.Group() };
    const f = legs[s].foot;
    const sole = ellipsoid(0.044, 0.026, 0.1, mSkin, 14, 10); sole.position.set(0, 0, -0.04); f.add(sole);
    const toes = ellipsoid(0.043, 0.02, 0.03, mSkin, 10, 8); toes.position.set(0, -0.004, -0.115); f.add(toes);
    scaler.add(legs[s].th, legs[s].sh, legs[s].kn, legs[s].ank, f);
  }

  return { root, scaler, torso, head, o, arms, legs, labels, dbg: { over: 0 } };
}

const V = { a: new T.Vector3(), b: new T.Vector3(), c: new T.Vector3(), m: new T.Matrix4() };
const dirOf = (arr, out) => out.set(arr[0], arr[1], arr[2]).normalize();

// leg geometry in the pelvis frame; the pelvis sits so the lowest knee/ankle rests on the mat
function legGeom(p) {
  const out = {};
  const rth = dirOf(p.rth, new T.Vector3()), rsh = dirOf(p.rsh, new T.Vector3()), lth = dirOf(p.lth, new T.Vector3()), lsh = dirOf(p.lsh, new T.Vector3());
  out.hipR = new T.Vector3(LEN.hipW, 0, 0); out.hipL = new T.Vector3(-LEN.hipW, 0, 0);
  out.kneeR = out.hipR.clone().addScaledVector(rth, LEN.thigh); out.ankR = out.kneeR.clone().addScaledVector(rsh, LEN.shin);
  out.kneeL = out.hipL.clone().addScaledVector(lth, LEN.thigh); out.ankL = out.kneeL.clone().addScaledVector(lsh, LEN.shin);
  out.dy = -(Math.min(out.kneeR.y, out.kneeL.y, out.ankR.y - 0.01, out.ankL.y - 0.01) - 0.058);
  return out;
}

// two-bone IK: elbow between shoulder and wrist on the side of `pole`
function elbowFor(S, W, pole, out) {
  const d = V.a.copy(W).sub(S);
  const reach = LEN.upper + LEN.fore - 0.002;
  let D = d.length();
  if (D < 1e-6) { d.set(0, -1, 0); D = 1e-6; }
  d.multiplyScalar(1 / D);
  const over = Math.max(0, D - reach);
  const Dc = Math.min(reach, Math.max(0.05, D));
  const a1 = (LEN.upper * LEN.upper - LEN.fore * LEN.fore + Dc * Dc) / (2 * Dc);
  const h = Math.sqrt(Math.max(0, LEN.upper * LEN.upper - a1 * a1));
  const n = V.b.copy(pole).addScaledVector(d, -pole.dot(d));
  if (n.lengthSq() < 1e-10) n.set(0, -1, 0);
  n.normalize();
  out.copy(S).addScaledVector(d, a1).addScaledVector(n, h);
  W.copy(S).addScaledVector(d, Dc); // out of reach: the wrist is pulled in (reported through `over`)
  return over;
}

// state: { x, z, face (deg), pose: full pose }
export function applyState(actor, st) {
  const p = st.pose, s = actor.o.scale || 1;
  const L = legGeom(p);
  actor.root.position.set(st.x, 0, st.z);
  actor.root.rotation.y = st.face * D2R;
  actor.torso.rotation.set(-p.lean * D2R, p.twist * D2R, -p.tilt * D2R);
  actor.head.rotation.set(p.hp * D2R, p.hy * D2R, 0);
  const lift = L.dy + p.lift;
  actor.scaler.position.y = lift * s;
  actor.torso.position.y = 0.05;
  actor.torso.updateMatrix();

  for (const [k, hip, knee, ank, shv] of [['r', L.hipR, L.kneeR, L.ankR, p.rsh], ['l', L.hipL, L.kneeL, L.ankL, p.lsh]]) {
    const g = actor.legs[k];
    setLimb(g.th, hip, knee); setLimb(g.sh, knee, ank);
    g.kn.position.copy(knee);
    setLimb(g.ank, ank, ank.clone().add(new T.Vector3(0, -0.02, 0)));
    g.foot.position.set(ank.x, ank.y - 0.03, ank.z);
    const sd = dirOf(shv, new T.Vector3());
    g.foot.rotation.set(0, Math.atan2(-sd.x, -sd.z), 0); // the foot lies along the shin, flat on the mat
  }

  let over = 0;
  for (const [k, sd] of [['r', 1], ['l', -1]]) {
    const a = actor.arms[k];
    const sh = new T.Vector3(sd * LEN.shW, LEN.torso - 0.06, 0).applyMatrix4(actor.torso.matrix);
    // wrist target: metres in the root frame -> the scaler frame
    const wr = new T.Vector3(p[k + 'x'] / s, p[k + 'y'] / s - lift, p[k + 'z'] / s);
    const flare = p[k + 'el'];
    const pole = V.c.set(sd * (0.25 + 0.9 * flare), -0.95 + 0.9 * flare, 0.3 + 0.2 * flare);
    const el = new T.Vector3();
    over = Math.max(over, elbowFor(sh, wr, pole, el));
    setLimb(a.up, sh, el);
    setLimb(a.sl, sh, new T.Vector3().lerpVectors(sh, el, 0.62)); setLimb(a.cuff, new T.Vector3().lerpVectors(sh, el, 0.56), new T.Vector3().lerpVectors(sh, el, 0.66));
    a.sh.position.copy(sh); a.elb.position.copy(el);
    // the skin has its own axes: z out of the back of the hand, the palm the other way
    const B = basis(p[k + 'd'], p[k + 'n']), h = a.skin;
    V.m.makeBasis(new T.Vector3(...B[0]).negate(), new T.Vector3(...B[1]), new T.Vector3(...B[2]).negate());
    h.g.quaternion.setFromRotationMatrix(V.m);
    h.g.position.copy(wr);
    const fore = wr.clone().sub(el), q = (n) => p[k + 'q' + n], stretch = fore.length() / LEN.fore;
    fore.normalize().applyQuaternion(h.g.quaternion.clone().invert());
    h.set({ pose: { f: [0, 1, 2, 3].map((n) => [q(n * 4), q(n * 4 + 1), q(n * 4 + 2), q(n * 4 + 3)]), fan: HAND.FAN, thumb: [16, 17, 18, 19, 20].map(q) }, fore, stretch });
    // the number of a finger points at its nail
    for (let n = 0; n < 5; n++) { const d = (n + 4) % 5, lab = actor.labels[k][n]; lab.position.copy(pointOn(h, d, DIG[d].L - 0.012)).add(V.a.set(0, 0, 0.008)).applyQuaternion(h.g.quaternion).add(wr); }
  }
  actor.dbg.over = over * s;
  actor.root.updateMatrixWorld(true);
}

// show finger-number labels on the given fingers: ['R2', 'R4', 'L2'] (R/L + 1 thumb ... 5 little); [] hides them all
export function showFingerLabels(actor, list) {
  const on = new Set(list || []);
  for (const side of ['r', 'l']) actor.labels[side].forEach((sp, i) => { sp.visible = on.has(side.toUpperCase() + (i + 1)); });
}

// World position of the drawn fingertip where it touches: the lowest point of the skin at the end of a finger (0 thumb, 1 index ... 4 little),
// read from the mesh itself (for diagnostics and the sync test).
const _w = new T.Vector3();
export function tipWorld(actor, side, finger, out = new T.Vector3()) {
  const h = actor.arms[side].skin, d = (finger + 4) % 5, P = h.d.P, p = h.mesh.geometry.attributes.position.array;
  const ids = h.d.tips || (h.d.tips = DIG.map((f) => { const r = []; for (let i = 0; i < h.d.n; i++) { _w.fromArray(P, i * 3).sub(f.b); const t = _w.dot(f.d); if (t > f.L - 0.019 && _w.addScaledVector(f.d, -t).length() < 0.0125) r.push(i); } return r; }));
  actor.root.updateMatrixWorld(true);
  out.y = 1e9;
  for (const i of ids[d]) { h.mesh.localToWorld(_w.fromArray(p, i * 3)); if (_w.y < out.y) out.copy(_w); }
  return out;
}
