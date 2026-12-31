// A small cartoon child (or parent) sitting cross-legged, built from primitives and posed by *targets*:
//  - the body (back lean, twist, head) by a few angles;
//  - each hand by the position of the wrist, the direction of the fingers, the palm normal, and five finger curls (thumb to little);
//    the arms are solved by two-bone IK, so a finger lands exactly where the lesson says it should;
//  - the legs by thigh/shin direction vectors in the pelvis frame (x right, y up, z BACK; the player faces -z).
// Wrist targets are in metres in the actor's root frame (x right, y above the mat, z back), so a tabla stays put whatever the child's size.
/* global THREE */
import { HAND, fingerSpec, basis } from './hand.js';
const T = THREE;
const D2R = Math.PI / 180;
const UP = new T.Vector3(0, 1, 0);

export const LEN = { thigh: 0.33, shin: 0.31, torso: 0.42, upper: 0.25, fore: 0.23, hipW: 0.085, shW: 0.16 };

export const NUM_KEYS = ['lean', 'twist', 'tilt', 'hp', 'hy', 'lift',
  'rx', 'ry', 'rz', 'lx', 'ly', 'lz', 'r1', 'r2', 'r3', 'r4', 'r5', 'rsp', 'l1', 'l2', 'l3', 'l4', 'l5', 'lsp', 'rel', 'lel'];
export const VEC_KEYS = ['rd', 'rn', 'ld', 'ln', 'rth', 'rsh', 'lth', 'lsh'];

export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, hy: 0, lift: 0,
  rx: 0.17, ry: 0.2, rz: -0.12, lx: -0.17, ly: 0.2, lz: -0.12,
  r1: 0.25, r2: 0.25, r3: 0.25, r4: 0.25, r5: 0.25, rsp: 0.1, l1: 0.25, l2: 0.25, l3: 0.25, l4: 0.25, l5: 0.25, lsp: 0.1, rel: 0.2, lel: 0.2,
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
export function fingerLabel(text, bg = '#e0457b') {
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = bg; x.beginPath(); x.arc(48, 48, 42, 0, Math.PI * 2); x.fill();
  x.lineWidth = 6; x.strokeStyle = '#ffffff'; x.stroke();
  x.fillStyle = '#ffffff'; x.font = '800 58px "Trebuchet MS", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 48, 52);
  const tex = new T.CanvasTexture(c); tex.minFilter = T.LinearFilter;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  sp.renderOrder = 30; sp.scale.set(0.055, 0.055, 1);
  return sp;
}

// ---------------------------------------------------------------- the articulated hand
function makeHand(m, side) {
  const g = new T.Group();
  const palm = ellipsoid(HAND.palmHalfW + 0.002, 0.043, HAND.palmHalfT, m, 16, 12); palm.position.set(0, 0.034, 0); g.add(palm);
  const heel = ellipsoid(0.031, 0.026, 0.0155, m, 12, 10); heel.position.set(0, 0.01, 0); g.add(heel);
  const fingers = [];
  for (let i = 0; i < 5; i++) {
    const sp = fingerSpec(side, i, 0.25, 0);
    const root = new T.Group(); root.position.set(...sp.base);
    const joints = [];
    let parent = root;
    for (let k = 0; k < 3; k++) {
      const jg = new T.Group(); jg.position.y = k === 0 ? 0 : sp.lens[k - 1];
      const len = sp.lens[k];
      const r = sp.r * (1 - 0.1 * k);
      const seg = new T.Mesh(new T.CylinderGeometry(r * 0.92, r, len, 10), m); seg.position.y = len / 2; seg.castShadow = true;
      const kn = ball(r * 1.04, m, 10, 8);
      jg.add(seg, kn);
      parent.add(jg); joints.push(jg); parent = jg;
    }
    const tipBall = ball(sp.r * 0.86, m, 10, 8); tipBall.position.y = sp.lens[2]; joints[2].add(tipBall);
    g.add(root);
    fingers.push({ root, joints });
  }
  return { group: g, fingers };
}

function setFingers(h, side, curls, spread) {
  for (let i = 0; i < 5; i++) {
    const sp = fingerSpec(side, i, curls[i], spread), f = h.fingers[i];
    f.root.rotation.set(0, 0, sp.rz);
    f.joints[0].rotation.x = sp.joints[0]; f.joints[1].rotation.x = sp.joints[1]; f.joints[2].rotation.x = sp.joints[2];
  }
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
      up: mk(0.037, 0.043, mSkin), fo: mk(0.03, 0.037, mSkin), sl: mk(0.052, 0.058, mShirt), cuff: mk(0.046, 0.05, mShirt),
      sh: ball(0.064, mShirt, 14, 10), elb: ball(0.038, mSkin, 12, 10), hand: makeHand(mSkin, s === 'r' ? 1 : -1),
    };
    scaler.add(a.up, a.fo, a.sl, a.cuff, a.sh, a.elb, a.hand.group);
    arms[s] = a;
  }
  // fingertip labels (finger numbers), hidden until a lesson asks for them
  const labels = { r: [], l: [] };
  for (const s of ['r', 'l']) {
    arms[s].hand.fingers.forEach((f, i) => {
      const sp = fingerLabel(String(i + 1));
      sp.position.set(0, 0.035, 0.0); sp.visible = false;
      f.joints[2].add(sp);
      labels[s].push(sp);
    });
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
    setLimb(a.up, sh, el); setLimb(a.fo, el, wr);
    setLimb(a.sl, sh, new T.Vector3().lerpVectors(sh, el, 0.62)); setLimb(a.cuff, new T.Vector3().lerpVectors(sh, el, 0.56), new T.Vector3().lerpVectors(sh, el, 0.66));
    a.sh.position.copy(sh); a.elb.position.copy(el);
    const B = basis(p[k + 'd'], p[k + 'n']);
    V.m.makeBasis(new T.Vector3(...B[0]), new T.Vector3(...B[1]), new T.Vector3(...B[2]));
    a.hand.group.quaternion.setFromRotationMatrix(V.m);
    a.hand.group.position.copy(wr);
    setFingers(a.hand, sd, [p[k + '1'], p[k + '2'], p[k + '3'], p[k + '4'], p[k + '5']], p[k + 'sp']);
  }
  actor.dbg.over = over * s;
  actor.root.updateMatrixWorld(true);
}

// show finger-number labels on the given fingers: ['R2', 'R4', 'L2'] (R/L + 1 thumb ... 5 little); [] hides them all
export function showFingerLabels(actor, list) {
  const on = new Set(list || []);
  for (const side of ['r', 'l']) actor.labels[side].forEach((sp, i) => { sp.visible = on.has(side.toUpperCase() + (i + 1)); });
}

// world position of a fingertip pad (for diagnostics and the sync test)
export function tipWorld(actor, side, finger, out = new T.Vector3()) {
  const j = actor.arms[side].hand.fingers[finger].joints[2];
  actor.root.updateMatrixWorld(true);
  const sp = fingerSpec(side === 'r' ? 1 : -1, finger, 0.25, 0);
  return j.localToWorld(out.set(0, sp.lens[2], sp.r * 0.8));
}
