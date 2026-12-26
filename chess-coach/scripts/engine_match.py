#!/usr/bin/env python3
"""Play our TS engine (UCI subprocess `npx tsx scripts/uci.ts`, cwd = chess-coach) against Stockfish (dev only).
Example: python3 scripts/engine_match.py --level 3 --sf-elo 1400 --games 20 --movetime 100
Colours alternate; each opening line is played with both colours. PGN -> scripts/out/. Prints score and Elo-difference estimate."""
import argparse, datetime, math, os, sys, time
import chess, chess.engine, chess.pgn

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
SF_PATH = os.environ.get("STOCKFISH", "/Users/mahadev/Desktop/Claude/Chess/tools/stockfish/stockfish/stockfish-macos-universal")

OPENINGS = [  # 8 fixed opening lines (SAN)
    "e4 e5 Nf3 Nc6 Bb5 a6", "e4 c5 Nf3 d6 d4 cxd4", "d4 d5 c4 e6 Nc3 Nf6", "d4 Nf6 c4 g6 Nc3 Bg7",
    "e4 e6 d4 d5 Nc3 Nf6", "c4 e5 Nc3 Nf6 Nf3 Nc6", "Nf3 d5 g3 Nf6 Bg2 e6", "e4 c6 d4 d5 Nc3 dxe4",
]

def elo_from_score(s):
    s = min(max(s, 1e-6), 1 - 1e-6)
    return -400.0 * math.log10(1.0 / s - 1.0)

def estimate(results):
    """results: list of per-game scores (1, 0.5, 0) for our engine. Returns (score, elo, +-95% error)."""
    n = len(results); mean = sum(results) / n
    # regularise 0%/100% with half a game each way so the Elo stays finite
    m = min(max(mean, 0.5 / n), 1 - 0.5 / n)
    var = sum((r - mean) ** 2 for r in results) / max(1, n - 1)
    se = max(math.sqrt(var / n), 0.5 / n ** 0.5 / 2)
    lo, hi = max(m - 1.96 * se, 0.5 / n), min(m + 1.96 * se, 1 - 0.5 / n)
    elo = elo_from_score(m)
    return mean, elo, (elo_from_score(hi) - elo_from_score(lo)) / 2.0

def open_ours(level):
    eng = chess.engine.SimpleEngine.popen_uci(["npx", "tsx", "scripts/uci.ts"], cwd=ROOT, timeout=120)
    if level:
        if "Level" in eng.options:
            eng.configure({"Level": level})
        else:
            print("WARNING: our engine did not declare option Level; running at full strength", file=sys.stderr)
    return eng

def open_sf(elo, skill):
    eng = chess.engine.SimpleEngine.popen_uci(SF_PATH)
    eng.configure({"Threads": 1, "Hash": 32})
    if elo:
        eng.configure({"UCI_LimitStrength": True, "UCI_Elo": max(elo, eng.options["UCI_Elo"].min)})
    elif skill is not None:
        eng.configure({"Skill Level": skill})
    return eng

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--level", type=int, default=0, help="our engine Level 1..6 (0 = full strength)")
    ap.add_argument("--sf-elo", type=int, default=1500, help="Stockfish UCI_Elo (min 1320); 0 to use --sf-skill")
    ap.add_argument("--sf-skill", type=int, default=None, help="Stockfish Skill Level 0..20 (used if --sf-elo 0)")
    ap.add_argument("--games", type=int, default=10)
    ap.add_argument("--movetime", type=int, default=100, help="ms per move for both engines")
    ap.add_argument("--max-plies", type=int, default=300)
    a = ap.parse_args()
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    tag = "L%d_E%s" % (a.level, a.sf_elo or "s%s" % a.sf_skill)
    pgn_path = os.path.join(HERE, "out", "match_%s.pgn" % tag)
    ours = open_ours(a.level); sf = open_sf(a.sf_elo, a.sf_skill)
    lim = chess.engine.Limit(time=a.movetime / 1000.0)
    results = []; w = d = l = 0
    with open(pgn_path, "w") as pgn:
        for g in range(a.games):
            line = OPENINGS[(g // 2) % len(OPENINGS)]
            our_white = (g % 2 == 0)
            b = chess.Board()
            game = chess.pgn.Game()
            game.headers.update({"Event": "TS engine vs Stockfish", "Date": datetime.date.today().isoformat(), "Round": str(g + 1),
                                 "White": ("TS Level %d" % a.level) if our_white else "Stockfish %s" % tag,
                                 "Black": "Stockfish %s" % tag if our_white else ("TS Level %d" % a.level)})
            node = game
            for san in line.split():
                m = b.parse_san(san); b.push(m); node = node.add_variation(m)
            result = None; note = ""
            while result is None:
                o = b.outcome(claim_draw=True)
                if o is not None:
                    result = o.result(); break
                if b.ply() >= a.max_plies:
                    result = "1/2-1/2"; note = "adjudicated draw at max plies"; break
                ours_turn = (b.turn == chess.WHITE) == our_white
                eng = ours if ours_turn else sf
                try:
                    r = eng.play(b, lim)
                    if r.move is None or r.move not in b.legal_moves: raise chess.engine.EngineError("illegal/no move %s" % r.move)
                except Exception as e:
                    if ours_turn:
                        result = "0-1" if our_white else "1-0"; note = "our engine failed: %s" % e
                        break
                    raise
                b.push(r.move); node = node.add_variation(r.move)
            game.headers["Result"] = result
            if note: game.headers["Termination"] = note
            print(game, file=pgn, end="\n\n")
            sc = {"1-0": 1.0, "0-1": 0.0, "1/2-1/2": 0.5}[result]
            if not our_white: sc = 1.0 - sc
            results.append(sc); w += sc == 1; d += sc == 0.5; l += sc == 0
            print("game %d/%d (%s) %s  %s  running %.1f/%d" % (g + 1, a.games, "W" if our_white else "B", result, note, sum(results), g + 1), flush=True)
    ours.quit(); sf.quit()
    mean, elo, err = estimate(results)
    print("\nOurs (Level %d) vs Stockfish UCI_Elo %s @ %dms: +%d =%d -%d  score %.1f/%d (%.1f%%)" % (a.level, a.sf_elo, a.movetime, w, d, l, sum(results), len(results), 100 * mean))
    print("Elo difference (ours - SF): %+.0f +- %.0f (95%%)  =>  our approx Elo ~ %.0f" % (elo, err, (a.sf_elo or 0) + elo))
    print("PGN:", pgn_path)

if __name__ == "__main__":
    main()
