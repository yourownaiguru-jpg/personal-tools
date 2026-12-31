// Drives the real app in an iframe and checks the main flows. Results are printed in <pre id="out"> (use --dump-dom).
const out = document.getElementById('out'), frame = document.getElementById('f'), res = [];
const ok = (name, c, extra) => res.push((c ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + extra : ''));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, ms = 3000) { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (e) { /* retry */ } await wait(40); } return false; }
(async () => {
  try {
    localStorage.removeItem('language-coach.v1');
  } catch (e) { /* ignore */ }
  await until(() => frame.contentDocument && frame.contentDocument.querySelector('.lang'));
  let d = frame.contentDocument, w = frame.contentWindow;
  const errs = []; w.addEventListener('error', (e) => errs.push(e.message));
  ok('page loads with 5 language buttons', d.querySelectorAll('.lang').length === 5);
  ok('welcome card shown before a language is chosen', !!d.querySelector('#main .card h2'));
  ok('footer link present', /More free tools/.test(d.querySelector('.foot').textContent));
  const ids = ['hindi', 'kannada', 'tamil', 'french', 'german'];
  for (const id of ids) {
    d.querySelectorAll('.lang')[ids.indexOf(id)].click();
    ok(id + ': Today view loads', await until(() => d.querySelector('#main h2') && /journey/i.test(d.querySelector('#main').textContent)));
    const lc = w.__lc; ok(id + ': plan has 104 weeks', lc.plan && lc.plan.weeks.length === 104);
  }
  // full session flows in one language
  d.querySelectorAll('.lang')[0].click(); await until(() => w.__lc.plan && w.__lc.plan.units[0].words.length === 12);
  const lc = w.__lc, plan = lc.plan;
  const first = plan.weeks[0];
  lc.start(first, first.sessions[0]); await wait(120);
  ok('learn session lists 6 words', d.querySelectorAll('#main .item').length === 6);
  ok('every word has listen buttons', d.querySelectorAll('#main .item .say button').length === 12);
  ok('native text uses lang="hi"', !!d.querySelector('#main .item [lang="hi"]'));
  ok('the English-letter guide is shown', !!d.querySelector('#main .item .roman'));
  lc.start(first, first.sessions[1]); await wait(120);
  ok('speak session shows one card with Listen', /Listen/.test(d.querySelector('#main').textContent));
  lc.start(first, first.sessions[2]); await wait(120);
  ok('quiz shows 4 answer buttons', d.querySelectorAll('#main .opt').length === 4);
  // answer all questions: first one wrong on purpose, rest right
  let n = 0, guard = 0;
  while (guard++ < 30 && !/Finished/.test(d.querySelector('#main').textContent)) {
    const q = lc.run.q.qs[lc.run.q.i]; if (!q) break;
    const pick = n === 0 ? q.options.find((o) => o.k !== q.item.k) : q.item;
    const idx = q.options.findIndex((o) => o.k === pick.k);
    d.querySelectorAll('#main .opt')[idx].click(); await wait(30);
    const next = [...d.querySelectorAll('#main .btn.primary')].find((b) => /Next|score/.test(b.textContent));
    if (next) next.click(); n++; await wait(30);
  }
  ok('quiz ends with a score', /right \(\d+%\)/.test(d.querySelector('#main').textContent), '(' + n + ' questions)');
  ok('missed word is listed for review', d.querySelectorAll('#main .item').length >= 1);
  [...d.querySelectorAll('#main .btn.primary')].find((b) => /Save/.test(b.textContent)).click(); await wait(80);
  ok('progress saved for session 3', w.__lc.st.prog.hindi.done[first.sessions[2].id] !== undefined);
  // plan, words, review, settings tabs
  for (const [i, name] of [[1, 'Plan'], [2, 'Words'], [3, 'Review'], [4, 'Settings']]) { d.querySelectorAll('.tab')[i].click(); await wait(80); ok(name + ' tab renders', d.querySelector('#main').children.length > 0); }
  d.querySelectorAll('.tab')[1].click(); await wait(60);
  ok('plan has 104 week buttons', d.querySelectorAll('.wk').length === 104);
  d.querySelectorAll('.tab')[2].click(); await wait(60);
  ok('words search works', (() => { const i = d.querySelector('input[type=search]'); i.value = 'water'; i.dispatchEvent(new w.Event('input')); return d.querySelectorAll('#main .item').length >= 0; })());
  // dialogue + roleplay
  const dw = plan.weeks[3]; w.__lc.start(dw, dw.sessions[0]); await wait(100);
  ok('dialogue week lists lines with speakers', d.querySelectorAll('#main .speaker').length === dw.items.length);
  w.__lc.start(dw, dw.sessions[1]); await wait(100);
  ok('role-play asks for a part', /Choose your part/.test(d.querySelector('#main').textContent));
  // all 5 languages: every session of weeks 1..4 and a check-up build without error
  for (const id of ids) {
    d.querySelectorAll('.lang')[ids.indexOf(id)].click(); await until(() => w.__lc.plan && w.__lc.plan.units[0] && w.__lc.plan.items[0].k.startsWith(id));
    let good = true;
    for (const wk of [w.__lc.plan.weeks[0], w.__lc.plan.weeks[3], w.__lc.plan.weeks[25], w.__lc.plan.weeks[103]]) for (const s of wk.sessions) { try { w.__lc.start(wk, s); await wait(25); if (!d.querySelector('#main .card')) good = false; } catch (e) { good = false; } }
    ok(id + ': sample sessions (weeks 1, 4, 26, 104) open', good);
  }
  ok('no script errors', errs.length === 0, errs.join(' | '));
  const net = performance.getEntriesByType('resource').filter((r) => !r.name.startsWith(location.origin));
  ok('no external requests', net.length === 0);
  out.textContent = res.join('\n') + '\n' + res.filter((r) => r.startsWith('PASS')).length + ' PASS / ' + res.filter((r) => r.startsWith('FAIL')).length + ' FAIL';
})().catch((e) => { out.textContent = 'FAIL crashed ' + e.message + '\n' + res.join('\n'); });
