// The fretting hand must show what the chord book (js/chords.js) says. Run: node tests/chord_hands.mjs
// It builds the real 3D scene (real three.js, no drawing), plays every lesson, and at each moment a chord or a note sounds it reads where
// the four fingertips and the number badges REALLY are after the hand is solved. It then checks them against the chord diagrams with
// the guitar's own geometry (which string is nearest, which fret slot the tip is in), not against the code that aims the fingers:
//   - exactly the fingers the chord uses show a badge, each badge sits at its own fingertip, and no two badges overlap
//   - each used fingertip is on the right string, in the right fret slot, close behind the fret wire, pressing the string
//   - every unused finger is lifted clear of the strings (it touches none) and has no badge
//   - the sound of the strum uses the same frets, and the lesson's rings (hl) agree with the chord book
//   - single-note steps: only the finger that plays the note has a badge and it sits on the right string and fret; open notes have none
import './headless-three.mjs';
import { CHORDS as BOOK } from '../js/chords.js';
import { fretX, stringY, stringZ, boardHalf } from '../js/guitar.js';
const { Viewer } = await import('../js/viewer.js');
const { LESSONS } = await import('../js/lessons.js');
const T = THREE;

let bad = 0, checks = 0;
const fail = (m) => { console.log('FAIL', m); bad++; };
const check = (cond, m) => { checks++; if (!cond) fail(m); return cond; };

const L = 0.58; // the lessons use the 3/4 guitar
const nearestString = (p) => { let best = 0, d = 1; for (let s = 1; s <= 6; s++) { const e = Math.abs(p.y - stringY(s, p.x, L)); if (e < d) { d = e; best = s; } } return { s: best, d }; };
const slotOf = (x) => { for (let f = 1; f <= 12; f++) if (x <= fretX(f - 1, L) && x >= fretX(f, L)) return f; return 0; };

// the expected shape: finger -> [string, fret]
const shapeOf = (name) => {
  const out = new Map();
  for (const [s, f, fin] of BOOK[name].fret) out.set(+fin, [s, f]);
  return out;
};

// Check one moment. want: Map finger -> [string, fret]. where: text for messages
function checkHand(v, want, where) {
  const d = v.diag();
  check(d.ik.handL < 0.001, `${where}: fretting hand cannot reach (IK short by ${(d.ik.handL * 1000).toFixed(1)} mm)`);
  // badges must not cover each other
  const shown = d.labels.map((p, i) => p && { p, fin: i + 1 }).filter(Boolean);
  for (let a = 0; a < shown.length; a++) for (let b = a + 1; b < shown.length; b++) {
    const A = shown[a].p, B = shown[b].p;
    check(Math.hypot(A.x - B.x, A.y - B.y, A.z - B.z) > 0.022, `${where}: badges ${shown[a].fin} and ${shown[b].fin} overlap`);
    const ta = d.tips[shown[a].fin - 1], tb = d.tips[shown[b].fin - 1];
    if (Math.abs(ta.y - tb.y) > 0.003) check(Math.sign(A.y - B.y) === Math.sign(ta.y - tb.y), `${where}: badges ${shown[a].fin} and ${shown[b].fin} are in the wrong string order`);
  }
  // every badge sits over the fretboard (its centre at most 1 mm past the edge), not hanging off the neck
  for (const { p } of shown) globalThis.__maxOver = Math.max(globalThis.__maxOver ?? -1, Math.abs(p.y) - boardHalf(p.x, L));
  for (const { p, fin } of shown) check(Math.abs(p.y) <= boardHalf(p.x, L) + 0.001, `${where}: badge ${fin} is off the neck (${((Math.abs(p.y) - boardHalf(p.x, L)) * 1000).toFixed(1)} mm past the edge)`);
  for (let i = 0; i < 4; i++) {
    const fin = i + 1, tip = d.tips[i], lab = d.labels[i], w = want.get(fin);
    if (w) {
      const [s, f] = w;
      check(!!lab, `${where}: finger ${fin} plays string ${s} fret ${f} but shows no badge`);
      if (lab) check(Math.hypot(lab.x - tip.x, lab.y - tip.y, lab.z - tip.z) < 0.03, `${where}: badge ${fin} is not at fingertip ${fin}`);
      const ns = nearestString(tip);
      check(ns.s === s && ns.d < 0.0025, `${where}: finger ${fin} should be on string ${s}, is nearest string ${ns.s} (${(ns.d * 1000).toFixed(1)} mm off)`);
      check(slotOf(tip.x) === f, `${where}: finger ${fin} should be behind fret ${f}, is in fret slot ${slotOf(tip.x)}`);
      const slot = fretX(f - 1, L) - fretX(f, L), behind = tip.x - fretX(f, L);
      check(behind > 0 && behind < 0.45 * slot, `${where}: finger ${fin} is not close behind fret ${f} (${(behind * 1000).toFixed(1)} mm from the wire, slot ${(slot * 1000).toFixed(0)} mm)`);
      check(tip.z <= stringZ(tip.x, L) + 0.0005, `${where}: finger ${fin} does not press string ${s} down (tip ${(1000 * (tip.z - stringZ(tip.x, L))).toFixed(1)} mm above it)`);
    } else {
      check(!lab, `${where}: finger ${fin} is not used but shows a badge`);
      const onBoard = tip.x < 0 && tip.x > fretX(12, L) && Math.abs(tip.y) < 0.03;
      if (onBoard) check(tip.z > stringZ(tip.x, L) + 0.005, `${where}: unused finger ${fin} touches the strings (only ${(1000 * (tip.z - stringZ(tip.x, L))).toFixed(1)} mm above them)`);
    }
  }
}

const v = Object.create(Viewer.prototype);
Object.assign(v, { scene: new T.Scene(), rigRoot: new T.Group(), marksRoot: new T.Group(), venue: 'room', look: null, _lookFailed: true, actors: {}, labels: true, cam: {}, userCam: false, _playChanged() {} });

let chordSteps = 0, chordMoments = 0, noteMoments = 0;
const seen = new Set();
for (const lesson of LESSONS) {
  if (lesson.guitar === false) continue;
  v.load(lesson, 0);
  if (!v.gtr) continue;
  lesson.steps.forEach((st, i) => {
    if (st.guitarOff || st.fn === false) return; // no badges are drawn in these steps
    const where0 = `${lesson.id} step ${i + 1} "${st.cap}"`;
    const held = typeof st.L === 'string' && BOOK[st.L] ? st.L : null;
    const evs = v.perf.events.filter((e) => e.step === i && (e.kind === 'strum' || e.kind === 'pluck'));
    const chordsHere = new Set([held, ...evs.map((e) => e.chord)].filter((c) => c && BOOK[c]));
    if (chordsHere.size) { chordSteps++; for (const c of chordsHere) seen.add(c); }
    // the rings on the fingerboard must show the chord book's shape
    if (held && st.hl && st.hl.some((h) => /^[1-4]$/.test(String(h[2])))) {
      const a = JSON.stringify(st.hl.map((h) => [h[0], h[1], String(h[2])]).sort()), b = JSON.stringify(BOOK[held].fret.map((q) => [q[0], q[1], String(q[2])]).sort());
      check(a === b, `${where0}: rings ${a} do not match the ${held} chord ${b}`);
    }
    // a step that only holds a chord: look half-way through the hold, when the shape is settled
    if (held && !evs.length) {
      v.setTime(v.starts[i] + v.durs[i] + v.holds[i] * 0.5, { stepEvent: false });
      checkHand(v, shapeOf(held), `${where0} (holding ${held})`); chordMoments++;
    }
    for (const e of evs) {
      v.setTime(e.t, { stepEvent: false });
      if (e.kind === 'strum') {
        if (e.chord === 'open') { checkHand(v, new Map(), `${where0} (open strum)`); continue; }
        const want = shapeOf(e.chord);
        // the sound: every string that rings is at the chord book's fret, and muted strings are silent
        const c = BOOK[e.chord];
        for (const n of e.notes) {
          const p = c.fret.find((q) => q[0] === n.s);
          check(!c.mute.includes(n.s) && n.fret === (p ? p[1] : 0), `${where0}: ${e.chord} strum plays string ${n.s} at fret ${n.fret}`);
        }
        checkHand(v, want, `${where0} (${e.chord} strum at ${e.t.toFixed(2)} s)`); chordMoments++;
      } else {
        const n = e.notes[0];
        let want;
        if (held && (() => { const p = BOOK[held].fret.find((q) => q[0] === n.s); return !BOOK[held].mute.includes(n.s) && n.fret === (p ? p[1] : 0); })()) want = shapeOf(held);
        else want = n.fret > 0 ? new Map([[n.finger, [n.s, n.fret]]]) : new Map();
        checkHand(v, want, `${where0} (note string ${n.s} fret ${n.fret} at ${e.t.toFixed(2)} s)`); noteMoments++;
      }
    }
    // a step with no music that holds an explicit finger list (e.g. [[2, 1, 1]]) or hovers
    if (!evs.length && !held && st.L !== undefined) {
      v.setTime(v.starts[i] + v.durs[i] + v.holds[i] * 0.5, { stepEvent: false });
      const want = new Map(Array.isArray(st.L) ? st.L.map(([s, f, fin]) => [fin, [s, f]]) : []);
      checkHand(v, want, `${where0} (L ${JSON.stringify(st.L)})`);
    }
  });
}
// the lessons must cover the chords they teach
for (const c of ['Em', 'Am', 'D', 'A', 'E', 'C', 'G']) check(seen.has(c), `no lesson step plays ${c}`);
console.log(`${chordSteps} chord steps, ${chordMoments} chord moments, ${noteMoments} single-note moments, chords ${[...seen].join(' ')}; ${checks} checks`);
console.log(bad ? `${bad} problem(s)` : 'fretting hand matches the chord book in every lesson');
console.log('max badge overhang past the fretboard edge (mm):', ((globalThis.__maxOver ?? 0) * 1000).toFixed(1));
process.exit(bad ? 1 : 0);
