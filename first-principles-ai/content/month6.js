/* Month 6: Leadership, ship, transition, stay current. */
window.COURSE.push({
  month: 6,
  title: "Lead, ship and make the move",
  outcome: "A working capstone, a portfolio, a chosen target role and a plan for the next year.",
  lead: "Leadership habit for the month: help one other person who is a step behind you.",
  weeks: [
    {
      n: 21,
      title: "Speaking and writing so decisions happen",
      why: "Being right is not enough. People must understand you quickly enough to act.",
      learn: `
<p>Use <b>answer first</b>: your recommendation, then two or three reasons, then evidence, then what you need.</p>
<p>Weak: “So we looked at many things, there were some issues with the data, and also the model…”</p>
<p>Strong: “I recommend we delay by two weeks. The tool fails 3 in 10 refund questions. Most failures come from one outdated document. I need the policy team to confirm the current version.”</p>
<ul>
<li>Know the one sentence you want remembered.</li>
<li>Pause rather than filling gaps with “basically” and “actually”.</li>
<li>“I don't know yet; I will find out by Friday” is a strong answer.</li>
<li>Before replying to an objection, repeat it back until the other person agrees you have it.</li>
</ul>
<p>Fluency comes from repetition with feedback, not from talent. You have been practising every week.</p>`,
      practice: [
        "Rewrite your last three long work messages answer-first (on your own copy).",
        "Record a 3-minute talk about your capstone. Listen once. Fix one thing. Record again.",
        "Compare with your week 1 recording."
      ],
      homework: "A one-page decision memo about your capstone.",
      say: "Give the memo aloud in 90 seconds to a real person and let them object.",
      check: [
        ["What goes first in a decision memo?", "The recommendation."],
        ["What do you do before answering an objection?", "Restate it until the person agrees you understood."]
      ],
      links: [
        ["Larry McEnerney: The craft of writing effectively (lecture)", "https://www.youtube.com/watch?v=vtIzMaLkCaM"],
        ["Toastmasters: find a club for speaking practice", "https://www.toastmasters.org/find-a-club"]
      ]
    },
    {
      n: 22,
      title: "Leading without the title",
      why: "Leadership starts before promotion: owning outcomes, helping others and handling disagreement well.",
      learn: `
<ul>
<li><b>Own the outcome</b>, not only your task. “My code is done” is different from “the user can now do it.”</li>
<li><b>Make work visible</b>: short updates with progress, risk and next step, before anyone asks.</li>
<li><b>Feedback</b> (Situation, Behaviour, Impact): “In yesterday's review, you spoke before Priya had finished, and we did not hear her concern.” Then ask for their view.</li>
<li><b>Disagree early and clearly</b>, then commit once a decision is made, unless it is unethical or unsafe. In that case escalate.</li>
<li><b>Create safety</b>: say “I got that wrong” first, so others can too.</li>
</ul>
<p>Many of us were taught that questioning a senior is disrespectful. A respectful, evidence-based question is part of the job: “Can I check one assumption before we proceed?”</p>`,
      practice: [
        "Write one piece of positive and one piece of improvement feedback using Situation, Behaviour, Impact.",
        "Send one proactive status update this week.",
        "Recall a time you stayed silent. Script what you would say now."
      ],
      homework: "Ask two colleagues: “What is one thing I should do more of and one less of?” Write their answers without defending yourself.",
      say: "Practise your disagreement script aloud three times.",
      check: [
        ["What are the three parts of SBI feedback?", "Situation, Behaviour, Impact."],
        ["What does owning an outcome look like?", "Following through until the user or business result happens, and raising risks early."]
      ],
      links: [
        ["Google re:Work: team effectiveness and psychological safety", "https://rework.withgoogle.com/intl/en/guides/understanding-team-effectiveness"],
        ["StaffEng: stories of technical leadership", "https://staffeng.com/guides/"]
      ]
    },
    {
      n: 23,
      title: "Capstone: ship and demonstrate",
      why: "A finished small thing with honest numbers beats an ambitious unfinished one.",
      learn: `
<p>Your repository should let a stranger understand it in two minutes:</p>
<ol>
<li>The problem and the user.</li>
<li>A screenshot or short demo video.</li>
<li>How it works, with a diagram.</li>
<li><b>Eval results</b>, including failures.</li>
<li>Cost per task, risks and limits.</li>
<li>What you would do with one more month.</li>
</ol>
<p>Listing limits is not weakness. It shows judgement, which is what employers cannot get from a tutorial copy.</p>
<p>If you used AI tools to write code, that is fine. Be able to explain every part you present.</p>`,
      practice: [
        "Have one user try it while you watch silently. Write where they got stuck.",
        "Fix the biggest problem and re-run your eval.",
        "Write the README in the order above."
      ],
      homework: "Publish the repository and record a 3-minute demo.",
      say: "Demo to two people. Ask each to explain it back.",
      check: [
        ["Why publish failures?", "It shows you measured honestly and understand the limits."],
        ["Why watch a user silently?", "Helping them hides the problems."]
      ],
      links: [["GitHub: About READMEs", "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes"]]
    },
    {
      n: 24,
      title: "Choose your AI role",
      why: "“An AI job” is many different jobs. Aiming at one makes your preparation much stronger.",
      learn: `
<table>
<tr><th>If you do now</th><th>A natural next step</th><th>Build up</th></tr>
<tr><td>Backend or full stack</td><td>AI application engineer</td><td>RAG, agents, evals, reliability</td></tr>
<tr><td>Testing / QA</td><td>AI evaluation and quality engineer</td><td>Eval design, error analysis, safety testing</td></tr>
<tr><td>DevOps / support / infra</td><td>ML or AI platform operations</td><td>Deployment, monitoring, cost control</td></tr>
<tr><td>Database / ETL / BI</td><td>Data engineer for AI</td><td>Pipelines, data quality, retrieval</td></tr>
<tr><td>Business analyst / lead</td><td>AI product or solutions role</td><td>Problem framing, evals, communication</td></tr>
</table>
<p>Research and model-training roles usually need much deeper maths and often postgraduate study. This course does not prepare you for those on its own.</p>
<p>The lowest-risk move is often <b>inside your current company</b>: you already have the domain knowledge and trust.</p>`,
      practice: [
        "Collect 10 real job descriptions for one target role. Tally the skills that repeat.",
        "Mark each: can show evidence, partly, not yet.",
        "Find one internal AI initiative and a person to ask about it."
      ],
      homework: "A gap plan: top three gaps, what evidence would close each, by when.",
      say: "“I am moving towards ___ because ___. My evidence so far is ___.” Make it under 45 seconds.",
      check: [
        ["Why choose one role?", "Preparation and evidence can then match what that role actually asks for."],
        ["What is often the lowest-risk path?", "An internal move that uses your domain knowledge."]
      ],
      links: [["Nasscom community: AI", "https://community.nasscom.in/communities/ai"]]
    },
    {
      n: 25,
      title: "Resume, portfolio and interviews",
      why: "Your preparation must be visible in a few seconds of reading and defensible in an hour of questions.",
      learn: `
<p>Resume lines: <b>action, thing, measured result</b>. “Built a retrieval assistant over 40 public policy documents; raised pass rate on a 50-case eval from 62% to 86%.” Use only numbers you actually measured.</p>
<p>Prepare to answer:</p>
<ul>
<li>Walk me through your project. What failed?</li>
<li>How did you know it worked?</li>
<li>Why a model here at all? Why not rules?</li>
<li>What happens at 100 times the traffic?</li>
<li>How would you handle prompt injection?</li>
<li>Tell me about a time you disagreed.</li>
</ul>
<p>For stories use Situation, Task, Action, Result, and say “I” for what you did. For design questions: clarify, estimate, sketch, discuss failure, state trade-offs.</p>
<p>Never claim a skill you cannot demonstrate. A good follow-up question will find it.</p>`,
      practice: [
        "Rewrite your resume's top third around your target role.",
        "Do one mock interview with a peer and record it.",
        "Write four short stories: a failure, a conflict, an initiative, a hard bug."
      ],
      homework: "Updated resume and profile, plus notes from the mock interview.",
      say: "Answer “Why AI, and why you?” in 60 seconds without reading.",
      check: [
        ["What makes a resume line credible?", "A specific action and a result you can explain and defend."],
        ["First step in a design question?", "Clarify the requirements."]
      ],
      links: [["Tech Interview Handbook: behavioural interviews", "https://www.techinterviewhandbook.org/behavioral-interview/"]]
    },
    {
      n: 26,
      title: "Staying future-proof",
      why: "Tools will change. The abilities to learn, reason, communicate and judge will carry over.",
      learn: `
<p>Nobody can promise a job is safe. You can make yourself adaptable.</p>
<ul>
<li><b>Durable</b>: how computers and networks work, systems thinking, probability, writing, judgement, domain knowledge, trust.</li>
<li><b>Changing</b>: particular models, frameworks, libraries and prices.</li>
</ul>
<p>Spend most learning time on durable things and sample the changing ones when a problem needs them.</p>
<h4>A weekly rhythm after this course (2 hours)</h4>
<ol>
<li>30 minutes: read one primary source, not a summary of a summary.</li>
<li>60 minutes: build or measure something small.</li>
<li>30 minutes: write or teach what you learned.</li>
</ol>
<p>Go back to your week 1 note. Redo it. The difference is your progress.</p>`,
      practice: [
        "Redo the week 1 exercise on the same problem and compare.",
        "Write your plan for the next 12 months: one project per quarter, one thing to teach.",
        "Pick a study partner and fix a monthly date."
      ],
      homework: "<b>Final submission to yourself:</b> portfolio link, 12-month plan, and a letter to someone starting this course.",
      say: "A 5-minute talk: what you understand now that you did not six months ago.",
      check: [
        ["Name three durable skills from this course.", "Any three of: first-principles reasoning, systems thinking, probability and evaluation, clear writing and speaking, judgement."],
        ["Why read primary sources?", "Summaries drop conditions and caveats that change the meaning."]
      ],
      links: [
        ["Simon Willison's weblog (follow practical AI developments)", "https://simonwillison.net/"],
        ["fast.ai: Practical Deep Learning (a next course)", "https://course.fast.ai/"]
      ]
    }
  ]
});
