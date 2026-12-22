# infra

Local infrastructure for SCRUM-298: PostgreSQL, OpenSearch, Redis, RabbitMQ and MinIO.
Ollama is optional. Applications run separately on the host. This stack does not
run migrations or provision application queues, indexes or S3 buckets.

CI/CD workflows live in `.github/workflows/`, not here. Cloud IaC (AWS, Sprint 1+) will live here.

## Run locally

The target is a healthy base stack within 15 minutes after prerequisites are ready;
actual time depends on CPU and network. The previous source-build setup took about
7 minutes on Windows/WSL 2. That historical measurement does not validate the new
registry-based startup: anonymous GHCR access must be verified before acceptance.
Install Docker Engine/Desktop with Linux
containers and Docker Compose v2.20+. Allocate 4 CPUs, 6 GB RAM and 15 GB free disk
to Docker, plus extra resources for optional Ollama models.
On Windows, enable WSL 2 and the Virtual Machine Platform Windows feature, reboot
if requested, then start Docker Desktop. Confirm `docker info` succeeds first.

OpenSearch requires `vm.max_map_count` of at least `262144` on the Linux Docker host.
On Linux, run `sudo sysctl -w vm.max_map_count=262144`; persist the setting as
`vm.max_map_count=262144` in `/etc/sysctl.d/99-opensearch.conf`.
On Windows with Docker Desktop/WSL 2, run from PowerShell:

```powershell
wsl -d docker-desktop -u root -- sysctl -w vm.max_map_count=262144
```

Recheck after restarting Docker/WSL. Other Desktop backends: follow the
[OpenSearch Docker host setup](https://docs.opensearch.org/latest/install-and-configure/install-opensearch/docker/).

OpenSearch also requests unlimited `memlock` through `bootstrap.memory_lock` and
`ulimits.memlock`. Rootless Linux engines may reject this limit: allow memory
locking on the host, or for local development set `bootstrap.memory_lock` to
`"false"` and remove the `ulimits.memlock` block together before retrying.

Services use `restart: "no"` so they stay stopped after Docker or the host restarts;
run `docker compose up -d --wait` when you need the stack again.

From the repository root:

```bash
cd infra
cp .env.example .env
docker compose up -d --wait --wait-timeout 180
docker compose ps
```

MinIO pulls the organization-built
`ghcr.io/knowpathai/minio:RELEASE.2025-10-15T17-29-55Z`, pinned to an immutable
digest in Compose. Normal startup does not compile Go. See
[Publishing and source licensing](#publishing-and-source-licensing) for provenance
and deliberate rebuilds.

**Registry prerequisite:** the package must be Public. At the 2026-12-21 review
retest it was still private: anonymous token requests returned HTTP 401, so the
default startup and its download-inclusive timing remain blocked. A package owner
must change visibility before the team can use this startup without credentials.

The isolated 2026-12-21 runtime regression used an explicitly rebuilt local MinIO
image and cached service images: all six services became healthy in 33.4 seconds;
recreation with retained volumes took 27.4 seconds and a fresh volume reset took
32.7 seconds. These figures exclude image downloads and compilation. Read/write,
authentication rejection, persistence and reset passed; they do not establish the
download-inclusive setup time for the published image.

In PowerShell, copy with
`Copy-Item .env.example .env`. Copy only on first setup to keep your overrides.
`docker compose up` also starts all five services in the foreground. `--wait`
exits successfully only when all enabled services are healthy; image pull time
is separate from its timeout. All following commands run in `infra/`.
From the repo root, the equivalent is `docker compose --project-directory infra up`.

## Ports and local accounts

Defaults match `.env.example`. These are public, disposable development credentials;
never use them outside local development. `.env` is ignored by Git. Keep real
credentials out of the repository. OpenSearch security is disabled locally.
All published ports bind to `127.0.0.1`.

| Service | Host endpoint | Default account / settings |
|---|---|---|
| PostgreSQL | `localhost:5432` | Database `knowpath`, user `knowpath`, password `knowpath` |
| OpenSearch | `http://localhost:9200` | No authentication; single node |
| Redis | `localhost:6379` | No authentication; AOF persistence enabled |
| RabbitMQ AMQP | `localhost:5672` | User `knowpath`, password `knowpath-local`, vhost `knowpath` |
| RabbitMQ management | `http://localhost:15672` | Same RabbitMQ account |
| MinIO S3 API | `http://localhost:9000` | Access key `knowpath`, secret key `knowpath-local`, region `us-east-1` |
| MinIO console | `http://localhost:9001` | Same MinIO account |
| Ollama (profile only) | `http://localhost:11434` | No authentication; no model downloaded automatically |

Change a service's `*_PORT` in `infra/.env` if the host port is occupied, then run
`up` again. Containers use service names and container ports on the shared network:
`postgres:5432`, `opensearch:9200`, `redis:6379`, `rabbitmq:5672`, `minio:9000`.

Core's existing `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` defaults work unchanged.
If PostgreSQL database, port or credentials change, export matching variables in
the shell launching core. Compose's `.env` is not exported to host applications.
Flyway migrations belong to `services/core` (S03). AI must not access PostgreSQL;
its OpenSearch/RabbitMQ/S3 clients are wired in their implementation tasks.
Use path-style S3 addressing for MinIO. Create required buckets in the MinIO
console before application uploads.

## Optional Ollama

```bash
docker compose --profile ollama up -d --wait --wait-timeout 180
docker compose exec ollama ollama list
```

CPU execution is the default; no GPU or model is needed for its healthcheck.
When S10 selects a model, run `docker compose exec ollama ollama pull MODEL_NAME`,
replacing `MODEL_NAME` with that model. Download/inference resources and time are
separate from the base setup target. Stop only Ollama with
`docker compose --profile ollama stop ollama`.

## Healthchecks and troubleshooting

| Service | Healthcheck |
|---|---|
| PostgreSQL | `pg_isready` for the configured database/user |
| OpenSearch | HTTP cluster health reaches yellow or green within 3 seconds |
| Redis | `redis-cli ping` returns `PONG` |
| RabbitMQ | Diagnostics run as the rabbitmq user; node running and listeners accepting connections; 30-second timeout under load |
| MinIO | HTTP `/minio/health/ready` succeeds |
| Ollama | `ollama list` connects to the server |

OpenSearch yellow is expected for replica shards on a single node; Docker still
reports `healthy`.

RabbitMQ diagnostics must run as the broker user: an early root healthcheck can
create a root-owned `.erlang.cookie` before the broker starts and cause `eacces`.
The Compose healthcheck uses `su-exec rabbitmq`; the optional runtime regression
below exercises that early-check case. If an older local container failed this
way, recreate RabbitMQ with the updated configuration; its entrypoint restores
volume ownership without deleting the volume.

```bash
docker compose ps -a
docker compose logs --tail 100 opensearch
docker compose logs --tail 100 rabbitmq
docker compose exec postgres pg_isready -U knowpath -d knowpath
docker compose exec redis redis-cli ping
```

If startup times out, inspect the failing service's logs. OpenSearch bootstrap
errors may require the host setting above; exit code 137 usually means Docker
needs more memory. Missing Docker named pipes or an unreachable daemon require
fixing/starting Docker Desktop. For image pull failures, check registry access
and retry `docker compose pull`. For a GHCR `denied`/`unauthorized` error on MinIO,
check the package visibility; do not treat a successful authenticated pull as
proof that the shared setup works anonymously. Release tags and the MinIO digest
are pinned; upgrade deliberately and repeat health and persistence checks.

## Publishing and source licensing

[Publish MinIO](../.github/workflows/publish-minio.yml) builds the checked-in
[Dockerfile](minio/Dockerfile) for `linux/amd64` and `linux/arm64`, using native Go
cross-compilation. It runs on changes to that Dockerfile or workflow on `main`,
`dev`, and the initial PR branch. The branch push permits bootstrapping before
`workflow_dispatch` becomes available on the default branch. Once merged, remove
the temporary feature branch trigger. Manual dispatch supports later rebuilds.
Only the publish job has `packages: write`; the normal CI gate is unchanged.
The job also pulls its published digest and checks source/license readability,
the source checksum, OCI labels and HTTP readiness on both architectures using
its registry login. This does not verify anonymous access.

1. Run the workflow and confirm the published digest in its summary.
2. A package owner sets [MinIO package visibility](https://github.com/orgs/KnowPathAI/packages/container/minio/settings)
   to Public. GitHub creates packages as private by default; publishing successfully
   does not change that setting. See the
   [GitHub Container registry documentation](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry).
3. With an empty Docker configuration, pull the exact image digest without logging
   in; run the stack, verify health and measure startup including the pull.
4. Update the digest in Compose deliberately. Rebuilding a release tag never
   silently changes the pinned image used by existing checkouts.

The image records repository source, release, revision (in CI) and
`AGPL-3.0-or-later` OCI labels. The
[upstream source headers](https://github.com/minio/minio/blob/RELEASE.2025-10-15T17-29-55Z/main.go)
permit AGPL version 3 or later. The runtime image includes the original
[LICENSE](https://github.com/minio/minio/blob/RELEASE.2025-10-15T17-29-55Z/LICENSE)
at `/usr/share/licenses/minio/LICENSE` and the exact checksum-verified corresponding
source archive at `/usr/share/minio/minio-source.tar.gz`. The Dockerfile records
the upstream archive URL and SHA-256 checksum.

Contributors can explicitly rebuild locally, independently of ordinary startup:

```bash
# From the repository root; requires network access and additional CPU/build space.
docker build --platform linux/amd64 -t knowpath-local/minio:RELEASE.2025-10-15T17-29-55Z infra/minio
node infra/test-compose.mjs
# Optional: requires Docker and pulls the pinned RabbitMQ image if not cached.
node infra/test-compose.mjs --runtime
docker build --check infra/minio
```

Local image tests do not replace verification of the published image or public
registry access. The configuration test uses `.env.example` without modifying
the developer's `.env`; it checks profiles, healthchecks, volumes, loopback ports,
restart policies, the immutable MinIO reference, overrides and required passwords.

## Stop and reset data

```bash
docker compose --profile ollama down
docker compose --profile ollama up -d --wait --wait-timeout 180
```

`down` keeps named volumes: PostgreSQL rows, search indexes, Redis AOF, RabbitMQ
state, MinIO objects and Ollama models. RabbitMQ's fixed hostname keeps its node
identity stable across recreation. PostgreSQL and RabbitMQ bootstrap accounts
initialize only empty volumes; changing `.env` does not change existing accounts.

To permanently delete **all this stack's local data, including models**:

```bash
docker compose --profile ollama down --volumes --remove-orphans
docker compose up -d --wait --wait-timeout 180
```

Re-run core migrations and recreate application buckets/indexes/queues as needed.
