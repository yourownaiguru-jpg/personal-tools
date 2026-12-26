"""Fixture 5: coach_cases.json - ~80 labelled (position, move) cases confirmed by Stockfish depth 16
(eval before vs after the move, mover POV) and by an independent python-chess check (attack maps / brute-force mate search)."""
import json, os, random, sys, time, collections
from multiprocessing import Pool
import chess
from common import *

DEPTH = 16
MAXLEGAL = 60
TARGET = {"hangs-queen": 5, "hangs-rook": 5, "hangs-knight": 6, "hangs-bishop": 6, "missed-mate-in-1": 6, "missed-mate-in-2": 5,
          "missed-free-piece": 7, "allows-mate-in-1": 6, "missed-fork": 5, "plays-best": 6, "good-but-not-best": 5,
          "inaccuracy": 6, "mistake": 6, "blunder": 6}
ORDER = ["missed-mate-in-2", "missed-fork", "allows-mate-in-1", "missed-mate-in-1", "missed-free-piece", "hangs-queen", "hangs-rook",
         "hangs-knight", "hangs-bishop", "blunder", "mistake", "inaccuracy", "good-but-not-best", "plays-best"]
MIN_LOSS = {chess.QUEEN: 600, chess.ROOK: 350, chess.KNIGHT: 200, chess.BISHOP: 200}

# ------------------------------------------------------------ python-chess independent checks
def hanging(b, color, sq):
    """piece of `color` on sq is en prise: attacked by the other side and (undefended or attacked by a cheaper piece),
    and the opponent actually has a LEGAL capture on sq (b.turn must be the opponent)."""
    p = b.piece_at(sq)
    if p is None or p.color != color or p.piece_type in (chess.KING,): return False
    att = b.attackers(not color, sq)
    if not att: return False
    if b.turn != (not color): return False
    if not any(m.to_square == sq for m in b.legal_moves): return False
    if not b.attackers(color, sq): return True
    return min(PV[b.piece_type_at(a)] for a in att) < PV[p.piece_type]

def hanging_pieces(b, color):
    out = []
    for pt in (chess.QUEEN, chess.ROOK, chess.BISHOP, chess.KNIGHT):
        for sq in b.pieces(pt, color):
            if hanging(b, color, sq): out.append((pt, sq))
    return out

def has_mate1(b):
    return any(True for m in b.legal_moves if _mates(b, m))
def _mates(b, m):
    b.push(m); r = b.is_checkmate(); b.pop(); return r
def mate_in_2(b):
    """exists move such that every reply allows mate in 1 (and replies exist)."""
    for m in list(b.legal_moves):
        b.push(m)
        ok = False
        if not b.is_game_over():
            ok = True
            for r in list(b.legal_moves):
                b.push(r)
                if not has_mate1(b): ok = False
                b.pop()
                if not ok: break
        b.pop()
        if ok: return True
    return False
def leads_to_mate2(b, m):
    b.push(m)
    ok = False
    if not b.is_game_over():
        ok = True
        for r in list(b.legal_moves):
            b.push(r)
            if not has_mate1(b): ok = False
            b.pop()
            if not ok: break
    b.pop(); return ok

def is_fork(b, m):
    """quiet move after which the moved piece is safe and attacks >=2 targets (king, or a more valuable piece, or an en-prise piece)."""
    if b.is_capture(m): return False
    mover = b.turn; pt = b.piece_type_at(m.from_square)
    b.push(m)
    try:
        to = m.to_square
        if hanging(b, mover, to) or (pt == chess.KING): return False
        # use opponent-to-move board; to test our hanging, temporarily check attackers
        if b.attackers(not mover, to) and min(PV[b.piece_type_at(a)] for a in b.attackers(not mover, to)) < PV[pt]: return False
        if b.attackers(not mover, to) and not b.attackers(mover, to): return False
        n = 0
        for sq in b.attacks(to):
            t = b.piece_at(sq)
            if t is None or t.color == mover or t.piece_type == chess.PAWN: continue
            if t.piece_type == chess.KING: n += 1; continue
            defended = bool(b.attackers(not mover, sq))
            if PV[t.piece_type] > PV[pt] or not defended: n += 1
        return n >= 2
    finally:
        b.pop()

# ------------------------------------------------------------ Stockfish analysis (workers)
_E = None
def init():
    global _E
    _E = open_engine(128)

def analyse_pos(fen):
    """phase 1: multipv 6 at depth 16; phase 2: depth-16 single-move searches (root_moves) for python-chosen candidate moves."""
    import zlib
    rng = random.Random(zlib.crc32(fen.encode()))
    b = chess.Board(fen); mover = b.turn
    n = b.legal_moves.count()
    lim = chess.engine.Limit(depth=DEPTH)
    infos = _E.analyse(b, lim, multipv=min(6, n), game=object())
    sc = {}
    for rank, inf in enumerate(infos):
        sc[inf["pv"][0].uci()] = (cp(inf, mover), rank)
    best_uci = infos[0]["pv"][0].uci(); bm = chess.Move.from_uci(best_uci)
    cand = []; hang = []; allow = []; others = []
    for m in list(b.legal_moves):
        if m.uci() in sc: continue
        b.push(m)
        if hanging_pieces(b, mover): hang.append(m)
        elif not b.is_game_over() and any(_mates(b, r) for r in list(b.legal_moves)): allow.append(m)
        else: others.append(m)
        b.pop()
    rng.shuffle(hang); rng.shuffle(allow); rng.shuffle(others)
    special = has_mate1(b) or is_fork(b, bm) or (b.is_capture(bm) and not b.is_en_passant(bm))
    cand = hang[:5] + allow[:3] + others[:(8 if special else 3)]
    for m in cand:
        inf = _E.analyse(b, lim, root_moves=[m], game=object())
        sc[m.uci()] = (cp(inf, mover), None)
    return fen, sc

def sf_guided_positions(n_games, seed):
    """pool B: games where SF(depth 4) moves 75% of the time, random otherwise (realistic positions with occasional errors)."""
    rng = random.Random(seed); eng = open_engine(32); out = []
    for g in range(n_games):
        b = chess.Board()
        for ply in range(60):
            if terminal(b) or not any(b.legal_moves): break
            if ply >= 6 and rng.random() < 0.12 and b.legal_moves.count() <= MAXLEGAL: out.append(b.fen())
            if rng.random() < 0.75 and ply >= 2:
                m = eng.analyse(b, chess.engine.Limit(depth=4), game=object())["pv"][0]
            else:
                m = rng.choice(list(b.legal_moves))
            b.push(m)
    eng.quit(); return out

def main():
    t0 = time.time()
    games = generate_games()
    rng = random.Random(5150)
    A, C = [], []
    for g in games:
        for i, p in enumerate(g["plies"]):
            if 6 <= i <= 60 and rng.random() < 0.2:
                (A if g["start_fen"] == STD else C).append(p["fen_after"])
    B = sf_guided_positions(150, 99)
    pool = []
    for src, lst, cap in (("random", A, 200), ("sf-guided", B, 400), ("endgame", C, 400)):
        rng.shuffle(lst)
        for f in lst[:cap]: pool.append((f, src))
    seen = set(); P = []
    for f, s in pool:
        b = chess.Board(f)
        key = f.rsplit(" ", 2)[0]
        if key in seen or terminal(b) or not (2 <= b.legal_moves.count() <= MAXLEGAL): continue
        seen.add(key); P.append((f, s))
    print("pool", len(P), collections.Counter(s for _, s in P), "%.0fs" % (time.time() - t0))
    src = dict(P)
    with Pool(WORKERS, initializer=init) as pl:
        res = pl.map(analyse_pos, [f for f, _ in P], chunksize=2)
    print("analysed %.0fs" % (time.time() - t0))

    # ---- classify every (position, move)
    cands = collections.defaultdict(list)  # kind -> list of case dicts
    for fen, sc in res:
        b = chess.Board(fen); mover = b.turn
        best_uci = min((u for u in sc if sc[u][1] is not None), key=lambda u: sc[u][1]); best = sc[best_uci][0]
        bm = chess.Move.from_uci(best_uci)
        mates = [m.uci() for m in b.legal_moves if _mates(b, m)]
        m2 = (best == MATE - 2 and not mates and mate_in_2(b))
        hp_before = set()
        if not b.is_check():
            bb = b.copy(); bb.turn = not mover; bb.ep_square = None
            hp_before = set(sq for _, sq in hanging_pieces(bb, mover))
        best_fork = is_fork(b, bm)
        best_free = None
        if b.is_capture(bm) and not b.is_en_passant(bm):
            cpt = b.piece_type_at(bm.to_square)
            if cpt in (chess.KNIGHT, chess.BISHOP, chess.ROOK, chess.QUEEN):
                b.push(bm); free = not b.attackers(not mover, bm.to_square); b.pop()
                if free: best_free = cpt
        for uci, (s, rank) in sc.items():
            m = chess.Move.from_uci(uci); loss = min(MATE, best - s)
            tags = []; kinds = []
            san = b.san(m)
            b.push(m)
            hp = hanging_pieces(b, mover)
            allows_m1 = any(_mates(b, r) for r in list(b.legal_moves)) if not b.is_game_over() else False
            b.pop()
            if mates and uci not in mates and loss >= 5000: kinds.append("missed-mate-in-1")
            if m2 and loss >= 1000 and not leads_to_mate2(b, m) and uci not in mates: kinds.append("missed-mate-in-2")
            if allows_m1 and best < 9000 and loss >= 300 and not mates: kinds.append("allows-mate-in-1")
            if best_fork and uci != best_uci and loss >= 200 and not mates and not is_fork(b, m) and not b.is_capture(m) and best < 800: kinds.append("missed-fork")
            if best_free and uci != best_uci and loss >= 200 and not mates and not b.is_capture(m) and 0 <= best < 1500 + 0 and not hp: kinds.append("missed-free-piece")
            if hp and uci != best_uci:
                hp2 = [x for x in hp if x[1] == m.to_square or x[1] not in hp_before]  # moved onto attack, or the move created the en-prise
                if hp2:
                    top = max(hp2, key=lambda x: PV[x[0]])[0]
                    if loss >= MIN_LOSS[top] and not mates and best < 1500:
                        kinds.append("hangs-" + NAMES[top])
            sev = None
            if uci == best_uci and rank == 0: sev = "plays-best"
            elif 5 <= loss <= 30: sev = "good-but-not-best"
            elif 50 <= loss <= 150: sev = "inaccuracy"
            elif 150 < loss < 300: sev = "mistake"
            elif loss >= 300: sev = "blunder"
            if sev: tags.append(sev)
            tags = tags + [k for k in kinds if k not in tags]
            rec = {"fen": fen, "move_uci": uci, "move_san": san, "loss_cp": loss, "best_uci": best_uci, "eval_before_cp": best,
                   "eval_after_cp": s, "tags": tags, "source": src[fen], "n_legal": b.legal_moves.count(), "mates1": mates}
            for k in kinds: cands[k].append(rec)
            # generic severity: only when not already special, and position not already decided
            if sev and not kinds and not hp and not allows_m1 and abs(best) <= 700 and not mates and not (best_fork and uci != best_uci) and not best_free:
                cands[sev].append(rec)

    # ---- select
    cases = []; used = set()
    sel = random.Random(31337)
    short = {}
    for kind in ORDER:
        c = [r for r in cands[kind] if r["fen"] not in used]
        # prefer variety: shuffle, then one per position
        sel.shuffle(c)
        if kind == "plays-best":
            c.sort(key=lambda r: 0 if sel.random() < 0.5 else 1)
        taken = 0
        for r in c:
            if taken >= TARGET[kind]: break
            if r["fen"] in used: continue
            used.add(r["fen"]); taken += 1
            cases.append((kind, r))
        if taken < TARGET[kind]: short[kind] = (taken, TARGET[kind], len(cands[kind]))
    print("candidates per kind", {k: len(v) for k, v in cands.items()}, "short", short)
    out = []
    for n, (kind, r) in enumerate(cases):
        out.append({"id": "cc%02d-%s" % (n + 1, kind), "fen": r["fen"], "move_uci": r["move_uci"], "kind": kind, "loss_cp": r["loss_cp"],
                    "expect": {"label": kind, "move_san": r["move_san"], "best_uci": r["best_uci"], "eval_before_cp": r["eval_before_cp"],
                               "eval_after_cp": r["eval_after_cp"], "tags": r["tags"], "mate_in_1_moves": r["mates1"]},
                    "source": r["source"]})
    write_json("coach_cases.json", {"_doc": "see README", "stockfish": "Stockfish 19", "depth": DEPTH, "mate_score": MATE, "cases": out, "shortfalls": short})
    print(collections.Counter(c["kind"] for c in out), len(out), "%.0fs" % (time.time() - t0))

if __name__ == "__main__":
    main()
