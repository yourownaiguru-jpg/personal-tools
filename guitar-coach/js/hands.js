// Articulated hands for the guitar: a palm, four fingers with three bones each, and a thumb with two.
// The fingertip is the thing we know (it must sit on a string, just behind a fret). Each finger is solved so that the fingertip reaches
// its target: the last bone points the way the pad should press, the first two bones are a two-bone solver whose knuckle bulges away from the palm.
// All positions are in the child's TORSO space (the same space the arms are posed in).
/* global THREE */
import { limbMesh, setLimb, ellipsoid, ball, mat } from './rig.js';
import { makeLabel } from './world.js';
import { FINGER_COLOR } from './guitar.js';
const T = THREE;

const FLEN = [[0.033, 0.022, 0.019], [0.036, 0.024, 0.02], [0.033, 0.022, 0.018], [0.027, 0.018, 0.016]];
const OFFT = [0.0285, 0.0095, -0.0095, -0.0285];   // knuckle positions across the palm, from the thumb side
const OFFY = [0.003, 0.006, 0.002, -0.006];
export const PALM = 0.062, THUMB_LEN = [0.04, 0.034];

const _v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const tmp = { a: _v(), b: _v(), c: _v(), d: _v(), n: _v(), e: _v() };

// two bones a -> knee -> end. The end is pulled in (or out) if it is out of reach. pole: the way the knee bulges.
export function ik2(a, end, L1, L2, pole, knee) {
  const d = tmp.a.copy(end).sub(a);
  let D = d.length();
  const lo = Math.abs(L1 - L2) + 0.0005, hi = L1 + L2 - 0.0003;
  if (D < 1e-6) { d.set(0, 1, 0); D = 1e-6; }
  d.multiplyScalar(1 / D);
  const Dc = Math.min(hi, Math.max(lo, D));
  const x = (L1 * L1 - L2 * L2 + Dc * Dc) / (2 * Dc);
  const h = Math.sqrt(Math.max(0, L1 * L1 - x * x));
  const n = tmp.n.copy(pole).addScaledVector(d, -pole.dot(d));
  if (n.lengthSq() < 1e-10) n.set(0, 0, 1).addScaledVector(d, -d.z);
  if (n.lengthSq() < 1e-10) n.set(1, 0, 0);
  n.normalize();
  knee.copy(a).addScaledVector(d, x).addScaledVector(n, h);
  end.copy(a).addScaledVector(d, Dc);
  return D - Dc; // > 0: the target was out of reach by this much
}

// build one hand. side: +1 right hand, -1 left hand.
export function makeHandRig(skin, side, size = 1) {
  const g = new T.Group();
  const m = mat(skin, 0.55);
  const nail = mat(new T.Color(skin).multiplyScalar(1.12), 0.4);
  const rig = { group: g, side, size, fingers: [], err: 0 };
  rig.palm = ellipsoid(0.037 * size, 0.034 * size, 0.0125 * size, m, 18, 12); g.add(rig.palm);
  rig.back = ellipsoid(0.03 * size, 0.026 * size, 0.012 * size, m, 12, 8); g.add(rig.back);
  const rad = [0.0078, 0.0071, 0.0066];
  for (let i = 0; i < 4; i++) {
    const f = { segs: [], joints: [], tip: null, label: null, p: [_v(), _v(), _v(), _v()] };
    for (let k = 0; k < 3; k++) {
      const s = limbMesh(rad[k + 1] ? rad[k + 1] * size * (1 - i * 0.012) : 0.006 * size, m, rad[k] * size * (1 - i * 0.012));
      g.add(s); f.segs.push(s);
      const b = ball((rad[k] * 1.04) * size * (1 - i * 0.012), m, 10, 8); g.add(b); f.joints.push(b);
    }
    f.tip = ball(0.0066 * size * (1 - i * 0.012), m, 10, 8); g.add(f.tip);
    f.nail = ellipsoid(0.0048 * size, 0.0058 * size, 0.0016 * size, nail, 8, 6); g.add(f.nail);
    rig.fingers.push(f);
  }
  rig.thumb = { segs: [limbMesh(0.0085 * size, m, 0.0102 * size), limbMesh(0.0078 * size, m, 0.0089 * size)], joints: [ball(0.0106 * size, m, 10, 8), ball(0.0092 * size, m, 10, 8)], tip: ball(0.0082 * size, m, 10, 8), p: [_v(), _v(), _v()] };
  for (const o of [...rig.thumb.segs, ...rig.thumb.joints, rig.thumb.tip]) g.add(o);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return rig;
}

// number badges floating at the fingertips (left hand: 1 2 3 4 and T)
export function addFingerLabels(rig, names) {
  rig.labels = [];
  names.forEach((nm, i) => {
    const key = nm.toUpperCase();
    const lab = makeLabel(nm, { size: 0.026, bg: FINGER_COLOR[key] || '#2f7de1' });
    lab.visible = false; lab.renderOrder = 30;
    rig.group.add(lab); rig.labels.push(lab);
  });
}

const dirAt = (ey, n, th, out) => out.copy(ey).multiplyScalar(Math.cos(th)).addScaledVector(n, Math.sin(th));

// Pose a hand.
// H: { wrist, ey (finger direction), n (palm normal), tips: [V3|null x4], used: [bool x4] (fingers the shape uses: only these get a badge),
//      dist: V3 (way the pads press), thumbTip: V3|null, curl, labelDir, showLabels }
export function poseHand(rig, H) {
  const size = rig.size, ey = H.ey, n = H.n, side = rig.side;
  const t = (side > 0 ? tmp.b.copy(ey).cross(n) : tmp.b.copy(n).cross(ey)).normalize().clone(); // thumb side
  const C = H.wrist.clone().addScaledVector(ey, PALM * size);
  const zax = new T.Vector3().crossVectors(t, ey).normalize();
  const basis = new T.Matrix4().makeBasis(t, ey, zax);
  const q = new T.Quaternion().setFromRotationMatrix(basis);
  rig.palm.quaternion.copy(q); rig.palm.position.copy(H.wrist).addScaledVector(ey, PALM * 0.62 * size);
  rig.back.quaternion.copy(q); rig.back.position.copy(H.wrist).addScaledVector(ey, PALM * 0.12 * size);
  const pole = tmp.c.copy(n).multiplyScalar(-1);
  let err = 0;
  for (let i = 0; i < 4; i++) {
    const f = rig.fingers[i], L = FLEN[i].map((v) => v * size);
    const mcp = f.p[0].copy(C).addScaledVector(t, OFFT[i] * size).addScaledVector(ey, OFFY[i] * size);
    let tip = H.tips[i];
    const D3 = H.dist ? tmp.d.copy(H.dist) : tmp.d.copy(n).multiplyScalar(0.8).addScaledVector(ey, 0.3);
    D3.normalize();
    let dip, tipPos;
    if (tip) {
      dip = tmp.e.copy(tip).addScaledVector(D3, -L[2]);
      const knee = f.p[1];
      err += ik2(mcp, dip, L[0], L[1], pole, knee);
      tipPos = f.p[3].copy(dip).addScaledVector(D3, L[2]);
      f.p[2].copy(dip);
    } else {
      // relaxed: gently curled bones in the plane of the finger direction and the palm normal
      const c = H.curl ?? 0.6;
      const d1 = dirAt(ey, n, 0.25 + 0.6 * c, new T.Vector3()), d2 = dirAt(ey, n, 0.5 + 1.0 * c, new T.Vector3()), d3 = dirAt(ey, n, 0.7 + 1.2 * c, new T.Vector3());
      f.p[1].copy(mcp).addScaledVector(d1, L[0]); f.p[2].copy(f.p[1]).addScaledVector(d2, L[1]); f.p[3].copy(f.p[2]).addScaledVector(d3, L[2]);
    }
    for (let k = 0; k < 3; k++) { setLimb(f.segs[k], f.p[k], f.p[k + 1]); f.joints[k].position.copy(f.p[k]); }
    f.tip.position.copy(f.p[3]);
    f.nail.position.copy(f.p[3]).addScaledVector(zax, 0).addScaledVector(pole, 0.0036 * size);
    f.nail.quaternion.copy(q);
    if (rig.labels) {
      const lab = rig.labels[i];
      // only a finger that the shape uses gets a number; a relaxed or hovering finger has none
      lab.visible = !!H.showLabels && !!tip && (H.used ? !!H.used[i] : true);
      if (lab.visible) lab.position.copy(f.p[3]).addScaledVector(H.labelDir || pole, 0.02);
    }
  }
  // Fingers on neighbouring strings at the same fret are closer together than a badge is wide, so the badges would cover each other
  // (Em: 3 hidden under 2). Push overlapping badges apart along H.labelSpread (across the strings), keeping them in string order.
  if (rig.labels && H.labelSpread) {
    const ax = H.labelSpread, gap = H.labelGap || 0.025;
    const vis = rig.labels.slice(0, 4).map((lab, i) => ({ lab, i, k: rig.fingers[i].p[3].dot(ax) })).filter((o) => o.lab.visible);
    for (let it = 0; it < 12; it++) {
      for (let a = 0; a < vis.length; a++) for (let b = a + 1; b < vis.length; b++) {
        const A = vis[a], B = vis[b], d = A.lab.position.distanceTo(B.lab.position);
        if (d >= gap) continue;
        const s = (B.k > A.k + 1e-6 || (Math.abs(B.k - A.k) <= 1e-6 && B.i > A.i)) ? 1 : -1, push = (gap - d) / 2 + 1e-4;
        B.lab.position.addScaledVector(ax, s * push); A.lab.position.addScaledVector(ax, -s * push);
      }
    }
  }
  // thumb: two bones from the base of the palm to a target pad
  const th = rig.thumb, TL = THUMB_LEN.map((v) => v * size);
  const base = th.p[0].copy(C).addScaledVector(ey, -0.022 * size).addScaledVector(t, 0.026 * size);
  let target = H.thumbTip;
  if (!target) target = tmp.a.copy(C).addScaledVector(ey, 0.045 * size).addScaledVector(t, 0.03 * size).addScaledVector(n, 0.012 * size);
  const tpos = tmp.e.copy(target);
  rig.errT = ik2(base, tpos, TL[0], TL[1], pole.clone().addScaledVector(t, 0.8), th.p[1]);
  th.p[2].copy(tpos);
  setLimb(th.segs[0], th.p[0], th.p[1]); setLimb(th.segs[1], th.p[1], th.p[2]);
  th.joints[0].position.copy(th.p[0]); th.joints[1].position.copy(th.p[1]); th.tip.position.copy(th.p[2]);
  if (rig.labels && rig.labels[4]) {
    // The thumb sits behind the neck, so its badge is shown only where the thumb is the topic (the fretting-hand lesson).
    const lab = rig.labels[4]; lab.visible = !!H.showLabels && !!H.thumbTip && H.showThumb !== false;
    // behind the neck and a little below its edge, so from the front the T never sits on finger 1's number
    if (lab.visible) { lab.position.copy(th.p[2]).addScaledVector(H.thumbLabelDir || pole, 0.032); lab.position.y -= 0.038; }
  }
  rig.err = err;
}

// arm solver in torso space: shoulder -> elbow -> wrist. Returns directions for the rig's pose arrays and how far the wrist was out of reach.
export function solveArm(shoulder, wrist, upper, fore, pole) {
  const w = wrist.clone(), elbow = new T.Vector3();
  const err = ik2(shoulder, w, upper, fore, pole, elbow);
  return { elbow, wrist: w, u: elbow.clone().sub(shoulder).normalize().toArray(), f: w.clone().sub(elbow).normalize().toArray(), err };
}
