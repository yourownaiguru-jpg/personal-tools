// Content checks: run with `node tests/validate.mjs`. Fails (exit 1) if the plan, drills, lessons or scores are inconsistent.
import { DRILLS } from '../js/drills.js';
import { WEEKS, LEVELS, CHECKUPS, sessionMinutes, shortVersion, dailyCard } from '../js/curriculum.js';
import { LESSONS, LESSON_BY_ID } from '../js/lessons.js';
import { POSES } from '../js/poses.js';
import { BASICS, PARENT, BUY, CARE, SAFETY, PRACTICE } from '../js/basics.js';
import { stepTiming, buildPerf } from '../js/perform.js';
import { midiOf, KB } from '../js/kbd.js';
let bad = 0; const fail = (m) => { console.log('FAIL', m); bad++; };
if (WEEKS.length !== 52) fail('need 52 weeks');
const lv = LEVELS.map((l) => WEEKS.filter((w) => w.level === l.id).length);
if (lv.join('/') !== '13/26/13') fail('levels must be 13/26/13, got ' + lv.join('/'));
for (const n of [13, 26, 39, 52]) if (!WEEKS[n - 1].checkup) fail(`week ${n}: check-up expected`);
if (Object.keys(CHECKUPS).length !== 4) fail('need 4 check-ups');
const ids = new Set();
for (const w of WEEKS) {
  if (w.sessions.length !== 2) fail(`week ${w.n}: need 2 sessions`);
  if (w.scene && !LESSON_BY_ID[w.scene]) fail(`week ${w.n}: unknown scene ${w.scene}`);
  if (!w.goal || !w.tip || !w.theme) fail(`week ${w.n}: missing text`);
  for (const s of w.sessions) {
    if (ids.has(s.id)) fail('dup session ' + s.id); ids.add(s.id);
    const m = sessionMinutes(s); if (m < 38 || m > 42) fail(`${s.id}: ${m} min`);
    const kinds = s.blocks.map((b) => DRILLS[b.id]?.kind);
    if (kinds[0] !== 'warmup') fail(`${s.id}: must start with a warm-up`);
    if (kinds[kinds.length - 1] !== 'cooldown') fail(`${s.id}: must end with a cool-down`);
    for (const b of s.blocks) if (!DRILLS[b.id]) fail(`${s.id}: unknown drill ${b.id}`);
    const sh = shortVersion(s, DRILLS).reduce((a, b) => a + b.mins, 0); if (sh < 23 || sh > 27) fail(`${s.id}: short version ${sh} min`);
  }
  const dc = dailyCard(w), dm = dc.reduce((a, b) => a + b.mins, 0); if (dm !== 10) fail(`week ${w.n}: daily card ${dm} min`);
  for (const b of dc) if (!DRILLS[b.id]) fail(`week ${w.n}: daily drill ${b.id}`);
}
if (ids.size !== 104) fail('need 104 sessions');
const KINDS = ['warmup', 'skill', 'song', 'reading', 'rhythm', 'theory', 'play', 'ear', 'cooldown', 'daily'];
for (const [id, d] of Object.entries(DRILLS)) {
  for (const k of ['name', 'kind', 'how', 'watch', 'easier', 'harder']) if (!d[k]) fail(`${id}: ${k}`);
  if (!KINDS.includes(d.kind)) fail(`${id}: kind ${d.kind}`);
  if (!d.cues || d.cues.length < 2 || d.cues.length > 3) fail(`${id}: needs 2-3 cues`);
  if (!d.scene || !LESSON_BY_ID[d.scene]) fail(`${id}: unknown scene ${d.scene}`);
}
if (Object.keys(DRILLS).length < 80) fail('need 80+ drills');
const used = new Set(WEEKS.flatMap((w) => w.sessions.flatMap((s) => s.blocks.map((b) => b.id))));
const unused = Object.keys(DRILLS).filter((d) => !used.has(d)); if (unused.length) console.log('note: drills not in the plan:', unused.join(', '));
if (LESSONS.length < 16) fail('need 16+ lessons');
let notes = 0;
for (const l of LESSONS) {
  if (!l.steps.length) fail(`${l.id}: no steps`);
  try { stepTiming(l); const perf = buildPerf(l, l.steps.map((_, i) => i * 10)); notes += perf.notes.length; for (const n of perf.notes) if (n.midi < KB.firstMidi || n.midi > KB.lastMidi) fail(`${l.id}: note ${n.midi} outside the 61-key range`); } catch (e) { fail(`${l.id}: score error ${e.message}`); }
  for (const [i, st] of l.steps.entries()) {
    if (!st.cap || !st.txt) fail(`${l.id} step ${i + 1}: caption or text`);
    for (const a of Object.keys(l.actors)) {
      const sp = st[a]?.pose; const names = sp ? (Array.isArray(sp) ? [sp[0]] : typeof sp === 'string' ? [sp] : []) : [];
      for (const n of names) if (!POSES[n]) fail(`${l.id} step ${i + 1}: pose ${n}`);
    }
    for (const a of ['A', 'P']) if (st[a] && !l.actors[a]) fail(`${l.id} step ${i + 1}: unknown actor ${a}`);
    for (const m of st.marks || []) for (const k of [...(m.keys || []), ...(m.key ? [m.key] : []), ...(m.from ? [m.from, m.to] : [])]) { try { midiOf(k); } catch (e) { fail(`${l.id} step ${i + 1}: bad key ${k}`); } }
  }
  for (const a of Object.keys(l.init || {})) if (!l.actors[a]) fail(`${l.id}: init actor ${a}`);
}
for (const c of [...BASICS, ...PARENT, ...BUY, ...CARE, ...SAFETY, ...PRACTICE]) { if (!c.items?.length) fail(`card ${c.title}: no items`); if (c.scene && !LESSON_BY_ID[c.scene]) fail(`card ${c.title}: scene`); }
console.log(`weeks ${WEEKS.length}, sessions ${ids.size}, drills ${Object.keys(DRILLS).length}, lessons ${LESSONS.length}, steps ${LESSONS.reduce((a, l) => a + l.steps.length, 0)}, scored notes ${notes}, per level ${lv.join('/')}`);
console.log(bad ? `${bad} problem(s)` : 'all content checks passed');
process.exit(bad ? 1 : 0);
