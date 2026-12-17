#!/usr/bin/env bash
# Tests that a run never deletes files it did not create. Needs python with pydantic (deck_schema).
# Run from the spike directory: bash tests/test_clean_out.sh
set -uo pipefail
cd "$(dirname "$0")/.."

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
fails=0

check() { # check <name> <command...>
  local name="$1"; shift
  if "$@"; then echo "PASS $name"; else echo "FAIL $name"; fails=$((fails + 1)); fi
}

seed() { # a directory with someone else's files plus leftovers of a previous run
  mkdir -p "$1/audio" "$1/png" "$1/mine"
  echo keep > "$1/keep.txt"; echo keep > "$1/audio/notes.txt"; echo keep > "$1/mine/data.bin"
  echo old > "$1/deck.pptx"; echo old > "$1/lecture.mp4"; echo old > "$1/audio/slide-1.mp3"; echo old > "$1/png/slide-1.png"
}

# 1. Deck does not exist: run_all.sh must fail and leave everything, including old outputs.
seed "$work/bad"
OUT="$work/bad" bash run_all.sh nonexistent.json > "$work/bad.log" 2>&1; rc=$?
check "missing deck exits non-zero" test "$rc" -ne 0
check "missing deck keeps keep.txt" test -f "$work/bad/keep.txt"
check "missing deck keeps nested user files" test -f "$work/bad/mine/data.bin" -a -f "$work/bad/audio/notes.txt"
check "missing deck keeps previous outputs" test -f "$work/bad/deck.pptx"

# 2. Invalid deck (schema error) behaves the same.
echo '{"slides": []}' > "$work/empty.json"
seed "$work/invalid"
OUT="$work/invalid" bash run_all.sh "$work/empty.json" > "$work/invalid.log" 2>&1; rc=$?
check "invalid deck exits non-zero" test "$rc" -ne 0
check "invalid deck keeps keep.txt" test -f "$work/invalid/keep.txt"

# 3. clean_out.sh (what a rerun does first): removes its own outputs, nothing else, and is repeatable.
seed "$work/rerun"
bash clean_out.sh "$work/rerun"
check "rerun removes own outputs" test ! -e "$work/rerun/deck.pptx" -a ! -e "$work/rerun/lecture.mp4" -a ! -e "$work/rerun/audio/slide-1.mp3" -a ! -e "$work/rerun/png/slide-1.png"
check "rerun keeps keep.txt" test -f "$work/rerun/keep.txt"
check "rerun keeps user files inside audio/ and mine/" test -f "$work/rerun/audio/notes.txt" -a -f "$work/rerun/mine/data.bin"
check "rerun removes now-empty png/" test ! -d "$work/rerun/png"
bash clean_out.sh "$work/rerun"
check "second rerun still keeps keep.txt" test -f "$work/rerun/keep.txt"
bash clean_out.sh "$work/does-not-exist"
check "missing directory is not an error" test "$?" -eq 0

[ "$fails" -eq 0 ] && echo "clean_out: all passed" || { echo "clean_out: $fails failed"; exit 1; }
