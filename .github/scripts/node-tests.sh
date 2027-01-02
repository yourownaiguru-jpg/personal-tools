#!/usr/bin/env bash
# Runs every Node test of the static tools. A test fails if it exits non-zero or prints a line starting with FAIL.
# Usage: .github/scripts/node-tests.sh   (from the repo root)
set -u
fails=0
run() { # dir, script
  local out; out=$(cd "$1" && node "$2" 2>&1); local code=$?
  local bad; bad=$(printf '%s\n' "$out" | grep -cE '^ *FAIL' || true)
  if [ $code -ne 0 ] || [ "$bad" -gt 0 ]; then echo "FAIL $1/$2 (exit $code, $bad FAIL lines)"; printf '%s\n' "$out" | grep -E '^ *FAIL|Error' | head -20; fails=$((fails + 1))
  else echo "ok   $1/$2 ($(printf '%s\n' "$out" | tail -1 | cut -c1-90))"; fi
}
for d in *-coach; do [ -f "$d/tests/validate.mjs" ] && run "$d" tests/validate.mjs; done
for d in *-coach; do [ -f "$d/tests/moves.mjs" ] && run "$d" tests/moves.mjs; done
for d in *-coach; do [ -f "$d/tests/feet.mjs" ] && run "$d" tests/feet.mjs; done
for d in *-coach; do [ -f "$d/tests/hands.mjs" ] && run "$d" tests/hands.mjs; done
run guitar-coach tests/chord_hands.mjs
run guitar-coach tests/pitch.mjs
run guitar-coach tests/songs.mjs
run rubiks-cube-coach tests/cube.test.mjs
run rubiks-cube-coach tests/solve.test.mjs
echo "$fails failing"
exit $(( fails > 0 ))
