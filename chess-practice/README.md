# Chess Practice

**[Open the tool](https://yourownaiguru-jpg.github.io/personal-tools/chess-practice/)**

Free 3D chess puzzles for kids, built to practise for a rapid tournament. No login, no tracking:
everything runs in the browser.

- **Six themed days**, each with 10 *Little Star* puzzles (ages about 5–7) and 10 *Challenger*
  puzzles (ages about 8–12), 120 in all:

  | Day | Theme |
  |---|---|
  | 1 | Keep your pieces safe, grab free ones |
  | 2 | Checkmate! (mate in 1 and 2, back-rank and queen mates) |
  | 3 | Forks, and getting out of check |
  | 4 | Pins, skewers and discovered attacks |
  | 5 | Openings (stop early attacks on f7/f2) and pawn promotion |
  | 6 | Mixed practice: escapes, stalemate traps, forcing moves, named mates, endgames |

- **A real 3D board** (three.js): Staunton-style pieces with distinct shapes, a board that turns
  round when it's Black to move, a top view, and an optional *Names* label over each piece.
- **Feedback on every move.** Tap a piece to see its moves; captures are outlined. A wrong move is
  played out and explained (for example *"Careful! After that, Black plays Rxe8 and takes your
  rook"*), then the board resets. Hints show the piece, then the square, and after three tries the
  answer can be shown.
- **Every puzzle was checked with the Stockfish chess engine** (depth 20): one clear best first
  move, legal positions, and solutions that really win, mate or draw.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app: page, styles and the three.js scene (loaded from cdnjs). |
| `data-day1.json` … `data-day6.json` | One file per day. For each puzzle: the prompt, the answer, and for every position the child moves in, **every legal move** with the position after it, whether it's right, and the engine-written reason when it isn't. |

Solved puzzles, the chosen day and level, and the *Names* setting are kept in the browser's
`localStorage` on that device only.

Colours come from [Colour Studio](../colour-studio/) combination No. 268.
