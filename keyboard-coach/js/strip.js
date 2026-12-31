// The notation strip: a staff for each hand that scrolls with the beat. The playhead is fixed; notes arrive from the right.
// Shows the note value (shape), the note name under the note, the finger number above it (in the finger's colour) and the beat count.
import { stepsFromC4, nameOf, accidental } from './kbd.js';
import { FINGER_COLORS } from './rig.js';

const INK = '#2a2230', FAINT = '#c9c0d3';
const TREBLE_BOTTOM = 2;   // E4: the bottom line of the treble staff, in steps above C4
const BASS_BOTTOM = -10;   // G2: the bottom line of the bass staff

function noteShape(beats) {
  if (beats >= 3.9) return { open: true, stem: false, flags: 0, dots: 0 };       // whole
  if (beats >= 2.9) return { open: true, stem: true, flags: 0, dots: 1 };        // dotted half
  if (beats >= 1.9) return { open: true, stem: true, flags: 0, dots: 0 };        // half
  if (beats >= 1.4) return { open: false, stem: true, flags: 0, dots: 1 };       // dotted quarter
  if (beats >= 0.9) return { open: false, stem: true, flags: 0, dots: 0 };       // quarter
  if (beats >= 0.45) return { open: false, stem: true, flags: 1, dots: 0 };      // eighth
  return { open: false, stem: true, flags: 2, dots: 0 };                          // sixteenth
}

// Which notes to show: the phrase of the step that is playing (or the next one that has music)
function phraseOf(viewer, t) {
  const L = viewer.lesson; if (!L) return null;
  let i = viewer.stepAt(t);
  if (!L.steps[i].play || !L.steps[i].play._ev || !L.steps[i].play._ev.length) {
    const nxt = L.steps.findIndex((s, k) => k > i && s.play && s.play._ev && s.play._ev.length);
    if (nxt < 0) return null;
    i = nxt;
  }
  return i;
}

export function drawStrip(canvas, viewer, t) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), W = canvas.clientWidth || 600, H = canvas.clientHeight || 150;
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const step = phraseOf(viewer, t);
  if (step === null) {
    g.fillStyle = '#6f6579'; g.font = '700 14px "Trebuchet MS", system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('No notes in this step. Watch the hands, then press next.', W / 2, H / 2);
    return;
  }
  const pl = viewer.lesson.steps[step].play, spb = 60 / (pl.bpm || 60), notes = viewer.perf.notes.filter((n) => n.step === step);
  const hasR = notes.some((n) => n.hand === 'R'), hasL = notes.some((n) => n.hand === 'L'), both = hasR && hasL;
  const sp = both ? 8 : 10, half = sp / 2;
  const staves = [];
  if (both) { staves.push({ hand: 'R', bottom: 62, base: TREBLE_BOTTOM, label: 'Right hand' }, { hand: 'L', bottom: 116, base: BASS_BOTTOM, label: 'Left hand' }); }
  else staves.push({ hand: hasR ? 'R' : 'L', bottom: 88, base: hasR ? TREBLE_BOTTOM : BASS_BOTTOM, label: hasR ? 'Right hand' : 'Left hand' });
  const playX = Math.min(120, W * 0.2) + 36, pxBeat = Math.max(46, Math.min(78, (W - playX - 20) / Math.max(4, Math.min(8, pl._beats))));
  const xOf = (tt) => playX + ((tt - t) / spb) * pxBeat;
  const t0 = viewer.starts[step] + viewer.lesson.steps[step]._dur + viewer.lesson.steps[step]._lead;

  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  // staff lines, clef words
  for (const s of staves) {
    g.strokeStyle = FAINT; g.lineWidth = 1;
    for (let i = 0; i < 5; i++) { const yy = s.bottom - i * sp; g.beginPath(); g.moveTo(8, yy); g.lineTo(W - 6, yy); g.stroke(); }
    g.fillStyle = INK; g.font = '800 ' + Math.round(sp * 4.6) + 'px "Noto Music","Apple Symbols","Segoe UI Symbol","Times New Roman",serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText(s.hand === 'R' ? '𝄞' : '𝄢', 12, s.hand === 'R' ? s.bottom + sp * 1.4 : s.bottom - sp * 0.4);
    g.fillStyle = '#6f6579'; g.font = '800 10px "Trebuchet MS", system-ui, sans-serif'; g.fillText(s.label.toUpperCase(), 64, s.bottom - 4 * sp - 7);
  }
  // bar lines and beat numbers (from the metronome beats of this phrase)
  const lowest = staves[staves.length - 1].bottom;
  g.textAlign = 'center';
  for (const b of viewer.perf.beats) {
    if (b.step !== step) continue;
    const x = xOf(b.t); if (x < 0 || x > W) continue;
    if (b.accent && b.t > t0 + 0.001) { g.strokeStyle = '#8c8398'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - pxBeat * 0.0 - 6, staves[0].bottom - 4 * sp); g.lineTo(x - 6, lowest); g.stroke(); }
    g.fillStyle = b.accent ? '#3b2a66' : '#8c8398'; g.font = (b.accent ? '800 ' : '700 ') + '12px "Trebuchet MS", system-ui, sans-serif';
    g.fillText(String(b.beat + 1), x, lowest + 32);
  }
  // playhead
  g.strokeStyle = 'rgba(194,72,15,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(playX, 6); g.lineTo(playX, H - 6); g.stroke();
  // notes
  const groups = new Map();
  for (const n of notes) { const k = n.hand + '|' + n.beat; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(n); }
  for (const grp of groups.values()) {
    const first = grp[0], st = staves.find((s) => s.hand === first.hand); if (!st) continue;
    const x = xOf(first.t); if (x < -20 || x > W + 20) continue;
    const shape = noteShape(first.dur / spb);
    const pos = (n) => st.bottom - (stepsFromC4(n.midi) - st.base) * half;
    const ys = grp.map(pos), mid = st.bottom - 2 * sp;
    const up = (ys.reduce((a, b) => a + b, 0) / ys.length) >= mid;
    const sounding = t >= first.t - 0.02 && t < first.off;
    for (const n of grp) {
      const yy = pos(n), stp = stepsFromC4(n.midi) - st.base;
      // ledger lines
      g.strokeStyle = INK; g.lineWidth = 1.2;
      if (stp < 0) for (let k = -2; k >= stp - (stp % 2 ? 0 : 0); k -= 2) { if (k < stp - 0.5) break; const ly = st.bottom - k * half; g.beginPath(); g.moveTo(x - 9, ly); g.lineTo(x + 9, ly); g.stroke(); }
      if (stp > 8) for (let k = 10; k <= stp; k += 2) { const ly = st.bottom - k * half; g.beginPath(); g.moveTo(x - 9, ly); g.lineTo(x + 9, ly); g.stroke(); }
      // head
      g.save(); g.translate(x, yy); g.rotate(-0.35);
      g.beginPath(); g.ellipse(0, 0, half * 1.35, half * 1.0, 0, 0, 6.2832);
      if (sounding) { g.shadowColor = FINGER_COLORS[n.f - 1]; g.shadowBlur = 12; }
      if (shape.open) { g.fillStyle = '#fffdf8'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); } else { g.fillStyle = sounding ? FINGER_COLORS[n.f - 1] : INK; g.fill(); }
      g.restore(); g.shadowBlur = 0;
      if (accidental(n.midi)) { g.fillStyle = INK; g.font = '800 ' + Math.round(sp * 2) + 'px "Noto Music","Apple Symbols","Segoe UI Symbol",serif'; g.textAlign = 'right'; g.fillText('♯', x - half * 1.9, yy + half * 0.8); }
      if (shape.dots) { g.fillStyle = INK; g.beginPath(); g.arc(x + half * 2.4, yy - (stp % 2 ? 0 : half * 0.8), 1.8, 0, 6.2832); g.fill(); }
      // name under (or over) the staff stack
    }
    if (shape.stem) {
      const yMin = Math.min(...ys), yMax = Math.max(...ys), len = sp * 3.4;
      g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath();
      if (up) { g.moveTo(x + half * 1.3, yMax); g.lineTo(x + half * 1.3, yMin - len); } else { g.moveTo(x - half * 1.3, yMin); g.lineTo(x - half * 1.3, yMax + len); }
      g.stroke();
      for (let f = 0; f < shape.flags; f++) { const fy = up ? yMin - len + f * 4 : yMax + len - f * 4; g.beginPath(); const sx = up ? x + half * 1.3 : x - half * 1.3; g.moveTo(sx, fy); g.quadraticCurveTo(sx + (up ? 9 : 9), fy + (up ? 4 : -4), sx + 6, fy + (up ? 11 : -11)); g.stroke(); }
    }
    // finger numbers above the topmost head of the group, names under the lowest staff
    const yTop = Math.min(...ys) - (up ? sp * 3.4 + 4 : 4);
    grp.slice().sort((a, b) => ys[grp.indexOf(a)] - ys[grp.indexOf(b)]).forEach((n, k) => {
      const cy = Math.max(10, yTop - 9 - k * 14);
      g.fillStyle = FINGER_COLORS[n.f - 1]; g.beginPath(); g.arc(x, cy, 6.5, 0, 6.2832); g.fill();
      g.fillStyle = n.f === 3 ? '#2b2200' : '#fff'; g.font = '800 10px "Trebuchet MS", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n.f), x, cy + 0.5); g.textBaseline = 'alphabetic';
    });
    g.fillStyle = sounding ? '#3b2a66' : '#6f6579'; g.font = (sounding ? '800 ' : '700 ') + '11px "Trebuchet MS", system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText(grp.slice().sort((a, b) => a.midi - b.midi).map((n) => nameOf(n.midi).replace(/\d/, '')).join(' '), x, st.bottom + 15 + (st.hand === 'R' && staves.length > 1 ? 0 : 0));
  }
  g.restore();
}
