window.addEventListener('error', (e) => { document.getElementById('hud').textContent += ' ERROR ' + e.message; });
window.addEventListener('unhandledrejection', (e) => { document.getElementById('hud').textContent += ' REJECT ' + (e.reason && e.reason.message); });
// The real Viewer on one lesson, for screenshots and stats.  ?lesson=id  &step=n (end of step n, 0-based)  &t=seconds  &venue=small|full|yard
// &cam=behind|near|top|...  &q=0.4 (scene quality)  &fx=high|low|auto  &plain  (no Look)
import { Viewer } from '../js/viewer.js';
import { LESSONS } from '../js/lessons.js';
const q = new URLSearchParams(location.search);
const v = new Viewer(document.getElementById('host'), { preserve: true, quality: q.has('q') ? +q.get('q') : undefined, fxQuality: q.get('fx') || undefined });
if (q.has('plain') && v.look) { v.look.dispose(); v.look = null; v.renderer.setPixelRatio(1); v.renderer.setSize(innerWidth, innerHeight, false); }
const lesson = LESSONS.find((l) => l.id === (q.get('lesson') || 'pitch')) || LESSONS[0];
if (q.get('venue')) lesson.venue = q.get('venue');
v.load(lesson, +(q.get('step') || 0));
if (q.has('t')) v.setTime(+q.get('t'));
if (q.get('cam')) { v.setCamera(q.get('cam')); }
if (q.get('az')) { v.camGoal.az = +q.get('az'); v.userCam = true; }
if (q.get('el')) v.camGoal.el = +q.get('el');
if (q.get('d')) v.camGoal.d = +q.get('d');
v.cam = { ...v.camGoal, at: [...v.camGoal.at] }; v._cv = null; v.needsRender = true; // jump straight to the camera (no glide) for stills
// render a few frames right now (not waiting for the animation loop), then report the cost of the last one
function report() {
  v.renderer.info.autoReset = false; // sum over every pass of the frame (reflection, main, bloom ...)
  for (let i = 0; i < 3; i++) { v.renderer.info.reset(); v.look && v.look.update(1 / 60); v._placeCamera(); if (v.look) v.look.render(); else v.renderer.render(v.scene, v.camera); }
  const i = v.renderer.info;
  document.getElementById('hud').textContent = `${lesson.id} step ${v.stepAt(v.t) + 1}  tris ${i.render.triangles}  calls ${i.render.calls}  fx ${v.look ? v.look._L.name : 'plain'}`;
  document.title = 'ready ' + JSON.stringify({ venue: v.venue, tris: i.render.triangles, calls: i.render.calls, geo: i.memory.geometries, tex: i.memory.textures });
  window.__ready = true;
}
report();
