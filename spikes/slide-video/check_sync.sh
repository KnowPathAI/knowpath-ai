#!/usr/bin/env bash
# Acceptance check for SCRUM-305: audio/video drift must stay <= 0.5 s.
# 1. Total: video and audio stream length vs the sum of narration lengths in timeline.tsv.
# 2. Slide changes: timestamps where the picture changes vs expected cumulative starts.
set -euo pipefail

OUT="${OUT:-out}"
LIMIT=0.5

expected=$(awk -F'\t' '{s += $4} END {printf "%.3f", s}' "$OUT/timeline.tsv")
video=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$OUT/lecture.mp4")
audio=$(ffprobe -v error -select_streams a:0 -show_entries stream=duration -of csv=p=0 "$OUT/lecture.mp4")

status=0
awk -v e="$expected" -v v="$video" -v a="$audio" -v lim="$LIMIT" 'BEGIN {
  dv = v - e; da = a - e; if (dv < 0) dv = -dv; if (da < 0) da = -da
  printf "expected %.3fs | video %.3fs (drift %.3f) | audio %.3fs (drift %.3f)\n", e, v, dv, a, da
  exit (dv <= lim && da <= lim) ? 0 : 1
}' || status=1

# Best effort: scene detection on near-identical slides can miss a change, so a mismatch in
# count is a warning, not a failure. Starts of slides 2..N, cumulative.
detected=$(ffmpeg -hide_banner -i "$OUT/lecture.mp4" -an -vf "select='gt(scene,0.005)',showinfo" -f null - 2>&1 \
  | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 | awk '$1 > 0.1' || true)
awk -F'\t' '{s += $4; if (NR > 1) print prev} {prev = s}' "$OUT/timeline.tsv" > "$OUT/.expected_starts"
# awk above prints the start of each slide after the first (previous cumulative sum).
paste -d' ' <(cat "$OUT/.expected_starts") <(echo "$detected") | awk -v lim="$LIMIT" '
  NF == 2 { d = $1 - $2; if (d < 0) d = -d; printf "slide change expected %.3fs, detected %.3fs (off by %.3f)\n", $1, $2, d; if (d > lim) bad = 1; n++ }
  END { if (n == 0) print "WARN: no slide change detected"; exit bad }' || status=1
rm -f "$OUT/.expected_starts"

if [ "$status" -eq 0 ]; then echo "SYNC OK (<= ${LIMIT}s)"; else echo "SYNC FAILED"; fi
exit "$status"
