"""Shared helpers for fixture generation (DEV ONLY; python-chess + Stockfish)."""
import json, os, random, sys, time
import chess, chess.engine

HERE = os.path.dirname(os.path.abspath(__file__))
FIXDIR = os.path.normpath(os.path.join(HERE, "..", "tests", "fixtures"))
OUTDIR = os.path.join(HERE, "out")
PUZZLE_DIR = os.environ.get("PUZZLE_DIR", "/Users/mahadev/Desktop/Claude/personal-tools-coach/chess-practice")
SF_PATH = os.environ.get("STOCKFISH", "/Users/mahadev/Desktop/Claude/Chess/tools/stockfish/stockfish/stockfish-macos-universal")
MATE = 10000  # mate score used when converting to centipawns: mate in n -> +-(10000 - n)
WORKERS = max(1, min(8, (os.cpu_count() or 2) - 2))

def write_json(name, obj):
    os.makedirs(FIXDIR, exist_ok=True)
    p = os.path.join(FIXDIR, name)
    with open(p, "w") as f:
        json.dump(obj, f, separators=(",", ":"), ensure_ascii=False)
    print("wrote %s (%.0f KB)" % (p, os.path.getsize(p) / 1024.0))

def open_engine(hash_mb=64):
    e = chess.engine.SimpleEngine.popen_uci(SF_PATH)
    e.configure({"Threads": 1, "Hash": hash_mb})
    return e

def cp(info, color):
    """Score from `color` point of view in cp, mates converted via MATE."""
    return info["score"].pov(color).score(mate_score=MATE)

def score_obj(info, color):
    s = info["score"].pov(color)
    if s.is_mate():
        return {"mate": s.mate()}
    return {"cp": s.score()}

def analyse(engine, board, **kw):
    return engine.analyse(board, game=object(), **kw)

PV = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 100}
NAMES = {chess.PAWN: "pawn", chess.KNIGHT: "knight", chess.BISHOP: "bishop", chess.ROOK: "rook", chess.QUEEN: "queen", chess.KING: "king"}

# ---------------------------------------------------------------- outcome
def terminal(board):
    """Game-end rule used for all fixtures.
    Automatic (python-chess outcome(claim_draw=False)): checkmate, stalemate,
    insufficient material, 75-move rule (halfmove>=150), fivefold repetition.
    Plus we END THE GAME (as a claimed draw) when the halfmove clock >= 100
    (fifty-move) or the current position has occurred 3 times (threefold; board.is_repetition(3)).
    Returns None or {"termination": str, "winner": "white"|"black"|None}."""
    o = board.outcome(claim_draw=False)
    if o is None:
        if board.halfmove_clock >= 100:
            return {"termination": "fifty-move", "winner": None}
        if board.is_repetition(3):
            return {"termination": "threefold-repetition", "winner": None}
        return None
    t = {"CHECKMATE": "checkmate", "STALEMATE": "stalemate", "INSUFFICIENT_MATERIAL": "insufficient-material",
         "SEVENTYFIVE_MOVES": "seventyfive-moves", "FIVEFOLD_REPETITION": "fivefold-repetition"}[o.termination.name]
    w = None if o.winner is None else ("white" if o.winner else "black")
    return {"termination": t, "winner": w}

# ---------------------------------------------------------------- games
def is_ep(b, m): return b.is_en_passant(m)
def mate_in_1(b):
    out = []
    for m in b.legal_moves:
        b.push(m); ok = b.is_checkmate(); b.pop()
        if ok: out.append(m)
    return out
def stale_in_1(b):
    out = []
    for m in b.legal_moves:
        b.push(m); ok = b.is_stalemate(); b.pop()
        if ok: out.append(m)
    return out

def pick(policy, b, rng, hist):
    moves = list(b.legal_moves)
    if policy == "uniform":
        return rng.choice(moves)
    if policy == "capture":
        c = [m for m in moves if b.is_capture(m)]
        return rng.choice(c) if c and rng.random() < 0.7 else rng.choice(moves)
    if policy == "check":
        c = [m for m in moves if b.gives_check(m)]
        return rng.choice(c) if c and rng.random() < 0.6 else rng.choice(moves)
    if policy == "castle":
        c = [m for m in moves if b.is_castling(m)]
        if c and rng.random() < 0.8: return rng.choice(c)
        dev = [m for m in moves if b.piece_type_at(m.from_square) in (chess.KNIGHT, chess.BISHOP) or (b.piece_type_at(m.from_square) == chess.PAWN and chess.square_file(m.from_square) in (3, 4, 5))]
        return rng.choice(dev) if dev and rng.random() < 0.6 else rng.choice(moves)
    if policy == "pawn":
        c = [m for m in moves if is_ep(b, m)]
        if c: return rng.choice(c)
        c = [m for m in moves if b.piece_type_at(m.from_square) == chess.PAWN]
        return rng.choice(c) if c and rng.random() < 0.7 else rng.choice(moves)
    if policy == "promo":
        c = [m for m in moves if m.promotion]
        if c: return rng.choice(c)
        c = [m for m in moves if b.piece_type_at(m.from_square) == chess.PAWN]
        return rng.choice(c) if c and rng.random() < 0.8 else rng.choice(moves)
    if policy == "mate1":
        c = mate_in_1(b)
        if c: return rng.choice(c)
        safe = []
        for m in moves:
            b.push(m)
            hang = any(b.is_capture(r) and b.piece_type_at(r.to_square) in (chess.QUEEN, chess.ROOK) for r in b.legal_moves)
            b.pop()
            if not hang: safe.append(m)
        return rng.choice(safe) if safe else rng.choice(moves)
    if policy == "stale1":
        c = stale_in_1(b)
        if c and rng.random() < 0.8: return rng.choice(c)
        return rng.choice(moves)
    if policy == "repeat":
        # after a few random plies, undo own previous move whenever legal
        if len(hist) >= 2 and len(hist) > 4:
            back = chess.Move(hist[-2].to_square, hist[-2].from_square)
            if back in b.legal_moves: return back
        return rng.choice(moves)
    if policy == "shuffle":
        # avoid captures / pawn moves / promotions (to run the fifty-move clock)
        c = [m for m in moves if not b.is_capture(m) and b.piece_type_at(m.from_square) != chess.PAWN and not m.promotion]
        return rng.choice(c) if c else rng.choice(moves)
    raise ValueError(policy)

STD = chess.STARTING_FEN
END_KQK = ["4k3/8/8/8/8/8/8/3QK3 w - - 0 1", "8/8/3k4/8/8/2K5/8/6Q1 w - - 0 1", "7k/8/8/8/8/8/8/R3K3 w - - 0 1", "8/4k3/8/8/8/8/1R6/R3K3 w - - 0 1"]
END_STALE = ["k7/8/8/8/8/8/8/KQ6 w - - 0 1", "8/8/8/8/3k4/8/3QK3/8 w - - 0 1", "7k/8/5K2/8/8/8/8/6Q1 w - - 0 1", "4k3/8/8/8/8/8/4P3/3QK3 w - - 0 1"]
END_INSUF = ["4k3/8/8/3n4/8/3N4/8/4K3 w - - 0 1", "4k3/3b4/8/8/2n5/8/3B4/4K3 w - - 0 1", "4k3/8/2n5/8/8/5N2/3N4/4K3 w - - 0 1", "4kb2/8/8/8/8/8/8/2B1K1N1 w - - 0 1", "4k3/2p5/8/8/8/8/2P5/2N1KB2 w - - 0 1"]
END_PROMO = ["8/P6k/8/8/8/8/6Kp/8 w - - 0 1", "4k3/1P4P1/8/8/8/8/1p4p1/4K3 w - - 0 1", "8/2P1k3/8/8/8/8/1p2K3/8 b - - 0 1", "1r2k3/P7/8/8/8/8/6p1/4K1R1 w - - 0 1", "n3k3/1P6/8/8/8/8/6p1/3K2N1 w - - 0 1", "r3k2r/1P4P1/8/8/8/8/1p4p1/R3K2R w KQkq - 0 1"]
END_SHUFFLE = ["8/8/4k3/8/8/2K5/8/R7 w - - %d 60", "8/8/4k3/8/8/2K5/8/7Q b - - %d 60", "4k3/8/8/8/3n4/8/8/2B1K1R1 w - - %d 60", "r3k3/8/8/8/8/8/8/R3K3 w Qq - %d 60"]
EP_START = ["rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3", "rnbqkbnr/pppp1ppp/8/8/3Pp3/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 3",
            "r3k2r/pppp1ppp/8/4pP2/3P4/8/PPP3PP/R3K2R w KQkq e6 0 1", "4k3/p1p5/8/1P1P4/8/8/P1P3PP/4K3 b - - 0 1"]
MID_START = ["r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", "r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NP1N2/PPPBQPPP/R3K2R w KQkq - 0 1"]

def game_plan():
    """150 games: (id, policy, start_fen, max_plies). Fully deterministic."""
    plan = []
    r = random.Random(20240601)
    def add(n, policy, fens, lo, hi, fixed_halfmove=False):
        for _ in range(n):
            f = r.choice(fens)
            if fixed_halfmove: f = f % r.randint(70, 92)
            plan.append((policy, f, r.randint(lo, hi)))
    add(30, "uniform", [STD], 40, 120)
    add(18, "capture", [STD], 60, 120)
    add(10, "check", [STD], 40, 100)
    add(10, "castle", [STD], 40, 100)
    add(4, "castle", MID_START, 30, 80)
    add(8, "pawn", [STD], 40, 100)
    add(6, "pawn", EP_START, 20, 70)
    add(10, "repeat", [STD], 20, 60)
    add(8, "shuffle", END_SHUFFLE, 80, 120, True)
    add(16, "mate1", END_KQK, 60, 120)
    add(6, "stale1", END_STALE, 40, 120)
    add(4, "uniform", END_STALE, 60, 120)
    add(8, "capture", END_INSUF, 40, 120)
    add(12, "promo", END_PROMO, 30, 100)
    assert len(plan) == 150, len(plan)
    return plan

def play_game(i, policy, fen, maxply):
    rng = random.Random(100000 + i)
    b = chess.Board(fen)
    plies = []
    hist = []
    outcome = None
    while len(plies) < maxply:
        outcome = terminal(b)
        if outcome or not any(b.legal_moves): break
        m = pick(policy, b, rng, hist)
        fb = b.fen(); legal = sorted(x.uci() for x in b.legal_moves)
        cap = b.is_capture(m); ep = b.is_en_passant(m); cas = b.is_castling(m); san = b.san(m)
        pt = b.piece_type_at(m.from_square)
        b.push(m); hist.append(m)
        plies.append({"fen_before": fb, "uci": m.uci(), "san": san, "fen_after": b.fen(), "legal_moves_before": legal,
                      "is_check": b.is_check(), "capture": cap, "ep": ep, "castle": cas, "promotion": chess.piece_symbol(m.promotion) if m.promotion else None,
                      "piece": chess.piece_symbol(pt), "halfmove_after": b.halfmove_clock,
                      "threefold_now": b.is_repetition(3)})
    outcome = terminal(b)
    return {"id": i, "policy": policy, "start_fen": fen, "plies": plies, "outcome": outcome, "final_fen": b.fen()}

def generate_games():
    return [play_game(i, *p) for i, p in enumerate(game_plan())]
