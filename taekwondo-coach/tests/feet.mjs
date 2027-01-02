// Footwork checks: node tests/feet.mjs. For every lesson step that teaches feet, the text, the order of the plan, the captions and the foot that really lands must agree.
import { createRequire } from 'module';
import { readFileSync } from 'fs';
const src = readFileSync(new URL('../vendor/three.min.js', import.meta.url), 'utf8'), mod = { exports: {} }; new Function('module', 'exports', 'self', src)(mod, mod.exports, globalThis); globalThis.THREE = mod.exports.Scene ? mod.exports : globalThis.THREE;
const stub = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' || k === 'height' ? 64 : stub()), apply: () => stub(), set: () => true });
globalThis.document ??= { createElement: () => stub(), addEventListener() {} }; globalThis.window ??= globalThis;
const { LESSONS } = await import('../js/lessons.js'); const { resolvePose } = await import('../js/viewer.js'); const { planWalk, planLeg, footPlan, settle } = await import('../js/footwork.js'); const { stands } = await import('../js/motion.js');
let bad = 0, n = 0; const fail = (m) => { console.log('FAIL', m); bad++; }, D = Math.PI / 180;
const names = (t) => [...(t || '').matchAll(/\b(\d+)(?: ·|:)?\s+(?:the )?(RIGHT|LEFT)\b/g)].map((m) => [+m[1], m[2][0]]);
for (const l of LESSONS) {
  const first = Object.keys(l.actors)[0], at = {}; for (const [k, o] of Object.entries(l.init || {})) at[k] = { ...o };
  const full = (o) => ({ x: 0, z: 5, face: 0, ...o, pose: resolvePose(o.pose || 'stand') }), steps = l.steps.some((s) => s.foot) ? settle(l, full) : l.steps;
  steps.forEach((st, i) => {
    const tag = `${l.id} step ${i + 1}`, before = JSON.parse(JSON.stringify(at));
    for (const k of Object.keys(l.actors)) if (st[k]) at[k] = { ...at[k], ...st[k] };
    if (st.walk) {
      const id = st.walk.who || first, me = at[id], sc = l.actors[id].scale || 1, state = (o) => ({ x: o.x, z: o.z, face: o.face || 0, pose: o.pose && o.pose.lth && o.pose.lean !== undefined && o.pose.ru ? o.pose : resolvePose(o.pose) }), w = planWalk(st.walk, state({ face: 0, ...me }), state, sc);
      const told = names(st.txt), plan = w.legs.filter((g) => g.steps).flatMap((g) => g.steps.map((s) => [s.i, s.f]));
      if (JSON.stringify(told) !== JSON.stringify(plan)) fail(`${tag}: the text says ${told.map((x) => x.join('')).join(' ')} but the plan is ${plan.map((x) => x.join('')).join(' ')}`);
      const a = w.legs[0].from, b = w.legs[w.legs.length - 1].to; if (Math.hypot(a.x - b.x, a.z - b.z) > 0.05) fail(`${tag}: does not end where it began`);
      if (process.argv[2] === l.id) for (const g of w.legs) if (g.steps) console.log(tag, g.tag, g.steps.map((s) => { const p = g.at(s.i), r = p.feet.R, q = p.feet.L; return `${s.f}${s.i} R(${r.x.toFixed(2)},${r.z.toFixed(2)}) L(${q.x.toFixed(2)},${q.z.toFixed(2)}) ${Math.hypot(r.x - q.x, r.z - q.z).toFixed(2)}`; }).join(' | '));
      for (const g of w.legs) {
        if (g.jump) continue;
        for (const s of g.steps) {
          n++; const p0 = g.at(s.i - 1), p1 = g.at(s.i), mv = (f) => Math.hypot(p1.feet[f].x - p0.feet[f].x, p1.feet[f].z - p0.feet[f].z), o = s.f === 'R' ? 'L' : 'R';
          if (mv(s.f) < 0.08 * sc) fail(`${tag} ${g.tag} ${s.i}: the named foot hardly moves (${mv(s.f).toFixed(2)} m)`); if (mv(o) > 1e-6) fail(`${tag} ${g.tag} ${s.i}: the other foot moves too`);
          const dx = p1.feet.R.x - p1.feet.L.x, dz = p1.feet.R.z - p1.feet.L.z, gap = Math.hypot(dx, dz) / sc, c = Math.cos(p1.face * D), q = Math.sin(p1.face * D), side = (dx * c - dz * q) / sc; if (gap < 0.15) fail(`${tag} ${g.tag} ${s.i}: the feet land on each other (${gap.toFixed(2)} m)`); if (side < -0.06 && !/cross/.test(s.say)) fail(`${tag} ${g.tag} ${s.i}: the legs are crossed by ${(-side).toFixed(2)} m`);
          if (s.shut && gap > 0.45) fail(`${tag} ${g.tag} ${s.i}: says it closes up but the feet are ${gap.toFixed(2)} m apart`);
        }
        for (let p = 0; p <= g.n; p += 0.02) for (const e of [0, 0.2]) { const s = g.at(p, e); for (const f of ['R', 'L']) if (s.feet[f].over > 0.02) { fail(`${tag} ${g.tag} at ${p.toFixed(2)}: the ${f} leg is ${s.feet[f].over.toFixed(2)} m too short`); p = 99; break; } if (Math.hypot(s.feet.R.x - s.feet.L.x, s.feet.R.z - s.feet.L.z) < 0.1 * sc) { fail(`${tag} ${g.tag} at ${p.toFixed(2)}: the feet touch`); p = 99; } }
      }
    }
    if (st.foot) {
      const id = st.who || first, list = [].concat(st.foot), sc = l.actors[id].scale || 1, S = (o) => ({ x: 0, z: 5, face: 0, ...o, pose: resolvePose((o && o.pose) || 'stand') }), S0 = S(before[id]), S1 = S(at[id]), a = stands(S0, sc), b = stands(S1, sc), jump = at[id].jump && st[id] && st[id].jump;
      const dist = (f) => Math.hypot(b[f].x - a[f].x, b[f].z - a[f].z) / sc, turn = (f) => Math.abs(((b[f].yaw - a[f].yaw + 540) % 360) - 180), text = `${st.cap} ${st.txt}`;
      const words = [...text.matchAll(/\b(right|left)\b(?=\)? (?:\([a-z]+\) |[a-z]+ )?(?:foot|leg|shoe|heel)\b)/gi)].map((m) => m[1][0].toUpperCase()), moving = footPlan(st.foot);
      for (const q of list) { n++; if (!q.say) fail(`${tag}: no words for the foot`); if (q.f === 'B' ? !/\bboth\b|\bfeet\b/i.test(text) : !words.includes(q.f)) fail(`${tag}: shows ${q.f}, but the text never names that foot`); if (q.still && q.f !== 'B' && dist(q.f.toLowerCase()) > 0.06) fail(`${tag}: ${q.f} is said to stay, but it moves ${dist(q.f.toLowerCase()).toFixed(2)} m`); }
      if (jump) { const first = list.find((q) => !q.off), land = st[id].jump.land || 'both'; if ((first.f === 'B' ? 'both' : first.f).toLowerCase() !== land.toLowerCase()) fail(`${tag}: says ${first.f} lands first, the jump lands on ${land}`); for (const q of list) if (q.off && (st[id].jump.off || 'both').toLowerCase() !== q.f.toLowerCase()) fail(`${tag}: says ${q.f} pushes off, the jump uses ${st[id].jump.off || 'both'}`); }
      else {
        // the order of the numbers and the order of the feet in the text
        const nums = list.filter((q) => q.n).map((q) => q.n); if (nums.some((v, k) => k && v < nums[k - 1])) fail(`${tag}: the numbers are out of order`);
        const order = (moving || []).map((q) => q.f); let k = 0; for (const w of words) if (w === order[k]) k++; if (k < order.length && order.length < 4) fail(`${tag}: the text names ${words.join(' ')}, the feet move ${order.join(' ')}`);
        for (const f of ['R', 'L']) { const g = f.toLowerCase(), goes = order.includes(f); if (!goes && moving && dist(g) > 0.06) fail(`${tag}: ${f} moves ${dist(g).toFixed(2)} m but is not in the list`); if (goes && order.filter((q) => q === f).length === 1 && dist(g) < 0.05 && turn(g) < 12 && Math.abs(b[g].y - a[g].y) < 0.03) fail(`${tag}: ${f} is said to move, but it stays`); }
        if (moving) {
          const P = planLeg({ feet: moving }, S0, S1, sc); let over = 0, at0 = 0; for (let p = 0; p <= P.n; p += 0.02) { const s = P.at(p), o = Math.max(s.feet.R.over, s.feet.L.over); if (o > over) { over = o; at0 = p; } } if (over > 0.035) fail(`${tag}: a leg is ${over.toFixed(2)} m too short at ${at0.toFixed(1)}`);
          for (const s of P.steps) { const e = P.at(s.i), dx = e.feet.R.x - e.feet.L.x, dz = e.feet.R.z - e.feet.L.z, gap = Math.hypot(dx, dz) / sc, c = Math.cos(e.face * D), q = Math.sin(e.face * D), side = (dx * c - dz * q) / sc; if (gap < 0.1) fail(`${tag}: foot ${s.i} lands on the other one (${gap.toFixed(2)} m)`); if (/clos|slide|follow/.test(s.say) && side < -0.02) fail(`${tag}: foot ${s.i} crosses by ${(-side).toFixed(2)} m`); }
        }
      }
    }
  });
}
console.log(bad ? `${bad} problems` : `${n} named footsteps checked`);
process.exit(bad ? 1 : 0);
