# Agent Layer - Implementation Plan

> Design: [design.md](./design.md). Requires the [data foundation](../data-foundation/design.md)
> and [risk engine](../risk-engine/design.md). Build one loop, then widen.

Each phase ends green and leaves `main` shippable. Run the cleanup pass after each.

## Phase 1 - Tools and provider interface

- [ ] Define the read-only agent tools over the store and signals (fetch
      tender/award, vendor history, comparables, timeline, full-text search).
- [ ] Build the provider-agnostic model interface with a primary plus fallback
      chain and failover; wrap the existing Gemini path as one provider.
- **Verify:** tools return correct structured data on fixtures; failover switches
  providers on a simulated timeout.

## Phase 2 - Investigation agent

- [ ] Implement the plan -> gather -> correlate -> synthesize flow producing a
      schema-validated, fully cited evidence brief.
- [ ] Enforce cite-or-reject and the anomalies-are-not-guilt framing in output.
- [ ] Add a skeptic pass that tries to refute a high-severity brief before it is
      accepted.
- **Verify:** on seeded flagged cases, briefs are correct, cited, and reproducible;
  uncited claims are rejected.

## Phase 3 - Monitoring loop and orchestrator

- [ ] Scheduled scan for threshold-crossing or changed entities; rank by severity
      and novelty; enqueue investigations.
- [ ] Orchestrator: investigation queue, model routing/tiering, per-run token
      budgets, provider failover.
- [ ] Scope the first loop narrowly (one buyer segment) and measure cost/quality
      before widening.
- **Verify:** the loop surfaces known cases from a seeded slice; budgets cap spend;
  re-runs are deterministic given fixed inputs.

## Phase 4 - NL copilot

- [ ] Tool-using text-to-SQL agent over the store with cited answers, result
      tables, and charts where useful.
- [ ] Stream reasoning and results over SSE.
- **Verify:** a set of benchmark investigative questions returns correct, cited
  answers; streaming is stable.

## Phase 5 - Watchlists

- [ ] Natural-language standing watches, stored and evaluated by the monitoring
      loop against new data; hand off hits to the delivery layer.
- **Verify:** a watch fires on a matching seeded event with evidence attached.

## Rollback / flags

Each agent surface is flagged independently. The loop can be paused without
affecting the copilot or the read API; agents are read-only, so pausing them
never risks data.

## Testing

Adversarially verify agent outputs (independent skeptic passes on high-severity
briefs). Snapshot copilot answers on a benchmark question set. Assert the
cite-or-reject and framing guardrails hold. See the
[Testing](../../AGENTS.md#testing) conventions.
