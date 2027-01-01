# DSLR Photo Coach

Learn a DSLR or mirrorless camera step by step, and practise on a camera that shows what each setting does.

- **Learn:** 15 lessons from holding the camera to the exposure triangle, metering, focus, lenses, white balance, composition, light and starting recipes, each with a short quiz.
- **Practice camera:** an APS-C body with a kit zoom, a 50 mm f/1.8 prime and a telephoto; Auto, P, A, S and M modes; tap to focus; camera meter, histogram and plain-language feedback. Eight drawn scenes (no photos).
- **Challenges:** 7 tasks checked on your shot (freeze a player, blur a background, sharp front to back, night handheld, light trails, backlit face).
- **Plan:** 12 weeks, each with lessons, a challenge and a real photo assignment.

The picture follows standard optics (`js/optics.js`): exposure value, thin-lens depth of field, motion blur, the 1/focal-length shake rule, stabilisation and ISO noise.

No login, no tracking, nothing uploaded. Progress is kept in this browser (localStorage).

| File | What it does |
|---|---|
| `js/optics.js`, `js/sim.js`, `js/coach.js` | Camera maths, scenes and renderer, the coach screen (shared with Phone Photo Coach; the copies must stay identical) |
| `js/camera.js` | Lenses, modes and what the camera does with your settings |
| `js/lessons.js`, `js/plan.js`, `js/challenges.js` | Content |
| `tests/validate.mjs` | `node tests/validate.mjs`: content links, the optics behave like a camera, every challenge solvable (solution passes) and a real test (trap and starting settings fail), shared files identical |
| `tests/smoke.html` | Opens the page and uses it: every scene draws, every challenge passes through the Check button, quiz, plan, no errors |
