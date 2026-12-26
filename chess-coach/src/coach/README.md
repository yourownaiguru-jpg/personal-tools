# Coach (src/coach)

Public API (`index.ts`): `hint`, `liveWarning`, `reviewMove`, `reviewGame`, `buildDebrief`. All engine work goes through the injected async `EngineApi` (WorkerEngine in the browser, LocalEngine in tests).

## Files
- `analysis.ts`: board facts from the real `Position`: static exchange (SEE via legal captures, so pins/x-rays count), threats, forks, mate-in-1, "why it is mate", and `moveFacts` (capture, check, fork, saves a piece, develops...).
- `hint.ts`: `ideaOf` decides WHY a move is good (priority: mate, forced mate, promote, win material, escape check, save a piece, fork, check/attack queen or rook, castle, develop, centre); hints and explanations share it.
- `review.ts`: classification, explanations, `liveWarning`, `reviewGame`.
- `debrief.ts`: pure `buildDebrief`.

## Classification
One `analyseRoot` at depth 4 per human move gives the played and best scores (mover POV). `loss = best - played` (mates clamped to +-2000).
`effLoss` is `loss`, halved when already clearly winning (best >= +500, played >= +300) or lost (best <= -400, played <= -300).
`<=50` good (`<=15` and >= 200 better than every alternative: great; brilliant if that move also hangs a piece statically but wins), `<=120` inaccuracy, `<=300` mistake, else blunder.
`book`: ply <= 10 and loss <= 30. Best and played both >= +900: never worse than good. Best <= -900: never worse than mistake.
Missing mate in 1/2: blunder (mistake if still >= +600). Allowing mate in 1/2: blunder.
Every inaccuracy or worse is re-checked: only the best and played moves are searched again at depth 5, and the label uses those numbers.
Evals in `MoveReview` are White's POV, clamped to +-3000; the 'after' eval of a human move is its own root score and the next move's 'before'. The coach's own moves get one cheap line and no analysis.
Accuracy = `100 * exp(-avg(min(effLoss, 600)) / 150)` over the human's moves.

## Tags and text
Tags come from board analysis, not from the score alone: `hangs-piece` / `missed-escape` (opponent wins material by capture after the move, loss at least half of that), `missed-capture`, `missed-mate`, `allows-mate` (mate in 1 exact; mate in 2 from the engine plus its line), `missed-fork`, `allows-fork` (engine reply is a fork), opening ones (`king-safety`, `development`, `centre`), `stalemate-risk`, `endgame-technique`; praise tags `found-mate`, `castled`, `developed`, `good-capture`, `good-check`. At most two tags per bad move; mate and stalemate stories stand alone.

## liveWarning
Static checks first (allows mate in 1, missed mate in 1, a piece capturable with net gain >= 250 cp). A material warning is only shown if `analyseRoot` depth 3 confirms a loss >= 250 cp versus the best move.

## hint
Engine depth 4; among moves within 30 cp of the best the first that does not statically hang its piece is used. Level 1 text has no squares and no `from`/`to`; level 2 sets `from`; level 3 sets both.

## Debrief
Stars: 1 finished; 2 accuracy >= 55, a win, or accuracy >= 40 over >= 10 moves; 3 accuracy >= 80, a win with no blunders and <= 1 mistake, or a draw at accuracy >= 65; unfinished games max 2.
Practice days: tag -> day (hangs/missed-capture 1; mates 2; forks/escape 3; development/centre/king-safety 5; endgame/stalemate 6), weighted by severity, top two, empty for a clean game. Day 4 is never suggested (no pin/skewer detector).

## Known limits
- Depth 4 (+5 check) misses deep tactics (e.g. long skewer/endgame tricks) and can mislabel positions Stockfish rates very differently; about 1 in 120 puzzle solutions is labelled a mistake.
- No pin/skewer/discovered-attack explanations; unexplained inaccuracies get a "X was stronger" sentence.
- Forks are detected for the best move and the engine's reply only, not every candidate.
- `result: {state:'playing'}` is treated as "stopped early / resigned" by the debrief.
- Cost: about 50 ms per ply on a desktop for LocalEngine (human moves ~100 ms); expect 3-5x on a phone.

## Wording rules (QA round)
- Pawn moves never start a sentence (`sanSubject`: "The move g4 ..."). Big losses (>= 250) with a pawn-sized stated reason search the opponent's PV (`explainReply`) for the real story; no bare "X was stronger" for losses >= 120.
- Calm developing/castling/centre moves with loss < 80 in the first 10 plies stay `good`. Captures and promotions are never `book`; recaptures (opponent just captured on that square) are "Good recapture", never `great`/"Nice find!".
- Debrief: counts are solid / small slips / mistakes-or-blunders; 3 stars need >= 12 of the child's moves; "The turning point" only for a loss >= 120 cp.
