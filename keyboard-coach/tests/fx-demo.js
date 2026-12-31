// Standalone demo for js/fx.js: lit hall box, glossy floor, shaft sources, dummy actor.  ?q=high|low|auto  ?preset=outdoor  ?t=seconds  ?cam=0..3
import { Look, PRESETS } from '../js/fx.js';
const T = THREE, qs = new URLSearchParams(location.search);
const canvas = document.getElementById('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
const scene = new T.Scene(); scene.fog = new T.Fog('#cfe7e4', 28, 60);
const camera = new T.PerspectiveCamera(38, 1, 0.1, 120);
scene.add(new T.HemisphereLight('#ffffff', '#9cc3b2', 0.75));
const sun = new T.DirectionalLight('#fff6e8', 0.9); sun.position.set(5, 11, 7); sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); scene.add(sun);

function woodTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 8; i++) { const v = 150 + Math.sin(i * 7.3) * 18; x.fillStyle = `rgb(${v + 30},${v - 5},${v - 55})`; x.fillRect(0, i * 32, 256, 31); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, i * 32 + 31, 256, 1); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(10, 10); return t;
}
const floor = new T.Mesh(new T.PlaneGeometry(40, 44), new T.MeshStandardMaterial({ map: woodTex(), roughness: 0.32, color: '#a8a8a8' }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const lineM = new T.MeshBasicMaterial({ color: '#ffffff' });
for (const [x, z, w, d] of [[0, 0, 6.1, 0.04], [0, 6.7, 6.1, 0.04], [0, -6.7, 6.1, 0.04], [-3.05, 0, 0.04, 13.4], [3.05, 0, 0.04, 13.4], [0, 2, 0.04, 4.7]]) {
  const l = new T.Mesh(new T.PlaneGeometry(w, d), lineM); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.006, z); scene.add(l);
}
const wallM = new T.MeshStandardMaterial({ color: '#cfe8e6', roughness: 0.95 });
for (const [x, z, ry] of [[0, -17, 0], [0, 17, Math.PI], [-13, 0, Math.PI / 2], [13, 0, -Math.PI / 2]]) {
  const w = new T.Mesh(new T.PlaneGeometry(44, 10), wallM); w.position.set(x, 5, z); w.rotation.y = ry; w.receiveShadow = true; scene.add(w); if (qs.has('open')) w.visible = false;
}
const actor = new T.Group();
const body = new T.Mesh(new T.CylinderGeometry(0.22, 0.2, 1.1, 16), new T.MeshStandardMaterial({ color: '#d94f3d', roughness: 0.6 })); body.position.y = 1.0; body.castShadow = true;
const head = new T.Mesh(new T.SphereGeometry(0.15, 16, 12), new T.MeshStandardMaterial({ color: '#e8b898', roughness: 0.7 })); head.position.y = 1.72; head.castShadow = true;
const legs = new T.Mesh(new T.CylinderGeometry(0.17, 0.12, 0.45, 12), new T.MeshStandardMaterial({ color: '#223', roughness: 0.7 })); legs.position.y = 0.23; legs.castShadow = true;
actor.add(body, head, legs); actor.position.set(0.5, 0, 3); scene.add(actor);
const net = new T.Mesh(new T.BoxGeometry(6.1, 0.76, 0.03), new T.MeshStandardMaterial({ color: '#ddd', roughness: 0.6 })); net.position.set(0, 1.0, 0); net.castShadow = true; scene.add(net);

const preset = qs.get('preset') === 'outdoor' ? PRESETS.outdoor : PRESETS.indoor;
const look = new Look(renderer, scene, camera, preset);
look.setFloor(floor);
look.addBlob(actor, 0.55);
window.__fx = look; look.debugView = qs.get('dbg');
if (qs.has('noenv')) scene.environment = null;
if (qs.has('nodome')) look.dome.visible = false;
if (qs.has('noshaft')) look.shaftGroup.visible = false;
const q = qs.get('q'); if (q) look.setQuality(q);
if (qs.get('level')) { look.level = +qs.get('level'); look._applyQuality(true); }
const camIdx = +(qs.get('cam') || 0);
const CAMS = [[0, 4.5, 11, 0, 0.8, 0], [7, 2.2, 8, 0, 1, 1], [-6, 1.3, 7, 1, 1.2, 0], [0, 9, 14, 0, 0, 0], [0, 1.6, 10, 0, 7, -20]];
function resize() { const w = innerWidth, h = innerHeight; look.resize(w, h, Math.min(devicePixelRatio || 1, 2)); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const fixed = qs.has('t') ? +qs.get('t') : null;
let last = performance.now(), frames = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const tt = fixed ?? now / 1000;
  actor.position.x = 0.5 + Math.sin(tt * 0.8) * 1.6; actor.rotation.y = Math.cos(tt * 0.8) * 0.8;
  const c = CAMS[camIdx % 5]; const a = fixed != null ? 0 : Math.sin(tt * 0.2) * 1.2;
  camera.position.set(c[0] + a, c[1], c[2]); camera.lookAt(c[3], c[4], c[5]);
  look.update(fixed != null && frames === 0 ? fixed : dt); look.render(); frames++;
  if (frames === 12) document.title = 'ready';
  document.getElementById('hud').textContent = look._L.name + ' ema ' + look._ema.toFixed(1) + 'ms ' + look.renderer.info.render.calls + ' calls';
}
requestAnimationFrame(loop);
