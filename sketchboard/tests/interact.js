// Drives the board with synthetic pointer events and reports to the page: expect OPS=3 OK
(function () {
  const cv = document.getElementById('brush-canvas'), sk = window.__sketch, out = [];
  const fire = (type, x, y) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { clientX: r.left + x * r.width / 900, clientY: r.top + y * r.height / 600, pointerId: 1, bubbles: true })); };
  const pick = (t) => document.querySelector('#tool-btns [data-t="' + t + '"]').click();
  pick('free'); fire('pointerdown', 100, 100); for (let i = 1; i < 12; i++) fire('pointermove', 100 + i * 20, 100 + i * 5); fire('pointerup', 320, 155);
  pick('arrow'); fire('pointerdown', 200, 300); fire('pointermove', 400, 400); fire('pointerup', 400, 400);
  pick('pa'); fire('pointerdown', 500, 300); fire('pointerup', 500, 300);
  out.push('OPS=' + sk.S.ops.length);
  document.getElementById('undo').click(); out.push('UNDO=' + sk.S.ops.length);
  document.getElementById('clear').click(); out.push('CLEAR=' + sk.S.ops.length);
  const url = (function () { sk.render(); try { return cv.toDataURL('image/png'); } catch (e) { return ''; } })();
  out.push('PNG=' + (url.indexOf('data:image/png') === 0 && url.length > 5000));
  const d = document.createElement('pre'); d.id = 'res'; d.textContent = out.join(' '); document.body.appendChild(d);
})();
