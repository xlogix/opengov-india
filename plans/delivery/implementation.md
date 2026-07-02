# Delivery - Implementation Plan

> Design: [design.md](./design.md). Requires the [agent layer](../agents/design.md).

Each phase ends green and leaves `main` shippable. Run the cleanup pass after each.

## Phase 1 - Evidence viewer on real data

- [ ] Graduate the existing screens (dashboard, tender detail, timeline, risk
      badges) onto the read API and real signals.
- [ ] Add the investigation-brief view and the risk cards per buyer.
- **Verify:** a reviewer can open a flagged case and see the brief, evidence, and
  source links; `typecheck`/`lint`/`build` green.

## Phase 2 - Briefings and the in-app feed

- [ ] Render a ranked feed of the week's leads from finished briefs.
- [ ] Generate the periodic digest; deliver by email and webhook/Slack.
- [ ] Subscription/preferences model (who, what, which channel, cadence).
- **Verify:** a seeded set of briefs produces a correctly ranked digest delivered
  to a test channel.

## Phase 3 - Watchlist alerts

- [ ] Real-time alerts when a watch fires, evidence attached; per-user thresholds
      to control volume.
- **Verify:** a matching seeded event produces one alert with the right evidence;
  non-matches stay silent.

## Phase 4 - Evidence packs and views

- [ ] Watermarked, dated PDF and markdown export of a case, the network graph, and
      the risk grade, with the disclaimer baked in.
- [ ] Geo (by-state) and timeline views.
- **Verify:** an exported pack is complete, watermarked, and self-contained;
  geo/time views match the underlying aggregates.

## Rollback / flags

Each surface is flagged. Delivery is read-only over the API, so any surface can be
disabled without risk to data or agents.

## Testing

E2E-cover the review-to-export flow (deterministic tier). Snapshot the digest
ranking from seeded briefs. Verify the disclaimer and watermarks appear on every
export. See the [Testing](../../AGENTS.md#testing) conventions.
