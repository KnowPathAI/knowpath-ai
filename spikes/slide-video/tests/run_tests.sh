#!/usr/bin/env bash
# Runs all spike tests (inside the Docker image: docker run --rm kpa-slide-video-spike bash tests/run_tests.sh).
set -uo pipefail
cd "$(dirname "$0")/.."
rc=0
bash tests/test_check_sync.sh || rc=1
bash tests/test_clean_out.sh || rc=1
bash tests/test_slide_images.sh || rc=1
exit "$rc"
