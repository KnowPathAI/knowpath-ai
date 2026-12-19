#!/usr/bin/env bash
# Shared by clean_out.sh and to_pdf.sh. One definition of "a file this spike generated", so no script
# deletes or counts anything that merely looks similar (a bare slide-*.png glob also matches
# slide-draft.png). Spike output names are exactly slide-<number>.png (pdftoppm, may be zero-padded)
# and slide-<number>.mp3 (tts.py). tts.py applies the same rule in slide_images().

# owned_slide_files <dir> <png|mp3>: prints the matching files directly inside <dir>, one per line.
owned_slide_files() {
  find "$1" -maxdepth 1 -type f -name "slide-*.$2" 2>/dev/null | grep -E "/slide-[0-9]+\.$2\$" || true
}

# remove_owned_slide_files <dir> <png|mp3>
remove_owned_slide_files() {
  local f
  while IFS= read -r f; do rm -f -- "$f"; done < <(owned_slide_files "$1" "$2")
}
