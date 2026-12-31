// Content checks: run with `node tests/validate.mjs`. Fails (exit 1) if the plan, drills, lessons or guide are inconsistent.
import './three-stub.mjs';
import { DRILLS } from '../js/drills.js';
import { WEEKS, PHASES, LEVELS, CHECKUPS, sessionMinutes, shortVersion, dailyMinutes } from '../js/curriculum.js';
import { LESSONS, LESSON_BY_ID } from '../js/lessons.js';
import { POSES } from '../js/poses.js';
import { CHORDS } from '../js/guitar.js';
import { PARENT, SIZES, CARE, SAFETY } from '../js/guide.js';
import { readFileSync } from 'node:fs';
let bad = 0; const fail = (m) => { console.log('FAIL', m); bad++; };
if (WEEKS.length !== 52) fail('need 52 weeks');
const ids = new Set();
for (const w of WEEKS) {
  if (w.sessions.length !== 2) fail(`week ${w.n}: need 2 sessions`);
  if (!['beginner', 'intermediate', 'advanced'].includes(w.level)) fail(`week ${w.n}: level`);
  if (!LESSON_BY_ID[w.scene]) fail(`week ${w.n}: unknown scene ${w.scene}`);
  if (!w.goal || !w.tip || !w.theme) fail(`week ${w.n}: missing text`);
  const dm = dailyMinutes(w); if (dm !== 10) fail(`week ${w.n}: daily card is ${dm} min`);
  for (const d of w.daily) if (!DRILLS[d.id]) fail(`week ${w.n}: unknown daily drill ${d.id}`);
  for (const s of w.sessions) {
    if (ids.has(s.id)) fail('dup session ' + s.id); ids.add(s.id);
    const m = sessionMinutes(s); if (m < 38 || m > 42) fail(`${s.id}: ${m} min`);
    const kinds = s.blocks.map((b) => DRILLS[b.id]?.kind);
    if (kinds[0] !== 'warmup') fail(`${s.id}: must start with a warm-up`);
    if (kinds[kinds.length - 1] !== 'cooldown') fail(`${s.id}: must end with a cool-down`);
    for (const b of s.blocks) if (!DRILLS[b.id]) fail(`${s.id}: unknown drill ${b.id}`);
    const sh = shortVersion(s, DRILLS); const shm = sh.reduce((a, b) => a + b.mins, 0);
    if (shm < 22 || shm > 28) fail(`${s.id}: short version ${shm} min`);
    if (DRILLS[sh[0].id].kind !== 'warmup' || DRILLS[sh[sh.length - 1].id].kind !== 'cooldown') fail(`${s.id}: short version order`);
  }
  if (w.checkup && !CHECKUPS[w.checkup]) fail(`week ${w.n}: checkup`);
}
for (const n of [13, 26, 39, 52]) if (!WEEKS[n - 1].checkup) fail(`week ${n}: needs a check-up`);
const KINDS = ['warmup', 'skill', 'play', 'theory', 'cooldown'];
for (const [id, d] of Object.entries(DRILLS)) {
  for (const k of ['name', 'kind', 'how', 'watch', 'easier', 'harder']) if (!d[k]) fail(`${id}: ${k}`);
  if (!KINDS.includes(d.kind)) fail(`${id}: kind ${d.kind}`);
  if (!d.cues || d.cues.length < 2 || d.cues.length > 3) fail(`${id}: needs 2-3 cues`);
  if (!d.scene || !LESSON_BY_ID[d.scene]) fail(`${id}: unknown scene ${d.scene}`);
}
const used = new Set(WEEKS.flatMap((w) => [...w.sessions.flatMap((s) => s.blocks.map((b) => b.id)), ...w.daily.map((d) => d.id)]));
const unused = Object.keys(DRILLS).filter((d) => !used.has(d)); if (unused.length) console.log('note: drills not in the plan:', unused.join(', '));
const lessonNotes = (m) => (m ? (m.notes || []).length : 0);
for (const l of LESSONS) {
  if (l.steps.length < 3 || l.steps.length > 8) fail(`${l.id}: ${l.steps.length} steps (want 3-8)`);
  for (const [i, st] of l.steps.entries()) {
    if (!st.cap || !st.txt) fail(`${l.id} step ${i + 1}: needs cap and txt`);
    if (!st.cam) fail(`${l.id} step ${i + 1}: needs cam`);
    for (const a of Object.keys(l.actors)) {
      const sp = st[a]?.pose; const names = sp ? (Array.isArray(sp) ? [sp[0]] : typeof sp === 'string' ? [sp] : []) : [];
      for (const n of names) if (!POSES[n]) fail(`${l.id} step ${i + 1}: pose ${n}`);
    }
    if (typeof st.L === 'string' && st.L !== 'hover' && !CHORDS[st.L]) fail(`${l.id} step ${i + 1}: unknown chord ${st.L}`);
    const m = st.m;
    if (m) {
      if (m.chord && !CHORDS[m.chord]) fail(`${l.id} step ${i + 1}: unknown chord ${m.chord}`);
      for (const c of m.chords || []) if (!CHORDS[c[0]]) fail(`${l.id} step ${i + 1}: unknown chord ${c[0]}`);
      for (const n of m.notes || []) if (n[0] < 1 || n[0] > 6 || n[1] < 0 || n[1] > 12) fail(`${l.id} step ${i + 1}: bad note ${n}`);
    }
  }
  for (const a of Object.keys(l.init || {})) if (!l.actors[a]) fail(`${l.id}: init actor ${a}`);
}
const withSound = LESSONS.filter((l) => l.steps.some((s) => s.m)).length;
for (const set of [PARENT, CARE, SAFETY]) for (const g of set) { if (!g.items.length) fail(`guide ${g.id}: empty`); if (g.scene && !LESSON_BY_ID[g.scene]) fail(`guide ${g.id}: scene`); }
if (!SIZES.items.length) fail('size guide');
if (LESSONS.length < 16) fail('need at least 16 lessons');
if (Object.keys(DRILLS).length < 80) fail('need at least 80 drills');
// privacy and security: nothing that reaches the network, no innerHTML with data, strict CSP, no banned words
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
if (!/default-src 'none'/.test(html) || !/script-src 'self'/.test(html)) fail('CSP must be strict');
if (/connect-src[^;]*(https?:|\*)/.test(html) || /media-src/.test(html)) fail('CSP must not open connect-src or media-src beyond self');
for (const f of ['app', 'viewer', 'synth', 'music', 'lessons', 'drills', 'curriculum', 'guide', 'guitar', 'hands']) {
  const src = readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8');
  if (/\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|importScripts)\s*\(/.test(src)) fail(`${f}.js: network call`);
  if (/https?:\/\//.test(src.replace(/\/\/.*$/gm, ''))) fail(`${f}.js: has a URL`);
  if (/innerHTML\s*=/.test(src)) fail(`${f}.js: innerHTML`);
  if (/npower/i.test(src)) fail(`${f}.js: banned word`);
}
if (/npower/i.test(html)) fail('index.html: banned word');
const lv = LEVELS.map((l) => WEEKS.filter((w) => w.level === l.id).length);
if (lv.join('/') !== '13/26/13') fail('levels must be 13/26/13, got ' + lv.join('/'));
console.log(`weeks ${WEEKS.length}, sessions ${ids.size}, drills ${Object.keys(DRILLS).length}, lessons ${LESSONS.length} (${withSound} with sound), per level ${lv.join('/')}, phases ${PHASES.length}`);
console.log(bad ? `${bad} problem(s)` : 'all content checks passed');
process.exit(bad ? 1 : 0);
