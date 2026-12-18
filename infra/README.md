# infra

Local infrastructure for SCRUM-298: PostgreSQL, OpenSearch, Redis, RabbitMQ and MinIO.
Ollama is optional. Applications run separately on the host. This stack does not
run migrations or provision application queues, indexes or S3 buckets.

## Run locally

The base stack was verified healthy within about 7 minutes on Windows/WSL 2 with
12 CPUs and 7.6 GiB available to Docker, including first service image downloads
and the MinIO build. Docker itself was already installed; some shared image layers
were cached. The target is at most 15 minutes after prerequisites are ready;
actual time depends on CPU and network.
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

MinIO is built automatically from the official `RELEASE.2025-10-15T17-29-55Z`
source archive with a pinned SHA-256 checksum, using a multi-stage Dockerfile.
Its upstream Docker Hub/Quay images no longer allow anonymous pulls. The local
build avoids requiring registry credentials or trusting a third-party mirror.
Docker's build cache keeps subsequent starts fast; no host Go installation is needed.
See the [upstream release](https://github.com/minio/minio/releases/tag/RELEASE.2025-10-15T17-29-55Z).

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
| RabbitMQ | Node running and listeners accepting connections; 30-second timeout for diagnostics under load |
| MinIO | HTTP `/minio/health/ready` succeeds |
| Ollama | `ollama list` connects to the server |

OpenSearch yellow is expected for replica shards on a single node; Docker still
reports `healthy`.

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
and retry `docker compose pull --ignore-buildable`. For MinIO build failures,
check access to GitHub/codeload, `proxy.golang.org` and Alpine package repositories,
then retry `docker compose build minio`. Release tags are pinned; upgrade deliberately
and repeat health and persistence checks.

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
CI/CD (S06) and cloud IaC belong to separate tasks.
