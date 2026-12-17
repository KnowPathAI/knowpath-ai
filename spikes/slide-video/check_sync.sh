#!/usr/bin/env bash
# Acceptance check for SCRUM-305: audio/video drift must stay <= 0.5 s.
# 1. Total: video and audio stream length vs the sum of narration lengths in timeline.tsv.
# 2. Slide changes: the N-1 timestamps where the picture changes vs the expected cumulative starts.
#
# Exit code: 0 = SYNC OK, 1 = SYNC FAILED (measured drift above the limit),
#            2 = SYNC UNVERIFIED (the detector did not find exactly N-1 changes, so the per-slide
#                check could not be done; look at the frames by hand).
set -euo pipefail

OUT="${OUT:-out}"
LIMIT=0.5

for f in timeline.tsv lecture.mp4; do
  if [ ! -s "$OUT/$f" ]; then echo "ERROR: missing or empty $OUT/$f; run the pipeline first"; exit 1; fi
done

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

expected=$(awk -F'\t' '{s += $4} END {printf "%.3f", s}' "$OUT/timeline.tsv")
video=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$OUT/lecture.mp4")
audio=$(ffprobe -v error -select_streams a:0 -show_entries stream=duration -of csv=p=0 "$OUT/lecture.mp4")

failed=0
unverified=0

awk -v e="$expected" -v v="$video" -v a="$audio" -v lim="$LIMIT" 'BEGIN {
  dv = v - e; da = a - e; if (dv < 0) dv = -dv; if (da < 0) da = -da
  printf "expected %.3fs | video %.3fs (drift %.3f) | audio %.3fs (drift %.3f)\n", e, v, dv, a, da
  exit (dv <= lim && da <= lim) ? 0 : 1
}' || failed=1

# Starts of slides 2..N: cumulative narration length up to the previous slide.
awk -F'\t' '{if (NR > 1) print s; s += $4}' "$OUT/timeline.tsv" > "$tmp/expected"

# Scene detection can miss a change between near-identical slides or report extra ones, so the
# detected list is only trusted when it has exactly as many entries as there are changes.
ffmpeg -hide_banner -i "$OUT/lecture.mp4" -an -vf "select='gt(scene,0.005)',showinfo" -f null - 2>&1 \
  | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 | awk '$1 > 0.1' > "$tmp/detected" || true

n_expected=$(wc -l < "$tmp/expected")
n_detected=$(wc -l < "$tmp/detected")

if [ "$n_expected" -ne "$n_detected" ]; then
  echo "UNVERIFIED: expected $n_expected slide changes, detector found $n_detected; check the frames by hand"
  unverified=1
else
  # Same count: pair them in order and compare.
  paste -d' ' "$tmp/expected" "$tmp/detected" | awk -v lim="$LIMIT" '
    NF == 2 {
      d = $1 - $2; if (d < 0) d = -d
      printf "slide change expected %.3fs, detected %.3fs (off by %.3f)\n", $1, $2, d
      if (d > lim) bad = 1
    }
    END { exit bad }' || failed=1
fi

# A measured drift above the limit is a failure even when the per-slide check could not run.
if [ "$failed" -eq 1 ]; then
  echo "SYNC FAILED"
  exit 1
elif [ "$unverified" -eq 1 ]; then
  echo "SYNC UNVERIFIED (not a pass: per-slide check incomplete)"
  exit 2
fi
echo "SYNC OK (<= ${LIMIT}s)"
