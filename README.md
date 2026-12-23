# Cherry

Cherry-ToDo is an open-source flow-first, local-first visual task planning application. `main` contains the V2 implementation; V1 is preserved in Git history.

## Current phase

V2.1 is a proposed stability and refinement release. Phase 1 baseline and safety review is in progress; no Phase 2 implementation or V2.1 release is claimed.

See [project management](docs/PROJECT_MANAGEMENT.md), the [draft stabilization proposal](docs/V2_1_STABILIZATION_PROPOSAL.md), and the [accepted V2 freeze record](docs/v2/DESIGN_FREEZE.md).

## Design goal

Cherry V2.0 should be built from small, reusable, replaceable components with explicit contracts. Features should be assembled from independent parts rather than implemented through cross-cutting patches.

Primary goals:

- high reuse
- low coupling / high cohesion
- explicit dependencies
- testable business logic
- replaceable infrastructure and UI
- no hidden global state
- stable data contracts
- regression prevention through automated tests

## Development baseline

The established development baseline uses TypeScript strict mode, Vite, Vitest, lint/format checks, architecture-boundary checks and CI.

See [`docs/v2/DEVELOPMENT_SETUP.md`](docs/v2/DEVELOPMENT_SETUP.md) for setup and commands.

## Branch model

- `main`: current V2 baseline
- `v2.0`: earlier integration line
- feature branches: based on current `main` unless explicitly authorized otherwise; keep within the active phase

See [`docs/README.md`](docs/README.md) for the V2 documentation layout.
