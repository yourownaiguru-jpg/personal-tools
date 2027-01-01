# Phone Photo Coach

Better photos with the phone you already have, with a practice phone camera that shows what each choice does.

- **Learn:** 12 lessons: steady hands, tap to focus and brightness, grid and level, lenses and digital zoom, light, portrait mode, HDR, night mode, moving subjects, editing, Pro mode and RAW, sharing safely. Each with a short quiz.
- **Practice phone:** 1×, 2×, 3× and digital zoom to 10×; Photo, Portrait, Night and Action modes; HDR, grid and a tilt slider; tap to focus and meter; the phone picks shutter and ISO itself, as a real phone does.
- **Challenges:** 7 tasks checked on your shot (portrait blur, backlit face with HDR, no digital zoom, night without grain, straight horizon, flattering portrait lens, freeze movement indoors).
- **Plan:** 8 weeks, each with lessons, a challenge and a real photo assignment.

No login, no tracking, nothing uploaded; the practice camera uses drawn scenes, not photos. Progress is kept in this browser (localStorage).

| File | What it does |
|---|---|
| `js/optics.js`, `js/sim.js`, `js/coach.js` | Shared with DSLR Photo Coach (keep identical) |
| `js/phone.js` | Lenses, auto exposure, night mode stacking, action mode, portrait mode |
| `tests/validate.mjs` | `node tests/validate.mjs`: content links, phone behaviour, every challenge solvable and a real test |
| `tests/smoke.html` | Opens the page and uses it end to end |
