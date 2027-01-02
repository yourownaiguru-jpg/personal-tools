// Two ways to make one step of a lesson move properly instead of sliding from one pose to the next. Both are written on the player in the step:
//   jump: { h, load, air, hit, land, ... }   a whole jump: knees bend, push off the toes, fly, land toes first, knees soak it up, stand in the step's pose
//   via:  [{ at: 0.5, pose }]                 moments the arms (and the racket or bat) pass through on the way, at a fraction of the step
// A change of stance on the spot needs nothing: planFeet moves one foot after the other, so the feet step instead of sliding.
// This file is the same in every sports coach. All heights are in metres before the actor's scale.
//
// jump options  h: how high the hips rise after take-off. off / land: 'both' | 'R' | 'L', the foot or feet that push and that land first.
//   load, air, land: poses (only what differs is needed); hit: the pose at the top when something is hit there, hitAt: when (0..1 of the flight, default 0.5)
//   dip / soak: how far the hips sink before and after; stiff: true shows the mistake: straight knees and flat feet on landing
//   The ball or shuttle of that step can use t: 'hit' (the moment of the hit), 'off' (take-off) or 'down' (touch-down).
/* global THREE */
import { BODY, bones } from './moves.js';
import { Track, packState, unpackPose, NCH } from './timeline.js';
import { resolvePose } from './viewer.js';

const T = THREE, D2R = Math.PI / 180, G = 9.8, TOE = 0.1;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u;
const ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const mixV = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
// ankles of a pose seen from the hips, and the way each knee points
export const legOf = (p, f) => { if ('rax' in p) return { at: [p[f + 'ax'], p[f + 'ay'], p[f + 'az']], knee: null }; const a = unit(p[f + 'th']), b = unit(p[f + 'sh']), sd = f === 'r' ? 1 : -1, e = a.map((x, i) => x * BODY.thigh + b[i] * BODY.shin), l2 = e[0] ** 2 + e[1] ** 2 + e[2] ** 2, k = (a[0] * e[0] + a[1] * e[1] + a[2] * e[2]) / l2, n = a.map((x, i) => x - k * e[i]); return { at: [sd * BODY.hipW + e[0], e[1], e[2]], knee: Math.hypot(...n) > 0.03 ? unit(n) : [sd * 0.15, 0, -1] }; };
const hermite = (u, a, b, va, vb) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * va + (3 * u2 - 2 * u3) * b + (u3 - u2) * vb; };

// The clock of a jump in real seconds; the step's own dur stretches it evenly, so a slow replay is true slow motion.
export function jumpClock(j) {
  const h = j.h ?? 0.2, v = Math.sqrt(2 * G * h), dip = j.dip ?? clamp(0.1 + h * 0.5, 0.08, 0.2), soak = j.stiff ? 0.03 : j.soak ?? clamp(0.11 + h * 0.4, 0.1, 0.19);
  const a = j.loadTime ?? 0.34, b = a + clamp(2.1 * (dip + 0.06) / v, 0.1, 0.3), c = b + 2 * v / G, d = c + (j.stiff ? 0.05 : clamp(2.1 * (soak + 0.04) / v, 0.12, 0.3)), e = d + (j.rise ?? 0.38);
  return { h, v, dip, soak, a, b, c, d, e, hit: b + (c - b) * (j.hitAt ?? 0.5) };
}
export const jumpTime = (j, what) => { const k = jumpClock(j); return (what === 'off' ? k.b : what === 'down' ? k.c : k.hit) / k.e; };

const full = (spec, base) => { if (!spec) return base; if (typeof spec === 'string' || Array.isArray(spec)) return resolvePose(spec); return { ...base, ...spec }; };

// S0, S1: the actor's state before and after the step ({ x, z, face, pose }); returns at(u) with u = 0..1 of the step
export function planJump(j, S0, S1, scale = 1, over = null) {
  const k = jumpClock(j), off = j.off || 'both', first = j.land || 'both', P0 = S0.pose, P1 = S1.pose;
  const racket = 'rr' in P0;
  const swing = racket || S0.hold ? {} : { ru: [0.3, -0.8, 0.5], rf: [0.1, -0.8, 0.3], lu: [-0.3, -0.8, 0.5], lf: [-0.1, -0.8, 0.3] };
  const load = full(j.load, { ...P0, ...swing, lean: (P0.lean || 0) + 14 }), air = full(j.air || j.hit, P0), hit = j.hit && full(j.hit, air), down = full(j.pose, { ...P1, lean: (P1.lean || 0) + (j.stiff ? -6 : 9) });
  const face0 = S0.face, face1 = S0.face + ((((S1.face - S0.face) % 360) + 540) % 360 - 180);
  const key = (t, pose, f) => ({ t, v: packState({ x: 0, z: 0, face: f, pose }) });
  const keys = [key(0, P0, face0), key(k.a, load, mix(face0, face1, j.turn ?? 0.3))];
  const tool = (p, o) => ({ ...p, rr: o.rr, rn: o.rn });
  if (hit) {
    if (j.air) keys.push(key(Math.min(k.b + (k.hit - k.b) * 0.35, k.hit - 0.17), air, mix(face0, face1, 0.5)));
    if (over && over.before) keys.push(key(k.hit - 0.06, tool(hit, over.before), face1));
    keys.push(key(k.hit, over ? tool(hit, over) : hit, face1));
    if (over && over.after) keys.push(key(k.hit + 0.06, tool(hit, over.after), face1));
  } else keys.push(key(mix(k.b, k.c, 0.5), air, mix(face0, face1, 0.6)));
  keys.push(key(k.d, down, face1), key(k.e, P1, face1));
  const track = new Track(keys.map((x) => x.t), keys.map((x) => x.v)), buf = new Float64Array(NCH);

  // where the feet stand before and after, in the world
  const spot = (S, f) => { const L = legOf(S.pose, f).at, o = legOf(S.pose, f === 'r' ? 'l' : 'r').at, F = S.face + hipTurn(S.pose), c = Math.cos(F * D2R), s = Math.sin(F * D2R); return { x: S.x + scale * (L[0] * c + L[2] * s), z: S.z + scale * (-L[0] * s + L[2] * c), y: L[1] - Math.min(L[1], o[1]), yaw: F + (S.pose[f + 'fy'] || 0) }; };
  const A = { r: spot(S0, 'r'), l: spot(S0, 'l') }, B = { r: spot(S1, 'r'), l: spot(S1, 'l') }, airLeg = { r: legOf(hit || air, 'r'), l: legOf(hit || air, 'l') };
  const own = { r: [legOf(P0, 'r').knee, legOf(P1, 'r').knee], l: [legOf(P0, 'l').knee, legOf(P1, 'l').knee] };
  const H = (S) => BODY.sole - Math.min(legOf(S.pose, 'r').at[1], legOf(S.pose, 'l').at[1]) + (S.pose.lift || 0), H0 = H(S0), H1 = H(S1);
  const tall = (sp, S, only) => Math.min(...['r', 'l'].filter((f) => only === 'both' || only.toLowerCase() === f).map((f) => { const hx = (f === 'r' ? 1 : -1) * BODY.hipW, c = Math.cos(S.face * D2R), s = Math.sin(S.face * D2R), dx = (sp[f].x - S.x) / scale, dz = (sp[f].z - S.z) / scale; return BODY.sole + TOE * Math.sin(38 * D2R) + Math.sqrt(Math.max(0.12, 0.632 ** 2 - (dx * c - dz * s - hx) ** 2 - (dx * s + dz * c) ** 2)); }));
  const up = Math.max(tall(A, S0, off), H0), dn = Math.max(tall(B, S1, first), H1 - 0.02), low = Math.min(H0, up) - k.dip, deep = Math.min(H1, dn) - k.soak;
  // take-off and landing height can differ a little (wide or narrow feet): the flight joins them
  const T1 = k.c - k.b, v0 = (dn - up) / T1 + G * T1 / 2, v1 = v0 - G * T1, D = Math.hypot(S1.x - S0.x, S1.z - S0.z);
  const height = (t) => (t < k.a ? mix(H0, low, ss(0, k.a, t)) : t < k.b ? hermite((t - k.a) / (k.b - k.a), low, up, 0, v0 * (k.b - k.a))
    : t < k.c ? up + v0 * (t - k.b) - G * (t - k.b) ** 2 / 2 : t < k.d ? hermite((t - k.c) / (k.d - k.c), dn, deep, v1 * (k.d - k.c), 0) : mix(deep, H1, ss(k.d, k.e, t)));
  const t0 = j.run ? 0 : k.a, t3 = j.runOut ? k.e : k.d, acc = k.b - t0, dec = t3 - k.c, sp = 1 / (acc / 2 + (k.c - k.b) + dec / 2 || 1); // the hips' way over the floor: pushes off, flies at a steady speed, brakes
  const along = (t) => (t <= t0 ? 0 : t < k.b ? sp * (t - t0) ** 2 / (2 * acc) : t < k.c ? sp * (acc / 2 + t - k.b) : t < t3 ? 1 - sp * (t3 - t) ** 2 / (2 * dec) : 1);
  const mid = hit ? k.hit : mix(k.b, k.c, 0.5), leaves = (f) => (off === 'both' || off.toLowerCase() === f ? k.b : k.a * 0.5), lands = (f) => (first === 'both' || first.toLowerCase() === f ? k.c : mix(k.d, k.e, 0.55));

  return {
    clock: k, dur: k.e,
    at(u) {
      const t = clamp(u, 0, 1) * k.e; track.eval(t, buf);
      const pose = { ...P0, ...unpackPose(buf) }, face = buf[2], w = along(t), x = mix(S0.x, S1.x, w), z = mix(S0.z, S1.z, w), h = height(t), c = Math.cos(face * D2R), s = Math.sin(face * D2R), pitch = {}, legs = {};
      for (const f of ['r', 'l']) {
        const sd = f === 'r' ? 1 : -1, tl = leaves(f), td = lands(f), g = t < tl ? A[f] : t >= td ? B[f] : null;
        const local = (q, y) => { const dx = (q.x - x) / scale, dz = (q.z - z) / scale; return [dx * c - dz * s, y - h, dx * s + dz * c]; };
        // heel: up as the foot pushes, toes reach down in the air, heel comes down after the toes
        const push = tl === k.b ? 38 * ss(k.a + 0.25 * (k.b - k.a), k.b, t) : 20 * ss(0, tl, t), touch = j.stiff ? -14 : 24, heel = t < tl ? push : t < td ? (t < mid ? mix(tl === k.b ? 38 : 20, 26, ss(tl, mid, t)) : mix(26, touch, ss(mid, td, t))) : touch * (1 - ss(td, td + (j.stiff ? 0.03 : 0.1), t));
        pitch[f.toUpperCase()] = -heel;
        const lift = TOE * Math.sin(Math.abs(heel) * D2R) * (heel > 0 ? 1 : 0.4);
        let p, yaw;
        if (g) { p = local(g, BODY.sole + g.y + lift); yaw = g.yaw - face; }
        else {
          const q = airLeg[f].at, a = local(A[f], BODY.sole + A[f].y + lift), b = local(B[f], BODY.sole + B[f].y + lift);
          p = t < mid ? mixV(a, q, ss(tl, mid, t)) : mixV(q, b, ss(mid, td, t)); if (p[1] + h < BODY.sole + 0.012) p[1] = BODY.sole + 0.012 - h;
          yaw = mix(A[f].yaw, B[f].yaw, ss(tl, td, t)) - face;
        }
        // knees bend the way the toes point
        const toes = [-Math.sin(yaw * D2R) + sd * 0.14, 0, -Math.cos(yaw * D2R)], wa = ss(0, k.a * 0.7, t) * (1 - ss(k.d, k.e, t)), still = t < k.b ? own[f][0] : own[f][1], inAir = ss(tl, mid, t) * (1 - ss(mid, td, t));
        const pole = mixV(mixV(still, toes, wa), airLeg[f].knee, inAir), b = bones([sd * BODY.hipW, 0, 0], p, BODY.thigh, BODY.shin, pole);
        pose[f + 'th'] = b.first; pose[f + 'sh'] = b.second; pose[f + 'fy'] = yaw; legs[f] = b.end[1];
      }
      pose.lift = h - BODY.sole + Math.min(legs.r, legs.l); // the rig stands the lower ankle on the floor: this is how far above it really is
      return { x, z, face, pose, pitch, air: t > k.b && t < k.c, t };
    },
  };
}

// arms, back and racket through the moments of `via`; the legs stay with the lesson's own timeline
const ARMS = ['lean', 'twist', 'tilt', 'hp', 'ru', 'rf', 'lu', 'lf', 'gr', 'gl', 'gp'], TOOL = ['rr', 'rn'];
export function planVia(via, S0, S1, dur, handoff, early = 0) { // handoff: the racket's place at the moment its own snap takes over, `early` seconds before the end
  const keys = [[0, S0.pose], ...via.map((x) => [x.at * dur, full(x.pose, S0.pose)])], pk = (p) => packState({ x: 0, z: 0, face: 0, pose: p });
  const mk = (ks) => new Track(ks.map((x) => x[0]), ks.map((x) => pk(x[1]))), arm = mk([...keys, [dur, S1.pose]]), te = dur - early, tool = handoff && mk([...keys.filter((x) => x[0] < te - 0.02), [te, { ...S1.pose, ...handoff }]]), b = new Float64Array(NCH);
  return (t) => { const o = {}; arm.eval(t, b); let p = unpackPose(b); for (const k of ARMS) if (k in p) o[k] = p[k]; if (tool && t < te) { tool.eval(t, b); p = unpackPose(b); for (const k of TOOL) if (k in p) o[k] = p[k]; } return o; };
}

// A change of stance: the foot that has further to go steps first, then the other one; a foot that stays put stays put. null when nothing has to move.
// a pose can turn the hips away from the chest: pel in one rig, hy in the one that is posed by its ankles
export const hipTurn = (p) => ('rax' in p ? p.hy : p.pel) || 0;
export const stands = (S, scale) => {
  const A = { r: legOf(S.pose, 'r').at, l: legOf(S.pose, 'l').at }, lo = Math.min(A.r[1], A.l[1]), F = S.face + hipTurn(S.pose), c = Math.cos(F * D2R), s = Math.sin(F * D2R), o = {};
  for (const f of ['r', 'l']) o[f] = { x: S.x + scale * (A[f][0] * c + A[f][2] * s), z: S.z + scale * (-A[f][0] * s + A[f][2] * c), y: A[f][1] - lo + (S.pose.lift || 0), yaw: F + (S.pose[f + 'fy'] || 0) };
  return o;
};
export function planFeet(S0, S1, scale = 1) {
  if ('rax' in S0.pose || Math.hypot(S1.x - S0.x, S1.z - S0.z) >= 0.45) return null;
  const A = stands(S0, scale), B = stands(S1, scale); if ([A.r.y, A.l.y, B.r.y, B.l.y].some((y) => y > 0.05)) return null; // kicks and one-leg poses keep their own way
  const far = (f) => Math.hypot(B[f].x - A[f].x, B[f].z - A[f].z), way = (f) => Math.max(far(f), Math.abs(turnTo(A[f].yaw, B[f].yaw)) / 200), go = ['r', 'l'].filter((f) => way(f) > 0.035).sort((a, b) => far(b) - far(a)); if (!go.length) return null;
  const when = go.length === 1 ? { [go[0]]: [0.08, 0.82] } : { [go[0]]: [0.02, 0.56], [go[1]]: [0.44, 0.97] };
  return (u, st) => { // st: the state the lesson's timeline gives; only its legs are replaced
    const p = { ...st.pose }, L = { r: legOf(p, 'r'), l: legOf(p, 'l') }, h = BODY.sole - Math.min(L.r.at[1], L.l.at[1]) + (p.lift || 0), F = st.face + hipTurn(p), c = Math.cos(F * D2R), s = Math.sin(F * D2R), pitch = {}, tgt = {};
    let H = h;
    for (const f of ['r', 'l']) {
      const w = when[f], q = w ? clamp((u - w[0]) / (w[1] - w[0]), 0, 1) : 0, k = q * q * (3 - 2 * q), up = Math.sin(Math.PI * q) ** 2, x = mix(A[f].x, B[f].x, k), z = mix(A[f].z, B[f].z, k), yaw = A[f].yaw + turnTo(A[f].yaw, B[f].yaw) * k, heel = 16 * up + 10 * Math.sin(Math.PI * clamp(q * 1.6, 0, 1));
      pitch[f.toUpperCase()] = -heel;
      const dx = (x - st.x) / scale, dz = (z - st.z) / scale; tgt[f] = { p: [dx * c - dz * s, BODY.sole + mix(A[f].y, B[f].y, ss(0, 1, u)) + (0.02 + 0.12 * Math.min(0.5, far(f))) * up + TOE * Math.sin(heel * D2R) * 0.8, dx * s + dz * c], yaw: yaw - F };
      const hx = (f === 'r' ? 1 : -1) * BODY.hipW; H = Math.min(H, tgt[f].p[1] + Math.sqrt(Math.max(0.1, 0.637 ** 2 - (tgt[f].p[0] - hx) ** 2 - tgt[f].p[2] ** 2)) + (up > 0.3 ? 0.06 : 0));
    }
    let low = 9;
    for (const f of ['r', 'l']) { const sd = f === 'r' ? 1 : -1, b = bones([sd * BODY.hipW, 0, 0], [tgt[f].p[0], tgt[f].p[1] - H, tgt[f].p[2]], BODY.thigh, BODY.shin, L[f].knee); p[f + 'th'] = b.first; p[f + 'sh'] = b.second; p[f + 'fy'] = tgt[f].yaw; low = Math.min(low, b.end[1]); }
    p.lift = H - BODY.sole + low;
    return { pose: p, pitch };
  };
}
export const turnTo = (a, b) => ((((b - a) % 360) + 540) % 360) - 180;
