// Content checks: run with `node tests/validate.mjs`. Fails (exit 1) if the plan, drills or 3D lessons are inconsistent.
import { DRILLS } from '../js/drills.js';
import { WEEKS, PHASES, LEVELS, CHECKUPS, sessionMinutes, shortVersion } from '../js/curriculum.js';
import { LESSONS, LESSON_BY_ID } from '../js/lessons.js';
import { POSES } from '../js/poses.js';
import { RULES } from '../js/rules.js';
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
}
for (const r of RULES) if (r.scene && !LESSON_BY_ID[r.scene]) fail(`rules ${r.id}: scene`);
if (Object.keys(DRILLS).length < 80) fail('need at least 80 drills');
if (LESSONS.length < 16) fail('need at least 16 lessons');
// safety: nothing in the plan may teach what must stay out
const banned = /\b(choke|chokehold|strangle|joint lock|armbar|takedown|spar(ring)? at full|break(ing)? a board|head ?butt|flip|somersault)\b/i;
for (const [id, d] of Object.entries(DRILLS)) { const t = [d.how, d.easier, d.harder, ...d.cues].join(' '); if (banned.test(t) && !/no |never|not |skip|without|only in the air/i.test(t)) fail(`${id}: unsafe wording`); }
for (const l of LESSONS) for (const st of l.steps) for (const a of Object.keys(l.actors)) if (st[a]?.pose && Array.isArray(st[a].pose) && st[a].pose[1]?.ik) { /* ik overrides are allowed */ }
for (const k of Object.keys(WEEKS)) { const w = WEEKS[k]; if (w.n !== +k + 1) fail('week order'); }
const lv = LEVELS.map((l) => WEEKS.filter((w) => w.level === l.id).length);
console.log(`weeks ${WEEKS.length}, sessions ${ids.size}, drills ${Object.keys(DRILLS).length}, lessons ${LESSONS.length}, per level ${lv.join('/')}`);
console.log(bad ? `${bad} problem(s)` : 'all content checks passed');
process.exit(bad ? 1 : 0);
