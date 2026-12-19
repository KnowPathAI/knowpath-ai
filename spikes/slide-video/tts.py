"""Narrate each slide's speaker notes with edge-tts and build subtitles (SCRUM-305 spike).

Usage: python tts.py [deck.json] [out_dir]

Writes, under out_dir:
  audio/slide-N.mp3      one narration per slide, synthesised in parallel
  lecture.srt / .vtt     subtitles on the whole-video timeline
  timeline.tsv           index, png, mp3, duration: input of make_video.sh
  timeline.json          per-slide voice, timing tier and synthesis time, for bench.md

edge-tts is an unofficial client of Microsoft's online voices: fine for a spike and for dev,
not for production (see docs/research/slide-video.md). Needs network access and ffmpeg.
"""

from __future__ import annotations

import asyncio
import json
import re
import subprocess
import sys
import time
from dataclasses import dataclass
from pathlib import Path

import aiohttp
import edge_tts
from edge_tts.exceptions import EdgeTTSException

from deck_schema import Slide, load_deck

VOICES = {"vi": "vi-VN-HoaiMyNeural", "en": "en-US-AriaNeural"}
MAX_CONCURRENCY = 3
# F35: TTS failures are retried. Measured (bench.md): failures came in bursts, each closed
# request cost ~12 s before it was reported; outside a burst 30/30 requests succeeded.
MAX_ATTEMPTS = 5
PCM_RATE = 24000  # edge-tts mp3 is 24 kHz mono; decode at the same rate to count samples
MAX_CUE_CHARS = 42
MIN_CUE_CHARS = 15  # do not break at punctuation below this, it makes flickering cues
MAX_CUE_SECONDS = 5.0
TICKS_PER_SECOND = 10_000_000  # edge-tts offsets are in 100 ns units


@dataclass(frozen=True)
class Span:
    text: str
    start: float
    end: float


@dataclass(frozen=True)
class Cue:
    start: float
    end: float
    text: str


@dataclass(frozen=True)
class Narration:
    index: int
    voice: str
    mp3: Path
    duration: float
    tier: str  # word | sentence | proportional: how precise the TTS timing was
    synth_seconds: float
    attempts: int
    spans: list[Span]


async def _synth_once(text: str, voice: str, boundary: str) -> tuple[bytes, list[Span]]:
    communicate = edge_tts.Communicate(text, voice, boundary=boundary)  # type: ignore[arg-type]
    audio = bytearray()
    spans: list[Span] = []
    async for chunk in communicate.stream():
        kind = chunk["type"]
        if kind == "audio":
            audio.extend(chunk["data"])
        elif kind == boundary:
            start = chunk["offset"] / TICKS_PER_SECOND
            spans.append(Span(chunk["text"], start, start + chunk["duration"] / TICKS_PER_SECOND))
    return bytes(audio), spans


async def _synth_with_retry(text: str, voice: str, boundary: str) -> tuple[bytes, list[Span], int]:
    for attempt in range(1, MAX_ATTEMPTS + 1):
        try:
            audio, spans = await _synth_once(text, voice, boundary)
            if audio:
                return audio, spans, attempt
            error: Exception = RuntimeError("TTS returned no audio")
        except (EdgeTTSException, aiohttp.ClientError, TimeoutError) as exc:
            error = exc
        print(f"WARN tts attempt {attempt}/{MAX_ATTEMPTS} failed: {error!r}", file=sys.stderr)
        if attempt == MAX_ATTEMPTS:
            raise error
        await asyncio.sleep(2 ** (attempt - 1))
    raise AssertionError("unreachable")


def decoded_duration(path: Path) -> float:
    """Exact duration by decoding to PCM; container metadata of VBR mp3 can be off."""
    result = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", str(PCM_RATE), "-"],
        check=True,
        capture_output=True,
    )
    return len(result.stdout) / (2 * PCM_RATE)


def _split_sentences(text: str) -> list[str]:
    return [s for s in re.split(r"(?<=[.!?…])\s+", text.strip()) if s]


def _proportional_spans(text: str, duration: float) -> list[Span]:
    sentences = _split_sentences(text)
    total = sum(len(s) for s in sentences)
    spans: list[Span] = []
    cursor = 0.0
    for sentence in sentences:
        length = duration * len(sentence) / total
        spans.append(Span(sentence, cursor, cursor + length))
        cursor += length
    return spans


async def narrate(index: int, slide: Slide, out_dir: Path, gate: asyncio.Semaphore) -> Narration:
    voice = VOICES[slide.lang]
    mp3 = out_dir / "audio" / f"slide-{index}.mp3"
    async with gate:
        started = time.perf_counter()
        audio, spans, attempts = await _synth_with_retry(slide.notes, voice, "WordBoundary")
        tier = "word"
        if not spans:
            # The service may accept the request but send no word events.
            audio, spans, extra = await _synth_with_retry(slide.notes, voice, "SentenceBoundary")
            attempts += extra
            tier = "sentence"
        synth_seconds = time.perf_counter() - started
    mp3.write_bytes(audio)
    duration = await asyncio.to_thread(decoded_duration, mp3)
    if not spans:
        spans, tier = _proportional_spans(slide.notes, duration), "proportional"
    elif tier == "word":
        spans = restore_punctuation(slide.notes, spans)
    return Narration(index, voice, mp3, duration, tier, synth_seconds, attempts, spans)


def _normalize(token: str) -> str:
    return re.sub(r"\W", "", token).casefold()


def restore_punctuation(notes: str, spans: list[Span]) -> list[Span]:
    """Word events carry bare words; take the original token (with punctuation) from the notes.

    Cue breaks at sentence ends depend on it. Unmatched events keep their own text.
    """
    tokens = notes.split()
    restored: list[Span] = []
    cursor = 0
    for span in spans:
        key = _normalize(span.text)
        match = next(
            (j for j in range(cursor, min(cursor + 3, len(tokens))) if _normalize(tokens[j]) == key), None
        )
        if match is None:
            restored.append(span)
            continue
        restored.append(Span(tokens[match], span.start, span.end))
        cursor = match + 1
    return restored


def _chunk_text(text: str) -> list[str]:
    chunks: list[str] = []
    line = ""
    for word in text.split():
        candidate = f"{line} {word}".strip()
        if len(candidate) > MAX_CUE_CHARS and line:
            chunks.append(line)
            line = word
        else:
            line = candidate
    if line:
        chunks.append(line)
    return chunks


def build_cues(narration: Narration, offset: float) -> list[Cue]:
    cues: list[Cue] = []
    if narration.tier == "word":
        words: list[Span] = []

        def flush() -> None:
            if words:
                cues.append(
                    Cue(offset + words[0].start, offset + words[-1].end, " ".join(w.text for w in words))
                )
                words.clear()

        for span in narration.spans:
            # Break before a word that would overflow the line, so no cue ends with a lone word.
            if words and len(" ".join(w.text for w in words)) + 1 + len(span.text) > MAX_CUE_CHARS:
                flush()
            words.append(span)
            ends_clause = re.search(r"[.!?…,;:]$", span.text) is not None
            too_long = span.end - words[0].start > MAX_CUE_SECONDS
            if too_long or (ends_clause and len(" ".join(w.text for w in words)) >= MIN_CUE_CHARS):
                flush()
        flush()
    else:
        for span in narration.spans:
            chunks = _chunk_text(span.text)
            total = sum(len(c) for c in chunks)
            cursor = span.start
            for chunk in chunks:
                length = (span.end - span.start) * len(chunk) / total
                cues.append(Cue(offset + cursor, offset + cursor + length, chunk))
                cursor += length
    return cues


def _timestamp(seconds: float, separator: str) -> str:
    millis = round(seconds * 1000)
    hours, rest = divmod(millis, 3_600_000)
    minutes, rest = divmod(rest, 60_000)
    secs, ms = divmod(rest, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}{separator}{ms:03d}"


def write_subtitles(cues: list[Cue], out_dir: Path) -> None:
    srt = [
        f"{i}\n{_timestamp(c.start, ',')} --> {_timestamp(c.end, ',')}\n{c.text}\n"
        for i, c in enumerate(cues, start=1)
    ]
    vtt = [f"{_timestamp(c.start, '.')} --> {_timestamp(c.end, '.')}\n{c.text}\n" for c in cues]
    (out_dir / "lecture.srt").write_text("\n".join(srt), encoding="utf-8")
    (out_dir / "lecture.vtt").write_text("WEBVTT\n\n" + "\n".join(vtt), encoding="utf-8")


_SLIDE_IMAGE = re.compile(r"slide-(\d+)\.png")


def slide_images(png_dir: Path) -> list[Path]:
    """Images pdftoppm wrote (slide-<number>.png) in slide order; other files in the folder are not ours."""
    if not png_dir.is_dir():
        return []
    found = [(int(m.group(1)), p) for p in png_dir.iterdir() if (m := _SLIDE_IMAGE.fullmatch(p.name))]
    return [p for _, p in sorted(found)]


async def run(deck_path: Path, out_dir: Path) -> None:
    deck = load_deck(deck_path)
    pngs = slide_images(out_dir / "png")
    if len(pngs) != len(deck.slides):
        raise SystemExit(f"{len(pngs)} slide images in {out_dir / 'png'}, deck has {len(deck.slides)} slides")
    (out_dir / "audio").mkdir(parents=True, exist_ok=True)

    gate = asyncio.Semaphore(MAX_CONCURRENCY)
    started = time.perf_counter()
    narrations = await asyncio.gather(
        *(narrate(i, slide, out_dir, gate) for i, slide in enumerate(deck.slides, start=1))
    )
    wall_seconds = time.perf_counter() - started

    cues: list[Cue] = []
    offset = 0.0
    for narration in narrations:
        cues.extend(build_cues(narration, offset))
        offset += narration.duration
    write_subtitles(cues, out_dir)

    rows = [f"{n.index}\t{png}\t{n.mp3}\t{n.duration:.3f}" for n, png in zip(narrations, pngs, strict=True)]
    (out_dir / "timeline.tsv").write_text("\n".join(rows) + "\n", encoding="utf-8")
    report = {
        "tts_wall_seconds": round(wall_seconds, 2),
        "slides": [
            {
                "index": n.index,
                "voice": n.voice,
                "timing_tier": n.tier,
                "audio_seconds": round(n.duration, 3),
                "synth_seconds": round(n.synth_seconds, 2),
                "attempts": n.attempts,
            }
            for n in narrations
        ],
    }
    (out_dir / "timeline.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    summary = f"narrated {len(narrations)} slides in {wall_seconds:.1f}s"
    print(f"{summary}, total audio {offset:.1f}s, {len(cues)} cues")
    for n in narrations:
        print(f"  slide {n.index}: {n.voice}, {n.duration:.2f}s audio, timing={n.tier}")


def main() -> None:
    deck_path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("sample_deck.json")
    out_dir = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("out")
    asyncio.run(run(deck_path, out_dir))


if __name__ == "__main__":
    main()
