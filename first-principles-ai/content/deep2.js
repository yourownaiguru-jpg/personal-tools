/* Extra depth for month 2. See deep1.js for the field names. */
window.DEEP[5] = {
  fig: window.FIG.loop("A reinforcing loop: deadline pressure leads to fewer tests, more bugs, more firefighting and more pressure",
    ["Deadline", "pressure"], ["Fewer tests", "written"], ["More bugs", "in production"], ["Firefighting", "eats the week"], "reinforcing"),
  caption: "Follow the arrows round twice. Each lap makes the next one worse.",
  steps: `
<h4>Run the model on paper first</h4>
<p>Start: backlog 20, capacity 12, new bugs 10 a week.</p>
<table><tr><th>Week</th><th>Firefighting<br>(10% of backlog)</th><th>Fixed<br>(12 − firefighting)</th><th>Rushed bugs<br>(8% of backlog)</th><th>New backlog</th></tr>
<tr><td>1</td><td>2.0</td><td>10.0</td><td>1.6</td><td>20 + 10 + 1.6 − 10 = <b>21.6</b></td></tr>
<tr><td>2</td><td>2.2</td><td>9.8</td><td>1.7</td><td><b>23.5</b></td></tr>
<tr><td>3</td><td>2.3</td><td>9.7</td><td>1.9</td><td><b>25.7</b></td></tr></table>
<p>Notice that the growth itself grows: +1.6, then +1.9, then +2.2. That is the signature of a reinforcing loop. In the early weeks it looks harmless, which is why nobody acts.</p>
<h4>How to draw your own loop</h4>
<ol>
<li>Name things that can go up or down (“review delay”, not “bad reviews”).</li>
<li>Draw an arrow only if one really changes the other.</li>
<li>Mark each arrow “same direction” or “opposite direction”.</li>
<li>Go round the loop. An even number of “opposite” arrows (including none) means reinforcing. An odd number means balancing.</li>
</ol>`,
  traps: [
    "Drawing a straight line of causes that never returns. A loop must come back.",
    "Naming a person as a box.",
    "Choosing an intervention that adds effort inside the loop instead of weakening a link."
  ],
  sample: `
<p><b>Recurring problem:</b> code reviews take three days.</p>
<p><b>Loop:</b> slow reviews → developers bundle more changes into one request → requests get large → reviewers postpone them → reviews get slower.</p>
<p><b>Delay:</b> the habit of large requests builds over weeks, so nobody links it to review time.</p>
<p><b>Small intervention:</b> for two weeks, ask for requests under about 300 changed lines and set aside 30 minutes each morning for reviews. <b>What I will watch:</b> median time to first review, and request size. If time does not fall, my loop is wrong or incomplete.</p>`,
  rubric: ["The diagram returns to where it started.", "Boxes are quantities that can rise or fall.", "The intervention is small enough to try in two weeks.", "You say what you would measure."]
};

window.DEEP[6] = {
  fig: window.FIG.talk("A payment succeeds but the reply is lost, so the client retries with the same key", "App", "Payments", [
    ["pay ₹500, key=abc", "right"], ["done (reply lost)", "left", true], ["retry: pay ₹500, key=abc", "right"], ["already done, same receipt", "left"]]),
  caption: "The idempotency key lets the server recognise a repeat and avoid charging twice.",
  steps: `
<h4>Idempotency in a few lines</h4>
<pre><code>processed = {}

def pay(key, amount):
    if key in processed:          # seen before: do not charge again
        return processed[key]
    receipt = f"charged {amount}"
    processed[key] = receipt
    return receipt

print(pay("abc", 500))
print(pay("abc", 500))   # same receipt, one charge</code></pre>
<p>A real system keeps the keys in a database and must record the key and the charge together, so that two simultaneous requests cannot both pass the check. (That is week 2's race condition again.)</p>
<h4>Retries multiply</h4>
<p>Service A calls B, which calls C, which calls D. If each of A, B and C tries up to 3 times, one user click can become 3 × 3 × 3 = <b>27 calls</b> to D, exactly when D is struggling. Decide at which one layer to retry.</p>
<h4>Choosing a timeout</h4>
<p>Look at real response times. If 99% of calls finish within 800 ms, a 30-second timeout is far too patient and a 500 ms one will cancel healthy requests. Something a little above 800 ms is a reasonable start.</p>`,
  traps: [
    "Retrying errors that will never succeed, such as “bad request”.",
    "A queue with no limit and no alert on its age.",
    "A fallback that has never been tried until the real outage."
  ],
  sample: `
<table><tr><th>Dependency</th><th>Fails how</th><th>We notice</th><th>User sees</th><th>We do</th></tr>
<tr><td>Payment gateway</td><td>slow or down</td><td>error rate alert</td><td>“Payment pending, do not pay again”</td><td>check status by key before retry</td></tr>
<tr><td>SMS provider</td><td>messages delayed</td><td>queue age alert</td><td>OTP arrives late</td><td>offer email; second provider later</td></tr>
<tr><td>Product search</td><td>times out</td><td>latency alert</td><td>category list instead</td><td>serve cached popular items</td></tr></table>`,
  rubric: ["Covers “slow” as well as “down”.", "The user message is honest and tells them what to do.", "Writes are safe to repeat, or you say they are not.", "Each row has a way to notice it."]
};

window.DEEP[7] = {
  fig: window.FIG.stack("Reading through a cache", [
    ["Request", "show product 17"], ["Look in the cache", "found: return it, done"], ["Not found: ask database", "slower"], ["Save a copy in the cache", "with an expiry time"], ["Return the answer", ""]]),
  caption: "The expiry time is your answer to “how stale is acceptable?”",
  steps: `
<h4>A complete estimate</h4>
<p>Food delivery in one large city. Every figure below is an <b>assumption</b> to be replaced by real data.</p>
<table><tr><th>Question</th><th>Working</th><th>Result</th></tr>
<tr><td>Orders a day</td><td>assume</td><td>2,00,000</td></tr>
<tr><td>Average per second</td><td>2,00,000 ÷ 86,400</td><td>about 2.3</td></tr>
<tr><td>Dinner peak</td><td>assume 40% in 2 hours: 80,000 ÷ 7,200</td><td>about 11</td></tr>
<tr><td>Storage a day</td><td>2,00,000 × 2 KB</td><td>400 MB</td></tr>
<tr><td>Storage a year</td><td>400 MB × 365</td><td>about 146 GB</td></tr></table>
<p>Conclusion: order writes are modest. Rider location updates are a different story: 20,000 riders sending a position every 5 seconds is <b>4,000 writes a second</b>. The estimate has told you where the hard part is before you drew a single box.</p>
<h4>Rules of thumb</h4>
<ul>
<li>A day is about 100,000 seconds when you want a quick mental figure.</li>
<li>Round boldly. You want to know whether it is 10, 1,000 or 1,00,000.</li>
<li>Then ask what dominates: reads, writes, storage or bandwidth.</li>
</ul>`,
  traps: [
    "Using the average when the system must survive the peak.",
    "Proposing sharding before estimating.",
    "Adding a cache without saying how it is refreshed or what happens when it is empty."
  ],
  sample: `
<p><b>System:</b> attendance app for a school group. <b>Assume:</b> 50,000 students, one record each per day, 200 school days, 200 bytes per record, all marked between 8 and 9 am.</p>
<p>Writes at peak: 50,000 ÷ 3,600 ≈ 14 a second. Storage: 50,000 × 200 × 200 bytes = 2 GB a year.</p>
<p><b>Conclusion:</b> one database is plenty. Risk is elsewhere: the whole day's load arrives in one hour, and poor connectivity in some schools. <b>I would measure:</b> actual marking times and failed submissions.</p>`,
  rubric: ["Assumptions are listed before numbers.", "Multiplication is shown with units.", "Peak is estimated, not only average.", "Ends with a conclusion that affects the design."]
};

window.DEEP[8] = {
  fig: window.FIG.stack("The order of a design document", [
    ["Context", "who has the problem, with a number"], ["Goals and non-goals", "what is in, what is out"], ["Proposal", "a picture and the main flow"],
    ["Alternatives", "including doing nothing"], ["Risks and open questions", "what could go wrong"]]),
  caption: "A reader who stops after the first two sections should still know what you want and why.",
  steps: `
<h4>Rewriting, step by step</h4>
<p><b>Draft:</b> “It is proposed that a caching mechanism be leveraged in order to facilitate a significant enhancement in the performance of the system, which has been observed to be suboptimal.”</p>
<p><b>Step 1, who does what:</b> “We propose to use a cache to improve the system's slow performance.”</p>
<p><b>Step 2, add numbers:</b> “The product page takes 3 seconds. We will cache product details for 60 seconds.”</p>
<p><b>Step 3, say what you expect:</b> “The product page takes 3 seconds at busy times. We will cache product details for 60 seconds. We expect under 1 second. Prices may be up to 60 seconds old, so checkout will read the database directly.”</p>
<p>The last version is longer than step 2 and much better, because the reader can now disagree with something specific.</p>
<h4>Getting useful review</h4>
<p>Do not ask “is this okay?” Ask “what do you think I am proposing?” and “which part would you attack?”</p>`,
  traps: [
    "Writing the document after the code is finished.",
    "An alternatives section that lists only silly options.",
    "Hiding the main risk near the end in soft words."
  ],
  sample: `
<p><b>Context:</b> support agents spend about 6 minutes per ticket finding the customer's last three orders. About 300 tickets a day.</p>
<p><b>Goal:</b> show those orders on the ticket screen within 2 seconds. <b>Non-goals:</b> editing orders; history older than a year.</p>
<p><b>Proposal:</b> the ticket screen calls the order service with the customer ID and shows three rows. If the call fails, show a link to the old screen.</p>
<p><b>Alternatives:</b> do nothing (about 30 agent-hours a day); copy order data into the ticket system (faster, but two copies drift apart).</p>
<p><b>Risks:</b> extra load on the order service; agents seeing data they should not. <b>Open question:</b> which roles may see amounts?</p>`,
  rubric: ["The first three lines say the problem and its size.", "There is at least one non-goal.", "A real alternative is compared fairly.", "A reader repeated your proposal back correctly."]
};
