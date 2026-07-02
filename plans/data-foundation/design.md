# Data Foundation - Design Spec

> Status: draft. Phase 1 of the [platform plan](../platform-overview.md).
> Everything else depends on this.

## Summary

Turn the two raw SQLite exports (about 8.9M records) into a normalized, indexed,
queryable store behind a read API. This is the single source of truth every later
phase reads from.

## Why this exists

The data in `data/aoc_tenders/` is real but unusable as-is: about 13GB across two
SQLite files, with base rows split from detail JSON, dates and money stored as
display strings, inconsistent keys, HTML entities in text, and duplicates. It
cannot be shipped to the browser and cannot be queried for risk signals until it
is cleaned, joined, and indexed.

## Approach

A batch ETL (extract, normalize, load) writes into Postgres as the source of
truth, with DuckDB over Parquet as an analytical companion for wide aggregations.
A thin FastAPI read API serves the frontend and the agent layer.

Alternatives considered: (a) serve the SQLite files directly read-only behind an
API - cheapest, but leaves the normalization problem unsolved and blocks joins
and indexing at scale; (b) DuckDB-only - excellent for analytics, weaker for the
transactional/agent-write access later phases need. Postgres plus a DuckDB
analytical layer gets both, and pgvector gives the agent layer retrieval for
free.

## Canonical model

Collapse the two portals (`state`, `org`, and others) into one schema keyed by a
stable `internal_id`, joining each base row to its `details_json`:

- `organizations` - deduped buyers (name, ministry, department, state, district).
- `tenders` - one row per notice: reference number, title, description, category,
  type, estimated value, EMD, fee, portal, and parsed dates (published,
  submission start/end, opening, download window).
- `awards` - one row per Award-of-Contract: contract value, contract date,
  number of bids received, selected bidder, linked back to its tender when
  resolvable.
- `bidders` - deduped/normalized bidder names (feeds vendor-concentration and
  cartel work later).
- `documents` and `corrigenda` - supporting artifacts and amendment events per
  tender.

Normalization rules live in one module so they are testable and reused:

- **Dates**: parse the string zoo (`"28-Jan-2026 12:00 AM"` and variants) to
  timestamps; unparseable -> null (never epoch 0). Mirrors the `parseDate`
  guard already in the frontend `Timeline`.
- **Money**: strip `₹`, commas, and spaces; parse to integer minor units;
  unparseable -> null.
- **Text**: decode HTML entities, collapse whitespace.
- **Identity**: normalize org and bidder names (case, punctuation, common
  suffixes) into a canonical key for grouping, keeping the raw value.

## Interfaces

- **ETL CLI**: `ingest <db-file>` runs extract -> normalize -> load; idempotent
  (re-running updates by `internal_id`, never duplicates); resumable by partition.
- **Read API** (FastAPI, versioned `/v1`): list/search tenders (filters: state,
  buyer, category, value range, date range, status; full-text on title and
  description), get one tender with its awards/documents/corrigenda, list awards,
  get an organization with its tender history, and aggregate stats. Pagination
  and stable sort throughout. This is the contract the frontend and agents code
  against; publish it as OpenAPI and generate TypeScript types from it.

## Risks and open questions

- **Dedup and linkage**: matching awards back to tenders across portals is
  imperfect; keep the raw ids and record link confidence rather than forcing a
  join.
- **Scale**: 8.9M rows plus indexes and FTS is non-trivial; load in partitions,
  measure, add covering indexes where the API/agents actually query.
- **Date-format coverage**: the parser needs a corpus-wide audit of formats; log
  and count parse failures rather than silently dropping.
- **Refresh**: this phase ingests a static snapshot. A continuous-ingestion loop
  is out of scope and tracked separately.

## Out of scope

- Live re-scraping of the portals.
- Any risk computation (Phase 2) or write access for agents (Phase 3).
