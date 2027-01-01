// Checks the lessons, plan and challenges fit together, that the camera maths behaves like a real camera, and that every
// challenge can be solved (solution passes) and is a real test (the trap and the starting settings fail).
// Run: node tests/validate.mjs
import { readFileSync } from 'node:fs';
import { evOf, exposureOffset, dofBlurPx, motionBlurPx, shakeBlurPx, noiseLevel, toneOf, SENSORS } from '../js/optics.js';
import { SCENES } from '../js/sim.js';
import { resolve, shot, advice, LENSES } from '../js/camera.js';
import { LESSONS, LEVELS } from '../js/lessons.js';
import { PLAN } from '../js/plan.js';
import { CHALLENGES } from '../js/challenges.js';

let bad = 0, n = 0;
const check = (c, msg) => { n++; if (!c) { bad++; console.log('FAIL ' + msg); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;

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
// ---- plan
PLAN.forEach((w, i) => {
  check(w.week === i + 1, `plan week ${w.week} out of order`);
  for (const id of w.lessons) check(ids.has(id), `plan week ${w.week}: unknown lesson ${id}`);
  check(!w.challenge || CHALLENGES.some((c) => c.id === w.challenge), `plan week ${w.week}: unknown challenge`);
  check(w.assignment.length > 30, `plan week ${w.week}: needs a real assignment`);
});
check(LESSONS.every((l) => PLAN.some((w) => w.lessons.includes(l.id))), 'every lesson is in the plan');

// ---- optics: behaves like a camera
check(near(evOf(16, 1 / 100, 100), 15, 0.5), 'sunny 16 (f/16, 1/100 s, ISO 100) is about EV 15');
check(near(evOf(8, 1 / 250, 100), evOf(5.6, 1 / 500, 100), 0.05), 'f/8 at 1/250 equals f/5.6 at 1/500');
check(near(evOf(8, 1 / 250, 200) - evOf(8, 1 / 250, 100), -1, 1e-9), 'doubling ISO is one stop');
check(exposureOffset(14, 5.6, 1 / 60, 400) > 4, 'too much light reads as overexposed');
const dof = (f, N, s, d) => dofBlurPx({ f, N, s, d, sensorW: SENSORS.aps.w });
check(dof(50, 1.8, 3, 3) === 0, 'the focused distance is sharp');
check(dof(50, 1.8, 3, 40) > dof(50, 8, 3, 40) && dof(50, 8, 3, 40) > dof(50, 16, 3, 40), 'bigger f-number, less background blur');
check(dof(135, 5.6, 3, 40) > dof(18, 5.6, 3, 40), 'longer lens, more background blur');
check(dofBlurPx({ f: 4.64, N: 1.8, s: 3, d: 40, sensorW: SENSORS.phone.w }) < 1.5, 'a phone main camera keeps the background nearly sharp at 3 m');
check(near(motionBlurPx({ v: 5, d: 10, f: 50, t: 1 / 60, sensorW: 23.5 }) / motionBlurPx({ v: 5, d: 10, f: 50, t: 1 / 120, sensorW: 23.5 }), 2, 1e-9), 'motion blur is proportional to shutter time');
check(shakeBlurPx({ fEquiv: 75, t: 1, tripod: true }) === 0, 'no shake on a tripod');
check(near(shakeBlurPx({ fEquiv: 75, t: 1 / 75 }), 1.33, 0.05), 'the 1/focal-length rule gives about 1.3 px');
check(near(shakeBlurPx({ fEquiv: 75, t: 1 / 10, stabStops: 3 }), shakeBlurPx({ fEquiv: 75, t: 1 / 80 }), 0.05), 'stabilisation buys 3 stops');
check(noiseLevel(3200) > noiseLevel(100) && near(noiseLevel(400, 1, 4), noiseLevel(400) / 2, 1e-9), 'noise grows with ISO and halves with 4 frames');
check(toneOf(0.18, 0) === 0.18 && toneOf(1, 3) === 1 && toneOf(1, 3, true) < 1, 'tone: mid grey stays, highlights clip unless HDR');

// ---- the camera's modes
for (const [k, sc] of Object.entries(SCENES)) {
  if (sc.meterBias) continue;
  for (const mode of ['auto', 'P']) { const r = resolve({ scene: k, mode, lens: 'kit', f: 35 }); check(Math.abs(r.offset) <= 0.6, `${mode} exposes ${k} within 0.6 stops (got ${r.offset.toFixed(2)})`); }
  const a = resolve({ scene: k, mode: 'A', lens: 'prime', f: 50, N: 2.8, iso: 100 }); check(a.N === 2.8, `A keeps the chosen aperture in ${k}`);
  const s = resolve({ scene: k, mode: 'S', lens: 'kit', f: 35, t: 1 / 250, iso: 400 }); check(near(s.t, 1 / 250, 1e-9), `S keeps the chosen shutter in ${k}`);
}
check(resolve({ scene: 'park', mode: 'M', lens: 'kit', f: 35, N: 1.4 }).N === 4, 'the kit zoom cannot open wider than its maximum aperture at 35 mm');
check(resolve({ scene: 'backlit', mode: 'A', lens: 'prime', f: 50, N: 2.8, iso: 100 }).offset < 0, 'a bright window fools the meter into a darker picture');
for (const k of Object.keys(LENSES)) check(resolve({ scene: 'park', lens: k, f: 1000 }).f === LENSES[k].max, `${k}: focal length clamps to the lens`);
check(advice(shot({ scene: 'sport', mode: 'S', lens: 'kit', f: 50, t: 1 / 30 })).some((t) => /streak/.test(t)), 'advice mentions a blurred player');

// ---- challenges
for (const c of CHALLENGES) {
  check(SCENES[c.scene], `${c.id}: unknown scene`); check(ids.has(c.lesson), `${c.id}: unknown lesson`);
  const run = (set) => { const S = shot({ scene: c.scene, ...set }); return c.check(S.m, S.r).every((x) => x.ok); };
  check(run(c.solution), `${c.id}: the solution does not pass`);
  check(!run(c.trap), `${c.id}: the trap passes, so the check is too loose`);
  check(!run(c.preset), `${c.id}: the starting settings already pass`);
}

// ---- the shared engine is the same in both photo coaches
for (const f of ['optics.js', 'sim.js', 'coach.js']) {
  const a = readFileSync(new URL(`../js/${f}`, import.meta.url), 'utf8'), b = readFileSync(new URL(`../../phone-photo-coach/js/${f}`, import.meta.url), 'utf8');
  check(a === b, `js/${f} differs from the copy in phone-photo-coach`);
}

console.log(`${n} checks, ${LESSONS.length} lessons, ${PLAN.length} weeks, ${CHALLENGES.length} challenges`);
console.log(bad ? `${bad} problem(s)` : 'all content checks passed');
process.exit(bad ? 1 : 0);
