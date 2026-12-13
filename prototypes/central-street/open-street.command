#!/bin/bash
# Double-click to walk the Central street: starts a small local web server and opens the page.
# Close this Terminal window (or press Ctrl+C) to stop the server.
cd "$(dirname "$0")"
PORT=8766
if ! lsof -i :$PORT >/dev/null 2>&1; then
  python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
  SERVER=$!
  trap 'kill $SERVER 2>/dev/null' EXIT
  sleep 1
fi
open "http://127.0.0.1:$PORT/index.html?stage=street&f2=1"
echo "Street open at http://127.0.0.1:$PORT — click the street, then use the arrow keys."
echo "East street: http://127.0.0.1:$PORT/index.html?stage=street&f2=1&nb=East"
echo "North street: http://127.0.0.1:$PORT/index.html?stage=street&f2=1&nb=North"
echo "South street: http://127.0.0.1:$PORT/index.html?stage=street&f2=1&nb=South"
echo "West street: http://127.0.0.1:$PORT/index.html?stage=street&f2=1&nb=West"
echo "Press Ctrl+C or close this window to stop."
wait
