# Data Foundation - Implementation Plan

> Design: [design.md](./design.md). Depends on decisions D1-D4 in the
> [platform overview](../platform-overview.md).

Each phase ends green (typecheck/lint/tests pass) and leaves `main` shippable.
Run the [refactor + cleanup pass](../../AGENTS.md#refactor--cleanup-pass) after
each.

## Phase 1 - Profiling and schema

- [ ] Profile both SQLite DBs: table sizes, null rates, and the full set of date
      and money string formats (sample across portals and years).
- [ ] Write the canonical Postgres schema (organizations, tenders, awards,
      bidders, documents, corrigenda) with the indexes the API/agents will need.
- [ ] Stand up local infra: Postgres (with pgvector + FTS) and DuckDB via a
      container compose file.
- **Verify:** schema migrates cleanly on an empty DB; profiling report checked in
  under this folder.

## Phase 2 - Normalization library

- [ ] Implement the pure normalization functions: date parser, money parser,
      text/entity cleaner, org/bidder canonicalizer. No I/O.
- [ ] Unit-test each against the real format corpus from Phase 1, including the
      unparseable-to-null cases.
- **Verify:** normalization test suite passes; parse-failure counts logged, not
  silently dropped.

## Phase 3 - ETL pipeline

- [ ] `extract`: stream base + `details_json` rows out of SQLite by partition.
- [ ] `transform`: join base to details, apply normalization, resolve
      organizations and bidders, link awards to tenders (record link confidence).
- [ ] `load`: idempotent upsert into Postgres by `internal_id`; write a Parquet
      mirror for DuckDB.
- [ ] Wire the `ingest <db-file>` CLI; make it resumable per partition.
- **Verify:** full ingest of both DBs completes; row counts reconcile against
  source within expected dedup deltas; re-running is a no-op.

## Phase 4 - Read API

- [ ] FastAPI service with the `/v1` endpoints from the design (list/search, get
      tender, awards, organization, stats), pagination and stable sort.
- [ ] Full-text search over title/description; filters backed by indexes.
- [ ] Publish OpenAPI; generate TypeScript types for the frontend.
- **Verify:** API integration tests green; representative queries return under the
  target latency on the full dataset.

## Phase 5 - Frontend cutover

- [ ] Replace `MOCK_TENDERS` with the API behind a data client; keep the mock as
      a fixture for tests and offline dev.
- [ ] Map the API shapes to the existing `types.ts` domain (extend where the real
      data is richer).
- **Verify:** the dashboard, tender detail, and timeline render on real data;
  `typecheck`/`lint`/`build` green; the app still runs with the API stubbed.

## Rollback / flags

The API sits behind a feature flag; with it off the app falls back to the mock
dataset, so a bad ingest or API regression never bricks the UI.

## Testing

See [test-plan.md](./test-plan.md).
