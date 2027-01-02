// A hand that really holds a handle: the palm lies on it, four fingers close round it until they touch, and the thumb lies across (handshake grip) or flat
// along one side (thumb grip). The wrist then bends as far as the forearm asks. Worked out for every pose, so it stays on the handle however arm and racket turn.
// Everything here is in the handle's own frame: y = along the handle towards the head, z = the forehand face, x = the narrow edge.
// An angle "a" round the handle is measured from x towards z. Seen that way the thumb of a right hand is on the growing side, the fingers on the other.
/* global THREE */
import { Hand, rod, ball, wrap, layThumb } from './hand.js';
const T = THREE, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), RAD = Math.PI / 180;
const sst = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const mix = (a, b, u) => a + (b - a) * u, X = V3(1, 0, 0), ZERO = V3();

// where the back of the hand faces, round the handle. Handshake grip: behind the face and a little over, so the V of thumb and first finger is on the narrow
// top edge. Thumb grip: a small roll round the handle (about one of its eight sides), which puts the thumb flat on the wide side.
export const PALM = [-50 * RAD, -15 * RAD];
// A straight, easy wrist: the forearm comes in this far round from the back of the hand. A pose that asks for something else gets a little turn from the hand (`roll`, in degrees), the rest from the wrist.
const EASY = 65 * RAD, CROSS = 0.063, DEEP = 0.0172; // CROSS: how far from the wrist the handle crosses the palm; DEEP: from the bones to the skin of the palm

export class Hold {
  // side: 1 right hand, -1 left hand; r: radius of the handle; size: of the hand; y: where along the handle it holds
  constructor(m, { side = 1, r = 0.0165, size = 1, y = 0, palm = PALM, fine, glove = null, roll = 36, free = 0 } = {}) {
    Object.assign(this, { side, r: r / size, size, y, palm, roll: roll * RAD, free });
    this.hand = new Hand(m, { side, size, fine, glove }); this.g = this.hand.g; this.g.position.y = y; this.info = {};
  }

  // how the hand lies on the handle for a forearm direction F (in the tool's frame): its axes, and the way from the middle of the grip to the wrist
  _sit(F, palm, keep = 0) {
    const s = this.side, aG = s > 0 ? palm : Math.PI - palm, off = Math.hypot(F.x, F.z), at = Math.atan2(-F.z, -F.x);
    const q = Math.sin(at - s * EASY - aG);
    // the first hand sets the grip, so it only turns a little. A second hand may come at the handle from wherever its forearm is (free).
    const turnTo = Math.atan2(Math.sin(at - s * EASY - aG), Math.cos(at - s * EASY - aG)), loose = this.free * sst(0.03, 0.2, off);
    const a0 = aG + (1 - keep) * mix(this.roll * q / (0.3 + 0.7 * Math.abs(q)) * sst(0.1, 0.75, off), turnTo, loose);
    // the more the forearm lines up with the handle, the more slantwise the handle lies across the palm
    const gam = (16 + 27 * sst(0, 0.9, F.y) - 14 * sst(0, 0.8, -F.y)) * RAD, z = V3(Math.cos(a0), 0, Math.sin(a0)), t = V3(s * Math.sin(a0), 0, -s * Math.cos(a0));
    const y = t.clone().multiplyScalar(Math.cos(gam)).add(V3(0, Math.sin(gam), 0)), x = y.clone().cross(z), c = V3(0, CROSS, -DEEP - this.r);
    return { a0, aG, off, gam, x, y, z, c, toW: ZERO.clone().addScaledVector(y, -c.y).addScaledVector(z, -c.z) };
  }

  // Put the tool in the hand. tool: its group, already turned; wrist and fore: where the forearm ends and its direction, in the tool's parent frame.
  // style: 0 thumb across, 1 thumb flat on the wide side; palm: where the palm sits (radians, otherwise from the style); loose: 0 firm, 1 relaxed.
  // keep: 1 holds the palm exactly there, even if the wrist has to bend more (for showing a grip).
  // With `move` the tool is carried to the hand, otherwise the hand goes where the tool is.
  place(tool, wrist, fore, { style = 0, loose = 0, turn = 0, palm = mix(this.palm[0], this.palm[1], style), move = true, keep = 0 } = {}) {
    const inv = tool.quaternion.clone().invert(), F = fore.clone().normalize().applyQuaternion(inv), S = this._sit(F, palm + turn * RAD, keep), { toW } = S;
    let gap = 0;
    if (move) tool.position.copy(wrist).sub(toW.clone().multiplyScalar(this.size).add(V3(0, this.y, 0)).applyQuaternion(tool.quaternion));
    else gap = V3().copy(wrist).sub(tool.position).applyQuaternion(inv).sub(V3(0, this.y, 0)).sub(toW.clone().multiplyScalar(this.size)).length();
    Object.assign(this.info, { a0: S.a0, aG: S.aG, off: S.off, lean: F.y, gap, bend: Math.acos(Math.min(1, F.dot(S.y))) / RAD });
    this.g.position.copy(toW).multiplyScalar(this.size); this.g.position.y += this.y;
    this.g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(S.x, S.y, S.z));
    this.hand.set({ pose: this.grasp(S, style, loose), fore: V3(F.dot(S.x), F.dot(S.y), F.dot(S.z)) });
  }

  // An arm that reaches for the handle: bends shoulder and elbow so that this hand closes on the tool at height y. Returns { elbow, wrist, fore }.
  reach(tool, sh, l1, l2, pole, opt = {}) {
    // the elbow may swing round the line from shoulder to hand: take the swings that leave the wrist straightest and the elbow outside the body
    const axis = V3(0, this.y, 0).applyQuaternion(tool.quaternion).add(tool.position).sub(sh).normalize(), out = Math.sign(sh.x) || -1;
    let sum = 0, swing = 0;
    for (let d = -100; d <= 100; d += 20) {
      const r = this._reach(tool, sh, l1, l2, pole.clone().applyAxisAngle(axis, d * RAD), opt);
      const cost = Math.max(0, r.bend - 25) + Math.max(0, 0.15 - out * r.elbow.x) * (r.elbow.y < sh.y ? 250 : 0) + Math.max(0, r.elbow.y - sh.y) * 150 + Math.abs(d) * 0.08, w = Math.exp(-cost / 6) + 1e-30;
      sum += w; swing += w * d;
    }
    return this._reach(tool, sh, l1, l2, pole.clone().applyAxisAngle(axis, swing / sum * RAD), opt);
  }

  _reach(tool, sh, l1, l2, pole, { palm = this.palm[0], turn = 0, keep = 0 } = {}) {
    const q = tool.quaternion, inv = q.clone().invert(), mid = V3(0, this.y, 0).applyQuaternion(q).add(tool.position), elbow = V3(), wrist = mid.clone(), fore = mid.clone().sub(sh).normalize();
    let short = 0, S;
    for (let k = 0; k < 24; k++) {
      const { toW } = this._sit(fore.clone().applyQuaternion(inv), palm + turn * RAD, keep); wrist.lerp(toW.clone().multiplyScalar(this.size).applyQuaternion(q).add(mid), k ? (k < 8 ? 0.7 : 0.35) : 1);
      const d = wrist.clone().sub(sh), L = d.length(), D = Math.min(l1 + l2 - 0.002, Math.max(Math.abs(l1 - l2) + 0.02, L)); d.multiplyScalar(1 / (L || 1));
      const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
      elbow.copy(sh).addScaledVector(d, a).addScaledVector(n, h); fore.copy(sh).addScaledVector(d, D).sub(elbow).normalize(); short = L - D;
    }
    const F = fore.clone().applyQuaternion(inv); S = this._sit(F, palm + turn * RAD, keep);
    this.info.short = short;
    wrist.copy(elbow).addScaledVector(fore, l2);
    return { elbow, wrist, fore, short, bend: Math.acos(Math.max(-1, Math.min(1, F.dot(S.y)))) / RAD };
  }

  // the bends of fingers and thumb, in the frame of a right hand
  grasp({ c, gam, a0 }, style, loose) {
    const key = [gam, a0, style, loose].map((x) => x.toFixed(3)).join(); if (key === this.key) return this.pose; this.key = key;
    const s = this.side, u = V3(-Math.cos(gam), Math.sin(gam), 0), v = V3(Math.sin(gam), Math.cos(gam), 0), R = this.r, obj = rod(c, u, R), deg = gam / RAD;
    // at(round, along, off): round the handle from the back of the hand towards the thumb, along it towards the head
    const at = (d, y, e) => c.clone().addScaledVector(u, y).addScaledVector(V3(0, 0, 1), (R + e) * Math.cos(d * RAD)).addScaledVector(v, -(R + e) * Math.sin(d * RAD));
    const f = wrap(obj, { slack: 0.005 * loose, tilt: -Math.min(14, deg * 0.4), fan: 0.12 }); f[0][3] += 7;
    // the thumb grip's flat side is at angle 90 degrees; seen from the back of the hand that is this far round
    const d0 = s * (Math.PI / 2 - a0) / RAD, flat = ((d0 % 360) + 360) % 360, near = Math.min(135, Math.max(70, flat));
    const tip = at(mix(150, near, style), mix(0.042, 0.066, style), 0.0104 + 0.004 * loose), joint = at(mix(108, near, style), mix(0.027, 0.044, style), 0.0125 + 0.005 * loose), face = at(mix(150, near, style), 0, 1).sub(at(0, 0, -R)).normalize().negate(); // the pad looks at the handle
    const th = layThumb(obj, { tip, joint, face, start: [30, 12, 20, 14, 18] });
    this.info.thumbFlat = Math.abs(flat - near); this.pose = { f, fan: 0.12, thumb: th }; return this.pose;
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
export function gripFace(rf, rr, { style = 0, turn = 0, side = 1, easy = false, palm = mix(PALM[0], PALM[1], style) } = {}) {
  const y = V3(...rr).normalize(), f = V3(...rf).normalize(), e = f.addScaledVector(y, -f.dot(y)).negate(); if (e.lengthSq() < 1e-4) return null;
  const g = palm + turn * RAD, a = (side > 0 ? g : Math.PI - g) + (easy ? side * EASY : 0);
  return e.normalize().applyAxisAngle(y, a - Math.PI / 2).toArray();
}

// A hand that holds a ball in its fingers, seam up: first two fingers over the top on both sides of the seam, thumb underneath, the other two tucked at the side.
// Built once, in the frame of an open hand (y = the way the forearm points, -z = the palm side). .ball is where the middle of the ball sits.
export function ballHand(m, { side = 1, r = 0.05, size = 1, fine } = {}) {
  const C = V3(-0.018, 0.1, -0.022 - r / size), h = new Hand(m, { side, size, fine }), obj = ball(C, r / size), f = wrap(obj, { top: [75, 85, 50], fan: 0.9 });
  f[2] = [Math.max(f[2][0], 62), 78, 40, 0]; f[3] = [Math.max(f[3][0], 70), 80, 42, 0];
  const th = layThumb(obj, { tip: C.clone().add(V3(-0.05, -0.55, -0.6).normalize().multiplyScalar(r / size + 0.0104)), face: V3(0, 0.6, 0.6).normalize(), start: [40, 30, 20, 14, 18] });
  h.set({ pose: { f, fan: 0.9, thumb: th } }); h.g.userData.ball = V3(C.x * side, C.y, C.z); h.g.userData.hand = h;
  return h.g;
}
