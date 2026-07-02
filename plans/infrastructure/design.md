# Infrastructure - Design Spec

> Status: draft. Phase 5 of the [platform plan](../platform-overview.md). Built
> alongside every phase, hardened here. Turns the pieces into a deployed,
> observable, tested system.

## Summary

The deploy, CI, test, and observability spine: how the backend and frontend ship,
how changes stay green, how the system is watched in production, and how secrets
and data are handled responsibly.

## Why this exists

The prototype has no backend deploy, no CI, and no automated tests. A public
transparency tool that other people rely on needs all three, plus cost and
reliability visibility on an agent workload that can fan out.

## Components

- **Deploy**: the frontend stays on Cloud Run; the backend ships as a container
  (Cloud Run or a small VM if the batch-ETL footprint argues for it); Postgres is
  managed (Supabase or Cloud SQL). One command brings up local infra
  (Postgres + DuckDB) for development.
- **CI**: on every PR, run typecheck, lint, format check, build, and the
  deterministic test tiers (unit plus the `smoke`/`core` E2E); slower LLM-backed
  `deep` tests run off the PR path. Green is required to merge.
- **Test suite wiring**: stand up Vitest plus React Testing Library for the
  frontend and the Python test runner for the backend, matching the
  [Testing](../../AGENTS.md#testing) conventions (centralized E2E test ids,
  determinism first, flake quarantine).
- **Observability**: structured logging, request tracing, LLM-call tracing with
  per-run token and cost accounting, and health checks. Agent runs are traceable
  end to end for audit and cost control.
- **Config and secrets**: environment-based config, secrets never committed
  (`.env.local` is already ignored), documented required variables.
- **Data handling and compliance**: the corpus is public procurement data, but a
  publicly hosted deployment must respect applicable data-protection law
  (for example the DPDP Act) and secure the endpoint; the operator owns access
  control and hosting hardening.

## Interfaces

- A single CI pipeline definition; a reproducible local-up command; documented
  deploy runbooks per service.
- Dashboards/alerts for uptime, error rate, and agent cost.

## Risks and open questions

- **Data size in CI**: the full corpus is too large for CI; use a seeded slice
  fixture for integration and E2E, and reserve full-corpus runs for a scheduled
  job.
- **Agent cost drift**: without budgets and cost tracing, the loop can get
  expensive quietly; make cost a first-class metric from day one.
- **Merge protection**: the `protect-main` ruleset currently requires last-push
  approval, which a solo owner cannot satisfy without admin bypass; decide the
  intended reviewer model before adding contributors.

## Out of scope

- The product features themselves (earlier phases). This phase is the platform
  they run on.
