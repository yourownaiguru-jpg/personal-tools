// The playing engine: turns a list of strokes into where each stick tip and each foot is at any moment.
// A stroke event is [t, voice, limb?, vel?, opts?]  (or an object { t, v, limb, vel, silent, h, pos }):
//   t     seconds from the start of the lesson, the moment the stick tip (or beater) touches the drum  <- this is also when the sound starts
//   voice a drum or cymbal (layout.js PARTS key), or a waypoint name (WAY key: 'lapR', 'upL' ...) for a move that makes no sound
//   limb  'R' | 'L' (hands) | 'RF' | 'LF' (feet). Default: DEFAULT_LIMB[voice]
//   vel   0..1, how hard (also sets how high the stick is lifted)
// Between two strokes the tip travels from one contact point to the next in a smooth arc; the arc is zero height exactly at the
// contact instants, so what you see touch the drum is what you hear. Pure maths (no three.js): the tests use it directly.
import { PARTS, WAY, DEFAULT_LIMB } from './layout.js';

export const HOVER = 0.07;       // metres the idle stick tip floats above the drum
const sst = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

export function targetOf(v, limb, pos) {
  if (pos) return pos.slice();
  if (WAY[v]) return WAY[v].slice();
  const p = PARTS[v];
  if (!p) throw new Error('Unknown voice ' + v);
  const c = p.c.slice();
  if (limb === 'R' || limb === 'L') {
    // two hands on one drum: the tips land a little apart, like real sticks
    if (v === 'sn' || v === 't1' || v === 't2' || v === 'ft') c[0] += (limb === 'R' ? 1 : -1) * 0.035;
  }
  return c;
}

export function normalise(ev) {
  const e = Array.isArray(ev) ? { t: ev[0], v: ev[1], limb: ev[2], vel: ev[3], ...(ev[4] || {}) } : { ...ev };
  e.limb = e.limb || DEFAULT_LIMB[e.v] || 'R';
  e.vel = e.vel ?? 0.7;
  e.silent = !!e.silent || !!WAY[e.v] || !!e.pos;
  e.p = targetOf(e.v, e.limb, e.pos);
  return e;
}

export function buildPlan(events, t0 = 0) {
  const all = events.map(normalise).sort((a, b) => a.t - b.t);
  const hands = { R: [], L: [] }, feet = { RF: [], LF: [] };
  const hits = [];
  for (const e of all) {
    (hands[e.limb] || feet[e.limb]).push(e);
    if (!e.silent) hits.push({ t: e.t, v: e.v, limb: e.limb, vel: e.vel, p: e.p });
  }
  return { hands, feet, hits, events: all };
}

// stick tip of one hand at time t: { tip: [x,y,z], pitch (deg), lift (height above the surface), hit: 0..1 closeness to a contact }
export function handAt(list, t, rest, out = {}) {
  const tip = out.tip || [0, 0, 0];
  out.tip = tip;
  if (!list.length) { const r = rest || WAY.lapR; tip[0] = r[0]; tip[1] = r[1]; tip[2] = r[2]; out.pitch = -8; out.lift = 0; return out; }
  let k = -1;
  for (let i = 0; i < list.length; i++) if (list[i].t <= t) k = i; else break;
  const a = k >= 0 ? list[k] : null, b = k + 1 < list.length ? list[k + 1] : null;
  let hovA = 0, hovB = 0, ta, tb, pa, pb, soft = false;
  if (!a) { ta = b.t - 0.6; pa = b.p; hovA = HOVER; tb = b.t; pb = b.p; }
  else if (!b) { ta = a.t; pa = a.p; tb = a.t + 0.6; pb = a.p; hovB = HOVER; }
  else if (b.t - a.t > 1.0) {
    // a long wait: lift off the drum, hover, and only prepare the next stroke in the last 0.6 s
    if (t < a.t + 0.35) { ta = a.t; tb = a.t + 0.35; pa = pb = a.p; hovB = HOVER; soft = true; }
    else if (t < b.t - 0.6) { ta = a.t + 0.35; tb = b.t - 0.6; pa = pb = a.p; hovA = hovB = HOVER; soft = true; }
    else { ta = b.t - 0.6; pa = a.p; hovA = HOVER; tb = b.t; pb = b.p; }
  } else { ta = a.t; pa = a.p; tb = b.t; pb = b.p; }
  const gap = Math.max(1e-3, tb - ta);
  const u = Math.min(1, Math.max(0, (t - ta) / gap));
  const e = u * u * (3 - 2 * u);
  let arch;
  const virt = !a || !b || hovA > 0;
  const silentEnd = (a && a.silent) || (b && b.silent);
  const velB = b ? b.vel : a ? a.vel : 0.5;
  if (soft) arch = 0;
  else if (b && b.h !== undefined) arch = b.h;
  else if (virt) arch = 0.03 + 0.2 * Math.pow(velB, 1.2);
  else if (silentEnd) arch = Math.min(0.14, 0.03 + 0.12 * gap);
  else arch = Math.min(0.55 * gap + 0.012, 0.025 + 0.2 * Math.pow(velB, 1.2));
  // a stroke is a quick drop and a slower, bouncing lift: the arch peaks a bit later than the middle, so the drop is quick
  const sh = Math.sin(Math.PI * Math.pow(u, 0.85));
  const lift = hovA * (1 - e) + hovB * e + arch * sh;
  tip[0] = pa[0] + (pb[0] - pa[0]) * e;
  tip[2] = pa[2] + (pb[2] - pa[2]) * e;
  tip[1] = pa[1] + (pb[1] - pa[1]) * e + lift;
  out.lift = lift;
  out.pitch = Math.max(-12, Math.min(58, -9 + 280 * lift));
  out.u = u; out.a = a; out.b = b;
  return out;
}

// a foot: how far the pedal is pressed (0 = foot up / pedal up, 1 = pedal fully down, the beater at the head) at time t
export function pedalAt(list, t, base = 0) {
  let p = base;
  for (const e of list) {
    const d = t - e.t;
    if (d < -0.2 || d > 0.4) continue;
    if (e.v === 'ho' || e.v === 'open') continue;
    const pre = sst(-0.11, 0, d), post = 1 - sst(0, 0.15, d);
    const v = d < 0 ? pre : post;
    p = Math.max(p, base + (1 - base) * v);
  }
  return p;
}

// the hi-hat is open (foot up) around 'ho' strokes of the right hand: 0 closed .. 1 fully open
export function hatOpenAt(hits, t) {
  let o = 0;
  for (const h of hits) {
    if (h.v !== 'ho') continue;
    const d = t - h.t;
    if (d < -0.12 || d > 0.7) continue;
    o = Math.max(o, d < 0 ? sst(-0.12, 0, d) : 1 - sst(0.25, 0.7, d));
  }
  return o;
}

// loudness-driven "ring" of a part after its last hit (for the glow and the shake): 1 at the hit, fading to 0
export function ringAt(hits, v, t, tau = 0.22) {
  let r = 0;
  for (const h of hits) {
    if (h.v !== v && !(v === 'hc' && (h.v === 'ho' || h.v === 'hc'))) continue;
    const d = t - h.t;
    if (d < 0 || d > tau * 5) continue;
    r = Math.max(r, h.vel * Math.exp(-d / tau));
  }
  return r;
}

// foot ankle values for a pedal press p: heelDown keeps the heel on the board, heelUp lifts it
export function footPose(p, style = 'down') {
  if (style === 'up') return { y: 0.168 - 0.03 * p, pitch: -(16 + 6 * p) }; // the toes stay on the board
  const a = (11.5 * (1 - p) + 1.7 * p) * Math.PI / 180;
  return { y: 0.09 + 0.16 * Math.sin(a), pitch: -(11.5 * (1 - p) + 1.7 * p) };
}
