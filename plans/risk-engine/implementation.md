# Risk Engine - Implementation Plan

> Design: [design.md](./design.md). Requires [Phase 1](../data-foundation/design.md)
> loaded.

Each phase ends green and leaves `main` shippable. Run the cleanup pass after each.

## Phase 1 - Signal framework

- [ ] Create the `signals` schema and the signal registry (id, kind, thresholds,
      explanation template).
- [ ] Define the versioned thresholds config table.
- [ ] Build the batch runner: compute a signal set, write rows with inputs and a
      computed-at stamp, incremental and re-runnable.
- **Verify:** a trivial signal computes end to end and is queryable; re-running is
  idempotent.

## Phase 2 - Deterministic signals

- [ ] Implement the deterministic rules from the design as SQL, each storing the
      triggering inputs.
- [ ] Derive the A-F buyer risk grade.
- [ ] Expose flags-per-tender and risk-cards-per-buyer through the read API.
- **Verify:** signal counts are sane against known cases; each flag renders with
  its evidence; hand-check a labeled sample for precision.

## Phase 3 - Statistical / ML signals

- [ ] Feature extraction per vendor and per buyer.
- [ ] Isolation-forest anomaly scoring with top-contributing features attached.
- [ ] Restrictive-spec NLP (TF-IDF) over tender text.
- [ ] Fuzzy sanctions/PEP screening against a public dataset, leads-only framing.
- **Verify:** scores are reproducible from a fixed seed; every probabilistic
  output carries confidence and a verification caveat.

## Phase 4 - Cartel graph

- [ ] Build the vendor graph from shared attributes available in the corpus;
      union-find clustering; flag rotation patterns per buyer.
- [ ] Structure the graph to accept external corporate-registry edges later.
- **Verify:** known clusters in a seeded fixture are detected; absent external
  data, the graph degrades without error.

## Rollback / flags

Signals are additive and computed off to the side; disabling a signal in the
registry removes it from the API without touching the data foundation.

## Testing

Unit-test each deterministic rule against fixtures with known outcomes. Snapshot
the probabilistic scores from a fixed seed. Precision on a hand-labeled sample is
the acceptance bar for enabling a signal in the API. See the
[Testing](../../AGENTS.md#testing) conventions.
