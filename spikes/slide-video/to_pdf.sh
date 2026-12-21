#!/usr/bin/env bash
# deck.pptx -> deck.pdf (LibreOffice headless) -> png/slide-N.png (pdftoppm, 1280x720).
set -euo pipefail

# shellcheck source=lib.sh
source "$(dirname "$0")/lib.sh"

OUT="${OUT:-out}"

# Private profile dir: avoids lock clashes with a LibreOffice already open on the machine.
soffice -env:UserInstallation="file://${TMPDIR:-/tmp}/lo-profile-slide-video" \
  --headless --convert-to pdf --outdir "$OUT" "$OUT/deck.pptx"

mkdir -p "$OUT/png"
remove_owned_slide_files "$OUT/png" png
pdftoppm -png -scale-to-x 1280 -scale-to-y 720 "$OUT/deck.pdf" "$OUT/png/slide"

echo "pdf pages: $(pdfinfo "$OUT/deck.pdf" | awk '/^Pages:/ {print $2}'), images: $(owned_slide_files "$OUT/png" png | wc -l)"
