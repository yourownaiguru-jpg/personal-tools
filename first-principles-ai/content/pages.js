/* The "Why this course" page and the self-check. */
window.WHY = `
<p class="eyebrow">WHY THIS COURSE</p>
<h1>Same subjects, different practice</h1>
<p>Many engineers from tier 2 and tier 3 colleges feel that graduates from the US or Germany think and explain better. This page compares what was on paper, says what the evidence supports, and what it does not.</p>

<h2>What was taught</h2>
<div class="scroll"><table>
<tr><th></th><th>Anna University, affiliated colleges (Tamil Nadu), 2008 regulation, CSE</th><th>VTU (Karnataka), 2010 scheme, CSE</th><th>MIT (US), courses from 2012 and 2016</th><th>TU Munich (Germany), B.Sc. Informatics, current programme page</th></tr>
<tr><th>Core subjects</th><td>Data structures, algorithms, computer organisation, operating systems, databases, networks, theory of computation, compilers, software engineering, AI</td><td>Data structures, algorithms, computer organisation, operating systems, databases, networks, automata theory, compilers, software engineering</td><td>Courses include software construction (6.005) and computer system engineering (6.033)</td><td>Programming, IT architecture, algorithms, software engineering, databases, networks, operating systems, mathematics (from search summaries of TUM pages)</td></tr>
<tr><th>Project and writing work found</th><td>Many labs. A Communication Skills Lab in semester 6. Project work in semester 8.</td><td>Labs in each semester listed. The third-party list used here does not show project work, so no conclusion about it.</td><td>6.033: two design projects; over a third of the grade from written work. 6.005: problem sets 50%, with peer and staff code review, and a team project.</td><td>Practicals, projects and seminars; the programme aims for students to present results to a scientific audience; ends with a bachelor's thesis and a colloquium.</td></tr>
</table></div>

<h2>What stands out</h2>
<ul>
<li><b>The topic lists are broadly similar.</b> On paper, a Tamil Nadu or Karnataka CSE student met most of the same core subjects, and many electives.</li>
<li><b>The practice looks different.</b> In the MIT courses, students design something open-ended, write about it, defend it, get reviewed and revise. Knowing a subject and explaining a design are different skills, and only practice with feedback builds the second.</li>
<li><b>One research study points the same way on subject skills.</b> A 2019 study in PNAS tested final-year computer science students and found US seniors well ahead of seniors in India, China and Russia (by about 0.76 to 0.88 standard deviations). Students in India's elite programmes did far better than the national average.</li>
</ul>

<h2>What this does not show</h2>
<ul>
<li><b>Germany was not in that study</b>, and it measured computer science knowledge and skills, not articulation. I found no study that shows German or US engineers “think better”.</li>
<li><b>MIT is an elite university.</b> It is not a fair stand-in for the average US college. Treat it as a picture of what good practice looks like.</li>
<li>The dates differ: the Indian syllabi are from 10 to 20 years ago, the MIT pages from 2012 and 2016, and the TUM page is current.</li>
<li>A syllabus is not a classroom. Teaching quality, school background, language of study and workplace culture all matter, and none of them is a measure of your ability.</li>
</ul>

<h2>How the course responds</h2>
<table>
<tr><th>Gap to close</th><th>What you do every week or month</th></tr>
<tr><td>Memorised answers</td><td>Predict, run, explain. Label facts and assumptions.</td></tr>
<tr><td>Little open-ended design</td><td>Design documents, trade-offs and a capstone.</td></tr>
<tr><td>Little writing and speaking</td><td>A written homework and a spoken “Say it” task every week.</td></tr>
<tr><td>Little review and revision</td><td>Ask a reader, then redo. Study partner recommended.</td></tr>
<tr><td>Weak foundations</td><td>Month 1 and 2 rebuild computers, data, networks and systems.</td></tr>
</table>

<h2>Sources</h2>
<ul>
<li><a href="https://cac.annauniv.edu/archives/ai/cands/afug_2008/CSE%20II%20TO%20VIII.pdf">Anna University R-2008 CSE curriculum (semesters 2 to 8)</a></li>
<li><a href="https://www.vturesource.com/VTU-Subject-Codes/CS-subject-code.html">VTU CSE subject list, 2010 scheme (third-party site, not official VTU)</a></li>
<li><a href="https://web.mit.edu/6.033/2012/wwwdocs/general.shtml">MIT 6.033, Spring 2012, general information</a></li>
<li><a href="https://ocw.mit.edu/courses/electrical-engineering-and-computer-science/6-005-software-construction-spring-2016/syllabus">MIT 6.005, Spring 2016, syllabus</a></li>
<li><a href="https://www.cit.tum.de/en/cit/studium/studiengaenge/bachelor-informatik/">TU Munich B.Sc. Informatics programme page</a></li>
<li><a href="https://www.pnas.org/doi/10.1073/pnas.1814646116">Loyalka et al., “Computer science skills across China, India, Russia, and the United States”, PNAS 2019</a> (figures taken from search summaries of the paper)</li>
</ul>`;

/* Self-check: [question, month that covers it] */
window.SELFCHECK = [
  ["I can explain why reading data from RAM is faster than from disk, and what a cache does.", 1],
  ["I can describe what happens between typing a web address and seeing the page.", 1],
  ["I can say how a database index works and what it costs.", 1],
  ["I can estimate requests per second for a system and show the arithmetic.", 2],
  ["I know what happens if a payment request is retried, and how to make it safe.", 2],
  ["I have written a design document that compared at least two options.", 2],
  ["I can explain precision, recall and why accuracy can mislead.", 3],
  ["I can explain how a model learns without using the word “magic”.", 3],
  ["I have built something that calls a language model and handles bad output.", 4],
  ["I have measured an AI feature against a fixed set of test cases.", 4],
  ["I can name the main security risk of letting a model take actions.", 5],
  ["I can give a clear 3-minute recommendation in a meeting and handle objections.", 6]
];
