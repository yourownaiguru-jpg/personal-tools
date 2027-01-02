# Taekwondo Coach

A free, year-long taekwondo plan for parents coaching children aged 6 to 14 at home, in an apartment, a society hall or a courtyard. No login, no ads, no tracking: everything runs in the browser, and progress is saved only on that device (localStorage key `taekwondo-coach.v1`).

## What is inside

- 52 weeks, 2 sessions a week (104 sessions of about 60 minutes): warm-up, three main blocks, cool-down.
- Session A leans towards technique, footwork and forms; session B towards partner pad work, conditioning and games.
- Beginner (weeks 1-13), Intermediate (14-39), Advanced (40-52). Loosely belt-like; this is not an official grading.
- Check-ups at weeks 13, 26, 39 and 52 (self-assessment).
- 91 drills, each with how, cues, what to watch, an easier and a harder version.
- 27 animated 3D lessons with numbered footprints (blue right, orange left), knee-bend markers, side and top views, venues (dojang, yard, living room), changeable belt colour, a parent holding a shield or pads.
- Rules and etiquette page, set-up and safety page, 36-minute short plan, session timer, printable week.

## Safety choices

Light-contact partner drills on a shield or pad only; no head strikes between children, no choking, locks or throws, no board breaking, no full-contact sparring. Warm-up, hydration, growth-plate and flexibility cautions (no forced splits), concussion guidance. The axe kick, back kick and back stance are marked for older children. Rules vary by federation and club: check yours.

## Run and test

```
python3 -m http.server 8892
node tests/validate.mjs
```

Open `tests/smoke.html` in a browser for the smoke checks, and `tests/lab.html?lesson=<id>` for lesson contact sheets. Zero network calls, no CDNs; three.js r128 is vendored.

Made by YourAI Guru.

- `js/moves.js`: repeating warm-up and stretch moves, checked by `node tests/moves.mjs`.
- `js/reps.js`: plays a move at real speed, slowly with cues, then with a rep counter; replays a technique (`again` in a lesson).
- `js/motion.js`: movements that pass through set moments, and feet that step instead of sliding.
- `js/closeup.js`: the live close-up of the fist in the corner of the picture (`hand` in a lesson step).
- `js/hand.js`: the hand: one skin over finger bones, with poses, fists, and fingers that close on what they hold.
- `js/handdata.js`: the shape of that skin. Made by `tools/handgen.mjs` in the badminton coach; do not edit.

`js/footlook.js` draws the feet: blue = right, orange = left, prints that are the shape of a real right or left sole with their name on it (R1, L2). `js/footwork.js` plans the steps. A lesson step can say `foot: { f: 'R', n: 1, say: 'small step' }` (or a list, in order; `still: true` for a foot that stays, `f: 'B'` for both, `off: true` for the foot that pushes off in a jump): the named foot moves, the other one stays exactly where it was, and the caption, the print and the feet close-up follow. `walk: { legs: [...] }` plays a whole trip out and home: slowly with a stop at each landing, at half speed, then at real speed. `tests/feet.mjs` checks that the foot named in the text, the order of the plan and the foot that lands are the same.
