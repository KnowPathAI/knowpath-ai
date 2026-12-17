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
  # Names that start like ours but are not numbered: they belong to someone else.
  echo keep > "$1/audio/slide-interview.mp3"; echo keep > "$1/png/slide-draft.png"
  echo keep > "$1/png/slide-1-old.png"; echo keep > "$1/audio/slide-2.mp3.bak"
  echo old > "$1/deck.pptx"; echo old > "$1/lecture.mp4"; echo old > "$1/audio/slide-1.mp3"; echo old > "$1/png/slide-1.png"
}

# 1. Deck does not exist: run_all.sh must fail and leave everything, including old outputs.
seed "$work/bad"
OUT="$work/bad" bash run_all.sh nonexistent.json > "$work/bad.log" 2>&1; rc=$?
check "missing deck exits non-zero" test "$rc" -ne 0
check "missing deck keeps keep.txt" test -f "$work/bad/keep.txt"
check "missing deck keeps nested user files" test -f "$work/bad/mine/data.bin" -a -f "$work/bad/audio/notes.txt"
check "missing deck keeps previous outputs" test -f "$work/bad/deck.pptx"
check "missing deck keeps slide-interview.mp3 and slide-draft.png" test -f "$work/bad/audio/slide-interview.mp3" -a -f "$work/bad/png/slide-draft.png"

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
check "rerun keeps slide-interview.mp3 and slide-draft.png" test -f "$work/rerun/audio/slide-interview.mp3" -a -f "$work/rerun/png/slide-draft.png"
check "rerun keeps slide-1-old.png and slide-2.mp3.bak" test -f "$work/rerun/png/slide-1-old.png" -a -f "$work/rerun/audio/slide-2.mp3.bak"
check "rerun keeps user files inside audio/ and mine/" test -f "$work/rerun/audio/notes.txt" -a -f "$work/rerun/mine/data.bin"
check "png/ and audio/ stay because they hold other files" test -d "$work/rerun/png" -a -d "$work/rerun/audio"
mkdir -p "$work/empty/png" "$work/empty/audio"; echo old > "$work/empty/png/slide-01.png"; echo old > "$work/empty/audio/slide-10.mp3"
bash clean_out.sh "$work/empty"
check "numbered files (slide-01.png, slide-10.mp3) are removed and empty png/ audio/ dropped" test ! -e "$work/empty/png" -a ! -e "$work/empty/audio"
bash clean_out.sh "$work/rerun"
check "second rerun still keeps keep.txt" test -f "$work/rerun/keep.txt"
bash clean_out.sh "$work/does-not-exist"
check "missing directory is not an error" test "$?" -eq 0

# 4. to_pdf.sh for real (LibreOffice + pdftoppm): foreign images survive and are not counted.
seed "$work/pdf"; rm -f "$work/pdf/deck.pptx" "$work/pdf/png/slide-1.png"
python make_deck.py sample_deck.json "$work/pdf/deck.pptx" > /dev/null
OUT="$work/pdf" bash to_pdf.sh > "$work/pdf.log" 2>&1; rc=$?
check "to_pdf.sh succeeds" test "$rc" -eq 0
check "to_pdf.sh keeps slide-draft.png and slide-1-old.png" test -f "$work/pdf/png/slide-draft.png" -a -f "$work/pdf/png/slide-1-old.png"
check "to_pdf.sh produced 3 numbered images" test "$(find "$work/pdf/png" -regextype posix-extended -regex '.*/slide-[0-9]+\.png' | wc -l)" -eq 3
check "to_pdf.sh counts only its own images" grep -q "images: 3$" "$work/pdf.log"

[ "$fails" -eq 0 ] && echo "clean_out: all passed" || { echo "clean_out: $fails failed"; exit 1; }
