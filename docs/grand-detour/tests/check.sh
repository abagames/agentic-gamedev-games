#!/usr/bin/env bash
# All checks, side by side: check.sh unit | web. Run one after the other: each uses most of the machine for 2 to 3 minutes, or more when the computer itself is slow; hence the long limits.
cd "$(dirname "$0")/.." || exit 1; O=$(mktemp -d); L=(); bad=0
if [ "$1" = web ]; then
  npm run build > "$O/build" 2>&1 || { cat "$O/build"; exit 1; }
  P=$((8800 + RANDOM % 900)); python3 -m http.server $P --bind 127.0.0.1 --directory ../.. > /dev/null 2>&1 & S=$!; sleep 1
  n=0; for f in input input-free input-replay input-leap input-duel input-final input-points input-herd input-fish input-bowl input-car input-pipe input-pad; do [ $((n++)) = 4 ] && { for p in "${L[@]}"; do wait "$p" || bad=1; done; L=(); } # four browsers at a time
    (timeout 280 node tests/$f.mjs http://127.0.0.1:$P/docs/grand-detour/ > "$O/$f" 2>&1; r=$?; tail -12 "$O/$f"; [ $r = 124 ] && echo "$f: OUT OF TIME"; exit $r) & L+=($!); done
else
  for f in $(ls -S tests/*.test.ts); do while [ "$(jobs -rp | wc -l)" -ge 5 ]; do sleep 0.2; done # five at a time: all at once overload the machine and run out of time
    (timeout 280 node --test "$f" > "$O/$(basename "$f")" 2>&1; r=$?; echo "$(basename "$f") $(grep -E '^ℹ (pass|fail)' "$O/$(basename "$f")" | tr '\n' ' ')$([ $r = 124 ] && echo 'OUT OF TIME')"; exit $r) & L+=($!); done
fi
for p in "${L[@]}"; do wait "$p" || bad=1; done; [ -n "$S" ] && kill $S
grep -hE -A8 'AssertionError|^  .*Error' "$O"/*.ts 2> /dev/null | head -60; rm -r "$O"; [ $bad = 0 ] && echo 'ALL OK' || echo FAILED; exit $bad
