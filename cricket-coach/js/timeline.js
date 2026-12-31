// Per-actor keyframe timelines for the lesson player.
// Every actor channel (x, z, facing, the 8 scalar and 10 direction-vector pose keys) is one cubic Hermite spline through the
// state the actor has at the start and end of each step. Tangents are monotone (Fritsch-Carlson, non-uniform knot times):
//  - a channel that holds still, or reverses direction, gets a zero tangent, so stops still ease in and out and nothing overshoots;
//  - two consecutive moves in the same direction meet with a shared, continuous velocity (no stop-and-go at the step boundary).
// The walking cycle is driven from this curve too: its phase is the integral of travel, its amplitude follows the speed,
// so legs wind up and down with the body instead of switching on and off.
import { NUM_KEYS, VEC_KEYS } from './rig.js';

export const NCH = 3 + NUM_KEYS.length + VEC_KEYS.length * 3;
const NNUM = NUM_KEYS.length;
const NSC = 3 + NNUM; // scalar channels: x, z, facing, the numeric pose keys. The rest are unit direction vectors.
const NVEC = VEC_KEYS.length;
const D2R = Math.PI / 180;

const shortAngle = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
const sstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

// walking-cycle tuning
export const GAIT = { speedLo: 0.08, speedHi: 1.0, distLo: 0.2, distHi: 0.8, stride: 7.7, minAmp: 0.45, blendIn: 0.16, blendOut: 0.22, maxRate: 30, sprintLo: 2.0, sprintHi: 5.5, sprintBoost: 0.5, maxK: 16, tab: 1 / 120 };

export function packState(s, out = new Float64Array(NCH)) {
  out[0] = s.x; out[1] = s.z; out[2] = s.face;
  for (let i = 0; i < NNUM; i++) out[3 + i] = s.pose[NUM_KEYS[i]];
  for (let j = 0; j < VEC_KEYS.length; j++) {
    const v = s.pose[VEC_KEYS[j]], l = Math.hypot(v[0], v[1], v[2]) || 1;
    out[3 + NNUM + j * 3] = v[0] / l; out[4 + NNUM + j * 3] = v[1] / l; out[5 + NNUM + j * 3] = v[2] / l;
  }
  return out;
}

export function unpackPose(a) {
  const p = {};
  for (let i = 0; i < NNUM; i++) p[NUM_KEYS[i]] = a[3 + i];
  for (let j = 0; j < VEC_KEYS.length; j++) {
    const o = 3 + NNUM + j * 3;
    let x = a[o], y = a[o + 1], z = a[o + 2];
    const l = Math.hypot(x, y, z) || 1;
    p[VEC_KEYS[j]] = [x / l, y / l, z / l];
  }
  return p;
}

function dot3(a, b, o) { return a[o] * b[o] + a[o + 1] * b[o + 1] + a[o + 2] * b[o + 2]; }
// unit tangent of the great-circle arc a -> b (angle th) at its end (atEnd) or its start
function arcTangent(a, b, o, th, atEnd) {
  const sn = Math.sin(th), c = Math.cos(th), t = [0, 0, 0];
  for (let i = 0; i < 3; i++) t[i] = atEnd ? (b[o + i] * c - a[o + i]) / sn : (b[o + i] - a[o + i] * c) / sn;
  return t;
}

export class Track {
  // times: ascending knot times; vals: one packed state per knot (facing already unwrapped)
  constructor(times, vals) {
    this.t = times; this.v = vals;
    const n = times.length;
    this.m = vals.map(() => new Float64Array(NCH));
    for (let k = 1; k < n - 1; k++) {
      const h0 = times[k] - times[k - 1], h1 = times[k + 1] - times[k];
      for (let c = 0; c < NSC; c++) {
        const d0 = (vals[k][c] - vals[k - 1][c]) / h0, d1 = (vals[k + 1][c] - vals[k][c]) / h1;
        if (d0 * d1 <= 1e-12) { this.m[k][c] = 0; continue; }
        const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
        this.m[k][c] = (w1 + w2) / (w1 / d0 + w2 / d1);
      }
    }
    // Direction vectors travel along great circles (slerp), so a swing keeps a steady angular speed instead of the
    // surge you get from lerp-and-normalise. Same rules for the tangent: 0 at holds and reversals, continuous otherwise.
    this.ang = []; this.am = vals.map(() => new Float64Array(NVEC));
    for (let k = 0; k < n - 1; k++) {
      const a = new Float64Array(NVEC);
      for (let j = 0; j < NVEC; j++) a[j] = Math.acos(Math.min(1, Math.max(-1, dot3(vals[k], vals[k + 1], NSC + j * 3))));
      this.ang.push(a);
    }
    for (let k = 1; k < n - 1; k++) {
      const h0 = times[k] - times[k - 1], h1 = times[k + 1] - times[k];
      for (let j = 0; j < NVEC; j++) {
        const o = NSC + j * 3, a0 = this.ang[k - 1][j], a1 = this.ang[k][j];
        if (a0 < 1e-4 || a1 < 1e-4) continue;
        const d0 = a0 / h0, d1 = a1 / h1, w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
        // unit tangents at the knot: arriving along the previous arc, leaving along the next one
        const tin = arcTangent(vals[k - 1], vals[k], o, a0, true), tout = arcTangent(vals[k], vals[k + 1], o, a1, false);
        const cont = Math.max(0, tin[0] * tout[0] + tin[1] * tout[1] + tin[2] * tout[2]);
        this.am[k][j] = cont * (w1 + w2) / (w1 / d0 + w2 / d1);
      }
    }
    // how far the actor travels over each segment: scales the stride so tiny shuffles do not become a run
    this.segDist = [];
    for (let k = 0; k < n - 1; k++) this.segDist.push(Math.hypot(vals[k + 1][0] - vals[k][0], vals[k + 1][1] - vals[k][1]));
    // end of the run of moves this segment belongs to (consecutive moves in the same direction run on through the knot)
    this.runEnd = new Array(n - 1);
    for (let k = n - 2; k >= 0; k--) {
      const next = k + 1 < n - 1 && this.segDist[k + 1] > 0.05 && Math.hypot(this.m[k + 1][0], this.m[k + 1][1]) > 0.3;
      this.runEnd[k] = next ? this.runEnd[k + 1] : times[k + 1];
    }
    this._seg = 0;
    this._buildPhase();
  }

  _find(t) {
    const T = this.t, n = T.length;
    let k = this._seg;
    if (!(k < n - 1 && t >= T[k] && t < T[k + 1])) {
      if (t <= T[0]) k = 0; else if (t >= T[n - 1]) k = n - 2;
      else { let lo = 0, hi = n - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (T[mid] <= t) lo = mid; else hi = mid; } k = lo; }
      this._seg = k;
    }
    return k;
  }

  // out: packed state at t; vel (optional): [dx/dt, dz/dt]. Returns the segment index.
  eval(t, out, vel) {
    const T = this.t;
    if (T.length < 2) { out.set(this.v[0]); if (vel) vel[0] = vel[1] = 0; return 0; }
    const k = this._find(t);
    const h = T[k + 1] - T[k];
    const u = Math.min(1, Math.max(0, (t - T[k]) / h));
    const u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    const a = this.v[k], b = this.v[k + 1], ma = this.m[k], mb = this.m[k + 1];
    for (let c = 0; c < NSC; c++) out[c] = h00 * a[c] + h10 * h * ma[c] + h01 * b[c] + h11 * h * mb[c];
    for (let j = 0; j < NVEC; j++) {
      const o = NSC + j * 3, th = this.ang[k][j];
      if (th < 1e-5) { out[o] = a[o]; out[o + 1] = a[o + 1]; out[o + 2] = a[o + 2]; continue; }
      let sp = h10 * h * this.am[k][j] / th + h01 + h11 * h * this.am[k + 1][j] / th;
      sp = sp < 0 ? 0 : sp > 1 ? 1 : sp;
      const sn = Math.sin(th), wa = Math.sin((1 - sp) * th) / sn, wb = Math.sin(sp * th) / sn;
      out[o] = wa * a[o] + wb * b[o]; out[o + 1] = wa * a[o + 1] + wb * b[o + 1]; out[o + 2] = wa * a[o + 2] + wb * b[o + 2];
    }
    if (vel) {
      const d00 = 6 * u2 - 6 * u, d10 = 3 * u2 - 4 * u + 1, d01 = -d00, d11 = 3 * u2 - 2 * u;
      for (let c = 0; c < 2; c++) vel[c] = (d00 * a[c] + d10 * h * ma[c] + d01 * b[c] + d11 * h * mb[c]) / h;
    }
    return k;
  }

  // how strongly the legs should swing for this speed (0..1)
  ampTarget(speed, k, t) {
    // Sprinting (cricket's run-up, running between the wickets) swings the legs wider (amp above 1): a foot on the ground then still
    // keeps pace with the body, and the cadence per metre drops with it, so the legs do not flutter at an impossible rate.
    const sprint = 1 + GAIT.sprintBoost * sstep(GAIT.sprintLo, GAIT.sprintHi, speed);
    return sstep(GAIT.speedLo, GAIT.speedHi, speed) * sstep(GAIT.distLo, GAIT.distHi, this.segDist[k] || 0) * sstep(0, GAIT.blendOut, this.runEnd[k] - t) * sprint;
  }
  // cadence in radians of leg phase per metre: smaller steps shuffle faster so a planted foot still matches the ground speed
  static cadence(amp) { return Math.min(GAIT.maxK, GAIT.stride / Math.max(GAIT.minAmp, amp)); }

  // The swing amplitude blends IN over ~0.15 s (a critically damped follower of the speed-based target, so the legs wind up
  // instead of snapping on) and OUT with the speed itself (so it is exactly 0 whenever the body is still: feet land on the footprints).
  _buildPhase() {
    const T = this.t, end = T[T.length - 1], dt = GAIT.tab;
    const n = Math.ceil(end / dt) + 2;
    const ph = new Float64Array(n), am = new Float64Array(n);
    const o = new Float64Array(NCH), vel = [0, 0];
    const w = 2 / GAIT.blendIn, x = w * dt, ex = Math.exp(-x);
    let prev = 0, a = 0, av = 0;
    for (let i = 0; i < n; i++) {
      const k = this.eval(i * dt, o, vel);
      const sp = Math.hypot(vel[0], vel[1]);
      const tgt = this.ampTarget(sp, k, i * dt);
      const d = a - tgt, tmp = (av + w * d) * dt;
      a = tgt + (d + tmp) * ex; av = (av - w * tmp) * ex;
      const amp = Math.max(0, Math.min(a, tgt));
      am[i] = amp;
      const rate = amp > 0 ? Math.min(GAIT.maxRate, sp * Track.cadence(amp)) : 0; // running faster lengthens the stride, it does not flutter the legs
      if (i) ph[i] = ph[i - 1] + 0.5 * (rate + prev) * dt;
      prev = rate;
    }
    this.phase = ph; this.ampTab = am;
  }

  // gait for time t given the evaluated state `o` (for the facing) and velocity `vel`
  gait(t, o, vel, k, out = {}) {
    const sp = Math.hypot(vel[0], vel[1]);
    const f = Math.min(this.phase.length - 2, Math.max(0, t / GAIT.tab)), i = Math.floor(f), fr = f - i;
    const amp = Math.min(this.ampTab[i] + (this.ampTab[i + 1] - this.ampTab[i]) * fr, this.ampTarget(sp, k, t));
    if (amp <= 1e-4 || sp < 1e-6) return null;
    out.phase = this.phase[i] + (this.phase[i + 1] - this.phase[i]) * fr;
    out.amp = amp;
    const r = o[2] * D2R, c = Math.cos(r), s = Math.sin(r);
    out.mx = (vel[0] * c - vel[1] * s) / sp; out.mz = (vel[0] * s + vel[1] * c) / sp;
    return out;
  }
}

// startStates / stepStates[i]: { actorId: { x, z, face, pose } } before the lesson and after each step; spans: [{ s, e }] move window of each step.
export function buildTrack(id, startStates, stepStates, spans, total) {
  const times = [], vals = [];
  let faceAcc = startStates[id].face;
  const push = (t, st) => {
    const a = packState(st);
    faceAcc += shortAngle(faceAcc, a[2]); a[2] = faceAcc; // unwrap so the shortest turn is a plain interpolation
    if (times.length && t - times[times.length - 1] < 1e-6) { vals[vals.length - 1] = a; return; }
    times.push(t); vals.push(a);
  };
  push(0, startStates[id]);
  spans.forEach((sp, i) => {
    push(sp.s, i === 0 ? startStates[id] : stepStates[i - 1][id]); // holds still until the step starts
    push(sp.e, stepStates[i][id]);
  });
  push(total, stepStates.length ? stepStates[stepStates.length - 1][id] : startStates[id]);
  if (times.length < 2) { times.push(times[0] + 1); vals.push(vals[0].slice()); }
  return new Track(times, vals);
}
