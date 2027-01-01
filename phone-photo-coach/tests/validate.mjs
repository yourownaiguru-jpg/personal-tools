// Checks the lessons, plan and challenges fit together, that the practice phone behaves like a phone camera, and that every
// challenge can be solved (solution passes) and is a real test (the trap and the starting settings fail).
// Run: node tests/validate.mjs
import { SCENES } from '../js/sim.js';
import { resolve, shot, advice, lensFor, meterFor } from '../js/phone.js';
import { LESSONS, LEVELS } from '../js/lessons.js';
import { PLAN } from '../js/plan.js';
import { CHALLENGES } from '../js/challenges.js';

let bad = 0, n = 0;
const check = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };

// ---- lessons
const ids = new Set();
for (const l of LESSONS) {
  check(!ids.has(l.id), `duplicate lesson ${l.id}`); ids.add(l.id);
  check(LEVELS.includes(l.level), `${l.id}: unknown level`);
  check(l.points.length >= 3 && l.points.every((p) => p.length > 20), `${l.id}: needs at least 3 real points`);
  check(l.quiz.length >= 1, `${l.id}: needs a quiz`);
  for (const q of l.quiz) check(q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length && q.why && q.why.length > 10, `${l.id}: bad quiz question "${q.q}"`);
  check(!l.try || SCENES[l.try.scene], `${l.id}: try uses an unknown scene`);
  check(!l.challenge || CHALLENGES.some((c) => c.id === l.challenge), `${l.id}: unknown challenge`);
}
PLAN.forEach((w, i) => {
  check(w.week === i + 1, `plan week ${w.week} out of order`);
  for (const id of w.lessons) check(ids.has(id), `plan week ${w.week}: unknown lesson ${id}`);
  check(!w.challenge || CHALLENGES.some((c) => c.id === w.challenge), `plan week ${w.week}: unknown challenge`);
  check(w.assignment.length > 30, `plan week ${w.week}: needs a real assignment`);
});
check(LESSONS.every((l) => PLAN.some((w) => w.lessons.includes(l.id))), 'every lesson is in the plan');

// ---- the practice phone behaves like a phone
check(lensFor(1).lens === 'main' && lensFor(2).detail === 1 && lensFor(3).lens === 'tele' && lensFor(3).detail === 1, '1× and 2× use the main camera at full detail, 3× the telephoto');
check(lensFor(6).detail === 0.5 && lensFor(10).detail < lensFor(5).detail, 'past 3× detail drops (digital zoom)');
for (const [k, sc] of Object.entries(SCENES)) {
  if (sc.meterBias || sc.ev <= 7) continue;
  const r = resolve({ scene: k }); check(Math.abs(r.offset) <= 0.3, `auto exposure is right in ${k} (got ${r.offset.toFixed(2)})`);
}
check(meterFor(SCENES.backlit, 'subject').stops > 2 && meterFor(SCENES.backlit, 'window').stops < -2, 'tapping a dark face brightens, tapping a bright window darkens');
const night = resolve({ scene: 'night', night: true, tap: 'subject' }), plain = resolve({ scene: 'night', tap: 'subject' });
check(night.frames > 1 && night.t > plain.t && night.iso < plain.iso, 'night mode uses several frames, a longer total time and a lower ISO');
check(resolve({ scene: 'park', night: true }).frames === 1, 'night mode does nothing in daylight');
check(resolve({ scene: 'indoor', action: true }).t <= 1 / 250 + 1e-9, 'action mode forces a fast shutter');
check(resolve({ scene: 'indoor' }).t > 1 / 60, 'indoors the phone picks a slow shutter by itself');
const pf = shot({ scene: 'flower', portrait: true, tap: 'subject' }), pn = shot({ scene: 'flower', tap: 'subject' });
check(pf.m.blur.garden > pn.m.blur.garden * 3 && pf.m.blur.subject < 0.5, 'portrait mode blurs the background, not the subject');
const h0 = shot({ scene: 'backlit', tap: 'subject' }), h1 = shot({ scene: 'backlit', tap: 'subject', hdr: true });
check(h0.m.clipped > 0.3 && h1.m.clipped === 0, 'HDR keeps the bright window from blowing out');
check(advice(shot({ scene: 'bird', zoom: 8 })).some((t) => /Digital zoom/.test(t)), 'advice warns about digital zoom');
check(advice(shot({ scene: 'park', tilt: 4 })).some((t) => /tilted/.test(t)), 'advice notices a tilted horizon');

// ---- challenges
for (const c of CHALLENGES) {
  check(SCENES[c.scene], `${c.id}: unknown scene`); check(ids.has(c.lesson), `${c.id}: unknown lesson`);
  const run = (set) => { const S = shot({ scene: c.scene, ...set }); return c.check(S.m, S.r).every((x) => x.ok); };
  check(run(c.solution), `${c.id}: the solution does not pass`);
  check(!run(c.trap), `${c.id}: the trap passes, so the check is too loose`);
  check(!run(c.preset), `${c.id}: the starting settings already pass`);
}

console.log(`${n} checks, ${LESSONS.length} lessons, ${PLAN.length} weeks, ${CHALLENGES.length} challenges`);
console.log(bad ? `${bad} problem(s)` : 'all content checks passed');
process.exit(bad ? 1 : 0);
