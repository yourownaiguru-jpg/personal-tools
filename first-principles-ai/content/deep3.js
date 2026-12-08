/* Extra depth for month 3. See deep1.js for the field names. */
window.DEEP[9] = {
  fig: window.FIG.svg(360, 270, "Of 100,000 transactions, 1,098 are flagged and only 99 of them are fraud",
    window.FIG.box(80, 4, 200, 46, "1,00,000 payments") +
    window.FIG.line(140, 50, 92, 92) + window.FIG.line(220, 50, 268, 92) +
    window.FIG.box(12, 94, 160, 50, "100 fraud", "1 in 1,000") + window.FIG.box(188, 94, 160, 50, "99,900 genuine", "") +
    window.FIG.line(92, 144, 92, 186) + window.FIG.line(268, 144, 268, 186) +
    window.FIG.box(12, 188, 160, 50, "99 flagged", "99% caught") + window.FIG.box(188, 188, 160, 50, "999 flagged", "1% by mistake") +
    window.FIG.text(180, 262, "Real fraud among flags: 99 of 1,098 ≈ 9%", "t")),
  caption: "Counting people or payments is much easier to follow than multiplying percentages.",
  steps: `
<h4>Start from zero</h4>
<ul>
<li>A fair coin shows heads with probability 0.5.</li>
<li><b>Not happening</b> is 1 minus happening. If a call fails with 0.02, it succeeds with 0.98.</li>
<li><b>Both happening</b>, when independent: multiply. Two heads: 0.5 × 0.5 = 0.25.</li>
<li><b>At least one</b>: work out “none” and subtract from 1. At least one failure in 100 calls at 2% each: 1 − 0.98<sup>100</sup> ≈ 0.87.</li>
</ul>
<p>That last line is worth pausing on. “Only 2% fail” means that a user who makes 100 calls will very probably meet a failure.</p>
<h4>“Independent” is an assumption</h4>
<p>If ten steps all depend on the same server, they do not fail separately. When one fails the others likely will too. Always ask whether failures share a cause.</p>
<h4>How much testing is enough?</h4>
<p>If you saw 18 correct out of 20, you might report “90%”. The true rate could easily be anywhere from about 70% to 97%. Report the counts, not only the percentage.</p>`,
  traps: [
    "Reading “99% accurate” as “an alert is 99% likely to be right”.",
    "Multiplying probabilities that are not independent.",
    "Reporting a percentage from a handful of tries."
  ],
  sample: `
<p>A screening test for a condition that 1 in 100 people have. It detects 90% of cases and wrongly flags 5% of healthy people.</p>
<table><tr><th>Of 10,000 people</th><th>Test positive</th><th>Test negative</th></tr>
<tr><td>100 have the condition</td><td>90</td><td>10</td></tr>
<tr><td>9,900 do not</td><td>495</td><td>9,405</td></tr></table>
<p>585 people test positive, and only 90 of them have it: about 15%. A positive result means “check again”, not “you have it”.</p>`,
  rubric: ["Your table adds up to the starting total.", "You chose your own numbers.", "You state the share of positives that are real.", "You say what a person should do with that result."]
};

window.DEEP[10] = {
  fig: window.FIG.svg(300, 230, "Three vectors on a graph: two point in nearly the same direction and one points elsewhere",
    window.FIG.line(30, 200, 285, 200) + window.FIG.line(30, 200, 30, 12) +
    window.FIG.line(30, 200, 230, 130) + window.FIG.line(30, 200, 180, 118) + window.FIG.line(30, 200, 90, 40) +
    window.FIG.text(250, 124, "A", "t") + window.FIG.text(194, 108, "B", "t") + window.FIG.text(100, 34, "C", "t") +
    window.FIG.text(160, 222, "feature 1", "s") + window.FIG.text(66, 14, "feature 2", "s")),
  caption: "A and B point in nearly the same direction, so their similarity is high. C points elsewhere.",
  steps: `
<h4>Cosine similarity by hand</h4>
<p>a = [1, 2, 2] and b = [2, 1, 2].</p>
<ol>
<li><b>Dot product</b>: (1×2) + (2×1) + (2×2) = 2 + 2 + 4 = <b>8</b>.</li>
<li><b>Length of a</b>: √(1² + 2² + 2²) = √9 = <b>3</b>.</li>
<li><b>Length of b</b>: √(4 + 1 + 4) = <b>3</b>.</li>
<li><b>Cosine</b>: 8 ÷ (3 × 3) = <b>0.89</b>.</li>
</ol>
<p>Why divide by the lengths? So that a long document and a short one about the same thing can still match. Doubling every number in a vector changes its length and not its direction.</p>
<h4>From words to numbers</h4>
<table><tr><th></th><th>reset</th><th>password</th><th>refund</th></tr>
<tr><td>“reset password”</td><td>1</td><td>1</td><td>0</td></tr>
<tr><td>“password password reset”</td><td>1</td><td>2</td><td>0</td></tr>
<tr><td>“refund”</td><td>0</td><td>0</td><td>1</td></tr></table>
<p>This is word counting. A learned <b>embedding</b> uses hundreds or thousands of numbers and can place “forgot my login secret” near “reset password”, which counting cannot.</p>`,
  traps: [
    "Believing a high score means the two texts agree. They may say opposite things.",
    "Comparing vectors produced by two different embedding models.",
    "Using meaning search for an exact order number."
  ],
  sample: `
<p>Word matching wins when the exact characters matter. A support engineer searching for error code <b>ERR-4012</b> wants that code, not “similar” errors such as ERR-4021. The same holds for order numbers, part numbers, surnames and legal clause numbers. Meaning search wins when people describe one problem in many ways: “can't log in”, “locked out”, “password not accepted”. In a real product I would run both and combine the results, then check on 20 real queries which one found the right answer.</p>`,
  rubric: ["You gave a concrete example for each side.", "You explained why meaning search can mislead on codes.", "You suggested a way to test, not only an opinion."]
};

window.DEEP[11] = {
  fig: window.FIG.svg(300, 220, "A curve of error against the parameter, with steps moving down towards the lowest point",
    '<path d="M30 20 Q150 355 270 20" class="ln" fill="none"/>' +
    '<circle cx="48" cy="67" r="6" class="dot"/><circle cx="96" cy="154" r="6" class="dot"/><circle cx="126" cy="181" r="6" class="dot"/><circle cx="141" cy="187" r="6" class="dot"/>' +
    window.FIG.text(76, 62, "start", "s") + window.FIG.text(150, 210, "lowest error (w = 15)", "s") + window.FIG.text(240, 130, "error", "s")),
  caption: "Big steps where the slope is steep, smaller steps as it flattens.",
  steps: `
<h4>Do it by hand with one number</h4>
<p>Model: fare = w × km. We have one example: 2 km cost ₹30. So the right answer is w = 15, but the program does not know that.</p>
<ul>
<li><b>error</b> = prediction − true fare</li>
<li><b>loss</b> = error²</li>
<li><b>gradient</b> = 2 × error × km (how fast the loss changes when w changes)</li>
<li><b>new w</b> = w − learning rate × gradient. Use learning rate 0.1.</li>
</ul>
<table><tr><th>w</th><th>Prediction</th><th>Error</th><th>Loss</th><th>Gradient</th><th>New w</th></tr>
<tr><td>0</td><td>0</td><td>−30</td><td>900</td><td>−120</td><td>0 + 12 = <b>12</b></td></tr>
<tr><td>12</td><td>24</td><td>−6</td><td>36</td><td>−24</td><td><b>14.4</b></td></tr>
<tr><td>14.4</td><td>28.8</td><td>−1.2</td><td>1.44</td><td>−4.8</td><td><b>14.88</b></td></tr></table>
<p>A negative gradient says “raise w and the loss falls”, so subtracting it raises w. The loss drops from 900 to 36 to 1.44.</p>
<h4>Now break it</h4>
<p>Use learning rate 0.3. The first step jumps from 0 to <b>36</b>, far past 15. The loss rises from 900 to 1,764, and the next step jumps to −14.4. Each step is worse. That is what “diverging” means.</p>
<p>The program in this lesson does the same thing with two numbers (base and per_km) and ten examples.</p>`,
  traps: [
    "Thinking the model is told the rule. It only sees examples and error.",
    "Assuming low loss on training data means the model will do well on new data.",
    "Skipping the hand calculation. It takes ten minutes and removes most of the mystery."
  ],
  sample: `
<p><b>To my past self.</b> A model is a formula with knobs. At first the knobs are set wrongly, so the answers are wrong. We measure how wrong with one number, the loss. Then, for each knob, we ask: if I turn this up a little, does the loss go up or down? We turn each knob a little in the helpful direction and repeat, thousands of times. For the auto fare, the knobs are the base charge and the price per kilometre. Nobody typed in 30 and 15; the program found them from ten rides. If the rides had been recorded wrongly, it would have learned the wrong fare just as confidently.</p>
<p><i>Drawing: a U-shaped curve with dots stepping to the bottom.</i></p>`,
  rubric: ["You explain loss, direction of change and step size.", "You include a drawing.", "You used no formula you cannot explain.", "A non-engineer could retell it."]
};

window.DEEP[12] = {
  fig: window.FIG.svg(360, 200, "A table of four outcomes: true positive, false negative, false positive, true negative",
    window.FIG.text(178, 20, "flagged", "t") + window.FIG.text(290, 20, "not flagged", "t") +
    window.FIG.text(55, 70, "really spam", "t") + window.FIG.text(55, 140, "not spam", "t") +
    window.FIG.box(120, 36, 112, 60, "5", "true positive") + window.FIG.box(238, 36, 112, 60, "1", "false negative") +
    window.FIG.box(120, 106, 112, 60, "2", "false positive") + window.FIG.box(238, 106, 112, 60, "4", "true negative") +
    window.FIG.text(180, 190, "precision 5 ÷ 7 · recall 5 ÷ 6", "s")),
  caption: "The 12 examples from the code, at a threshold of 0.5.",
  steps: `
<h4>Count the four boxes</h4>
<p>At threshold 0.5 the model flags 7 messages. Of those, 5 are spam and 2 are not. It misses 1 spam message and correctly leaves 4 alone.</p>
<ul>
<li><b>Precision</b> = 5 ÷ (5 + 2) = 0.71. “When it shouts spam, how often is it right?”</li>
<li><b>Recall</b> = 5 ÷ (5 + 1) = 0.83. “Of all the spam, how much did it catch?”</li>
<li><b>Accuracy</b> = (5 + 4) ÷ 12 = 0.75.</li>
</ul>
<h4>Choose by the cost of mistakes</h4>
<p>Suppose a missed spam message costs the user 5 seconds, and a real job offer wrongly sent to spam costs them the job. You would raise the threshold and favour precision. For a screening test, where a missed case is the costly one, you would do the reverse.</p>
<h4>Three data sets</h4>
<table><tr><th>Set</th><th>Used for</th></tr>
<tr><td>Training</td><td>fitting the parameters</td></tr>
<tr><td>Validation</td><td>choosing settings and thresholds</td></tr>
<tr><td>Test</td><td>one honest final check</td></tr></table>
<p>If you keep tuning against the test set, it stops being a test. For data that changes over time, test on a later period than you trained on.</p>`,
  traps: [
    "Reporting accuracy alone on rare events.",
    "Choosing the threshold using the test set.",
    "Random splitting when the same customer appears in both training and test."
  ],
  sample: `
<p><b>Task:</b> flag support tickets that need same-day action. <b>Data:</b> 2,000 past tickets labelled by two senior agents (synthetic or approved data only). <b>Split:</b> train on January to September, test on October to December.</p>
<p><b>Metrics:</b> recall first (missing an urgent ticket is costly), precision second. <b>Baseline:</b> flag tickets containing “urgent” or “down”.</p>
<p><b>Stop rule:</b> if recall is below 90% or no better than the baseline, we do not ship. <b>Leakage check:</b> remove the “escalated by” field, which is filled in later.</p>`,
  rubric: ["There is a baseline.", "The stop number is written before any results.", "The split avoids seeing the future.", "You named at least one possible leak."]
};
