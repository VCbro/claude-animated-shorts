#!/usr/bin/env bash
# Long CPU renders, resumable: split -> swap each segment -> concat -> audio finish.
# Usage: render_segments.sh IN.mp4 OUT.mp4 WORKDIR FPS SEG_SECONDS -- <swap.py video args, e.g. --pair a.png t1.jpg ...>
# Re-running skips segments that are already done.
set -euo pipefail
IN=$1; OUT=$2; WD=$3; FPS=$4; SEG=$5; shift 5; [ "${1:-}" = "--" ] && shift
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$WD/src" "$WD/done"
if [ ! -f "$WD/src/.split" ]; then
  ffmpeg -y -loglevel error -i "$IN" -an -vf "fps=$FPS" -c:v libx264 -preset medium -crf 12 -pix_fmt yuv420p \
    -force_key_frames "expr:gte(t,n_forced*$SEG)" -f segment -segment_time "$SEG" -reset_timestamps 1 "$WD/src/seg%03d.mp4"
  touch "$WD/src/.split"
fi
for s in "$WD"/src/seg*.mp4; do
  o="$WD/done/$(basename "$s")"
  [ -s "$o" ] && continue
  echo "=== $(date +%T) rendering $(basename "$s")"
  python3 "$HERE/swap.py" video --video "$s" --out "$o.tmp.mp4" --video-only "$@" 2>&1 | grep -E "^frame|^done|Error|Traceback" || true
  mv "$o.tmp.mp4" "$o"
done
ls "$WD"/done/seg*.mp4 | sed "s/^/file '/; s/$/'/" > "$WD/list.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$WD/list.txt" -c copy "$WD/silent.mp4"
python3 "$HERE/swap.py" finish --video "$WD/silent.mp4" --audio-from "$IN" --out "$OUT"
echo "=== $(date +%T) ALL DONE -> $OUT"
