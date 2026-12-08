/* Month 4: Language models and building with them. */
window.COURSE.push({
  month: 4,
  title: "Language models and building with them",
  outcome: "You have built a small question-answering tool over your own documents and measured how often it is right.",
  lead: "Leadership habit for the month: teach one thing you learned to your team in 10 minutes.",
  weeks: [
    {
      n: 13,
      title: "How a language model works",
      why: "Knowing the mechanism tells you what to expect: fluency, and sometimes confident mistakes.",
      learn: `
<p>A large language model repeatedly predicts the next <b>token</b> (a word or piece of a word) from the tokens so far. It picks one, adds it, and predicts again.</p>
<ul>
<li><b>Pre-training</b> on very large amounts of text teaches patterns of language and much about the world.</li>
<li><b>Further training</b> shapes it to follow instructions and behave helpfully.</li>
<li><b>Context window</b> is what it can read for this request. By default it does not learn from your conversation.</li>
<li><b>Temperature</b> controls how adventurous the choice of next token is.</li>
</ul>
<p>The <b>transformer</b> design lets each token take information from other tokens (<b>attention</b>), so “it” can be linked to the thing it refers to.</p>
<p>A model can state false things fluently, because it is trained to produce likely and helpful text, which is not the same as checked truth. Design so that important claims can be verified.</p>`,
      codeNote: "A tiny next-word predictor. Real models are vastly more capable, but the generate-one-then-repeat loop is the same shape.",
      code: String.raw`import random
from collections import defaultdict

text = """the server is slow . the server is down . the database is slow .
the team is on call . the team fixed the server . the database is fine ."""
words = text.split()
following = defaultdict(list)
for a, b in zip(words, words[1:]):
    following[a].append(b)

for _ in range(5):
    w, out = "the", ["the"]
    while w != "." and len(out) < 15:
        w = random.choice(following[w])
        out.append(w)
    print(" ".join(out))`,
      practice: [
        "Run it. Find a generated sentence that is grammatical but was never in the text. Is it true?",
        "Ask any AI assistant about something very specific to your college or town. Check each claim.",
        "Write down three tasks you would trust a model with and three you would not, with reasons."
      ],
      homework: "300 words: “Why do language models sometimes make things up?” using only ideas you can explain.",
      say: "Explain next-token prediction to a family member.",
      check: [
        ["Does the model learn permanently from your chat?", "Not by default. It reads the context for that request; any retention is a feature of the product around it."],
        ["What does higher temperature do?", "Makes less likely tokens more often chosen, so output varies more."]
      ],
      links: [
        ["3Blue1Brown: Large language models explained briefly", "https://www.3blue1brown.com/lessons/mini-llm"],
        ["Andrej Karpathy: Neural Networks, Zero to Hero (optional, deep)", "https://karpathy.ai/zero-to-hero.html"],
        ["Hugging Face LLM course", "https://huggingface.co/learn/llm-course"]
      ]
    },
    {
      n: 14,
      title: "Prompting as writing a specification",
      why: "A good prompt is a good brief to a capable new colleague. This is where clear thinking pays immediately.",
      learn: `
<p>Include what a smart newcomer would need:</p>
<ul>
<li><b>Purpose</b>: why the task exists and who reads the result.</li>
<li><b>Input</b>, clearly separated from instructions.</li>
<li><b>What good looks like</b>, with an example or two.</li>
<li><b>Edge cases</b>: what to do when information is missing. Allow “I don't know”.</li>
<li><b>Output format</b>, so code can read it.</li>
</ul>
<p>Then <b>never trust the format blindly</b>. Parse the output, validate it, and decide what happens when it is wrong. Treat the model like any external service from Month 2.</p>
<p>Change one thing at a time and re-test on the same set of inputs. Otherwise you are guessing.</p>
<p>To run a model from code for free, you can install <b>Ollama</b> and run a small open model on your own laptop, or use a free tier from a provider. Never paste company or customer data into a tool your employer has not approved.</p>`,
      codeNote: "Validate model output. Paste in real model replies and try to break it.",
      code: String.raw`import json

ALLOWED = {"billing", "login", "delivery", "other"}

def parse_ticket(reply: str):
    try:
        data = json.loads(reply)
        category, confidence = data["category"], float(data["confidence"])
    except (ValueError, KeyError, TypeError):
        return {"category": "needs_human", "reason": "unreadable reply"}
    if category not in ALLOWED or not 0 <= confidence <= 1:
        return {"category": "needs_human", "reason": "invalid values"}
    return {"category": category, "confidence": confidence}

for reply in ['{"category":"login","confidence":0.9}',
              'Sure! The category is login.',
              '{"category":"refunds","confidence":0.8}']:
    print(parse_ticket(reply))`,
      practice: [
        "Write 10 sample support tickets, including two confusing ones. Label the right category yourself first.",
        "Write a prompt that classifies them as JSON. Run all 10 and count correct answers. (To call a model from code, use the <code>ask()</code> function in <a href=\"#/setup\">Before you start</a>, step 5, and pass each reply to <code>parse_ticket()</code>.)",
        "Improve the prompt once. Re-run all 10, not only the failures."
      ],
      homework: "Both prompt versions, the score of each, and the reason for the change.",
      say: "Explain your prompt as if briefing a new joiner. Anything you had to add aloud belongs in the prompt.",
      check: [
        ["Why re-run all examples after a change?", "A fix for one case can break others."],
        ["What should code do with an unreadable reply?", "Handle it safely, for example retry or send to a person."]
      ],
      links: [
        ["Anthropic: Prompt engineering overview", "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview"],
        ["Ollama: run open models locally", "https://ollama.com/"]
      ]
    },
    {
      n: 15,
      title: "Retrieval: answering from your own documents",
      why: "Retrieval-augmented generation (RAG) is one of the most common patterns in company AI projects.",
      learn: `
<p>The model does not know your internal documents. So: <b>find</b> the relevant passages, <b>put</b> them in the context, and <b>ask</b> the model to answer only from them and say where each point came from.</p>
<ol>
<li>Split documents into passages (<b>chunks</b>) that make sense on their own.</li>
<li>Index them: keywords, embeddings, or both (<b>hybrid</b> search).</li>
<li>Retrieve the top few for each question.</li>
<li>Generate an answer with sources, or say it was not found.</li>
</ol>
<p>When an answer is wrong, find <b>which half failed</b>. Was the right passage retrieved? If not, fix search. If it was, fix the prompt or model choice. This is first-principles debugging.</p>
<p>Do not forget permissions: retrieval must never show a user a document they are not allowed to read.</p>`,
      codeNote: "The retrieval half, with a prompt ready to paste into any model.",
      code: String.raw`import math
from collections import Counter

chunks = {
 "leave-policy": "Employees get 18 days of earned leave each year. Unused leave up to 30 days carries forward.",
 "wfh-policy":   "Work from home needs manager approval and is limited to two days a week.",
 "travel":       "Travel claims must be filed within 15 days with original bills.",
}
STOP = {"the","a","an","is","are","of","to","do","i","how","many","my","get","with","be","can"}

def words(t):
    return [w.strip(".,?").lower() for w in t.split() if w.strip(".,?").lower() not in STOP]

df = Counter(w for t in chunks.values() for w in set(words(t)))

def score(q, t):
    c = Counter(words(t))
    return sum(c[w] * math.log(1 + len(chunks) / df[w]) for w in set(words(q)) if w in c)

q = "How many days of leave carry forward?"
best = sorted(chunks, key=lambda k: -score(q, chunks[k]))[:2]
context = "\n".join(f"[{k}] {chunks[k]}" for k in best)
print(f"Answer only from the sources and cite them. If absent, say 'not found'.\n\n{context}\n\nQuestion: {q}")`,
      practice: [
        "Replace the chunks with 10 to 20 passages from public or personal documents (not company data).",
        "Ask 10 questions. For each, record whether the right passage came back.",
        "Paste the prompt into a model and check whether it stays within the sources."
      ],
      homework: "A table of 10 questions: right passage retrieved (yes/no), answer correct (yes/no), and the cause of each failure.",
      say: "Explain RAG with an open-book exam, including what happens when you open the wrong page.",
      check: [
        ["The answer is wrong but the right passage was retrieved. Where do you look?", "At the generation step: prompt, context ordering or model."],
        ["Why does access control matter in RAG?", "Retrieved text is shown to the user through the answer, so restricted documents could leak."]
      ],
      links: [
        ["Anthropic: Contextual Retrieval", "https://www.anthropic.com/engineering/contextual-retrieval"],
        ["Hugging Face cookbook: RAG examples", "https://huggingface.co/learn/cookbook/index"]
      ]
    },
    {
      n: 16,
      title: "Evals: measuring an AI feature",
      why: "“It looks good” is not a release criterion. Being the person who can measure quality is a strong position.",
      learn: `
<p>An <b>eval</b> is a repeatable test for AI behaviour.</p>
<ul>
<li>Build a <b>golden set</b>: real questions with what a correct answer must contain. Include hard cases and questions that have no answer.</li>
<li>Score with code where you can (exact value present, valid format) and with human judgement where you must. A model can help grade, but check the grader against your own labels first.</li>
<li>Do <b>error analysis</b>: read failures, group them by cause, count the groups, fix the biggest first.</li>
<li>Run the eval after every change, like a regression test.</li>
</ul>
<p>Twenty carefully chosen cases that you actually read teach more than a thousand you never look at. Grow the set from real failures.</p>`,
      codeNote: "A minimal eval harness. Replace answer() with your own system. The third case fails on purpose: the system invented an allowance instead of saying “not found”. That is the kind of failure evals exist to catch.",
      code: String.raw`def answer(question):          # replace with your real system
    canned = {"leave carry forward": "Up to 30 days carry forward. [leave-policy]",
              "wfh days": "Two days a week. [wfh-policy]",
              "gym allowance": "You get 5000 rupees."}
    return canned.get(question, "not found")

golden = [("leave carry forward", "30"),
          ("wfh days", "two"),
          ("gym allowance", "not found")]

passed = 0
for q, must in golden:
    out = answer(q)
    ok = must.lower() in out.lower()
    passed += ok
    print("PASS" if ok else "FAIL", "|", q, "->", out)
print(f"{passed}/{len(golden)}")`,
      practice: [
        "Create a golden set of 20 cases for your retrieval tool, including 4 with no answer.",
        "Run it, then group failures by cause.",
        "Fix the largest group and run again."
      ],
      homework: "<b>Month 4 checkpoint:</b> publish your tool and eval to a Git repository with a README stating the score and the known failures.",
      say: "Report your results in 3 minutes: score, biggest failure type, what you would do next.",
      check: [
        ["Why include questions with no answer?", "To check the system says so and does not invent one."],
        ["What comes after running the eval?", "Reading and grouping the failures."]
      ],
      links: [
        ["Hamel Husain: Your AI product needs evals", "https://hamel.dev/blog/posts/evals/"],
        ["Anthropic: Define success criteria and build evaluations", "https://platform.claude.com/docs/en/test-and-evaluate/develop-tests"]
      ]
    }
  ]
});
