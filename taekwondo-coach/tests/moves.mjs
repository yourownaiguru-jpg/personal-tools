// The repeating moves (js/moves.js): every rep must join up with the next one, keep planted feet in reach and never push a knee or foot through the floor.
import { MOVES, BODY, sampleMove, planMove } from '../js/moves.js';
// some coaches load their rig with the lessons, and the rig expects three.js: a stand-in is enough here
const any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), construct: () => any, apply: () => any });
globalThis.THREE ??= any;
const { LESSONS } = await import('../js/lessons.js');
let bad = 0; const fail = (m) => { console.log('FAIL', m); bad++; };
const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
for (const [name, m] of Object.entries(MOVES)) {
  for (const wrong of m.wrong ? [false, true] : [false]) for (let k = 0; k < Math.min(4, m.reps); k++) {
    let prev = null, jump = 0, over = 0, low = 9;
    for (let j = 0; j <= 200; j++) {
      const s = sampleMove(m, j / 200, k, m.reps, wrong), p = s.pose;
      if (JSON.stringify(p).includes('null')) fail(`${name}: not a number at ${j / 200}`);
      over = Math.max(over, s.over); if (p.lift < -0.002) fail(`${name}: under the floor at ${j / 200}`);
      for (const f of ['r', 'l']) { // knee height above the floor
        const hipH = -Math.min(p.rth[1] * BODY.thigh + p.rsh[1] * BODY.shin, p.lth[1] * BODY.thigh + p.lsh[1] * BODY.shin) + BODY.sole + p.lift;
        low = Math.min(low, hipH + p[f + 'th'][1] * BODY.thigh);
      }
      if (prev) for (const q of ['ru', 'rf', 'lu', 'lf', 'rth', 'rsh', 'lth', 'lsh']) { const n = (v) => v.map((x) => x / Math.hypot(...v)); jump = Math.max(jump, dist(n(p[q]), n(prev[q])) * 200 / m.T); }
      prev = p;
    }
    const a = sampleMove(m, 1, k).pose, b = sampleMove(m, 0, k + 1).pose;
    for (const q of ['ru', 'rf', 'lu', 'lf', 'rth', 'rsh', 'lth', 'lsh']) { const n = (v) => v.map((x) => x / Math.hypot(...v)); if (dist(n(a[q]), n(b[q])) > 0.03) fail(`${name}: rep ${k + 1} does not join the next one (${q})`); }
    if (over > 0.02) fail(`${name}${wrong ? ' (wrong)' : ''}: foot ${over.toFixed(3)} m out of reach`);
    if (low < 0.055) fail(`${name}: knee ${low.toFixed(3)} m above the floor`);
    if (jump > 32) fail(`${name}${wrong ? ' (wrong)' : ''}: a limb turns too fast (${jump.toFixed(0)} rad/s)`);
  }
  const pl = planMove(m); if (!(pl.len > 5 && pl.len < 45)) fail(`${name}: demonstration is ${pl.len.toFixed(1)} s`);
}
let used = 0;
for (const l of LESSONS) for (const st of l.steps) if (st.move) { used++; if (!MOVES[st.move]) fail(`${l.id}: unknown move ${st.move}`); }
if (!used) fail('no lesson uses a repeating move');
console.log(bad ? `${bad} problem(s)` : `${Object.keys(MOVES).length} moves, ${used} lesson steps: all checks passed`);
process.exit(bad ? 1 : 0);
