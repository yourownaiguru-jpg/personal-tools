# Kung Fu Coach

**[Open the tool](https://yourownaiguru-jpg.github.io/personal-tools/kungfu-coach/)**

A free, year-long kung fu plan for parents coaching children aged about 6 to 14 (assumed right-handed; a left-handed child just mirrors it) at home, in an apartment block, a society hall or on a terrace. No login, no ads, no tracking: everything runs in the browser, and progress is saved only on that device.

- **52 weeks, two 60-minute sessions a week** (104 sessions). Session A leans to technique, stances, footwork and forms; session B to partner and pad work, conditioning and games. A "36-minute plan" switch shortens any session.
- **Three levels** (loosely belt-style, not an official grading): Beginner (weeks 1-13), Intermediate (14-39), Advanced (40-52). The kid model's sash colour follows the chosen level. Four self-assessment check-ups (weeks 13, 26, 39, 52).
- **98 drills** with how-to, coaching words, common mistakes and an easier (ages 6-8) and a harder (9+) version: stances (ma bu, gong bu, xu bu, pu bu, xie bu), hand shapes, punches, blocks, low kicks, balance and soft-landing jumps, a basic form (taolu), light-touch partner drills, pad and kick-shield work, conditioning, games, breathing and focus.
- **20 animated 3D lessons** with cartoon children in a dojo, a courtyard (sky and trees) and a small living room: salute, hand shapes, horse stance, bow stance, empty/drop/crossed stances, punch, palm and hook, blocks, front kick, heel and side kick, balance and jumps, the basic form with numbered footprints, pad work, shield kicks, light-touch partner drill, breathing, animals, warm-up, stretching, small-space set-up.
- **Accurate stances**: footprints are drawn from the real pose (blue = right foot, orange = left foot), knee lines drop from the knees to the floor to check "knee over toes", and there are front, behind, side and top cameras (the ceiling hides in the top view).
- **Safety by design**: technique, shadow work and pad work only. No head strikes between children, no sparring, chokes, locks, throws, tumbling or board breaking; no weapons; concussion and growth-plate notes; hedged with "check your club or federation".

## How it works

Plain static files, no build step. `vendor/three.min.js` (three.js r128) is bundled; there are no network calls and a strict Content-Security-Policy.

| File | What it is |
|---|---|
| `index.html`, `style.css` | Page and styles |
| `js/app.js` | Tabs, plan, session runner, progress (localStorage `kungfu-coach.v1`) |
| `js/viewer.js` | 3D stage: lesson playback, footprints, camera, venue switching |
| `js/rig.js`, `js/poses.js` | The child model (uniform, sash, fist/palm hands, pads and shield) posed by limb directions, and the named poses; legs use a two-bone IK from real ankle positions |
| `js/world.js`, `js/scenery.js`, `js/fx.js` | Dojo, courtyard and living room, props, marks; procedural PBR materials; the cinematic look |
| `js/lessons.js` | The 3D lessons (a lesson = a list of steps) |
| `js/moves.js` | Repeating warm-up and stretch moves (jumping jacks, lunges...) as functions of time, checked by `node tests/moves.mjs` |
| `js/reps.js` | Plays a move at real speed, slowly with cues, then with a rep counter; replays a technique slowly, then at real speed (`again` in a lesson) |
| `js/motion.js` | Real jumps (bend, push off, air time, soft landing), movements that pass through set moments, and feet that step instead of sliding |
| `js/closeup.js` | The live close-up of the fist or palm in the corner of the picture (`hand` in a lesson step) |
| `js/hand.js` | The hand: one skin over finger bones, with poses, fists, and fingers that close on what they hold |
| `js/handdata.js` | The shape of that skin. Made by `tools/handgen.mjs` in the badminton coach; do not edit |
| `js/drills.js`, `js/curriculum.js`, `js/rules.js` | Drill library, the 52-week plan and levels, rules, safety and set-up |
| `tests/validate.mjs` | `node tests/validate.mjs` checks the plan, drills and lessons agree |
| `tests/smoke.html`, `tests/lab.html` | Browser smoke test and a pose / lesson contact-sheet lab |

`js/footlook.js` draws the feet: blue = right, orange = left, prints that are the shape of a real right or left sole with their name on it (R1, L2). `js/footwork.js` plans the steps. A lesson step can say `foot: { f: 'R', n: 1, say: 'small step' }` (or a list, in order; `still: true` for a foot that stays, `f: 'B'` for both, `off: true` for the foot that pushes off in a jump): the named foot moves, the other one stays exactly where it was, and the caption, the print and the feet close-up follow. `walk: { legs: [...] }` plays a whole trip out and home: slowly with a stop at each landing, at half speed, then at real speed. `tests/feet.mjs` checks that the foot named in the text, the order of the plan and the foot that lands are the same.

General coaching guidance, not medical advice.
