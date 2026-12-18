#!/usr/bin/env bash
# Tests for check_sync.sh using synthetic videos (3 s of audio, picture changes at known times).
# Needs ffmpeg. Run from the spike directory: bash tests/test_check_sync.sh
set -uo pipefail
cd "$(dirname "$0")/.."

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
fails=0

# make_video <dir> <colour:seconds>... : picture is the colours in order, audio is a sine of the same length.
make_video() {
  local dir="$1"; shift
  local args=() filter="" n=0 total=0 spec colour secs
  mkdir -p "$dir"
  for spec in "$@"; do
    colour=${spec%%:*}; secs=${spec##*:}
    args+=(-f lavfi -i "color=c=$colour:s=320x180:r=25:d=$secs")
    filter+="[$n:v]"; n=$((n + 1)); total=$(awk -v t="$total" -v s="$secs" 'BEGIN {print t + s}')
  done
  ffmpeg -v error -y "${args[@]}" -f lavfi -i "sine=d=$total" \
    -filter_complex "${filter}concat=n=$n:v=1:a=0[v]" -map "[v]" -map "$n:a" \
    -c:v libx264 -pix_fmt yuv420p -c:a aac "$dir/lecture.mp4"
}

# write_timeline <dir> <seconds>... : timeline.tsv rows are index, png, mp3, duration.
write_timeline() {
  local dir="$1"; shift
  local i=1 s
  : > "$dir/timeline.tsv"
  for s in "$@"; do printf '%s\tslide-%s.png\tslide-%s.mp3\t%s\n' "$i" "$i" "$i" "$s" >> "$dir/timeline.tsv"; i=$((i + 1)); done
}

# expect <name> <dir> <exit code> <text in output>
expect() {
  local name="$1" dir="$2" want="$3" text="$4" got out
  out=$(OUT="$dir" bash check_sync.sh 2>&1); got=$?
  if [ "$got" -eq "$want" ] && grep -q -- "$text" <<<"$out"; then
    echo "PASS $name (exit $got)"
  else
    echo "FAIL $name: exit $got (want $want), want text '$text'"; echo "$out" | sed 's/^/    /'; fails=$((fails + 1))
  fi
}

# 1. A slide change is missing from the picture (red 1 s, white 2 s): must not pass.
make_video "$work/missing" red:1 white:2; write_timeline "$work/missing" 1 1 1
expect "missing slide change is UNVERIFIED, not OK" "$work/missing" 2 "UNVERIFIED"

# 2. Every change present at the right time.
make_video "$work/ok" red:1 white:1 blue:1; write_timeline "$work/ok" 1 1 1
expect "all changes present is OK" "$work/ok" 0 "SYNC OK"

# 3. Second change 0.7 s late (limit is 0.5 s).
make_video "$work/late" red:1 white:1.7 blue:0.3; write_timeline "$work/late" 1 1 1
expect "change off by 0.7 s fails" "$work/late" 1 "SYNC FAILED"

# 4. Total length wrong by 2 s: fails even though the change count is also wrong.
make_video "$work/long" red:1 white:2; write_timeline "$work/long" 1 1 3
expect "total drift fails before unverified" "$work/long" 1 "SYNC FAILED"

# 5. Inputs missing: a clear error and exit 1, never a pass.
mkdir -p "$work/empty"
expect "missing inputs fail with a message" "$work/empty" 1 "missing"

[ "$fails" -eq 0 ] && echo "check_sync: all passed" || { echo "check_sync: $fails failed"; exit 1; }
