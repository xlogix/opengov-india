# Delivery - Design Spec

> Status: draft. Phase 4 of the [platform plan](../platform-overview.md). Turns
> what the [agents](../agents/design.md) produce into things a human receives and
> acts on. The current React app evolves into the evidence viewer here.

## Summary

The push-not-pull surface: ranked briefings delivered to journalists, watchlist
alerts, and an evidence viewer where a human reviews, verifies, and exports a
case. Delivery is where the platform's value reaches a person.

## Why this exists

Agents assembling cases in the dark help no one. Delivery ranks and routes their
output to the right human at the right time, and gives that human the tools to
verify and publish responsibly.

## Surfaces

- **Briefings**: a periodic, ranked digest of the week's strongest leads, each a
  one-screen summary of an evidence brief with a link into the full case. Pushed
  by email and webhook/Slack, and available as an in-app feed.
- **Watchlist alerts**: real-time notifications when a standing watch fires, with
  the triggering evidence attached.
- **Evidence viewer** (the evolved dashboard): risk cards per buyer, the
  investigation brief, the tender/award drill-down, the lifecycle timeline, the
  contractor-network graph, and comparable context. This is where the current
  prototype's screens graduate onto real data and agent output.
- **Evidence packs**: clean, watermarked PDF (and markdown) exports of a case,
  the network graph, and the risk grade, built for attaching to a story. Exports
  carry the anomalies-are-not-guilt disclaimer.
- **Geo and time views**: contract distribution across states, and a timeline for
  tracking spending patterns over periods of interest.

## Framing (carried through every surface)

- Findings are leads for human investigation, not conclusions.
- Identity and sanctions matches say "verify against official registries".
- Exports are watermarked and dated; nothing implies a verdict.

## Interfaces

- Delivery reads finished briefs, watchlist hits, and risk cards from the agent
  and risk layers through the read API; it does not compute signals itself.
- A subscription/preferences model: who receives which briefings and alerts,
  through which channel, at what cadence.

## Risks and open questions

- **Alert fatigue**: ranking and per-user thresholds matter more than volume;
  default to a small, high-precision digest.
- **Responsible publishing**: the viewer must make verification the path of least
  resistance (link every claim to its source), so the framing is not just legal
  text but the actual workflow.

## Out of scope

- Computing signals or running agents (earlier phases). Delivery is presentation,
  routing, and export.
