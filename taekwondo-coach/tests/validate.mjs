// Content checks: run with `node tests/validate.mjs`. Fails (exit 1) if the plan, drills or 3D lessons are inconsistent.
import fs from 'node:fs';
import vm from 'node:vm';
globalThis.self = globalThis;
vm.runInThisContext(fs.readFileSync(new URL('../vendor/three.min.js', import.meta.url), 'utf8'));
const { DRILLS } = await import('../js/drills.js');
const { WEEKS, PHASES, LEVELS, CHECKUPS, sessionMinutes, shortVersion } = await import('../js/curriculum.js');
const { LESSONS, LESSON_BY_ID } = await import('../js/lessons.js');
const { POSES } = await import('../js/poses.js');
const { RULES, SETUP, COMPARE } = await import('../js/rules.js');
let bad = 0; const fail = (m) => { console.log('FAIL', m); bad++; };
if (WEEKS.length !== 52) fail('need 52 weeks');
const ids = new Set();
for (const w of WEEKS) {
  if (w.sessions.length !== 2) fail(`week ${w.n}: need 2 sessions`);
  if (!['beginner', 'intermediate', 'advanced'].includes(w.level)) fail(`week ${w.n}: level`);
  if (w.scene && !LESSON_BY_ID[w.scene]) fail(`week ${w.n}: unknown scene ${w.scene}`);
  if (!w.goal || !w.tip || !w.theme) fail(`week ${w.n}: missing text`);
  for (const s of w.sessions) {
    if (ids.has(s.id)) fail('dup session ' + s.id); ids.add(s.id);
    const m = sessionMinutes(s); if (m < 58 || m > 62) fail(`${s.id}: ${m} min`);
    const kinds = s.blocks.map((b) => DRILLS[b.id]?.kind);
    if (kinds[0] !== 'warmup') fail(`${s.id}: must start with a warm-up`);
    if (kinds[kinds.length - 1] !== 'cooldown') fail(`${s.id}: must end with a cool-down`);
    for (const b of s.blocks) if (!DRILLS[b.id]) fail(`${s.id}: unknown drill ${b.id}`);
    const sh = shortVersion(s, DRILLS).reduce((a, b) => a + b.mins, 0); if (sh < 34 || sh > 40) fail(`${s.id}: short version ${sh} min`);
  }
  if (w.checkup && !CHECKUPS[w.checkup]) fail(`week ${w.n}: checkup`);
}
for (const [id, d] of Object.entries(DRILLS)) {
  for (const k of ['name', 'kind', 'how', 'watch', 'easier', 'harder']) if (!d[k]) fail(`${id}: ${k}`);
  if (!d.cues?.length) fail(`${id}: cues`);
  if (d.scene && !LESSON_BY_ID[d.scene]) fail(`${id}: unknown scene ${d.scene}`);
}
const used = new Set(WEEKS.flatMap((w) => w.sessions.flatMap((s) => s.blocks.map((b) => b.id))));
const unused = Object.keys(DRILLS).filter((d) => !used.has(d)); if (unused.length) console.log('note: drills not in the plan:', unused.join(', '));
for (const l of LESSONS) {
  if (!l.steps.length) fail(`${l.id}: no steps`);
  for (const [i, st] of l.steps.entries()) {
    if (!st.cap) fail(`${l.id} step ${i + 1}: no caption`);
    for (const a of Object.keys(l.actors)) {
      const sp = st[a]?.pose; const names = sp ? (Array.isArray(sp) ? [sp[0]] : typeof sp === 'string' ? [sp] : []) : [];
      for (const n of names) if (!POSES[n]) fail(`${l.id} step ${i + 1}: pose ${n}`);
    }
  }
  for (const a of Object.keys(l.init || {})) if (!l.actors[a]) fail(`${l.id}: init actor ${a}`);
  if (l.venue && !['dojang', 'yard', 'room'].includes(l.venue)) fail(`${l.id}: venue ${l.venue}`);
  if (l.steps.length < 3 || l.steps.length > 8) fail(`${l.id}: ${l.steps.length} steps`);
  for (const [i, st] of l.steps.entries()) { if (!st.txt) fail(`${l.id} step ${i + 1}: no text`); for (const m of st.marks || []) if (!['zone', 'disc', 'label', 'arrow', 'ring', 'foot', 'plumb', 'spot'].includes(m.t)) fail(`${l.id} step ${i + 1}: mark ${m.t}`); }
}
for (const r of RULES) if (r.scene && !LESSON_BY_ID[r.scene]) fail(`rules ${r.id}: scene`);
if (Object.keys(DRILLS).length < 80) fail('need 80+ drills');
if (LESSONS.length < 16) fail('need 16+ lessons');
for (const [id, n] of [['beginner', 13], ['intermediate', 26], ['advanced', 13]]) if (WEEKS.filter((w) => w.level === id).length !== n) fail('level ' + id);
for (const n of [13, 26, 39, 52]) if (!WEEKS[n - 1].checkup) fail('check-up at week ' + n);
// the whole tool must be free of the template's sport words and of "npower"
const src = ['app.js', 'drills.js', 'curriculum.js', 'rules.js', 'lessons.js'].map((f) => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8')).join('\n') + fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
for (const w of [/badminton/i, /shuttle/i, /racket/i, /npower/i]) if (w.test(src)) fail('leftover word ' + w);
const lv = LEVELS.map((l) => WEEKS.filter((w) => w.level === l.id).length);
console.log(`weeks ${WEEKS.length}, sessions ${ids.size}, drills ${Object.keys(DRILLS).length}, lessons ${LESSONS.length}, per level ${lv.join('/')}`);
console.log(bad ? `${bad} problem(s)` : 'all content checks passed');
process.exit(bad ? 1 : 0);
