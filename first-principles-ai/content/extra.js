/* "Before you start" setup page and the glossary. */
window.SETUP = `
<p class="eyebrow">WEEK 0 · ABOUT 2 HOURS</p>
<h1>Before you start</h1>
<p class="lede">Do this once. It makes every later week smoother. If something fails, that is normal. Read the error message slowly; it usually says what is wrong.</p>

<h2>1. Install Python</h2>
<ul>
<li><b>Windows:</b> install Python 3 from <a href="https://www.python.org/downloads/" target="_blank" rel="noopener">python.org/downloads</a>. On the first screen, tick <b>“Add python.exe to PATH”</b>. Then open <b>PowerShell</b> and type <code>python --version</code>. If that fails, try <code>py --version</code>.</li>
<li><b>macOS:</b> open <b>Terminal</b> and type <code>python3 --version</code>. If it is missing, install it from python.org.</li>
<li><b>Office laptop locked down?</b> Use a personal laptop, or a free online notebook such as <a href="https://colab.research.google.com/" target="_blank" rel="noopener">Google Colab</a> (paste the code into a cell and press run). Weeks 4 and 14 need a terminal or a local install.</li>
</ul>
<p>In this course, where you see <code>python</code>, type <code>python3</code> on macOS, or <code>py</code> on Windows if <code>python</code> does not work.</p>

<h2>2. Run your first lesson code</h2>
<ol>
<li>Install a text editor. <a href="https://code.visualstudio.com/" target="_blank" rel="noopener">VS Code</a> is free and widely used.</li>
<li>Make a folder called <code>ai-course</code>.</li>
<li>Copy a lesson's code with the <b>Copy</b> button and save it in that folder as, for example, <code>week2.py</code>.</li>
<li>Open a terminal in that folder (in VS Code: Terminal → New Terminal) and run <code>python week2.py</code>.</li>
</ol>
<p>Try it now with this:</p>
<pre><code>import platform
print("Hello from Python", platform.python_version())</code></pre>

<h2>3. New to Python?</h2>
<p>If you work in Java, .NET, testing or support, you can still do this course. You need to read loops, functions, lists and dictionaries. Spend two or three extra weekends on the <a href="https://docs.python.org/3/tutorial/" target="_blank" rel="noopener">official Python tutorial</a> (sections 3 to 5 are enough to begin). Every lesson's code is short so that you can read every line. Do that, instead of only running it.</p>

<h2>4. Git and GitHub</h2>
<p>From month 4 you will publish your work. Create a free <a href="https://github.com/signup" target="_blank" rel="noopener">GitHub</a> account and read <a href="https://docs.github.com/en/get-started/start-your-journey/hello-world" target="_blank" rel="noopener">GitHub's Hello World guide</a>. Use your personal account and never upload anything from your employer.</p>

<h2>5. A language model you can call from code (needed from week 14)</h2>
<p>Free option on your own laptop: install <a href="https://ollama.com/" target="_blank" rel="noopener">Ollama</a>, then in a terminal run <code>ollama pull llama3.2:1b</code> (a small model, about 1.3 GB, that runs on most laptops with 8 GB of RAM). Then this calls it using only Python's standard library:</p>
<pre><code>import json, urllib.request

def ask(prompt, model="llama3.2:1b"):
    body = json.dumps({"model": model, "prompt": prompt, "stream": False}).encode()
    req = urllib.request.Request("http://localhost:11434/api/generate", data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as reply:
        return json.loads(reply.read())["response"]

print(ask("In one sentence, what is a database index?"))</code></pre>
<p>Small local models make more mistakes than large hosted ones. That is useful here: you will have real failures to measure in weeks 15 and 16. You may also use any provider's free tier; follow its own quick-start guide.</p>

<h2>6. How to keep going</h2>
<ul>
<li><b>Fix a time.</b> For example, Saturday 7 to 9 am. A fixed slot beats “when I find time”.</li>
<li><b>Missed a week?</b> Continue from where you stopped. Do not restart. If a week runs over 2 hours, finish the practice next week and skip nothing in “Say it”.</li>
<li><b>Stuck?</b> It is fine to ask an AI assistant to explain an error or idea. Then close it and write the explanation in your own words. If you cannot, you have not understood it yet.</li>
<li><b>Find a study partner or a small group.</b> Meet for 30 minutes each week. Each person does their “Say it” task, and the others ask “why?” at least once. This is the closest thing to the tutorials and reviews that good universities provide.</li>
</ul>
<p><a class="button" href="#/week/1">Start week 1 →</a></p>`;

/* [term, plain explanation, week where it is taught] */
window.GLOSSARY = [
  ["Agent", "A loop in which a model chooses the next action, your code performs it, and the result goes back to the model.", 17],
  ["API", "A defined way for one program to ask another for something, often over HTTP.", 4],
  ["Assumption", "Something you believe is true but have not checked.", 1],
  ["Backoff", "Waiting longer after each failed retry.", 6],
  ["Bandwidth", "How much data can flow per second.", 4],
  ["Base rate", "How common something is before any test or model is applied.", 9],
  ["Baseline", "The simplest approach your solution must beat.", 12],
  ["Big-O", "A way to describe how work grows as data grows, such as O(n) or O(log n).", 3],
  ["Cache", "A nearby copy of data kept so it can be read faster. It may be out of date.", 2],
  ["Chunk", "A passage cut from a longer document so that it can be searched.", 15],
  ["Context window", "The text a language model can read for one request.", 13],
  ["Cosine similarity", "A measure of how closely two vectors point in the same direction.", 10],
  ["Design document", "A short written plan that states the problem, the proposal, alternatives and risks.", 8],
  ["DNS", "The system that turns a name like wikipedia.org into a network address.", 4],
  ["Embedding", "A vector produced by a model so that similar things end up close together.", 10],
  ["Eval", "A repeatable test of an AI system's behaviour on fixed cases.", 16],
  ["Feedback loop", "When the result of something changes its own cause, amplifying or balancing it.", 5],
  ["First principles", "Facts you can check directly, used as the base for reasoning.", 1],
  ["Golden set", "A fixed set of test questions with known correct answers.", 16],
  ["GPU", "A processor with thousands of simple units that do many calculations in parallel.", 2],
  ["Gradient descent", "Training by repeatedly adjusting parameters a small step in the direction that reduces error.", 11],
  ["Hallucination", "A model stating something false as if it were true.", 13],
  ["Idempotent", "Safe to do twice: the second time has no extra effect.", 6],
  ["Index (database)", "An extra sorted structure that lets a database find rows without reading them all.", 3],
  ["Latency", "How long one request or message takes.", 4],
  ["Leakage", "When training data contains information that will not exist when the model is used for real.", 12],
  ["Learning rate", "How big each adjustment step is during training.", 11],
  ["Loss", "A number measuring how wrong a model's predictions are.", 11],
  ["Overfitting", "Doing well on examples already seen and badly on new ones.", 12],
  ["Parameters", "The adjustable numbers inside a model that training sets.", 11],
  ["Precision", "Of the items the system flagged, the share that were right.", 12],
  ["Process", "A running program with its own memory.", 2],
  ["Prompt injection", "Text in data that tries to give a model new instructions.", 19],
  ["RAG", "Retrieval-augmented generation: find relevant passages, then have a model answer from them.", 15],
  ["Recall", "Of the items that should have been flagged, the share the system caught.", 12],
  ["Stock and flow", "A stock is an amount that builds up; flows are the rates in and out.", 5],
  ["Temperature", "A setting that makes a language model's word choices more or less varied.", 13],
  ["Thread", "One path of execution inside a process. Threads share memory.", 2],
  ["Timeout", "The longest you will wait for a reply before giving up.", 6],
  ["Token", "A word or piece of a word, the unit a language model reads and writes.", 13],
  ["Trade-off", "What you gain, what you pay, and when you would choose differently.", 3],
  ["Transformer", "The model design behind most language models, built around attention between tokens.", 13],
  ["Vector", "An ordered list of numbers.", 10]
];
