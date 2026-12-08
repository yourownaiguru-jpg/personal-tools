/* Month 1: First principles and how computers really work.
   To edit a lesson, change the text below and reload the page. */
window.COURSE = window.COURSE || [];
window.COURSE.push({
  month: 1,
  title: "First principles: how computers really work",
  outcome: "You can explain what happens between a line of code and the result, and reason from facts instead of memorised answers.",
  lead: "Leadership habit for the month: in one meeting each week, ask “What do we know for sure, and what are we assuming?”",
  weeks: [
    {
      n: 1,
      title: "Thinking from first principles",
      why: "AI tools can now produce plausible answers instantly. Your value is in knowing whether an answer is true, and that starts with separating facts from habits.",
      learn: `
<p>A <b>first principle</b> is something you can check directly and do not need to take on someone's word. Reasoning from first principles means breaking a problem down until you reach such things, then building back up.</p>
<p>Most workplace reasoning is by <b>analogy</b>: “the last project used Kafka, so we will too.” Analogy is fast and often fine. It fails when the situation has changed and nobody noticed.</p>
<h4>A five-step method</h4>
<ol>
<li><b>State the problem</b> in one sentence with no solution inside it. “The report takes 40 seconds” is a problem. “We need a cache” is a solution.</li>
<li><b>List what you believe</b> about it.</li>
<li><b>Label each belief</b>: Fact (you measured or can verify it), Assumption (probably true, not checked), or Convention (we do it because we do it).</li>
<li><b>Test the most dangerous assumption</b>: the one that would change your decision if wrong.</li>
<li><b>Rebuild</b> the solution from the facts.</li>
</ol>
<h4>Worked example</h4>
<p>“The report is slow, so we need a bigger database server.” Measure: the query takes 1 second, and the application then calls another service once per row, 800 times, at about 45 ms each. That is 36 seconds. A bigger database could save at most 1 second. Asking for the 800 items in one call fixes it.</p>
<p>The skill is not cleverness. It is the habit of asking <b>“where does the time, money or error actually go?”</b> and doing the arithmetic.</p>`,
      practice: [
        "Pick one real problem from your work (slow build, repeated bug, missed estimate). Write it as one sentence with no solution in it.",
        "List at least 10 beliefs about it. Mark each F (fact), A (assumption) or C (convention).",
        "Choose the riskiest assumption and find one way to test it this week."
      ],
      homework: "A one-page note: problem, facts, assumptions, the test you ran, and what changed in your mind.",
      say: "Explain your problem to a non-engineer in 2 minutes. Record it. Count every term you used without explaining.",
      check: [
        ["What is the difference between an assumption and a convention?", "An assumption is a claim about reality that you have not checked. A convention is a choice people keep making; it may have had a reason that no longer applies."],
        ["Why must the problem statement not contain a solution?", "It closes off other options before you have looked at the facts."]
      ],
      links: [
        ["Richard Feynman, “Cargo Cult Science” (short talk, on not fooling yourself)", "https://calteches.library.caltech.edu/51/2/CargoCult.htm"],
        ["Julia Evans: A debugging manifesto", "https://jvns.ca/blog/2022/12/08/a-debugging-manifesto/"]
      ]
    },
    {
      n: 2,
      title: "What happens when code runs",
      why: "Many engineers learned processors as exam diagrams. Knowing CPU and memory as a working system explains speed, crashes and why AI needs GPUs.",
      learn: `
<p>A computer does a very small set of things extremely fast: move data, do arithmetic, compare, and jump to another instruction. Everything else is layers built on these.</p>
<ul>
<li><b>CPU</b> runs instructions one step at a time on each core.</li>
<li><b>Registers and cache</b> are tiny, very fast storage close to the CPU.</li>
<li><b>RAM</b> is larger and much slower. It is emptied when power goes.</li>
<li><b>Disk or SSD</b> is far larger, slower again, and keeps data.</li>
</ul>
<p>The rule that explains a lot: <b>the further the data is from the CPU, the longer the wait.</b> Programs that touch memory in order run faster than programs that jump around, because the hardware fetches neighbouring data in advance.</p>
<p>A <b>process</b> is a running program with its own memory. A <b>thread</b> is one path of execution inside a process; threads share memory, which is why they are useful and also why they cause race conditions. The <b>operating system</b> decides which thread runs when.</p>
<p>A neural network is mostly the same multiply-and-add repeated billions of times. A GPU has thousands of simpler units that can do those in parallel. That is the whole reason GPUs matter for AI.</p>`,
      codeNote: "Same additions, different order of visiting memory. Run it and explain the difference.",
      code: String.raw`import time, random

N = 3_000_000
data = list(range(N))
in_order = list(range(N))
shuffled = in_order[:]
random.shuffle(shuffled)

for name, order in [("in order", in_order), ("shuffled", shuffled)]:
    start = time.perf_counter()
    total = 0
    for i in order:
        total += data[i]
    print(f"{name:9s} {time.perf_counter() - start:.2f}s  total={total}")`,
      practice: [
        "Run the code. Write your explanation of the difference before searching for it.",
        "Open your task manager or run <code>top</code>. Name the three processes using the most memory and say what each is for.",
        "Draw, from memory, CPU → cache → RAM → disk with one sentence on each."
      ],
      homework: "Write 150 words answering: “Why can adding more threads make a program slower?”",
      say: "Explain “memory” to a school student using a kitchen, in under 2 minutes.",
      check: [
        ["Why was the shuffled loop slower when it did the same additions?", "It reads memory in an unpredictable order, so the cache and hardware prefetching help much less and the CPU waits for RAM more often."],
        ["What do threads share that processes do not?", "Memory."]
      ],
      links: [
        ["Nand to Tetris: build a computer from logic gates (optional, deep)", "https://www.nand2tetris.org/"],
        ["Operating Systems: Three Easy Pieces (free book; read the intro and Processes)", "https://pages.cs.wisc.edu/~remzi/OSTEP/"]
      ]
    },
    {
      n: 3,
      title: "Data, storage and the cost of looking things up",
      why: "Every AI system is a data system first. Search, indexes and complexity are the ground under retrieval and vector databases.",
      learn: `
<p>Ask two questions about any operation: <b>how much data does it touch</b>, and <b>how does that grow</b> as data grows?</p>
<ul>
<li><b>Scan</b>: look at every item. Double the data, double the time. Written O(n).</li>
<li><b>Binary search or tree index</b>: halve the remaining data each step. A million items needs about 20 steps. O(log n).</li>
<li><b>Hash lookup</b>: compute where the item should be and go there. Roughly constant, O(1), but no help for “all values between A and B”.</li>
</ul>
<p>A <b>database index</b> is an extra, sorted structure that lets the database avoid a scan. It is not free: it takes space and must be updated on every write. So the question is never “is an index good?” but “do the reads saved outweigh the writes slowed?”</p>
<p>This is your first <b>trade-off</b>. Senior engineering is mostly stating trade-offs clearly: what you gain, what you pay, and when you would decide differently.</p>`,
      codeNote: "SQLite ships with Python, so this needs nothing installed.",
      code: String.raw`import sqlite3, time, random

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders(id INTEGER, customer INTEGER, amount REAL)")
db.executemany("INSERT INTO orders VALUES (?,?,?)",
    ((i, random.randrange(50_000), random.random() * 1000) for i in range(500_000)))

def run(label):
    q = "SELECT SUM(amount) FROM orders WHERE customer = ?"
    start = time.perf_counter()
    for c in range(100):
        db.execute(q, (c,)).fetchone()
    print(label, f"{time.perf_counter() - start:.3f}s")
    print("  plan:", db.execute("EXPLAIN QUERY PLAN " + q, (1,)).fetchone()[-1])

run("without index")
db.execute("CREATE INDEX idx_customer ON orders(customer)")
run("with index   ")`,
      practice: [
        "Run the code and read both query plans.",
        "Predict, then measure: how long does inserting 500,000 rows take with the index created first?",
        "Find one slow query or loop in code you know and state how it grows with data."
      ],
      homework: "A half page: one situation where you would add an index and one where you would refuse, with reasons.",
      say: "Explain an index using a book, then say where the analogy breaks.",
      check: [
        ["About how many halving steps to find one item among a million sorted items?", "About 20, because 2 to the power 20 is just over a million."],
        ["Name one cost of an index.", "Slower writes, extra storage, or maintenance."]
      ],
      links: [
        ["Use The Index, Luke (free; read “Anatomy of an Index”)", "https://use-the-index-luke.com/sql/anatomy"],
        ["Big-O Cheat Sheet", "https://www.bigocheatsheet.com/"]
      ]
    },
    {
      n: 4,
      title: "Networks: from a click to a response",
      why: "AI features are usually network calls to a model. Latency, timeouts and failure begin here.",
      learn: `
<p>When you open a web page, roughly this happens:</p>
<ol>
<li><b>DNS</b> turns the name into an address.</li>
<li><b>TCP</b> (or QUIC) sets up a conversation so data arrives complete and in order.</li>
<li><b>TLS</b> encrypts it and checks the server's identity.</li>
<li><b>HTTP</b> sends a request: method, path, headers, body.</li>
<li>The server may call databases and other services, then sends a status code and body.</li>
<li>The browser renders it.</li>
</ol>
<p>Two different limits matter. <b>Latency</b> is how long one message takes. <b>Bandwidth</b> is how much can flow per second. A bigger pipe does not shorten the distance between Bengaluru and a server in the US. Light itself needs time, so 20 sequential calls across the world will feel slow however fast your line is.</p>
<p>Status codes in one line: 2xx it worked, 3xx look elsewhere, 4xx you asked wrongly, 5xx the server failed. <b>429</b> means “slow down”, and you will meet it often with AI APIs.</p>`,
      codeNote: "In a terminal (macOS Terminal, or Windows PowerShell), see where the time goes for one request. <b>On Windows</b>, type <code>curl.exe</code> instead of <code>curl</code> and <code>NUL</code> instead of <code>/dev/null</code>.",
      code: String.raw`curl -s -o /dev/null -w "DNS %{time_namelookup}s | connect %{time_connect}s | TLS %{time_appconnect}s | first byte %{time_starttransfer}s | total %{time_total}s\n" https://www.wikipedia.org`,
      practice: [
        "Run the command against three sites. Explain which stage dominates for each.",
        "Open your browser developer tools, Network tab, and load a site you use. Find the slowest request.",
        "Draw the sequence for one feature of your product, including every service it calls."
      ],
      homework: "<b>Month 1 checkpoint:</b> one page titled “What happens when a user clicks ___” for a feature you know. Mark what you verified and what you are assuming.",
      say: "Walk a colleague through your page in 5 minutes and ask them to interrupt with “why?”. Note where you could not answer.",
      check: [
        ["Latency or bandwidth: which limits 50 tiny calls made one after another?", "Latency. Each call waits for a round trip."],
        ["What should a client do on receiving 429?", "Wait and retry later with increasing delays, and reduce its request rate."]
      ],
      links: [
        ["alex/what-happens-when (very detailed walk-through)", "https://github.com/alex/what-happens-when"],
        ["MDN: An overview of HTTP", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview"]
      ]
    }
  ]
});
