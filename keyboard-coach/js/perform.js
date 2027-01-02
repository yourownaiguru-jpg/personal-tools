// Turns the scores of a lesson into a performance: when every key goes down, which finger is on it, and where each hand is at any
// moment. It is a pure function of time, so the picture and the sound are driven by the same clock and cannot drift apart.
//
// Score text (one hand): notes separated by spaces. A note is NAME.FINGER with an optional *BEATS (default 1):
//   C4.1 D4.2 E4.3*2     a chord joins notes with +:  C4.1+E4.3+G4.5*2     a rest is  _*2
// A step of a lesson may carry   play: { bpm, rh: '...', lh: '...', pos: { R: 'C4', L: 'C3' }, lead, meter: [4, 4] }
//   pos puts the right thumb (R) / left little finger (L) on that key: the hand "position" before any note is played.
import { KB, midiOf, isWhite, keyX, handOffsetX, contactPoint, FINGER_OFF, ON_WHITE } from './kbd.js';
const BLACK_X = []; for (let m = KB.firstMidi; m <= KB.lastMidi; m++) if (!isWhite(m)) BLACK_X.push(keyX(m));

export const REACH = 0.3;     // seconds a finger takes to travel to its next key
// thumb under, finger over: when the crossing note sounds the hand is half of the way and turned a little, so that the finger before it still holds
// its key while the thumb passes under the palm (or while the finger passes over the thumb)
const CROSS = { part: 0.5, turn: 26 * Math.PI / 180 };
// where the wrist stands: above the key tops, in front of the keys, outwards (metres); yb / zb: higher and closer for black keys
export const STAND = { y: 0.033, yb: 0.008, z: 0.06, zb: 0.012, out: 0.009, pitch: 8 * Math.PI / 180 };
const HOVER = 0.0028;            // metres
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
    const mine = notes.filter((n) => n.hand === h), dir = h === 'R' ? 1 : -1;
    const list = [...posEv[h].map((p) => ({ t: p.t, x: p.x })), ...mine.map((n) => ({ t: n.t, x: keyX(n.midi) - handOffsetX(h, n.f) }))];
    // crossings: see CROSS; the hand follows straight after
    mine.forEach((n, i) => {
      const a = mine[i - 1]; if (!a || n.t - a.t < 0.02 || n.step !== a.step) return;
      const up = (n.midi - a.midi) * dir;
      const to = keyX(n.midi) - handOffsetX(h, n.f), from = keyX(a.midi) - handOffsetX(h, a.f), nx = mine[i + 1], far = Math.abs(to - from) / KB.whiteW;
      const cross = ((up > 0 && n.f === 1 && a.f > 1) || (up < 0 && a.f === 1 && n.f > 1)) && far <= 4.2;
      // a small step of the hand (a key left out between two fingers) is quick and partly a stretch, so the finger before can hold its key
      if (!cross && (far < 0.25 || far > 1.3 || n.f === a.f || a.off < n.t - 0.2)) return;
      const e = list.find((q) => q.t === n.t); e.x = from + (to - from) * (cross ? CROSS.part : 0.75); if (cross) e.yaw = -dir * CROSS.turn; else e.prep = 0.2;
      list.push({ t: n.t + Math.min(0.32, 0.6 * (nx ? nx.t - n.t : 1)), x: to });
    });
    list.sort((a, b) => a.t - b.t);
    // notes played together (a chord) share one anchor: keep the first of each instant
    const L = [];
    for (const a of list) { const l = L[L.length - 1]; if (l && Math.abs(l.t - a.t) < 0.02) continue; L.push(a); }
    anchors[h] = L;
  }
  const byDigit = {};
  for (const n of notes) (byDigit[n.hand + n.f] = byDigit[n.hand + n.f] || []).push(n);

  // the middle of a hand and how far it is turned, at time t
  const anchorAt = (h, t) => {
    const L = anchors[h]; if (!L.length) return null;
    const at = (a) => ({ x: a.x, yaw: a.yaw || 0 });
    for (let k = 1; k < L.length; k++) { // before the first note the hand already waits over its position
      const prep = Math.min(L[k].prep || 0.42, (L[k].t - L[k - 1].t) * 0.8), s = L[k].t - prep;
      if (t < s) return at(L[k - 1]);
      if (t <= L[k].t) { const u = ss((t - s) / prep), p = at(L[k - 1]), q = at(L[k]); return { x: p.x + (q.x - p.x) * u, yaw: p.yaw + (q.yaw - p.yaw) * u }; }
    }
    return at(L[L.length - 1]);
  };
  // long fingers that reach in between the black keys keep clear of them
  const clear = (x, z) => {
    const deep = ss((KB.frontZ - z - 0.03) / 0.008); let m = x;
    for (const b of BLACK_X) { const d = Math.abs(x - b); if (d < 0.0119 && d > 0.003) m = x + Math.sign(x - b) * (0.0119 - d) * ss((d - 0.003) / 0.004) * deep; }
    return m;
  };
  // where finger f waits: it turns about the wrist with the hand
  const home = (h, f, t) => {
    const a = anchorAt(h, t); if (!a) return null;
    const o = h === 'R' ? STAND.out : -STAND.out, x = handOffsetX(h, f) - o, d = ON_WHITE[f - 1] + STAND.z, c = Math.cos(a.yaw), s = Math.sin(a.yaw);
    const z = KB.frontZ + STAND.z - (d * c - x * s); return { x: clear(a.x + o + x * c + d * s, z), z };
  };

  // key pressed amount (0..1) of one note at time t
  const pressOf = (n, t) => {
    if (t < n.t - DOWN) return 0;
    if (t < n.t) return ss((t - (n.t - DOWN)) / DOWN);
    if (t < n.off) return 1;
    return 1 - ss((t - n.off) / UP);
  };

  // 1 when a fingertip at x would bump into a black key, 0 when it is clear of it
  const overBlack = (x) => { let w = 0; for (const b of BLACK_X) w = Math.max(w, ss((0.0117 - Math.abs(x - b)) / 0.004)); return w; };
  // state of the five digits of one hand at time t
  function digits(h, t) {
    const out = [];
    for (let f = 1; f <= 5; f++) {
      const ev = byDigit[h + f] || [];
      const hm = home(h, f, t);
      if (hm === null) { out.push(null); continue; }
      const hx = hm.x;
      let x = hx, z = null, y = null, press = 0, lift = 0, midi = 0, wBlack = 0, use = 0, held = 0;
      let hz = hm.z, hy = KB.topY;
      x = hx; z = hz; y = hy;
      for (const n of ev) {
        const k = contactPoint(n.midi, f);
        let w, left = 0;
        if (t < n.t - REACH) w = 0;
        else if (t < n.t) w = ss((t - (n.t - REACH)) / REACH);
        else if (t < n.off) w = 1;
        else w = 1 - ss((t - n.off) / SETTLE);
        if (w > 0) {
          use = Math.max(use, w); if (t < n.off) held = Math.max(held, w);
          // a released finger that the hand leaves behind (thumb under, finger over) lets go at once and comes along
          let kx = k.x;
          if (t >= n.off && Math.abs(k.x - hx) > 0.014) { const u = ss((t - n.off) / 0.04); left = u; kx += (hx + Math.sign(k.x - hx) * 0.014 - k.x) * u; }
          x += (kx - x) * w; z += (k.z - z) * w; y += (k.y - y) * w;
          if (!k.white) wBlack = Math.max(wBlack, t < n.t ? ss((t - (n.t - 0.18)) / 0.18) : w); // the wrist goes in and up late, when the finger before has done its work
          // a gentle arc: the finger rises while it travels to a key that is not where it is
          if (t < n.t && t >= n.t - REACH) { const u = (t - (n.t - REACH)) / REACH, dist = Math.abs(k.x - hx) + (k.white ? 0 : 0.03); lift = Math.max(lift, Math.min(1, 0.35 + dist / 0.1) * Math.sin(Math.PI * u) * 0.9); }
        }
        const p = pressOf(n, t) * (1 - left);
        if (p > press) { press = p; midi = n.midi; }
      }
      // a finger that is not needed waits just above its key, and goes over a black key that is in its way while the hand travels
      const over = f === 1 ? 0 : overBlack(x) * ss((KB.frontZ - z - 0.03) / 0.006);
      out.push({ f, x, y, z, held, press, lift, midi, wBlack, hover: HOVER * (1 - use) + over * Math.max(0, KB.topY + KB.blackUp + 0.002 - y) * (1 - Math.max(held, press)) });
    }
    // fingers that wait make room: beside a neighbour that plays, and above the thumb when it is under them
    const th = out[0], sg = h === 'R' ? 1 : -1;
    for (let i = 1; i < 5; i++) {
      const d = out[i]; if (!d) continue; const idle = 1 - Math.max(d.held, d.press);
      for (const j of [i - 1, i + 1]) { const o = out[j]; if (!o || j < 1 || Math.max(o.held, o.press) < 1 - idle) continue; const side = (j > i ? 1 : -1) * sg, gap = (o.x - d.x) * side; if (gap < 0.0165) d.x -= side * (0.0165 - gap) * idle; }
      if (th) d.hover += 0.016 * idle * ss((0.03 - Math.hypot(d.x - th.x, (d.z - th.z) * 0.7)) / 0.012);
    }
    return out;
  }

  // everything at time t
  function evalAt(t) {
    const res = { keys: {}, hands: {} };
    for (const h of ['R', 'L']) {
      const ax = anchorAt(h, t);
      if (ax === null) { res.hands[h] = null; continue; }
      const ds = digits(h, t);
      const wb = Math.max(0, ...ds.map((d) => (d ? d.wBlack : 0)));
      res.hands[h] = { x: ax.x, yaw: ax.yaw, wb, digits: ds };
    }
    for (const n of notes) {
      const p = pressOf(n, t);
      if (p > 0) { const k = res.keys[n.midi]; if (!k || p > k.press) res.keys[n.midi] = { press: p, f: n.f, hand: n.hand }; }
    }
    return res;
  }
  return { notes, beats, anchors, evalAt, pressOf };
}
