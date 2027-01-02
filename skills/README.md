# Skills

Ready-made **AI skills** you can download and use with Claude (and other AI assistants).

A skill is a folder with one main file, `SKILL.md`. The top of the file has a name and a description;
the assistant reads the description to decide when the skill fits your request, then follows the steps
written below it. Instead of building a separate AI agent for every job, you teach one assistant a new
skill — the idea behind Anthropic's push to "build skills, not agents".

| Skill | What it does | Download |
|---|---|---|
| [`email-10cs-review/`](./email-10cs-review) | Reviews any draft email against the 10 C's of communication (Clear, Concise, Concrete, Correct, Coherent, Complete, Courteous, Considerate, Credible, Compelling), scores each out of 5, lists the top 3 fixes and returns a rewritten draft. Never invents facts: missing details become placeholders like `[date]`. | [ZIP](./email-10cs-review.zip) |
| [`ats-resume-builder/`](./ats-resume-builder) | Turns a pasted resume or career notes (plus an optional job description) into a single-column, ATS-friendly resume. Mirrors job-description keywords only where they are truthfully yours, shows a keyword match table and an ATS-readiness score, and rewrites bullets as action + scope + result. Never invents employers, dates, degrees or numbers: missing metrics become placeholders like `[add %]`. Includes India-aware notes and fresher, returning-to-work and career-switcher layouts. | [ZIP](./ats-resume-builder.zip) |
| [`3d-shorts-animator/`](./3d-shorts-animator) | Makes 1080x1920 animated videos with Remotion and three.js. Story mode: drawn characters in a 3D world. Sports mode: a true 3D figure for technique and quiz reels. Includes a small starter project and a list of the GitHub libraries used. Needs a computer with Node.js 18+ and an assistant that can run commands, such as Claude Code. | [ZIP](./3d-shorts-animator.zip) |

## How to install a skill

### Claude Code (terminal)
Copy the skill folder into your personal skills folder, then start Claude Code:

```sh
git clone --depth 1 https://github.com/yourownaiguru-jpg/personal-tools.git
mkdir -p ~/.claude/skills
cp -R personal-tools/skills/email-10cs-review ~/.claude/skills/
```

Then just ask, for example *"Can you check this email before I send it?"*, or type `/email-10cs-review`.

To install the resume skill the same way, copy `personal-tools/skills/ats-resume-builder` instead, then ask, for
example, *"Make my resume ATS-friendly for this job description"*, or type `/ats-resume-builder`.
For animated videos, copy `personal-tools/skills/3d-shorts-animator` and ask, for example, *"Make a 20-second short about a
crow who finds a vadai"*. Its starter downloads npm packages and a headless browser the first time.
If it doesn't show up, run `/reload-skills`. To share it with a team instead, put the folder in your
project's `.claude/skills/` and commit it.

### Claude app (claude.ai, desktop, mobile)
Download the skill's ZIP above, then add it as a custom skill where the app lists your Skills
(in Settings). Skills may need to be switched on for your plan or organisation.

### ChatGPT and other assistants
Skills started at Anthropic and are now an open format that other AI tools are adopting, but support
differs from tool to tool. If your assistant has no Skills feature, open `SKILL.md`, copy everything
below the second `---` line, and paste it into the assistant's custom instructions, a project's
instructions, or a custom GPT's instructions.

## Safety
Only install skills from sources you trust, and read `SKILL.md` before you install it — a skill tells
your assistant what to do. The email and resume skills contain plain instructions only. `3d-shorts-animator` also
includes a starter project: code that runs on your computer and installs npm packages.

## Tests
The email and resume skills each have an `evals/` folder with the example prompts and grading checks used while building it
with Claude's skill-creator. The example emails and resumes are fictional.
