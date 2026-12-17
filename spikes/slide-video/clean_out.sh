#!/usr/bin/env bash
# Removes only the files this spike writes into an output directory, so files that were already
# there (or that a caller bind-mounted in) are never touched. Usage: bash clean_out.sh <out_dir>
set -euo pipefail

# shellcheck source=lib.sh
source "$(dirname "$0")/lib.sh"

dir="${1:?usage: clean_out.sh <out_dir>}"
[ -d "$dir" ] || exit 0

rm -f \
  "$dir/deck.pptx" "$dir/deck.pdf" \
  "$dir/lecture.mp4" "$dir/lecture.srt" "$dir/lecture.vtt" \
  "$dir/timeline.tsv" "$dir/timeline.json" "$dir/timings.tsv" \
  "$dir/sync.txt" "$dir/bench.md" "$dir/.expected_starts"
# Numbered per-slide files only (see lib.sh); slide-draft.png and the like are not ours.
remove_owned_slide_files "$dir/audio" mp3
remove_owned_slide_files "$dir/png" png
# Drop the sub-directories only when they are now empty; anything else in them is not ours.
rmdir "$dir/audio" "$dir/png" 2>/dev/null || true
