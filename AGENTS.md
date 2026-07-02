# Agent Guidelines - OpenGov India (CPPP Monitor)

This document provides everything an AI agent needs to work effectively in this codebase.

---

## Project Overview

**OpenGov India** is a broader initiative to make governance open and legible to the public - cross-domain visibility into government, plain-language summarization, agentic tooling, and easy anomaly flagging. **CPPP Monitor** (this repo) is its first module: a public-procurement transparency dashboard. It ingests Indian government tender notices (CPPP ePublishing / GeM), flags red-flag risk indicators, and surfaces evidence packs for civil society and journalists. Procurement is the starting wedge; the same ingest → normalize → summarize → flag pattern is meant to extend to other government domains later. Single-package frontend app - no backend of its own; live data enrichment is done client-side via the Gemini API.

| Layer   | Stack                                                               |
| ------- | ------------------------------------------------------------------- |
| App     | Vite 6, React 19, TypeScript (strict), single package               |
| Styling | Tailwind (CDN, configured in `index.html`), `lucide-react` icons    |
| AI      | `@google/genai` (Gemini) - Search grounding + structured extraction |
| Data    | In-repo mock dataset (`data/mockData.ts`); no database              |

**No server, no database, no auth.** State lives in React; the "ingestion pipeline" and "background worker" in the UI are client-side simulations that call the Gemini API for real extraction/search.

---

## Quick Start

```bash
nvm use                 # Node 24 (see .nvmrc)
npm install             # installs deps + sets up husky hooks (prepare script)
# Put your key in .env.local:  GEMINI_API_KEY=...
npm run dev             # Vite dev server on http://localhost:3000
```

`GEMINI_API_KEY` from `.env.local` is exposed to app code as both `process.env.API_KEY` and `process.env.GEMINI_API_KEY` via Vite `define` (see [vite.config.ts](vite.config.ts)). Without a key, the mock dashboard still renders; only the AI ingestion/search features fail gracefully.

---

## Common Commands

| Task              | Command                |
| ----------------- | ---------------------- |
| Dev server        | `npm run dev`          |
| Production build  | `npm run build`        |
| Preview built app | `npm run preview`      |
| Typecheck         | `npm run typecheck`    |
| Lint              | `npm run lint`         |
| Lint (autofix)    | `npm run lint:fix`     |
| Format            | `npm run format`       |
| Format check      | `npm run format:check` |

---

## Preferred CLI Tools

Prefer built-in Grep/Glob over shelling out. When you must shell out, use `rg` (not `grep -R`), `fd` (not `find`), `jq` (not `python -c` for JSON), and `ast-grep` for structural code patterns where regex is brittle. All respect `.gitignore`, which skips `node_modules` / `dist`. Don't alias `grep`/`find` globally - scripts and hooks rely on stock behavior.

---

## Architecture

### Entry Points

- `index.html` - HTML shell; loads Tailwind + fonts from CDN and declares an `importmap` (esm.sh) for the AI Studio in-browser preview
- `index.tsx` - mounts `<App />` into `#root` under `React.StrictMode`
- `App.tsx` - top-level shell: sidebar nav, search, stat tiles, tender list, and tab routing (`dashboard` / `map` / `reports` / `alerts` / `ingestion`)

### Directory Layout

```
opengov-india/
  index.html            # shell + Tailwind CDN + importmap
  index.tsx             # React mount
  App.tsx               # app shell + dashboard view
  types.ts              # domain model (single source of truth)
  constants.tsx         # 15 red-flag RISK_RULES, category icons, color tokens
  components/
    IngestionCenter.tsx # ingestion UI, simulated worker, Gemini calls
    TenderDetail.tsx    # single-tender drill-down
    RiskBadge.tsx       # risk-indicator chip
    Timeline.tsx        # tender lifecycle timeline
  services/
    gemini.ts           # all @google/genai calls live here
  data/
    mockData.ts         # MOCK_TENDERS seed dataset
  vite.config.ts        # port, env define, @ alias
```

### Key Patterns

- **Domain types are the contract.** `types.ts` defines `TenderNotice`, `RiskIndicator`, `Organization`, `Corrigendum`, `AwardOfContract`, `IngestionJob`, etc. Everything else consumes these. Change a shape here, and update the mock data + components that read it in the same commit.
- **All Gemini access is funneled through `services/gemini.ts`.** Three functions: `discoverRealTenderDetails` (Google Search grounding), `summarizeTenderRisk`, and `extractFromPortalSource` (structured JSON via `responseSchema`). Don't scatter `new GoogleGenAI(...)` calls into components - add to this service. The model id lives here (currently `gemini-3-flash-preview`); change it in one place.
- **Risk rules live in `constants.tsx`** (`RISK_RULES`, 15 indicators across Pricing / Competition / Process / Design / Patterns). Referenced by `ruleId` on `RiskIndicator`.
- **The "pipeline" is a UI simulation.** `IngestionCenter.tsx` fakes a scheduled worker (`setInterval` heartbeat, gateway status, terminal log) around real Gemini extraction. Keep the seam clear: simulated scaffolding vs. real API calls.
- **Styling is utility-first Tailwind from the CDN** - there's no `tailwind.config`, no PostCSS build, no CSS modules. Compose classes inline; the shared color tokens are in `constants.tsx` (`COLORS`).

### Dual module resolution (know this before touching imports)

The app runs two ways: (1) **local dev/build** via Vite over the npm-installed `dependencies`, and (2) **AI Studio browser preview** via the `importmap` in `index.html` pulling the same packages from esm.sh. When you add or bump a runtime dependency, update **both** `package.json` and the `index.html` importmap so the two paths stay in sync.

---

## Code Conventions

### TypeScript

- Strict mode ([tsconfig.json](tsconfig.json)); `moduleResolution: bundler`, `allowImportingTsExtensions: true`, `noEmit: true`
- `jsx: react-jsx` - the automatic runtime; a bare `import React from 'react'` is only needed when you reference the `React` namespace directly
- Keep imports relative within the app; the `@/*` alias maps to the repo root (see `vite.config.ts` + `tsconfig.json` `paths`)

### Linting & Formatting

- Single root `eslint.config.mjs` (flat config): `@eslint/js` + `typescript-eslint` recommended + `eslint-plugin-react-hooks`, with `eslint-config-prettier` last
- `@typescript-eslint/no-explicit-any` and `no-unused-vars` are **`warn`** - `npm run lint` stays green on warnings; fix them when practical rather than letting them accumulate
- Prettier owns formatting (`.prettierrc`: single quotes, semis, trailing commas, 120 cols, 2-space). Run `npm run format` before committing; don't hand-fight it
- Markdown is linted by `.markdownlint.jsonc` (relaxed for wide tables and doc-style prose)
- Pre-commit hook: `lint-staged` (eslint --fix + prettier on staged files)
- Pre-push hook: `npm run typecheck`

### Comments

Comments explain what the code can't - not the diff that produced it.

**Write one when** the WHY is non-obvious (hidden constraint, trade-off, vendor quirk, workaround); an invariant isn't visible from the types; a decision looks wrong without context (empty `catch`, hardcoded fallback, deliberate early return); or a TODO carries a real trigger condition.

**Don't write one that:**

- **Narrates the change** - "fixed bug…", "previously used X", "added in PR #123". Git owns it; ages into a lie on the next refactor.
- **Attributes authorship** - "added by …", "auto-generated". `git blame` is authoritative.
- **Restates the code** - `// increment counter` above `counter++`. Rename instead.
- **Apologizes or praises** - "now correctly handles X", "this is hacky but…". Defend the code or fix it.
- **Summarizes the next few lines** - split into named helpers.

**Style:** default to none; add only when removing would confuse a future reader. One sentence above the block beats a paragraph. Intentionally surprising code (empty `catch`, swallowed error) gets a load-bearing comment.

### Git

- Branch from `main`
- Conventional commits: `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`, `ci:`
- Do NOT use `--no-verify` to skip hooks - fix the issue instead

---

## Development Workflow

1. **Design first.** Non-trivial work starts with a spec under [plans/](plans/) - copy `plans/_template/` to `plans/<feature>/` and write `design.md` (and `implementation.md`) before touching code. Small, obvious changes can skip straight to a branch.
2. **Branch from `main`** with a conventional-commit-friendly name (`feat/…`, `fix/…`, `chore/…`).
3. **Build in phases** that each end green (typecheck + lint + build/tests pass) and leave `main` shippable.
4. **Self-review as you go** (below) and run the **refactor + cleanup pass** after _each_ phase, not just at the end.
5. **Test** per the [Testing](#testing) conventions - verify the real flow, not just green checks.
6. **Open a PR** and drive every review comment to react + reply + resolve (below).

---

## Self-Review Cadence

Fire off a review agent (`Code Reviewer`) during long development sessions - don't wait for the human to ask. Rule of thumb:

- **After every 3-4 commits** on a feature branch, or
- **Before every PR** (even a small one)

Run the reviewer in the background (`run_in_background: true`) while continuing on non-overlapping work, then address the findings before opening the PR.

## Refactor + Cleanup Pass

**Before raising a PR - or before committing a feature directly on `main` - walk your own diff with a critic's eye.** Three filters, in order:

1. **Refactoring** - duplicated logic across files? Extract or dedupe. Over-broad helpers for hypothetical cases? Trim. Dead branches from earlier iterations? Delete.
2. **Cleanup** - unused imports/vars (the linter warns; clear them), leftover `console.log`-style debug prints, stale doc-blocks, scratch files.
3. **Comment sweep** - re-read every comment you added or touched with the [Comments](#comments) filters. Kill anything that narrates the change, restates the code, or attributes authorship.

Ship this as a separate `chore(…): cleanup pass on <feature>` commit when substantive, or fold into the feature commit when small - either way, **before** push/PR.

Sweep the whole feature surface, not just the most-recent commit - earlier commits' comments and shims rot too once the full feature lands.

**On multi-phase work, run this pass after _each_ phase - not only at the end.** Do a scoped cleanup on just that phase's touched files before starting the next: trim comments to the load-bearing minimum, drop unused imports and dead branches, normalize duplication that surfaced while the shape was still unclear, and confirm typecheck/lint/tests stay green. Cumulative drift is cheaper to clear per phase than to untangle all at once at the end. Match the cleanup's depth to the phase's size.

---

## PR Review Behavior

When PR review comments arrive (from humans, Gemini, Codex, Copilot, etc.), **every comment MUST be closed with three actions: react, reply, resolve.** No exceptions. Don't wait to be asked.

Repo is `xlogix/opengov-india`.

### Triage by severity

- **Critical / P1:** Fix immediately - broken functionality, data loss, security
- **High / P2:** Fix in this PR - correctness bugs, state bugs
- **Medium:** Fix if straightforward - UX polish, minor code quality
- **Low / Suggestion:** Acknowledge, fix or defer with reasoning
- **False positive:** React with 👎 and explain why

### Fetch unresolved threads

```bash
gh api graphql -f query='
query {
  repository(owner: "xlogix", name: "opengov-india") {
    pullRequest(number: <PR>) {
      reviewThreads(first: 30) {
        nodes { id isResolved comments(first: 1) { nodes { id body author { login } } } }
      }
    }
  }
}' --jq '.data.repository.pullRequest.reviewThreads.nodes[] | select(.isResolved == false)'
```

### Fix, commit, push

- Group related fixes into a single commit with a message naming what was fixed per finding.
- Push **before** replying so the commit SHA can be referenced in the reply.

### Close every thread - react, reply, resolve

All three actions, every time. One or two is not enough.

```bash
# React - 👍 valid, 👎 false positive
gh api repos/xlogix/opengov-india/pulls/comments/<COMMENT_ID>/reactions -f content="+1"

# Reply (preferred: a threaded reply for human reviewers)
gh api repos/xlogix/opengov-india/pulls/<PR>/comments \
  -f body="Fixed in <sha>: <what was fixed>" -f in_reply_to=<COMMENT_ID>

# Resolve (GraphQL only)
gh api graphql -f query='
mutation { resolveReviewThread(input: { threadId: "<THREAD_ID>" }) { thread { isResolved } } }'
```

**Reply templates:**

- **Fixed:** "Resolved in `{sha}`: {one-line summary of the fix}"
- **False positive:** "False positive - {technical explanation}. No change needed."
- **Deferred:** "Tracking as follow-up - {why this PR isn't the right place}. Issue: {link}"
- **Disagreed:** "Disagree - {technical reasoning}. Keeping as-is because {justification}"

### Verify zero unresolved before declaring done

```bash
gh api graphql -f query='
query {
  repository(owner: "xlogix", name: "opengov-india") {
    pullRequest(number: <PR>) { reviewThreads(first: 30) { nodes { isResolved } } }
  }
}' --jq '[.data.repository.pullRequest.reviewThreads.nodes[] | select(.isResolved == false)] | length'
```

Should output `0`. If not, you missed something - go back to the top.

**Never:** mark a comment resolved without fixing the code (or giving a clear reason); fix without replying + resolving; reply without resolving; resolve without replying; skip the react step; say "will fix" without fixing in the same cycle; ignore bot reviewers (they catch real bugs - treat them like humans); or tell the user "the PR is clean" until the unresolved count is `0`.

---

## Testing

No automated test runner is wired up yet - **adding it is the first testing task.** Until then, verify changes manually before declaring done:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

Then exercise the affected flow in `npm run dev` - especially the Ingestion Center's Ref-ID / Search / Paste modes, which hit the Gemini API.

### Test-writing conventions (the standard we follow as tests land)

- **Unit / component tests: Vitest + React Testing Library.** Co-locate as `<name>.test.ts(x)` next to the unit under test, or group under `__tests__/`. Assert on behavior and rendered output, not on internal implementation details.
- **E2E tests: Playwright**, specs under `e2e/`. Organize into deterministic tiers - `smoke` (fast, must pass on every PR), `core` (broader deterministic coverage), and `deep` (slow or LLM-backed flows kept out of the PR gate).
- **Centralize test IDs.** E2E selectors come from a single `e2e/selectors.ts` map (`TID`) - never hardcode `getByTestId('...')` strings in specs. One source of truth keeps selectors greppable and refactors cheap.
- **Determinism first.** Anything that hits the Gemini API or the network is stubbed/mocked in `smoke`/`core`; live-model flows belong in `deep`. A flaky test is a bug - quarantine and fix it, don't retry-until-green.
- **Test what's load-bearing.** Lock down the behavior that must not silently break - risk-rule computations, data normalization, and the user-visible flows - not every line. A test that can't fail on a real regression isn't worth its upkeep.
- **Write the test with the change.** New behavior or a bugfix lands with the test that exercises it in the same PR; a `test-plan.md` in the feature's [plans/](plans/) folder captures the strategy up front.
- **Wire it into the gate.** When the runner is added, expose `npm test` (+ `test:watch`, `e2e:smoke`, `e2e:core`, `e2e:deep`) and add the deterministic tiers to the pre-push hook / CI so `main` stays green.

There is no CI pipeline configured yet. `main` is the deploy branch; keep it green.

---

## Environment Variables

| Variable         | Purpose                                                                                                                                         |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `GEMINI_API_KEY` | Google Gemini API key. Set in `.env.local`. Exposed to app code as `process.env.API_KEY` and `process.env.GEMINI_API_KEY` via `vite.config.ts`. |

`.env.local` is git-ignored (`*.local`). Never commit a real key.

---

## Documentation

- [README.md](README.md) - project vision, what it does, and how to run it
- [CLAUDE.md](CLAUDE.md) - thin pointer to this file for Claude Code
- [plans/](plans/) - per-feature design specs + implementation plans (`plans/<feature>/design.md` + `implementation.md`); shipped work under `plans/completed/<area>/`

Keep this file honest: when you add a top-level folder, a new service, or a new command, update the relevant section in the same commit. A stale AGENTS.md is worse than none.
