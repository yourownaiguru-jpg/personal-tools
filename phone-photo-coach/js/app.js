// Phone Photo Coach: the practice phone camera (the kit) plugged into the shared coach screen.
import { el, startCoach } from './coach.js';
import { SCENES, render, hitLayer } from './sim.js';
import { shutterLabel } from './optics.js';
import { ZOOMS, DEFAULTS, LENS, shot, advice } from './phone.js';
import { LESSONS, LEVELS } from './lessons.js';
import { PLAN } from './plan.js';
import { CHALLENGES } from './challenges.js';

function drawHist(cv, hist) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, max = Math.max(...hist.slice(1, 63), 1);
  c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(127,127,127,.18)'; c.fillRect(0, 0, W, H);
  c.fillStyle = getComputedStyle(cv).color;
  hist.forEach((v, i) => { const h = Math.min(H, (v / max) * H * 0.95); c.fillRect((i * W) / 64, H - h, W / 64 - 1, h); });
  if (hist[63] > max * 0.5) { c.fillStyle = '#e5484d'; c.fillRect(W - 4, 0, 4, H); }
}

const MODES = [['photo', 'Photo'], ['portrait', 'Portrait'], ['night', 'Night'], ['action', 'Action']];
const modeOf = (s) => (s.portrait ? 'portrait' : s.night ? 'night' : s.action ? 'action' : 'photo');

const kit = {
  tabName: 'Practice phone',
  mount(root) {
    let s = { ...DEFAULTS };
    const goalSlot = el('div');
    const canvas = el('canvas', { class: 'vf', width: 720, height: 480, role: 'img', 'aria-label': 'Phone screen. Tap a part of the picture to focus and set the brightness there.' });
    const zoomRow = el('div', { class: 'zooms', role: 'group', 'aria-label': 'Zoom' }, ZOOMS.map((z) => el('button', { class: 'zb', 'data-z': z, onclick: () => { s.zoom = z; update(); } }, `${z}×`)));
    const modeRow = el('div', { class: 'seg modes', role: 'group', 'aria-label': 'Camera mode' }, MODES.map(([k, label]) => el('button', { class: 'segb', 'data-k': k, onclick: () => { s.portrait = k === 'portrait'; s.night = k === 'night'; s.action = k === 'action'; update(); } }, label)));
    const info = el('p', { class: 'readout', 'aria-live': 'polite' });
    const hist = el('canvas', { class: 'hist', width: 256, height: 70, role: 'img', 'aria-label': 'Histogram' });
    const tips = el('ul', { class: 'tips', 'aria-live': 'polite' });
    const sceneSel = el('select', { 'aria-label': 'Scene', onchange: (e) => { s.scene = e.target.value; s.tap = 'auto'; update(); } }, Object.entries(SCENES).map(([k, v]) => el('option', { value: k }, v.name)));
    const slider = (label, min, max, step, get, set, fmt) => {
      const inp = el('input', { type: 'range', min, max, step, 'aria-label': label, oninput: (e) => { set(+e.target.value); update(); } });
      const val = el('output', { class: 'val' });
      const wrap = el('label', { class: 'ctl' }, el('span', { class: 'lab' }, label), inp, val);
      return { wrap, sync: (show = true) => { inp.value = get(); val.textContent = fmt(); wrap.hidden = !show; } };
    };
    const zSl = slider('Zoom', 1, 10, 0.5, () => s.zoom, (v) => { s.zoom = v; }, () => `${s.zoom}×`);
    const eSl = slider('Brightness', -2, 2, 0.1, () => s.exp, (v) => { s.exp = Math.round(v * 10) / 10; }, () => `${s.exp > 0 ? '+' : ''}${s.exp.toFixed(1)}`);
    const dSl = slider('Blur (f)', 1.4, 16, 0.2, () => s.depth, (v) => { s.depth = Math.round(v * 10) / 10; }, () => `f/${s.depth.toFixed(1)}`);
    const tSl = slider('Phone tilt', -8, 8, 0.5, () => s.tilt, (v) => { s.tilt = v; }, () => `${s.tilt > 0 ? '+' : ''}${s.tilt}°`);
    const tog = (label, key) => { const i = el('input', { type: 'checkbox', onchange: (e) => { s[key] = e.target.checked; update(); } }); return { lab: el('label', { class: 'chk' }, i, ' ' + label), i }; };
    const hdr = tog('HDR', 'hdr'), grid = tog('Grid', 'grid'), steady = tog('Braced (elbows in, leaning on a wall)', 'steady');
    const tapTxt = el('p', { class: 'muted small' });

    canvas.addEventListener('click', (e) => {
      const b = canvas.getBoundingClientRect(); const L = hitLayer(SCENES[s.scene], (e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, s.zoom);
      s.tap = L.id; s.exp = 0; update();
    });

    root.append(goalSlot,
      el('div', { class: 'card camera' },
        el('div', { class: 'row between' }, el('label', { class: 'row' }, el('b', {}, 'Scene '), sceneSel), el('span', { class: 'muted small' }, 'Tap the screen to focus and set brightness')),
        el('div', { class: 'phone' }, el('div', { class: 'vfwrap' }, canvas), zoomRow, modeRow),
        info, tapTxt),
      el('div', { class: 'grid2' },
        el('div', { class: 'card' }, el('h3', { text: 'Camera settings' }), zSl.wrap, eSl.wrap, dSl.wrap, tSl.wrap,
          el('div', { class: 'row' }, hdr.lab, grid.lab), steady.lab,
          el('p', { class: 'muted small' }, 'The phone sets shutter speed and ISO by itself. You steer it with where you tap, the brightness slider and the modes.')),
        el('div', { class: 'card' }, el('h3', { text: 'Your shot' }), hist, el('p', { class: 'muted small' }, 'Histogram: dark tones on the left, bright on the right. A red edge means parts are pure white.'), tips)));

    let raf = 0;
    function update() { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
    function draw() {
      const S = shot(s), R = S.r, scene = SCENES[s.scene];
      sceneSel.value = s.scene;
      zoomRow.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.z === R.z ? 'true' : 'false'));
      modeRow.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === modeOf(s) ? 'true' : 'false'));
      zSl.sync(); eSl.sync(); dSl.sync(!!s.portrait); tSl.sync();
      hdr.i.checked = !!s.hdr; grid.i.checked = !!s.grid; steady.i.checked = !!s.steady;
      const fl = scene.layers.find((l) => l.id === R.focus);
      const box = fl && fl.box ? [0.5 + ((fl.box[0] + fl.box[2]) / 2 - 0.5) * R.z, 0.5 + ((fl.box[1] + fl.box[3]) / 2 - 0.5) * R.z] : null;
      const out = render(canvas, scene, S.m, { tilt: R.tilt, grid: R.grid, focusBox: box && box[0] > 0 && box[0] < 1 && box[1] > 0 && box[1] < 1 ? box : null });
      drawHist(hist, out.hist);
      info.textContent = `${R.z}× (${LENS[R.lens].name}${R.detail < 0.99 ? ', digital zoom' : ''}) · phone chose ${shutterLabel(R.t)} · ISO ${Math.round(R.iso)}${R.frames > 1 ? ` · ${R.frames} frames` : ''}${R.hdr ? ' · HDR' : ''}`;
      tapTxt.textContent = `Focus and brightness set on ${R.meterOn === 'the whole scene' ? 'the whole scene (tap to choose)' : R.meterOn}.`;
      tips.replaceChildren(...advice(S).map((t) => el('li', {}, t)));
    }
    draw();
    return {
      set(p) { s = { ...DEFAULTS, ...p }; draw(); },
      shot() { return shot(s); },
      goal(g) { goalSlot.replaceChildren(...(g ? [el('div', { class: 'card goalcard' }, g)] : [])); },
      refresh() { draw(); },
      get settings() { return { ...s }; },
    };
  },
};

const app = startCoach({ key: 'phone-photo-coach.v1', lessons: LESSONS, levels: LEVELS, plan: PLAN, challenges: CHALLENGES, kit });
if (new URLSearchParams(location.search).has('debug')) window.__coach = app;
