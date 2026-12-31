// Opens a view for a screenshot: tests/shots.html?lang=tamil&view=learn|speak|quiz|plan|today|settings&week=1
const q = new URLSearchParams(location.search);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try { localStorage.removeItem('language-coach.v1'); } catch (e) { /* ignore */ }
(async () => {
  await wait(400);
  const ids = ['hindi', 'kannada', 'tamil', 'french', 'german'];
  document.querySelectorAll('.lang')[ids.indexOf(q.get('lang') || 'hindi')].click(); await wait(600);
  const w = window, p = w.__lc.plan, wk = p.weeks[Number(q.get('week') || 1) - 1], v = q.get('view') || 'today';
  if (v === 'learn') w.__lc.start(wk, wk.sessions[0]);
  else if (v === 'speak') w.__lc.start(wk, wk.sessions[1]);
  else if (v === 'quiz') w.__lc.start(wk, wk.sessions[2]);
  else if (v === 'dialogue') { const dw = p.weeks[3]; w.__lc.start(dw, dw.sessions[0]); }
  else if (['plan', 'words', 'review', 'settings'].includes(v)) document.querySelectorAll('.tab')[['today', 'plan', 'words', 'review', 'settings'].indexOf(v)].click();
})();
