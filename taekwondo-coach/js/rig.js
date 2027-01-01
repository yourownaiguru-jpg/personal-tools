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
export const VEC_KEYS = ['ru', 'rf', 'lu', 'lf', 'rth', 'rsh', 'lth', 'lsh'];
// lean: + bends forward   twist: + turns the chest to the player's left   tilt: + leans to the player's right   hp: + looks up   hy: + looks left
// lift: metres off the floor   pel: pelvis (hips) yaw, + turns the hips to the left   rfy/lfy: foot yaw (+ = toes to the left)
// rfp/lfp: foot pitch (+ = toes up)   rfr/lfr: foot roll (+ = sole turns to the left, so the right foot shows its blade)
// rc/lc: hand curl 0 open .. 1 fist   rro/lro: forearm roll in degrees (+ = palm turns outward/up for the right hand)
export const NUM_KEYS = ['lean', 'twist', 'tilt', 'hp', 'hy', 'lift', 'pel', 'rfy', 'lfy', 'rfp', 'lfp', 'rfr', 'lfr', 'rc', 'lc', 'rro', 'lro'];

export const BASE_POSE = {
  lean: 0, twist: 0, tilt: 0, hp: 0, hy: 0, lift: 0, pel: 0, rfy: 0, lfy: 0, rfp: 0, lfp: 0, rfr: 0, lfr: 0, rc: 0.3, lc: 0.3, rro: 0, lro: 0,
  ru: [0.18, -1, 0.05], rf: [0.08, -1, -0.12],
  lu: [-0.18, -1, 0.05], lf: [-0.08, -1, -0.12],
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

// ---------------------------------------------------------------- training props (shared with the world)
function roundedShape(w, h, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function padSlab(w, h, d, bevel, m) {
  const geo = new T.ExtrudeGeometry(roundedShape(w, h, Math.min(w, h) * 0.2), { depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 6 });
  geo.translate(0, 0, -d / 2);
  const mesh = new T.Mesh(geo, m);
  mesh.castShadow = true;
  return mesh;
}

// Kick shield (body shield): the face looks toward local -z (so a holder facing -z presents it to the front). Origin at its centre.
export function makeShield(color = '#2a64b8') {
  const g = new T.Group();
  const face = padSlab(0.42, 0.62, 0.06, 0.02, mat(color, 0.5));
  g.add(face);
  const rim = padSlab(0.36, 0.56, 0.065, 0.006, mat(new T.Color(color).multiplyScalar(0.7), 0.6)); rim.scale.z = 0.5; rim.position.z = 0.0; g.add(rim);
  const band = new T.Mesh(new T.PlaneGeometry(0.3, 0.05), new T.MeshBasicMaterial({ color: '#ffffff' })); band.position.set(0, 0.12, -0.057); band.rotation.y = Math.PI; g.add(band);
  for (const sy of [-0.13, 0.13]) { const hd = new T.Mesh(new T.TorusGeometry(0.05, 0.01, 6, 12, Math.PI), mat('#1b1b1b', 0.7)); hd.position.set(0, sy * 0.4, 0.06); hd.rotation.set(0, 0, Math.PI / 2); g.add(hd); }
  return g;
}
// Hand pad (paddle / focus target): face toward local -z.
export function makePad(color = '#d94a3a') {
  const g = new T.Group();
  const face = padSlab(0.2, 0.26, 0.04, 0.012, mat(color, 0.5)); g.add(face);
  const ring = new T.Mesh(new T.RingGeometry(0.035, 0.05, 20), new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide })); ring.position.z = -0.034; g.add(ring);
  return g;
}
export function makeCone(color = '#ff7a1a', h = 0.22) {
  const g = new T.Group();
  const c = new T.Mesh(new T.ConeGeometry(0.075, h, 16), mat(color, 0.5)); c.position.y = h / 2; c.castShadow = true; g.add(c);
  const b = new T.Mesh(new T.BoxGeometry(0.17, 0.012, 0.17), mat(color, 0.6)); b.position.y = 0.006; g.add(b);
  const st = new T.Mesh(new T.CylinderGeometry(0.052, 0.062, 0.03, 16), mat('#ffffff', 0.5)); st.position.y = h * 0.45; g.add(st);
  return g;
}
export function makeBag(color = '#c0392b') {
  const g = new T.Group();
  const body = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 1.0, 24), mat(color, 0.55)); body.position.y = 0.0; body.castShadow = true; g.add(body);
  for (const s of [-1, 1]) { const cap = new T.Mesh(new T.SphereGeometry(0.17, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(color, 0.55)); cap.scale.y = 0.4; cap.position.y = s * 0.5; if (s < 0) cap.rotation.x = Math.PI; g.add(cap); }
  for (const y of [-0.3, 0.3]) { const st = new T.Mesh(new T.TorusGeometry(0.172, 0.008, 6, 28), mat('#222', 0.7)); st.rotation.x = Math.PI / 2; st.position.y = y; g.add(st); }
  const chain = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 1.2, 6), mat('#999', 0.4, 0.8)); chain.position.y = 1.1; g.add(chain);
  return g;
}

// ---------------------------------------------------------------- actor
function ellipsoid(rx, ry, rz, m, w = 20, h = 14) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, w, h), m);
  mesh.scale.set(rx, ry, rz);
  mesh.castShadow = true;
  return mesh;
}

// A hand with a palm, four two-part fingers and a thumb. curl 0 = flat and open, 1 = fist with the thumb wrapped over the fingers.
function makeHand(m, size = 1, side = 1) {
  const g = new T.Group();
  const palm = ellipsoid(0.034, 0.03, 0.016, m, 14, 10); palm.position.set(0, 0.0, 0); g.add(palm);
  const lens = [0.036, 0.042, 0.04, 0.032], xs = [-0.026, -0.009, 0.009, 0.026];
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const f = new T.Group(); f.position.set(xs[i], 0.026, 0);
    const a = ellipsoid(0.0075, lens[i] * 0.5, 0.0075, m, 8, 8); a.position.y = lens[i] * 0.5; f.add(a);
    const j = new T.Group(); j.position.y = lens[i];
    const b = ellipsoid(0.0068, lens[i] * 0.42, 0.0068, m, 8, 8); b.position.y = lens[i] * 0.42; j.add(b);
    f.add(j); g.add(f); fingers.push({ f, j, i });
  }
  const th = new T.Group();
  const t1 = ellipsoid(0.0095, 0.021, 0.0095, m, 8, 8); t1.position.y = 0.02; th.add(t1);
  const tj = new T.Group(); tj.position.y = 0.04;
  const t2 = ellipsoid(0.0085, 0.017, 0.0085, m, 8, 8); t2.position.y = 0.016; tj.add(t2); th.add(tj);
  g.add(th);
  g.scale.setScalar(size * 1.15);
  g.userData.curl = (c) => {
    for (const { f, j, i } of fingers) {
      const wf = Math.max(0, (c - 0.6) / 0.4);   // past curl 0.6 the far joint keeps folding, so a full fist puts the fingertips on the palm instead of leaving a claw
      j.rotation.x = -(0.25 + c * 1.25 + wf * 0.8); f.rotation.x = -(0.05 + c * 1.0 + wf * 0.5); f.rotation.z = (i - 1.5) * 0.06 * (1 - c);
    }
    const w = Math.max(0, (c - 0.55) / 0.45); // the thumb folds across the fingers as the hand closes
    th.position.set(side * (0.034 - 0.03 * w), 0.004 + 0.012 * w, -0.004 - 0.026 * w);
    th.rotation.z = -side * (0.75 - c * 0.25) + side * 1.55 * w; th.rotation.x = -0.25 - c * 0.35 - 0.5 * w;
    tj.rotation.x = -0.3 - c * 0.5;
  };
  g.userData.curl(0.3);
  return g;
}

const BELT = { white: '#f4f4f0', yellow: '#f2c230', orange: '#ee8a22', green: '#2e9e4f', blue: '#2b6cd0', purple: '#7b45c4', red: '#d33a2c', brown: '#7a4a2a', black: '#16181b' };
export const BELTS = BELT;

// options: scale, skin, shirt (dobok / t-shirt colour), pants, hair, band, uniform 'dobok' | 'tee', belt (name or colour), collar (V-neck trim colour),
// gear { hogu, head, shin, fore, gloves } colours (true for the default), hold 'shield' | 'pads' (partner), prop colour via holdColor.
export function createActor(o = {}) {
  const scale = o.scale || 1;
  const skin = o.skin || '#e0a778';
  const dobok = (o.uniform || 'dobok') === 'dobok';
  const shirt = o.shirt || (dobok ? '#f7f7f4' : '#f08a24');
  const pants = o.pants || (dobok ? '#f3f3ef' : '#243b53');
  const hair = o.hair || '#2b1d14';
  const band = o.band || null;
  const beltCol = o.belt === null ? null : (BELT[o.belt] || o.belt || (dobok ? BELT.white : null));
  const gear = o.gear || {};
  const gcol = (k, d) => (gear[k] === true ? d : gear[k]);

  const root = new T.Group();          // world position + facing
  const scaler = new T.Group();        // uniform scale (kid vs adult)
  scaler.scale.setScalar(scale);
  root.add(scaler);

  const mSkin = mat(skin, 0.55), mShirt = mat(shirt, 0.72), mPants = mat(pants, 0.75), mHair = mat(hair, 0.7);
  const skinDark = new T.Color(skin).multiplyScalar(0.86);
  const mNose = mat('#' + skinDark.getHexString(), 0.6);

  const pelvis = ellipsoid(0.13, 0.095, 0.1, mPants);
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
  if (dobok) {
    // V-neck: two overlapping lapels crossing the chest, edged with the collar colour
    const trim = mat(o.collar || '#16181b', 0.7);
    const lap = (s) => {
      const geo = new T.PlaneGeometry(0.07, 0.25);
      const m = new T.Mesh(geo, trim); m.material.side = T.DoubleSide;
      m.position.set(s * 0.04, LEN.torso - 0.15, -0.106); m.rotation.set(-0.1, 0, -s * 0.38);
      return m;
    };
    torso.add(lap(1), lap(-1));
  } else {
    const collar = new T.Mesh(new T.TorusGeometry(0.058, 0.013, 8, 22), mat(new T.Color(shirt).multiplyScalar(0.8), 0.6));
    collar.rotation.x = Math.PI / 2; collar.position.set(0, LEN.torso - 0.008, 0.0);
    torso.add(collar);
  }
  if (beltCol) {
    const mb = mat(beltCol, 0.55);
    const belt = new T.Mesh(new T.TorusGeometry(0.118, 0.016, 8, 36), mb);
    belt.rotation.x = Math.PI / 2; belt.scale.set(1.14, 0.88, 1.5); belt.position.y = 0.12; belt.castShadow = true; torso.add(belt);
    const knot = new T.Mesh(new T.BoxGeometry(0.05, 0.04, 0.025), mb); knot.position.set(0.0, 0.115, -0.108); knot.castShadow = true; torso.add(knot);
    for (const s of [-1, 1]) { const tail = new T.Mesh(new T.BoxGeometry(0.03, 0.14, 0.008), mb); tail.position.set(s * 0.032, 0.05, -0.112); tail.rotation.z = s * 0.14; torso.add(tail); }
    if (o.stripe) { const sp = new T.Mesh(new T.BoxGeometry(0.03, 0.044, 0.009), mat(o.stripe, 0.5)); sp.position.set(0.06, 0.05, -0.114); sp.rotation.z = 0.14; sp.scale.set(1, 0.4, 1); torso.add(sp); }
  }
  if (gear.hogu) {
    const hc = gcol('hogu', '#cf3a32');
    const mh = mat(hc, 0.6);
    const hogu = new T.Mesh(new T.LatheGeometry(prof.slice(0, 7).map((v) => new T.Vector2(v.x + 0.014, v.y)), 28), mh);
    hogu.scale.set(1.12, 0.95, 0.84); hogu.position.y = 0.01; hogu.castShadow = true; torso.add(hogu);
    for (const s of [-1, 1]) { const st = new T.Mesh(new T.BoxGeometry(0.04, 0.06, 0.2), mh); st.position.set(s * 0.1, LEN.torso - 0.04, 0.0); st.rotation.z = -s * 0.5; torso.add(st); }
  }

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
  if (gear.head) {
    const hc = gcol('head', '#cf3a32'), mh = mat(hc, 0.55);
    const shell = new T.Mesh(new T.SphereGeometry(1, 28, 18, Math.PI * 1.5 + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * 0.6), mh);
    shell.scale.set(0.18, 0.19, 0.18); shell.position.y = 0.0; shell.castShadow = true; head.add(shell);
    const bar = new T.Mesh(new T.TorusGeometry(0.16, 0.011, 6, 28), mat('#f2f2f2', 0.4)); bar.position.set(0, 0.09, 0.0); bar.rotation.set(Math.PI / 2, 0, 0); head.add(bar);
    
  }

  // arms in torso space. dobok: long sleeves to the forearm; tee: short sleeves
  const mk = (rd, rp, m) => limbMesh(rd, m, rp);
  const rUp = mk(0.037, 0.043, mSkin), rFo = mk(0.031, 0.037, mSkin), lUp = mk(0.037, 0.043, mSkin), lFo = mk(0.031, 0.037, mSkin);
  const rSl = mk(dobok ? 0.058 : 0.052, 0.058, mShirt), lSl = mk(dobok ? 0.058 : 0.052, 0.058, mShirt);
  const rSl2 = mk(0.05, 0.058, mShirt), lSl2 = mk(0.05, 0.058, mShirt);
  rSl2.visible = lSl2.visible = dobok;
  const rSh = ball(0.062, mShirt, 14, 10), lSh = ball(0.062, mShirt, 14, 10);
  const rElb = ball(0.038, dobok ? mShirt : mSkin, 12, 10), lElb = ball(0.038, dobok ? mShirt : mSkin, 12, 10);
  const mGlove = gear.gloves ? mat(gcol('gloves', '#cf3a32'), 0.55) : null;
  const rHand = makeHand(mSkin, 1, 1), lHand = makeHand(mSkin, 1, -1);
  torso.add(rUp, rFo, lUp, lFo, rSl, lSl, rSl2, lSl2, rSh, lSh, rElb, lElb, rHand, lHand);
  const gloveOf = () => { const gl = ellipsoid(0.058, 0.06, 0.05, mGlove, 14, 10); gl.visible = !!mGlove; return gl; };
  const rGlove = gloveOf(), lGlove = gloveOf();
  torso.add(rGlove, lGlove);
  const foreGuard = (c) => mk(0.05, 0.055, mat(c, 0.55));
  const rGuard = gear.fore ? foreGuard(gcol('fore', '#cf3a32')) : null, lGuard = gear.fore ? foreGuard(gcol('fore', '#cf3a32')) : null;
  if (rGuard) torso.add(rGuard, lGuard);

  // legs in pelvis space: dobok trousers (or shorts), bare feet
  const rTh = mk(0.07, 0.088, mPants), lTh = mk(0.07, 0.088, mPants);
  const rLeg = mk(0.043, 0.056, mSkin), lLeg = mk(0.043, 0.056, mSkin);
  const legM = dobok ? mPants : mSkin;
  const rSock = mk(dobok ? 0.062 : 0.047, dobok ? 0.075 : 0.052, legM), lSock = mk(dobok ? 0.062 : 0.047, dobok ? 0.075 : 0.052, legM);
  const rKn = ball(0.058, dobok ? mPants : mSkin, 12, 10), lKn = ball(0.058, dobok ? mPants : mSkin, 12, 10);
  const mShinG = gear.shin ? mat('#f4f4f4', 0.5) : null;
  const rShin = gear.shin ? mk(0.052, 0.058, mShinG) : null, lShin = gear.shin ? mk(0.052, 0.058, mShinG) : null;
  const footOf = () => {
    const g = new T.Group();
    const inner = new T.Group(); inner.position.set(0, -0.02, -0.05); g.add(inner);
    const sole = ellipsoid(0.05, 0.026, 0.115, mSkin, 14, 10); sole.position.set(0, 0, 0); inner.add(sole);
    const toes = ellipsoid(0.048, 0.02, 0.03, mSkin, 10, 8); toes.position.set(0, -0.004, -0.098); inner.add(toes);
    const heel = ellipsoid(0.04, 0.03, 0.04, mSkin, 10, 8); heel.position.set(0, 0.006, 0.075); inner.add(heel);
    return g;
  };
  const rFoot = footOf(), lFoot = footOf();
  scaler.add(rTh, rLeg, lTh, lLeg, rSock, lSock, rKn, lKn, rFoot, lFoot);
  if (rShin) scaler.add(rShin, lShin);

  // held training gear (partner): a kick shield between both hands, or a pad on each hand
  let shield = null, padR = null, padL = null;
  if (o.hold === 'shield') { shield = makeShield(o.holdColor || '#2a64b8'); torso.add(shield); }
  if (o.hold === 'pads') { padR = makePad(o.holdColor || '#d94a3a'); padL = makePad(o.holdColor || '#d94a3a'); torso.add(padR, padL); }

  return {
    root, scaler, torso, head, pelvis, o, shield, padR, padL,
    parts: { rUp, rFo, lUp, lFo, rSl, lSl, rSl2, lSl2, rSh, lSh, rElb, lElb, rHand, lHand, rGlove, lGlove, rGuard, lGuard, rTh, rLeg, lTh, lLeg, rKn, lKn, rSock, lSock, rShin, lShin, rFoot, lFoot },
    hip: { y: 0 }, rootY: 0, dobok,
  };
}

const V = {
  a: new T.Vector3(), b: new T.Vector3(), c: new T.Vector3(), d: new T.Vector3(), e: new T.Vector3(),
  m: new T.Matrix4(), x: new T.Vector3(), y: new T.Vector3(), z: new T.Vector3(), q: new T.Quaternion(), q2: new T.Quaternion(),
};
const dirOf = (arr, out) => out.set(arr[0], arr[1], arr[2]).normalize();

// Two-bone leg solver: where the knee goes when the hip is at (side * hipW, 0, 0) and the ankle at (x, -drop, z) in the pelvis frame (z is BACK).
// The knee points the way the toes point (footYaw in degrees, + = toes to the left). Returns { th, sh } direction vectors.
export function legIK(side, ank, drop, footYaw = 0) {
  const a = LEN.thigh, b = LEN.shin;
  const H = new T.Vector3(side * LEN.hipW, 0, 0), A = new T.Vector3(ank[0], -drop, ank[1]);
  const d = A.clone().sub(H);
  let dist = d.length();
  if (dist > a + b - 0.004) { d.setLength(a + b - 0.004); dist = d.length(); A.copy(H).add(d); }
  const n = d.clone().normalize();
  const along = (a * a - b * b + dist * dist) / (2 * dist), hh = Math.sqrt(Math.max(0, a * a - along * along));
  const fy = footYaw * D2R;
  const hint = new T.Vector3(-Math.sin(fy), 0, -Math.cos(fy));
  const pole = hint.sub(n.clone().multiplyScalar(hint.dot(n)));
  if (pole.lengthSq() < 1e-6) pole.set(0, 0, -1);
  pole.normalize();
  const K = H.clone().addScaledVector(n, along).addScaledVector(pole, hh);
  const th = K.clone().sub(H).normalize(), sh = A.clone().sub(K).normalize();
  return { th: [th.x, th.y, th.z], sh: [sh.x, sh.y, sh.z] };
}

// Leg geometry in the pelvis frame. gait = { phase, amp, mx, mz } layers a stepping cycle on top of the pose
// (mx, mz = direction of travel in the body frame, z is BACK). Returns knee/ankle points and the ground offset.
function legs(p, gait) {
  const out = {};
  let rth = dirOf(p.rth, new T.Vector3()), rsh = dirOf(p.rsh, new T.Vector3()), lth = dirOf(p.lth, new T.Vector3()), lsh = dirOf(p.lsh, new T.Vector3());
  if (gait && gait.amp > 1e-4) {
    const A = 0.62 * gait.amp;
    for (const [th, sh, ph] of [[rth, rsh, gait.phase], [lth, lsh, gait.phase + Math.PI]]) {
      const c = Math.asin(GAIT_K * Math.cos(ph)) / GAIT_ASIN;
      const sw = Math.max(0, -Math.sin(ph)), lift = sw * sw;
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
  const hard = Math.min(out.ankR.y, out.ankL.y), soft = smin(out.ankR.y, out.ankL.y, 0.08);
  const b = gait ? Math.min(1, gait.amp * 3) : 0, bb = b * b * (3 - 2 * b);
  out.dy = -(hard + (soft - hard) * bb - LEN.sole);
  return out;
}

// Where the joints sit relative to the root for a pose, already turned by `face` (degrees) and the hips' yaw: lets lessons "plant" feet on footprints.
// Returns { R, L } ankle [x, z] plus knee positions and the toe tip, all in the world frame offsets from the root.
export function anklesWorld(pose, face) {
  const L = legs(pose, null);
  const pel = (pose.pel || 0) * D2R;
  const c = Math.cos(face * D2R), s = Math.sin(face * D2R);
  const cp = Math.cos(pel), sp = Math.sin(pel);
  const rot = (v) => { const px = v.x * cp + v.z * sp, pz = -v.x * sp + v.z * cp; return [px * c + pz * s, -px * s + pz * c]; };
  const toe = (v, fy) => { const [ax, az] = rot(v); const yaw = (face + (pose.pel || 0) * 0 + fy) * D2R; return [ax - Math.sin(yaw) * 0.16, az - Math.cos(yaw) * 0.16]; };
  return {
    R: rot(L.ankR), L: rot(L.ankL), kneeR: rot(L.kneeR), kneeL: rot(L.kneeL),
    footR: toe(L.ankR, pose.rfy), footL: toe(L.ankL, pose.lfy),
    heightR: L.ankR.y + L.dy, heightL: L.ankL.y + L.dy, hip: L.dy + 0.0,
  };
}

const rotY = (v, a, out) => out.set(v.x * Math.cos(a) + v.z * Math.sin(a), v.y, -v.x * Math.sin(a) + v.z * Math.cos(a));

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
  const pel = p.pel * D2R;
  actor.pelvis.rotation.y = pel;
  for (const k of ['kneeR', 'kneeL', 'ankR', 'ankL', 'hipR', 'hipL']) rotY(L[k], pel, L[k]);
  const { kneeR, kneeL, ankR, ankL, hipR, hipL } = L;
  setLimb(parts.rTh, hipR, kneeR); setLimb(parts.rLeg, kneeR, ankR);
  setLimb(parts.lTh, hipL, kneeL); setLimb(parts.lLeg, kneeL, ankL);
  parts.rKn.position.copy(kneeR); parts.lKn.position.copy(kneeL);
  const cuff = actor.dobok ? 0.86 : 0.5;
  const sockR = new T.Vector3().lerpVectors(kneeR, ankR, actor.dobok ? 0.0 : 0.5), sockL = new T.Vector3().lerpVectors(kneeL, ankL, actor.dobok ? 0.0 : 0.5);
  setLimb(parts.rSock, sockR, new T.Vector3().lerpVectors(kneeR, ankR, actor.dobok ? cuff : 1)); setLimb(parts.lSock, sockL, new T.Vector3().lerpVectors(kneeL, ankL, actor.dobok ? cuff : 1));
  if (parts.rShin) { setLimb(parts.rShin, new T.Vector3().lerpVectors(kneeR, ankR, 0.2), new T.Vector3().lerpVectors(kneeR, ankR, 0.92)); setLimb(parts.lShin, new T.Vector3().lerpVectors(kneeL, ankL, 0.2), new T.Vector3().lerpVectors(kneeL, ankL, 0.92)); }
  for (const [foot, ank, fy, fp, fr] of [[parts.rFoot, ankR, p.rfy, p.rfp, p.rfr], [parts.lFoot, ankL, p.lfy, p.lfp, p.lfr]]) {
    foot.rotation.set(fp * D2R, (fy + p.pel) * D2R, fr * D2R, 'YXZ');
    foot.position.set(ank.x, ank.y - LEN.sole + 0.04, ank.z);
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
  setLimb(parts.rSl, shR, elR); setLimb(parts.lSl, shL, elL);
  setLimb(parts.rSl2, elR, new T.Vector3().lerpVectors(elR, wrR, 0.72)); setLimb(parts.lSl2, elL, new T.Vector3().lerpVectors(elL, wrL, 0.72));
  parts.rSh.position.copy(shR); parts.lSh.position.copy(shL);
  parts.rElb.position.copy(elR); parts.lElb.position.copy(elL);
  const handOf = [[parts.rHand, wrR, p.rf, p.rc, p.rro, parts.rGlove, parts.rGuard, elR], [parts.lHand, wrL, p.lf, p.lc, p.lro, parts.lGlove, parts.lGuard, elL]];
  for (const [hand, wr, dirArr, curl, roll, glove, guard, el] of handOf) {
    const d = dirOf(dirArr, V.c);
    hand.position.copy(wr).addScaledVector(d, 0.03);
    hand.userData.curl(curl);
    hand.quaternion.setFromUnitVectors(UP, d);
    if (roll) hand.quaternion.multiply(V.q.setFromAxisAngle(UP, roll * D2R));
    if (glove && glove.visible) { glove.position.copy(wr).addScaledVector(d, 0.05); glove.quaternion.copy(hand.quaternion); }
    if (guard) setLimb(guard, new T.Vector3().lerpVectors(el, wr, 0.3), new T.Vector3().lerpVectors(el, wr, 0.95));
  }

  // held gear
  if (actor.shield) {
    const c = actor.shield;
    c.position.lerpVectors(wrR, wrL, 0.5).add(V.d.set(0, 0.0, -0.1));
    c.rotation.set(0, 0, 0);
  }
  for (const [pad, wr, dirArr, roll] of [[actor.padR, wrR, p.rf, p.rro], [actor.padL, wrL, p.lf, p.lro]]) {
    if (!pad) continue;
    const d = dirOf(dirArr, V.c);
    pad.position.copy(wr).addScaledVector(d, 0.1).add(V.d.set(0, 0, -0.06));
    // the pad face points forward (-z), tipped to follow the forearm
    pad.rotation.set(0, (roll || 0) * D2R, 0);
  }
  actor.root.updateMatrixWorld(true);
}
