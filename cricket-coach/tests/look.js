// The real Viewer (with the cinematic Look) on one lesson at a fixed moment, for screenshots.
//   ?lesson=straight  &step=3 (end of that step, 0-based)  or  &t=seconds   &cam=side|behind|top|... (preset name)   &quality=high|low|auto
import { Viewer } from '../js/viewer.js';
import { LESSONS } from '../js/lessons.js';
import { PRESETS } from '../js/fx.js';
const q = new URLSearchParams(location.search);
const lesson = LESSONS.find((l) => l.id === (q.get('lesson') || 'straight'));
const v = new Viewer(document.getElementById('host'), { preserve: true, quality: q.get('quality') || 'auto' });
window.__v = v;
v.load(lesson, +(q.get('step') || 0));
// &p={"exposure":1,"outputGamma":1.2,"sky":{"clouds":0.7}} overrides the cricket preset (two levels deep) for tuning
if (q.get('p') && v.look) { const o = JSON.parse(q.get('p')), P = JSON.parse(JSON.stringify(PRESETS.cricket)); for (const k of Object.keys(o)) P[k] = (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) ? { ...P[k], ...o[k] } : o[k]; v.look.setPreset(P); }
if (q.has('t')) v.setTime(+q.get('t'));
if (q.get('cam')) v.setCamera(q.get('cam'));
if (q.get('camj')) v.setCamera(JSON.parse(q.get('camj'))); // e.g. {"at":[0,3,0],"d":12,"az":200,"el":25}
if (q.has('snap')) { v.cam = { ...v.camGoal, at: [...v.camGoal.at] }; v._cv = null; }
// let the camera spring settle and the post pipeline warm up, then keep rendering
let n = 0;
const tick = () => { n++; const L = v.look; document.getElementById('hud').textContent = lesson.id + ' step ' + v.stepAt(v.t) + (L ? ' | ' + L._L.name + ' ' + L._ema.toFixed(1) + 'ms' : ' | plain') + ' | tris ' + v.renderer.info.render.triangles + ' calls ' + v.renderer.info.render.calls; if (n === 90) document.title = 'ready'; requestAnimationFrame(tick); };
tick();
