# Risk Engine - Design Spec

> Status: draft. Phase 2 of the [platform plan](../platform-overview.md). Reads
> the normalized store from [Phase 1](../data-foundation/design.md); is read by
> the [agent layer](../agents/design.md).

## Summary

Compute red-flag signals over the real corpus: a deterministic layer (SQL-defined
rules, the ground truth agents reason from) and a statistical/ML layer (anomaly,
cartel, and identity signals, clearly labeled as probabilistic). Every signal is
explainable and links back to the evidence that produced it.

## Why this exists

The prototype's risk indicators are hand-authored on mock data. Real triage needs
signals computed from real awards and tenders, reproducibly, at corpus scale. The
signals are the product's factual spine: the agent layer and the briefings are
only as trustworthy as what is computed here.

## Deterministic signals (the ground truth)

Each is a pure function of normalized data, computed in SQL, stored with the
inputs that triggered it so it can be shown and audited. Starting set, extending
the existing 15-rule catalog in `constants.tsx`:

- **Single-bid award**: awards with `number_of_bids <= 1`.
- **Award far above estimate**: contract value materially above estimated value.
- **Quick award**: award issued within a short window of the bid deadline.
- **Short bidding window**: publication to submission-close below a threshold.
- **Multiple corrigenda**: repeated amendments, especially late ones affecting
  dates, specs, or eligibility.
- **Round-number contract**: award value at exact lakh/crore multiples.
- **High EMD/fee relative to estimate**: barriers disproportionate to value.
- **Repeat winner**: a vendor winning repeatedly from the same buyer.
- **Vendor concentration**: buyer-level concentration via a Herfindahl-Hirschman
  Index over award value by vendor.

Thresholds live in a config table, versioned, so tuning is auditable and never
buried in code.

## Statistical / ML signals (labeled probabilistic)

Built on top of the deterministic base, never a replacement for it:

- **Financial anomaly**: an isolation-forest score over per-vendor and per-buyer
  behavioral features, to surface outliers the fixed rules miss.
- **Cartel / bid-rotation**: a graph over vendors linked by shared attributes
  (later: directors, addresses, emails from corporate registries), with
  union-find clustering; flag clusters whose members win in suspicious rotation
  from the same buyer.
- **Restrictive-spec detection**: TF-IDF/NLP over tender text to surface
  hyper-specific language that reads as written-to-a-vendor.
- **Sanctions / PEP screening**: fuzzy match bidder names against a public
  sanctions dataset, surfaced strictly as leads to verify.

Every probabilistic signal ships with a confidence and an explicit "requires
human verification" framing.

## Interfaces

- A `signals` schema: one row per (entity, signal) with score, inputs, and a
  computed-at stamp. A **signal registry** describes each signal (id,
  deterministic vs probabilistic, thresholds, explanation template).
- **Risk grading**: an A-F grade per buyer derived from the share of high-severity
  deterministic flags, exposed for the dashboard's risk cards.
- Batch compute jobs, incremental where possible, re-runnable and versioned.
- Signals surface through the Phase 1 read API (flags per tender, risk cards per
  buyer) so the frontend and agents consume them the same way.

## Risks and open questions

- **Threshold tuning drives false-positive rate**; keep thresholds versioned and
  measure precision on a hand-labeled sample.
- **Cartel and director linkage needs external corporate data** not in the base
  corpus; design the graph to accept those edges when available, degrade
  gracefully without them.
- **ML explainability**: an isolation-forest score is not self-explaining; pair
  each with the top contributing features so a human can reason about it.

## Out of scope

- Agent-driven investigation and narrative (Phase 3).
- The corporate-registry ingestion that powers full cartel linkage (separate
  effort; the graph is built to accept it later).
