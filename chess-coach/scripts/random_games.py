"""Fixture 2: random_games.json (deterministic; seeds fixed in common.py)."""
import random, collections
import chess
from common import *

CAP = 20  # max sampled plies per game

def main():
    games = generate_games()
    rng = random.Random(7)
    out = []
    for g in games:
        pl = g["plies"]; n = len(pl)
        must = set([n - 1, n - 2, 0, 1]) if n else set()
        for i, p in enumerate(pl):
            if p["castle"] or p["ep"] or p["promotion"] or p["threefold_now"]: must.add(i)
        must = set(i for i in must if 0 <= i < n)
        # keep consecutive pairs for terminal/special plies so chain checks have data
        rest = [i for i in range(n) if i not in must]
        room = max(0, CAP - len(must))
        if len(must) > CAP:  # too many specials: keep the last CAP-4 specials plus fixed ones
            keep = sorted(must)[:CAP - 3] + [n - 3, n - 2, n - 1]
            must = set(i for i in keep if 0 <= i < n); room = 0
        chosen = sorted(must | set(rng.sample(rest, min(room, len(rest)))))
        # record the final state of each ply's check/outcome
        plies = []
        for i in chosen:
            p = dict(pl[i])
            p["ply"] = i
            p["outcome"] = g["outcome"] if i == n - 1 else None
            plies.append(p)
        out.append({"id": g["id"], "policy": g["policy"], "start_fen": g["start_fen"], "total_plies": n,
                    "moves_uci": [p["uci"] for p in pl], "final_fen": g["final_fen"],
                    "outcome": g["outcome"], "plies": plies})
    doc = {"_doc": "see tests/fixtures/README.md", "python_chess": chess.__version__, "games": out}
    write_json("random_games.json", doc)
    c = collections.Counter((g["outcome"] or {}).get("termination", "none") for g in out)
    print("outcomes", dict(c), "sampled plies", sum(len(g["plies"]) for g in out), "total plies", sum(g["total_plies"] for g in out))

if __name__ == "__main__":
    main()
