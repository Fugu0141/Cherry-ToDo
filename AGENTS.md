# Cherry Agent Rules

## Active development

The current `main` contains V2. The next target is V2.1 stabilization; use [project management](docs/PROJECT_MANAGEMENT.md) for current phase and blockers and [documentation index](docs/README.md) for authority. The V2.1 proposal is not an accepted product specification until reviewed. Do not skip phase gates or implement later-phase work.

## Source of truth

- `main` is the V2 production/integration baseline. Historical V1 is in Git history; `v2.0` is the earlier integration line.
- Existing accepted V2 requirements, `docs/v2/DESIGN_FREEZE.md`, accepted ADRs and explicitly reviewed later amendments remain normative. Resolve conflicts in review, never silently.
- The V2.0 implementation plan is historical; current phase scope is governed by the reviewed V2.1 plan. Until V2.1 decisions are accepted, only authorized audit and preparation are in scope.
- Work from one focused Issue and requirement; define acceptance criteria and test strategy before changes. Keep original Issue links, and report blocking failures and unverified assumptions.

## Architecture constraints

Design for reusable components that can be assembled through explicit interfaces.

- Keep domain logic framework/browser independent.
- Keep application orchestration separate from domain rules.
- Access storage, time, IDs, files, browser capabilities, and other side effects through ports/interfaces.
- Infrastructure depends on those ports, not the reverse.
- UI must not directly mutate persistence or global state.
- Prefer dependency injection/composition at an application entry point.
- Every module exposes the smallest practical public API.
- Cross-module consumers use public entry points rather than another module's internals.
- Avoid compatibility bridges unless explicitly approved by an ADR.

## Quality gates

Before a phase or feature is considered complete, its applicable exit criteria and acceptance tests must pass. Run `npm run check` and the applicable `npm run release:check` on the latest revision; do not weaken checks or advance phases on failed/unverified evidence.
