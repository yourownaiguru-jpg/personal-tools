/* Extra depth for month 6. See deep1.js for the field names. */
window.DEEP[21] = {
  fig: window.FIG.stack("Answer first: the order of a spoken or written recommendation", [
    ["Recommendation", "what you want to happen"], ["Two or three reasons", "the strongest only"], ["Evidence", "numbers and examples"], ["Request", "what you need, and by when"]]),
  caption: "If you are cut off after one sentence, the listener still has your point.",
  steps: `
<h4>Turning a story into a recommendation</h4>
<p><b>As it happened:</b> “On Monday I started testing. First the data was not loading. Then I found the model was slow. Later Ravi said the policy changed…”</p>
<p>Ask yourself three questions: What do I want them to do? Why should they agree? What proves it?</p>
<p><b>Rebuilt:</b> “Please give us one more week before release. The assistant still quotes last year's travel policy. In 20 tests, 4 answers were out of date. We need the current document from HR by Wednesday.”</p>
<h4>When challenged</h4>
<table><tr><th>They say</th><th>You can say</th></tr>
<tr><td>“Users won't notice.”</td><td>“So you think the risk is low in practice. These 4 were about claim limits. If someone relies on one, their claim is rejected.”</td></tr>
<tr><td>Something you cannot answer</td><td>“I don't know. I'll check and reply by Friday.”</td></tr></table>
<h4>A speaking drill</h4>
<p>Record 60 seconds. Listen and count filler words. Record again, pausing silently instead. Silence sounds more confident to listeners than it feels to you.</p>`,
  traps: [
    "Starting with history to prove how hard you worked.",
    "Giving five reasons, so the strong one is lost.",
    "Ending without saying what you need."
  ],
  sample: `
<p><i>Invented decision memo.</i></p>
<p><b>Recommendation:</b> pilot the assistant with 10 users for two weeks; do not open it to everyone yet.</p>
<p><b>Why:</b> it passes 43 of 50 cases; the 7 failures are mostly tables; a wrong answer can cost an employee money.</p>
<p><b>Cost:</b> within the agreed monthly budget at pilot size.</p>
<p><b>I need:</b> 10 volunteers and an HR contact to review wrong answers, starting Monday.</p>
<p><b>We widen it if:</b> 47 of 50 pass and no pilot user is misled on money.</p>`,
  rubric: ["The first sentence is the recommendation.", "It fits on one page.", "It states what would change your mind.", "It ends with a clear request."]
};

window.DEEP[22] = {
  fig: window.FIG.loop("Trust grows in a loop: say what you will do, do it, report, and be trusted with more",
    ["Promise", "something small"], ["Deliver", "or warn early"], ["Report", "plainly"], ["More trust", "bigger work"], "trust"),
  caption: "Leadership is usually given after it has been shown in small ways, many times.",
  steps: `
<h4>A status update that helps</h4>
<p><b>Weak:</b> “Working on it, will update.”</p>
<p><b>Useful:</b> “Search is done and tested. Ranking is half done. Risk: the sample data may not arrive by Thursday; if so, the demo uses made-up data. Next update Friday.”</p>
<h4>Feedback: opinion against observation</h4>
<table><tr><th>Avoid</th><th>Say</th></tr>
<tr><td>“You're careless.”</td><td>“In Tuesday's release (situation), the config change went in without review (behaviour), and we rolled back after 20 minutes (impact). What happened?”</td></tr>
<tr><td>“Good job.”</td><td>“In the incident call, you listed what we knew and didn't know. It stopped us guessing.”</td></tr></table>
<h4>Disagreeing with a senior</h4>
<ol>
<li>Ask permission: “Can I raise one concern?”</li>
<li>State evidence, not feeling: “The last two releases on Fridays needed weekend fixes.”</li>
<li>Offer an option: “Could we release Monday, or Friday with a rollback owner?”</li>
<li>Accept the decision, or escalate if it is unsafe.</li>
</ol>
<p>Workplaces differ, and speaking up carries real risk in some. Start with low-stakes questions and notice how people respond.</p>`,
  traps: [
    "Waiting to be asked before reporting a risk.",
    "Giving critical feedback in front of others.",
    "Calling silent resentment “commitment”."
  ],
  sample: `
<p><i>Invented example.</i></p>
<p><b>Colleague 1:</b> do more of: writing down decisions after calls. Do less of: fixing others' code without telling them.</p>
<p><b>Colleague 2:</b> do more of: asking questions in design reviews. Do less of: saying “yes” to every request.</p>
<p><b>What I notice:</b> both point to me working silently. <b>One change for two weeks:</b> before I fix someone's code, I will message them and offer to do it together.</p>`,
  rubric: ["You wrote their words, not your interpretation.", "You did not argue while listening.", "You chose one change.", "You thanked them."]
};

window.DEEP[23] = {
  fig: window.FIG.stack("What a visitor to your repository should find, in order", [
    ["Problem and user", "two sentences"], ["Demo", "picture or short video"], ["How it works", "one diagram"], ["Results", "eval score and failures"], ["Limits and next steps", "honest list"]]),
  caption: "Assume the reader gives you two minutes.",
  steps: `
<h4>A README skeleton to copy</h4>
<pre><code># Name of the tool
One sentence: who it helps and how.

## Demo
(screenshot or link to a 3-minute video)

## How to run
(exact commands, from a fresh machine)

## How it works
(diagram: input -> retrieve -> model -> checks -> output)

## Results
Passed __ of __ cases. Main failures: ...

## Limits, cost, risks

## Next steps</code></pre>
<h4>Before you publish</h4>
<ul>
<li>Search the code <b>and its history</b> for keys and passwords. Deleting a key in a later commit does not remove it; revoke it.</li>
<li>Check that no employer or personal data is included.</li>
<li>Follow your own “How to run” steps in a new folder.</li>
</ul>
<h4>Watching a user</h4>
<p>Give one task, then stay quiet. Write down where they pause. Afterwards ask what they expected to happen.</p>`,
  traps: [
    "Adding features in the last week instead of finishing.",
    "A demo that only shows the one input that works.",
    "Instructions that only work on your laptop."
  ],
  sample: `
<p><i>Invented user-test notes.</i></p>
<p><b>Task:</b> “Find whether a second-year student can apply.”</p>
<p>Typed a full sentence, got an answer in 6 seconds. Did not notice the source link. Asked a follow-up (“and the deadline?”) and got an unrelated answer because the tool does not keep context.</p>
<p><b>Biggest problem:</b> follow-ups. <b>Fix chosen:</b> say clearly on screen that each question stands alone, and show an example. Keeping context goes on the next-steps list.</p>`,
  rubric: ["A stranger could run it from your instructions.", "Results include failures.", "No keys or private data, including in history.", "Your demo shows one case it handles badly."]
};

window.DEEP[24] = {
  fig: window.FIG.stack("Choosing a target role from evidence", [
    ["Read 10 job descriptions", "for one role"], ["Tally repeated skills", "ignore the wish list"], ["Compare with your evidence", "show, partly, not yet"], ["Close the top 3 gaps", "with proof"], ["Apply or move internally", ""]]),
  caption: "Choose, test for a few weeks, and change if the evidence says so.",
  steps: `
<h4>A worked gap table</h4>
<p><i>Invented figures</i> for a tester aiming at AI quality work, from 10 job descriptions:</p>
<table><tr><th>Skill asked</th><th>Seen in</th><th>My evidence</th></tr>
<tr><td>Python</td><td>9 of 10</td><td>partly: course exercises</td></tr>
<tr><td>Test design</td><td>8 of 10</td><td>show: 6 years of work</td></tr>
<tr><td>LLM evaluation</td><td>7 of 10</td><td>show: capstone eval</td></tr>
<tr><td>CI pipelines</td><td>6 of 10</td><td>not yet</td></tr></table>
<p>Two gaps are clear: stronger Python and running the eval in a CI pipeline. One project change covers both.</p>
<h4>Ask a person, not only job boards</h4>
<p>A 20-minute question to someone already doing the role: “What did you do last week?” and “What do newcomers get wrong?”</p>
<h4>Be realistic about level and pay</h4>
<p>A new area may mean entering at a level lower than your years suggest, or it may not. Decide in advance what you will accept.</p>`,
  traps: [
    "Collecting certificates instead of evidence.",
    "Applying to every title containing “AI”.",
    "Ignoring the domain knowledge you already have."
  ],
  sample: `
<table><tr><th>Gap</th><th>Evidence that would close it</th><th>By when</th></tr>
<tr><td>Python</td><td>rewrite my capstone checks as tested functions</td><td>6 weeks</td></tr>
<tr><td>CI</td><td>eval runs automatically on every change in my repository</td><td>8 weeks</td></tr>
<tr><td>Talking about results</td><td>one 10-minute talk to my current team</td><td>4 weeks</td></tr></table>`,
  rubric: ["Gaps come from real descriptions, not guesses.", "Each piece of evidence can be shown to someone.", "Dates are realistic for your week.", "One option is inside your current company."]
};

window.DEEP[25] = {
  fig: window.FIG.stack("Structure for a system design question", [
    ["Clarify", "users, scale, what matters most"], ["Estimate", "rough numbers"], ["Sketch", "main parts and data flow"], ["Break it", "failures, abuse, cost"], ["Trade-offs", "what you would change and when"]]),
  caption: "Weeks 3 to 8 and 12 to 19 are your material for each box.",
  steps: `
<h4>Improving a resume line</h4>
<table><tr><th>Version</th><th>Line</th></tr>
<tr><td>Vague</td><td>Worked on AI projects.</td></tr>
<tr><td>Action</td><td>Built a question-answering tool over policy documents.</td></tr>
<tr><td>Evidence</td><td>Built a question-answering tool over public policy documents; tested on 50 fixed questions and published the failures.</td></tr></table>
<p>Add numbers only if you measured them. Say when work was a personal or course project.</p>
<h4>A story in four parts</h4>
<p><i>Situation:</i> nightly tests failed often. <i>Task:</i> I was asked to cut the reruns. <i>Action:</i> I read the logs and found tests depending on each other; I changed them and showed the team. <i>Result:</i> state what changed, with the number you actually have, and what you learned.</p>
<h4>Handling a question you cannot answer</h4>
<p>“I have not used that. Here is how I would think about it…” then reason from what you do know. This is week 1, under pressure.</p>`,
  traps: [
    "Reciting a memorised design without asking what the interviewer needs.",
    "Saying “we” for everything, so your part is invisible.",
    "Listing tools you used once as skills."
  ],
  sample: `
<p><i>Invented mock-interview notes.</i></p>
<p><b>Went well:</b> explained the eval clearly; asked about scale before designing.</p>
<p><b>Went badly:</b> took 4 minutes to describe the project; could not explain why I chose that chunk size.</p>
<p><b>Actions:</b> prepare a 60-second summary; run the eval with two chunk sizes so that I have a real reason; do another mock in two weeks.</p>`,
  rubric: ["Notes include at least one thing that went badly.", "Every resume claim can survive “tell me more”.", "Your project summary is under 60 seconds.", "Each action has a date."]
};

window.DEEP[26] = {
  fig: window.FIG.loop("A learning loop to continue after the course", ["Notice", "a real problem"], ["Learn", "what it needs"], ["Build", "something small"], ["Teach", "what you found"], "yearly habit"),
  caption: "Problems lead the learning. News headlines do not.",
  steps: `
<h4>Sorting a new announcement</h4>
<p>When a new model or framework appears, ask:</p>
<ol>
<li>What problem of mine could this change?</li>
<li>What is claimed, and by whom? Is there a primary source?</li>
<li>Can I test it on my own eval cases in an hour?</li>
<li>If I ignore it for three months, what happens?</li>
</ol>
<h4>A 12-month outline</h4>
<table><tr><th>Quarter</th><th>Build</th><th>Deepen</th><th>Share</th></tr>
<tr><td>1</td><td>improve the capstone from user feedback</td><td>Python and testing</td><td>team talk</td></tr>
<tr><td>2</td><td>one tool used at work, with approval</td><td>databases or networks</td><td>write one article</td></tr>
<tr><td>3</td><td>contribute to an open-source project</td><td>statistics</td><td>mentor one person</td></tr>
<tr><td>4</td><td>a project in your domain</td><td>chosen from your gaps</td><td>review the year</td></tr></table>
<p>Leave space. A plan that needs every weekend will not survive a real year.</p>`,
  traps: [
    "Following every announcement and finishing nothing.",
    "Letting an assistant do the thinking you wanted to learn.",
    "Neglecting sleep, health and family for a study plan."
  ],
  sample: `
<p><i>Invented letter.</i></p>
<p>“If you feel behind, so did I. In week 3 I could not explain an index without reading it again. Do the speaking task even when it is embarrassing; that is where I changed most. Skip the guilt when you miss a week and just open the next page. And find one person to study with.”</p>`,
  rubric: ["Your plan has one thing to build each quarter.", "It has one person you will help.", "It fits your real week.", "You set a date to review it."]
};
