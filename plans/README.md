# Plans

Design specs and implementation plans for OpenGov India features.

## Structure

```
plans/
  _template/            # copy this folder to start a new feature
    design.md
    implementation.md
    test-plan.md
  <feature-name>/
    design.md           # Problem, approach, architecture decisions
    implementation.md   # Step-by-step build plan
    test-plan.md        # Verification / test strategy (when applicable)
  completed/
    <area>/
      <feature-name>/   # Same structure, shipped features
```

Each feature gets its own folder. A feature may have a design, an implementation
plan, or both. Git history tracks dates.

## Conventions

- **Design first** — write a design spec before writing code. Non-obvious work
  starts here, not in the editor.
- **One folder per feature** — keeps design + implementation + test plan together.
- **Move to `completed/<area>/`** — when the feature ships, move the folder under
  the closest area so `plans/` top-level only holds active work.
- **No date prefixes** — git tracks when things were created; don't encode dates
  in folder names.

## Areas

Group shipped work under a stable area. Current areas track the platform's
subsystems:

- `data-foundation/` — ingestion, normalization, datastore, read API
- `risk-engine/` — deterministic red-flag signal computation
- `agents/` — monitoring loop, investigation agents, briefings
- `frontend/` — dashboard, evidence viewer, screens
- `infrastructure/` — build, CI/CD, deploy
