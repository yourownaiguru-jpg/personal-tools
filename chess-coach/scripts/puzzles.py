"""Fixture 3: puzzles.json from chess-practice/data-day{1..6}.json, checked with Stockfish depth 18."""
import json, os
from multiprocessing import Pool
import chess
from common import *

DEPTH = 18

def work(p):
    eng = _E
    steps = p["steps"]
    if steps[0]["kind"] != "you": return {"id": p["id"], "skipped": "first step is not a player move"}
    b = chess.Board(steps[0]["fen"])
    rec = {"id": p["id"], "day": p["day"], "level": p["level"], "type": p["type"], "prompt": p["prompt"],
           "fen": steps[0]["fen"], "solution_san": p["solution"], "solution_uci": [], "n_steps": len(steps)}
    accepted = sorted(u for u, m in steps[0]["moves"].items() if m["ok"])
    rec["accepted_first_moves"] = accepted
    line = []  # per 'you' step checks
    for i, san in enumerate(p["solution"]):
        try:
            m = b.parse_san(san)
        except Exception as e:
            rec["error"] = "solution move %d %r illegal: %s" % (i, san, e); return rec
        uci = m.uci(); rec["solution_uci"].append(uci)
        kind = steps[i]["kind"] if i < len(steps) else None
        if kind == "them" and steps[i].get("uci") != uci:
            rec["error"] = "step %d uci mismatch %s vs %s" % (i, steps[i].get("uci"), uci)
        if kind == "you":
            mover = b.turn
            n = b.legal_moves.count()
            infos = eng.analyse(b, chess.engine.Limit(depth=DEPTH), multipv=min(3, n), game=object())
            best = infos[0]["pv"][0].uci()
            bs = cp(infos[0], mover)
            if m in [x["pv"][0] for x in infos]:
                ms = [cp(x, mover) for x in infos if x["pv"][0] == m][0]
            else:
                ms = cp(eng.analyse(b, chess.engine.Limit(depth=DEPTH), root_moves=[m], game=object()), mover)
            second = cp(infos[1], mover) if len(infos) > 1 else None
            e = {"step": i, "uci": uci, "sf_best": best, "agrees": best == uci, "best_score": score_obj(infos[0], mover),
                 "move_score": ms, "loss_cp": min(MATE, bs - ms),
                 "gap_to_second_cp": (bs - second) if second is not None else None,
                 "sf_second": infos[1]["pv"][0].uci() if len(infos) > 1 else None,
                 "in_accepted_set": (uci in accepted) if i == 0 else None}
            line.append(e)
        b.push(m)
    rec["checks"] = line
    f = line[0]
    rec["sf_agrees_first_move"] = f["agrees"]
    rec["sf_first"] = f
    rec["sf_all_player_moves_agree"] = all(x["agrees"] for x in line)
    rec["sf_equal_best_all"] = all(x["loss_cp"] <= 10 for x in line)  # equal-valued alternatives allowed
    rec["final_fen"] = b.fen()
    return rec

_E = None
def init():
    global _E
    _E = open_engine(128)

def main():
    puzzles = []
    for d in range(1, 7):
        for p in json.load(open(os.path.join(PUZZLE_DIR, "data-day%d.json" % d))):
            p["day"] = d; puzzles.append(p)
    with Pool(WORKERS, initializer=init) as pool:
        res = pool.map(work, puzzles, chunksize=2)
    skipped = [r for r in res if "skipped" in r]
    good = [r for r in res if "skipped" not in r]
    bad = [r["id"] for r in good if not r.get("sf_agrees_first_move")]
    errs = [(r["id"], r["error"]) for r in good if "error" in r]
    print("puzzles", len(good), "skipped", len(skipped), "first-move disagreements", bad, "errors", errs)
    print("any-player-move disagreement:", [r["id"] for r in good if not r.get("sf_all_player_moves_agree")])
    write_json("puzzles.json", {"_doc": "see README", "stockfish": "Stockfish 19", "depth": DEPTH, "puzzles": good, "skipped": [{"id": r["id"], "reason": r["skipped"]} for r in skipped],
                                "first_move_disagreements": bad})

if __name__ == "__main__":
    main()
