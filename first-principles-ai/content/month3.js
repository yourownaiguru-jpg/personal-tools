/* Month 3: The maths and ML you actually need. */
window.COURSE.push({
  month: 3,
  title: "Maths intuition and machine learning basics",
  outcome: "You can explain how a model learns and judge whether its measured quality can be trusted.",
  lead: "Leadership habit for the month: whenever someone quotes a percentage, kindly ask “Out of how many, and compared with what?”",
  weeks: [
    {
      n: 9,
      title: "Probability and being wrong sensibly",
      why: "AI systems are right only some of the time. You need to reason about how often, and what that costs.",
      learn: `
<p>A <b>probability</b> is a number from 0 to 1 for how likely something is. Two ideas matter most here.</p>
<p><b>Base rates.</b> Suppose 1 transaction in 1,000 is fraud. A detector catches 99% of fraud and wrongly flags 1% of good transactions. In 100,000 transactions there are 100 frauds (99 caught) and 99,900 good ones (999 wrongly flagged). So of 1,098 flags, only 99 are fraud: about 9%. A “99% accurate” detector can still be wrong most times it raises an alarm.</p>
<p><b>Small samples mislead.</b> A prompt that works 5 out of 5 times has not been shown to work 100% of the time. If the true success rate were 80%, you would still see 5 out of 5 about one third of the time (0.8 to the power 5 = 0.33).</p>
<p><b>Chains multiply.</b> Ten steps that each succeed 95% of the time, independently, succeed together only about 60% of the time.</p>`,
      codeNote: "Check the claims above by simulation.",
      code: String.raw`import random

def five_of_five(true_rate, trials=100_000):
    wins = sum(all(random.random() < true_rate for _ in range(5)) for _ in range(trials))
    return wins / trials

print("80% prompt passes 5/5 this often:", round(five_of_five(0.8), 2))
print("10 steps at 95% each:", round(0.95 ** 10, 2))

tp, fp = 100 * 0.99, 99_900 * 0.01
print("share of fraud alerts that are real:", round(tp / (tp + fp), 3))`,
      practice: [
        "Redo the fraud example by hand with a fraud rate of 1 in 100. What happens to the share of real alerts?",
        "Find a percentage quoted at work or in the news. Write what you would need to know to trust it.",
        "How many 95% steps can you chain before success falls below 50%?"
      ],
      homework: "Explain the fraud example in your own words with your own numbers, in a table.",
      say: "Explain to a manager why “it worked in all five demos” is weak evidence.",
      check: [
        ["Why can an accurate detector raise mostly false alarms?", "When the event is rare, even a small false-positive rate on the huge normal group outnumbers the true detections."],
        ["Two independent steps at 90% each: overall success?", "81%."]
      ],
      links: [
        ["Seeing Theory: probability, visually", "https://seeing-theory.brown.edu/"],
        ["3Blue1Brown: Bayes theorem", "https://www.3blue1brown.com/lessons/bayes-theorem"]
      ]
    },
    {
      n: 10,
      title: "Vectors and similarity",
      why: "Search by meaning, recommendations and retrieval all rest on one idea: turn things into lists of numbers and compare them.",
      learn: `
<p>A <b>vector</b> is a list of numbers. Describe a film as [action, romance, comedy] and one film might be [9, 1, 3].</p>
<p>To compare two vectors, look at the <b>angle</b> between them. <b>Cosine similarity</b> is the dot product (multiply matching positions and add) divided by the two lengths. For lists with no negative numbers it runs from 0 (nothing shared) to 1 (same direction).</p>
<p>An <b>embedding</b> is a vector that a model has learned to produce, so that things used in similar ways end up close together. You usually cannot name what each position means, and you do not need to.</p>
<p>A limit to remember: “close” means similar according to how the model was trained. “The flight was cancelled” and “The flight was not cancelled” can sit very close although they mean opposite things.</p>`,
      codeNote: "Similarity from word counts. Crude on purpose, so you can see where it fails.",
      code: String.raw`import math
from collections import Counter

def vec(text):
    return Counter(text.lower().split())

def cosine(a, b):
    dot = sum(a[w] * b[w] for w in a)
    size = math.sqrt(sum(v*v for v in a.values())) * math.sqrt(sum(v*v for v in b.values()))
    return dot / size if size else 0.0

docs = ["how to reset my password",
        "password reset link not working",
        "refund status for cancelled order",
        "I forgot my login secret"]
query = vec("reset password")
for d in sorted(docs, key=lambda d: -cosine(query, vec(d))):
    print(round(cosine(query, vec(d)), 2), d)`,
      practice: [
        "Run it. Why does the last document score 0 although it means nearly the same thing?",
        "Compute one cosine similarity by hand for two 3-number vectors.",
        "Write three pairs of sentences that word counting would get badly wrong."
      ],
      homework: "A short note: where word matching beats meaning matching (think of order numbers and error codes).",
      say: "Explain embeddings with a map: what is “near”, and what the map leaves out.",
      check: [
        ["What does a cosine similarity of 1 mean?", "The two vectors point in the same direction."],
        ["When is exact word search better?", "For identifiers, codes, names and rare exact terms."]
      ],
      links: [
        ["3Blue1Brown: Essence of linear algebra (watch the first two)", "https://www.3blue1brown.com/topics/linear-algebra"],
        ["Google ML Crash Course: Embeddings", "https://developers.google.com/machine-learning/crash-course/embeddings"]
      ]
    },
    {
      n: 11,
      title: "How a model learns",
      why: "“Training” sounds magical. It is guess, measure the error, adjust, repeat.",
      learn: `
<p>A <b>model</b> is a function with adjustable numbers called <b>parameters</b>. <b>Training</b> finds values that make the error small on examples.</p>
<ol>
<li>Guess with the current parameters.</li>
<li>Measure the error with a <b>loss function</b>.</li>
<li>Work out which direction to move each parameter to reduce the error (the <b>gradient</b>).</li>
<li>Take a small step. The step size is the <b>learning rate</b>.</li>
</ol>
<p>Picture walking downhill in fog: you cannot see the valley, but you can feel the slope under your feet. Too large a step and you jump across the valley; too small and you never arrive.</p>
<p>A large language model does the same loop with billions of parameters. The model does not store a rulebook someone wrote; its behaviour comes from the data and this adjustment. That is why data quality shapes behaviour so strongly.</p>`,
      codeNote: "Gradient descent from scratch: learn the price of an auto ride.",
      code: String.raw`# True rule we pretend not to know: fare = 30 + 15 * km
data = [(km, 30 + 15 * km) for km in range(1, 11)]
base, per_km, lr = 0.0, 0.0, 0.02

for step in range(3001):
    g_base = g_km = loss = 0.0
    for km, fare in data:
        err = (base + per_km * km) - fare
        loss += err * err
        g_base += 2 * err
        g_km += 2 * err * km
    base -= lr * g_base / len(data)
    per_km -= lr * g_km / len(data)
    if step % 500 == 0:
        print(f"step {step:4d} base={base:6.2f} per_km={per_km:6.2f} loss={loss/len(data):.4f}")`,
      practice: [
        "Run it. Then set lr = 0.05 and describe what happens.",
        "Add one wrong data point (for example a 2 km ride costing 500). How do the learned values change?",
        "Write the loop in your own words without looking."
      ],
      homework: "A one-page explanation of gradient descent with one drawing, written for your past self.",
      say: "Teach the fog-and-hill picture, then say what “parameters” are in the auto-fare model.",
      check: [
        ["What happens if the learning rate is too high?", "Updates overshoot and the loss can grow instead of shrinking."],
        ["Why can one bad data point matter?", "Training reduces error on whatever it is given, including mistakes."]
      ],
      links: [
        ["3Blue1Brown: Neural networks series", "https://www.3blue1brown.com/topics/neural-networks"],
        ["Google ML Crash Course: Linear regression and gradient descent", "https://developers.google.com/machine-learning/crash-course/linear-regression"]
      ]
    },
    {
      n: 12,
      title: "Judging a model honestly",
      why: "Evaluation is where engineers from any background can stand out. Many teams ship AI without measuring it.",
      learn: `
<p><b>Keep test data separate.</b> A model judged on examples it trained on is like a student given the exam paper in advance. <b>Overfitting</b> means doing well on seen data and badly on new data.</p>
<p><b>Leakage</b> is when information that would not exist at prediction time slips into training. Predicting loan default using a field filled in by the collections team looks brilliant and is useless.</p>
<p>For yes/no tasks:</p>
<ul>
<li><b>Precision</b>: of those flagged, how many were right?</li>
<li><b>Recall</b>: of those that should be flagged, how many did we catch?</li>
</ul>
<p>You usually trade one for the other. Which matters more is a business decision about the cost of each mistake, so ask for it. And always compare with a <b>baseline</b>: the simplest thing, such as “always say no”. If fraud is 0.1%, always saying “not fraud” is 99.9% accurate and catches nothing.</p>`,
      codeNote: "Move the threshold and watch precision and recall trade places.",
      code: String.raw`# (model score, truly spam?)
rows = [(.95,1),(.90,1),(.85,0),(.80,1),(.70,1),(.60,0),(.55,1),(.40,0),(.30,0),(.20,1),(.10,0),(.05,0)]

for t in (0.9, 0.7, 0.5, 0.15):
    tp = sum(1 for s, y in rows if s >= t and y)
    fp = sum(1 for s, y in rows if s >= t and not y)
    fn = sum(1 for s, y in rows if s < t and y)
    precision = tp / (tp + fp) if tp + fp else 0
    print(f"threshold {t:.2f}: precision {precision:.2f}  recall {tp/(tp+fn):.2f}")`,
      practice: [
        "Run it and choose a threshold for (a) a spam filter and (b) a cancer screening. Justify both.",
        "For an AI feature idea, name the baseline it must beat.",
        "Describe one way leakage could happen with data in your domain."
      ],
      homework: "<b>Month 3 checkpoint:</b> an evaluation plan on one page: task, data, split, metrics, baseline, and the number that would make you stop.",
      say: "Convince a sceptical stakeholder that accuracy alone is the wrong measure for your case.",
      check: [
        ["Which metric matters more when missing a case is very costly?", "Recall."],
        ["What is a baseline for?", "To show whether the model is better than a trivial or existing approach."]
      ],
      links: [
        ["Google ML Crash Course: Classification metrics", "https://developers.google.com/machine-learning/crash-course/classification"],
        ["Google: Rules of Machine Learning", "https://developers.google.com/machine-learning/guides/rules-of-ml"]
      ]
    }
  ]
});
