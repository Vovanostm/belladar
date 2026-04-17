# Observability on remote server (Grafana 8092, Loki, Tempo, Prometheus)

## Goal

- Grafana UI on port **8092** (metrics + traces + log Explore).
- **All** container stdout/stderr in **Loki** via Promtail Docker discovery.
- App **8091** with OTEL traces to **Tempo**.
- Host: `vovanostm@158.160.180.92`, deploy root `~/belledar`.

## Steps

1. **Prereq on server**: Docker running; install **Docker Compose v2** plugin if only `docker-compose` v1 (avoids `ContainerConfig` KeyError on Docker 27+).
2. **Sync repo**: `rsync` `docker-compose.yml`, `observability/`, `app/` (exclude `node_modules`, `build`, `.svelte-kit`).
3. **Start stack**: `cd ~/belledar && docker compose up -d --build`.
4. **Internal checks (SSH)**: `docker compose ps`; `curl -sS localhost:8092/api/health`; `curl -sS localhost:8091/`; optional Loki `{container=~".+"}` query.
5. **External checks**: browser to `http://158.160.180.92:8092` and `:8091`; if 8092 refused, open **firewall/security group** for TCP 8092 (and 8091 if needed).
6. **Logs completeness**: In Grafana → Explore → Loki, query `{compose_service=~".+"}` or `{container=~".+"}` and confirm **web**, **grafana**, **loki**, **promtail**, **tempo**, etc.

## Done when

- All compose services **Up**.
- Grafana loads on **8092** from the internet (or documented firewall gap).
- Loki shows logs from **multiple** containers including `web`.
- Tempo shows traces for `belledar-web` after hitting **8091`.

## Execution log (2026-04-12)

- Plan steps run via **subagent (shell)** then fixes applied: removed legacy `belledar_web_1` on **8091**; fixed **Tempo** YAML (`querier.frontend` invalid) and **volume permissions** (`tempo` `user: "0:0"`); **Promtail** scoped to `compose_project=belledar`, **Loki** `reject_old_samples: false`, **drop** stage `older_than: 72h` to avoid Docker log replay 400s.
- **Subagent (browser)**: Grafana **8092**, Loki queries, Tempo `belledar-web` traces — **PASS** on `158.160.180.92`.
