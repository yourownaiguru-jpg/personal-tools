// How a hand holds a drum stick (matched grip). The stick is pinched between the pad of the thumb and the side of the first finger, a third of the way
// up from the butt: that pinch is the pivot. The other fingers close round the stick until they touch it; when the tip rises the back of the stick
// swings away from the palm and they open with it, and they close again as the tip comes down.
// Frame of the hand: see hand.js (origin at the wrist, y towards the fingers, z out of the back of the hand, the thumb of a right hand on -x).
/* global THREE */
import { Hand, wrap, layThumb, rod, pointOn, DIG } from './hand.js';
const T = THREE, D = Math.PI / 180, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const sst = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

export const GRIP = { at: V3(-0.0265, 0.0875, -0.0345), turn: 46, dip: 7, open: 11, r: 0.0079 }; // the pivot; the stick's turn towards the thumb; how far the tip rises by opening the fingers
const LAST = 10;                                                                                 // ready-made shapes from closed to open
// the way the stick points in the hand, open: 0 closed, 1 open
export const stickDir = (open, out = V3()) => { const a = GRIP.turn * D, b = (GRIP.dip + GRIP.open * open) * D; return out.set(-Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)); };
let SHAPES = null;
function shapes() {
  if (SHAPES) return SHAPES;
  return (SHAPES = Array.from({ length: LAST + 1 }, (_, i) => {
    const open = i / LAST, s = stickDir(open), obj = rod(GRIP.at, s, GRIP.r), flat = stickDir(0);
    const u = V3(-flat.y, flat.x, -0.25).normalize();                                 // from the stick to the thumb
    const f = wrap(obj, { fan: 0.12, top: [70, 100, 62] });
    const tip = GRIP.at.clone().addScaledVector(u, GRIP.r + 0.0098).addScaledVector(s, 0.008);
    const thumb = layThumb(obj, { tip, face: u.clone().negate(), start: [30, 10, 10, 10, 8], keep: 0.0006 });
    return { f, fan: 0.12, thumb };
  }));
}
const lerp = (a, b, u) => ({ f: a.f.map((x, i) => x.map((y, j) => y + (b.f[i][j] - y) * u)), fan: a.fan, thumb: a.thumb.map((x, i) => x + (b.thumb[i] - x) * u) });
export const gripPose = (open) => { const S = shapes(), x = Math.min(1, Math.max(0, open)) * LAST, i = Math.min(LAST - 1, Math.floor(x)); return lerp(S[i], S[i + 1], x - i); };
// the share of the lift that comes from the fingers, for a stick that points up by `pitch` degrees
export const openOf = (pitch) => sst(-9, 42, pitch);

const m1 = new T.Matrix4(), m2 = new T.Matrix4(), e1 = V3(), e2 = V3(), e3 = V3(), Z = V3(0, 0, 1);
const frame = (m, a, up) => { e1.copy(a); e2.copy(up).addScaledVector(a, -up.dot(a)).normalize(); e3.crossVectors(e1, e2); return m.makeBasis(e1, e2, e3); };
// Turn of a hand whose stick points along dir (unit), the back of the hand as near to `up` as it can be
export function gripTurn(dir, up, open, side, out = new T.Quaternion()) {
  const s = stickDir(open); s.x *= side; frame(m1, s, Z); frame(m2, dir, up);
  return out.setFromRotationMatrix(m2.multiply(m1.transpose()));
}
// from the wrist to the pivot, for a hand turned by q
export const gripReach = (q, side, size, out = V3()) => out.set(GRIP.at.x * side, GRIP.at.y, GRIP.at.z).multiplyScalar(size).applyQuaternion(q);
