// Small helpers shared by the lesson files. Everything here is plain maths (no THREE), so the content tests can run in node.
import { POSES } from './poses.js';

const D2R = Math.PI / 180;
export const ACT = {
  A: { label: 'You', hair: '#2b1d14' },
  B: { label: 'Partner', skin: '#efc29b', hair: '#1c1c1c', ponytail: true, belt: '#2f6fd0', mitt: '#2f6fd0', labelBg: 'rgba(47,111,208,.9)' },
  P: { label: 'Parent', scale: 1.22, skin: '#d99d6d', hair: '#3a2a1c', belt: '#16161a', labelBg: 'rgba(125,29,29,.9)' },
};
export const pick = (...ids) => Object.fromEntries(ids.map((i) => [i, ACT[i]]));
export const P = (n) => (typeof n === 'string' ? POSES[n] : n);

// ankle of a pose relative to the root, in world axes (pose frame turned by face + hips)
export function ank(pose, face, side) {
  const p = P(pose), k = side === 'R' ? 'r' : 'l', a = (face + (p.hy || 0)) * D2R;
  const x = p[k + 'ax'] ?? (side === 'R' ? 0.1 : -0.1), z = p[k + 'az'] ?? 0;
  return [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
}
// root state such that foot `side` of `pose` stands at world (wx, wz); `over` overrides pose values
export function st(pose, face, side, wx, wz, over) {
  const [ax, az] = ank(P(pose), face, side);
  return { x: +(wx - ax).toFixed(3), z: +(wz - az).toFixed(3), face, pose: over ? [pose, over] : pose };
}
// world position of a foot of an actor state made by st()
export function wf(state, side) {
  const p = Array.isArray(state.pose) ? { ...P(state.pose[0]), ...state.pose[1] } : P(state.pose);
  const [ax, az] = ank(p, state.face, side);
  return [state.x + ax, state.z + az];
}
export const lift = (pose, side, h) => { const p = P(pose), k = side === 'R' ? 'r' : 'l'; return { [k + 'ay']: p[k + 'ay'] + h }; };
export const cam = (az, d = 4.6, el = 10, at = [0, 0.8, 3.9]) => ({ at, d, az, el });
export const feetM = (R, L, actor = 'A') => ({ t: 'feet', actor, R, L });
export const kneeM = (side, label, actor = 'A') => ({ t: 'knee', actor, side, label });
export const lab = (text, x, y, z, s = 0.34, bg) => ({ t: 'label', text, x, y, z, s, bg });
export const gap = (x0, z0, x1, z1, label, y = 0.04) => ({ t: 'arrow', pts: [[x0, z0], [x1, z1]], c: '#ffffff', y, w: 0.05, label, ly: 0.22, ls: 0.3 });
export const zone = (x0, z0, x1, z1, c, label, o = 0.35) => ({ t: 'zone', x0, z0, x1, z1, c, o, label, ls: 0.34 });
export const C = { out: '#e0402a', good: '#1fa64a', blue: '#2b6cb0', gold: '#ffd23f', red: '#d63a2f' };
export const BX = 0.15;
export const Z0 = 4.6;
