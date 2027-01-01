// The shared coach screen: Learn, Practice, Challenges and Plan tabs, quizzes and progress. The practice camera itself comes
// from the tool (kit). All text goes in with textContent; nothing is fetched or uploaded.
export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
}

function store(key) {
  const blank = { lessons: {}, quiz: {}, challenges: {}, weeks: {} };
  let st = blank;
  try { const raw = localStorage.getItem(key); if (raw) st = { ...blank, ...JSON.parse(raw) }; } catch (e) { /* private window: progress lasts for this visit */ }
  return { st, save() { try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) { /* storage blocked */ } } };
}

export function startCoach({ key, lessons, levels, plan, challenges, kit }) {
  const S = store(key), P = S.st;
  const tabsEl = document.getElementById('tabs'), main = document.getElementById('main');
  const TABS = [['learn', 'Learn'], ['practice', kit.tabName || 'Practice camera'], ['challenges', 'Challenges'], ['plan', 'Plan']];
  const byId = Object.fromEntries(lessons.map((l) => [l.id, l]));
  const chById = Object.fromEntries(challenges.map((c) => [c.id, c]));
  let tab = 'learn', view = null;

  // the practice panel is built once and kept, so its settings survive tab changes
  const practiceEl = el('section', { class: 'practice' });
  const cam = kit.mount(practiceEl);

  function go(t, v = null) { tab = t; view = v; draw(); main.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }
  function drawTabs() {
    tabsEl.replaceChildren(...TABS.map(([id, label]) => el('button', { class: 'tab', 'aria-current': tab === id ? 'page' : 'false', onclick: () => go(id) }, label)));
  }
  function progressLine() {
    const l = Object.keys(P.lessons).filter((k) => byId[k]).length, c = Object.keys(P.challenges).filter((k) => chById[k]).length;
    return el('p', { class: 'muted small' }, `${l} of ${lessons.length} lessons done · ${c} of ${challenges.length} challenges passed`);
  }

  // ---- Learn
  function learnList() {
    const box = el('div', { class: 'stack' }, el('div', { class: 'card' }, el('h2', { text: 'Lessons' }), progressLine()));
    for (const lv of levels) {
      const items = lessons.filter((l) => l.level === lv);
      box.append(el('div', { class: 'card' }, el('p', { class: 'kicker', text: lv }),
        el('ul', { class: 'list' }, items.map((l) => el('li', {}, el('button', { class: 'item', onclick: () => go('learn', l.id) },
          el('span', { class: 'tick', 'aria-hidden': 'true' }, P.lessons[l.id] ? '✓' : '○'),
          el('span', { class: 'grow' }, l.title), el('span', { class: 'muted small' }, `${l.minutes} min`)))))));
    }
    return box;
  }
  function lessonView(l) {
    const i = lessons.indexOf(l);
    const quizBox = el('div', { class: 'quiz' });
    let right = 0, answered = 0;
    l.quiz.forEach((q, qi) => {
      const fb = el('p', { class: 'fb', 'aria-live': 'polite' });
      const opts = el('div', { class: 'opts' }, q.options.map((o, oi) => el('button', { class: 'opt', onclick: (e) => {
        if (e.currentTarget.parentElement.dataset.done) return;
        e.currentTarget.parentElement.dataset.done = '1';
        const ok = oi === q.answer; answered++; if (ok) right++;
        e.currentTarget.classList.add(ok ? 'ok' : 'bad');
        if (!ok) e.currentTarget.parentElement.children[q.answer].classList.add('ok');
        fb.textContent = (ok ? 'Right. ' : 'Not quite. ') + q.why;
        if (answered === l.quiz.length) { P.quiz[l.id] = right; if (right === l.quiz.length) P.lessons[l.id] = true; S.save(); done.hidden = false; done.textContent = right === l.quiz.length ? 'All correct: lesson marked as done ✓' : `${right} of ${l.quiz.length} correct. Read the points again and retry later.`; }
      } }, o)));
      quizBox.append(el('div', { class: 'q' }, el('p', { class: 'qq' }, `${qi + 1}. ${q.q}`), opts, fb));
    });
    const done = el('p', { class: 'done', hidden: true, 'aria-live': 'polite' });
    const tryBtn = l.try ? el('button', { class: 'btn primary', onclick: () => { cam.set(l.try); cam.goal(null); go('practice'); } }, 'Try it on the practice camera') : null;
    const chBtn = l.challenge ? el('button', { class: 'btn', onclick: () => startChallenge(chById[l.challenge]) }, `Challenge: ${chById[l.challenge].title}`) : null;
    return el('div', { class: 'stack' },
      el('div', { class: 'card' },
        el('button', { class: 'link', onclick: () => go('learn') }, '← All lessons'),
        el('p', { class: 'kicker', text: `${l.level} · ${l.minutes} min` }), el('h2', { text: l.title }),
        el('ul', { class: 'points' }, l.points.map((p) => el('li', {}, p))),
        el('div', { class: 'row' }, tryBtn, chBtn)),
      el('div', { class: 'card' }, el('h3', { text: 'Quick check' }), quizBox, done,
        el('div', { class: 'row nav' },
          i > 0 ? el('button', { class: 'btn', onclick: () => go('learn', lessons[i - 1].id) }, '← Previous') : null,
          i < lessons.length - 1 ? el('button', { class: 'btn', onclick: () => go('learn', lessons[i + 1].id) }, 'Next lesson →') : null)));
  }

  // ---- Challenges
  function startChallenge(c) {
    cam.set({ scene: c.scene, ...c.preset });
    const res = el('ul', { class: 'results', 'aria-live': 'polite' });
    const goal = el('div', { class: 'goal' },
      el('p', { class: 'kicker', text: `Challenge · ${c.title}` }), el('p', {}, c.goal),
      el('details', {}, el('summary', {}, 'Hint'), el('p', {}, c.tip)),
      el('div', { class: 'row' },
        el('button', { class: 'btn primary', onclick: () => {
          const sh = cam.shot(); const out = c.check(sh.m, sh.r);
          res.replaceChildren(...out.map((x) => el('li', { class: x.ok ? 'ok' : 'bad' }, (x.ok ? '✓ ' : '✗ ') + x.text)));
          if (out.every((x) => x.ok)) { P.challenges[c.id] = true; S.save(); res.append(el('li', { class: 'ok win' }, 'Challenge passed! 🎉')); }
        } }, 'Check my shot'),
        el('button', { class: 'btn', onclick: () => { cam.goal(null); go('challenges'); } }, 'Leave challenge')),
      res);
    cam.goal(goal);
    go('practice');
  }
  function challengeList() {
    return el('div', { class: 'stack' }, el('div', { class: 'card' }, el('h2', { text: 'Challenges' }), el('p', { class: 'muted' }, 'Each one sets up a scene. Change the settings on the practice camera until your shot passes the check.'), progressLine()),
      ...challenges.map((c) => el('div', { class: 'card ch' },
        el('div', { class: 'row between' }, el('h3', { text: (P.challenges[c.id] ? '✓ ' : '') + c.title }), el('span', { class: 'muted small' }, `Lesson: ${byId[c.lesson] ? byId[c.lesson].title : ''}`)),
        el('p', {}, c.goal), el('button', { class: 'btn primary', onclick: () => startChallenge(c) }, P.challenges[c.id] ? 'Try again' : 'Start'))));
  }

  // ---- Plan
  function planView() {
    return el('div', { class: 'stack' }, el('div', { class: 'card' }, el('h2', { text: `${plan.length}-week plan` }), el('p', { class: 'muted' }, 'About an hour a week: read the lessons, pass the challenge, then go out with your own camera for the assignment. Tick the week when you are done.')),
      ...plan.map((w) => el('div', { class: 'card week' },
        el('div', { class: 'row between' }, el('h3', { text: `Week ${w.week}: ${w.title}` }),
          el('label', { class: 'chk' }, el('input', { type: 'checkbox', checked: !!P.weeks[w.week], onchange: (e) => { if (e.target.checked) P.weeks[w.week] = true; else delete P.weeks[w.week]; S.save(); } }), ' Done')),
        el('div', { class: 'row' }, ...w.lessons.map((id) => el('button', { class: 'chip', onclick: () => go('learn', id) }, (P.lessons[id] ? '✓ ' : '') + byId[id].title)),
          w.challenge ? el('button', { class: 'chip ch', onclick: () => startChallenge(chById[w.challenge]) }, (P.challenges[w.challenge] ? '✓ ' : '') + 'Challenge: ' + chById[w.challenge].title) : null),
        el('p', { class: 'assign' }, el('b', {}, 'Go and shoot: '), w.assignment))));
  }

  function draw() {
    drawTabs();
    if (tab === 'practice') { main.replaceChildren(practiceEl); cam.refresh(); return; }
    main.replaceChildren(tab === 'learn' ? (view && byId[view] ? lessonView(byId[view]) : learnList()) : tab === 'challenges' ? challengeList() : planView());
  }
  draw();
  return { go, startChallenge, cam };
}
