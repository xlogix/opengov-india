# Agent Layer - Design Spec

> Status: draft. Phase 3 of the [platform plan](../platform-overview.md). This is
> the differentiator: the autonomous investigator that a dashboard cannot be.
> Reads the [risk engine](../risk-engine/design.md) and the
> [data foundation](../data-foundation/design.md).

## Summary

An orchestrated set of agents that watch the whole corpus, investigate what
crosses a threshold, and answer investigative questions in natural language.
Agents reason **from** the deterministic signals and the normalized data; they do
not invent facts. Every output cites the computed signal or source row behind it.

## Why this exists

A dashboard waits for a human to look. At corpus scale, most of what matters is
never looked at. The agent layer inverts that: it continuously turns computed
signals into assembled cases and pushes the few that matter to a human, with the
evidence already gathered.

## Components (the full orchestrated loop)

1. **Monitoring loop.** On a schedule (and as new data lands), scan for entities
   whose signals crossed a threshold or changed. Rank by severity and novelty.
   For each qualifying item, enqueue an investigation. This is the "attention at
   scale" engine.
2. **Investigation agent.** Given a flagged tender, award, or vendor, run a
   multi-step plan: gather related tenders, the vendor's award history, price
   comparables, and the corrigenda timeline via tools; correlate the signals;
   and produce a structured **evidence brief** (what was found, why it is
   unusual, the supporting rows and documents, a confidence, and a suggested
   follow-up or story angle). Output is schema-validated and fully cited.
3. **NL copilot.** A tool-using, text-to-SQL agent over the store: ask an
   investigative question, get a cited answer with the underlying table and, when
   useful, a chart. Streams its reasoning and results over SSE.
4. **Orchestrator.** Coordinates the loop and the investigation queue, maintains
   watchlists, routes each step to the cheapest model tier that meets it
   (escalating on validation failure), enforces per-run token budgets, and
   handles provider failover.

## Agent contract

Every agent is defined by:

- **Tools**: read-only query access to the normalized store and the signals,
  plus derived helpers (fetch tender/award, vendor history, comparables, timeline,
  full-text search). Agents never write to the source of truth.
- **Output schema**: structured and validated at the tool boundary, so a
  malformed result is retried, not shipped.
- **Citations**: every claim references a computed signal id or a source row/
  document. Uncited assertions are rejected.

## Model routing and resilience

A provider-agnostic interface with a primary plus fallback chain and automatic
failover on rate-limit or timeout. Task-appropriate tiers: a cheap tier plans and
routes, a stronger tier synthesizes briefs, a fast tier shapes copilot responses.
The existing Gemini integration is one provider behind this interface.

## Guardrails

- **Determinism first**: a claim about single-bid, over-estimate, or short-window
  status must come from a computed signal, never a model guess.
- **Anomalies are not guilt**: briefs frame findings as leads for human review;
  identity/sanctions matches are always "verify before publishing".
- **Human in the loop for publishing**: agents assemble and rank; a human
  approves before anything becomes a public claim.
- **Auditability**: every brief records its inputs, tool calls, and the model
  used, so a finding can be reproduced and challenged.

## Watchlists

Standing natural-language interests ("health-ministry tenders in Bihar over 5 cr;
alert on single-bidder awards") that the monitoring loop maintains and evaluates
against new data, feeding the [delivery layer](../delivery/design.md).

## Risks and open questions

- **Hallucinated correlation**: mitigated by the cite-or-reject rule and
  schema-validated outputs; verified further by a skeptic pass on high-severity
  briefs before they reach a human.
- **Cost**: the loop can fan out; the orchestrator's budgets and tiering are the
  control. Start narrow (one buyer segment) and widen.
- **Prompt-injection via ingested text**: treat all tender/vendor text as
  untrusted; tools return structured data, not instructions.

## Out of scope

- Delivery surfaces (briefings UI, alert transport) live in [Phase 4](../delivery/design.md).
- Model fine-tuning; this layer is prompt-and-tool orchestration over hosted
  models.
