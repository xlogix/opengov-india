# Plans

Design specs and implementation plans for OpenGov India features.

The north-star plan for the whole platform is [platform-overview.md](platform-overview.md);
read it first. Each phase then has its own folder (below).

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

- **Design first** - write a design spec before writing code. Non-obvious work
  starts here, not in the editor.
- **One folder per feature** - keeps design + implementation + test plan together.
- **Move to `completed/<area>/`** - when the feature ships, move the folder under
  the closest area so `plans/` top-level only holds active work.
- **No date prefixes** - git tracks when things were created; don't encode dates
  in folder names.

## Areas

Areas track the platform's subsystems, one folder per phase (see
[platform-overview.md](platform-overview.md) for how they fit together):

- `data-foundation/` - ingestion, normalization, datastore, read API
- `risk-engine/` - deterministic red-flag signals plus the statistical/ML layer
- `agents/` - monitoring loop, investigation agents, NL copilot, orchestrator
- `delivery/` - briefings, watchlists, alerts, evidence viewer
- `infrastructure/` - build, CI/CD, deploy, observability
