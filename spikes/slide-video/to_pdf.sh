#!/usr/bin/env bash
# deck.pptx -> deck.pdf (LibreOffice headless) -> png/slide-N.png (pdftoppm, 1280x720).
set -euo pipefail

OUT="${OUT:-out}"

# Private profile dir: avoids lock clashes with a LibreOffice already open on the machine.
soffice -env:UserInstallation="file://${TMPDIR:-/tmp}/lo-profile-slide-video" \
  --headless --convert-to pdf --outdir "$OUT" "$OUT/deck.pptx"

mkdir -p "$OUT/png"
rm -f "$OUT"/png/slide-*.png
pdftoppm -png -scale-to-x 1280 -scale-to-y 720 "$OUT/deck.pdf" "$OUT/png/slide"

echo "pdf pages: $(pdfinfo "$OUT/deck.pdf" | awk '/^Pages:/ {print $2}'), images: $(find "$OUT/png" -name 'slide-*.png' | wc -l)"
