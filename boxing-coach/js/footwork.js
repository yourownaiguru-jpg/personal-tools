// Footwork taught one foot at a time. A lesson step with walk: { who, legs, ... } plays a trip: out to a corner, the shot, and home again.
//   legs: [{ tag: 'Go', to: { x, z, face, pose }, feet: [{ f: 'R', say: 'small step', u: 0.5 }, ...], rest: 0.3 }, { tag: 'Hit', jump: {...see motion.js}, to, say: {...} }, ...]
//     f: which foot moves ('R' or 'L', the player's own right and left); the order of the list is the order on the floor, and the number shown
//     u: how far that foot goes towards its place in the pose `to` (0..1); the last step of each foot always goes all the way. at: [x, z] puts it somewhere else
//     heel: true lands on the heel first (a lunge); otherwise the ball of the foot lands first. big: true gives the step a little more time
// The trip is shown slowly first, stopping after every landing, then at half speed, then at real speed. The body follows the feet:
// a foot that is down never moves, the hips travel between the two feet, and two-bone IK bends the knees.
// This file is the same in every sports coach. All lengths are metres before the actor's scale.
import { BODY, bones } from './moves.js';
import { stands, hipTurn, turnTo, legOf, planJump, jumpClock } from './motion.js';
import { Track, packState, unpackPose, NCH } from './timeline.js';

const D2R = Math.PI / 180, REACH = BODY.thigh + BODY.shin - 0.004, LAND = 0.84; // LAND: when in its turn a foot touches down; the rest of the turn it settles flat
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u;
const ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const other = (f) => (f === 'R' ? 'L' : 'R'), low = (f) => f.toLowerCase();
export const footName = (f) => (f === 'R' ? 'RIGHT' : f === 'L' ? 'LEFT' : 'BOTH');

// One leg of a trip: from the state S0 to the state S1 on the feet listed. at(p): p = 0..n, whole numbers are the moments after each landing.
export function planLeg(leg, S0, S1, scale = 1) {
  const A = stands(S0, scale), B = stands(S1, scale), n = leg.feet.length, now = { R: { ...A.r }, L: { ...A.l } }, last = {};
  leg.feet.forEach((s, i) => { last[s.f] = i; });
  const steps = leg.feet.map((s, i) => {
    const f = s.f, from = now[f], a = A[low(f)], b = B[low(f)], u = last[f] === i ? 1 : s.u ?? 0.5;
    const to = { x: mix(a.x, b.x, u), z: mix(a.z, b.z, u), y: last[f] === i ? b.y : 0, yaw: a.yaw + turnTo(a.yaw, b.yaw) * (last[f] === i ? 1 : s.turn ?? Math.max(u, 0.6)) };
    if (last[f] !== i && s.at) [to.x, to.z] = s.at;
    // the way of a foot that would brush the standing leg bends round it
    const st = now[other(f)], dx = to.x - from.x, dz = to.z - from.z, D = Math.hypot(dx, dz) || 1e-6, k = clamp(((st.x - from.x) * dx + (st.z - from.z) * dz) / (D * D), 0, 1);
    let nx = from.x + dx * k - st.x, nz = from.z + dz * k - st.z, gap = Math.hypot(nx, nz); if (gap < 0.01) { nx = -dz / D; nz = dx / D; gap = 0.01; } else { nx /= gap; nz /= gap; }
    const round = k > 0.02 && k < 0.98 ? Math.max(0, 0.19 * scale - gap) : 0;
    now[f] = to;
    return { ...s, i: i + 1, from, to, D, out: [nx * round, nz * round], hmax: (0.045 + 0.07 * clamp(D / 1.2, 0, 1)) * scale, R: { ...now.R }, L: { ...now.L } };
  });
  const spin = {}; for (const f of ['R', 'L']) if (last[f] === undefined) { const a = A[low(f)], b = B[low(f)]; spin[f] = { by: turnTo(a.yaw, b.yaw), y: b.y - a.y }; b.x = a.x; b.z = a.z; } // a foot that is not in the list stays where it is; it can only turn on the spot
  // where the hips are after each landing: between the feet, moving from the balance of the first pose to that of the last
  const mid = (q) => [(q.R.x + q.L.x) / 2, (q.R.z + q.L.z) / 2], ma = mid({ R: A.r, L: A.l }), mb = mid({ R: B.r, L: B.l }), oa = [S0.x - ma[0], S0.z - ma[1]], ob = [S1.x - mb[0], S1.z - mb[1]];
  const P = [[S0.x, S0.z], ...steps.map((s, i) => { const u = (i + 1) / n, m = mid(s), w = 0.1 * (i + 1 < n ? 1 : 0); return i + 1 === n ? [S1.x, S1.z] : [m[0] + mix(oa[0], ob[0], u) * 0.6 + (s.to.x - m[0]) * w, m[1] + mix(oa[1], ob[1], u) * 0.6 + (s.to.z - m[1]) * w]; })];
  const H = (S) => BODY.sole - Math.min(legOf(S.pose, 'r').at[1], legOf(S.pose, 'l').at[1]) + (S.pose.lift || 0), H0 = H(S0), H1 = H(S1), hs = [H0, ...steps.map((s, i) => (i + 1 === n ? H1 : Math.min(0.64, mix(H0, H1, (i + 1) / n) + 0.02)))];
  const spline = (V, p) => { // through all the points, without a jerk
    const i = Math.min(n - 1, Math.floor(p)), u = p - i, g = (j) => V[clamp(j, 0, n)], m0 = i === 0 ? 0 : (g(i + 1) - g(i - 1)) / 2, m1 = i === n - 1 ? 0 : (g(i + 2) - g(i)) / 2, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * g(i) + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * g(i + 1) + (u3 - u2) * m1;
  };
  const X = P.map((q) => q[0]), Z = P.map((q) => q[1]), face1 = S0.face + turnTo(S0.face, S1.face), endTurn = Math.min(n, leg.turned ?? n);
  const key = (t, pose) => ({ t, v: packState({ x: 0, z: 0, face: 0, pose }) }), keys = [key(0, S0.pose), ...(leg.via || []).map((v) => key(v.at, v.pose)), ...(leg.via || n < 2 ? [] : [key(n - 1, lerpTo(S0.pose, S1.pose, leg.early ?? 0.35))]), key(n, S1.pose)];
  const track = new Track(keys.map((k) => k.t), keys.map((k) => k.v)), buf = new Float64Array(NCH), knees = { r: [legOf(S0.pose, 'r').knee, legOf(S1.pose, 'r').knee], l: [legOf(S0.pose, 'l').knee, legOf(S1.pose, 'l').knee] };

  // early: how long before its own turn a foot may leave the floor (running), in turns
  const at = (p, early = 0) => {
    p = clamp(p, 0, n); track.eval(p, buf);
    const pose = { ...S0.pose, ...unpackPose(buf) }, x = spline(X, p), z = spline(Z, p), face = mix(S0.face, face1, ss(0, endTurn, p)), hips = face + hipTurn(pose), c = Math.cos(hips * D2R), s = Math.sin(hips * D2R), pitch = {}, feet = {}, tgt = {}, moving = { R: false, L: false };
    for (const f of ['R', 'L']) {
      let q = { ...A[low(f)] }, up = 0, heel = 0; if (spin[f]) { const k = ss(0, n * 0.9, p); q.yaw += spin[f].by * k; q.y += spin[f].y * k; }
      for (const st of steps) {
        if (st.f !== f) continue;
        const t0 = Math.max(st.i - 1 + 0.05 - (st.i > 1 ? early : 0), 0), t1 = st.i - 1 + LAND; if (p <= t0) break;
        const u = clamp((p - t0) / (t1 - t0), 0, 1), k = u * u * (3 - 2 * u), b = Math.sin(Math.PI * u) ** 2;
        q = { x: mix(st.from.x, st.to.x, k) + st.out[0] * b, z: mix(st.from.z, st.to.z, k) + st.out[1] * b, y: mix(st.from.y, st.to.y, k), yaw: st.from.yaw + turnTo(st.from.yaw, st.to.yaw) * k };
        up = st.hmax * b; const off = ss(0, 0.16, u) * (1 - ss(0.3, 0.8, u)), on = ss(0.55, 1, u) * (1 - ss(t1, st.i - 0.02, p));
        heel = 30 * off * clamp(st.D / 0.5, 0.3, 1) + (st.heel ? -20 : 14) * on; // > 0: heel up, < 0: toes up
        moving[f] = u < 1; if (u < 1) break;
      }
      pitch[f] = -heel; feet[f] = { ...q, up }; tgt[f] = q; q.h = BODY.sole + q.y / scale + up / scale + (heel > 0 ? 0.1 : 0.07) * Math.sin(Math.abs(heel) * D2R);
    }
    // hips as high as the pose wants, but never so high that a leg cannot reach its foot
    let h = spline(hs, p) - 0.02 * Math.sin(Math.PI * (p % 1)) ** 2 * (p < n ? 1 : 0); const loc = {};
    for (const f of ['R', 'L']) {
      const q = tgt[f], dx = (q.x - x) / scale, dz = (q.z - z) / scale, sd = f === 'R' ? 1 : -1; loc[f] = [dx * c - dz * s, q.h, dx * s + dz * c];
      const r = Math.hypot(loc[f][0] - sd * BODY.hipW, loc[f][2]), top = q.h + Math.sqrt(Math.max(0.02, REACH * REACH - r * r)), g = Math.max(0.03 - Math.abs(h - top), 0) / 0.03; h = Math.min(h, top) - g * g * 0.03 * 0.25 * (p > 0.02 && p < n - 0.02 ? 1 : 0);
    }
    let lowest = 9; const w = ss(0, 0.5, p) * (1 - ss(n - 0.5, n, p));
    for (const f of ['R', 'L']) {
      const g = low(f), sd = f === 'R' ? 1 : -1, yaw = tgt[f].yaw - hips, toes = [-Math.sin(yaw * D2R) + sd * 0.12, 0, -Math.cos(yaw * D2R)], rest = p < n / 2 ? knees[g][0] : knees[g][1];
      const b = bones([sd * BODY.hipW, 0, 0], [loc[f][0], loc[f][1] - h, loc[f][2]], BODY.thigh, BODY.shin, (rest || toes).map((v, i) => mix(v, toes[i], w)));
      if ('rax' in pose) { pose[g + 'ax'] = sd * BODY.hipW + b.end[0]; pose[g + 'ay'] = b.end[1]; pose[g + 'az'] = b.end[2]; } else { pose[g + 'th'] = b.first; pose[g + 'sh'] = b.second; } pose[g + 'fy'] = yaw; lowest = Math.min(lowest, b.end[1]); feet[f].over = b.over;
    }
    pose.lift = h - BODY.sole + lowest; // the rig stands the lower ankle on the floor: this is how far above it really is
    return { x, z, face, pose, pitch, feet, moving };
  };
  return { n, steps, at, tag: leg.tag };
}
function lerpTo(a, b, u) { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => mix(v, b[k][i], u)) : typeof a[k] === 'number' ? mix(a[k], b[k] ?? a[k], u) : a[k]; return o; }

// The whole trip and its clock. S0: where it starts; state(spec) turns a lesson's { x, z, face, pose } into a full state.
export function planWalk(w, S0, state, scale = 1) {
  let S = S0; const legs = w.legs.map((g) => {
    const E = state({ ...S, ...g.to }); let L;
    if (g.jump) { const k = jumpClock(g.jump), J = planJump(g.jump, S, E, scale), first = g.jump.land || 'both'; L = { jump: J, clock: k, first, tag: g.tag, say: g.say || {}, down2: mix(k.d, k.e, 0.55) }; } else L = planLeg(g, S, E, scale);
    L.to = E; L.from = S; L.rest = g.rest ?? (g.jump ? 0.1 : 0.3); L.hit = g.hit; L.src = g; S = E; return L;
  });
  const T = w.T || 0.34; // seconds for one foot at real speed
  const passes = [{ kind: 'slow', k: 0 }, { kind: 'half', k: 0 }, ...Array.from({ length: w.reps || 2 }, (_, k) => ({ kind: 'real', k }))];
  const seg = []; let t = 0;
  const add = (len, o) => { seg.push({ t, len, ...o }); t += len; };
  for (const p of passes) {
    p.t = t;
    legs.forEach((L, j) => {
      const o = { p, j }, rate = p.kind === 'real' ? 1 : 2;
      if (L.jump) { // slowly, stopping when each foot is down
        const c = L.clock; if (p.kind !== 'slow') add(c.e * rate, { ...o, a: 0, b: c.e });
        else { const g = (c0, c1, k, wait) => { add((c1 - c0) * k, { ...o, a: c0, b: c1 }); if (wait) add(wait, { ...o, a: c1, b: c1 }); }; if (L.first === 'both') { g(0, c.d, 3, 0.5); g(c.d, c.e, 2); } else { g(0, c.c + 0.03, 3, 0.9); g(c.c + 0.03, Math.min(c.e, L.down2 + 0.02), 3, 0.9); g(Math.min(c.e, L.down2 + 0.02), c.e, 1.5); } }
      } else for (const s of L.steps) {
        const big = s.big ? 1.25 : 1;
        if (p.kind === 'slow') { add(0.35, { ...o, a: s.i - 1, b: s.i - 1, s, say: true }); add(0.8 * big, { ...o, a: s.i - 1, b: s.i, s, ease: true }); add(0.95, { ...o, a: s.i, b: s.i, s, down: true }); } else add(T * rate * big, { ...o, a: s.i - 1, b: s.i, s });
      }
      add(p.kind === 'slow' ? Math.max(0.15, L.rest * 3) : L.rest * rate, { ...o, a: L.jump ? L.clock.e : L.n, b: L.jump ? L.clock.e : L.n, rest: true });
    });
    add(p.kind === 'real' ? 0.45 : 0.7, { p, j: legs.length - 1, a: legs[legs.length - 1].n ?? legs[legs.length - 1].clock.e, b: legs[legs.length - 1].n ?? legs[legs.length - 1].clock.e, rest: true, home: true });
  }
  const now = (x) => { let i = seg.findIndex((g) => x < g.t + g.len); if (i < 0) i = seg.length - 1; const g = seg[i], u = clamp((x - g.t) / g.len, 0, 1); return { ...g, leg: legs[g.j], q: mix(g.a, g.b, g.ease ? ss(0, 1, u) : u), u }; };
  const pose = (m) => (m.leg.jump ? (({ x, z, face, pose: p, pitch, air }) => ({ x, z, face, pose: p, pitch, air, moving: { R: air, L: air } }))(m.leg.jump.at(m.q / m.leg.clock.e)) : m.leg.at(m.q, m.p.kind === 'slow' ? 0 : 0.2));
  const firstReal = passes.find((p) => p.kind === 'real');
  return { legs, passes, seg, len: t, go: firstReal.t, reps: w.reps || 2, now, at: (x) => pose(now(x)), still: seg.find((g) => g.rest && g.p.kind === 'slow' && !legs[g.j].jump).t + 0.01 };
}

// foot: in a plain lesson step: one { f, n, say } or a list, in the order of the movement. f: 'R', 'L' or 'B' (both feet); n: the number on the print.
//   still: true   this foot stays where it is (a standing foot, a turn on the spot)
//   off: true     in a jump: the foot that pushes off. The others are landings, in their order
// every other foot in the list moves: footPlan gives those, for planLeg
export const footPlan = (foot) => { const l = [].concat(foot || []).filter((q) => !q.still && q.f !== 'B'); return l.length ? l : null; };
// each foot takes its turn, then everything waits a moment so the eye can read the landing. u: 0..1 of the step -> 0..n of the plan
const WAIT = 0.26;
export const paced = (n, u) => { const p = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(p)), q = clamp((p - i) / (n > 1 ? 1 - WAIT : 1), 0, 1); return i + (n > 1 ? mix(q, ss(0, 1, q), 0.5) : q); };
// when the turn of each foot is over (in a jump: when it leaves or touches the floor), as a fraction of the step
export function landings(st, id) {
  const list = [].concat(st.foot), j = st[id] && st[id].jump; let i = 0;
  if (j) { const k = jumpClock(j); return list.map((q) => (q.off ? k.b : i++ ? mix(k.d, k.e, 0.55) : k.c) / k.e); }
  const go = list.filter((q) => !q.still && q.f !== 'B').length;
  return list.map((q, m) => q.t ?? (!go ? (m + 1) / list.length : q.still || q.f === 'B' ? Math.max(0.12, i / go) : ++i / go));
}

// A step that names one foot moves only that foot. Two poses drawn from the same spot can leave the other foot somewhere else, which looks
// like sliding: settle() puts the player so that the standing foot is exactly where it was, and keeps later steps on that spot with it.
export function settle(lesson, state) {
  const now = {}, moved = {}; for (const [k, o] of Object.entries(lesson.init || {})) if (lesson.actors[k]) now[k] = { ...o };
  const first = Object.keys(lesson.actors)[0];
  return lesson.steps.map((st) => {
    const who = st.who || first, before = now[who]; let out = st;
    for (const k of Object.keys(lesson.actors)) {
      if (!st[k]) continue; const m = moved[k]; now[k] = { ...now[k], ...st[k] };
      if (m && ('x' in st[k] || 'z' in st[k])) { const ax = st[k].x ?? m.x, az = st[k].z ?? m.z; if (Math.hypot(ax - m.x, az - m.z) < 0.02) { now[k].x = ax + m.dx; now[k].z = az + m.dz; out = { ...out, [k]: { ...st[k], x: now[k].x, z: now[k].z } }; } else if (st.foot && k === who) moved[k] = { px: m.px, pz: m.pz, x: NaN, z: NaN, dx: 0, dz: 0 }; else delete moved[k]; }
    }
    const list = [].concat(st.foot || []), go = footPlan(st.foot); if (!list.length || !st[who] || st[who].jump || !before) return out;
    const keep = ['R', 'L'].filter((f) => (go ? !go.some((q) => q.f === f) : list.some((q) => q.f === f))); if (keep.length !== 1) return out;
    const sc = lesson.actors[who].scale || 1, a = stands(state(before), sc)[low(keep[0])], b = stands(state(now[who]), sc)[low(keep[0])], dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz), run = moved[who] && !(moved[who].x === moved[who].x) ? moved[who] : {};
    if (d < 0.004 || Math.hypot(dx - (run.px || 0), dz - (run.pz || 0)) > 1.2 * sc) return out; // further than one step: the player has walked to a new place
    const x = now[who].x ?? 0, z = now[who].z ?? 5, m = moved[who]; moved[who] = { x: m ? m.x : x, z: m ? m.z : z, dx: (m ? m.dx : 0) + dx, dz: (m ? m.dz : 0) + dz };
    if (!m || !(Math.hypot((st[who].x ?? m.x) - m.x, (st[who].z ?? m.z) - m.z) < 0.02)) moved[who] = { x: st[who].x ?? x, z: st[who].z ?? z, dx, dz };

    moved[who].px = moved[who].dx; moved[who].pz = moved[who].dz; now[who].x = x + dx; now[who].z = z + dz; return { ...out, [who]: { ...out[who], x: x + dx, z: z + dz } };
  });
}
