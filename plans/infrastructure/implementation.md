# Infrastructure - Implementation Plan

> Design: [design.md](./design.md). Cross-cutting; land pieces alongside the phase
> that first needs them, harden here.

Each step ends green and leaves `main` shippable. Run the cleanup pass after each.

## Phase 1 - Local infra and test runners

- [ ] One-command local up: Postgres (pgvector + FTS) and DuckDB via compose.
- [ ] Wire Vitest + React Testing Library (frontend) and the Python test runner
      (backend); expose `npm test`, `test:watch`, and the `e2e:smoke`/`core`/`deep`
      scripts named in the testing conventions.
- **Verify:** `npm test` and the backend tests run locally and in a clean checkout.

## Phase 2 - CI

- [ ] Pipeline on every PR: typecheck, lint, format check, build, unit tests, and
      the deterministic `smoke`/`core` E2E against a seeded slice.
- [ ] Add the deterministic tiers to the pre-push hook where fast enough.
- **Verify:** CI blocks a red PR; a green PR passes end to end.

## Phase 3 - Deploy

- [ ] Containerize the backend; deploy alongside the Cloud Run frontend; managed
      Postgres provisioned; documented per-service runbooks.
- [ ] Config and secrets management; document required environment variables.
- **Verify:** a deploy from `main` brings up a working stack; health checks pass.

## Phase 4 - Observability and cost

- [ ] Structured logging, request tracing, and LLM-call tracing with per-run token
      and cost accounting.
- [ ] Uptime, error-rate, and agent-cost dashboards and alerts.
- **Verify:** a sample agent run is traceable end to end with its cost; an induced
  error surfaces on the dashboard.

## Phase 5 - Hardening

- [ ] Endpoint security and access control for public hosting; a scheduled
      full-corpus test/ingest job separate from CI.
- [ ] Revisit the branch-protection/reviewer model before adding contributors.
- **Verify:** a security pass on the public endpoint; the scheduled job runs green.

## Rollback / flags

Deploys are versioned and reversible to the last good image. CI and hooks are
config, not runtime, so changes never affect a running deployment.

## Testing

CI is itself the test harness for this phase: a red pipeline is the failure
signal. See the [Testing](../../AGENTS.md#testing) conventions.
