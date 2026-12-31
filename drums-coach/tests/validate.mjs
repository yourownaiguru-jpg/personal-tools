// Content checks: run with `node tests/validate.mjs`. Fails (exit 1) if the plan, drills or 3D lessons are inconsistent.
import { readFileSync, readdirSync } from 'node:fs';
import { DRILLS } from '../js/drills.js';
import { WEEKS, LEVELS, CHECKUPS, sessionMinutes, shortVersion, dailyCard } from '../js/curriculum.js';
import { LESSONS, LESSON_BY_ID } from '../js/lessons.js';
import { POSES } from '../js/poses.js';
import { SECTIONS } from '../js/rules.js';
import { VOICES } from '../js/synth.js';
// viewer.js needs THREE (a browser global), so read the camera names from its source
const vsrc = readFileSync(new URL('../js/viewer.js', import.meta.url), 'utf8');
const CAMS = Object.fromEntries([...vsrc.slice(vsrc.indexOf('export const CAMS'), vsrc.indexOf('};', vsrc.indexOf('export const CAMS'))).matchAll(/^  (\w+): \{/gm)].map((m) => [m[1], 1]));
let bad = 0; const fail = (m) => { console.log('FAIL', m); bad++; };
if (WEEKS.length !== 52) fail('need 52 weeks');
const ids = new Set();
const KINDS = ['warmup', 'skill', 'theory', 'groove', 'game', 'care', 'cooldown'];
WEEKS.forEach((w, i) => {
  if (w.n !== i + 1) fail(`week index ${i}`);
  if (w.sessions.length !== 2) fail(`week ${w.n}: need 2 sessions`);
  if (!['beginner', 'intermediate', 'advanced'].includes(w.level)) fail(`week ${w.n}: level`);
  if (w.scene && !LESSON_BY_ID[w.scene]) fail(`week ${w.n}: unknown scene ${w.scene}`);
  if (!w.goal || !w.tip || !w.theme) fail(`week ${w.n}: missing text`);
  for (const s of w.sessions) {
    if (ids.has(s.id)) fail('dup session ' + s.id); ids.add(s.id);
    const m = sessionMinutes(s); if (m < 38 || m > 42) fail(`${s.id}: ${m} min`);
    const kinds = s.blocks.map((b) => DRILLS[b.id]?.kind);
    if (kinds[0] !== 'warmup') fail(`${s.id}: must start with a warm-up`);
    if (kinds[kinds.length - 1] !== 'cooldown') fail(`${s.id}: must end with a cool-down`);
    for (const b of s.blocks) if (!DRILLS[b.id]) fail(`${s.id}: unknown drill ${b.id}`);
    const sh = shortVersion(s, DRILLS).reduce((a, b) => a + b.mins, 0); if (sh < 22 || sh > 28) fail(`${s.id}: short version ${sh} min`);
  }
  const dc = dailyCard(w); const dm = dc.reduce((a, b) => a + b.mins, 0);
  if (dm !== 10) fail(`week ${w.n}: daily card ${dm} min`);
  for (const b of dc) if (!DRILLS[b.id]) fail(`week ${w.n}: daily card drill ${b.id}`);
  if ([13, 26, 39, 52].includes(w.n) !== !!w.checkup) fail(`week ${w.n}: check-up placement`);
  if (w.checkup && !CHECKUPS[w.checkup]) fail(`week ${w.n}: checkup`);
});
for (const [id, d] of Object.entries(DRILLS)) {
  for (const k of ['name', 'kind', 'how', 'watch', 'easier', 'harder']) if (!d[k]) fail(`${id}: ${k}`);
  if (!KINDS.includes(d.kind)) fail(`${id}: kind ${d.kind}`);
  if (!d.cues?.length) fail(`${id}: cues`);
  if (d.scene && !LESSON_BY_ID[d.scene]) fail(`${id}: unknown scene ${d.scene}`);
}
if (Object.keys(DRILLS).length < 80) fail('need 80+ drills');
const used = new Set(WEEKS.flatMap((w) => w.sessions.flatMap((s) => s.blocks.map((b) => b.id))));
const unused = Object.keys(DRILLS).filter((d) => !used.has(d)); if (unused.length) console.log('note: drills not in the plan:', unused.join(', '));
if (LESSONS.length < 16) fail('need 16+ lessons');
for (const l of LESSONS) {
  if (!l.steps.length) fail(`${l.id}: no steps`);
  for (const [i, st] of l.steps.entries()) {
    if (!st.cap) fail(`${l.id} step ${i + 1}: no caption`);
    if (typeof st.cam === 'string' && !CAMS[st.cam]) fail(`${l.id} step ${i + 1}: camera ${st.cam}`);
    for (const a of Object.keys(l.actors)) {
      const sp = st[a]?.pose; const names = sp ? (Array.isArray(sp) ? [sp[0]] : typeof sp === 'string' ? [sp] : []) : [];
      for (const n of names) if (!POSES[n]) fail(`${l.id} step ${i + 1}: pose ${n}`);
    }
    for (const e of st.play?.ev || []) { const v = Array.isArray(e) ? e[1] : e.v; if (!VOICES.includes(v)) fail(`${l.id} step ${i + 1}: voice ${v}`); }
  }
}
for (const s of SECTIONS) for (const r of s.list) if (r.scene && !LESSON_BY_ID[r.scene]) fail(`guide ${r.id}: scene`);
const lv = LEVELS.map((l) => WEEKS.filter((w) => w.level === l.id).length);
if (lv.join('/') !== '13/26/13') fail('levels must be 13/26/13, got ' + lv.join('/'));
// the site rules: no brand slip, no external URLs in the shipped code
for (const dir of ['.', 'js']) for (const f of readdirSync(new URL('../' + dir, import.meta.url))) {
  if (!/\.(js|html|css|md)$/.test(f)) continue;
  const txt = readFileSync(new URL('../' + dir + '/' + f, import.meta.url), 'utf8');
  if (/npower/i.test(txt)) fail(`${dir}/${f}: contains npower`);
  if (f !== 'README.md' && /https?:\/\/(?!www\.w3\.org)/.test(txt.replace(/\/\/ .*$/gm, ''))) fail(`${dir}/${f}: external URL`);
  if (dir === 'js' && f !== 'fx.js' && /innerHTML/.test(txt.replace(/\/\/ .*$/gm, ''))) fail(`${dir}/${f}: innerHTML`);
}
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
if (!html.includes('Made by YourAI Guru · <a href="../tools/">More free tools</a> · <a href="../work-with-me/">Work with me</a>')) fail('footer text');
if (!/connect-src 'self'; media-src 'self'/.test(html)) fail('CSP');
console.log(`weeks ${WEEKS.length}, sessions ${ids.size}, drills ${Object.keys(DRILLS).length}, lessons ${LESSONS.length}, per level ${lv.join('/')}`);
console.log(bad ? `${bad} problem(s)` : 'all content checks passed');
process.exit(bad ? 1 : 0);
