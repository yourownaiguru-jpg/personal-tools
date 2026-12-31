// Play Sketchboard: hand-drawn plays and drills with p5.brush (standalone build, vendored). No network, nothing stored.
(function () {
  'use strict';
  const W = 900, H = 600;
  const $ = (id) => document.getElementById(id);
  const el = (tag, attrs, text) => { const n = document.createElement(tag); for (const k in attrs || {}) n.setAttribute(k, attrs[k]); if (text) n.textContent = text; return n; };

  // ---- courts: sizes in metres, length along x. Each draws with the current brush.
  const COURTS = {
    badminton: { w: 13.4, h: 6.1, draw: (c) => {
      c.R(0, 0, 13.4, 6.1); c.L(0, .46, 13.4, .46); c.L(0, 5.64, 13.4, 5.64);
      c.L(6.7 - 1.98, .46, 6.7 - 1.98, 5.64); c.L(6.7 + 1.98, .46, 6.7 + 1.98, 5.64);
      c.L(.76, 0, .76, 6.1); c.L(13.4 - .76, 0, 13.4 - .76, 6.1);
      c.L(6.7 - 1.98, 3.05, .0, 3.05); c.L(6.7 + 1.98, 3.05, 13.4, 3.05); c.net(6.7, -.3, 6.7, 6.4);
    } },
    tennis: { w: 23.77, h: 10.97, draw: (c) => {
      c.R(0, 0, 23.77, 10.97); c.L(0, 1.37, 23.77, 1.37); c.L(0, 9.6, 23.77, 9.6);
      const m = 11.885; c.L(m - 6.4, 1.37, m - 6.4, 9.6); c.L(m + 6.4, 1.37, m + 6.4, 9.6);
      c.L(m - 6.4, 5.485, m + 6.4, 5.485); c.L(0, 5.485, .4, 5.485); c.L(23.77, 5.485, 23.37, 5.485); c.net(m, -.9, m, 11.87);
    } },
    football: { w: 105, h: 68, draw: (c) => {
      c.R(0, 0, 105, 68); c.L(52.5, 0, 52.5, 68); c.C(52.5, 34, 9.15);
      c.R(0, 13.84, 16.5, 40.32); c.R(105 - 16.5, 13.84, 16.5, 40.32); c.R(0, 24.84, 5.5, 18.32); c.R(105 - 5.5, 24.84, 5.5, 18.32);
      c.R(-2, 30.34, 2, 7.32); c.R(105, 30.34, 2, 7.32);
    } },
    basketball: { w: 28, h: 15, draw: (c) => {
      c.R(0, 0, 28, 15); c.L(14, 0, 14, 15); c.C(14, 7.5, 1.8);
      for (const s of [0, 1]) {
        const x0 = s ? 28 - 5.8 : 0; c.R(x0, 7.5 - 2.45, 5.8, 4.9);
        const fx = s ? 28 - 5.8 : 5.8; c.arc(fx, 7.5, 1.8, s ? Math.PI / 2 : -Math.PI / 2, s ? 3 * Math.PI / 2 : Math.PI / 2);
        const bx = s ? 28 - 1.575 : 1.575; c.C(bx, 7.5, .23);
        c.arc(bx, 7.5, 6.75, s ? Math.PI / 2 + .25 : -Math.PI / 2 + .25, s ? 3 * Math.PI / 2 - .25 : Math.PI / 2 - .25);
      }
    } },
    cricket: { w: 140, h: 110, draw: (c) => {
      c.ellipse(70, 55, 70, 55); c.ellipse(70, 55, 28, 22);
      const x0 = 70 - 10.06, x1 = 70 + 10.06; c.R(x0, 55 - 1.52, 20.12, 3.05);
      for (const x of [x0, x1]) { c.L(x, 55 - 1.52, x, 55 + 1.52); c.C(x, 55, .3); }
      for (const x of [x0 + 1.22, x1 - 1.22]) c.L(x, 55 - 1.32, x, 55 + 1.32);
    } },
    blank: { w: 0, h: 0, draw: () => {} },
  };

  // ---- state
  const BRUSHES = [['HB', 'Pencil'], ['2B', 'Soft pencil'], ['pen', 'Pen'], ['marker', 'Marker'], ['charcoal', 'Charcoal'], ['pastel', 'Pastel'], ['crayon', 'Crayon'], ['coach', 'Coach brush (custom)']];
  const COLOURS = ['#2a2620', '#c4501b', '#1d5fa8', '#2f8f4e', '#7a3fb0', '#d9a21b'];
  const TOOLS = [['free', 'Draw'], ['line', 'Line'], ['arrow', 'Arrow'], ['rect', 'Hatch box'], ['disc', 'Hatch circle'], ['pa', 'Player A'], ['pb', 'Player B'], ['ball', 'Ball']];
  const HINTS = {
    free: 'Drag to draw freely.', line: 'Drag from one point to another.', arrow: 'Drag to draw an arrow: a footwork path or a pass.',
    rect: 'Drag a box. It is filled with hatching, great for target zones.', disc: 'Drag outwards from the centre. It is filled with hatching.',
    pa: 'Tap to place a player (team A).', pb: 'Tap to place a player (team B).', ball: 'Tap to place the ball or shuttle.',
  };
  const S = { sport: 'badminton', tool: 'free', brush: 'HB', weight: 1.2, colour: COLOURS[0], hgap: 9, hang: 45, ops: [], cur: null };
  let ready = false, dirty = false;

  function setup() {
    const host = $('host');
    if (!window.brush) { $('nogl').hidden = false; return; }
    const test = document.createElement('canvas');
    if (!test.getContext('webgl2')) { $('nogl').hidden = false; return; }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cv = brush.createCanvas(W, H, { parent: host, pixelDensity: dpr });
    cv.setAttribute('aria-label', 'Drawing canvas');
    brush.angleMode(brush.DEGREES);
    brush.scaleBrushes(2.4);
    brush.add('coach', { type: 'default', weight: 2.6, scatter: 0.5, sharpness: 0.35, grain: 6, opacity: 190, spacing: 0.18, pressure: [0.6, 1.5, 0.5] });
    ready = true;
    wire(cv);
    render();
  }

  // ---- drawing
  function courtApi(box) {
    const X = (u) => box.x + u * box.s, Y = (v) => box.y + v * box.s;
    return {
      L: (a, b, c, d) => brush.line(X(a), Y(b), X(c), Y(d)),
      R: (x, y, w, h) => brush.rect(X(x), Y(y), w * box.s, h * box.s),
      C: (x, y, r) => brush.circle(X(x), Y(y), r * box.s),
      ellipse: (cx, cy, rx, ry) => { const p = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2; p.push([X(cx + rx * Math.cos(a)), Y(cy + ry * Math.sin(a))]); } brush.spline(p, 0.9); },
      arc: (cx, cy, r, a0, a1) => { const p = []; for (let i = 0; i <= 16; i++) { const a = a0 + (a1 - a0) * i / 16; p.push([X(cx + r * Math.cos(a)), Y(cy + r * Math.sin(a))]); } brush.spline(p, 0.9); },
      net: (x1, y1, x2, y2) => { brush.push(); brush.set('pen', '#6a6254', 1.6); brush.line(X(x1), Y(y1), X(x2), Y(y2)); brush.pop(); },
    };
  }
  function drawCourt() {
    const c = COURTS[S.sport]; if (!c.w) return;
    const m = 50, s = Math.min((W - 2 * m) / c.w, (H - 2 * m) / c.h);
    const box = { x: (W - c.w * s) / 2, y: (H - c.h * s) / 2, s };
    brush.push(); brush.seed(7); brush.noiseSeed(7);
    brush.noFill(); brush.noHatch();
    brush.fillBleed(0.08); brush.fillTexture(0.15, 0.1); brush.fill('#bfd9c6', 90); brush.noStroke();
    brush.rect(box.x, box.y, c.w * s, c.h * s);
    brush.noFill();
    brush.set('2B', '#2f3b36', 2.2);
    c.draw(courtApi(box));
    brush.pop();
  }
  function arrowHead(a, b, len) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), k = 0.5;
    for (const sgn of [-1, 1]) brush.line(b[0], b[1], b[0] - len * Math.cos(ang + sgn * k), b[1] - len * Math.sin(ang + sgn * k));
  }
  function drawOp(o) {
    brush.push(); brush.seed(o.seed); brush.noiseSeed(o.seed);
    brush.noFill(); brush.noHatch();
    const P = o.pts, a = P[0], b = P[P.length - 1];
    if (o.t === 'free') {
      brush.set(o.brush, o.colour, o.weight);
      if (P.length >= 3) brush.spline(P, 0.6); else if (P.length === 2) brush.line(a[0], a[1], b[0], b[1]);
    } else if (o.t === 'line' || o.t === 'arrow') {
      brush.set(o.brush, o.colour, o.weight); brush.line(a[0], a[1], b[0], b[1]);
      if (o.t === 'arrow') arrowHead(a, b, 30);
    } else if (o.t === 'rect') {
      brush.set(o.brush, o.colour, o.weight); brush.hatch(o.hgap, o.hang, { rand: 0.12 });
      brush.rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    } else if (o.t === 'disc') {
      brush.set(o.brush, o.colour, o.weight); brush.hatch(o.hgap, o.hang, { rand: 0.12 });
      brush.circle(a[0], a[1], Math.max(6, Math.hypot(b[0] - a[0], b[1] - a[1])));
    } else if (o.t === 'pa' || o.t === 'pb') {
      const col = o.t === 'pa' ? '#1d5fa8' : '#c4501b';
      brush.set('HB', col, 1.4); brush.hatch(3.2, 45, { rand: 0.1 }); brush.circle(a[0], a[1], 18);
    } else if (o.t === 'ball') {
      brush.noStroke(); brush.fill('#d9a21b', 190); brush.circle(a[0], a[1], 8);
      brush.noFill(); brush.set('HB', '#6a4a10', 1); brush.circle(a[0], a[1], 8);
    }
    brush.pop();
  }
  function render() {
    if (!ready) return;
    brush.clear('#fbf8ef');
    brush.push(); brush.translate(-W / 2, -H / 2);
    drawCourt();
    for (const o of S.ops) drawOp(o);
    if (S.cur) drawOp(S.cur);
    brush.pop(); brush.render();
  }
  function schedule() { if (dirty) return; dirty = true; requestAnimationFrame(() => { dirty = false; render(); }); }

  // ---- input
  function wire(cv) {
    const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events have no active pointer */ }
      const p = pt(e);
      S.cur = { t: S.tool, pts: [p, p], seed: (Math.random() * 1e6) | 0, brush: S.brush, colour: S.colour, weight: S.weight, hgap: S.hgap, hang: S.hang };
      if (['pa', 'pb', 'ball'].includes(S.tool)) { S.cur.pts = [p]; S.ops.push(S.cur); S.cur = null; }
      schedule();
    });
    cv.addEventListener('pointermove', (e) => {
      if (!S.cur) return; const p = pt(e), P = S.cur.pts;
      if (S.cur.t === 'free') { const q = P[P.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 5) P.push(p); }
      else P[1] = p;
      schedule();
    });
    const end = () => { if (!S.cur) return; const c = S.cur; S.cur = null; if (c.pts.length >= 2 && Math.hypot(c.pts[0][0] - c.pts[c.pts.length - 1][0], c.pts[0][1] - c.pts[c.pts.length - 1][1]) > 3) S.ops.push(c); schedule(); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  }

  // ---- controls
  function build() {
    const tb = $('tool-btns');
    TOOLS.forEach(([id, label]) => { const b = el('button', { type: 'button', 'aria-pressed': id === S.tool ? 'true' : 'false', 'data-t': id }, label); b.addEventListener('click', () => { S.tool = id; tb.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.t === id))); $('hint').textContent = HINTS[id]; $('hatch-box').style.opacity = id === 'rect' || id === 'disc' ? 1 : .55; }); tb.appendChild(b); });
    const bs = $('brush'); BRUSHES.forEach(([id, label]) => bs.appendChild(el('option', { value: id }, label)));
    bs.addEventListener('change', () => { S.brush = bs.value; });
    $('weight').addEventListener('input', (e) => { S.weight = +e.target.value; });
    $('hgap').addEventListener('input', (e) => { S.hgap = +e.target.value; });
    $('hang').addEventListener('input', (e) => { S.hang = +e.target.value; });
    const sw = $('swatches'); COLOURS.forEach((c, i) => { const b = el('button', { type: 'button', class: 'sw', 'aria-label': 'Colour ' + (i + 1), 'aria-pressed': i === 0 ? 'true' : 'false', 'data-c': c }); b.style.background = c; b.addEventListener('click', () => { S.colour = c; sw.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }); sw.appendChild(b); });
    $('sport').addEventListener('change', (e) => { S.sport = e.target.value; render(); });
    $('undo').addEventListener('click', () => { S.ops.pop(); render(); });
    $('clear').addEventListener('click', () => { S.ops = []; render(); });
    $('save').addEventListener('click', () => { const url = snapshot(); if (!url) return; const a = el('a', { href: url, download: 'sketchboard-' + S.sport + '.png' }); document.body.appendChild(a); a.click(); a.remove(); });
    const pi = el('img', { class: 'printimg', alt: 'Drawing to print' }); $('host').parentNode.appendChild(pi);
    $('print').addEventListener('click', () => { const url = snapshot(); if (!url) return; pi.src = url; window.print(); });
    $('hint').textContent = HINTS.free; $('hatch-box').style.opacity = .55;
  }
  function snapshot() { if (!ready) return null; render(); const cv = $('host').querySelector('canvas'); try { return cv.toDataURL('image/png'); } catch (e) { return null; } }

  build();
  setup();
  window.__sketch = { S, render, ready: () => ready };
})();
