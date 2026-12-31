// Content checks: run with `node tests/validate.mjs`. Exits 1 if any language file is inconsistent.
import { LANGS } from '../js/langs.js';
import { buildPlan, WEEKS, LEVELS, CHECKUPS } from '../js/plan.js';
import fs from 'node:fs';
let bad = 0; const fail = (m) => { console.log('FAIL', m); bad++; };
const inRange = (s, r) => [...s].some((c) => { const n = c.codePointAt(0); return n >= r[0] && n <= r[1]; });
const nonLatin = (s) => [...s].some((c) => c.codePointAt(0) > 0x24F && !/[‘-‟…‌‍ ]/.test(c));
const sum = [];
for (const L of LANGS) {
  const data = (await import(`../data/${L.id}.js`)).default;
  if (data.id !== L.id) fail(`${L.id}: id mismatch`);
  if (data.units.length !== 26) fail(`${L.id}: need 26 units, got ${data.units.length}`);
  const plan = buildPlan(data);
  if (plan.weeks.length !== WEEKS) fail(`${L.id}: weeks`);
  const seen = new Map(); let words = 0, phrases = 0, lines = 0;
  data.units.forEach((u, i) => {
    const tag = `${L.id} unit ${i + 1}`;
    if (!u.t || !u.tip || !u.sound) fail(`${tag}: missing title, tip or sound`);
    const pu = plan.units[i];
    if (pu.words.length !== 12) fail(`${tag}: need 12 words, got ${pu.words.length}`);
    if (pu.phrases.length < 4 || pu.phrases.length > 6) fail(`${tag}: need 4-6 phrases, got ${pu.phrases.length}`);
    if (pu.dialogue.length < 5 || pu.dialogue.length > 6) fail(`${tag}: need 5-6 dialogue lines, got ${pu.dialogue.length}`);
    words += pu.words.length; phrases += pu.phrases.length; lines += pu.dialogue.length;
    for (const x of [...pu.words, ...pu.phrases, ...pu.dialogue]) {
      if (!x.n || !x.r || !x.e) { fail(`${tag}: empty field in "${x.n || x.r || x.e}"`); continue; }
      if (x.n.includes('|') || x.r.includes('|')) fail(`${tag}: stray pipe`);
      if (x.kind === 'd' && !['A', 'B'].includes(x.who)) fail(`${tag}: speaker must be A or B`);
      if (L.range) {
        if (!inRange(x.n, L.range)) fail(`${tag}: "${x.n}" has no ${L.script} letters`);
        if (nonLatin(x.r)) fail(`${tag}: guide for "${x.n}" must be in English letters: ${x.r}`);
        const other = LANGS.filter((o) => o.range && o.id !== L.id).some((o) => inRange(x.n, o.range));
        if (other) fail(`${tag}: "${x.n}" mixes in another script`);
      } else if (nonLatin(x.n) || nonLatin(x.r)) fail(`${tag}: non-Latin text in "${x.n}"`);
      if (x.kind === 'w') { const k = x.n; if (seen.has(k) && seen.get(k) === i) fail(`${tag}: duplicate word "${x.n}"`); seen.set(k, i); }
    }
    const lv = u.lvl; const want = i < 10 ? 'A1' : i < 20 ? 'A2' : 'B1';
    if (lv !== want) fail(`${tag}: level ${lv}, expected ${want}`);
  });
  for (const w of plan.weeks) {
    if (w.sessions.length !== 3) fail(`${L.id} week ${w.n}: need 3 sessions`);
    if (!w.items.length) fail(`${L.id} week ${w.n}: no items`);
    if (w.check !== CHECKUPS.includes(w.n)) fail(`${L.id} week ${w.n}: checkup flag`);
  }
  const src = fs.readFileSync(new URL(`../data/${L.id}.js`, import.meta.url), 'utf8');
  if (/npower/i.test(src)) fail(`${L.id}: forbidden word`);
  sum.push(`${L.id}: ${data.units.length} units, ${words} words, ${phrases} phrases, ${lines} dialogue lines`);
}
for (const f of ['index.html', 'js/app.js', 'js/audio.js', 'js/plan.js', 'js/quiz.js', 'js/store.js', 'style.css']) {
  const t = fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  if (/npower/i.test(t)) fail(`${f}: forbidden word`);
  if (f.endsWith('.js') && /innerHTML|eval\(|new Function|XMLHttpRequest|fetch\(|WebSocket/.test(t)) fail(`${f}: uses innerHTML, eval or a network call`);
}
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
if (!/Content-Security-Policy/.test(html) || !/default-src 'none'/.test(html)) fail('index.html: strict CSP missing');
if (!/More free tools/.test(html)) fail('index.html: footer link missing');
console.log(sum.join('\n'));
console.log(`levels: ${LEVELS.map((l) => `${l.name} weeks ${l.from}-${l.to}`).join(', ')}`);
console.log(bad ? `${bad} problem(s)` : 'all content checks passed');
process.exit(bad ? 1 : 0);
