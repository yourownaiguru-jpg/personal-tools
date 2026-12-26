"""Fixture 4: best_moves.json - 250 positions from random games (ply 8..60), Stockfish depth 14 multipv 3."""
import random
from multiprocessing import Pool
import chess
from common import *

DEPTH = 14
_E = None
def init():
    global _E
    _E = open_engine(64)

def work(item):
    fen, ply, gid = item
    b = chess.Board(fen); mover = b.turn
    infos = _E.analyse(b, chess.engine.Limit(depth=DEPTH), multipv=min(3, b.legal_moves.count()), game=object())
    lines = []
    for inf in infos:
        pv = inf["pv"]; bb = b.copy(); san = bb.san(pv[0])
        lines.append({"uci": pv[0].uci(), "san": san, "score": score_obj(inf, mover), "score_cp": cp(inf, mover), "pv": [m.uci() for m in pv[:6]]})
    npieces = chess.popcount(b.occupied)
    return {"fen": fen, "game": gid, "ply": ply, "pieces": npieces, "phase": "opening" if npieces >= 28 else ("middlegame" if npieces >= 14 else "endgame"),
            "n_legal": b.legal_moves.count(), "best": lines[0]["uci"], "score": lines[0]["score"], "lines": lines}

def main():
    games = generate_games()
    rng = random.Random(4242)
    cands = {"opening": [], "middlegame": [], "endgame": []}
    seen = set()
    for g in games:
        for i, p in enumerate(g["plies"]):
            if 8 <= i <= 60 and p["fen_after"] not in seen:
                b = chess.Board(p["fen_after"])
                if b.legal_moves.count() < 2 or terminal(b): continue
                n = chess.popcount(b.occupied)
                ph = "opening" if n >= 28 else ("middlegame" if n >= 14 else "endgame")
                seen.add(p["fen_after"]); cands[ph].append((p["fen_after"], i + 1, g["id"]))
    print({k: len(v) for k, v in cands.items()})
    pick = []
    for ph, want in (("opening", 60), ("middlegame", 90), ("endgame", 100)):
        c = cands[ph]; rng.shuffle(c); pick += c[:want]
    # top up to 250 from whatever remains
    rest = [x for v in cands.values() for x in v if x not in pick]; rng.shuffle(rest)
    pick += rest[:250 - len(pick)]
    pick = pick[:250]
    with Pool(WORKERS, initializer=init) as pool:
        res = pool.map(work, pick, chunksize=4)
    import collections
    print(collections.Counter(r["phase"] for r in res), len(res))
    write_json("best_moves.json", {"_doc": "see README", "stockfish": "Stockfish 19", "depth": DEPTH, "multipv": 3, "positions": res})

if __name__ == "__main__":
    main()
