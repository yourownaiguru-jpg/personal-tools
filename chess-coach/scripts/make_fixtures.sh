#!/bin/sh
# Regenerate all dev-only test fixtures into tests/fixtures (needs python3, python-chess, Stockfish).
# Override tools:  STOCKFISH=/path/to/stockfish  PUZZLE_DIR=/path/to/chess-practice
set -e
cd "$(dirname "$0")"
for s in perft random_games puzzles best_moves coach_cases; do
  echo "== $s"; python3 "$s.py"
done
python3 verify_fixtures.py
