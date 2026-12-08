/* Extra depth for months 1 to 3, kept apart from the core lessons.
   Each entry: fig (diagram), caption, steps (slow worked example), traps (common mistakes),
   sample (an example homework answer), rubric (self-marking checklist).
   This file also holds the small diagram helpers used by deep2.js and deep3.js. */
window.DEEP = window.DEEP || {};

window.FIG = (function () {
  function svg(w, h, label, body) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '" style="max-width:' + w + 'px">' +
      '<defs><marker id="arw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="head"/></marker></defs>' + body + '</svg>';
  }
  function text(x, y, t, cls) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || "") + '">' + t + '</text>'; }
  function box(x, y, w, h, title, sub) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" class="box-shape"/>' +
      text(x + w / 2, y + (sub ? h / 2 - 3 : h / 2 + 5), title, "t") + (sub ? text(x + w / 2, y + h / 2 + 14, sub, "s") : "");
  }
  function line(x1, y1, x2, y2, dashed) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="ln' + (dashed ? " dash" : "") + '" marker-end="url(#arw)"/>';
  }
  /* A top-to-bottom chain. items: [title, small text] */
  function stack(label, items) {
    var body = items.map(function (it, i) {
      var y = 4 + i * 70;
      return box(20, y, 320, 48, it[0], it[1]) + (i < items.length - 1 ? line(180, y + 48, 180, y + 68) : "");
    }).join("");
    return svg(360, items.length * 70 - 12, label, body);
  }
  /* Four boxes in a loop, clockwise from top left. */
  function loop(label, a, b, c, d, middle) {
    return svg(360, 220, label,
      box(6, 10, 150, 52, a[0], a[1]) + box(204, 10, 150, 52, b[0], b[1]) +
      box(204, 158, 150, 52, c[0], c[1]) + box(6, 158, 150, 52, d[0], d[1]) +
      line(156, 36, 202, 36) + line(279, 62, 279, 156) + line(204, 184, 158, 184) + line(81, 158, 81, 64) +
      text(180, 115, middle, "t"));
  }
  /* Messages between two sides. msgs: [text, "right"|"left", lost?] */
  function talk(label, left, right, msgs) {
    var h = 70 + msgs.length * 44;
    var body = box(6, 4, 100, 36, left) + box(254, 4, 100, 36, right) +
      '<line x1="56" y1="40" x2="56" y2="' + h + '" class="ln dash"/><line x1="304" y1="40" x2="304" y2="' + h + '" class="ln dash"/>';
    msgs.forEach(function (m, i) {
      var y = 74 + i * 44, from = m[1] === "right" ? 56 : 304, to = m[1] === "right" ? 304 : 56;
      if (m[2]) to = 180;
      body += line(from, y, to, y, m[2]) + text(180, y - 7, m[0], "s") + (m[2] ? text(165, y + 5, "✕", "t") : "");
    });
    return svg(360, h, label, body);
  }
  return { svg: svg, text: text, box: box, line: line, stack: stack, loop: loop, talk: talk };
})();

window.DEEP[1] = {
  fig: window.FIG.stack("Five steps from a problem to a rebuilt solution", [
    ["1. Problem", "one sentence, no solution inside"], ["2. Beliefs", "write all of them down"],
    ["3. Label them", "Fact · Assumption · Convention"], ["4. Test", "the riskiest assumption"], ["5. Rebuild", "from what is now known"]]),
  caption: "If step 4 surprises you, go back to step 2. That is the method working, not failing.",
  steps: `
<p>Here is the same method on a problem most people in IT have met: <b>“Our deployment takes two hours.”</b></p>
<table><tr><th>Belief</th><th>Label</th><th>How to check</th></tr>
<tr><td>The last five deployments took 100 to 130 minutes</td><td>Fact</td><td>Read the pipeline history</td></tr>
<tr><td>Most of the time is the test suite</td><td>Assumption</td><td>Add up time per stage</td></tr>
<tr><td>Someone must approve each stage by hand</td><td>Convention</td><td>Ask why, and when it was introduced</td></tr>
<tr><td>Faster build machines would fix it</td><td>Assumption</td><td>See whether the machines are even busy</td></tr></table>
<p>Suppose you add up the stages: build 12 minutes, tests 18, deploy 6, and <b>waiting for approvals 84</b>. Total 120. Doubling the speed of build, test and deploy saves 18 minutes. Removing most of the waiting saves far more and costs no hardware.</p>
<h4>Three questions that find hidden assumptions</h4>
<ul>
<li>“How do we know that?” If the answer is “everyone says so”, it is not yet a fact.</li>
<li>“What would we see if this were false?” This gives you the test.</li>
<li>“If we were starting today, would we do it this way?” This exposes conventions.</li>
</ul>`,
  traps: [
    "Writing a solution as the problem: “We don't have microservices.”",
    "Testing the easiest assumption instead of the one that matters.",
    "Using “why” to attack a person. Ask about the system: “what made us start doing this?”"
  ],
  sample: `
<p><b>Problem:</b> The nightly test run fails about two mornings a week.</p>
<p><b>Facts:</b> 7 failures in the last 20 runs (pipeline history). <b>Assumption:</b> the test environment is unstable. <b>Convention:</b> we rerun and move on.</p>
<p><b>Test:</b> I read the logs of all 7 failures instead of rerunning.</p>
<p><b>Result:</b> 5 of 7 failed in one test that expects data created by another test. The order is not guaranteed. 2 of 7 were real environment timeouts.</p>
<p><b>What changed:</b> I believed it was “the environment”. Mostly it was our own test design. Next step: that test will create its own data.</p>`,
  rubric: ["The problem sentence contains no solution.", "At least one belief is marked as an assumption you had earlier treated as fact.", "You actually ran a check, and wrote the number or evidence.", "You say what changed in your mind, even if the answer is “nothing”."]
};

window.DEEP[2] = {
  fig: window.FIG.stack("Memory from fastest and smallest to slowest and largest", [
    ["Registers", "inside the CPU · under 1 ns"], ["Cache", "next to the CPU · a few ns"],
    ["RAM", "gigabytes · about 100 ns"], ["SSD", "hundreds of GB · about 100,000 ns"], ["Another continent", "over the network · 100,000,000 ns or more"]]),
  caption: "Rough orders of magnitude, not exact figures. ns means a billionth of a second.",
  steps: `
<h4>Make the times human</h4>
<p>Pretend one nanosecond is one second. Cache is a few seconds away: a book on your desk. RAM is under two minutes: a shelf down the corridor. An SSD is more than a day. A server across the world is over three years. This is why programmers work so hard to keep data close.</p>
<h4>What “running a line” means</h4>
<p>Take <code>total = total + price</code>. Roughly: load <code>total</code> into a register, load <code>price</code>, add them, store the result back. (Python does many more steps than this for each line, which is one reason it is slower than C or Java.)</p>
<h4>A race condition, slowly</h4>
<p>Two threads each add 1 to a counter that holds 5.</p>
<table><tr><th>Time</th><th>Thread A</th><th>Thread B</th><th>Counter</th></tr>
<tr><td>1</td><td>reads 5</td><td></td><td>5</td></tr>
<tr><td>2</td><td></td><td>reads 5</td><td>5</td></tr>
<tr><td>3</td><td>writes 6</td><td></td><td>6</td></tr>
<tr><td>4</td><td></td><td>writes 6</td><td><b>6, not 7</b></td></tr></table>
<p>One update is lost. A <b>lock</b> lets only one thread do read-add-write at a time. The price is that others wait.</p>`,
  traps: [
    "Thinking more threads always means more speed. Threads cost memory and switching time, and may queue for the same lock.",
    "Confusing RAM with disk when someone says “memory is full”.",
    "Believing the shuffled loop did more arithmetic. It did the same arithmetic and waited longer."
  ],
  sample: `
<p>More threads can slow a program for three reasons. First, if there are more busy threads than cores, the operating system keeps switching between them, and switching is work that produces nothing. Second, threads that share data need locks; if all of them need the same lock, they stand in a queue and run one at a time while still paying the cost of coordination. Third, each thread uses its own stack and disturbs the others' cache. In standard Python there is a further limit: a global lock lets only one thread run Python code at a time, so threads help with waiting (network, disk) but not with heavy calculation. I would first find out whether my program is waiting or computing, then measure with 1, 2, 4 and 8 threads.</p>`,
  rubric: ["You gave at least two different causes.", "You separated “waiting” work from “computing” work.", "You suggested measuring.", "A colleague could follow it without searching any word."]
};

window.DEEP[3] = {
  fig: window.FIG.svg(360, 218, "A tree index: from the root, choose a branch, then reach a small block of rows",
    window.FIG.box(105, 4, 150, 40, "Root: 40") +
    window.FIG.line(150, 44, 90, 82) + window.FIG.line(210, 44, 270, 82) +
    window.FIG.box(30, 84, 120, 40, "17") + window.FIG.box(210, 84, 120, 40, "63") +
    window.FIG.line(65, 124, 45, 166) + window.FIG.line(115, 124, 135, 166) + window.FIG.line(245, 124, 225, 166) + window.FIG.line(295, 124, 315, 166) +
    window.FIG.box(4, 168, 82, 44, "3 8 12", "< 17") + window.FIG.box(94, 168, 82, 44, "21 29 34", "17–39") +
    window.FIG.box(184, 168, 82, 44, "47 52 58", "40–62") + window.FIG.box(274, 168, 82, 44, "70 81 95", "63 +")),
  caption: "To find 58: right of 40, left of 63, read one small block. Everything else is never touched.",
  steps: `
<h4>Binary search by hand</h4>
<p>Fifteen sorted numbers: <code>3 8 12 17 21 29 34 40 47 52 58 63 70 81 95</code>. Find 58.</p>
<ol>
<li>Middle is 40. 58 is larger, so drop the left half.</li>
<li>Middle of what remains is 63. 58 is smaller, so drop the right half.</li>
<li>Middle of <code>47 52 58</code> is 52. 58 is larger.</li>
<li>Only 58 remains. Found in <b>4 looks</b>. Reading from the start would take 11.</li>
</ol>
<p>With 15 items the saving is small. With 15 million it is about 24 looks against up to 15 million. Note the condition: <b>the data must be sorted</b>. Keeping it sorted is the price an index pays on every insert.</p>
<h4>Reading a query plan</h4>
<p><code>SCAN orders</code> means “read every row”. <code>SEARCH orders USING INDEX</code> means “jump to the matching rows”. When a query is slow, read the plan before changing anything. That is first principles again: look at what actually happens.</p>
<h4>When an index helps little</h4>
<p>If a column has only two values, such as active or inactive, half the table matches, and scanning may be just as fast. Indexes help most when they narrow the rows sharply.</p>`,
  traps: [
    "Adding an index to every column. Each one slows writes.",
    "Testing on 100 rows, where everything looks fast.",
    "Memorising O(log n) without being able to trace the halving."
  ],
  sample: `
<p><b>Add:</b> a support screen looks up orders by customer many thousands of times a day, in a table of millions of rows. Orders are written once and read often. An index on customer turns a full scan into a short search. The extra storage is acceptable.</p>
<p><b>Refuse:</b> a log table receives thousands of inserts a second and is searched perhaps once a week during an incident. An index would tax every insert to speed up a rare read. I would rather accept a slow query, or copy the logs to a separate search system. I would change my mind if the search became part of a user-facing screen.</p>`,
  rubric: ["Each case mentions both reads and writes.", "You say when you would change your decision.", "You used a rough number for how often reads and writes happen.", "No claim is simply “indexes are good”."]
};

window.DEEP[4] = {
  fig: window.FIG.talk("Messages between browser and server for one secure request", "Browser", "Server", [
    ["TCP: can we talk?", "right"], ["yes", "left"], ["TLS: prove who you are", "right"], ["certificate and keys", "left"], ["HTTP: GET /orders", "right"], ["200 OK and the data", "left"]]),
  caption: "Simplified. DNS has already given the address. Newer protocols combine some of these steps to save round trips.",
  steps: `
<h4>Reading the curl numbers correctly</h4>
<p>Each number is measured <b>from the start</b>, so subtract to get each stage. Example:</p>
<table><tr><th>curl shows</th><th>Stage</th><th>Time taken</th></tr>
<tr><td>DNS 0.020s</td><td>find the address</td><td>20 ms</td></tr>
<tr><td>connect 0.050s</td><td>TCP set-up</td><td>50 − 20 = 30 ms</td></tr>
<tr><td>TLS 0.110s</td><td>secure set-up</td><td>110 − 50 = 60 ms</td></tr>
<tr><td>first byte 0.200s</td><td>request sent, server thinks</td><td>200 − 110 = 90 ms</td></tr>
<tr><td>total 0.240s</td><td>download</td><td>240 − 200 = 40 ms</td></tr></table>
<h4>Why round trips add up</h4>
<p>If one round trip takes 100 ms, then 50 calls made one after another take at least 5 seconds. One call that asks for all 50 items takes about one round trip plus the server's work. This is the same lesson as week 1's slow report.</p>
<h4>An HTTP request is just text</h4>
<pre><code>GET /orders?customer=42 HTTP/1.1
Host: api.example.com
Authorization: Bearer &lt;token&gt;
Accept: application/json</code></pre>
<p>Calling an AI model usually looks like this too, with a POST and your prompt in the body.</p>`,
  traps: [
    "Reading curl's numbers as separate stage times without subtracting.",
    "Blaming “the network” without checking how long the server took to send the first byte.",
    "Retrying immediately after a 429."
  ],
  sample: `
<p><b>When a user clicks “Track order”.</b></p>
<ol>
<li>The app sends GET /orders/{id}/status over HTTPS. <i>(Verified: browser Network tab.)</i></li>
<li>An API gateway checks the login token. <i>(Verified: code.)</i></li>
<li>The order service reads the order from its database. <i>(Verified: logs.)</i></li>
<li>It calls the courier's API for the location. <i>(Verified: logs; usually the slowest step.)</i></li>
<li>If the courier does not answer, we show the last known status. <b>(Assumption. I have not tested it.)</b></li>
</ol>
<p><b>Next:</b> block the courier address in a test environment and see what the user really sees.</p>`,
  rubric: ["Every step is marked verified or assumption.", "It names where you got the evidence.", "It includes at least one thing that can fail.", "Someone outside your team could follow it."]
};
