// Fills the board with sample marks so the brushes can be checked by eye: ?sport=tennis
(function () {
  const q = new URLSearchParams(location.search), sk = window.__sketch;
  sk.S.sport = q.get('sport') || 'badminton';
  const mk = (t, pts, o) => Object.assign({ t, pts, seed: 11 + pts.length * 7, brush: 'HB', colour: '#2a2620', weight: 1.4, hgap: 9, hang: 45 }, o || {});
  const free = []; for (let i = 0; i <= 30; i++) free.push([200 + i * 15, 150 + Math.sin(i / 4) * 40]);
  sk.S.ops = [
    mk('free', free, { brush: 'charcoal', colour: '#1d5fa8', weight: 1.6 }),
    mk('arrow', [[220, 480], [480, 360]], { brush: 'marker', colour: '#c4501b', weight: 1.6 }),
    mk('arrow', [[480, 360], [700, 470]], { brush: 'coach', colour: '#2f8f4e', weight: 1.3 }),
    mk('rect', [[600, 220], [760, 320]], { brush: 'rotring', colour: '#7a3fb0', hgap: 8, hang: 35 }),
    mk('disc', [[330, 330], [380, 330]], { brush: 'pastel', colour: '#d9a21b', hgap: 7, hang: 120 }),
    mk('pa', [[220, 480]]), mk('pb', [[700, 470]]), mk('ball', [[480, 360]]),
  ];
  document.getElementById('sport').value = sk.S.sport; sk.render();
})();
