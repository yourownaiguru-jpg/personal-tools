// The real Viewer, full look pipeline, one lesson step. ?lesson=serve&step=3&venue=outdoor|indoor&quality=low|high|0.5&cam=behind|near|...&t=seconds (overrides step)
import { Viewer } from '../js/viewer.js';
import { LESSONS } from '../js/lessons.js';
const q = new URLSearchParams(location.search);
const v = new Viewer(document.getElementById('host'), { preserve: true, venue: q.get('venue') || undefined, quality: q.get('quality') ?? undefined });
const lesson = LESSONS.find((l) => l.id === (q.get('lesson') || 'serve')) || LESSONS[0];
v.load(lesson, +(q.get('step') || 1) - 1);
if (q.get('t')) v.setTime(+q.get('t'));
if (q.get('cam')) v.setCamera(q.get('cam'));
v.cam = { ...v.camGoal, at: [...v.camGoal.at] }; v._cv = null; // no glide: the picture is taken at once
v.pause();
let n = 0;
(function frame() {
  requestAnimationFrame(frame);
  v.needsRender = true; n++;
  const r = v.renderer.info.render;
  document.getElementById('hud').textContent = lesson.id + ' step ' + (v.stepAt(v.t) + 1) + ' ' + v.venue + ' | calls ' + r.calls + ' tris ' + r.triangles + ' | level ' + (v.look ? v.look._L.name : 'none');
  if (n === 30) { document.title = 'ready'; window.__ready = true; window.__info = { calls: r.calls, tris: r.triangles, level: v.look ? v.look._L.name : 'none' }; }
})();
