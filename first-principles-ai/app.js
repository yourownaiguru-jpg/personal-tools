(function () {
  "use strict";
  var KEY = "fpai-v1";
  var months = window.COURSE;
  var weeks = [];
  months.forEach(function (m) { m.weeks.forEach(function (w) { w.month = m.month; weeks.push(w); }); });

  var app = document.getElementById("app");
  var state = load();
  var LANG_KEY = "fpai-lang";
  var lang = "en";
  try { lang = localStorage.getItem(LANG_KEY) || "en"; } catch (e) { /* storage blocked */ }
  if (!(window.I18N || {})[lang]) lang = "en";
  var ENGLISH = {
    learn: "Learn", practise: "Practise", homework: "Homework", say: "Say it",
    deepOnly: "", check: "Check yourself", checkHint: "Answer aloud first, then open.", deeper: "Go deeper (pick one)",
    notes: "Your notes or links to your work (saved in this browser)", done: "I completed week"
  };
  function pack() { return lang === "en" ? null : window.I18N[lang]; }
  function ui(key) { return (pack() && pack().ui[key]) || ENGLISH[key]; }
  // Translated text laid over the English original; code and links always come from English.
  function overlay(original, translated) { return Object.assign({}, original, translated || {}); }
  function tWeek(w) { return overlay(w, pack() && pack().weeks[w.n]); }
  function tMonth(m) { return overlay(m, pack() && pack().months[m.month]); }

  function load() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* storage blocked */ }
    return { done: s.done || {}, notes: s.notes || {}, self: s.self || {} };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage blocked */ }
    document.getElementById("count").textContent = doneCount();
  }
  function doneCount() { return weeks.filter(function (w) { return state.done[w.n]; }).length; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function nextWeek() { return weeks.filter(function (w) { return !state.done[w.n]; })[0]; }

  function home() {
    var n = nextWeek();
    return '<section class="hero"><p class="eyebrow">FOR WORKING SOFTWARE ENGINEERS</p>' +
      '<h1>Move towards AI by understanding things <em>from the ground up</em>.</h1>' +
      '<p class="lede">26 weeks, 2 hours a week. First principles, systems thinking, applied AI and leadership. Built for engineers who may have taken engineering by default and want solid foundations now.</p>' +
      '<p><a class="button" href="#/week/' + (n ? n.n : 1) + '">' + (doneCount() ? "Continue with week " + (n ? n.n : 26) : "Start week 1") + ' →</a> <a class="link" href="#/setup">Before you start</a> · <a class="link" href="#/start">Check where you stand</a></p></section>' +
      '<section><h2>Your 2 hours each week</h2><div class="cards">' +
      card("45 min", "Learn", "Read the lesson, then use one of the free links.") +
      card("60 min", "Practise", "Run the code, do the tasks, write the homework.") +
      card("15 min", "Say it", "Explain aloud. Record yourself. This is how articulation grows.") +
      '</div></section>' +
      '<section><h2>Six months</h2>' + outline() + '</section>' +
      '<section class="note"><h2>What to expect, honestly</h2><p>About 52 hours of study will give you foundations, a small working AI project with measured results, and better ways of explaining your work. It will not make you an ML researcher, and no course can guarantee a job. If you have more time, build more on the capstone.</p>' +
      '<p><b>You need:</b> a laptop (Windows or Mac) and the willingness to read simple Python. Never written Python? That is fine. <a href="#/setup">Before you start</a> shows how to set up and where to learn the little Python this course uses.</p>' +
      '<p><b>Study with others if you can.</b> A partner who asks you “why?” every week is worth more than any extra reading.</p></section>';
  }
  function card(tag, title, text) { return '<article><span>' + tag + '</span><h3>' + title + '</h3><p>' + text + '</p></article>'; }

  function outline() {
    return months.map(function (original) {
      var m = tMonth(original);
      return '<div class="month"><p class="eyebrow">MONTH ' + m.month + '</p><h3>' + m.title + '</h3><p>' + m.outcome + '</p><p class="lead">' + m.lead + '</p><ol>' +
        m.weeks.map(function (w) {
          return '<li' + (state.done[w.n] ? ' class="done"' : "") + '><a href="#/week/' + w.n + '"><span>Week ' + w.n + '</span>' + tWeek(w).title + '</a></li>';
        }).join("") + '</ol></div>';
    }).join("");
  }

  function week(n) {
    if (!weeks[n - 1]) return home();
    var w = tWeek(weeks[n - 1]);
    var m = tMonth(months[w.month - 1]);
    var translated = pack() && pack().weeks[n];
    var d = (window.DEEP || {})[n];
    var englishOnly = translated && d ? '<p class="hint" lang="' + lang + '">' + ui("deepOnly") + '</p>' : '';
    var html = '<article class="lesson"><p class="eyebrow">MONTH ' + w.month + ' · WEEK ' + w.n + ' OF 26</p><h1>' + w.title + '</h1>' +
      (pack() ? '<p class="box">' + ui(translated ? "banner" : "missing") + '</p>' : '') +
      '<p class="lede">' + w.why + '</p><p class="lead">' + m.lead + '</p>' +
      (w.n === 1 ? '<p class="box">New here? Do <a href="#/setup">Before you start</a> first: install Python and learn how to run the lesson code.</p>' : '') +
      '<h2>' + ui("learn") + ' <small>45 min</small></h2>' + w.learn +
      (d ? englishOnly + '<div lang="en"><figure>' + d.fig + '<figcaption>' + d.caption + '</figcaption></figure>' +
        '<h3>Slowly, step by step</h3><div class="scroll-x">' + d.steps + '</div>' +
        '<h3>Common mistakes</h3><ul>' + d.traps.map(function (t) { return '<li>' + t + '</li>'; }).join("") + '</ul></div>' : '') +
      '<h4>' + ui("deeper") + '</h4><ul>' + w.links.map(function (l) { return '<li><a href="' + l[1] + '" target="_blank" rel="noopener">' + l[0] + '</a></li>'; }).join("") + '</ul>' +
      '<h2>' + ui("practise") + ' <small>60 min</small></h2>';
    if (w.code) html += '<p>' + (w.codeNote || "") + '</p><div class="code"><button type="button" data-copy>Copy</button><pre><code>' + esc(w.code) + '</code></pre></div>' +
      (/^curl/.test(w.code) ? '' : '<p class="hint">Save as <code>week' + w.n + '.py</code> and run <code>python week' + w.n + '.py</code>. <a href="#/setup">How to run code</a></p>');
    html += '<ol>' + w.practice.map(function (p) { return '<li>' + p + '</li>'; }).join("") + '</ol>' +
      '<div class="box"><h3>' + ui("homework") + '</h3><p>' + w.homework + '</p>' +
      '<label for="notes">' + ui("notes") + '</label><textarea id="notes" rows="6">' + esc(state.notes[w.n] || "") + '</textarea></div>' +
      (d ? englishOnly + '<div lang="en"><details class="sample"><summary>Sample homework answer (an invented example; open after you have tried)</summary><div class="scroll-x">' + d.sample + '</div></details>' +
        '<h4>Mark your own work</h4><ul class="rubric">' + d.rubric.map(function (r) { return '<li><label><input type="checkbox"> ' + r + '</label></li>'; }).join("") + '</ul></div>' : '') +
      '<h2>' + ui("say") + ' <small>15 min</small></h2><p>' + w.say + '</p>' +
      (translated ? '<p class="lead">' + ui("english") + '</p>' : '') +
      '<h2>' + ui("check") + '</h2><p>' + ui("checkHint") + '</p>' +
      w.check.map(function (c) { return '<details><summary>' + c[0] + '</summary><p>' + c[1] + '</p></details>'; }).join("") +
      '<p class="complete"><label><input type="checkbox" id="done"' + (state.done[w.n] ? " checked" : "") + '> ' + ui("done") + ' ' + w.n + '</label></p>' +
      '<nav class="pager">' + (n > 1 ? '<a href="#/week/' + (n - 1) + '">← Week ' + (n - 1) + '</a>' : '<span></span>') +
      (n < weeks.length ? '<a href="#/week/' + (n + 1) + '">Week ' + (n + 1) + ' →</a>' : '<a href="#/progress">See your progress →</a>') + '</nav></article>';
    return html;
  }

  function selfcheck() {
    return '<p class="eyebrow">SELF-CHECK · 3 MINUTES</p><h1>Where do you stand?</h1><p>Tick only what you could do today without searching. Nobody else sees this.</p><ul class="checks">' +
      window.SELFCHECK.map(function (q, i) { return '<li><label><input type="checkbox" data-self="' + i + '"' + (state.self[i] ? " checked" : "") + '> ' + q[0] + '</label></li>'; }).join("") +
      '</ul><div class="box" id="advice">' + advice() + '</div>';
  }
  function advice() {
    var total = window.SELFCHECK.length;
    var yes = window.SELFCHECK.filter(function (q, i) { return state.self[i]; }).length;
    var first = window.SELFCHECK.filter(function (q, i) { return !state.self[i]; })[0];
    if (!first) return "<p>You ticked all " + total + ". Skim the lessons, do every “Say it” task, and put your time into the capstone.</p>";
    return "<p><b>" + yes + " of " + total + "</b> ticked. Your first gap is in <b>month " + first[1] + "</b>. Even so, start at week 1 if you can: later weeks build on the early habits.</p>";
  }

  function glossary() {
    return '<p class="eyebrow">GLOSSARY</p><h1>Words used in this course</h1><p>Plain explanations. Follow the week link for the full lesson.</p><dl class="glossary">' +
      window.GLOSSARY.map(function (g) {
        return '<dt>' + g[0] + '</dt><dd>' + g[1] + ' <a href="#/week/' + g[2] + '">Week ' + g[2] + '</a></dd>';
      }).join("") + '</dl>';
  }

  function progress() {
    var d = doneCount();
    return '<p class="eyebrow">MY PROGRESS</p><h1>' + d + ' of ' + weeks.length + ' weeks</h1>' +
      '<progress max="' + weeks.length + '" value="' + d + '"></progress>' +
      '<p>Your progress and notes live only in this browser. Download a backup now and then, and use it to move to another device.</p>' +
      '<p><button type="button" class="button" id="export">Download backup</button> <label class="button ghost">Restore backup<input type="file" id="import" accept="application/json" hidden></label> <button type="button" class="button ghost" id="print">Print syllabus</button> <button type="button" class="button ghost" id="reset">Reset</button></p>' +
      '<p id="msg" role="status"></p>' + outline();
  }

  function render() {
    var parts = location.hash.replace(/^#\/?/, "").split("/");
    var page = parts[0];
    app.innerHTML = page === "week" ? week(parseInt(parts[1], 10) || 1)
      : page === "course" ? '<p class="eyebrow">THE FULL SYLLABUS</p><h1>26 weeks</h1>' + outline()
      : page === "why" ? window.WHY
      : page === "start" ? selfcheck()
      : page === "progress" ? progress()
      : page === "setup" ? window.SETUP
      : page === "glossary" ? glossary()
      : home();
    // Only lessons and the course outline are translated so far; say so elsewhere.
    if (pack() && page !== "week") app.insertAdjacentHTML("afterbegin", '<p class="box">' + ui(page === "course" ? "banner" : "missing") + '</p>');
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
    window.scrollTo(0, 0);
    bind(page, parseInt(parts[1], 10) || 1);
    save();
  }

  function bind(page, n) {
    if (page === "week" && weeks[n - 1]) {
      document.getElementById("notes").addEventListener("input", function (e) { state.notes[n] = e.target.value; save(); });
      document.getElementById("done").addEventListener("change", function (e) { state.done[n] = e.target.checked; save(); });
      var copy = app.querySelector("[data-copy]");
      if (copy) copy.addEventListener("click", function () {
        var done = function (t) { copy.textContent = t; };
        if (!navigator.clipboard) return done("Select and copy");
        navigator.clipboard.writeText(weeks[n - 1].code).then(function () { done("Copied"); }, function () { done("Select and copy"); });
      });
    }
    if (page === "start") app.querySelectorAll("[data-self]").forEach(function (box) {
      box.addEventListener("change", function () {
        state.self[box.getAttribute("data-self")] = box.checked; save();
        document.getElementById("advice").innerHTML = advice();
      });
    });
    if (page === "progress") {
      document.getElementById("export").addEventListener("click", function () {
        var a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
        a.download = "first-principles-ai-backup.json";
        a.click();
      });
      document.getElementById("import").addEventListener("change", function (e) {
        var file = e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var s = JSON.parse(reader.result);
            if (!s || typeof s.done !== "object" || typeof s.notes !== "object") throw new Error("shape");
            state = { done: s.done || {}, notes: s.notes || {}, self: s.self || {} };
            save(); render();
          } catch (err) { document.getElementById("msg").textContent = "That file is not a backup from this course."; }
        };
        reader.readAsText(file);
      });
      document.getElementById("print").addEventListener("click", function () { window.print(); });
      document.getElementById("reset").addEventListener("click", function () {
        var b = this;
        if (b.textContent === "Reset") { b.textContent = "Click again to erase progress and notes"; return; }
        state = { done: {}, notes: {}, self: {} }; save(); render();
      });
    }
  }

  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      lang = b.getAttribute("data-lang");
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* storage blocked */ }
      render();
    });
  });
  window.addEventListener("hashchange", render);
  render();
})();
