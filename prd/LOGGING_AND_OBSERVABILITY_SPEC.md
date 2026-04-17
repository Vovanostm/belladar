# Logging and Observability Specification

**Project**: Belledar (SvelteKit storefront + Bitrix24)  
**Version**: 1.0.0  
**Date**: 2026-04-12  
**Status**: specification (implementation partial; see repo `docker-compose.yml`, `app/src/hooks.server.ts`, `app/src/lib/server/logger.ts`, `observability/`)

---

## 1. Purpose

Define **what** is logged, **how** it is correlated, **where** it is stored and visualized, and **how** monitoring is deployed **safely**. Enable parallel delivery across independent workstreams.

### 1.1 Goals

| ID | Goal |
|----|------|
| G1 | Every **browser/server HTTP request** to the storefront produces structured logs and (when OTEL is on) a trace span with latency and status. |
| G2 | **Outbound Bitrix24 REST** calls produce structured logs and spans: method, duration, outcome class (success / 4xx / 5xx / network), **no secrets or full PII** in payloads. |
| G3 | **Service resources** (CPU, memory, container metrics) are visible in Grafana via Prometheus + cAdvisor (or successor). |
| G4 | Operators can pivot **trace_id** ↔ **logs** in Grafana (Loki derived fields + Tempo). |
| G5 | Production monitoring is **network-isolated** by default; public exposure only via hardened entry (TLS + auth + allowlist). |

### 1.2 Non-goals

- Full **RUM** (browser Real User Monitoring) and session replay (optional future phase).
- **SIEM** integration, legal hold, and long-term compliance archiving (reference only).
- Replacing Bitrix24 as system of record for business audit (logs are operational, not legal ledger).

---

## 2. Log and trace model

### 2.1 Standard fields (JSON logs, Pino)

All server log lines SHOULD include where applicable:

| Field | Type | Source |
|-------|------|--------|
| `time` | ISO8601 | Pino |
| `level` | string | Pino |
| `msg` | string | event name |
| `service` | string | `belledar-web` |
| `requestId` | string | `hooks.server.ts` |
| `trace_id` | string (32 hex) | OpenTelemetry active span → `hooks` child logger |
| `component` | string | e.g. `bitrix24`, `redis`, `http` |

**Forbidden in log values**: webhook URLs, `BITRIX24_WEBHOOK_SECRET`, raw passwords, full credit card numbers, full national IDs. Use **redaction** or **hashes** for debugging identifiers when needed.

### 2.2 HTTP request events (user traffic)

**Event**: `http_request` (already emitted in `handle`).

| Field | Required | Notes |
|-------|----------|--------|
| `method` | yes | |
| `path` | yes | pathname only; **no** raw `search` by default (PII in query strings) |
| `status` | yes | response status |
| `ms` | yes | server processing time |

**Future enhancement (spec)**:

- Optional `routeId` / SvelteKit route id when stable.
- Optional `user_agent` **truncated** (e.g. first 120 chars) behind `LOG_HTTP_USER_AGENT=1`.
- Query logging: only **allowlisted** keys (e.g. `page`, `category`) via sanitizer.

### 2.3 Bitrix24 outbound events

**Events** (to implement per this spec):

| Event | Level | When |
|-------|-------|------|
| `bitrix_request_start` | debug | optional; behind `LOG_BITRIX_DEBUG=1` |
| `bitrix_request` | info | each completed call (success) |
| `bitrix_request_error` | warn/error | failures after retries exhausted |

**Fields** (success / failure):

| Field | Notes |
|-------|--------|
| `method` | Bitrix method name, e.g. `catalog.product.list` |
| `duration_ms` | round-trip time |
| `outcome` | `success` \| `client_error` \| `server_error` \| `network_error` |
| `http_status` | if available from SDK |
| `bitrix_error` | sanitized code/message only; **no** full response body by default |
| `params_summary` | optional: allowlisted keys + lengths only (e.g. `{ filterKeys: ['iblockId'], start: 0 }`) |

**Response body**: never log full JSON; cap **structured** excerpt at **512 bytes** if `LOG_BITRIX_RESPONSE_SAMPLE=1` for staging only.

**OpenTelemetry**: wrap `callMethod` / `callWithRetry` in a named span `bitrix24.call` with attributes: `bitrix.method`, `bitrix.outcome`, `http.status_code` (if any).

### 2.4 Infrastructure metrics (not application logs)

| Signal | Tool | Content |
|--------|------|---------|
| Container CPU / memory / fs | Prometheus ← cAdvisor | per-container series |
| Prometheus self-monitoring | Prometheus | `up`, scrape duration |
| App **health** | Docker healthcheck + optional `/` probe | binary up/down |

Optional later: **Node.js event loop lag** / **GC** via `prom-client` + scrape endpoint (new phase).

---

## 3. Visualization (Grafana)

### 3.1 Datasources

- **Loki**: all Pino stdout from `web` + Promtail-discovered stack containers (scoped by compose project in current setup).
- **Tempo**: traces from Node OTEL → collector → Tempo.
- **Prometheus**: metrics including cAdvisor.

### 3.2 Required operator workflows

1. **Find slow pages**: Loki `{compose_service="web"} |= "http_request"` with `ms > 1000` or Explore → Tempo duration filter.
2. **Bitrix incidents**: Loki `|= "bitrix_request"` or `bitrix_request_error`; correlate `trace_id` to Tempo.
3. **Capacity**: Grafana dashboard — container CPU/memory (existing overview + drill-down).

### 3.3 Dashboards (deliverables)

| Dashboard | Owner workstream | Priority |
|-----------|------------------|----------|
| HTTP overview (rate, p95 `ms`, 5xx count) | W3 | P0 |
| Bitrix overview (calls/min, error rate, p95 duration) | W3 | P0 |
| Infra — containers | W3 (extend existing) | P1 |

---

## 4. Secure placement of monitoring

### 4.1 Threat model (short)

- Grafana and Prometheus expose powerful data; **anonymous** access must not face the public Internet in production.
- OTLP ports must not be reachable from untrusted networks (scraping or spam traces).
- Loki/Promtail paths must not leak other tenants’ containers if host is shared (use **compose-scoped** Promtail filters as today).

### 4.2 Recommended network layout

```mermaid
flowchart LR
  subgraph public [Public Internet]
    U[Users]
  end
  subgraph edge [Edge]
    P[TLS reverse proxy]
 end
  subgraph appnet [App network]
    W[web :8091]
  end
  subgraph obsnet [Observability network]
    G[Grafana :3000 internal]
    Pr[Prometheus]
    L[Loki]
    T[Tempo]
    C[OTEL Collector]
  end
  U --> P
  P --> W
  W --> C
  C --> T
  W --> Loki_out[Pino stdout]
  Loki_out -.->|Promtail| L
  G --> Pr
  G --> L
  G --> T
```

### 4.3 Hardening checklist (production)

| # | Control |
|---|--------|
| H1 | **No** host publish for OTLP; only `web` → `otel-collector` on Docker network (use `docker-compose.local-otel-ports.yaml` only on dev laptops, bind **127.0.0.1**). |
| H2 | Grafana: `GF_AUTH_ANONYMOUS_ENABLED=false`, strong `GF_SECURITY_ADMIN_PASSWORD` or **OIDC** (Google/GitHub/Keycloak). |
| H3 | Grafana listens **only on private interface** or is reached via **SSH tunnel** / **VPN**; if public, put behind **reverse proxy** (Caddy/Traefik/nginx) with **TLS**, **rate limit**, **IP allowlist** where possible. |
| H4 | **Separate** security group / firewall rule: storefront port (443→app) **≠** Grafana port; prefer Grafana **not** on the same public IP as marketing site. |
| H5 | **Secrets**: only in env / secret store; never in log fields; Bitrix responses **truncated** and **redacted**. |
| H6 | **Promtail** read-only Docker socket; container runs with **least privilege** image where possible; **no** `--privileged` for Promtail (cAdvisor may still need elevated capabilities — isolate host or accept risk). |
| H7 | **Retention**: Loki/Tempo/Prometheus retention aligned with privacy policy; shorten in staging. |

### 4.4 Where engineers “place” monitoring (concrete options)

| Option | Pattern | Best for |
|--------|---------|----------|
| A | Grafana on **private IP** only; access via **VPN** or **SSH -L 8092:127.0.0.1:8092** | Solo / small team |
| B | Grafana behind **reverse proxy** subdomain `grafana.internal.example.com`, **TLS + SSO** | Team / org |
| C | **Managed** Grafana Cloud / Datadog / Yandex Monitoring — app exports OTLP/logs remotely | Less ops, higher cost |

---

## 5. Workstreams and parallel execution

Workstreams are **independent** after shared interfaces (`logger`, OTEL) are agreed. They can run in **parallel** from phase 2 onward.

| ID | Workstream | Scope | Primary artifacts |
|----|------------|-------|-------------------|
| **W1** | HTTP logging + redaction | `hooks.server.ts`, optional sanitizer util | code, Loki queries doc |
| **W2** | Bitrix instrumentation | `client.ts` (+ retry), OTEL spans | code, log schema |
| **W3** | Grafana dashboards + docs | `observability/grafana/…` | JSON dashboards, Explore links |
| **W4** | Security / compose hardening | `docker-compose*.yml`, deploy docs | env template, runbook |

### 5.1 Dependency graph (what blocks what)

```mermaid
flowchart TB
  W0[Shared: logger + trace_id contract]
  W0 --> W1
  W0 --> W2
  W0 --> W3
  W4[W4 Security compose]
  W1 --> W3
  W2 --> W3
```

- **W3** benefits from sample logs/spans from W1/W2 but can start with **mock queries**.
- **W4** can proceed in parallel; merge conflicts only on `docker-compose.yml` — **coordinate** or branch.

### 5.2 Parallel execution table (by phase)

| Phase | W1 HTTP | W2 Bitrix | W3 Grafana | W4 Security |
|-------|---------|-----------|------------|-------------|
| P1 Design | schema, redaction rules | span names, param allowlist | panel list | threat model, network |
| P2 Implement | code | code | dashboards JSON | compose/env |
| P3 Verify | Loki spot-check | error injection test | UAT Explore | port scan / auth test |
| P4 Rollout | enable flags prod | enable flags prod | publish dashboards | prod compose |

**Parallel groups**:

- **Group A (app instrumentation)**: W1 + W2 together after P1.
- **Group B (platform)**: W3 + W4 in parallel with Group A from P2.

---

## 6. Sub-phases (detailed)

### W1 — HTTP logging

| Step | Task | Done when |
|------|------|-----------|
| W1.1 | Document current `http_request` fields | This spec §2.2 |
| W1.2 | Add query-string policy (strip or allowlist) | No PII in default logs; spot-check Loki |
| W1.3 | Optional `routeId` / `sveltekit_route` | Field present on ≥90% SSR requests in sample |
| W1.4 | Load test: log volume estimate | p95 log line size & EPS documented |

### W2 — Bitrix logging

| Step | Task | Done when |
|------|------|-----------|
| W2.1 | Wrap `callWithRetry` with timer + outcome | Every prod call emits `bitrix_request` or error |
| W2.2 | Add OTEL span `bitrix24.call` | Tempo shows span under parent HTTP span |
| W2.3 | Param/response redaction | Security review checklist H5 passes |
| W2.4 | Mock vs prod log parity | Same schema; mock uses `mock: true` |

### W3 — Grafana

| Step | Task | Done when |
|------|------|-----------|
| W3.1 | HTTP dashboard (rate, p95, status) | Screenshot + JSON in repo |
| W3.2 | Bitrix dashboard | Same |
| W3.3 | Document Explore queries | Copy-paste in spec appendix or `observability/README` |
| W3.4 | On-call “how to find trace from log” | 5-minute runbook |

### W4 — Security

| Step | Task | Done when |
|------|------|-----------|
| W4.1 | Prod `.env` / compose: anonymous off, admin password | Grafana login required |
| W4.2 | OTLP not on public bind | `nmap` / cloud SG shows closed |
| W4.3 | TLS + proxy doc | One-page runbook |
| W4.4 | Retention + PII review | Legal/product sign-off if needed |

---

## 7. Acceptance criteria (release gate)

1. From a single **trace_id** in Loki (`web` log line), operator opens Tempo and sees the full request including **Bitrix** child span (when OTEL on).
2. **No** secret or full webhook URL appears in Loki sample export (automated grep in CI optional).
3. Grafana **requires** authentication in production configuration documented in deploy runbook.
4. Container resource dashboard shows **web** CPU/memory under synthetic load test.

---

## 9. Appendix A — Example Loki queries

```logql
{compose_service="web"} | json | msg="http_request" | ms > 500
```

```logql
{compose_service="web"} | json | msg="bitrix_request" | outcome != "success"
```

---

## 10. Appendix B — Environment flags (reference)

| Variable | Purpose |
|----------|---------|
| `LOG_LEVEL` | Pino verbosity |
| `LOG_HTTP_USER_AGENT` | `1` to log truncated UA |
| `LOG_BITRIX_DEBUG` | `1` for start/debug lines |
| `LOG_BITRIX_RESPONSE_SAMPLE` | `1` staging-only capped body sample |
| `GRAFANA_ANONYMOUS_ENABLED` | must be `false` in prod |
| `GRAFANA_ADMIN_PASSWORD` | required when anonymous off |

---

## 11. Relation to Google / Yandex practice

Both ecosystems emphasize **structured logs**, **metrics**, **distributed tracing**, and **SLO-driven alerting**. Self-hosted **Grafana LGTM + OpenTelemetry** is the common open-source analogue of vendor stacks; cloud offerings (Google Cloud Observability, Yandex Monitoring) differ in agents and backends but align on **W3C trace context** and **metric naming** conventions. This spec follows that industry baseline.
