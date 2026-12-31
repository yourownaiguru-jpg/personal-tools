// Content checks: run with `node tests/validate.mjs`. Fails (exit 1) if the plan, drills or 3D lessons are inconsistent.
import { DRILLS } from '../js/drills.js';
import { WEEKS, LEVELS, CHECKUPS, sessionMinutes, shortVersion } from '../js/curriculum.js';
import { LESSONS, LESSON_BY_ID } from '../js/lessons.js';
import { POSES, handState } from '../js/poses.js';
import { BOLS_REF, PARENT, BUY, CARE, SAFETY } from '../js/rules.js';
import { TAALS, BOLS, flatBols } from '../js/taals.js';
let bad = 0; const fail = (m) => { console.log('FAIL', m); bad++; };
const KINDS = ['warmup', 'theory', 'skill', 'rhythm', 'play', 'piece', 'listen', 'cooldown'];
if (WEEKS.length !== 52) fail('need 52 weeks');
const ids = new Set();
for (const w of WEEKS) {
  if (w.sessions.length !== 2) fail(`week ${w.n}: need 2 sessions`);
  if (!['beginner', 'intermediate', 'advanced'].includes(w.level)) fail(`week ${w.n}: level`);
  if (w.scene && !LESSON_BY_ID[w.scene]) fail(`week ${w.n}: unknown scene ${w.scene}`);
  if (!w.goal || !w.tip || !w.theme) fail(`week ${w.n}: missing text`);
  const dm = w.daily.reduce((a, b) => a + b.mins, 0); if (dm !== 10) fail(`week ${w.n}: daily card ${dm} min`);
  for (const b of w.daily) if (!DRILLS[b.id]) fail(`week ${w.n}: daily drill ${b.id}`);
  for (const s of w.sessions) {
    if (ids.has(s.id)) fail('dup session ' + s.id); ids.add(s.id);
    const m = sessionMinutes(s); if (m < 38 || m > 42) fail(`${s.id}: ${m} min`);
    const kinds = s.blocks.map((b) => DRILLS[b.id]?.kind);
    if (kinds[0] !== 'warmup') fail(`${s.id}: must start with a warm-up`);
    if (kinds[kinds.length - 1] !== 'cooldown') fail(`${s.id}: must end with a cool-down`);
    for (const b of s.blocks) if (!DRILLS[b.id]) fail(`${s.id}: unknown drill ${b.id}`);
    const sh = shortVersion(s, DRILLS).reduce((a, b) => a + b.mins, 0); if (sh < 22 || sh > 28) fail(`${s.id}: short version ${sh} min`);
  }
  if (w.checkup && !CHECKUPS[w.checkup]) fail(`week ${w.n}: checkup`);
}
for (const n of [13, 26, 39, 52]) if (!WEEKS[n - 1].checkup) fail(`week ${n} needs a check-up`);
for (const [id, d] of Object.entries(DRILLS)) {
  for (const k of ['name', 'kind', 'how', 'watch', 'easier', 'harder']) if (!d[k]) fail(`${id}: ${k}`);
  if (!KINDS.includes(d.kind)) fail(`${id}: kind ${d.kind}`);
  if (!d.cues || d.cues.length < 2 || d.cues.length > 4) fail(`${id}: cues`);
  if (!d.scene || !LESSON_BY_ID[d.scene]) fail(`${id}: unknown scene ${d.scene}`);
}
const used = new Set(WEEKS.flatMap((w) => w.sessions.flatMap((s) => s.blocks.map((b) => b.id))));
const unused = Object.keys(DRILLS).filter((d) => !used.has(d)); if (unused.length) console.log('note: drills not in the plan:', unused.join(', '));
for (const l of LESSONS) {
  if (!l.steps.length) fail(`${l.id}: no steps`);
  for (const [i, st] of l.steps.entries()) {
    if (!st.cap) fail(`${l.id} step ${i + 1}: no caption`);
    for (const a of Object.keys(l.actors)) {
      const sp = st[a]; if (!sp) continue;
      const pose = sp.pose; if (typeof pose === 'string' && !POSES[pose]) fail(`${l.id} step ${i + 1}: pose ${pose}`);
      for (const [key, hands] of [['R', ['R']], ['L', ['L']], ['hands', ['R', 'L']]]) {
        const name = sp[key]; if (typeof name !== 'string') continue;
        for (const hd of hands) { try { if (key === 'hands' && /^[A-Z][a-z]+(:|$)/.test(name) && !/^(Namaste)$/.test(name)) continue; handState(name, hd); } catch (e) { fail(`${l.id} step ${i + 1} ${a}.${key}: ${e.message}`); } }
      }
    }
    if (st.play) for (const b of flatBols(st.play.bols)) if (b !== '-' && !BOLS[b]) fail(`${l.id} step ${i + 1}: unknown bol ${b}`);
    if (st.play && st.play.taal && !TAALS[st.play.taal]) fail(`${l.id} step ${i + 1}: taal`);
  }
}
for (const [id, t] of Object.entries(TAALS)) {
  const n = flatBols(t.bols).length; if (t.mark.length !== t.beats) fail(`${id}: mark length`);
  if (t.vib.reduce((a, b) => a + b, 0) !== t.beats) fail(`${id}: vibhag sum`);
  for (const b of flatBols(t.bols)) if (!BOLS[b]) fail(`${id}: bol ${b}`);
  if (!n) fail(`${id}: no bols`);
}
for (const b of BOLS_REF) if (!LESSON_BY_ID[b.scene]) fail(`bols ref ${b.bol}: scene`);
for (const g of [...PARENT, ...BUY, ...CARE, ...SAFETY]) if (!g.title || !g.items.length) fail('guide group ' + g.title);
const lv = LEVELS.map((l) => WEEKS.filter((w) => w.level === l.id).length);
if (lv.join('/') !== '13/26/13') fail('levels must be 13/26/13, got ' + lv.join('/'));
if (Object.keys(DRILLS).length < 80) fail('need 80+ drills');
if (LESSONS.length < 16) fail('need 16+ lessons');
for (const id of ['keherwa', 'dadra', 'teentaal', 'jhaptaal', 'ektaal', 'tihai']) if (!LESSON_BY_ID[id]) fail('missing lesson ' + id);
console.log(`weeks ${WEEKS.length}, sessions ${ids.size}, drills ${Object.keys(DRILLS).length}, lessons ${LESSONS.length}, per level ${lv.join('/')}`);
console.log(bad ? `${bad} problem(s)` : 'all content checks passed');
process.exit(bad ? 1 : 0);
