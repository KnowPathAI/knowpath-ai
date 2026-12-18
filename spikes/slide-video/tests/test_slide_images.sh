#!/usr/bin/env bash
# tts.py must put only the images pdftoppm wrote (slide-<number>.png) into the timeline, in slide order.
# Needs the spike's Python packages. Run from the spike directory: bash tests/test_slide_images.sh
set -uo pipefail
cd "$(dirname "$0")/.."

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

mkdir -p "$work/png"
for n in slide-1.png slide-2.png slide-10.png slide-draft.png slide-2-old.png slide-3.png.bak notes.png; do : > "$work/png/$n"; done

got=$(python -c 'import sys; from pathlib import Path; from tts import slide_images
print(",".join(p.name for p in slide_images(Path(sys.argv[1]))))' "$work/png")
want="slide-1.png,slide-2.png,slide-10.png"
if [ "$got" = "$want" ]; then echo "PASS only numbered images, in numeric order"; else echo "FAIL got '$got', want '$want'"; fails=1; fi

got=$(python -c 'import sys; from pathlib import Path; from tts import slide_images
print(len(slide_images(Path(sys.argv[1]))))' "$work/no-such-dir")
if [ "$got" = "0" ]; then echo "PASS missing png directory gives no images"; else echo "FAIL missing directory gave '$got'"; fails=1; fi

[ "${fails:-0}" -eq 0 ] && echo "slide_images: all passed" || { echo "slide_images: failed"; exit 1; }
