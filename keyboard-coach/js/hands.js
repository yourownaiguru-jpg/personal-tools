// Hands that play the keyboard. The hand is one skin bent by bones (hand.js). Here the five digits are solved so that their pads rest on the keys.
// Digits are counted like piano fingers: 1 thumb, 2 index, 3 middle, 4 ring, 5 little. The frame of a hand: origin at the wrist, +y towards the
// fingertips, +z the back of the hand (palm down = +z is up), +x to the right of the hand; a left hand is the mirror image of a right one.
/* global THREE */
import { Hand, POSE, DIG, digit, along, layThumb, blend, curled } from './hand.js';
const T = THREE;
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export const FINGER_COLORS = ['#e5484d', '#f08a24', '#e8b800', '#2faa5b', '#3b7de0'];
const FAN = 0.5;
const BONE = [4, 0, 1, 2, 3];                          // piano finger 1..5 -> digit of hand.js
const AT = (k) => DIG[k].L - (k === 4 ? 0.0095 : 0.0085); // the middle of the fingertip, and how thick it is there
export const SIZE = 0.92;                             // a child's hand: 147 mm from wrist to fingertip, so five fingers fan out over five white keys
export const padR = (f) => DIG[BONE[f - 1]].rad(AT(BONE[f - 1])) * SIZE;

// Angles that bring the middle of the tip of finger k to `tip` (frame of a right hand, metres), the last bone pointing along `dir` as far as it can.
const LO = [-28, 12, 4, -34], HI = [88, 105, 70, 34];
function fingerTo(k, tip, dir, start = [34, 46, 28, 0]) {
  const L = AT(k), p = v3(), d = v3(), a = start.slice();
  const res = (v) => {
    const b = digit(k, v, FAN); along(k, b, L, p).sub(tip); d.copy(DIG[k].d).applyQuaternion(b[2].q);
    return [p.x * 4000, p.y * 4000, p.z * 4000, (d.x - dir.x) * 2, (d.y - dir.y) * 2, (d.z - dir.z) * 2, (v[2] - 0.6 * v[1]) * 0.05, v[3] * 0.02];
  };
  const sq = (r) => r.reduce((s, x) => s + x * x, 0);
  let r0 = res(a), e0 = sq(r0), lam = 0.05;
  for (let it = 0; it < 24 && lam < 1e6; it++) {
    const J = a.map((x, i) => { const v = a.slice(); v[i] += 0.3; return res(v).map((y, j) => (y - r0[j]) / 0.3); });
    const M = a.map((_, i) => a.map((_, j) => J[i].reduce((s, x, q) => s + x * J[j][q], 0) * (i === j ? 1 + lam : 1) + (i === j ? 1e-4 : 0))), g = J.map((c) => -c.reduce((s, x, q) => s + x * r0[q], 0));
    for (let i = 0; i < 4; i++) for (let q = i + 1; q < 4; q++) { const m = M[q][i] / M[i][i]; for (let j = i; j < 4; j++) M[q][j] -= m * M[i][j]; g[q] -= m * g[i]; }
    const s = [0, 0, 0, 0]; for (let i = 3; i >= 0; i--) { let x = g[i]; for (let j = i + 1; j < 4; j++) x -= M[i][j] * s[j]; s[i] = x / M[i][i]; }
    const v = a.map((x, i) => clamp(x + clamp(s[i], -25, 25), LO[i], HI[i])), r = res(v), e = sq(r);
    if (e < e0) { const done = e0 - e < 1e-4; v.forEach((x, i) => { a[i] = x; }); r0 = r; e0 = e; lam *= 0.3; if (done) break; } else lam *= 5;
  }
  return { a, miss: Math.hypot(r0[0], r0[1], r0[2]) / 4000 };
}
const FACE = v3(0.55, 0.1, -0.83).normalize(), TSTART = [22, 22, 20, 8, 10], FREE = () => 1, _t = v3();
function thumbTo(tip) {
  const a = layThumb(FREE, { tip, face: FACE, start: TSTART, keep: 0.0009 });
  return { a, miss: along(4, digit(4, a), AT(4), _t).distanceTo(tip) };
}
// tip: the middle of the fingertip of piano finger f in the frame of a right hand
export const reach = (f, tip, dir) => (f === 1 ? thumbTo(tip) : fingerTo(BONE[f - 1], tip, dir));

const _badgeTex = {};
function badge(n) {
  if (!_badgeTex[n]) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = FINGER_COLORS[n - 1]; x.beginPath(); x.arc(32, 32, 29, 0, 6.2832); x.fill();
    x.lineWidth = 4; x.strokeStyle = '#ffffff'; x.stroke();
    x.fillStyle = n === 3 ? '#2b2200' : '#ffffff'; x.font = '800 40px "Trebuchet MS", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 32, 35);
    const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; _badgeTex[n] = t;
  }
  const sp = new T.Sprite(new T.SpriteMaterial({ map: _badgeTex[n], transparent: true, depthTest: false, depthWrite: false }));
  sp.scale.set(0.019, 0.019, 1); sp.renderOrder = 22; sp.visible = false;
  return sp;
}

// one hand with its forearm: a group that stands at the wrist
export function makePlayHand(m, side) {
  const g = new T.Group(), hand = new Hand(m, { side, size: SIZE }), labs = [1, 2, 3, 4, 5].map(badge);
  g.add(hand.g, ...labs); g.userData = { hand, side, labs, keys: [], miss: [0, 0, 0, 0, 0] };
  return g;
}
// The shape of a hand that does not play: curl 0 flat, 0.4 easy, 1 fist; up: thumb up; point: first finger straight
const WIDE = { f: [[-4, 3, 2], [-4, 3, 2], [-4, 3, 2], [-4, 4, 2, -6]], fan: 1.35, thumb: [-22, -16, 0, -8, -8] };
const freeShape = ({ curl = 0.4, up = 0, point = 0, spread = 0 }) => {
  let p = curled(curl);
  if (spread > 0) p = blend(p, WIDE, spread);
  if (up > 0) p = blend(p, { f: p.f, fan: p.fan, thumb: [-10, -28, 0, -6, -10] }, up);
  if (point > 0) { const f = p.f.slice(); f[0] = [6, 8, 4, 0, 0]; p = blend(p, { f, fan: p.fan, thumb: p.thumb }, point); }
  return p;
};
const inv = new T.Quaternion(), fo = v3();
// Shape the hand. elbow: in the frame the group lives in; tips: five points in that frame (the middle of every fingertip) or null; w: how far the
// hand follows them (0..1); down: the direction "down and a little forwards" in that frame; free: the shape when it does not play.
export function shapeHand(g, { elbow, goal, low, on, tips, w = 1, down, free = {} }) {
  const u = g.userData, s = u.side; inv.copy(g.quaternion).invert();
  // while the hand is still on its way (w < 1) the fingers already take the shape they need where it is going
  const at = goal ? goal.p : g.position, turn = goal ? goal.q.clone().invert() : inv.clone();
  const loc = (p) => { const q = p.clone().sub(at).applyQuaternion(turn); q.x *= s; return q.divideScalar(SIZE); };
  let pose = w >= 1 && tips ? null : freeShape(free);
  if (tips && w > 0) {
    const dir = down.clone().applyQuaternion(turn).normalize(); dir.x *= s; const dk = dir.toArray().map((x) => x.toFixed(3)).join();
    const a = tips.map((tip, i) => {
      const q = loc(tip), k = q.toArray().map((x) => x.toFixed(5)).join() + dk, c = u.keys[i];
      if (!c || c.k !== k) u.keys[i] = { k, s: reach(i + 1, q, dir) };
      u.miss[i] = u.keys[i].s.miss * SIZE; return u.keys[i].s.a;
    });
    const play = { f: a.slice(1), fan: FAN, thumb: a[0] }; pose = pose ? blend(pose, play, w) : play;
  }
  fo.copy(g.position).sub(elbow); const stretch = clamp(fo.length() / 0.23, 0.75, 1.25);
  u.hand.set({ pose, fore: fo.normalize().applyQuaternion(inv), stretch });
  u.labs.forEach((lab, i) => { // the number stands just ahead of its fingertip, so the finger itself stays in view
    const p = on ? on[i] : 0, k = 0.015 + 0.005 * p; lab.scale.set(k, k, 1); lab.material.opacity = 0.72 + 0.28 * p; lab.renderOrder = p > 0.5 ? 23 : 22; // the finger that plays has the big number in front
    tipOf(g, i + 1, lab.position); const q = lab.position;
    if (low) { if (i === 0) { q.z -= 0.026; q.y -= 0.004; } else { q.y += 0.021; q.z += 0.002; } } // seen from the side: below the thumb, ahead of a finger
    else if (i === 0) { q.x -= s * 0.005; q.y += 0.021; } else { q.y += 0.022; q.z += 0.006; }
  });
}
// the middle of a fingertip as drawn, in the frame of the hand's group
export function tipOf(g, f, out = v3()) {
  const u = g.userData, k = BONE[f - 1]; along(k, u.hand.bones[k], AT(k), out).multiplyScalar(SIZE); out.x *= u.side; return out;
}
