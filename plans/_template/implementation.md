# <Feature> — Implementation Plan

> Design: [design.md](./design.md)

## Phases

Break the build into phases that each end green (typecheck + lint + tests pass)
and leave `main` shippable. Run the [refactor + cleanup pass](../../AGENTS.md#refactor--cleanup-pass)
after each phase, not just at the end.

### Phase 1 — <name>

- [ ] <step>
- [ ] <step>
- **Verify:** <command to run / observable outcome that proves the phase works>

### Phase 2 — <name>

- [ ] <step>
- **Verify:** <...>

## Rollback / flags

<Feature flag, migration reversal, or how to back this change out if it misbehaves
in production.>
