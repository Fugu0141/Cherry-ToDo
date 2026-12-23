# Contributing to Cherry

Cherry uses specification-driven development. V2.1 focuses on stability and refinement; the proposal remains draft until approved.

## Start here

Before changing code, read:

1. [Current project management](docs/PROJECT_MANAGEMENT.md) and [documentation index](docs/README.md)
2. `docs/v2/DESIGN_FREEZE.md` and relevant accepted ADRs/requirements
3. `docs/v2/DEVELOPMENT_SETUP.md`

## Phase rule

Implementation PRs must stay inside the active phase scope. A later-phase feature should not be added early simply because nearby code is already being changed.

Before implementation, every feature must have:

1. a requirement / acceptance criteria,
2. an owning module,
3. an explicit public contract,
4. a dependency direction,
5. a test strategy.

## Branching

Create focused work branches from the current `main`, or an explicitly documented integration dependency. A phase is a milestone, not one mega-PR; prefer small reviewable PRs whose combined result satisfies the phase exit criteria.

## Architecture principles

- Prefer composition over cross-module mutation.
- Domain/application code must not depend directly on browser APIs or concrete storage implementations.
- Infrastructure implements contracts owned by inner layers.
- UI consumes application-facing APIs and must not own business rules.
- Avoid hidden globals and implicit side effects.
- Components should be independently testable and replaceable.
- Cross-module code must use public module entry points.

## Quality baseline

Run:

```bash
npm ci
npm run check
```

Record latest-head test results and applicable release gates, UI evidence and requirement/Issue links. A PR should not merge with failed or unexplained missing applicable checks.

## V1 reference

Do not copy V1 structure automatically. Use historical V1 commits only to discover required behavior, compatibility constraints, and lessons learned.

## License

By contributing, you agree that your contribution will be licensed under the repository's MIT License.
