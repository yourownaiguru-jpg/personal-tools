# Football Coach

**[Open the tool](https://yourownaiguru-jpg.github.io/personal-tools/football-coach/)**

A free, year-long football (soccer) plan for parents coaching children (assumed right-footed; a left-footed child just mirrors it) at home, in an apartment block, a society ground or a small park. No login, no ads, no tracking: everything runs in the browser, and progress is saved only on that device.

- **52 weeks, two 60-minute sessions a week** (104 sessions). Session A leans to technique and ball skills; session B to tactics and games. A "36-minute plan" switch shortens any session.
- **Three levels**: Beginner (weeks 1–13), Intermediate (14–39), Advanced (40–52). "Start at your level" jumps to the right week. Every drill also has an *easier (ages 6–8)* and a *harder (9+)* version.
- **141 drills** with how-to, coaching words and common mistakes: warm-up, ball mastery, dribbling, passing, receiving, shooting, turning, 1v1, defending, throw-ins, goalkeeping, small-sided games, shape and positions, set pieces, rules and fitness. Four check-ups (weeks 13, 26, 39, 52). 26 footwork, balance, leg-strength and agility drills use "step 1, step 2, bend your knees" language. Several drills are for small spaces (wall passes, a 3 m square, soft balls).
- **Rules in plain words** (IFAB Laws of the Game): pitch, kick-off and goals, throw-in, corner and goal kick, fouls and cards, penalties, offside (simplified, for about 10+), and kid formats (3v3, 5v5, 7v7) side by side. **No heading practice for under-12s** is called out in the rules and the safety guide.
- **24 animated 3D lessons** with rounder, friendlier cartoon children whose feet visibly step (numbered footprints: blue = right foot, orange = left foot) and a rolling or flying ball with a trail: the pitch, ready position and first steps, ladder footwork, ball mastery, dribbling, passing, receiving, shooting, turning, beating a defender, defending, throw-in, goalkeeping and distribution, small-sided games, positions and shape, set pieces, restarts, fouls and cards, offside, warm-up, parent feeding, small-space set-up and safety. Guided, behind, side and top cameras; drag to look around.
- **Session timer** with beeps, a printable week, and a set-up and safety guide.

## How it works

Plain static files, no build step. `vendor/three.min.js` (three.js r128) is bundled; there are no network calls and a strict Content-Security-Policy.

| File | What it is |
|---|---|
| `index.html`, `style.css` | Page and styles |
| `js/app.js` | Tabs, plan, session runner, progress (localStorage key `football-coach.v1`) |
| `js/viewer.js` | 3D stage: playback of a lesson on smooth per-actor timelines, ball flights (rolling, lofted, bounces, trails), spring-damped camera and clock |
| `js/timeline.js` | Hermite timelines per actor and the continuous walking / running cycle |
| `js/fx.js` | Cinematic look: procedural sky and environment map, soft shadows, floor reflection, light shafts, bloom, colour grade, quality governor |
| `js/scenery.js` | Procedural PBR textures (grass, brick, concrete, bark), trees, grass tufts, flowers, pebbles, skyline, fence |
| `js/rig.js`, `js/poses.js` | The child model (no equipment held), posed by limb directions, and the named poses |
| `js/world.js` | Small-sided pitch, full pitch and apartment yard, goals, cones, ball, labels, zones and arrows |
| `js/lessons.js` | The 3D lessons (a lesson = a list of steps) |
| `js/moves.js` | Repeating warm-up and stretch moves (jumping jacks, lunges...) as functions of time, checked by `node tests/moves.mjs` |
| `js/reps.js` | Plays a move at real speed, slowly with cues, then with a rep counter; replays a technique slowly, then at real speed (`again` in a lesson) |
| `js/motion.js` | Real jumps (bend, push off, air time, soft landing), movements that pass through set moments, and feet that step instead of sliding |
| `js/closeup.js` | The live close-up of the foot or hands on the ball in the corner of the picture (`hand` in a lesson step) |
| `js/hand.js` | The hand: one skin over finger bones, with poses, fists, and fingers that close on what they hold |
| `js/handdata.js` | The shape of that skin. Made by `tools/handgen.mjs` in the badminton coach; do not edit |
| `js/drills.js`, `js/curriculum.js`, `js/rules.js` | Drill library, the 52-week plan and levels, rules and tips |
| `tests/validate.mjs` | `node tests/validate.mjs` checks the plan, drills and lessons agree |
| `tests/smoke.html`, `tests/lab.html` | Browser smoke test and a pose / lesson contact-sheet lab |
| `tests/jerk.html`, `tests/look.html`, `tests/fx.html`, `tests/scenery.html` | Motion-smoothness diagnostic, the real viewer on one lesson (for screenshots), the look pipeline demo, the venues |

`js/footlook.js` draws the feet: blue = right, orange = left, prints that are the shape of a real right or left sole with their name on it (R1, L2). `js/footwork.js` plans the steps. A lesson step can say `foot: { f: 'R', n: 1, say: 'small step' }` (or a list, in order; `still: true` for a foot that stays, `f: 'B'` for both, `off: true` for the foot that pushes off in a jump): the named foot moves, the other one stays exactly where it was, and the caption, the print and the feet close-up follow. `walk: { legs: [...] }` plays a whole trip out and home: slowly with a stop at each landing, at half speed, then at real speed. `tests/feet.mjs` checks that the foot named in the text, the order of the plan and the foot that lands are the same.

General coaching guidance, not medical advice.
