# Rubik's Cube Coach

**[Open the tool](https://yourownaiguru-jpg.github.io/personal-tools/cube-coach/)**

Learn to solve a 2×2, a 3×3 and a 4×4 Rubik's cube one milestone at a time. The 3D cube turns every move in slow motion, in
standard notation (U, D, L, R, F, B and their ' and 2 forms). For children, with a grown-up at their side. No login,
no ads, no tracking: everything runs in the browser.

## What it does

- **A 3D cube** you can turn by tapping the moves and drag round to see every side.
- **Show this step** plays the algorithm for the milestone you are on, one turn at a time.
- **Scramble** mixes the cube; **Reset** solves it again.
- **Default: 3×3.** The 2×2 and 4×4 are one tap away.
- **4×4:** the turns, the wide turns (r, u, f, l, d, b) and a scramble work now. The 4×4 stages are listed; its algorithms will be added once each one is checked on the model.
- **2×2:** three steps (white corners, the top face, and the corners in place), using only R, U and F.
- **3×3 (beginner method):** seven milestones: the white cross, the white corners, the middle layer, the yellow cross,
  the yellow corners facing up, the yellow corners in place, and the yellow edges. Each milestone shows the algorithm,
  the end result and the sign that you are done.

## How it is built

| File | What it is |
|---|---|
| `js/cube.js` | The cube model: 27 cubies with positions and stickers, and the face turns in standard notation. |
| `js/lessons.js` | The steps: name, what to do, the algorithm, the end result and the sign. |
| `js/app.js` | The 3D view (three.js, vendored) and the controls. |
| `tests/cube.test.mjs` | Checks the model: sexy move order 6, U and R move the stickers the standard way, inverses, T-perm twice and Sune six times return to solved, and every lesson algorithm plays. Run with `node tests/cube.test.mjs`. |
| `tests/solve.test.mjs` | Follows the lesson wording on random cubes: 300 2×2 scrambles solved with the three steps; 300 white-cross cubes through 3×3 milestones 2–3 and 400 random last layers through milestones 4–7. Also checks that each "up to N times" in the text is the real maximum, that the daisy method for the white cross works on 300 random scrambles and leads straight into milestones 2–3, and that the two 4×4 parity algorithms keep the bottom three layers and the centres and do what the text says. The hold rules in the test are written to match the text, so change the two together. Run with `node tests/solve.test.mjs`. |

## Honest limits

- The lesson wording is for a grown-up coaching a child. The algorithms are standard beginner methods, and the tests
  check that they are valid notation and that their identities hold. Each milestone's end result has not yet been
  checked by a solver from random scrambles, so check it by hand before teaching it.
- The 2×2 shows only the corners and uses R, U and F, as the lessons expect.
