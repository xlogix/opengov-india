# OpenGov India: Platform Plan (Overview)

> Status: draft. This is the north-star plan for turning the current prototype
> into the full platform. Each phase below has its own folder with a `design.md`
> and `implementation.md`. Read this first, then the phase you are working on.

## Vision

**OpenGov India** is an initiative to make governance open and legible to the
public: better visibility across government domains, plain-language
summarization, agentic analysis, and a low-friction way to flag anomalies.
**CPPP Monitor** is the first module. It starts with public procurement because
that is where a large share of public money moves and where opacity hides the
most.

The architecture is deliberately domain-shaped, not procurement-specific. The
pattern is `ingest -> normalize -> signal -> investigate -> deliver`. Procurement
is the first vertical through that pipe; later verticals (budgets, contracts,
land records, court data) reuse the same spine.

## Product thesis: autonomous investigator, not a microscope

The reference point in this space is a powerful analytical dashboard: a human
opens it and drives the exploration. That is a microscope. Competing on breadth
of dashboards is a losing race.

Our wedge is a different posture. OpenGov India is an **autonomous investigator**:

- **Attention at scale.** A dashboard shows what a human chooses to look at;
  agents watch the entire corpus continuously and surface the few items that
  matter this week.
- **Investigation, not just detection.** A flag is a trigger, not an endpoint. An
  agent assembles the case behind it (related tenders, the vendor's award
  history, price comparables, the corrigenda timeline), cross-references, and
  drafts an evidence brief with a suggested story angle.
- **Push, not pull.** Journalists and researchers receive ranked briefings, not a
  URL to go browse.

## Determinism first (the load-bearing principle)

Agents must reason **from** deterministic signals, not invent them. Whether a
contract was single-bid, awarded above estimate, or issued in an unusually short
window is computed in SQL, not guessed by a model. The LLM layer investigates,
explains, correlates, and summarizes on top of a trustworthy signal base. This
keeps the product credible: every claim traces to a computed fact and a source
document.

## Ethics and framing (non-negotiable)

- **Anomalies are not guilt.** Every flag is a mathematical red flag for human
  triage, never a conclusion of fraud. This framing appears in the UI, the
  briefings, and the exports.
- **Identity matches produce false positives.** Vendor, director, and sanctions
  matching (especially fuzzy matching) must be presented as leads requiring
  verification against official registries, never as accusations.
- **Data provenance is credited.** The historical corpus in `data/aoc_tenders/`
  originates from the India Procurement Watch scraping pipeline
  (<https://tender.sarthaksidhant.com/>) by Sarthak Sidhant. Attribution stays in
  the README, the docs, and anywhere the dataset is surfaced.

## The data we build on

Two SQLite exports, about 8.9M records total:

- `tenders_vps.db`: about 3.95M tender notices plus about 3.18M detail rows
  (`tender_details.details_json`) with EMD, fees, category, all the dates, org,
  and work description.
- `aoc_tenders.db`: about 4.9M Award-of-Contract records plus about 4.5M detail
  rows (`aoc_details.details_json`) carrying the gold for risk work: **contract
  value, number of bids received, and selected bidder name**.

The data is real but messy: dates are strings (`"28-Jan-2026 12:00 AM"`), money
is strings (`"₹ 20441"`), keys are inconsistent, and HTML entities leak into
text. It cannot live in the browser and needs a real ETL plus a queryable store.

## Architecture (layers)

```
                +-------------------------------------------+
   Delivery     |  briefings . watchlists . evidence viewer |   (Phase 4)
                +-------------------------------------------+
                              ^            ^
                +-------------------------------------------+
   Agents       |  monitoring loop . investigation agents   |   (Phase 3)
                |  NL copilot (text-to-SQL) . orchestrator   |
                +-------------------------------------------+
                              ^  reads signals + data
                +-------------------------------------------+
   Risk engine  |  deterministic signals + statistical/ML   |   (Phase 2)
                +-------------------------------------------+
                              ^  reads normalized data
                +-------------------------------------------+
   Data         |  ETL . normalized store . read API        |   (Phase 1)
   foundation   |  (Postgres + FTS + pgvector, DuckDB)       |
                +-------------------------------------------+
                              ^  raw SQLite dumps
                        data/aoc_tenders/*.db
```

The React app (this repo today) becomes the **evidence viewer** at the top, not
the product itself.

## Key decisions (recommended; confirm before Phase 1 code)

- **D1 - Backend stack: Python (FastAPI) + keep the React/Vite frontend.** The
  work is data-and-ML-heavy (ETL of millions of rows, anomaly detection, graph
  cartel detection, fuzzy matching, full-text search) and agentic. Python is the
  home turf for all of it and is proven in this exact domain. The alternative,
  TypeScript everywhere (one language, shared types), fights the grain on the
  data-science surface; a hybrid (TS API + Python batch jobs) is the most
  flexible but the most operationally complex. Recommendation: Python backend,
  React frontend, with OpenAPI-generated TypeScript types to keep the boundary
  honest.
- **D2 - Store: Postgres (source of truth) with full-text search and pgvector,
  plus DuckDB for heavy analytical sweeps.** Load the normalized corpus into
  Postgres for transactional/agent access and retrieval; keep DuckDB (over
  Parquet) for the wide aggregations (concentration indices, time series) that
  are painful in row-store SQL.
- **D3 - LLM/agents: provider-agnostic with a primary plus fallback chain.** A
  thin provider interface with automatic failover on rate-limit/timeout. The
  existing Gemini integration stays; the agent layer is model-routed so the
  cheapest tier that meets the task is used, escalating on validation failure.
- **D4 - Deploy: the frontend stays on Cloud Run; the backend ships as a
  container (Cloud Run or a small VM) with Postgres managed (Supabase or Cloud
  SQL).** Revisit if the always-on cost or the batch-ETL footprint argues for a
  VM.

If any of D1-D4 change, the affected phase's `implementation.md` changes; the
designs and the data model are largely stack-independent.

## Phase roadmap

Each phase lands on `main` shippable and is independently useful.

| Phase    | Folder                               | Outcome                                                                             |
| -------- | ------------------------------------ | ----------------------------------------------------------------------------------- |
| 0 (done) | (this repo)                          | Prototype on mock data, 15-rule catalog, AI-assisted ingestion, foundations         |
| 1        | [data-foundation/](data-foundation/) | Real corpus normalized into a queryable store behind a read API                     |
| 2        | [risk-engine/](risk-engine/)         | Deterministic red-flag signals plus a statistical/ML layer, computed over real data |
| 3        | [agents/](agents/)                   | Monitoring loop, investigation agents, and the NL copilot                           |
| 4        | [delivery/](delivery/)               | Proactive briefings, watchlists, alerts, and the evidence viewer                    |
| 5        | [infrastructure/](infrastructure/)   | Backend deploy, CI, tests, and observability (built alongside, hardened here)       |

## Non-goals

- Not a legal or judicial tool. It produces leads for human investigation.
- Not a live re-scraper (initially). Phase 1 ingests the existing snapshot; a
  continuous ingestion loop is a later, separate effort.
- Not a general BI dashboard. The dashboard exists to view evidence the agents
  surface, not to be a self-serve analytics playground.
