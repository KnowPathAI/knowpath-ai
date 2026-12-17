# spikes/slide-video

Throwaway spike for SCRUM-305 (S11): can we turn a deck into PPTX, PDF and a narrated MP4 with
the tools picked in `docs/research/slide-video.md`? Not production code and not a service:
nothing here is imported by `services/ai`.

## Pipeline

```
sample_deck.json ──make_deck.py──▶ deck.pptx ──to_pdf.sh──▶ deck.pdf ──▶ png/slide-N.png
        │                                                                      │
        └──────────tts.py (edge-tts)──▶ audio/slide-N.mp3, lecture.srt/.vtt    │
                                              └──────────make_video.sh◀────────┘
                                                        └──▶ lecture.mp4 ──check_sync.sh
```

| File | Does |
|---|---|
| `deck_schema.py` | Pydantic schema of the deck JSON with length limits that stop text overflow |
| `sample_deck.json` | Three hand-written slides (two Vietnamese, one English) with notes and citations; no LLM call. The wiki page ids are made up |
| `make_deck.py` | python-pptx: title, bullets, sources footer, speaker notes |
| `to_pdf.sh` | LibreOffice headless to PDF, then `pdftoppm` to 1280x720 PNGs |
| `tts.py` | Speaker notes to MP3 per slide (parallel, 3 attempts each), subtitles on the video timeline |
| `make_video.sh` | One FFmpeg pass: each image lasts exactly as long as its narration; H.264 + AAC, `+faststart`, soft subtitles |
| `check_sync.sh` | Exit 0 = OK, 1 = audio/video length or a slide change drifts more than 0.5 s, 2 = unverified (scene detection did not find exactly N-1 slide changes; check the frames by hand) |
| `run_all.sh` | Validates the deck, then runs everything and writes `out/bench.md` with timings and tool versions |
| `clean_out.sh` | Removes only the files this spike writes into the output directory (fixed names plus `slide-<number>.png/.mp3`); anything else there, such as `slide-draft.png`, is left alone |
| `lib.sh` | The single definition of those numbered per-slide names, shared by `clean_out.sh` and `to_pdf.sh` (`tts.py` applies the same rule) |
| `tests/` | `bash tests/run_tests.sh`: synthetic-video tests for `check_sync.sh`, tests that existing files in the output directory survive, and a check that only numbered slide images enter the timeline |
| `bench.md` | Measured results of the spike (Vietnamese, feeds `docs/research/slide-video.md`) |
| `pyproject.toml` | ruff and mypy settings copied from `services/ai` |

## Run

Docker (recommended, nothing to install on the host; needs network for edge-tts):

```bash
cd spikes/slide-video
docker build -t kpa-slide-video-spike .
docker run --rm -v "$PWD/out:/spike/out" kpa-slide-video-spike
```

Tests (synthetic videos, no network):

```bash
docker run --rm kpa-slide-video-spike bash tests/run_tests.sh
```

Native: Python 3.12, LibreOffice (Impress), poppler-utils, FFmpeg and the `Noto Sans` font on
`PATH`, then `pip install -r requirements.txt && bash run_all.sh`.

Results land in `out/` (git-ignored): `deck.pptx`, `deck.pdf`, `png/`, `audio/`, `lecture.srt`,
`lecture.vtt`, `lecture.mp4`, `timeline.json`, `bench.md`.

## Known limits

- `edge-tts` is an unofficial client of Microsoft's online voices. Use it for the spike and for dev
  only; production needs an official provider behind the LLM Gateway.
- Word-level timing is not guaranteed: `timeline.json` records per slide whether subtitles came from
  word events, sentence events, or were split proportionally.
- The check that the PPTX opens in PowerPoint without errors is manual; LibreOffice opening it does
  not prove it. It was done by hand (see `bench.md`).
- Slide-change detection is scene detection on the picture, so it can miss a change between two
  near-identical slides. `check_sync.sh` then reports `UNVERIFIED` instead of passing.
