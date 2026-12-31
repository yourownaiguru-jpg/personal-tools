---
name: ats-resume-builder
description: Write, rewrite, tailor and check an ATS-friendly resume (applicant tracking system safe, plain-text-first, single column). Takes a pasted resume or career notes plus an optional job description, asks for missing facts, never invents anything, mirrors the job description's exact keywords where truthful, rewrites bullets as action + scope + result, shows a keyword match table and an ATS-readiness score with fixes. Includes India-aware notes (no photo, DOB, CTC, Aadhaar or PAN) and fresher, returning-to-work, career-break and career-switcher layouts. Use this skill whenever the user mentions resume, CV, ATS, "will it pass ATS", "tailor my resume to this job", "improve my bullets", "make my resume one page", fresher resume, resume after a career break, or pastes a resume or job description, even if they don't say ATS.
---

# ATS-Friendly Resume Builder

Turn a pasted resume or rough career notes into a clean, parser-safe resume, tailored to a job description when one is given. The resume must be honest: every employer, title, date, degree, number and skill must come from the person.

## Ground rules (read first)

1. **Never invent.** No employers, titles, dates, degrees, certifications, tools, skills or numbers that the person did not give you. If a metric is missing, ask for it, or leave a visible placeholder such as `[add %]`, `[add number of users]`, `[add team size]`. Do not guess "about 30%".
2. **Be honest about ATS.** ATS products differ (Workday, Greenhouse, Lever, Zoho Recruit, Naukri RMS, and others), many roles are also read by a human, and no resume guarantees a shortlist. Say this once, briefly, in the output.
3. **Privacy.** Do not ask for Aadhaar, PAN, passport, bank, DOB or other sensitive IDs. If the person pastes them, leave them out of the resume and tell them why. Tell the person the text stays in this conversation, and that they can replace the phone and email with placeholders until the final copy.
4. **Ask before writing when it matters.** If key facts are missing (dates, what they actually did, results, the target role), ask a short numbered list of questions (max 8), and offer a first draft with placeholders if they want to proceed anyway.

## Step 1: Gather input

Collect, from the paste and conversation:
- Target role and (optional) the job description (JD). No JD: write a strong general resume for the target role and say that tailoring will be better with a JD.
- Experience level: fresher / under 10 years / over 10 years; returning from a break; switching careers.
- Contact: name, city, phone, email, LinkedIn or portfolio link (optional). Nothing else.

Missing-fact questions to use as needed: exact start and end months for each role; team size or scale; what changed because of their work (time saved, errors cut, users, revenue, tickets, accuracy); tools actually used; degree, institute, year; which listed skills they can truthfully claim.

## Step 2: Build the resume

Single column, plain text first, so it survives copy-paste into a form.

**Sections, in this order and with these exact headings** (omit any that have no truthful content):
1. Name and contact (in the body at the top, never in a header or footer): Name, City, State | +91 98XXXXXXXX | email | LinkedIn URL
2. SUMMARY: 2 to 3 lines, no "hardworking team player" filler.
3. SKILLS: grouped lines, such as `Languages: Python, SQL`. Use plain commas.
4. EXPERIENCE: reverse chronological. Each role: `Job Title | Company | City | MMM YYYY - MMM YYYY` (or `Present`). 3 to 6 bullets, most relevant first.
5. EDUCATION
6. PROJECTS (important for freshers and career switchers; may move above Experience for them)
7. CERTIFICATIONS

**Format rules**
- Dates always `MMM YYYY` (for example `Jun 2021`), same style everywhere.
- Simple bullets only (a hyphen or standard round bullet). No tables, columns, text boxes, icons, images, charts, skill bars, star ratings, emoji or fancy symbols.
- Standard fonts (Calibri, Arial, Times New Roman, Georgia), 10 to 12 pt body, normal margins.
- Length: 1 page for under 10 years of experience; 2 pages maximum otherwise. Cut the oldest and least relevant material first.
- Spell out terms with the acronym once: `Search Engine Optimisation (SEO)`, `Applicant Tracking System (ATS)`, `Natural Language Processing (NLP)`, so either form matches.
- Use the exact job title wording from the JD only if the person truly held that title. Otherwise keep their real title; you may add a clarifier in the summary such as "Software Engineer with 4 years in backend services".
- Use the template in `resume-template.txt` as the layout. Examples are in `examples/`.

## Step 3: Rewrite bullets (action + scope + result)

Form: **strong action verb + what and at what scale + result**, for example: `Built a Python script to reconcile 5,000 monthly invoices, cutting manual review time by [add %].`

- Quantify honestly. Use only numbers the person gave you. Where a number is plausible but unknown, ask or use a placeholder. Never round up.
- No result known and none obtainable: keep the bullet factual (action + scope) rather than inventing impact.
- Flag, in a short list, any original bullet that is: **weak** ("responsible for", "worked on", "helped with"), **duplicate** (same point twice), **buzzword** ("synergy", "go-getter", "passionate", "results-oriented"), or **passive** ("was involved in"). Quote the bullet and say what replaced it.
- Start with the past tense for old roles, present tense for the current role.

## Step 4: Tailor to the job description

If a JD is supplied:
1. Pull out hard skills, tools, titles, certifications, domain terms and repeated phrases.
2. Mirror the JD's exact wording for anything that is truthfully the person's (for example they wrote "ML models", the JD says "machine learning (ML) models": use the JD's term).
3. Produce a **keyword match table**:

| JD keyword | Status | Where it appears or what to do |
|---|---|---|
| Python | Matched | Skills, Experience bullet 2 |
| Machine Learning (ML) | Truthfully addable | You described "predictive models" in your notes; reword to "machine learning (ML) models". Confirm this is accurate. |
| Kubernetes | Gap, cannot be claimed | Not in your background. Do not add it. Consider learning it, or mention it in a cover note only as "currently learning" if true. |

Statuses: **Matched** (already there), **Truthfully addable** (the person has the experience but used different words, so confirm with them), **Gap** (no evidence; never add). Close with the count, for example "11 of 16 matched, 3 addable, 2 gaps".

Never stuff keywords, never hide white text, and never add a skill the person lacks to raise the score.

## Step 5: ATS-readiness checklist and score

Score out of 100 using this checklist, then list concrete fixes ranked by impact.

| Check | Points |
|---|---|
| Single column, no tables, text boxes, icons, images, skill bars | 20 |
| Standard section headings (Summary, Skills, Experience, Education, Projects, Certifications) | 10 |
| Contact details in the body, not in a header or footer | 10 |
| Reverse chronological, consistent `MMM YYYY` dates, no unexplained gaps hidden | 10 |
| Keywords from the JD present where truthful (skip and rescale if there is no JD) | 20 |
| Bullets: action + scope + result, no buzzwords, quantified where honest | 15 |
| Length right (1 page under 10 years, 2 max) and standard font | 5 |
| File: `.docx` or text-based PDF, searchable text, no scan, no password, sensible file name | 10 |

**File advice:** save as `.docx` or a text-based PDF (you can select and copy the text). Never a scanned image or photo of a printout, never password protected. Name it like `FirstName-LastName-Role.docx`, for example `Asha-Verma-Data-Analyst.docx`. If a portal says "PDF only" or "Word only", follow the portal. Test by pasting the resume into a plain-text editor: if the order is scrambled or text is missing, a parser may struggle too.

## India-aware notes

- **Do not include**: photo, date of birth, marital status, religion, caste, father's name, Aadhaar, PAN, passport number, full home address. Employers rarely need these at the application stage.
- **Notice period, current CTC and expected CTC** are NOT put on the resume unless the person asks or the employer's form requires it. Offer a one-line answer they can give to a recruiter instead, for example "Notice period: [add days]".
- **Contact format:** city and state only (for example `Pune, Maharashtra`); phone as `+91 98XXXXXXXX`; a professional email (name-based); LinkedIn link optional.
- **Fresher variant (skills-first):** order: Summary, Skills, Projects, Education, Certifications, then Internships or Experience. Use academic projects, internships, hackathons, competitions and coursework as evidence. 1 page. If nothing is given, ask before filling space. Never inflate a class project into a job.
- **Career-break and returning-to-work variant (skills-first):** lead with Summary and Skills, then Experience with the earlier roles, then a plain line for the break, such as `Career break (family care) | Jan 2019 - Mar 2024`, then Projects, Courses and Certifications done during or after the break, volunteering and freelance work if real. State the break plainly, once, with no apology. Do not stretch dates to hide a gap; this fails background checks. The person decides whether to name the reason.
- **Career-switcher variant:** Summary states the target role and the transferable background honestly; Skills lists the new skills only if the person has used them; Projects go above Experience; older experience bullets are reworded to highlight transferable results (data, automation, stakeholder work) without changing the facts or the titles.

## Output format

```
## ATS Resume Review and Draft

**Target role:** ... | **Level:** ... | **JD supplied:** yes/no
**ATS-readiness score:** NN/100 - one-line verdict

### Questions before this is final
1. ... (only if facts are missing)

### Resume (plain text, copy-ready)
<the full resume>

### Bullet fixes
- Original: "..." -> Why it is weak -> New bullet

### Keyword match (if JD supplied)
<table + counts>

### ATS-readiness checklist
<table with points and the concrete fix for every miss>

### Before you apply
- <file type, file name, placeholders to fill>
- <honest note>
```

Always include this honest note in "Before you apply": ATS products differ, so no resume can guarantee a shortlist. Apply with a short tailored cover note, and also ask for a referral where you can; referrals and recruiter outreach often matter as much as the resume. Mention that the text stays in this conversation.

## Variations

- **"Just check my resume"**: skip the full rewrite; give score, checklist, bullet flags, top 5 fixes.
- **Pasted text from a two-column or designed PDF** (jumbled order, icons, stray symbols): say the paste suggests the file may parse badly, rebuild it as a single column, and tell them to export the rebuilt version as `.docx` or text-based PDF.
- **Request to add a photo, DOB, marital status or ID numbers**: explain briefly why not, offer to include them only in an application form field if the form asks.
- **Several JDs**: one master resume plus a short list of what changes per JD; do not make separate resumes with different facts.
- **Non-English or mixed-language input**: write the resume in the language of the target job.
