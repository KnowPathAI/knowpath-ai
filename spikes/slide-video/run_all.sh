#!/usr/bin/env bash
# Runs the whole spike and writes out/bench.md with per-step timings and tool versions.
set -euo pipefail
cd "$(dirname "$0")"

export OUT="${OUT:-out}"
DECK="${1:-sample_deck.json}"

# Empty the directory instead of removing it: it is a bind mount when run in Docker.
mkdir -p "$OUT"
find "$OUT" -mindepth 1 -delete
: > "$OUT/timings.tsv"

step() {
  local name="$1"
  shift
  local start end
  start=$(date +%s.%N)
  "$@"
  end=$(date +%s.%N)
  awk -v n="$name" -v a="$start" -v b="$end" 'BEGIN {printf "%s\t%.2f\n", n, b - a}' >> "$OUT/timings.tsv"
}

step "pptx (python-pptx)" python make_deck.py "$DECK" "$OUT/deck.pptx"
step "pdf + png (LibreOffice, pdftoppm)" bash to_pdf.sh
step "tts + subtitles (edge-tts)" python tts.py "$DECK" "$OUT"
step "video (FFmpeg)" bash make_video.sh

sync_status=0
bash check_sync.sh | tee "$OUT/sync.txt" || sync_status=$?

{
  echo "# Spike bench ($(date -u +%Y-%m-%dT%H:%MZ))"
  echo
  echo "| Step | Seconds |"
  echo "|---|---|"
  awk -F'\t' '{print "| " $1 " | " $2 " |"} {t += $2} END {printf "| **total** | **%.2f** |\n", t}' "$OUT/timings.tsv"
  echo
  echo "Slides: $(wc -l < "$OUT/timeline.tsv"), narration: $(awk -F'\t' '{s += $4} END {printf "%.1f", s}' "$OUT/timeline.tsv") s"
  echo
  echo '```'
  cat "$OUT/sync.txt"
  echo '```'
  echo
  echo "Tools:"
  echo '```'
  soffice --version | head -1
  ffmpeg -version | head -1
  pdftoppm -v 2>&1 | head -1
  python --version
  pip freeze | grep -iE '^(python-pptx|edge-tts|pydantic|lxml)=='
  echo '```'
} > "$OUT/bench.md"

cat "$OUT/bench.md"
exit "$sync_status"
