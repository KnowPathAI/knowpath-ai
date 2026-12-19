#!/usr/bin/env bash
# Runs the whole spike and writes out/bench.md with per-step timings and tool versions.
set -euo pipefail
cd "$(dirname "$0")"

export OUT="${OUT:-out}"
DECK="${1:-sample_deck.json}"

# Validate the deck before touching $OUT: a bad deck must not cost anyone any files.
python -c 'import sys; from pathlib import Path; from deck_schema import load_deck; load_deck(Path(sys.argv[1]))' "$DECK"

# $OUT may be a bind mount or a directory the caller already uses, so remove only the files this
# spike writes (clean_out.sh) instead of emptying the directory.
mkdir -p "$OUT"
bash clean_out.sh "$OUT"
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
