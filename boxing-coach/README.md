# Boxing Coach

**[Open the tool](https://yourownaiguru-jpg.github.io/personal-tools/boxing-coach/)**

A free, year-long boxing *skills* plan for parents coaching children (assumed right-handed, orthodox stance: left foot and left hand lead; a left-handed child just mirrors it) at home, in an apartment, a society hall or a small courtyard. No login, no ads, no tracking: everything runs in the browser, and progress is saved only on that device.

**Safety first.** This plan teaches stance, footwork, shadow boxing, defence, fitness and light pad work with a parent. There is **no sparring between children and no head contact**, no choking, no joint locks and no throws. Rules vary by federation and club; check yours. If a child wants to compete, join a qualified club.

- **52 weeks, two 60-minute sessions a week** (104 sessions). Session A leans to technique, footwork and shadow boxing; session B to pad work, conditioning and games. A "36-minute plan" switch shortens any session.
- **Three levels** (loosely white, blue and black band on the kit; not an official grading): Beginner (weeks 1–13), Intermediate (14–39), Advanced (40–52). Every drill has an *easier (ages 6–8)* and a *harder (9+)* version.
- **102 drills** with how-to, coaching words and common mistakes. Four check-ups (weeks 13, 26, 39, 52) are self-assessment checklists.
- **22 animated 3D lessons** with cartoon children in a boxing gym, a courtyard or a living-room mat: the gym, kit, the fist, the stance (numbered blue/orange footprints, knee-bend rings, side and top views), guard, step-drag footwork, side steps, pivot, jab, cross, hook, uppercut, slip, bob and weave, parry and block, combinations, pad work with a parent, heavy bag, skipping, warm-up, ring manners and a small-space set-up.
- **Rules, safety and etiquette** summaries (hedged: check your club or federation), concussion guidance, session timer with beeps and a printable week.

## How it works

Plain static files, no build step. `vendor/three.min.js` (three.js r128) is bundled; there are no network calls and a strict Content-Security-Policy.

| File | What it is |
|---|---|
| `index.html`, `style.css` | Page and styles |
| `js/app.js` | Tabs, plan, session runner, progress (localStorage key `boxing-coach.v1`) |
| `js/viewer.js` | 3D stage: lesson playback, footprints, knee rings, cameras, top-view cutaway |
| `js/rig.js` | The cartoon child: kit (vest, trunks, belt colour, gloves, headgear, mitts, rope), fists, heel lift |
| `js/poses.js` | Poses built from foot positions (leg IK) and fist positions (arm IK) |
| `js/world.js`, `js/scenery.js`, `js/fx.js` | Boxing gym, courtyard and living room; procedural materials; cinematic look |
| `js/lessons.js`, `js/drills.js`, `js/curriculum.js`, `js/rules.js` | Content |
| `js/moves.js` | Repeating warm-up and stretch moves (jumping jacks, lunges...) as functions of time, checked by `node tests/moves.mjs` |
| `js/reps.js` | Plays a move at real speed, slowly with cues, then with a rep counter; replays a technique slowly, then at real speed (`again` in a lesson) |
| `js/motion.js` | Real jumps (bend, push off, air time, soft landing), movements that pass through set moments, and feet that step instead of sliding |
| `js/closeup.js` | The live close-up of the fist or palm in the corner of the picture (`hand` in a lesson step) |
| `js/hand.js` | The hand: one skin over finger bones, with poses, fists, and fingers that close on what they hold |
| `js/handdata.js` | The shape of that skin. Made by `tools/handgen.mjs` in the badminton coach; do not edit |

`js/footlook.js` draws the feet: blue = right, orange = left, prints that are the shape of a real right or left sole with their name on it (R1, L2). `js/footwork.js` plans the steps. A lesson step can say `foot: { f: 'R', n: 1, say: 'small step' }` (or a list, in order; `still: true` for a foot that stays, `f: 'B'` for both, `off: true` for the foot that pushes off in a jump): the named foot moves, the other one stays exactly where it was, and the caption, the print and the feet close-up follow. `walk: { legs: [...] }` plays a whole trip out and home: slowly with a stop at each landing, at half speed, then at real speed. `tests/feet.mjs` checks that the foot named in the text, the order of the plan and the foot that lands are the same.

## Tests

- `node tests/validate.mjs`: 52 weeks, 104 sessions, session lengths, drills, lessons and poses are consistent.
- Open `tests/smoke.html` in a browser (or headless Chrome with `--dump-dom`): boots the app and checks tabs, levels, timer, every lesson plays and no external requests.
- `tests/lab.html?lesson=stance&cols=3&w=480&h=340` or `?poses=ready,jabOut&az=90` renders contact sheets for tuning poses.
