"""Fixture 1: perft.json. Node counts computed by python-chess (own recursive perft, bulk counting at last ply)."""
import time, sys
from multiprocessing import Pool
import chess
from common import *

POS = [
 ("startpos", "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "initial position"),
 ("kiwipete", "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", "CPW position 2"),
 ("cpw3", "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", "CPW position 3"),
 ("cpw4", "r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", "CPW position 4"),
 ("cpw4_mirrored", "r2q1rk1/pP1p2pp/Q4n2/bbp1p3/Np6/1B3NBn/pPPP1PPP/R3K2R b KQ - 0 1", "CPW position 4 mirrored"),
 ("cpw5", "rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", "CPW position 5"),
 ("cpw6", "r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10", "CPW position 6"),
 ("ep_pin_rank", "k7/8/8/q1pP3K/8/8/8/8 w - c6 0 1", "en passant illegal: capturing removes both pawns from the 5th rank, exposing king to queen"),
 ("ep_pin_rank_black", "8/8/8/8/k2Pp2Q/8/8/3K4 b - d3 0 1", "black en passant illegal (horizontal pin by white queen)"),
 ("ep_discovered_check", "8/8/8/2k5/2pP4/8/B7/4K3 b - d3 0 3", "black en passant d4xd3 with a bishop behind the pawn line"),
 ("castle_through_check", "r3k2r/8/8/8/8/5q2/8/R3K2R w KQkq - 0 1", "white O-O illegal (f1 attacked), O-O-O legal"),
 ("castle_rook_attacked", "r3k2r/8/8/8/8/8/6r1/R3K2R w KQkq - 0 1", "castling with attacked rook / g1 attacked by rook on g2"),
 ("castle_all", "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", "all four castling rights, nothing in the way"),
 ("promo_capture_black", "n1n5/PPPk4/8/8/8/8/4Kppp/5N1N b - - 0 1", "promotion with capture for both sides"),
 ("promo_capture_white", "r3k3/1P6/8/8/8/8/8/4K3 w q - 0 1", "promotion capture on a8 removes black queenside castling right"),
 ("promo_pin_check", "2K2r2/4P3/8/8/8/8/8/3k4 w - - 0 1", "pawn promotes; check/pin interplay"),
 ("pawn_pin_promo", "3k4/3p4/8/K1P4r/8/8/8/8 b - - 0 1", "king + pawn pin tricks"),
 ("discovered_check_maze", "8/8/8/8/k2Pp2Q/8/8/3K4 w - - 0 1", "same structure as ep_pin_rank_black, white to move, no ep square"),
]

def perft(b, d):
    if d == 1: return b.legal_moves.count()
    n = 0
    for m in b.legal_moves:
        b.push(m); n += perft(b, d - 1); b.pop()
    return n

def divide(b, d):
    r = {}
    for m in sorted(b.legal_moves, key=lambda x: x.uci()):
        b.push(m); r[m.uci()] = 1 if d == 1 else perft(b, d - 1); b.pop()
    return r

def work(item):
    name, fen, desc = item
    b = chess.Board(fen)
    assert b.is_valid(), (name, b.status())
    nodes = []
    t0 = time.time()
    d = 1
    while d <= 6:
        nodes.append(perft(b, d))
        # stop when next depth would exceed ~8M nodes (est. branching 35)
        if nodes[-1] * 35 > 8000000 or d == 6: break
        d += 1
    return {"name": name, "fen": fen, "description": desc, "nodes": nodes, "depth": len(nodes),
            "divide_depth2": divide(b, 2), "py_seconds": round(time.time() - t0, 1)}

def main():
    with Pool(WORKERS) as p:
        res = p.map(work, POS, chunksize=1)
    for r in res: print(r["name"], r["nodes"], r["py_seconds"])
    write_json("perft.json", {"_doc": "nodes[i] = perft(depth i+1); divide_depth2[uci] = nodes after that root move at 1 more ply (i.e. perft(1) from the child). counts by python-chess", "python_chess": chess.__version__, "positions": res})

if __name__ == "__main__":
    main()
