// Turns the scores of a lesson into a performance: when every key goes down, which finger is on it, and where each hand is at any
// moment. It is a pure function of time, so the picture and the sound are driven by the same clock and cannot drift apart.
//
// Score text (one hand): notes separated by spaces. A note is NAME.FINGER with an optional *BEATS (default 1):
//   C4.1 D4.2 E4.3*2     a chord joins notes with +:  C4.1+E4.3+G4.5*2     a rest is  _*2
// A step of a lesson may carry   play: { bpm, rh: '...', lh: '...', pos: { R: 'C4', L: 'C3' }, lead, meter: [4, 4] }
//   pos puts the right thumb (R) / left little finger (L) on that key: the hand "position" before any note is played.
import { KB, midiOf, isWhite, keyX, handOffsetX, contactPoint, FINGER_OFF } from './kbd.js';

export const REACH = 0.3;     // seconds a finger takes to travel to its next key
export const SETTLE = 0.28;   // seconds a finger takes to drift home after a key is let go
export const DOWN = 0.05;     // seconds the key travels down (it reaches the bottom exactly at the note time)
export const UP = 0.09;       // seconds the key takes to come back up
const ss = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

export function parseTrack(str, hand) {
  const out = []; let beat = 0;
  for (const tok of String(str || '').trim().split(/\s+/).filter(Boolean)) {
    const [body, d] = tok.split('*'); const dur = d === undefined ? 1 : +d;
    if (!(dur > 0)) throw new Error('Bad duration in ' + tok);
    if (body !== '_') for (const part of body.split('+')) {
      const m = /^([A-G][#b]?-?\d)\.([1-5])$/.exec(part);
      if (!m) throw new Error('Bad note ' + part + ' in "' + str + '"');
      out.push({ hand, name: m[1], midi: midiOf(m[1]), f: +m[2], beat, dur });
    }
    beat += dur;
  }
  out.beats = beat;
  return out;
}

// Step timing shared by the viewer: starts, dur (the move) and hold (the rest of the step; long enough for the notes).
export function stepTiming(lesson) {
  let clock = 0; const starts = [];
  lesson.steps.forEach((st) => {
    const pl = st.play;
    if (pl && !pl._ev) {
      pl._ev = [...parseTrack(pl.rh, 'R'), ...parseTrack(pl.lh, 'L')];
      pl._beats = Math.max(parseTrack(pl.rh, 'R').beats, parseTrack(pl.lh, 'L').beats);
    }
    st._dur = st.dur ?? 1.1;
    const lead = pl ? (pl.lead ?? 0.35) : 0, len = pl ? pl._beats * 60 / (pl.bpm || 60) : 0;
    st._lead = lead; st._len = len;
    st._hold = st.hold ?? (pl && len > 0 ? lead + len + 0.8 : 1.6);
    starts.push(clock);
    clock += st._dur + st._hold;
  });
  return { starts, total: clock };
}

export function buildPerf(lesson, starts) {
  const notes = [], beats = [], posEv = { R: [], L: [] };
  lesson.steps.forEach((st, i) => {
    const pl = st.play; if (!pl) return;
    const t0 = starts[i] + st._dur + st._lead, spb = 60 / (pl.bpm || 60), meter = pl.meter || [4, 4];
    if (pl.pos) for (const h of ['R', 'L']) if (pl.pos[h]) {
      const m = midiOf(pl.pos[h]);
      // R: the key under the thumb; L: the key under the little finger. The hand centre is two white keys on from there.
      const f = h === 'R' ? 1 : 5;
      posEv[h].push({ t: starts[i] + st._dur, x: keyX(m) - handOffsetX(h, f), black: !isWhite(m) });
    }
    for (const e of pl._ev) {
      const on = t0 + e.beat * spb, nxtSame = pl._ev.some((o) => o !== e && o.hand === e.hand && o.f === e.f && o.beat > e.beat && o.beat < e.beat + e.dur + 0.01);
      const full = e.dur * spb;
      // articulation: legato (held to the next note), normal, or staccato (short and bouncy)
      const frac = pl.art === 'stac' ? 0.22 : pl.art === 'leg' ? 0.97 : nxtSame ? 0.78 : 0.9;
      notes.push({ ...e, step: i, t: on, dur: full, off: on + Math.max(pl.art === 'stac' ? 0.1 : 0.12, full * frac), black: !isWhite(e.midi), vel: pl.vel ?? 0.8 });
    }
    // metronome beats for this phrase
    const nb = Math.ceil(pl._beats - 1e-6);
    for (let b = 0; b < nb; b++) beats.push({ t: t0 + b * spb, accent: b % meter[0] === 0, step: i, beat: b % meter[0] });
  });
  notes.sort((a, b) => a.t - b.t);
  beats.sort((a, b) => a.t - b.t);

  // hand anchors: the x of the middle of each hand, reached at the moment of its notes (and at the end of a "pos")
  const anchors = { R: [], L: [] };
  for (const h of ['R', 'L']) {
    const list = [...posEv[h].map((p) => ({ t: p.t, x: p.x })), ...notes.filter((n) => n.hand === h).map((n) => ({ t: n.t, x: keyX(n.midi) - handOffsetX(h, n.f) }))];
    list.sort((a, b) => a.t - b.t);
    // notes played together (a chord) share one anchor: keep the first of each instant
    const L = [];
    for (const a of list) { const l = L[L.length - 1]; if (l && Math.abs(l.t - a.t) < 0.02) continue; L.push(a); }
    anchors[h] = L;
  }
  const byDigit = {};
  for (const n of notes) (byDigit[n.hand + n.f] = byDigit[n.hand + n.f] || []).push(n);

  const anchorX = (h, t) => {
    const L = anchors[h]; if (!L.length) return null;
    if (t <= L[0].t - 0.01 && L.length) {
      const prep = 0.35; return L[0].x; // before the first note the hand already waits over its position
    }
    let cur = L[0].x;
    for (let k = 1; k < L.length; k++) {
      const prevT = L[k - 1].t, gap = L[k].t - prevT, prep = Math.min(0.42, gap * 0.8), s = L[k].t - prep;
      if (t < s) return cur;
      if (t <= L[k].t) return L[k - 1].x + (L[k].x - L[k - 1].x) * ss((t - s) / prep);
      cur = L[k].x;
    }
    return cur;
  };
  const home = (h, f, t) => { const ax = anchorX(h, t); return ax === null ? null : ax + handOffsetX(h, f); };

  // key pressed amount (0..1) of one note at time t
  const pressOf = (n, t) => {
    if (t < n.t - DOWN) return 0;
    if (t < n.t) return ss((t - (n.t - DOWN)) / DOWN);
    if (t < n.off) return 1;
    return 1 - ss((t - n.off) / UP);
  };

  // state of the five digits of one hand at time t
  function digits(h, t) {
    const out = [];
    for (let f = 1; f <= 5; f++) {
      const ev = byDigit[h + f] || [];
      const hx = home(h, f, t);
      if (hx === null) { out.push(null); continue; }
      let x = hx, z = null, y = null, black = 0, press = 0, lift = 0, midi = 0, wBlack = 0;
      let hz = KB.frontZ - (f === 1 ? 0.03 : f === 5 ? 0.034 : 0.042), hy = KB.topY;
      x = hx; z = hz; y = hy;
      for (const n of ev) {
        const k = contactPoint(n.midi, f);
        let w;
        if (t < n.t - REACH) w = 0;
        else if (t < n.t) w = ss((t - (n.t - REACH)) / REACH);
        else if (t < n.off) w = 1;
        else w = 1 - ss((t - n.off) / SETTLE);
        if (w > 0) {
          x += (k.x - x) * w; z += (k.z - z) * w; y += (k.y - y) * w;
          if (!k.white) wBlack = Math.max(wBlack, w);
          // a gentle arc: the finger rises while it travels to a key that is not where it is
          if (t < n.t && t >= n.t - REACH) { const u = (t - (n.t - REACH)) / REACH, dist = Math.abs(k.x - hx) + (k.white ? 0 : 0.03); lift = Math.max(lift, Math.min(1, 0.35 + dist / 0.1) * Math.sin(Math.PI * u) * 0.9); }
        }
        const p = pressOf(n, t);
        if (p > press) { press = p; midi = n.midi; }
      }
      out.push({ f, x, y, z, press, lift, midi, wBlack });
    }
    return out;
  }

  // everything at time t
  function evalAt(t) {
    const res = { keys: {}, hands: {} };
    for (const h of ['R', 'L']) {
      const ax = anchorX(h, t);
      if (ax === null) { res.hands[h] = null; continue; }
      const ds = digits(h, t);
      const wb = Math.max(0, ...ds.map((d) => (d ? d.wBlack : 0)));
      res.hands[h] = { x: ax, wb, digits: ds };
    }
    for (const n of notes) {
      const p = pressOf(n, t);
      if (p > 0) { const k = res.keys[n.midi]; if (!k || p > k.press) res.keys[n.midi] = { press: p, f: n.f, hand: n.hand }; }
    }
    return res;
  }
  return { notes, beats, anchors, evalAt, pressOf };
}
