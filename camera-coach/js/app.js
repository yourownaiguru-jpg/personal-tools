// DSLR Photo Coach: the practice camera panel (the kit) plugged into the shared coach screen.
import { el, startCoach } from './coach.js';
import { SCENES, render, hitLayer } from './sim.js';
import { APERTURES, SHUTTERS, ISOS, shutterLabel, nearestIndex } from './optics.js';
import { LENSES, MODES, DEFAULTS, CROP, maxAperture, shot, advice } from './camera.js';
import { LESSONS, LEVELS } from './lessons.js';
import { PLAN } from './plan.js';
import { CHALLENGES } from './challenges.js';

function drawHist(cv, hist) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, max = Math.max(...hist.slice(1, 63), 1);
  c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(127,127,127,.18)'; c.fillRect(0, 0, W, H);
  c.fillStyle = 'currentColor'; c.fillStyle = getComputedStyle(cv).color;
  hist.forEach((v, i) => { const h = Math.min(H, (v / max) * H * 0.95); c.fillRect((i * W) / 64, H - h, W / 64 - 1, h); });
  if (hist[63] > max * 0.5) { c.fillStyle = '#e5484d'; c.fillRect(W - 4, 0, 4, H); }
  if (hist[0] > max * 0.5) { c.fillStyle = '#3b82f6'; c.fillRect(0, 0, 4, H); }
}

const kit = {
  tabName: 'Practice camera',
  mount(root) {
    let s = { ...DEFAULTS };
    let goalEl = null;
    const goalSlot = el('div');
    const canvas = el('canvas', { class: 'vf', width: 720, height: 480, role: 'img', 'aria-label': 'Viewfinder. Tap a part of the picture to focus on it.' });
    const info = el('p', { class: 'readout', 'aria-live': 'polite' });
    const meter = el('div', { class: 'meter', 'aria-hidden': 'true' });
    const meterTxt = el('span', { class: 'muted small' });
    const hist = el('canvas', { class: 'hist', width: 256, height: 70, role: 'img', 'aria-label': 'Histogram' });
    const tips = el('ul', { class: 'tips', 'aria-live': 'polite' });
    const sceneSel = el('select', { 'aria-label': 'Scene', onchange: (e) => { s.scene = e.target.value; s.focus = 'auto'; update(); } }, Object.entries(SCENES).map(([k, v]) => el('option', { value: k }, v.name)));
    const modeBtns = el('div', { class: 'seg', role: 'group', 'aria-label': 'Mode dial' }, Object.keys(MODES).map((k) => el('button', { class: 'segb', 'data-k': k, title: MODES[k], onclick: () => { s.mode = k; update(); } }, k === 'auto' ? 'Auto' : k)));
    const modeTxt = el('p', { class: 'muted small' });
    const lensSel = el('select', { 'aria-label': 'Lens', onchange: (e) => { s.lens = e.target.value; const L = LENSES[s.lens]; s.f = Math.max(L.min, Math.min(L.max, s.f)); update(); } }, Object.entries(LENSES).map(([k, v]) => el('option', { value: k }, v.name)));
    const slider = (label, min, max, step, get, set, fmt) => {
      const inp = el('input', { type: 'range', min, max, step, 'aria-label': label, oninput: (e) => { set(+e.target.value); update(); } });
      const val = el('output', { class: 'val' });
      const wrap = el('label', { class: 'ctl' }, el('span', { class: 'lab' }, label), inp, val);
      return { wrap, sync: (enabled) => { inp.value = get(); val.textContent = fmt(); inp.disabled = !enabled; wrap.classList.toggle('auto', !enabled); } };
    };
    let R = null; // the last resolved settings (what the camera really used)
    const fSl = slider('Focal length', 18, 300, 1, () => s.f, (v) => { s.f = v; }, () => `${R.f} mm (${Math.round(R.f * CROP)} mm equiv.)`);
    const nSl = slider('Aperture', 0, APERTURES.length - 1, 1, () => nearestIndex(APERTURES, R.N), (v) => { s.N = APERTURES[v]; }, () => `f/${R.N}`);
    const tSl = slider('Shutter', 0, SHUTTERS.length - 1, 1, () => SHUTTERS.length - 1 - nearestIndex(SHUTTERS, R.t), (v) => { s.t = SHUTTERS[SHUTTERS.length - 1 - v]; }, () => shutterLabel(R.t));
    const iSl = slider('ISO', 0, ISOS.length - 1, 1, () => ISOS.indexOf(R.iso), (v) => { s.iso = ISOS[v]; }, () => `ISO ${R.iso}`);
    const cSl = slider('Exposure comp.', -3, 3, 1 / 3, () => s.comp, (v) => { s.comp = Math.round(v * 3) / 3; }, () => `${s.comp > 0 ? '+' : ''}${(Math.round(s.comp * 3) / 3).toFixed(1)}`);
    const tripod = el('input', { type: 'checkbox', onchange: (e) => { s.tripod = e.target.checked; update(); } });
    const stab = el('input', { type: 'checkbox', onchange: (e) => { s.stab = e.target.checked; update(); } });
    const stabLab = el('label', { class: 'chk' }, stab, ' Stabiliser on');
    const focusRow = el('div', { class: 'row small' });

    canvas.addEventListener('click', (e) => {
      const b = canvas.getBoundingClientRect(); const L = hitLayer(SCENES[s.scene], (e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, R ? R.f / 18 : 1);
      s.focus = L.id; update();
    });

    root.append(goalSlot,
      el('div', { class: 'card camera' },
        el('div', { class: 'row between' }, el('label', { class: 'row' }, el('b', {}, 'Scene '), sceneSel), el('span', { class: 'muted small' }, 'Tap the picture to focus')),
        el('div', { class: 'vfwrap' }, canvas),
        el('div', { class: 'meterrow' }, el('span', { class: 'muted small' }, 'Camera meter'), meter, meterTxt),
        info),
      el('div', { class: 'grid2' },
        el('div', { class: 'card' }, el('h3', { text: 'Mode' }), modeBtns, modeTxt,
          el('label', { class: 'ctl' }, el('span', { class: 'lab' }, 'Lens'), lensSel), fSl.wrap, nSl.wrap, tSl.wrap, iSl.wrap, cSl.wrap,
          el('div', { class: 'row' }, el('label', { class: 'chk' }, tripod, ' On a tripod'), stabLab),
          el('p', { class: 'small' }, el('b', {}, 'Focus on: '), focusRow)),
        el('div', { class: 'card' }, el('h3', { text: 'Your shot' }), hist, el('p', { class: 'muted small' }, 'Histogram: dark tones on the left, bright on the right. A red edge means blown highlights.'), tips)));

    let raf = 0;
    function update() { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
    function draw() {
      const S = shot(s); R = S.r;
      const scene = SCENES[s.scene], L = LENSES[R.lens];
      sceneSel.value = s.scene; lensSel.value = R.lens;
      modeBtns.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === R.mode ? 'true' : 'false'));
      modeTxt.textContent = MODES[R.mode];
      fSl.wrap.querySelector('input').min = L.min; fSl.wrap.querySelector('input').max = L.max; fSl.sync(L.min !== L.max);
      nSl.sync(R.mode === 'A' || R.mode === 'M'); tSl.sync(R.mode === 'S' || R.mode === 'M'); iSl.sync(R.mode !== 'auto'); cSl.sync(R.mode === 'P' || R.mode === 'A' || R.mode === 'S');
      tripod.checked = !!R.tripod; stab.checked = !!R.stab; stabLab.hidden = !L.stab;
      focusRow.replaceChildren(...scene.layers.filter((l) => l.box).map((l) => el('button', { class: 'chip' + (R.focus === l.id ? ' on' : ''), 'aria-pressed': R.focus === l.id ? 'true' : 'false', onclick: () => { s.focus = l.id; update(); } }, l.label)));
      const fl = scene.layers.find((l) => l.id === R.focus);
      const box = fl && fl.box ? [0.5 + ((fl.box[0] + fl.box[2]) / 2 - 0.5) * S.m.zoom, 0.5 + ((fl.box[1] + fl.box[3]) / 2 - 0.5) * S.m.zoom] : null;
      const out = render(canvas, scene, S.m, { focusBox: box && box[0] > 0 && box[0] < 1 && box[1] > 0 && box[1] < 1 ? box : null });
      drawHist(hist, out.hist);
      info.textContent = `f/${R.N} · ${shutterLabel(R.t)} · ISO ${R.iso} · ${R.f} mm${R.tripod ? ' · tripod' : ''}`;
      const mv = Math.max(-3, Math.min(3, R.meter));
      meter.style.setProperty('--pos', `${((mv + 3) / 6) * 100}%`);
      meterTxt.textContent = `${R.meter > 0 ? '+' : ''}${R.meter.toFixed(1)}`;
      tips.replaceChildren(...advice(S).map((t) => el('li', {}, t)));
      S.stats = out; last = S;
    }
    let last = null;
    draw();
    return {
      set(p) { s = { ...DEFAULTS, ...p }; if (p.lens && !p.f) s.f = LENSES[p.lens].min; draw(); },
      shot() { return shot(s); },
      goal(g) { goalEl = g; goalSlot.replaceChildren(...(g ? [el('div', { class: 'card goalcard' }, g)] : [])); },
      refresh() { draw(); },
      get settings() { return { ...s }; },
      get last() { return last; },
    };
  },
};

const app = startCoach({ key: 'camera-coach.v1', lessons: LESSONS, levels: LEVELS, plan: PLAN, challenges: CHALLENGES, kit });
if (new URLSearchParams(location.search).has('debug')) window.__coach = app;
export { maxAperture };
