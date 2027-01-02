// A hand that really holds a handle: four fingers wrapped round it, a thumb that lies across (handshake grip) or flat along one side (thumb grip),
// and a palm that joins the knuckles to the wrist. Rebuilt for every drawn pose, so it stays on the handle however the arm and the racket turn.
// Everything is worked out in the handle's own frame: y = along the handle towards the head, z = the forehand face, x = the narrow edge.
// An angle "a" round the handle is measured from x towards z. Seen that way the thumb of a right hand is on the growing side, the fingers on the other.
/* global THREE */
const T = THREE, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), RAD = Math.PI / 180;
const sst = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const mix = (a, b, u) => a + (b - a) * u;

// a skin stretched over a row of oval rings
class Skin {
  constructor(m, rings, sides) {
    this.n = rings; this.k = sides;
    const g = new T.BufferGeometry(), N = rings * (sides + 1), ix = [];
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N * 3), 3));
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    g.setIndex(ix);
    this.mesh = new T.Mesh(g, m); this.mesh.castShadow = true; this.mesh.frustumCulled = false;
  }
  // rows: [{ c: centre, a, b: the two half axes }]; the winding is kept outward whichever way a x b points
  set(rows) {
    const P = this.mesh.geometry.attributes.position, N = this.mesh.geometry.attributes.normal, p = V3(), q = V3(), t = V3(), k = this.k;
    rows.forEach((r, i) => {
      const A = rows[Math.max(0, i - 1)], B = rows[Math.min(rows.length - 1, i + 1)];
      t.copy(B.c).sub(A.c); const ds = t.length() || 1e-6; t.divideScalar(ds);
      const la = r.a.length() || 1e-6, lb = r.b.length() || 1e-6, slope = Math.max(-3, Math.min(3, (B.a.length() - A.a.length()) / ds)), flip = q.crossVectors(r.a, r.b).dot(t) > 0 ? 1 : -1;
      for (let j = 0; j <= k; j++) {
        const an = flip * j / k * Math.PI * 2, c = Math.cos(an), s = Math.sin(an);
        p.copy(r.c).addScaledVector(r.a, c).addScaledVector(r.b, s); P.setXYZ(i * (k + 1) + j, p.x, p.y, p.z);
        q.set(0, 0, 0).addScaledVector(r.a, c / (la * la)).addScaledVector(r.b, s / (lb * lb)).normalize().addScaledVector(t, -slope).normalize(); N.setXYZ(i * (k + 1) + j, q.x, q.y, q.z);
      }
    });
    P.needsUpdate = N.needsUpdate = true;
  }
}
// rings of a round finger along points, with a rounded tip; rad(u) is its thickness
function finger(pts, rad, n, out = [], up) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const len = L[L.length - 1], rT = rad(1), t = V3(), a = V3().copy(up);
  for (let i = 0; i < n; i++) {
    // ring spacing gets finer in the rounded tip
    const body = n - 5, s = i < body ? (len - rT) * i / (body - 1) : len - rT + rT * Math.sin((i - body + 1) / 5 * Math.PI / 2);
    let k = 0; while (k < L.length - 2 && L[k + 1] < s) k++;
    const u = (s - L[k]) / (L[k + 1] - L[k] || 1), c = V3().lerpVectors(pts[k], pts[k + 1], u), over = Math.max(0, s - (len - rT)) / rT, r = Math.max(1e-4, rad(s / len) * Math.sqrt(Math.max(0, 1 - over * over)) * (i === 0 ? 0.05 : i === 1 ? 0.75 : 1));
    t.copy(pts[k + 1]).sub(pts[k]).normalize();
    a.addScaledVector(t, -a.dot(t)).normalize();
    out.push({ c, a: a.clone().multiplyScalar(r), b: V3().crossVectors(t, a).multiplyScalar(r) });
  }
  return out;
}
const curve = (pts, n) => new T.CatmullRomCurve3(pts, false, 'centripetal').getPoints(n);

// where the middle of the palm sits round the handle. Handshake grip: behind the face and a little over, so the V of thumb and first finger is on the narrow
// top edge. Thumb grip: a small roll round the handle (about one of its eight sides), which puts the thumb flat on the wide side.
export const PALM = [-50 * RAD, -15 * RAD];
const FY = [0.034, 0.012, -0.007, -0.0255], END = [196, 204, 200, 188]; // where each finger sits along the handle, and how far round its tip reaches

export class Hold {
  // side: 1 right hand, -1 left hand; r: radius of the handle; size: of the hand; y: where along the handle it holds
  constructor(m, { side = 1, r = 0.0165, size = 1, y = 0, palm = PALM, wrist = 0.031 } = {}) {
    Object.assign(this, { side, r: r / size, size, y, palm, wristR: wrist / size });
    this.g = new T.Group(); this.g.scale.setScalar(size); this.g.position.y = y;
    this.fingers = FY.map(() => new Skin(m, 24, 12)); this.thumb = new Skin(m, 24, 12); this.back = new Skin(m, 17, 20); this.web = new Skin(m, 12, 10);
    this.nail = new T.Mesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: '#ffe3d3', roughness: 0.4 })); this.nail.scale.set(0.0058, 0.0075, 0.0022);
    this.g.add(...this.fingers.map((f) => f.mesh), this.thumb.mesh, this.back.mesh, this.web.mesh, this.nail);
    this.info = {};
  }

  // where the palm goes and how far the wrist is from the middle of the grip (in the tool's frame, hand-size units), for a forearm direction F in that frame
  _sit(F, palm) {
    const aG = this.side > 0 ? palm : Math.PI - palm;
    // the palm is on the wrist's side of the handle; when the forearm lines up with the handle the grip itself decides
    const a0 = Math.atan2(-F.z + 0.35 * Math.sin(aG), -F.x + 0.35 * Math.cos(aG)), off = Math.hypot(F.x, F.z), c = V3(Math.cos(a0), 0, Math.sin(a0));
    return { a0, aG, off, toW: F.clone().multiplyScalar(-0.052).addScaledVector(c, 0.021 * (1 - off)) };
  }

  // Put the tool in the hand. tool: its group, already turned; wrist and fore: where the forearm ends and its direction, in the tool's parent frame.
  // style: 0 thumb across, 1 thumb flat on the wide side; palm: where the palm sits (radians, otherwise from the style); loose: 0 firm, 1 relaxed.
  // With `move` the tool is carried to the hand, otherwise the hand goes where the tool is.
  place(tool, wrist, fore, { style = 0, loose = 0, turn = 0, palm = mix(this.palm[0], this.palm[1], style), move = true } = {}) {
    const inv = tool.quaternion.clone().invert(), F = fore.clone().normalize().applyQuaternion(inv), { a0, aG, off, toW } = this._sit(F, palm + turn * RAD);
    this.g.position.y = this.y;
    if (move) tool.position.copy(wrist).sub(toW.clone().multiplyScalar(this.size).add(V3(0, this.y, 0)).applyQuaternion(tool.quaternion));
    else toW.copy(wrist).sub(tool.position).applyQuaternion(inv).add(V3(0, -this.y, 0)).divideScalar(this.size);
    Object.assign(this.info, { a0, aG, off, lean: F.y, gap: move ? 0 : toW.length() * this.size - 0.052 * this.size });
    this.shape(a0, toW, F, style, loose);
  }

  // An arm that reaches for the handle: bends shoulder and elbow so that this hand closes on the tool at height y. Returns { elbow, wrist, fore }.
  reach(tool, sh, l1, l2, pole, { palm = this.palm[0], turn = 0 } = {}) {
    const q = tool.quaternion, inv = q.clone().invert(), mid = V3(0, this.y, 0).applyQuaternion(q).add(tool.position), elbow = V3(), wrist = mid.clone(), fore = mid.clone().sub(sh).normalize();
    for (let k = 0; k < 8; k++) {
      const { toW } = this._sit(fore.clone().applyQuaternion(inv), palm + turn * RAD); wrist.lerp(toW.multiplyScalar(this.size).applyQuaternion(q).add(mid), k ? 0.7 : 1);
      const d = wrist.clone().sub(sh), L = d.length(), D = Math.min(l1 + l2 - 0.002, Math.max(Math.abs(l1 - l2) + 0.02, L)); d.multiplyScalar(1 / (L || 1));
      const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
      elbow.copy(sh).addScaledVector(d, a).addScaledVector(n, h); fore.copy(sh).addScaledVector(d, D).sub(elbow).normalize(); this.info.short = L - D;
    }
    wrist.copy(elbow).addScaledVector(fore, l2);
    return { elbow, wrist, fore };
  }

  shape(a0, W, F, style, loose) {
    const key = [a0, W.x, W.y, W.z, F.x, F.y, F.z, style, loose].map((x) => x.toFixed(4)).join(); if (key === this.key) return; this.key = key;
    const s = this.side, R = this.r + 0.0045 * loose, at = (deg, y, r) => { const a = a0 - s * deg * RAD; return V3(r * Math.cos(a), y, r * Math.sin(a)); };
    // the more the forearm lines up with the handle, the more slantwise the fingers go round it
    const gam = 0.14 + 0.5 * Math.max(0, F.y) - 0.3 * Math.max(0, -F.y), pitch = Math.tan(gam) * 0.024 * RAD, sp = 1 / Math.cos(gam);
    const Y = V3(0, 1, 0);
    this.fingers.forEach((f, i) => {
      const pts = [], e = END[i] - 14 * loose;
      for (let j = 0; j <= 16; j++) { const d = mix(8, e, j / 16); pts.push(at(d, FY[i] * sp + (Math.max(d, 24) - 110) * pitch, R + 0.0086 + 0.0085 * (1 - sst(30, 88, d)))); }
      f.set(finger(pts, (u) => mix(0.0107, 0.0088, u) * (1 + 0.06 * Math.cos(u * 12.5)), 24, [], Y));
    });
    // back of the hand: from the row of knuckles to the wrist
    const rad = at(14, 0, 1), tan = at(104, 0, 1), L = Y.clone().multiplyScalar(Math.cos(gam)).addScaledVector(tan, -Math.sin(gam));
    const K = at(26, 0.002 - 84 * pitch, R + 0.0155), aw = L.clone().addScaledVector(F, -L.dot(F)).normalize(), bw = V3().crossVectors(F, aw); if (bw.dot(rad) < 0) bw.negate();
    const C = W.clone().addScaledVector(F, 0.024).addScaledVector(rad, 0.006), rows = [], wr = this.wristR;
    for (let i = 0; i < 16; i++) {
      const u = i < 4 ? 0 : (i - 3) / 12, cap = i < 4 ? [0.02, 0.6, 0.85, 1][i] : 1, e = sst(0, 1, u), fl = i < 4 ? [0.0075, 0.006, 0.0035, 0][i] : 0;
      const p = V3().addScaledVector(K, (1 - u) * (1 - u)).addScaledVector(C, 2 * u * (1 - u)).addScaledVector(W, u * u).addScaledVector(tan, fl);
      rows.push({ c: p, a: L.clone().lerp(aw, e).normalize().multiplyScalar(mix(0.0385, wr * 0.97, e) * cap), b: rad.clone().lerp(bw, e).normalize().multiplyScalar(mix(0.0135, wr * 0.95, sst(0, 1, u * 1.15)) * cap) });
    }
    rows.push({ c: W.clone().addScaledVector(F, -0.02), a: aw.clone().multiplyScalar(wr), b: bw.clone().multiplyScalar(wr) });
    this.back.set(rows);
    // thumb: across the handle, or flat along the wide side (angle 90 degrees)
    const d0 = a0 + s * 105 * RAD - Math.PI / 2, dd = Math.atan2(Math.sin(d0), Math.cos(d0)), ta = Math.PI / 2 + dd - 0.5 * Math.sin(2 * dd), tdeg = -(s * (ta - a0)) / RAD, td = tdeg < -200 ? tdeg + 360 : tdeg > 0 ? tdeg - 360 : tdeg;
    const j = (v, f) => at(mix(v[0], td, style) , mix(v[1], f[0], style), R + mix(v[2], f[1], style));
    const T0 = W.clone().addScaledVector(F, 0.006).addScaledVector(aw, 0.014).addScaledVector(rad, -0.002);
    const T1 = at(mix(-58, mix(-58, td, 0.8), style), mix(-0.004, -0.006, style), R + mix(0.0135, 0.013, style)), T2 = j([-102, 0.0165, 0.0102], [0.026, 0.0102]), T3 = j([-132, 0.0365, 0.0088], [0.058, 0.0085]);
    const tp = curve([T0, T1, T2, T3], 20);
    const th = finger(tp, (u) => (u < 0.45 ? mix(0.0185, 0.0125, sst(0, 0.45, u)) : mix(0.0125, 0.0092, sst(0.45, 1, u)) * (1 + 0.07 * Math.cos((u - 0.72) * 14))), 24, [], Y);
    this.thumb.set(th);
    // the web of skin between thumb and first finger: the bottom of the V
    const w0 = at(6, FY[0] * sp - 92 * pitch, R + 0.0155), w1 = th[9].c; this.web.set(finger([w0, at(-14, (w0.y + w1.y) / 2 - 0.004, R + 0.013), w1], () => 0.0092, 12, [], Y));
    // nail on the outside of the last joint
    const e = th[19].c, out = V3(e.x, 0, e.z).normalize(), dir = tp[20].clone().sub(tp[17]).normalize(), xx = V3().crossVectors(dir, out).normalize(); out.crossVectors(xx, dir);
    this.nail.position.copy(e).addScaledVector(out, 0.0078); this.nail.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xx, dir, out));
    Object.assign(this.info, { thumbFlat: Math.abs(dd) / RAD });
  }
}

// An eight-sided handle: two wide flat sides (towards the two faces) and two narrow edges. rx, rz: half its width and its thickness.
export function octHandle(rx, rz, y0, y1, m, flare = 1.14) {
  const g = new T.Group(), sh = (k) => { const s = new T.Shape(), a = rx * k, b = rz * k, c = a * 0.42; [[a, b - c], [a - c, b], [c - a, b], [-a, b - c], [-a, c - b], [c - a, -b], [a - c, -b], [a, c - b]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
  const part = (k, a, b) => { const e = new T.ExtrudeGeometry(sh(k), { depth: b - a, bevelEnabled: false }); e.rotateX(-Math.PI / 2); e.scale(1, 1, 1); const x = new T.Mesh(e, m); x.position.y = a; x.castShadow = true; return x; };
  g.add(part(1, y0, y1), part(flare, y0 - 0.007, y0 + 0.006));
  // the tape wound round the handle
  const line = new T.MeshStandardMaterial({ color: new T.Color(m.color).multiplyScalar(1.9), roughness: 0.9 });
  for (let y = y0 + 0.016; y < y1 - 0.004; y += 0.0155) { const t = part(1.012, y, y + 0.0016); t.material = line; t.castShadow = false; g.add(t); }
  return g;
}

// The face direction that suits this grip for a given forearm and handle direction (all in the torso frame): the palm sits exactly where the grip wants it.
export function gripFace(rf, rr, { style = 0, turn = 0, side = 1, palm = mix(PALM[0], PALM[1], style) } = {}) {
  const y = V3(...rr).normalize(), f = V3(...rf).normalize(), e = f.addScaledVector(y, -f.dot(y)).negate(); if (e.lengthSq() < 1e-4) return null;
  const g = palm + turn * RAD, a = side > 0 ? g : Math.PI - g;
  return e.normalize().applyAxisAngle(y, a - Math.PI / 2).toArray();
}

// A hand that holds a ball in its fingers, seam up: first two fingers over the top on both sides of the seam, thumb underneath, the other two tucked at the side.
// Built once, in the frame of an open hand (y = the way the forearm points, -z = the palm side). .ball is where the middle of the ball sits.
export function ballHand(m, { side = 1, r = 0.05, size = 1 } = {}) {
  const g = new T.Group(), C = V3(0, 0.072, -0.03), Z = V3(1, 0, 0), add = (pts, r0, r1) => { const k = new Skin(m, 22, 12); k.set(finger(curve(pts, 20), (u) => mix(r0, r1, u), 22, [], Z)); g.add(k.mesh); };
  const on = (deg, x, e = 0.0085) => { const q = r + e, h = Math.sqrt(Math.max(0, q * q - x * x)), a = deg * RAD; return V3(C.x + side * x, C.y + h * Math.sin(a), C.z + h * Math.cos(a)); }; // deg: 0 = the hand's side of the ball, 90 = its top
  const palm = new T.Mesh(new T.SphereGeometry(1, 16, 12), m); palm.scale.set(0.037, 0.036, 0.017); palm.position.set(0, 0.006, 0.006); palm.castShadow = true; g.add(palm);
  add([V3(side * 0.024, 0.014, 0.01), V3(side * 0.02, 0.045, 0.026), on(28, 0.0155), on(62, 0.0145), on(96, 0.0135)], 0.0098, 0.0078);
  add([V3(side * 0.004, 0.016, 0.01), V3(side * -0.008, 0.048, 0.028), on(28, -0.0135), on(64, -0.0135), on(102, -0.013)], 0.0098, 0.0078);
  add([V3(side * -0.016, 0.014, 0.009), V3(side * -0.036, 0.042, 0.016), on(12, -0.04), on(4, -0.049), V3(side * -(r + 0.004), C.y - 0.006, C.z - 0.012)], 0.0094, 0.0076);
  add([V3(side * -0.028, 0.006, 0.006), V3(side * -0.045, 0.026, 0.008), V3(side * -0.049, 0.044, -0.006), V3(side * -0.045, 0.045, -0.026)], 0.0086, 0.007);
  add([V3(side * 0.018, -0.014, 0.002), V3(side * 0.03, -0.004, -0.012), on(-50, 0.014, 0.01), on(-84, 0.003, 0.009)], 0.0155, 0.0092);
  g.scale.setScalar(size); g.userData.ball = C;
  return g;
}
