// Strokes: how each hand lands on the drum for each bol. Solved with the hand maths (hand.js) so the named finger really touches the named spot.
// A stroke has three hand states: hover (ready, just above the head), contact (the instant of the sound) and after (bounce back up, or stay down).
// Pure maths, no three.js.
import { v3, basis, toOuter, contactLocal } from './hand.js';
import { TABLA, headPoint } from './tabla.js';

const rad = (d) => d * Math.PI / 180;

function rotAbout(v, axis, ang) { // Rodrigues
  const k = v3.norm(axis), c = Math.cos(ang), s = Math.sin(ang);
  return v3.add(v3.add(v3.mul(v, c), v3.mul(v3.cross(k, v), s)), v3.mul(k, v3.dot(k, v) * (1 - c)));
}

// stroke recipes. H = where the heel of the hand rests, as an offset from the head centre [dx, dz] (dy = height above the skin).
// tip = the finger (or 'flat') that makes the sound, part/a = where on the head, curls = [thumb, index, middle, ring, little].
export const STROKE = {
  Na: { hand: 'R', drum: 'D', tip: 'ring', part: 'kinar', a: 28, H: [0.012, 0.074], hy: 0.012, curls: [0.35, 0.32, 0.42, 0.34, 0.45], hoverCurls: [0.3, 0.1, 0.3, 0.2, 0.4], sp: 0.25, roll: 8, hover: 24, release: 'bounce',
    fingers: ['R4'], zone: { drum: 'D', part: 'kinar' }, say: 'ring finger on the kinar' },
  Tin: { hand: 'R', drum: 'D', tip: 'index', part: 'maidan', a: -24, H: [0.03, 0.072], hy: 0.012, curls: [0.3, 0.3, 0.2, 0.28, 0.4], hoverCurls: [0.3, 0.2, 0.3, 0.2, 0.4], sp: 0.1, roll: -4, hover: 22, release: 'bounce',
    fingers: ['R2', 'R4'], zone: { drum: 'D', part: 'maidan' }, say: 'index finger on the maidan' },
  Tun: { hand: 'R', drum: 'D', tip: 'index', part: 'syahi', a: 0, H: [0.025, 0.074], hy: 0.012, curls: [0.3, 0.3, 0.4, 0.4, 0.5], hoverCurls: [0.3, 0.2, 0.4, 0.4, 0.5], sp: 0.05, roll: 0, hover: 24, release: 'bounce',
    fingers: ['R2'], zone: { drum: 'D', part: 'syahi' }, say: 'index finger on the middle of the syahi' },
  Te: { hand: 'R', drum: 'D', tip: 'middle', part: 'syahi', a: 0, H: [0.03, 0.074], hy: 0.012, curls: [0.3, 0.28, 0.24, 0.26, 0.45], hoverCurls: [0.3, 0.2, 0.2, 0.2, 0.4], sp: 0.0, roll: 0, hover: 24, release: 'stay',
    fingers: ['R3', 'R4'], zone: { drum: 'D', part: 'syahi' }, say: 'middle and ring fingers flat on the syahi, and stay' },
  Ge: { hand: 'L', drum: 'B', tip: 'index', part: 'maidanin', a: -70, H: [-0.052, 0.082], hy: 0.012, curls: [0.3, 0.3, 0.3, 0.45, 0.55], hoverCurls: [0.3, 0.12, 0.12, 0.4, 0.5], sp: 0.0, roll: 0, hover: 34, release: 'bounce',
    fingers: ['L2', 'L3'], zone: { drum: 'B', part: 'maidan' }, say: 'index and middle fingers on the maidan, heel resting on the skin' },
  Ke: { hand: 'L', drum: 'B', tip: 'flat', part: 'centre', a: 0, H: [-0.035, 0.085], hy: 0.012, curls: [0.15, 0.04, 0.04, 0.04, 0.04], hoverCurls: [0.15, 0.1, 0.1, 0.1, 0.1], sp: 0.0, roll: 0, hover: 22, release: 'stay', free: 0.05,
    fingers: ['L2', 'L3', 'L4'], zone: { drum: 'B', part: 'head' }, say: 'the whole flat hand slaps the head and stays' },
};

// the solved states of a stroke: keys for one hand ('r' or 'l')
const _cache = {};
export function solveStroke(name) {
  if (_cache[name]) return _cache[name];
  const S = STROKE[name];
  if (!S) throw new Error('unknown stroke ' + name);
  const side = S.hand === 'R' ? 1 : -1, k = S.hand.toLowerCase();
  const d = TABLA[S.drum];
  const P = headPoint(S.drum, S.part, S.a, 0.0015);
  const Hw = [d.c[0] + S.H[0], d.c[1] + S.hy, d.c[2] + S.H[1]];
  let dir = v3.norm(v3.sub(P, Hw));
  dir = v3.norm([dir[0], Math.min(-0.04, dir[1]), dir[2]]);
  // palm faces the head: the normal is "down" made perpendicular to the fingers, then rolled about the fingers
  const down = [0, -1, 0];
  let nrm = v3.norm(v3.sub(down, v3.mul(dir, v3.dot(down, dir))));
  nrm = rotAbout(nrm, dir, rad(S.roll) * side);
  const mk = (curls, dirv, nrmv, wrist) => ({ [k + 'x']: wrist[0], [k + 'y']: wrist[1], [k + 'z']: wrist[2], [k + 'd']: dirv, [k + 'n']: nrmv, [k + '1']: curls[0], [k + '2']: curls[1], [k + '3']: curls[2], [k + '4']: curls[3], [k + '5']: curls[4], [k + 'sp']: S.sp, [k + 'el']: 0.25 });
  const loc = contactLocal(side, S.tip, S.curls, S.sp);
  const Bc = basis(dir, nrm);
  const wristC = v3.sub(P, toOuter(Bc, loc));
  const contact = mk(S.curls, dir, nrm, wristC);
  // hover: tilt the hand up about its heel (or lift the whole hand for a slap)
  let hover;
  if (S.free) {
    const hw = [wristC[0] - 0.01, wristC[1] + S.free + 0.03, wristC[2] + 0.015];
    hover = mk(S.hoverCurls, v3.norm(rotAbout(dir, v3.cross(dir, [0, 1, 0]), rad(S.hover) * 0.4)), nrm, hw);
  } else {
    const axis = v3.cross(dir, [0, 1, 0]); // horizontal, across the hand: turning about it by a positive angle lifts the fingers
    const dirH2 = v3.norm(rotAbout(dir, axis, rad(S.hover)));
    const nrmH = v3.norm(v3.sub(nrm, v3.mul(dirH2, v3.dot(nrm, dirH2))));
    const heelC = toOuter(Bc, contactLocal(side, 'heel', S.curls, S.sp));
    const heelWorld = v3.add(wristC, heelC);
    const BH = basis(dirH2, nrmH);
    const wristH = v3.sub(v3.add(heelWorld, [0, 0.008, 0]), toOuter(BH, contactLocal(side, 'heel', S.hoverCurls, S.sp)));
    hover = mk(S.hoverCurls, dirH2, nrmH, wristH);
  }
  const out = { contact, hover, after: S.release === 'stay' ? contact : hover, point: P, side: S.hand, drum: S.drum, name };
  _cache[name] = out;
  return out;
}

// neutral hand states
export function readyHand(hand) {
  const S = hand === 'R' ? STROKE.Na : STROKE.Ge;
  const sk = solveStroke(hand === 'R' ? 'Tun' : 'Ge').hover;
  const k = hand.toLowerCase();
  const o = { ...sk };
  const c = [0.3, 0.3, 0.3, 0.3, 0.3];
  c.forEach((v, i) => { o[k + (i + 1)] = v; });
  return o;
}

// resting on the thigh, palm down. Right-handed child, kid scale about 0.9. (Authored for the cross-legged pose in rig.js.)
export function kneeHand(hand, s = 0.9) {
  const side = hand === 'R' ? 1 : -1, k = hand.toLowerCase();
  const o = {};
  const wrist = [side * 0.27 * s / 0.9, 0.2 * s / 0.9, -0.13 * s / 0.9];
  Object.assign(o, { [k + 'x']: wrist[0], [k + 'y']: wrist[1], [k + 'z']: wrist[2], [k + 'd']: v3.norm([side * 0.55, -0.12, -0.8]), [k + 'n']: v3.norm([0, -1, -0.12]), [k + 'sp']: 0.1, [k + 'el']: 0.35 });
  [0.3, 0.2, 0.2, 0.2, 0.2].forEach((c, i) => { o[k + (i + 1)] = c; });
  return o;
}

// ---- events: a play string -> timed hand strokes and sound events
import { parseBols, BOLS } from './taals.js';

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
      const defs = BOLS[bol];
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
      const rel = Math.min(0.12, Math.max(0.05, gap * 0.35));
      const arr = keys[hand];
      const hoverT = s.t - lead;
      if (!arr.length || hoverT > arr[arr.length - 1].t + 0.02) arr.push({ t: hoverT, state: st.hover, kind: 'hover' });
      // a strike arrives with speed: a key a moment before the contact, nearly there, so the finger does not ease into the skin
      const pre = s.t - 0.025;
      if (arr.length && pre > arr[arr.length - 1].t + 0.008) arr.push({ t: pre, state: blend(arr[arr.length - 1].state, st.contact, 0.88), kind: 'pre' });
      arr.push({ t: s.t, state: st.contact, kind: 'contact', bol: s.bol, stroke: s.stroke });
      arr.push({ t: s.t + rel, state: st.after, kind: 'after' });
      prevT = s.t;
    }
  }
  return { sounds, keys, end: t0 + beats.length * unit };
}
