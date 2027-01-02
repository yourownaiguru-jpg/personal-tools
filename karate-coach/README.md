# Karate Coach

**[Open the tool](https://yourownaiguru-jpg.github.io/personal-tools/karate-coach/)**

A free, year-long karate plan for parents coaching children (assumed right-handed; a left-handed child just mirrors it) at home, in an apartment block or on a society ground. No login, no ads, no tracking: everything runs in the browser, and progress is saved only on that device.

- **52 weeks, two 60-minute sessions a week** (104 sessions). Session A leans to technique, stances and forms; session B to partner and pad drills, conditioning and games. A "36-minute plan" switch shortens any session.
- **Three levels** that map loosely to belt stages (Beginner weeks 1-13, Intermediate 14-39, Advanced 40-52). The plan does not grade; the four check-ups (weeks 13, 26, 39, 52) are home self-assessments. The kid in the 3D stage wears a belt that changes colour with the level.
- **85 drills** with how-to, coaching words, common mistakes and easier (6-8) and harder (9+) versions: etiquette, stances, punches, blocks, kicks, kata, light partner drills, pad and shield work, games, fitness, cool-down.
- **22 animated 3D lessons** with exact footwork: numbered blue (right) and orange (left) footprints, knee-over-toe plumb lines, side, behind and top cameras. Front, horse and back stance, reverse and stepping punch, the four blocks, front, roundhouse and side kick, a Heian-style kata walk with its path, controlled partner drill, kick-shield and focus-mitt work, counting in Japanese, warm-up, stretching, small-space and outdoor set-up, and safety.
- **Safety first**: no sparring, no head contact, no choking, joint locks or throws, no board breaking, belt-height kicks, gentle flexibility, concussion rule, hedged with "check your club or federation".

## How it works

Plain static files, no build step. `vendor/three.min.js` (three.js r128) is bundled; no network calls, strict Content-Security-Policy.

| File | What it is |
|---|---|
| `index.html`, `style.css` | Page and styles |
| `js/app.js` | Tabs, plan, session runner, progress (localStorage `karate-coach.v1`) |
| `js/viewer.js` | 3D stage: lesson playback, camera, marks, footprints, ceiling cut-away for the top view |
| `js/rig.js`, `js/poses.js` | The kid model (gi, belt, fists, bare feet), posed by ankle targets with a knee solver and a pelvis yaw; the named poses |
| `js/world.js`, `js/scenery.js`, `js/fx.js` | Dojo, courtyard and living room, props, and the cinematic look |
| `js/lessons.js`, `js/lessons2.js`, `js/lessonkit.js` | The 3D lessons and helpers that plant feet exactly on footprints |
| `js/moves.js` | Repeating warm-up and stretch moves (jumping jacks, lunges...) as functions of time, checked by `node tests/moves.mjs` |
| `js/reps.js` | Plays a move at real speed, slowly with cues, then with a rep counter; replays a technique slowly, then at real speed (`again` in a lesson) |
| `js/motion.js` | Real jumps (bend, push off, air time, soft landing), movements that pass through set moments, and feet that step instead of sliding |
| `js/closeup.js` | The live close-up of the fist or palm in the corner of the picture (`hand` in a lesson step) |
| `js/hand.js` | The hand: one skin over finger bones, with poses, fists, and fingers that close on what they hold |
| `js/handdata.js` | The shape of that skin. Made by `tools/handgen.mjs` in the badminton coach; do not edit |
| `js/drills.js`, `js/curriculum.js`, `js/rules.js` | Drills, the 52-week plan, rules, set-up and safety |
| `tests/validate.mjs`, `tests/smoke.html`, `tests/lab.html` | Content checks, browser smoke test, pose/lesson contact sheets |

`js/footlook.js` draws the feet: blue = right, orange = left, prints that are the shape of a real right or left sole with their name on it (R1, L2). `js/footwork.js` plans the steps. A lesson step can say `foot: { f: 'R', n: 1, say: 'small step' }` (or a list, in order; `still: true` for a foot that stays, `f: 'B'` for both, `off: true` for the foot that pushes off in a jump): the named foot moves, the other one stays exactly where it was, and the caption, the print and the feet close-up follow. `walk: { legs: [...] }` plays a whole trip out and home: slowly with a stop at each landing, at half speed, then at real speed. `tests/feet.mjs` checks that the foot named in the text, the order of the plan and the foot that lands are the same.

General coaching guidance, not medical advice. Karate rules, kids' formats and gradings differ between federations and clubs.
