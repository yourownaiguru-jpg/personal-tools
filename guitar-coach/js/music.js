// Turns a lesson's music (chords, strum patterns, single notes) into ONE timeline that drives both the sound and the 3D hands.
// A step's `m` can be:
//   { bpm, chord: 'Em', pat: 'D . D U . U D U', reps: 2 }          a strum pattern in eighth notes (D down, U up, d soft down, . rest)
//   { bpm, chords: [['Em', 2], ['Am', 2]], pat }                    chords in turn, each played `n` times through the pattern
//   { bpm, notes: [[string, fret, beats, finger?], ...] }           single notes with a pick (string 0 = rest)
//   { bpm, tone: [[string, seconds], ...] }                         reference tones (tuning)
//   { bpm, clap: 'x . x x', reps }                                  claps (no guitar)
// One time, three consumers: the synth plays the note at its onset, the pick reaches the string at that same onset, and the fingers are on the
// fret before it. The 3D viewer and the tests both read the same `Performance`.
import { fretX, stringY, pressPoint, shareFret, CHORDS, midiOf } from './guitar.js';

const L0 = 0.58;
export const OFFT = [0.0285, 0.0095, -0.0095, -0.0285];
const smooth = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;

// A finger the shape does not use hovers, curled and relaxed, about 1 cm above the thin strings in its own fret slot: off the strings
// the chord needs, not touching any string, and ready to drop. (It used to float 2.6 cm out over the middle of the neck, which made
// the unused fingers stick straight out, as if they were pointing at something.)
export const HOVER_Z = 0.022, HOVER_Y = -0.004;
// Where the knuckles are for each shape (metres, guitar frame, from the middle of the shape), so that no finger has to fold up or push into the next one.
// Key: finger 1 2 3 4, each string + fret, or - if the finger rests. The fourth number turns the whole hand a little (degrees).
export const HAND_AT = {
  any: [-0.0070, -0.0091, -0.0005, 0],
  '- - - -': [0.0010, -0.0120, 0.0180],
  '- - - 24': [0.0009, -0.0094, 0.0180],
  '- - 13 -': [-0.0004, -0.0149, 0.0172],
  '- - 23 -': [0.0014, -0.0114, -0.0009],
  '- - 43 -': [-0.0009, -0.0118, -0.0056],
  '- - 53 -': [0.0044, -0.0179, 0.0126],
  '- 22 - -': [0.0000, -0.0159, 0.0158],
  '- 32 - -': [-0.0012, -0.0091, -0.0094],
  '- 42 - -': [0.0019, -0.0108, 0.0180],
  '- 52 - -': [0.0029, -0.0099, 0.0106],
  '- 52 42 -': [0.0059, -0.0197, 0.0177, -3.2884],
  '11 - - -': [0.0013, -0.0110, 0.0180],
  '21 - - -': [0.0011, -0.0095, 0.0180],
  '21 22 23 24': [-0.0087, -0.0104, 0.0010],
  '21 42 32 -': [0.0028, -0.0089, -0.0084, 11.2],
  '21 42 53 -': [-0.0036, -0.0142, 0.0118],
  '31 52 42 -': [0.0011, -0.0187, 0.0163, -1.4158],
  '32 12 23 -': [0.0008, -0.0125, -0.0030, -0.2],
  '42 32 22 -': [0.0066, -0.0109, -0.0093, -0.8],
  '52 63 13 -': [0.0005, -0.0093, -0.0029, 0.7],
};
const PICK_X = -0.425, MOVE_MAX = 0.6;

function fingerForFret(f) { return Math.min(4, Math.max(1, f)); }

// ---------------------------------------------------------------- compile
export function compile(lesson, starts, durs, holds) {
  const events = [], beats = [], strokes = [], gripEvents = [], clicks = [];
  const stepEnd = [];
  let defaultBpm = lesson.bpm || 80;
  lesson.steps.forEach((st, i) => {
    const m = st.m;
    const t0s = starts[i], tm = t0s + durs[i] + (m ? (m.lead ?? 0.4) : 0);
    stepEnd[i] = tm;
    if (!m) return;
    const bpm = m.bpm || defaultBpm, beat = 60 / bpm;
    let t = tm, nBeats = 0;
    const strum = (chord, token, tt, idx) => {
      const C = CHORDS[chord]; if (!C) throw new Error('Unknown chord ' + chord);
      const dir = token === 'U' ? 'U' : 'D';
      let strs = C.strum.slice();                       // thick -> thin
      if (dir === 'U') strs = strs.filter((s) => s <= 4).reverse(); // an up-stroke catches the thin strings, thin -> thick
      if (token === 'd') strs = strs.slice(0, Math.max(3, strs.length - 1));
      const dt = Math.min(0.013, beat * 0.05);
      const vel = token === 'U' ? 0.58 : token === 'd' ? 0.5 : (idx % 2 === 0 ? 0.9 : 0.75);
      const notes = strs.map((s, k) => { const p = C.press.find((q) => q[0] === s); return { s, fret: p ? p[1] : 0, midi: midiOf(s, p ? p[1] : 0), t: tt + k * dt, vel }; });
      events.push({ t: tt, kind: 'strum', dir, chord, notes, step: i, vel });
      strokes.push({ t: tt, dir, n: notes.length, ys: notes.map((x) => x.s), dt, step: i });
      gripEvents.push({ t: tt, chord, step: i });
    };
    const pattern = (chord, pat, reps) => {
      const toks = pat.trim().split(/\s+/);
      for (let r = 0; r < reps; r++) toks.forEach((tk, j) => {
        const tt = t + (j * beat) / 2;
        if (tk !== '.' && tk !== '-') strum(chord, tk, tt, j);
      });
      t += (toks.length * beat * reps) / 2; nBeats += (toks.length * reps) / 2;
    };
    if (m.chord) pattern(m.chord, m.pat || 'D . D . D . D .', m.reps || 1);
    else if (m.chords) for (const [c, n] of m.chords) pattern(c, m.pat || 'D . D . D . D .', n || 1);
    else if (m.notes) {
      // a step that holds a chord (L: 'Em') and picks its strings one by one keeps the whole shape down for every note of the chord
      const held = typeof st.L === 'string' && CHORDS[st.L] ? CHORDS[st.L] : null;
      for (const nt of m.notes) {
        const [s, fret, len, fin] = nt;
        if (s) {
          const midi = midiOf(s, fret), vel = 0.8;
          const hp = held && held.press.find((q) => q[0] === s);
          const inShape = !!held && held.strum.includes(s) && fret === (hp ? hp[1] : 0);
          const note = { s, fret, midi, t, vel, finger: fret > 0 ? ((inShape && hp[2]) || fin || fingerForFret(fret)) : 0 };
          events.push({ t, kind: 'pluck', dir: 'D', notes: [note], step: i, vel });
          strokes.push({ t, dir: 'D', n: 1, ys: [s], dt: 0, step: i });
          gripEvents.push(inShape ? { t, step: i, chord: st.L } : { t, step: i, press: fret > 0 ? [[s, fret, note.finger]] : [] });
        }
        t += (len ?? 1) * beat; nBeats += len ?? 1;
      }
    } else if (m.tone) {
      for (const [s, secs] of m.tone) {
        events.push({ t, kind: 'tone', notes: [{ s, fret: 0, midi: midiOf(s, 0), t, vel: 0.8 }], dur: secs, step: i });
        t += secs; nBeats += secs / beat;
      }
    } else if (m.clap) {
      const toks = m.clap.trim().split(/\s+/);
      for (let r = 0; r < (m.reps || 1); r++) toks.forEach((tk, j) => { if (tk !== '.') events.push({ t: t + (j * beat) / 2, kind: 'clap', notes: [], step: i, vel: tk === 'X' ? 1 : 0.7 }); });
      t += (toks.length * (m.reps || 1) * beat) / 2; nBeats += (toks.length * (m.reps || 1)) / 2;
    }
    const total = Math.ceil(nBeats - 1e-6);
    for (let b = 0; b < total; b++) beats.push({ t: tm + b * beat, accent: b % (m.perBar || 4) === 0, step: i, beat: (b % (m.perBar || 4)) + 1 });
    const need = t - t0s + 0.45;
    stepEnd[i] = t;
    holds[i] = Math.max(holds[i] || 0, need - durs[i]);
    st._bpm = bpm;
  });
  events.sort((a, b) => a.t - b.t);
  const first = lesson.steps.findIndex((s) => s.m);
  const bpm0 = first >= 0 ? lesson.steps[first].m.bpm || defaultBpm : defaultBpm;
  const countIn = [0, 1, 2, 3].map((k) => ({ t: -(4 - k) * 60 / bpm0, accent: k === 0 }));
  return { events, beats, strokes, gripEvents, countIn, beat0: 60 / bpm0, stepEnd };
}

// ---------------------------------------------------------------- the performance: hands and strings as functions of time
export class Performance {
  constructor(lesson, starts, durs, holdsIn) {
    this.lesson = lesson; this.starts = starts; this.durs = durs;
    const holds = holdsIn.slice();
    this.holds = holds;
    this.c = compile(lesson, starts, durs, holds);
    this.events = this.c.events; this.beats = this.c.beats; this.countIn = this.c.countIn;
    this.size = lesson.guitar && lesson.guitar.size === 'half' ? 0.92 : 1;
    this._buildGrips(); this._buildStrokes(); this._buildStrings();
  }

  // a grip = four fingers, each null or [string, fret]
  _gripOfPress(press) { const g = [null, null, null, null]; for (const [s, f, fin] of press) g[fin - 1] = [s, f]; return g; }

  _target(grip, xcCarry) {
    // the fingertip targets (guitar frame) and the hand centre for a grip
    const tips = [], pressed = [];
    let sx = 0, n = 0, sy = 0;
    const back = shareFret(grip);
    grip.forEach((g, i) => { if (g) { const p = pressPoint(g[0], g[1], L0, back[i]); tips[i] = { x: p.x, y: p.y, z: p.z }; pressed[i] = true; sx += p.x - OFFT[i] * this.size; sy += p.y; n++; } else pressed[i] = false; });
    const xc = n ? sx / n : xcCarry;
    const ybar = n ? sy / n : 0;
    for (let i = 0; i < 4; i++) if (!pressed[i]) tips[i] = { x: xc + OFFT[i] * this.size, y: HOVER_Y + (1.5 - i) * 0.0015, z: HOVER_Z };
    const ym = Math.max(-0.05, Math.min(-0.036, -0.04 + 0.35 * ybar));
    const at = HAND_AT[grip.map((g) => (g ? g.join('') : '-')).join(' ')] || HAND_AT.any;
    return { grip, tips, pressed, xc, ym, ybar, at };
  }

  _buildGrips() {
    const steps = this.lesson.steps, kf = [];
    let carry = (fretX(2, L0) + fretX(3, L0)) / 2;
    const push = (ta, grip, key) => {
      const k = this._target(grip, carry); carry = k.xc;
      k.ta = ta; k.key = key; k.td = Infinity; kf.push(k);
    };
    // gather grip changes: explicit L at a step, or the grips of its events
    const evs = this.c.gripEvents;
    const grips = [];   // {first, last, grip, key}
    const gripOf = (ev) => (ev.chord ? this._gripOfPress(CHORDS[ev.chord].press) : this._gripOfPress(ev.press || []));
    steps.forEach((st, i) => {
      const startArrive = this.starts[i] + this.durs[i] * 0.85;
      if (st.L !== undefined) {
        const g = typeof st.L === 'string' ? (st.L === 'hover' || st.L === 'open' ? [null, null, null, null] : this._gripOfPress(CHORDS[st.L].press))
          : this._gripOfPress(st.L.map(([s, f, fin]) => [s, f, fin]));
        grips.push({ first: startArrive, last: startArrive, grip: g, key: JSON.stringify(g), explicit: true, step: i });
      }
      for (const ev of evs.filter((e) => e.step === i)) {
        const g = gripOf(ev), key = JSON.stringify(g);
        const prev = grips[grips.length - 1];
        if (prev && prev.key === key) { prev.last = ev.t; }
        else grips.push({ first: ev.t, last: ev.t, grip: g, key, step: i });
      }
    });
    const merged = [];
    for (const g of grips) {
      const prev = merged[merged.length - 1];
      if (prev && prev.key === g.key) { prev.last = Math.max(prev.last, g.last); continue; }
      merged.push({ ...g });
    }
    if (!merged.length || merged[0].first > 0.3) { push(0, [null, null, null, null], 'start'); kf[0].last = 0; }
    merged.forEach((g, j) => {
      const prevLast = j === 0 ? (kf.length ? 0 : -1) : merged[j - 1].last;
      const gap = Math.max(0.06, g.first - prevLast);
      const ta = g.explicit ? g.first : g.first - Math.min(0.12, gap * 0.3);
      push(Math.max(prevLast + 0.04, ta), g.grip, g.key);
      kf[kf.length - 1].last = g.last;
    });
    for (let j = 0; j < kf.length - 1; j++) {
      const gap = kf[j + 1].ta - kf[j].last;
      // leave a shape as late as possible: a held chord stays down for the whole hold and the move to the next shape takes at most
      // MOVE_MAX seconds (it used to start right after arriving and crawl across the whole hold, so a "hold this chord" step showed
      // the fingers half-lifted, drifting to the next shape)
      kf[j].td = Math.max(kf[j].ta, Math.min(Math.max(kf[j].last + Math.min(0.1, gap * 0.25), kf[j + 1].ta - MOVE_MAX), kf[j + 1].ta - 0.05));
    }
    this.kf = kf;
  }

  // the pick tip as piecewise-linear keyframes
  _buildStrokes() {
    const K = [];
    const sy = (s) => stringY(s, PICK_X, L0);
    const cz = 0.0036, hz = 0.024;
    const hover = { x: PICK_X, y: 0.04, z: 0.03 };
    K.push({ t: -10, y: hover.y, z: hover.z, ease: 1 });
    const strokes = this.c.strokes;
    strokes.forEach((s, i) => {
      const D = s.dir === 'D', first = s.ys[0], last = s.ys[s.ys.length - 1];
      const yA = sy(first), yB = sy(last);
      const span = (s.n - 1) * s.dt;
      const prevT = i ? strokes[i - 1].t + (strokes[i - 1].n - 1) * strokes[i - 1].dt : -1;
      const pre = Math.max(0.03, Math.min(0.1, (s.t - prevT) * 0.4));
      const post = 0.03;
      const dy = s.n > 1 ? 0.016 : 0.012;
      K.push({ t: s.t - pre, y: yA + (D ? 1 : -1) * 0.028, z: hz, ease: 1 });
      K.push({ t: s.t, y: yA, z: cz });
      if (s.n > 1) K.push({ t: s.t + span, y: yB, z: cz });
      K.push({ t: s.t + span + post, y: yB + (D ? -1 : 1) * dy, z: 0.012, ease: 1 });
    });
    // enforce increasing times
    for (let i = 1; i < K.length; i++) if (K[i].t <= K[i - 1].t + 1e-4) K[i].t = K[i - 1].t + 1e-3;
    K.push({ t: (K[K.length - 1].t) + 0.4, y: hover.y, z: hover.z, ease: 1 });
    K.push({ t: 1e6, y: hover.y, z: hover.z, ease: 1 });
    this.pk = K;
  }

  _buildStrings() {
    this.on = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
    for (const e of this.events) for (const n of e.notes) this.on[n.s].push({ t: n.t, vel: n.vel ?? 0.8 });
    for (const s in this.on) this.on[s].sort((a, b) => a.t - b.t);
  }

  stringAmp(s, t) {
    const a = this.on[s]; if (!a.length) return 0;
    let lo = 0, hi = a.length - 1, k = -1;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (a[mid].t <= t) { k = mid; lo = mid + 1; } else hi = mid - 1; }
    if (k < 0) return 0;
    const d = t - a[k].t;
    return a[k].vel * Math.exp(-d / 0.45) * Math.min(1, d / 0.01 + 0.0);
  }

  // left hand at time t (guitar frame): { xc, ym, tips[4] {x,y,z}, pressed[4] }
  leftAt(t) {
    const kf = this.kf;
    let j = 0;
    for (let k = 0; k < kf.length; k++) if (t >= kf[k].ta) j = k;
    const A = kf[j], B = kf[j + 1];
    if (!B || t < A.td) return { xc: A.xc, ym: A.ym, ybar: A.ybar, at: A.at, tips: A.tips, pressed: A.pressed, grip: A.grip };
    const u = smooth((t - A.td) / Math.max(0.03, B.ta - A.td)), it = Math.min(1, (t - A.td) / Math.max(0.03, B.ta - A.td));
    const tips = [], pressed = [];
    for (let i = 0; i < 4; i++) {
      const a = A.tips[i], b = B.tips[i];
      const same = A.pressed[i] && B.pressed[i] && a.x === b.x && a.y === b.y;
      const p = same ? { ...a } : { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) };
      if (!same && A.pressed[i] && B.pressed[i]) p.z += 0.016 * Math.sin(Math.PI * it);
      else if (!same && (A.pressed[i] || B.pressed[i])) p.z += 0.006 * Math.sin(Math.PI * it);
      tips.push(p); pressed.push(same || (it < 0.08 && A.pressed[i]) || (it > 0.92 && B.pressed[i]));
    }
    return { xc: lerp(A.xc, B.xc, u), ym: lerp(A.ym, B.ym, u), ybar: lerp(A.ybar, B.ybar, u), at: A.at.map((x, i) => lerp(x, B.at[i] || 0, u)), tips, pressed, grip: it < 0.5 ? A.grip : B.grip };
  }

  // pick tip (guitar frame) at time t
  pickAt(t) {
    const K = this.pk;
    let lo = 0, hi = K.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (K[mid].t <= t) lo = mid; else hi = mid; }
    const a = K[lo], b = K[hi];
    let u = (t - a.t) / (b.t - a.t);
    if (b.ease) u = smooth(u);
    return { x: PICK_X + 0.0, y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) };
  }

  // beat (0-based index into this.beats) active at time t, or -1
  beatAt(t) {
    let k = -1; const B = this.beats;
    for (let i = 0; i < B.length; i++) { if (B[i].t <= t + 1e-6) k = i; else break; }
    if (k >= 0 && t - B[k].t > 1.2) return -1;
    return k;
  }

  // every sounding thing (for the audio scheduler): [{ t, kind, midi, vel, dur }]
  audioItems(metronome) {
    const out = [];
    for (const e of this.events) {
      if (e.kind === 'clap') out.push({ t: e.t, kind: 'clap', vel: e.vel });
      else if (e.kind === 'tone') out.push({ t: e.t, kind: 'tone', midi: e.notes[0].midi, dur: e.dur });
      else for (const n of e.notes) out.push({ t: n.t, kind: 'pluck', midi: n.midi, vel: n.vel });
    }
    if (metronome) for (const b of this.beats) out.push({ t: b.t, kind: 'click', accent: b.accent });
    for (const c of this.countIn) out.push({ t: c.t, kind: 'click', accent: c.accent, ci: true });
    out.sort((a, b) => a.t - b.t);
    return out;
  }
}
