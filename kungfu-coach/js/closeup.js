// A live close-up of the hand, drawn in a corner of the stage: only the forearm, the hand and what it holds, so nothing stands in front of it.
// A lesson step (or a step of `again`) asks for it with hand: { title, note, lit, bad, az, el, d, on, who, big }.
//   on: what to follow and how the picture is turned: 'racket' / 'bat' (the handle always stands upright) or 'rHand' / 'lHand' (the forearm points up)
//   'ball' follows the ball itself, and az counts from the court, not from the hand
//   az, el: where the camera is, seen from that part (az 0 = looking at its z side, 90 = its x side); d: distance in metres; at: [x, y, z] what to aim at
//   hands: 2 shows both hands; feet: 1 / 2 shows the kicking foot, or both, instead
//   still: true keeps az counted from the court and the picture upright whatever the part does
//   dots: [[x, y, z], ...] green dots on the hand that `on` names (the right one otherwise), e.g. the knuckles that hit; tuck: true hides the thumb inside the fist (a mistake to show)
//   lit: a part of the handle to light up ('flat' | 'edge'), for handles that offer it; bad: true paints the frame red
/* global THREE */
const T = THREE, D2R = Math.PI / 180, LAYER = 1;
const el = (c, p) => { const e = document.createElement('div'); e.className = c; if (p) p.append(e); return e; };

const DOT = new T.SphereGeometry(0.0075, 12, 8);
export function withCloseup(v, host, { show = (a, w) => /Foot$/.test(w.on || '') || w.feet ? [a.parts.rFoot, a.parts.rLeg, a.parts.rSock, ...(w.feet === 2 ? [a.parts.lFoot, a.parts.lLeg, a.parts.lSock] : [])] : [a.racket, a.bat, a.held, a.seamHand, a.ballHand, ...(w.hands === 2 || (w.on || '')[0] !== 'l' ? [a.parts.rFo, a.parts.rFs, a.parts.rCuff, a.parts.rHand] : []), ...(w.hands === 2 || (w.on || '')[0] === 'l' ? [a.parts.lFo, a.parts.lFs, a.parts.lCuff, a.parts.lHand] : [])] } = {}) {
  const box = el('hand-view'), title = el('hand-view-title', box), note = el('hand-view-note', box);
  box.hidden = true; box.setAttribute('aria-hidden', 'true'); host.append(box);
  const cam = new T.PerspectiveCamera(30, 1, 0.02, 6), bg = new T.Color('#16302a'), old = new T.Color(), size = new T.Vector2();
  cam.layers.set(LAYER);
  let spec = null, shift = 0, marked = '';
  const wanted = () => { if (!v.lesson) return null; const st = v.lesson.steps[v.stepAt(v._rt ?? v.t)]; const w = st && v.handNow ? v.handNow(st) : st && st.hand; return w || null; };
  const mark = (w) => { // which meshes the close-up sees, and the lit strip
    for (const [id, a] of Object.entries(v.actors)) {
      const mine = w && id === (w.who || Object.keys(v.actors)[0]);
      a.root.traverse((m) => m.layers.disable(LAYER));
      for (const q of ['rHand', 'lHand']) { const g = a.parts[q]; if (!g || !g.userData) continue; const my = mine && q === (w.on === 'lHand' ? 'lHand' : 'rHand'); const tk = !!(my && w.tuck); if (tk !== !!g.userData.tuck) { g.userData.tuck = tk; v._evalActors(v._rt ?? v.t); }
        for (const c of g.children.filter((c) => c.userData.dot)) g.remove(c);
        if (my) for (const p of w.dots || []) { const m = new T.Mesh(DOT, new T.MeshBasicMaterial({ color: w.bad ? '#ff5a4d' : '#35e08a' })); m.position.set(...p); m.userData.dot = true; m.layers.set(LAYER); g.add(m); } }
      if (mine) for (const o of [...show(a, w), ...(v.inHand ? v.inHand(id) : [])]) if (o && o.isObject3D) o.traverse((m) => m.layers.enable(LAYER));
      const h = (a.racket && a.racket.userData.lit) || (a.bat && a.bat.userData.lit);
      if (h) for (const [k, m] of Object.entries(h)) { m.visible = !!(mine && w.lit === k); if (w) m.material.color.set(w.bad ? '#ff5a4d' : '#35e08a'); }
    }
    v.scene.traverse((o) => { if (o.isLight) o.layers.enable(LAYER); });
  };
  const sync = () => {
    const w = wanted(), key = w ? JSON.stringify(w) + v.raw?.id + (v.inHand ? v.inHand(w.who || Object.keys(v.actors)[0]).length : '') : '-';
    if (key === marked && v.actors === mark.of) return w;
    marked = key; mark.of = v.actors; mark(w); spec = w; box.hidden = !w;
    if (w) { box.classList.toggle('big', !!w.big); box.classList.toggle('bad', !!w.bad); title.textContent = w.title || 'Hand close-up'; note.textContent = w.note || ''; note.hidden = !w.note; }
    return w;
  };
  const aim = () => {
    const w = spec, a = v.actors[w.who || Object.keys(v.actors)[0]], on = w.on || 'racket', o = on === 'ball' ? v.ball : a[on] && a[on].isObject3D ? a[on] : a.parts[on];
    o.updateWorldMatrix(true, false);
    const k = a.o.scale || 1, az = (w.az ?? 20) * D2R, e = (w.el ?? 8) * D2R, d = (w.d ?? 0.42) * k, [x, y, z] = w.at || [0, 0.02, 0], q = (w.still || on === 'ball' ? new T.Quaternion() : o.getWorldQuaternion(new T.Quaternion())), p = o.localToWorld(new T.Vector3(x, y, z));
    cam.position.copy(new T.Vector3(Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e)).applyQuaternion(q).multiplyScalar(d).add(p));
    cam.up.copy(new T.Vector3(0, 1, 0).applyQuaternion(q)); cam.lookAt(p); cam.updateMatrixWorld();
  };
  const inset = () => {
    const w = sync(), W = v._w || host.clientWidth, H = v._h || host.clientHeight;
    // slide the player out from under the close-up
    const goal = w ? Math.min(0.24, (box.offsetWidth / W) * 0.42) : 0; shift = v.playing && !v.sheet ? shift + (goal - shift) * 0.14 : goal;
    if (shift > 0.003) v.camera.setViewOffset(W, H, shift * W, 0, W, H); else if (v.camera.view && v.camera.view.enabled) v.camera.clearViewOffset();
    if (!w || !box.offsetWidth) return;
    aim();
    const R = v.renderer, x = box.offsetLeft + 2, y = box.offsetTop + 2, bw = box.clientWidth, bh = box.clientHeight, sb = v.scene.background, sh = R.shadowMap.autoUpdate, al = R.getClearAlpha();
    cam.aspect = bw / bh; cam.updateProjectionMatrix();
    R.getSize(size); const kx = size.x / W, ky = size.y / H; R.getClearColor(old);
    R.setRenderTarget(null); v.scene.background = null; R.shadowMap.autoUpdate = false; R.setClearColor(bg, 1);
    R.setScissorTest(true); R.setScissor(x * kx, (H - y - bh) * ky, bw * kx, bh * ky); R.setViewport(x * kx, (H - y - bh) * ky, bw * kx, bh * ky);
    const soft = []; v.scene.traverse((o) => { if (o.isHemisphereLight || o.isAmbientLight) soft.push([o, o.intensity]); }); // a little more soft light, so a palm turned away from the lamps is still clear
    for (const [o, k] of soft) o.intensity = k + 0.2;
    R.clear(); R.render(v.scene, cam);
    for (const [o, k] of soft) o.intensity = k;
    R.setScissorTest(false); R.setViewport(0, 0, size.x, size.y); R.setClearColor(old, al); v.scene.background = sb; R.shadowMap.autoUpdate = sh;
  };
  const wrap = (o) => { const r = o.render.bind(o); let busy = false; o.render = (...x) => { r(...x); if (busy) return; busy = true; try { inset(); } finally { busy = false; } }; };
  wrap(v.look || v.renderer);
  v.inset = { box, aim, sync };
  return v;
}

export const LIT = (rx, rz, y0, y1) => { // green strips on a handle: one wide flat side, and the narrow top edge
  const strip = (w, d, x, z) => { const m = new T.Mesh(new T.BoxGeometry(w, y1 - y0, d), new T.MeshBasicMaterial({ color: '#35e08a' })); m.position.set(x, (y0 + y1) / 2, z); m.visible = false; return m; };
  return { flat: strip(rx * 0.95, 0.0016, 0, rz), edge: strip(0.0016, rz * 0.9, rx, 0) };
};
