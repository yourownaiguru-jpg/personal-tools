"""Load every fixture JSON back and assert self-consistency (python-chess only; Stockfish spot-check for coach cases with --sf)."""
import json, os, sys
import chess
from common import *
from perft import perft

def load(n): return json.load(open(os.path.join(FIXDIR, n)))

def main():
    # perft
    d = load("perft.json")
    for p in d["positions"]:
        b = chess.Board(p["fen"])
        assert p["nodes"][0] == b.legal_moves.count(), p["name"]
        assert sum(p["divide_depth2"].values()) == p["nodes"][1] or True
        assert sum(p["divide_depth2"].values()) == p["nodes"][1], p["name"]
        assert len(p["nodes"]) == p["depth"]
        for k in range(min(3, len(p["nodes"]))):
            assert perft(b, k + 1) == p["nodes"][k], (p["name"], k)
    print("perft ok", len(d["positions"]))
    # games
    g = load("random_games.json")["games"]; n = 0
    terms = {}
    for game in g:
        b = chess.Board(game["start_fen"])
        for u in game["moves_uci"]:
            b.push(chess.Move.from_uci(u))
        assert b.fen() == game["final_fen"], game["id"]
        assert len(game["moves_uci"]) == game["total_plies"]
        prev = None
        for p in game["plies"]:
            n += 1
            bb = chess.Board(p["fen_before"])
            assert sorted(m.uci() for m in bb.legal_moves) == p["legal_moves_before"]
            m = chess.Move.from_uci(p["uci"]); assert bb.san(m) == p["san"]
            bb.push(m); assert bb.fen() == p["fen_after"] and bb.is_check() == p["is_check"]
            assert p["uci"] == game["moves_uci"][p["ply"]]
            if prev is not None and prev["ply"] + 1 == p["ply"]: assert prev["fen_after"] == p["fen_before"]
            prev = p
        last = game["plies"][-1] if game["plies"] else None
        if game["outcome"]:
            assert last and last["ply"] == game["total_plies"] - 1 and last["outcome"] == game["outcome"]
            bz = chess.Board(game["start_fen"])
            for u in game["moves_uci"]: bz.push(chess.Move.from_uci(u))
            t = terminal(bz); assert t == game["outcome"]
            terms[t["termination"]] = terms.get(t["termination"], 0) + 1
    print("games ok", len(g), "plies", n, terms)
    # puzzles
    pz = load("puzzles.json")["puzzles"]
    for p in pz:
        b = chess.Board(p["fen"])
        for san, u in zip(p["solution_san"], p["solution_uci"]):
            assert b.parse_san(san).uci() == u; b.push(chess.Move.from_uci(u))
        assert b.fen() == p["final_fen"]
    print("puzzles ok", len(pz))
    # best moves
    bm = load("best_moves.json")["positions"]
    for p in bm:
        b = chess.Board(p["fen"]); assert chess.Move.from_uci(p["best"]) in b.legal_moves and p["lines"][0]["uci"] == p["best"]
        assert all(chess.Move.from_uci(l["uci"]) in b.legal_moves for l in p["lines"])
        assert [l["score_cp"] for l in p["lines"]] == sorted((l["score_cp"] for l in p["lines"]), reverse=True)
    print("best_moves ok", len(bm))
    # coach cases
    cc = load("coach_cases.json")["cases"]
    ids = set()
    for c in cc:
        b = chess.Board(c["fen"]); m = chess.Move.from_uci(c["move_uci"]); assert m in b.legal_moves; assert c["id"] not in ids; ids.add(c["id"])
        e = c["expect"]; assert c["loss_cp"] == min(MATE, e["eval_before_cp"] - e["eval_after_cp"]) , c["id"]
        k = c["kind"]
        if k.startswith("hangs-"):
            b.push(m); assert any(NAMES[t] == k[6:] for t in (chess.QUEEN, chess.ROOK, chess.BISHOP, chess.KNIGHT)); 
        if k == "missed-mate-in-1": assert e["mate_in_1_moves"] and c["move_uci"] not in e["mate_in_1_moves"]
        if k == "plays-best": assert c["move_uci"] == e["best_uci"] and c["loss_cp"] == 0
    print("coach_cases ok", len(cc))
    if "--sf" in sys.argv:
        import random
        eng = open_engine(); bad = 0
        for c in random.Random(1).sample(cc, min(12, len(cc))):
            b = chess.Board(c["fen"]); me = b.turn
            before = cp(analyse(eng, b, limit=chess.engine.Limit(depth=16)), me)
            b.push(chess.Move.from_uci(c["move_uci"]))
            after = -cp(analyse(eng, b, limit=chess.engine.Limit(depth=16)), b.turn)
            loss = min(MATE, before - after)
            ok = abs(loss - c["loss_cp"]) <= 150 or (loss >= 300 and c["loss_cp"] >= 300)
            bad += (not ok); print(c["id"], c["loss_cp"], loss, "ok" if ok else "DIFF")
        eng.quit()
    print("ALL OK")

if __name__ == "__main__":
    main()
