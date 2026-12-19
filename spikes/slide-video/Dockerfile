# Throwaway image for the SCRUM-305 spike. The same package set is what the production
# generation-worker image would need (see docs/research/slide-video.md).
FROM python:3.12-slim-bookworm

RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      libreoffice-impress \
      poppler-utils \
      ffmpeg \
      fontconfig \
      fonts-noto-core \
 && rm -rf /var/lib/apt/lists/* \
 && fc-cache -f

WORKDIR /spike
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .

CMD ["bash", "run_all.sh"]
