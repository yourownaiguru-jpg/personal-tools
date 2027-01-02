// Strokes: how each hand lands on the drum for each bol. Solved with the hand maths (hand.js) so the named finger really touches the named spot
// and the resting fingers really rest. A stroke has three hand states: hover (ready), contact (the instant of the sound) and after (bounce back up, or stay down).
// Pure maths, no three.js.
//
// The fingerings are the common beginner ones, as taught by C. and D. Courtney (chandrakantha.com, "Tabla: Basic Strokes / Bols" and "Tabla Primer"),
// kksongs.org (Tabla, chapters 2 and 3) and ragajunglism.org ("Tabla"). Schools differ a little.
import { v3, basis, toOuter, fingerTo, fingersFrom, HEEL } from './hand.js';
import { TABLA, headPoint } from './tabla.js';

const rad = (d) => d * Math.PI / 180, SIZE = 0.9; // SIZE: of the child's hand (the scale of the player in the lessons)
const F = { index: 0, middle: 1, ring: 2, little: 3 };
const RT = [0.0084, 0.0085, 0.0082, 0.0075];        // radius of the round fingertips

// stroke recipes, in metres from the middle of the drum head [right, towards the player].
// tip = the finger (or 'flat') that makes the sound, part/a = where on the head. strike = the fingers that land, rest = the fingers that stay down the whole time.
// wrist = [right, up, towards the player], aim = [turn to the left, fingers down, roll] in degrees; c = curls of the fingers that touch nothing; lift = how far the hand tips up to get ready.
// keep / free = degrees added to fingers that touch nothing, at the strike and when ready; thumb = the five angles of the thumb; rise = a hair of height so the skin of the heel does not sink while the hand tips.
const RESTS = { ring: [0.0125, -0.0235], little: [0.0265, -0.0115] };
export const STROKE = {
  Na: { hand: 'R', drum: 'D', tip: 'index', part: 'kinar', a: -26, strike: { index: [-0.0278, -0.0571] }, rest: RESTS, wrist: [0.0073, 0.0731, 0.0420], aim: [1.7, 18.1, 4.0], c: [0.3, 0.3, 0.4, 0.3, 0.3], lift: 4, open: 6, raise: [-15, -6, -3, 0], keep: { middle: [-42, 27, 10] }, free: { middle: [-44, 27, 10] }, thumb: [14, 10, 8, 12, 12], release: 'bounce',
    fingers: ['R2', 'R4'], zone: { drum: 'D', part: 'kinar' }, say: 'index finger on the kinar, ring finger resting on the edge of the syahi' },
  Tin: { hand: 'R', drum: 'D', tip: 'index', part: 'border', a: -25, strike: { index: [-0.0131, -0.0281] }, rest: RESTS, wrist: [0.0243, 0.0571, 0.0688], aim: [13.2, 5.7, 1.8], c: [0.3, 0.3, 0.4, 0.3, 0.3], lift: 3, open: 5, raise: [-15, -6, -3, 0], keep: { middle: [-36, 24, 9] }, free: { middle: [-39, 24, 9] }, thumb: [11, 10, 5, 6, 11], release: 'bounce',
    fingers: ['R2', 'R4'], zone: { drum: 'D', part: 'maidan' }, say: 'index finger where the syahi meets the maidan, ring finger resting' },
  Tun: { hand: 'R', drum: 'D', tip: 'index', part: 'syahi', a: 0, strike: { index: [0, 0] }, wrist: [0.0502, 0.0694, 0.0854], aim: [14.9, 11.9, -0.0], c: [0.25, 0.3, 0.1, 0.12, 0.15], free: {}, lift: 12, raise: [-14, -6, -3, 0], thumb: [14, 10, 8, 12, 12], release: 'bounce',
    fingers: ['R2'], zone: { drum: 'D', part: 'syahi' }, say: 'index finger on the middle of the syahi, all the others lifted' },
  Te: { hand: 'R', drum: 'D', tip: 'middle', part: 'syahi', a: 0, strike: { middle: [-0.007, -0.006], ring: [0.0095, -0.002] }, wrist: [0.0341, 0.0611, 0.0996], aim: [17.8, 7.2, 0.9], c: [0.25, 0.14, 0.3, 0.3, 0.3], lift: 14, raise: [-12, -4, -2, 0], keep: { little: [-18, 0, 0], index: [-4, 0, 0] }, free: {}, thumb: [11, 10, 9, 9, 12], release: 'stay',
    fingers: ['R3', 'R4'], zone: { drum: 'D', part: 'syahi' }, say: 'middle and ring fingers on the syahi, and stay' },
  Re: { hand: 'R', drum: 'D', tip: 'index', part: 'syahi', a: 0, strike: { index: [0, -0.003] }, wrist: [0.0613, 0.0510, 0.0915], aim: [18.4, 3.3, 1.1], c: [0.25, 0.3, 0.14, 0.2, 0.25], lift: 12, raise: [-14, -4, -2, 0], keep: { middle: [-4, 0, 0], ring: [-14, 0, 0], little: [-18, 0, 0] }, free: { ring: [-10, 0, 0], little: [-10, 0, 0] }, thumb: [5, 11, 5, 4, 10], release: 'stay',
    fingers: ['R2'], zone: { drum: 'D', part: 'syahi' }, say: 'index finger on the syahi, and stay' },
  Ge: { hand: 'L', drum: 'B', tip: 'middle', part: 'far', a: 0, strike: { middle: [0.008, -0.0715], ring: [-0.009, -0.0705] }, wrist: [-0.0248, 0.0267, 0.0294], aim: [-14.0, -15.7, 0.2], c: [0.25, 0.2, 0.3, 0.3, 0.28], lift: 5, raise: [-18, -9, -5, 0], free: { index: [-8, 0, 0], little: [-8, 0, 0] }, rise: 0.0014, thumb: [9, 16, 6, 1, 9], release: 'bounce',
    fingers: ['L3', 'L4'], zone: { drum: 'B', part: 'maidan' }, say: 'middle and ring fingers on the maidan beyond the syahi, heel resting on the skin' },
  Ke: { hand: 'L', drum: 'B', tip: 'flat', part: 'centre', a: 0, strike: { index: [0.030, -0.101], middle: [0.0135, -0.1135], ring: [-0.0045, -0.1115], little: [-0.021, -0.0965] }, wrist: [-0.0328, 0.0261, 0.0127], aim: [-17.0, 6.1, 2.8], c: [0.12, 0, 0, 0, 0], lift: 15, raise: [-5, 2, 1, 0], rise: 0.0028, thumb: [-21, -8, 6, 0, 2], release: 'stay',
    fingers: ['L2', 'L3', 'L4'], zone: { drum: 'B', part: 'head' }, say: 'the whole flat hand drops on the head and stays' },
};

const dirFrom = (S) => { const t = rad(S.aim[0]), p = rad(S.aim[1]); return [-Math.sin(t) * Math.cos(p), -Math.sin(p), -Math.cos(t) * Math.cos(p)]; };
function palmFrom(dir, roll) { // the palm faces down, then the hand is rolled about the fingers
  const n = v3.norm(v3.sub([0, -1, 0], v3.mul(dir, v3.dot([0, -1, 0], dir)))), c = Math.cos(rad(roll)), s = Math.sin(rad(roll)), x = v3.cross(dir, n);
  return v3.norm([n[0] * c + x[0] * s, n[1] * c + x[1] * s, n[2] * c + x[2] * s]);
}
// the fingers of a hand standing at `wrist`: those in `put` go to their places on the skin, the others follow their curls (moved by `by` degrees)
export function fingersAt(S, wrist, dir, nrm, put, curls, by = {}) {
  const side = S.hand === 'R' ? 1 : -1, B = basis(dir, nrm), d = TABLA[S.drum], base = fingersFrom(curls, S.sp ?? 0.1);
  const inHand = (p) => { const q = v3.sub(p, wrist); return B.map((b) => v3.dot(q, b) / SIZE); };
  const floor = (p) => { const w = v3.add(wrist, v3.mul(toOuter(B, p), SIZE)); return (w[1] - d.c[1]) / SIZE; };
  let miss = 0;
  const q = base.map((a, i) => {
    const name = Object.keys(F)[i];
    if (i < 4 && put[name]) { const [x, z] = put[name], f = fingerTo(side, i, inHand([d.c[0] + x, d.c[1] + RT[i] * SIZE, d.c[2] + z]), { start: (S.from && S.from[name]) || a, floor }); miss = Math.max(miss, f.miss); return f.a; }
    if (i === 4 && S.thumb) return S.thumb;
    const k = by[name]; return k ? a.map((x, j) => x + (k[j] || 0)) : a;
  });
  return { q, miss };
}

// the solved states of a stroke: keys for one hand ('r' or 'l')
const _cache = {};
export function solveStroke(name) {
  if (_cache[name]) return _cache[name];
  const S = STROKE[name];
  if (!S) throw new Error('unknown stroke ' + name);
  const k = S.hand.toLowerCase(), d = TABLA[S.drum], dir = dirFrom(S), nrm = palmFrom(dir, S.aim[2]), wrist = v3.add(d.c, S.wrist);
  const mk = (q, dirv, nrmv, w) => { const o = { [k + 'x']: w[0], [k + 'y']: w[1], [k + 'z']: w[2], [k + 'd']: dirv, [k + 'n']: nrmv, [k + 'el']: 0.25 }; q.flat().forEach((x, i) => { o[k + 'q' + i] = x; }); return o; };
  const c = fingersAt(S, wrist, dir, nrm, { ...S.strike, ...S.rest }, S.c, S.keep), contact = mk(c.q, dir, nrm, wrist);
  // ready: the hand tips up a little about the heel of the palm, the striking fingers lift, the resting fingers keep their places
  const dirH = dirFrom({ aim: [S.aim[0], S.aim[1] - S.lift] }), nrmH = palmFrom(dirH, S.aim[2] + (S.open || 0));
  const heel = v3.mul(HEEL, SIZE), at = v3.add(wrist, toOuter(basis(dir, nrm), heel)), wristH = v3.add(v3.sub(at, toOuter(basis(dirH, nrmH), heel)), [0, S.rise || 0, 0]);
  const h = fingersAt(S, wristH, dirH, nrmH, S.rest || {}, S.c, S.free || {});
  for (const f of Object.keys(S.strike)) h.q[F[f]] = c.q[F[f]].map((x, j) => x + (S.raise[j] || 0)); // a striking finger lifts from the shape it lands in
  const hover = mk(h.q, dirH, nrmH, wristH);
  const out = { contact, hover, after: S.release === 'stay' ? contact : hover, point: headPoint(S.drum, S.part, S.a, 0.0015), side: S.hand, drum: S.drum, name, miss: Math.max(c.miss, h.miss) };
  _cache[name] = out;
  return out;
}

// neutral hand states: the hand over its drum, soft and curved, touching nothing with the right hand, the heel down with the left
export function readyHand(hand) {
  const k = hand.toLowerCase(), o = { ...solveStroke(hand === 'R' ? 'Tun' : 'Ge').hover };
  fingersFrom([0.3, 0.3, 0.3, 0.3, 0.3], 0.15).flat().forEach((x, i) => { o[k + 'q' + i] = x - (i < 16 && i % 4 === 0 ? 12 : 0); });
  return o;
}

// resting on the thigh, palm down. Right-handed child, kid scale about 0.9. (Authored for the cross-legged pose in rig.js.)
export function kneeHand(hand, s = 0.9) {
  const side = hand === 'R' ? 1 : -1, k = hand.toLowerCase();
  const o = {};
  const wrist = [side * 0.27 * s / 0.9, 0.2 * s / 0.9, -0.13 * s / 0.9];
  Object.assign(o, { [k + 'x']: wrist[0], [k + 'y']: wrist[1], [k + 'z']: wrist[2], [k + 'd']: v3.norm([side * 0.55, -0.12, -0.8]), [k + 'n']: v3.norm([0, -1, -0.12]), [k + 'el']: 0.35 });
  fingersFrom([0.3, 0.2, 0.2, 0.2, 0.2]).flat().forEach((x, i) => { o[k + 'q' + i] = x; });
  return o;
}

// ---- events: a play string -> timed hand strokes and sound events
import { parseBols, strokesOf } from './taals.js';

// a state part-way between two hand states (numbers blend, direction vectors blend and are re-normalised)
function blend(a, b, u) {
  const o = {};
  for (const k of Object.keys(b)) {
    const x = a[k], y = b[k];
    if (Array.isArray(y)) o[k] = v3.norm([x[0] + (y[0] - x[0]) * u, x[1] + (y[1] - x[1]) * u, x[2] + (y[2] - x[2]) * u]);
    else o[k] = x + (y - x) * u;
  }
  return o;
}

// returns { sounds: [{t, hand, stroke, bol}], keys: { R: [{t, state}], L: [{t, state}] } } for one step's play spec, starting at time t0
export function planPlay(play, t0, getHandPose) {
  const unit = play.unit ?? 0.6;
  const beats = parseBols(play.bols);
  const sounds = [];
  beats.forEach((b) => {
    const n = b.parts.length;
    b.parts.forEach((bol, j) => {
      if (bol === '-') return;
      const defs = strokesOf(b.parts, j);
      if (!defs) throw new Error('unknown bol ' + bol);
      const t = t0 + (b.beat + j / n) * unit;
      for (const [hand, stroke] of defs) sounds.push({ t, hand, stroke, bol, beat: b.beat, sub: j, n });
    });
  });
  const keys = { R: [], L: [] };
  for (const hand of ['R', 'L']) {
    const mine = sounds.filter((s) => s.hand === hand).sort((a, b) => a.t - b.t);
    let prevT = -1e9, prevAfter = null;
    for (const s of mine) {
      const st = solveStroke(s.stroke);
      const gap = s.t - (prevT === -1e9 ? s.t - 0.4 : prevT);
      const lead = Math.max(0.05, Math.min(0.2, gap * 0.5));
      const next = mine.find((o) => o.t > s.t + 1e-6);
      const rel = Math.min(0.12, Math.max(0.04, (next ? next.t - s.t : gap) * 0.35)); // let go in time for the next note
      const arr = keys[hand];
      const hoverT = s.t - lead;
      if (!arr.length || hoverT > arr[arr.length - 1].t + 0.02) arr.push({ t: hoverT, state: st.hover, kind: 'hover' });
      // a strike arrives with speed: a key a moment before the contact, still clearly above the skin, so the finger does not ease into it
      const pre = s.t - 0.025;
      if (arr.length && pre > arr[arr.length - 1].t + 0.008) arr.push({ t: pre, state: blend(arr[arr.length - 1].state, st.contact, 0.66), kind: 'pre' });
      arr.push({ t: s.t, state: st.contact, kind: 'contact', bol: s.bol, stroke: s.stroke });
      arr.push({ t: s.t + rel, state: st.after, kind: 'after' });
      prevT = s.t;
    }
  }
  return { sounds, keys, end: t0 + beats.length * unit };
}
