FROM --platform=$BUILDPLATFORM golang:1.24.8-alpine AS build
ARG TARGETOS
ARG TARGETARCH

# Upstream no longer provides anonymously pullable community images.
ADD --checksum=sha256:be6d0bd3696c3a13a35f02d3a0280b64319c67918b4501c5c3d87f96d000085c https://codeload.github.com/minio/minio/tar.gz/refs/tags/RELEASE.2025-10-15T17-29-55Z /tmp/minio.tar.gz
WORKDIR /src
RUN tar -xzf /tmp/minio.tar.gz --strip-components=1 -C /src
RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -trimpath -o /out/minio .

FROM alpine:3.22.2
LABEL org.opencontainers.image.source="https://github.com/KnowPathAI/knowpath-ai" \
      org.opencontainers.image.licenses="AGPL-3.0-or-later" \
      org.opencontainers.image.version="RELEASE.2025-10-15T17-29-55Z" \
      org.opencontainers.image.url="https://github.com/minio/minio/tree/RELEASE.2025-10-15T17-29-55Z"
RUN apk add --no-cache ca-certificates curl \
    && addgroup -S minio && adduser -S -G minio minio \
    && mkdir -p /data /usr/share/licenses/minio /usr/share/minio \
    && chmod 0755 /usr/share/licenses /usr/share/licenses/minio /usr/share/minio \
    && chown minio:minio /data
COPY --from=build /out/minio /usr/local/bin/minio
COPY --from=build --chmod=0644 /src/LICENSE /usr/share/licenses/minio/LICENSE
COPY --from=build --chmod=0644 /tmp/minio.tar.gz /usr/share/minio/minio-source.tar.gz
USER minio
EXPOSE 9000 9001
ENTRYPOINT ["minio"]
CMD ["server", "/data", "--console-address", ":9001"]
