#!/usr/bin/env bash
# Serves the repo and opens each coach's tests/smoke.html in headless Chrome (software WebGL). A coach fails if its page
# shows any FAIL line or no PASS line at all. Usage: .github/scripts/smoke-tests.sh [coach ...]   (default: every coach with a smoke test)
set -u
CHROME=${CHROME:-$(command -v google-chrome || command -v chromium || echo "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")}
PORT=${PORT:-8765}
# a longer waiting line than http.server's 5: a page asks for some 30 files at once, and a refused one would leave it half loaded
python3 -c 'import sys,http.server as h; h.ThreadingHTTPServer.request_queue_size=128; h.ThreadingHTTPServer(("127.0.0.1",int(sys.argv[1])),h.SimpleHTTPRequestHandler).serve_forever()' "$PORT" >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
sleep 1
coaches=("$@"); [ ${#coaches[@]} -eq 0 ] && coaches=($(ls -d *-coach | while read d; do [ -f "$d/tests/smoke.html" ] && echo "$d"; done))
fails=0
for c in "${coaches[@]}"; do
  prof=$(mktemp -d)
  out=$(timeout 240 "$CHROME" --headless=new --no-sandbox --user-data-dir="$prof" --use-angle=swiftshader --enable-unsafe-swiftshader \
        --virtual-time-budget=80000 --dump-dom "http://127.0.0.1:$PORT/$c/tests/smoke.html" 2>/dev/null | sed -e 's/<[^>]*>/ /g')
  rm -rf "$prof"
  p=$(printf '%s\n' "$out" | grep -cE '^ ?PASS' || true); f=$(printf '%s\n' "$out" | grep -cE '^ ?FAIL' || true)
  if [ "$f" -gt 0 ] || [ "$p" -eq 0 ]; then echo "FAIL $c: $p pass, $f fail"; printf '%s\n' "$out" | grep -E '^ ?FAIL' | head -10; fails=$((fails + 1))
  else echo "ok   $c: $p pass"; fi
done
echo "$fails failing"
exit $(( fails > 0 ))
