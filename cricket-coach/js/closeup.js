// A live close-up of the hand, drawn in a corner of the stage: only the forearm, the hand and what it holds, so nothing stands in front of it.
// A lesson step (or a step of `again`) asks for it with hand: { title, note, lit, bad, az, el, d, on, who, big }.
//   on: what to follow and how the picture is turned: 'racket' / 'bat' (the handle always stands upright) or 'rHand' / 'lHand' (the forearm points up)
//   'ball' follows the ball itself, and az counts from the court, not from the hand
//   az, el: where the camera is, seen from that part (az 0 = looking at its z side, 90 = its x side); d: distance in metres; at: [x, y, z] what to aim at
//   'feet' follows both feet on the floor, seen from behind the court's near end, so the player's right is right in the picture; side: 'left' puts the picture on the left
//   hands: 2 shows both hands; feet: 1 / 2 shows the kicking foot, or both, instead
//   still: true keeps az counted from the court and the picture upright whatever the part does
//   dots: [[x, y, z], ...] green dots on the hand that `on` names (the right one otherwise), e.g. the knuckles that hit; tuck: true hides the thumb inside the fist (a mistake to show)
//   lit: a part of the handle to light up ('flat' | 'edge'), for handles that offer it; bad: true paints the frame red
/* global THREE */
const T = THREE, D2R = Math.PI / 180, LAYER = 1;
const el = (c, p) => { const e = document.createElement('div'); e.className = c; if (p) p.append(e); return e; };

const LP = new T.Vector3(), ground = new T.Color(), lamp = (o, all) => all.find(([x]) => x.isDirectionalLight)[0] === o; // the first lamp of the scene is borrowed for the close-up
const DOT = new T.SphereGeometry(0.0075, 12, 8);
export function withCloseup(v, host, { show = (a, w) => w.on === 'feet' ? [a.parts.rFoot, a.parts.lFoot, a.parts.rLeg, a.parts.lLeg, a.parts.rSock, a.parts.lSock, a.parts.rKn, a.parts.lKn] : /Foot$/.test(w.on || '') || w.feet ? [a.parts.rFoot, a.parts.rLeg, a.parts.rSock, ...(w.feet === 2 ? [a.parts.lFoot, a.parts.lLeg, a.parts.lSock] : [])] : [a.racket, a.bat, a.held, a.seamHand, a.ballHand, ...(w.hands === 2 || (w.on || '')[0] !== 'l' ? [a.parts.rElb, a.parts.rFs, a.parts.rCuff, a.parts.rHand] : []), ...(w.hands === 2 || (w.on || '')[0] === 'l' ? [a.parts.lElb, a.parts.lFs, a.parts.lCuff, a.parts.lHand] : [])] } = {}) {
  const box = el('hand-view'), title = el('hand-view-title', box), note = el('hand-view-note', box);
  box.hidden = true; box.setAttribute('aria-hidden', 'true'); host.append(box);
  const cam = new T.PerspectiveCamera(30, 1, 0.02, 6), bg = new T.Color('#16302a'), old = new T.Color(), size = new T.Vector2();
  cam.layers.set(LAYER);
  // the floor of the feet picture: a mat, and a soft shadow under each foot
  const floor = new T.Group(), mat = new T.Mesh(new T.CircleGeometry(4, 40), new T.MeshStandardMaterial({ color: '#4f9c83', roughness: 0.95 })), blob = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); return () => { const m = new T.Mesh(new T.PlaneGeometry(0.3, 0.42), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; return m; }; })();
  mat.rotation.x = -Math.PI / 2; mat.position.y = 0.006; const shade = { rFoot: blob(), lFoot: blob() }; floor.add(mat, shade.rFoot, shade.lFoot); floor.traverse((m) => m.layers.set(LAYER)); floor.visible = false; v.scene.add(floor);
  let spec = null, shift = 0, rise = 0, marked = '';
  const wanted = () => { if (!v.lesson) return null; const st = v.lesson.steps[v.stepAt(v._rt ?? v.t)]; const w = st && v.handNow ? v.handNow(st) : st && st.hand; return w || null; };
  const mark = (w) => { // which meshes the close-up sees, and the lit strip
    for (const [id, a] of Object.entries(v.actors)) {
      const mine = w && id === (w.who || Object.keys(v.actors)[0]);
      a.root.traverse((m) => m.layers.disable(LAYER));
      for (const q of ['rHand', 'lHand']) { const g = a.parts[q]; if (!g || !g.userData) continue; const my = mine && q === (w.on === 'lHand' ? 'lHand' : 'rHand'); const tk = !!(my && w.tuck); if (tk !== !!g.userData.tuck) { g.userData.tuck = tk; v._evalActors(v._rt ?? v.t); }
        for (const c of g.children.filter((c) => c.userData.dot)) g.remove(c);
        if (my) for (const p of w.dots || []) { const m = new T.Mesh(DOT, new T.MeshBasicMaterial({ color: w.bad ? '#ff5a4d' : '#35e08a' })); m.position.set(...p); m.userData.dot = true; m.layers.set(LAYER); g.add(m); } }
      if (mine) for (const o of [...show(a, w), ...(v.inHand ? v.inHand(id) : [])]) if (o && o.isObject3D) o.traverse((m) => m.layers.enable(LAYER));
      const h2 = a.racket && a.racket.userData.hold2; if (mine && h2 && w.hands !== 2) h2.g.traverse((m) => m.layers.disable(LAYER)); // the other hand would only stand in the way
      const h = (a.racket && a.racket.userData.lit) || (a.bat && a.bat.userData.lit);
      if (h) for (const [k, m] of Object.entries(h)) { m.visible = !!(mine && w.lit === k); if (w) m.material.color.set(w.bad ? '#ff5a4d' : '#35e08a'); }
    }
    v.scene.traverse((o) => { if (o.isLight) o.layers.enable(LAYER); });
  };
  const sync = () => {
    const w = wanted(), key = w ? JSON.stringify(w) + v.raw?.id + (v.inHand ? v.inHand(w.who || Object.keys(v.actors)[0]).length : '') : '-';
    if (key === marked && v.actors === mark.of) return w;
    marked = key; mark.of = v.actors; mark(w); floor.visible = !!w && w.on === 'feet'; box.classList.toggle('feet', !!w && w.on === 'feet'); box.classList.toggle('left', !!w && w.side === 'left'); spec = w; box.hidden = !w;
    if (w) { box.classList.toggle('big', !!w.big); box.classList.toggle('bad', !!w.bad); title.textContent = w.title || 'Hand close-up'; note.textContent = w.note || ''; note.hidden = !w.note; }
    return w;
  };
  const aim = () => {
    if (spec.on === 'feet') { // both shoes, the prints near them, from behind and a little above
      const a = v.actors[spec.who || Object.keys(v.actors)[0]], k = a.o.scale || 1, [p, q] = ['rFoot', 'lFoot'].map((f) => a.parts[f].getWorldPosition(new T.Vector3())), gap = Math.hypot(p.x - q.x, (p.z - q.z) * 0.8), az = (spec.az ?? 0) * D2R, e = (spec.el ?? 36) * D2R, d = (spec.d ?? 1.36) * k + gap * 1.15;
      for (const [f, w] of [['rFoot', p], ['lFoot', q]]) { const y = Math.max(0, w.y / k - 0.05); shade[f].position.set(w.x, 0.02, w.z); shade[f].rotation.z = a.root.rotation.y + a.parts[f].rotation.y; shade[f].material.opacity = Math.max(0.15, 1 - y * 6); shade[f].scale.setScalar(k * (1 + y * 2)); }
      if (v.prints) v.prints.traverse((m) => { if (m.isMesh) m.layers.enable(LAYER); });
      const c = p.add(q).multiplyScalar(0.5); c.y = 0.06 * k; mat.position.x = c.x; mat.position.z = c.z;
      cam.position.set(c.x + Math.sin(az) * Math.cos(e) * d, c.y + Math.sin(e) * d, c.z + Math.cos(az) * Math.cos(e) * d); cam.up.set(0, 1, 0); cam.lookAt(c); cam.updateMatrixWorld(); return;
    }
    const w = spec, a = v.actors[w.who || Object.keys(v.actors)[0]], on = w.on || 'racket', o = on === 'ball' ? v.ball : a[on] && a[on].isObject3D ? a[on] : a.parts[on];
    o.updateWorldMatrix(true, false);
    const k = a.o.scale || 1, az = (w.az ?? 20) * D2R, e = (w.el ?? 8) * D2R, d = (w.d ?? 0.42) * k, [x, y, z] = w.at || [0, 0.02, 0], q = (w.still || on === 'ball' ? new T.Quaternion() : o.getWorldQuaternion(new T.Quaternion())), p = o.localToWorld(new T.Vector3(x, y, z));
    cam.position.copy(new T.Vector3(Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e)).applyQuaternion(q).multiplyScalar(d).add(p));
    cam.up.copy(new T.Vector3(0, 1, 0).applyQuaternion(q)); cam.lookAt(p); cam.updateMatrixWorld();
  };
  const inset = () => {
    const w = sync(), W = v._w || host.clientWidth, H = v._h || host.clientHeight;
    // slide the player out from under the close-up
    const goal = w ? Math.min(0.24, (box.offsetWidth / W) * (w.on === 'feet' ? (w.far ? 0.48 : W < 600 ? 0.42 : 0.3) : 0.42)) * (w.side === 'left' ? -1 : 1) : 0; shift = v.playing && !v.sheet ? shift + (goal - shift) * 0.14 : goal;
    const low = w && w.on === 'feet' && W < 600 ? 0.045 : 0; rise = v.playing && !v.sheet ? rise + (low - rise) * 0.14 : low; // on a phone: lift the picture, so that the words below never cover the feet
    if (Math.abs(shift) > 0.003 || rise > 0.003) v.camera.setViewOffset(W, H, shift * W, rise * H, W, H); else if (v.camera.view && v.camera.view.enabled) v.camera.clearViewOffset();
    if (!w || !box.offsetWidth) return;
    aim();
    const R = v.renderer, x = box.offsetLeft + 2, y = box.offsetTop + 2, bw = box.clientWidth, bh = box.clientHeight, sb = v.scene.background, sh = R.shadowMap.autoUpdate, al = R.getClearAlpha();
    cam.aspect = bw / bh; cam.updateProjectionMatrix();
    R.getSize(size); const kx = size.x / W, ky = size.y / H; R.getClearColor(old);
    R.setRenderTarget(null); v.scene.background = null; R.shadowMap.autoUpdate = false; R.setClearColor(bg, 1);
    R.setScissorTest(true); R.setScissor(x * kx, (H - y - bh) * ky, bw * kx, bh * ky); R.setViewport(x * kx, (H - y - bh) * ky, bw * kx, bh * ky);
    // its own gentle light, like a lamp beside the camera: the picture goes straight to the screen, so more than this would bleach the skin
    const was = []; v.scene.traverse((o) => { if (o.isLight) was.push([o, o.intensity, o.position.clone()]); });
    for (const [o] of was) if (o.isDirectionalLight && !lamp(o, was)) o.intensity = 0; else if (o.isDirectionalLight) { o.intensity = 0.57; o.target.getWorldPosition(LP); o.position.set(-0.75, 0.75, 0.62).applyQuaternion(cam.quaternion).multiplyScalar(6).add(LP); if (o.parent) o.parent.worldToLocal(o.position); } else if (o.isHemisphereLight) { o.intensity = 0.42; ground.copy(o.groundColor); o.groundColor.set('#e8c4b0'); } else o.intensity = 0;
    R.clear(); R.render(v.scene, cam);
    for (const [o, k, p] of was) { o.intensity = k; if (o.isHemisphereLight) o.groundColor.copy(ground); o.position.copy(p); o.updateMatrixWorld(); }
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
