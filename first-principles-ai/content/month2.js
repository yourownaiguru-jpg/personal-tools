/* Month 2: Systems thinking. */
window.COURSE.push({
  month: 2,
  title: "Systems thinking: the whole is not the parts",
  outcome: "You can draw a system with its feedback loops, predict how it fails, and write a design that states trade-offs.",
  lead: "Leadership habit for the month: after any incident or delay, ask “What in the system made this likely?” instead of “Who did this?”",
  weeks: [
    {
      n: 5,
      title: "Stocks, flows and feedback loops",
      why: "Problems that keep returning are usually produced by a loop. Fixing the visible event leaves the loop running.",
      learn: `
<p>A <b>system</b> is parts that affect each other. Three ideas take you a long way.</p>
<ul>
<li><b>Stock</b>: something that accumulates, such as a bug backlog, a queue, technical debt or team trust.</li>
<li><b>Flow</b>: the rate in or out, such as bugs filed per week and bugs fixed per week.</li>
<li><b>Feedback loop</b>: the stock changes the flows. A <b>reinforcing</b> loop amplifies; a <b>balancing</b> loop pushes back towards a level.</li>
</ul>
<p><b>Example.</b> Deadline pressure → fewer tests → more production bugs → more firefighting → less time → more deadline pressure. That is a reinforcing loop. “Work harder” feeds it. Protecting even a small, fixed amount of testing time breaks it.</p>
<p>Two warnings. <b>Delays</b> make loops hard to see: the bug from a skipped test appears months later. And <b>local optimisation</b> can hurt the whole: a team that closes tickets fast by closing them badly raises the reopen flow.</p>`,
      codeNote: "A bug backlog as a stock with two flows. Change the numbers and watch the behaviour.",
      code: String.raw`backlog, fix_capacity = 20.0, 12.0
new_work_bugs = 10.0

for week in range(1, 21):
    firefighting = 0.1 * backlog          # big backlog steals fixing time
    fixed = min(backlog, max(0, fix_capacity - firefighting))
    rushed = 0.08 * backlog               # pressure creates more bugs
    backlog += new_work_bugs + rushed - fixed
    if week % 4 == 0:
        print(f"week {week:2d}: backlog {backlog:6.1f}")`,
      practice: [
        "Run the model, then raise fix_capacity to 14. Then instead set rushed to 0.02. Which helps more over 40 weeks?",
        "Draw one loop from your own workplace with at least four links. Mark it reinforcing or balancing.",
        "Mark where the delay is and one place to intervene."
      ],
      homework: "One diagram and 200 words: a recurring problem, the loop behind it, and one small intervention you could try.",
      say: "Present your loop to a teammate without using the word “fault”.",
      check: [
        ["Give one example each of a stock and a flow.", "Stock: unresolved tickets. Flow: tickets resolved per day."],
        ["Why do delays matter?", "Cause and effect separate in time, so people blame the wrong thing and over-correct."]
      ],
      links: [
        ["Donella Meadows: Leverage Points, places to intervene in a system", "https://donellameadows.org/archives/leverage-points-places-to-intervene-in-a-system/"],
        ["Google SRE book: Postmortem Culture", "https://sre.google/sre-book/postmortem-culture/"]
      ]
    },
    {
      n: 6,
      title: "When parts fail: timeouts, retries and queues",
      why: "A model API will be slow or down some day. Designing for failure is what separates a demo from a product.",
      learn: `
<p>When you call another machine, a missing reply tells you very little. The request may be lost, the work may be done but the reply lost, or the server may just be slow.</p>
<ul>
<li><b>Timeout</b>: decide how long you will wait. No timeout means one slow dependency can freeze everything.</li>
<li><b>Retry with backoff and jitter</b>: wait longer each time, with some randomness, so clients do not all return together.</li>
<li><b>Idempotency</b>: doing it twice has the same effect as once. Without it, retrying a payment can charge twice.</li>
<li><b>Queue</b>: absorbs bursts. But if work arrives faster than it leaves for long, the queue only delays the failure.</li>
<li><b>Graceful degradation</b>: offer something smaller (a cached answer, a normal search) when the best option is unavailable.</li>
</ul>
<p>Retries are a feedback loop: a struggling server gets more requests because it is struggling. This is a <b>retry storm</b>, last week's reinforcing loop in code.</p>`,
      codeNote: "A flaky service and a polite client.",
      code: String.raw`import random, time

def flaky_service():
    if random.random() < 0.6:
        raise TimeoutError("no reply")
    return "ok"

def call_with_backoff(attempts=4, base=0.2):
    for i in range(attempts):
        try:
            return flaky_service()
        except TimeoutError:
            if i == attempts - 1:
                return "fallback answer"
            wait = base * 2 ** i * random.uniform(0.5, 1.5)
            print(f"  retry in {wait:.2f}s")
            time.sleep(wait)

print(call_with_backoff())`,
      practice: [
        "Run it several times. Work out the chance that all 4 attempts fail (0.6 to the power 4).",
        "Pick a write operation in your product. What happens if it runs twice? How would you make it safe?",
        "List every external dependency of one feature and what the user sees if each is down."
      ],
      homework: "A failure table with columns: dependency, how it fails, how we notice, what the user sees, what we do.",
      say: "Explain idempotency to a product manager with a payments example.",
      check: [
        ["Why add jitter to retries?", "So that many clients do not retry at the same instant and overload the server again."],
        ["Does a timeout mean the work did not happen?", "No. It may have completed while the reply was lost."]
      ],
      links: [
        ["AWS Builders' Library: Timeouts, retries and backoff with jitter", "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"],
        ["Google SRE book: Handling Overload", "https://sre.google/sre-book/handling-overload/"]
      ]
    },
    {
      n: 7,
      title: "Scale, caching and consistency",
      why: "Architecture questions in interviews and real life are trade-offs between speed, cost, correctness and simplicity.",
      learn: `
<p><b>Start with arithmetic.</b> 100,000 users × 20 requests a day = 2 million a day. A day has about 86,400 seconds, so the average is about 23 requests per second. If the peak is 5 times the average, plan for about 115. One ordinary server may handle that. Many designs are far bigger than the numbers require.</p>
<ul>
<li><b>Vertical scaling</b>: a bigger machine. Simple, with a ceiling.</li>
<li><b>Horizontal scaling</b>: more machines. Needs load balancing and care with shared state.</li>
<li><b>Cache</b>: keep a copy closer. Fast and cheap, but the copy can be stale. Decide how stale is acceptable.</li>
<li><b>Replication</b>: copies of data for safety and reads. Copies may lag.</li>
<li><b>Partitioning</b>: split data across machines. Choosing the split key badly creates one very busy machine.</li>
</ul>
<p>The question to ask the business is not “do we want consistency?” but “<b>what goes wrong if a user sees data that is 30 seconds old?</b>” A like count: nothing. A bank balance before a withdrawal: a lot.</p>`,
      practice: [
        "Estimate for a food delivery app in one city: orders per day, peak orders per second, storage per year. State every assumption.",
        "For three kinds of data in your product, write how stale each may be and why.",
        "Find one place where a cache would help and describe how it gets refreshed."
      ],
      homework: "One page of back-of-envelope estimates for a system you pick. Show the multiplication.",
      say: "Give your estimate in 3 minutes: assumptions first, then numbers, then what you would measure to correct them.",
      check: [
        ["1 million requests a day is about how many per second on average?", "About 12."],
        ["What is the main risk of a cache?", "Serving stale data."]
      ],
      links: [
        ["The System Design Primer (use as reference, do not memorise)", "https://github.com/donnemartin/system-design-primer"],
        ["Latency numbers every programmer should know (orders of magnitude)", "https://gist.github.com/jboner/2841832"]
      ]
    },
    {
      n: 8,
      title: "Writing a design document",
      why: "Clear writing is clear thinking that others can check. It is also the cheapest way to be seen as senior.",
      learn: `
<p>Write the document <b>before</b> building. Keep it short enough that busy people read it.</p>
<ol>
<li><b>Context</b>: who has what problem, with a number.</li>
<li><b>Goals and non-goals</b>: non-goals stop the scope from growing.</li>
<li><b>Proposal</b>: a diagram and the main flow.</li>
<li><b>Alternatives</b>: at least two, including “do nothing”, and why not.</li>
<li><b>Risks and failure</b>: what breaks, how you will know.</li>
<li><b>Open questions</b>: saying what you do not know builds trust.</li>
</ol>
<h4>Rules for plain writing</h4>
<ul>
<li>Put the conclusion first.</li>
<li>One idea per sentence. Use “we will”, not “it is proposed that”.</li>
<li>Replace “fast”, “scalable” and “robust” with numbers.</li>
<li>Define a term once and keep using the same word.</li>
</ul>
<p>Good in English does not mean fancy English. Short, exact sentences win. Many strong engineers write in their second language.</p>`,
      practice: [
        "Write a design document (2 pages at most) for a small change to a system you know.",
        "Ask one person to read it and tell you what they think you are proposing. Compare with what you meant.",
        "Delete 20% of the words."
      ],
      homework: "<b>Month 2 checkpoint:</b> the revised design document, plus a note on what the reader misunderstood and how you fixed it.",
      say: "Summarise the whole document aloud in 60 seconds: problem, proposal, main risk, what you need from the listener.",
      check: [
        ["Why list non-goals?", "To make the boundary explicit so reviewers do not assume extra scope."],
        ["Rewrite: “The system should be highly performant.”", "Something measurable, such as: 95% of searches return within 300 ms at 100 requests per second."]
      ],
      links: [
        ["Google Technical Writing courses (free; start with One)", "https://developers.google.com/tech-writing"],
        ["Design Docs at Google", "https://www.industrialempathy.com/posts/design-docs-at-google/"]
      ]
    }
  ]
});
