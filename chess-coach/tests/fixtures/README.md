# Test fixtures (generated, dev-only ground truth)

Everything here is produced by `scripts/*.py` using **python-chess 1.11.2** (Python 3.9.6) and **Stockfish 19**
(`/Users/mahadev/Desktop/Claude/Chess/tools/stockfish/stockfish/stockfish-macos-universal`, 1 thread, 64-128 MB hash).
These tools are never shipped. Regenerate everything (about 6-7 minutes on 10 cores, almost all of it `coach_cases`):

    sh scripts/make_fixtures.sh        # runs the 5 generators, then scripts/verify_fixtures.py
    # env overrides: STOCKFISH=/path/to/stockfish  PUZZLE_DIR=/path/to/chess-practice

All random choices use fixed seeds, so python-chess output (perft, games, puzzles) is byte-identical on rerun.
Stockfish results at fixed depth with 1 thread are deterministic on the same binary; a different binary may shift a few cp.
Conventions: moves are UCI strings (`e2e4`, `e7e8q`, castling = king move `e1g1`); FENs are python-chess `board.fen()`
(en-passant square is written whenever a pawn just double-pushed, even if no capture is possible; the TS FEN writer may differ
there, so compare positions with `fen.split(' ').slice(0,4)` or compare legal moves). Scores are centipawns from the
**mover's** point of view; mate scores are converted as +/-(10000 - n) for "mate in n" (so mate in 1 = 9999).

## perft.json  (`scripts/perft.py`, ~13 s)
`{python_chess, positions:[{name, fen, description, nodes:[d1,d2,...], depth, divide_depth2:{uci:count}, py_seconds}]}`
`nodes[i]` = perft(i+1). 18 positions (start, Kiwipete, CPW 3, 4, 4-mirrored, 5, 6, en-passant pins, castling through check,
promotion captures...). Depth was chosen so the deepest level is about <= 8 M nodes (4 for most, 5 for quiet ones, up to 6 for tiny
ones). `divide_depth2[m]` = number of leaf nodes under root move m at total depth 2 (i.e. legal replies count).
Counts were computed by python-chess (own recursive perft with bulk counting), and match published CPW values where those exist.

## random_games.json  (`scripts/random_games.py`, ~5 s)
`{python_chess, games:[{id, policy, start_fen, total_plies, moves_uci:[all plies], final_fen, outcome, plies:[...sampled...]}]}`
150 games, 9033 plies total; `moves_uci` is the COMPLETE move list (replayable from `start_fen`), `plies` is a sample of at most 20 per game
(always: first 2, last 2, every castling / en-passant / promotion ply, every ply where threefold occurs; rest random). Each sampled ply:
`{ply (0-based index in the game), fen_before, uci, san, fen_after, legal_moves_before (sorted UCI), is_check (side to move after the move is in check),
capture, ep, castle, promotion (null|"q"|"r"|"b"|"n"), piece (moved piece letter), halfmove_after, threefold_now, outcome}`.
Consecutive sampled plies (`ply` differing by 1) chain: `fen_after[n] == fen_before[n+1]`.
`outcome` is null except on the game's final ply, then `{termination, winner}` with winner "white"|"black"|null and termination one of
`checkmate | stalemate | insufficient-material | fifty-move | threefold-repetition` (also python-chess automatic `seventyfive-moves | fivefold-repetition`, never reached here).
Game policies (`policy`): uniform, capture-biased, check-biased, castle-biased, pawn/en-passant-biased, repeat (undo own last move -> threefold),
shuffle (K+pieces endgame with halfmove clock 70-92 and no captures/pawn moves -> fifty-move), mate1 (play mate in 1 if available, never hang Q/R),
stale1, promo (endgames with pawns on the 7th; includes under-promotions), plus insufficient-material endgames.
Some games start from `start_fen` (endgames, ep setups, Kiwipete-like middlegames) instead of the start position.
Final-state coverage (games): checkmate 9, stalemate 7, insufficient 10, fifty-move 13, threefold 10, unfinished (ply cap) 101.

**Exactly how game end is defined (important):** python-chess `board.outcome(claim_draw=False)` reports ONLY automatic results:
checkmate, stalemate, insufficient material (python-chess rule: K vs K, K+minor vs K, K+B vs K+B with same-coloured bishops; but K+N vs K+N, K+NN vs K and opposite-coloured bishops are NOT insufficient),
75-move rule (halfmove clock >= 150) and fivefold repetition. Fifty-move (clock >= 100) and threefold repetition are only draws on
*claim*: `outcome(claim_draw=True)` also returns them, and note python-chess' `can_claim_threefold_repetition()` is also true when a legal move
would CREATE the third repetition. Our fixtures therefore end the game with a simpler explicit rule (see `common.terminal`): automatic outcome
if any, else `halfmove_clock >= 100` -> `fifty-move`, else `board.is_repetition(3)` (the current position has occurred 3 times) -> `threefold-repetition`.
Checkmate takes priority over the fifty-move claim (python-chess does the same). `threefold_now` per ply is `board.is_repetition(3)` after the move
(repetition identity = same pieces, side to move, castling rights, and en-passant square only if a legal en-passant capture exists).

## puzzles.json  (`scripts/puzzles.py`, ~16 s)
From `chess-practice/data-day{1..6}.json` (120 puzzles, none skipped; every first step is a player move).
`{stockfish, depth:18, puzzles:[...], skipped:[], first_move_disagreements:[ids]}`; each puzzle:
`{id, day, level, type, prompt, fen (position at first step), solution_san (full line, player and opponent moves alternating), solution_uci,
n_steps, accepted_first_moves (steps[0].moves with ok:true), checks:[per player move: {step, uci, sf_best, agrees, best_score, move_score, loss_cp,
gap_to_second_cp, sf_second, in_accepted_set}], sf_agrees_first_move, sf_first, sf_all_player_moves_agree, sf_equal_best_all (every player move within 10 cp of best), final_fen}`.
`gap_to_second_cp` = best minus second-best (multipv 3) so large values mean "the only move"; mates use the 10000-n scale.
`error` appears only if the stored line is illegal (none).

## best_moves.json  (`scripts/best_moves.py`, ~10 s)
`{stockfish, depth:14, multipv:3, positions:[{fen, game, ply, pieces, phase, n_legal, best, score:{cp|mate}, lines:[{uci, san, score:{cp|mate}, score_cp, pv:[<=6 uci]}]}]}`
250 positions after ply 8-60 of the random games: 60 opening (>=28 pieces), 90 middlegame (14-27), 100 endgame (<14). Score is mover POV.

## coach_cases.json  (`scripts/coach_cases.py`, ~5 min)
`{stockfish, depth:16, mate_score:10000, shortfalls:{kind:[got,wanted,candidates]}, cases:[{id, fen, move_uci, kind, loss_cp, expect:{label, move_san, best_uci, eval_before_cp, eval_after_cp, tags, mate_in_1_moves}, source}]}`
`loss_cp` = best Stockfish eval minus eval after the played move (mover POV, depth 16, capped at 10000). `eval_before_cp` = best eval, `eval_after_cp` = eval of the played move.
`tags` always contains the severity word (plays-best / good-but-not-best (5-30 cp) / inaccuracy (50-150) / mistake (150-300) / blunder (300+ or mate)) plus any special kind that applies.
Pool: positions from random games, SF-guided games (depth-4 moves 75 % of the time, random 25 %), and endgame games. Stockfish scores the top 6 moves (multipv 6) plus
python-chosen candidate moves via single-move searches (`root_moves`), all at depth 16.
Independent python-chess confirmation per kind: hangs-* = after the move a piece of that type is attacked by the opponent with a LEGAL capture and is undefended or attacked by
a cheaper piece, and it either moved there or the move created the en-prise (and SF loss >= 600/350/200 cp for Q/R/minor);
missed-mate-in-1 = mate-in-1 existed (brute force) and was not played; missed-mate-in-2 = SF says mate in 2 AND brute-force confirms it AND the played move does not keep a forced mate in 2;
allows-mate-in-1 = opponent has a mating reply after the move (and the mover had no mate; loss >= 300);
missed-free-piece = SF best move captures an undefended N/B/R/Q (no recapture possible) and the played move gave up >= 200 cp without capturing;
missed-fork = best move is a quiet move after which a safe piece attacks >= 2 targets (king / more valuable / undefended pieces), played move is not a fork, loss >= 200.
Severity-only kinds (plays-best, good-but-not-best, inaccuracy, mistake, blunder) exclude any position/move where a special kind applies and positions with |eval| > 700.
One case per position. Kind counts are in the generator output (see report); `shortfalls` lists kinds with fewer cases than targeted (candidates were too rare).

## Verification
`python3 scripts/verify_fixtures.py [--sf]` reloads every file and asserts: perft d1 == legal move count and perft recomputed for d1-3; every game replays to `final_fen`; each sampled ply's legal moves/SAN/fen_after/check recomputed; adjacent sampled plies chain; outcome recomputed;
puzzle SAN <-> UCI replay; best_moves legal and sorted; coach case structural checks (`--sf` re-runs 12 cases with Stockfish).

## Current contents (last run)
perft 18 positions; random_games 150 games / 9033 plies (2747 sampled; 20 en-passant, 20 castling, 71 promotions incl. 50 under-promotions across all plies);
puzzles 120 (3 first-move disagreements, all within ~11 cp of best: 2.6a, 4.8b, 13.7a); best_moves 250; coach_cases 78 (14 kinds; missed-mate-in-1 has 4 of 6 targeted, 5-7 of every other kind).
Spot-rerun with a fresh Stockfish agrees within noise except deep-search instability (cc27 and cc63 differ because mate scores/eval move between runs); treat `loss_cp` as +-150 cp reliable.
`scripts/engine_match.py` is the strength-test runner (output in scripts/out/, not a fixture).
