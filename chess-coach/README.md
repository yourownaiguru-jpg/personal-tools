# Chess Coach

**[Open the tool](https://yourownaiguru-jpg.github.io/personal-tools/chess-coach/)**

Play chess against a friendly coach on a 3D board. Built for kids (about 6 to 12) who have been doing the
[Chess Practice](../chess-practice/) puzzles and want to try a real game. No login, no ads, no tracking:
everything runs in the browser and stays on the device.

## What it does

- **Six coach buddies**, from *Pawn Pal* (forgets to be careful, great for a first game) to *King Master*
  (thinks hard about every move). Play White, Black, or let it surprise you.
- **Hints in three steps.** First the idea ("look for a free piece"), then which piece, then the square. The hint
  explains *why* the move is good.
- **Coach whispers.** If a move hangs a piece or allows a checkmate, the coach says so kindly and offers
  "Take it back?" or "Keep it". It stays quiet when the move is fine.
- **Take back, flip board, top view, piece names, resign.** Tap a piece to see where it can go.
- **A debrief after every game** ("Coach's chat"): a star rating and accuracy score, the biggest turning
  point with a mini board (your move against the better move and why), a move-by-move replay with each
  move labelled, what went well, what to work on, one tip for the next game, and links to the matching
  days of Chess Practice.
- **Preparing for an event.** A page with one sub-page per rating band (under 800, 801 to 1200, 1201 to 1500, 1501 to 1800, 1801 to 2000). Each lists several topics with why they matter, what to look for, typical mistakes and worked examples on a small board. Examples come from Chess Practice puzzles and from three public master games (Morphy 1858, Anderssen 1851, Byrne–Fischer 1956). Every move was replayed on the engine (`scripts/games/verify_games.ts`); the tests in `src/coach/prepare.test.ts` check each example. Moves after the opening in the Immortal and Byrne–Fischer games come from a page summary, so check them against a game database before relying on the exact order.
- **Works on a phone.** Single column, large tap targets, a typed-move box as a keyboard fallback.

## How it works

| Folder | What it is |
|---|---|
| `src/engine/` | A chess engine written from scratch in TypeScript: rules (castling, en passant, promotion, draws), move generation, alpha-beta search with quiescence and a transposition table, and an evaluation. It runs in a Web Worker so the page never freezes. The six levels limit search depth, thinking time and add human-like slips at the lower levels. |
| `src/coach/` | The coach. It compares each move you played with the engine's best move, labels it (great, good, inaccuracy, mistake, blunder) and explains *why* from real board facts: it names the piece and the square that can be captured, the checkmate you missed, the fork you allowed. Plain words for children. |
| `src/ui/` | The 3D board (three.js, same look as Chess Practice) and the screens. |
| `tests/fixtures/` | Ground truth made with python-chess and Stockfish (development only, never shipped). |

## Checked against trusted tools

- Move generation matches published perft counts and **python-chess** on thousands of positions
  (legal moves, SAN, FEN, check, checkmate, stalemate, insufficient material, fifty-move, threefold).
- The engine solves 98 of the 99 puzzles in Chess Practice that have a single clear first move.
- The coach's labels agree with **Stockfish** (depth 16) on 76 of 78 hand-checked situations (hung queens,
  missed mates, forks, small and big mistakes), and finds the right reason in nearly all of them.

## Honest limits

- The engine is a good club-level opponent at the top setting, not Stockfish. At low levels it is
  deliberately beatable. No Elo rating is claimed.
- The coach looks about four moves ahead: it will miss very deep tactics, and it does not yet explain pins,
  skewers or discovered attacks by name.
- It reviews your game on your device; a long game takes a few seconds.

## Run it locally

```
cd chess-coach
npm install
npm run dev          # http://localhost:5173
npm test             # engine, coach and fixture tests
npm run build        # static site in dist/
```

Regenerating the fixtures needs python-chess and a Stockfish binary: see [`tests/fixtures/README.md`](tests/fixtures/README.md).
`scripts/engine_match.py` plays the engine against Stockfish to estimate strength.

Colours come from [Colour Studio](../colour-studio/) combination No. 268. Built with Claude.
