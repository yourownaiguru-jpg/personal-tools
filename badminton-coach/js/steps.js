// Footstep plans: where every foot lands, and when, for each travelling step of a lesson.
//
// A travelling step moves an actor from state a to state b (the authored poses at the start and the end). The plan has N footprints:
//   - N comes from the step text where it says "Step 1 ... Step N", otherwise from the distance (one footprint per ~0.6 m);
//   - the feet alternate R, L, R ... (or L, R, L ...) starting with `lead`;
//   - the LAST footprint of each foot is exactly where that foot is in the authored end pose, and the foot starts where it is in the
//     authored start pose, so the plan joins the authored poses with no jump;
//   - the other footprints are spaced evenly along the actor's path (N-1 equal steps, then the last foot closes or lunges), with the
//     side offset of the stance (blue = right foot, orange = left foot in the viewer);
//   - each foot lands when the pelvis (whose path is the lesson timeline's) is half a stance behind the footprint, so the pelvis is
//     between the feet; the foot swings along an arc from its previous place and is then fixed in the world until it lifts again.
//     Fast steps are running-like (a short flight between plants), slow ones walking-like (both feet down for a moment).
// feetAt() turns the plan into ankle targets for the rig's two-bone leg IK (rig.js legsIK).
import { anklesWorld, LEN } from './rig.js';

const D2R = Math.PI / 180;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sst = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const shortAngle = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

export const STEP = {
  len: 0.55,       // metres between consecutive footprints when the count comes from the distance
  minDist: 0.45,   // shorter moves are shuffles, not travelling steps
  maxN: 12,
  maxRate: 5.5,    // footprints per second the count may not exceed when it comes from the distance
  landPitch: -6,   // degrees: toe-ball first, heel still up a little at touch-down
  heelDrop: 0.09,  // seconds for the heel to come down after touch-down
  stanceMax: 0.34, // metres the pelvis may get past a planted foot before that foot has to leave
  ball: 0.10,      // metres from the ankle to the ball of the foot (pivot of the heel)
};

// "Step 1", "Step 2, step 3", "Steps 2 to 6" -> the largest number, or 0 when the text does not count steps
export function textSteps(txt) {
  let n = 0;
  const re = /\bsteps?\s*(\d+)(?:\s*(?:to|-|–)\s*(\d+))?/gi;
  let m;
  while ((m = re.exec(txt || ''))) n = Math.max(n, +m[1], m[2] ? +m[2] : 0);
  return n;
}

// the foot named for step 1 in the text ("Step 1: small step with the left foot", "Step 1 (left)"), or null
export function textLead(txt) {
  const m = /\bstep\s*1\b[^.]*?\b(left|right)\b/i.exec(txt || '');
  return m ? (m[1].toLowerCase() === 'left' ? 'L' : 'R') : null;
}

// knee flexion in degrees (0 = straight) of each leg of an authored pose
export function kneeFlex(pose) {
  const ang = (a, b) => {
    const la = Math.hypot(a[0], a[1], a[2]), lb = Math.hypot(b[0], b[1], b[2]);
    return Math.acos(clamp((a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb), -1, 1)) / D2R;
  };
  return { R: ang(pose.rth, pose.rsh), L: ang(pose.lth, pose.lsh) };
}

// What a pose asks the legs to do, for the on-floor "bend" tags: { kind, feet, text, tag } or null.
export function bendOf(pose, name) {
  const fl = kneeFlex(pose);
  const hi = Math.max(fl.R, fl.L), lo = Math.min(fl.R, fl.L);
  if (hi >= 60 && lo < 45) {
    const f = fl.R >= fl.L ? 'R' : 'L';
    return { kind: 'lunge', feet: [f], tag: 'Bend ~90°', text: 'Lunge: front knee bent about 90°, right over the ankle, not past the toes.' };
  }
  if (hi >= 55 && lo >= 55) return { kind: 'land', feet: ['R', 'L'], tag: 'Land soft: bend 60-90°', text: 'Landing: toe-ball first, then heel. Knees bent 60-90°, feet shoulder width.' };
  if (name === 'split' || (pose.lift > 0.03 && lo >= 35 && hi < 55)) return { kind: 'split', feet: ['R', 'L'], tag: 'Split step: land bent', text: 'Split step: a small hop, land on the toe-balls with knees bent, feet shoulder width.' };
  return null;
}

// Where the two ankles are in the authored pose at the actor state `s` ({x, z, face, pose}): world x, z, height and the foot's yaw (degrees)
export function restFeet(s, scale = 1) {
  const A = anklesWorld(s.pose, s.face);
  return {
    R: { x: s.x + scale * A.R[0], z: s.z + scale * A.R[1], y: A.R[2], yaw: s.face + s.pose.rfy },
    L: { x: s.x + scale * A.L[0], z: s.z + scale * A.L[1], y: A.L[2], yaw: s.face + s.pose.lfy },
  };
}

// o: { a, b: actor states before and after; ts, te: when the move starts and ends; scale; n?, lead?, text?;
//      pOfT(t): the fraction of the straight path the pelvis has covered at time t, tOfP(p): the inverse; faceAt(t): the facing in degrees }
export function planStep(o) {
  const { a, b, ts, te } = o, s = o.scale || 1;
  const dx = b.x - a.x, dz = b.z - a.z, D = Math.hypot(dx, dz), ux = dx / D, uz = dz / D, dur = te - ts;
  const hf = Math.atan2(-dx, -dz) / D2R; // the facing that looks along the path
  let N = Math.round(o.n || textSteps(o.text));
  if (!N) { N = Math.round(D / STEP.len) + 1; if (D >= 0.65) N = Math.max(3, N);
    if (D >= 0.9) N = Math.max(4, N); // each foot needs at least two steps, or it has to cover the whole distance in one swing
    N = Math.min(N, Math.max(2, Math.floor(STEP.maxRate * dur)));
  }
  N = clamp(N, 2, STEP.maxN);
  const S = restFeet(a, s), E = restFeet(b, s);
  const prog = (p) => ((p.x - a.x) * ux + (p.z - a.z) * uz) / D;
  const other = (f) => (f === 'R' ? 'L' : 'R');
  const lastFoot = prog(E.R) >= prog(E.L) ? 'R' : 'L';
  const lead = o.lead || textLead(o.text) || (N % 2 === 1 ? lastFoot : other(lastFoot));
  const feetOrder = [];
  for (let j = 1; j <= N; j++) feetOrder.push((j % 2 === 1) === (lead === 'R') ? 'R' : 'L'); // odd steps are the lead foot's
  const jl = { R: 0, L: 0 };
  feetOrder.forEach((f, i) => { jl[f] = i + 1; });
  const nx = -uz, nz = ux; // sideways
  const rel = (p, base) => ({ a: (p.x - base.x) * ux + (p.z - base.z) * uz, sd: (p.x - base.x) * nx + (p.z - base.z) * nz });
  const sR = { R: rel(S.R, a), L: rel(S.L, a) }, eR = { R: rel(E.R, b), L: rel(E.L, b) };
  // How long a foot stays down: walking-like (both feet down for a moment) when slow, running-like (a short flight) when fast.
  const phi = 0.6 - 0.3 * sst(1.0, 2.8, D / (0.8 * dur));
  // Touch-downs come at an even rhythm; where the pelvis is at each of them (its path is the lesson timeline's) decides where that
  // foot lands: half a stance ahead of the pelvis, with the same sideways and along offset the stance has (it eases from the start
  // pose to the end pose). The last foot of each leg lands exactly where the authored end pose has it, so every step is joined up.
  // The last two feet land where the end pose has them, half a stance before the pelvis gets there; the others are spread evenly before.
  const c0 = phi / (N - 1), gap = Math.max(0.07, Math.min(0.12, 0.08 * dur));
  const tl2 = N > 1 ? [feetOrder[N - 2], feetOrder[N - 1]] : [];
  let tNm1 = o.tOfP(clamp(prog(E[tl2[0]]) - c0, 0.02, 0.98)), tN = o.tOfP(clamp(prog(E[tl2[1]]) - c0, 0.02, 0.98));
  const t1 = ts + 0.12 * dur;
  tNm1 = clamp(tNm1, t1 + (N - 2) * gap + (N === 2 ? 0 : 0.0), ts + 0.86 * dur);
  tN = clamp(tN, tNm1 + gap, ts + 0.95 * dur);
  const tt = (j) => (j === N ? tN : j === N - 1 ? tNm1 : t1 + (tNm1 - t1) * (j - 1) / (N - 2));
  const pp = (j) => o.pOfT(tt(j));
  const plants = feetOrder.map((f, i) => {
    const j = i + 1, last = j === jl[f];
    if (last) return { j, foot: f, x: E[f].x, z: E[f].z, y: E[f].y, yaw: E[f].yaw, last, t: tt(j) };
    const q = pp(j), half = phi * D * (pp(Math.min(N, j + 1)) - pp(Math.max(1, j - 1))) / (j === 1 || j === N ? 1 : 2);
    const lead = half;
    const oa = (sR[f].a + (eR[f].a - sR[f].a) * q) * 0.15; // the feet line up while travelling (the stagger of the stance is only kept in the first and last stance)
    const os = sR[f].sd + (eR[f].sd - sR[f].sd) * q;
    const al = D * q + lead + oa;
    const fm = o.faceAt ? o.faceAt(tt(j)) : (a.face + b.face) / 2;
    let dlt = shortAngle(fm, hf); if (dlt > 90) dlt -= 180; else if (dlt < -90) dlt += 180; // walking backwards: toes still point forward
    return { j, foot: f, x: a.x + ux * al + nx * (sR[f].sd + (eR[f].sd - sR[f].sd) * q), z: a.z + uz * al + nz * os, y: LEN.sole, yaw: fm + dlt * 0.35, last, t: tt(j) };
  });
  // lift-off times: a foot stays down for the share phi of its cycle (plant to the next plant of the same foot)
  const ev = { R: [], L: [] }, last = { R: { ...S.R, t: ts }, L: { ...S.L, t: ts } };
  const cyc = 2 * (N > 2 ? (tNm1 - t1) / (N - 2) : tN - tNm1);
  plants.forEach((p, i) => {
    let tl;
    if (i >= 2) tl = plants[i - 2].t + phi * (p.t - plants[i - 2].t); // stays down for the share phi of its cycle
    else tl = p.t - (1 - phi) * (i + 2 < N ? plants[i + 2].t - p.t : cyc);
    if (i === 1) tl = Math.max(tl, plants[0].t + 0.03);
    const from = last[p.foot];
    tl = Math.min(tl, o.tOfP(clamp(prog(from) + STEP.stanceMax / D, 0, 1))); // leave the floor before the pelvis is a leg's length past the foot
    tl = clamp(Math.max(tl, ts, from.t + 0.04), -1e9, p.t - 0.07);
    const dist = Math.hypot(p.x - from.x, p.z - from.z);
    ev[p.foot].push({ j: p.j, tl, tp: p.t, from: { x: from.x, z: from.z, y: from.y, yaw: from.yaw }, to: { x: p.x, z: p.z, y: p.y, yaw: p.yaw }, hmax: 0.05 + 0.09 * clamp(dist / 0.9, 0, 1) });
    last[p.foot] = { x: p.x, z: p.z, y: p.y, yaw: p.yaw, t: p.t };
  });
  const tLast = plants[N - 1].t;
  const amp = 0.03 + 0.03 * clamp((D / (N - 1) - 0.3) / 0.6, 0, 1);
  return { N, lead, D, ts, te, dur, phi, S, E, plants, ev, amp, lift0: a.pose.lift || 0, heel: clamp(0.7 * (te - tLast), 0.03, STEP.heelDrop), hf };
}

// Ankle targets at time t. Fills out = { R: {x, z, y, yaw, pitch}, L: {...}, dip, poleK }; y is the ankle's height above the floor.
export function feetAt(plan, t, out) {
  out.dip = dipAt(plan, t);
  const w = sst(plan.ts, plan.ts + 0.1 * plan.dur, t) * (1 - sst(plan.te - 0.12 * plan.dur, plan.te, t));
  out.poleK = 0.03 * w;
  for (const f of ['R', 'L']) {
    const o = out[f] || (out[f] = {}), evs = plan.ev[f];
    let x = plan.S[f].x, z = plan.S[f].z, yaw = plan.S[f].yaw, pitch = 0, lift = 0, tPlant = -1e9, yb = plan.S[f].y + plan.lift0 * (1 - sst(plan.ts, plan.ts + 0.15 * plan.dur, t)); // a step that starts from a hop first lands
    for (const e of evs) {
      if (t < e.tl) break;
      if (t >= e.tp) { x = e.to.x; z = e.to.z; yaw = e.to.yaw; yb = e.to.y; pitch = 0; lift = 0; tPlant = e.tp; continue; }
      const u = (t - e.tl) / (e.tp - e.tl), k = u * u * (3 - 2 * u);
      x = e.from.x + (e.to.x - e.from.x) * k; z = e.from.z + (e.to.z - e.from.z) * k;
      yaw = e.from.yaw + shortAngle(e.from.yaw, e.to.yaw) * k;
      yb = (e === evs[0] ? yb : e.from.y) + (e.to.y - (e === evs[0] ? yb : e.from.y)) * k;
      const sn = Math.sin(Math.PI * u);
      lift = e.hmax * sn * sn;
      // heel comes up as the foot leaves, then the toe points down a little as it comes in: toe-ball first
      pitch = -(-STEP.landPitch + (24 + STEP.landPitch) * (1 - sst(0.15, 0.75, u))) * sst(0, 0.2, u);
      tPlant = -1e9;
      break;
    }
    if (tPlant > -1e8) pitch = STEP.landPitch * (1 - sst(0, plan.heel, t - tPlant));
    o.x = x; o.z = z; o.yaw = yaw; o.pitch = pitch;
    o.y = yb + STEP.ball * Math.sin(Math.abs(pitch) * D2R) + lift;
  }
  return out;
}

// How far the knees sink after each touch-down (m): a soft bump between one landing and the next, gone at both ends of the step
function dipAt(plan, t) {
  const P = plan.plants;
  let d = 0;
  for (let i = 0; i < P.length; i++) {
    const t0 = P[i].t, t1 = i + 1 < P.length ? P[i + 1].t : Math.min(plan.te, t0 + (P.length > 1 ? t0 - P[i - 1].t : 0.3));
    if (t >= t0 && t < t1) { const x = (t - t0) / (t1 - t0), sn = Math.sin(Math.PI * x); d = sn * sn; break; }
  }
  const w = sst(plan.ts, plan.ts + 0.12 * plan.dur, t) * (1 - sst(plan.te - 0.14 * plan.dur, plan.te, t));
  return plan.amp * d * w;
}
