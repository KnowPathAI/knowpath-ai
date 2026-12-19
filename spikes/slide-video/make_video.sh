#!/usr/bin/env bash
# One FFmpeg pass: each slide image is shown for exactly its narration length, then concatenated.
# Reads out/timeline.tsv (index, png, mp3, duration) written by tts.py.
set -euo pipefail

OUT="${OUT:-out}"
FPS=25

inputs=()
filter=""
joined=""
count=0
while IFS=$'\t' read -r _ png mp3 duration; do
  inputs+=(-loop 1 -framerate "$FPS" -t "$duration" -i "$png" -i "$mp3")
  video_in=$((2 * count))
  audio_in=$((2 * count + 1))
  # apad + atrim pin every audio segment to its exact length so a short or long mp3 cannot
  # shift the following slides; the concat filter would otherwise accumulate that error.
  filter+="[${video_in}:v]scale=1280:720,setsar=1,format=yuv420p[v${count}];"
  filter+="[${audio_in}:a]aresample=44100,aformat=channel_layouts=mono,apad=whole_dur=${duration},atrim=0:${duration},asetpts=PTS-STARTPTS[a${count}];"
  joined+="[v${count}][a${count}]"
  count=$((count + 1))
done < "$OUT/timeline.tsv"

filter+="${joined}concat=n=${count}:v=1:a=1[v][a]"
subtitle_in=$((2 * count))

# Soft subtitle track (mov_text) for players, plus lecture.vtt for the web <track> element.
ffmpeg -hide_banner -loglevel error -y \
  "${inputs[@]}" -i "$OUT/lecture.srt" \
  -filter_complex "$filter" \
  -map "[v]" -map "[a]" -map "${subtitle_in}:s" \
  -c:v libx264 -preset medium -crf 23 -tune stillimage -r "$FPS" \
  -c:a aac -b:a 128k \
  -c:s mov_text -metadata:s:s:0 language=vie \
  -movflags +faststart \
  "$OUT/lecture.mp4"

echo "wrote $OUT/lecture.mp4 ($(du -h "$OUT/lecture.mp4" | cut -f1))"
