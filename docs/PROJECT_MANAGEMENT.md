# Cherry V2.1 — Project management

Status: **Working management proposal; owner review required for product decisions and phase exits.**  
Last reviewed: 2026-12-23 (JST).  
Baseline: [main at 8a90c4f](https://github.com/Fugu0141/Cherry-ToDo/tree/8a90c4fa86dda3ac5e313b83a194c7bdc211c825).

This is the operational entry point, not a second product specification. The accepted V2 requirements, design decisions and architecture constraints remain in force. The [V2.1 proposal](V2_1_STABILIZATION_PROPOSAL.md) (#308) defines candidate requirements; [Phase 1 baseline](https://github.com/Fugu0141/Cherry-ToDo/pull/309) (#309) records evidence and the detailed Issue/document inventory.

## Product direction

Cherry helps users express plans as visible flows, dependencies and branches. V2.1 is a stability and refinement release: protect user data, make direct manipulation reliable, eliminate presentation inconsistencies, and improve measured performance. Preserve local-first operation, explicit persistence consent, V2 data semantics, replaceable UI and domain/application boundaries. No arbitrary expansion of scope; cloud sync (#90), movable areas/custom frames (#282), and new whiteboard features are deferred unless the owner explicitly changes scope.

## Current status

| Work | State | Next action |
| --- | --- | --- |
| V2.1 specification (#308) | Draft, not frozen | Review this management plan and candidate requirements; record decisions in Phase 2. |
| Phase 1 baseline (#309) | In progress; latest observed checks green, exit criteria pending | Review extended audit results, finish remaining matrix or agree explicit deferrals; remove/generalize temporary workflow; approve disposition and exit. |
| Existing Issue inventory | 34 open Issues (excluding 3 PRs) | Review dispositions in #309; keep original links. No bulk closures yet. |
| Dependency maintenance (#307) | Open, separate from V2.1 | Review the automated dependency/security fix claim, latest CI and lockfile; handle independently of feature work. |
| Phase 2 and later | Not started | Do not implement speculative product changes. |

### Verified Phase 1 evidence (observed heads 26bbb81 and 9d16e7e)

- [Audit run 45865955375](https://github.com/Fugu0141/Cherry-ToDo/actions/runs/45865955375): 13 passed, 1 skipped; this is an observation harness, not a product pass.
- The November head 26bbb81 failed [CI](https://github.com/Fugu0141/Cherry-ToDo/actions/runs/45865955570) and [Release Gate](https://github.com/Fugu0141/Cherry-ToDo/actions/runs/45865955345) during audit-test lint. A concurrent follow-up, head 9d16e7e, repaired the audit harness; [CI](https://github.com/Fugu0141/Cherry-ToDo/actions/runs/51357240145), [Release Gate](https://github.com/Fugu0141/Cherry-ToDo/actions/runs/51357240256) and [extended audit](https://github.com/Fugu0141/Cherry-ToDo/actions/runs/51357240142) all completed successfully on that head (21 observations passed, 1 skipped). Recheck gates if the head changes.
- B01/#295: in both Chromium profiles, changing locale navigated once and lost the memory-mode task. B03/#296: residual cleanup was unreachable after stopping persistence without clearing. B08: desktop connection-kind change lost the draft; board scroll returned to origin for all imported fixtures in both profiles.
- Simple chain fixture (one sample per profile) had zero reported overlapping card pairs; this does not clear #277 or complex layouts. CSV import-to-card for 500 tasks was approximately 4.95 s desktop and 4.98 s mobile. These are exploratory observations, not a production latency budget.
- Extended audit (9d16e7e) confirmed B02: no native backup controls or unload warning in the tested memory-mode path; task lost on reload. B04: validation failed and editor closed, losing draft. B05: one undo removed the reference edge but left its created task. B06: conflict reported, winning state not visible and second save conflicted. Both profiles produced these outcomes; these do not establish all backup/migration, failure-injection and revision-ABA cases. B01/B03/B08 were also reproduced again. The additional independent-chain sample had 500-task import-to-card ~6.95 s in both profiles, zero overlaps in tested cases, and scroll resets. Do not interpret limited exploratory samples as a trend or budget.
- Semantic confirmations (B07), the untested portions of B02/B04–B06/B08, complex geometry/adaptive UI, real-device and representative repeated performance measurements still require evidence or an explicitly approved deferral.

## Phase roadmap and acceptance gates

| Phase | Goal | Exit condition | State |
| --- | --- | --- | --- |
| 1 — Baseline and safety | Evidence and risk control | Current-head gates green; reproduce/classify safety/UI matrix; capture or explicitly defer remaining measurements; review all dispositions; remove or generalize branch-specific audit workflow | **In progress / exit pending** |
| 2 — Specification consolidation | One authoritative requirement set | Reconcile V2 docs/ADRs and conflicts; accept scope, UI geometry/lifecycle, interaction rules, test criteria and priority mapping; explicitly decide open product questions; freeze versioned specification | Not started |
| 3 — Stabilization | Fix verified regressions with focused PRs | P0 data-safety issues fixed and verified; core flows and UI P1 regression tests pass; no unapproved semantic changes | Not started |
| 4 — Refinement | Visual quality, adaptive UX and measured performance | Reviewed screenshots, geometry invariants, usability matrix, comparable repeated measurements; accepted budgets met | Not started |
| 5 — Release verification | V2.1 candidate ready to release | Full release gate green on candidate, requirement/evidence traceability, migration/backup safety, browser/device matrix and release notes; owner sign-off | Not started |

No deadline or release date is promised without an agreed capacity and evidence. A phase cannot be advanced just because a PR was opened or some tests passed. Safety fixes needed before Phase 3 require an explicitly documented exception with bounded scope, regression tests, and owner review.

## Work queue (priority and sequencing)

Priority indicates impact, not completion. The detailed 34-Issue mapping lives in #309; these are the immediate management priorities.

| Order | Work packet | Source | Required evidence / dependency |
| --- | --- | --- | --- |
| Verified, monitor | Repair audit harness and CI coverage | #309 | Follow-up head 9d16e7e passed CI and release gate; maintain unchanged checks and verify again after changes. |
| Now | Complete safety matrix and disposition review | #309 | Review B02/B04–B06 observed defects; complete B07, remaining safety variants, B09/B10 or agree explicit deferrals; classify reproduced/not reproduced/inconclusive. |
| Parallel maintenance | Review dependency update | #307 | Verify dependency scope and test results; no unrelated changes. |
| Next gate | Accept V2.1 consolidated specifications | #308 | Owner-approved decisions, stable requirement IDs, reviewed traceability and Issue mapping. |
| P0 after gate | Prevent locale/memory data loss, native recovery and storage warning | #295, #294, #297 | No reload/task loss; full-fidelity backup/restore/migration and consent; explicit warnings, safe cancel. |
| P0 after gate | Transaction and persistence integrity | #302, #303 | Atomic task+reference edge, one undo/redo, two-tab conflict recovery, monotonic revision; failure injection. |
| P1 after gate | UI lifecycle and safe input | #301, #296, #300, #33, #5, #86, #93 | Stable drafts, scroll, focus, gestures, explicit cleanup and confirmation; desktop/mobile tests. |
| P1 after gate | Geometry and layout | #277, #273, #274, #222 | Verify residuals; one bounds contract, both orientations, complex fixture screenshots and behavior tests. |
| Verify before close | Previously fixed or legacy capabilities | #283, #284, #92, #89 and inventory rows | Link actual tests, commits or successor; keep unresolved residuals open. |
| Later | Performance and adaptive visual refinements | NFR-UI-101/102, R-UI-103 | Repeated baseline and target comparisons, readable themes, accessible interactions, reviewed budgets. |

## Management workflow

1. **Intake and triage:** reproduce an Issue on a pinned version; record impact, expected/actual behavior, environment and related requirements. Separate data integrity (P0), core UX (P1), refinements (P2), future proposals.
2. **Specify:** assign one owning requirement/contract, define behavior/non-goals and accepted examples, identify affected modules and tests. Product behavior changes need owner review; accepted decisions supersede older wording only explicitly.
3. **Implement:** one focused Issue/PR per outcome, based on current main unless an explicit integration dependency is documented. Do not mix unrelated refactors, feature expansion, or changes to data semantics. Limit active implementation to one primary work packet at a time by default; finish review before starting another.
4. **Verify:** run applicable checks on the latest revision; attach test IDs/logs and before/after desktop/mobile evidence for UI changes. Record failures, skipped checks and constraints. Audit success alone is not a release pass.
5. **Close and learn:** close a resolved Issue only when evidence is linked and the fix is merged. For duplicate, obsolete or deferred work record the reason and successor or future-design link; never label deferral as completed. Update status/requirements/traceability together.

### Definition of ready

- One identified problem or approved specification change, scope/non-goals, priority and owner.
- Acceptance criteria with positive, failure and cancellation scenarios where applicable.
- Known dependencies, module/contract ownership, regression plan.
- No unresolved product decision within the work packet.

### Definition of done

- Existing semantics and constraints preserved unless an accepted amendment says otherwise.
- Focused and applicable full checks green at latest tested commit; no weakened gate to make CI pass.
- Test evidence, UI screenshots when relevant, requirement/Issue/PR links, docs updated and review completed.
- Merged into the approved integration line; record remaining limitations; release only after Phase 5.

## Documentation policy

- Entry: `docs/README.md` is the map; this file is the current plan, status, risk and decision entry.
- Normative: accepted requirements, ADRs, design freeze and later explicitly approved amendments. Keep stable IDs and compatible architecture. Resolve the known Goal-cardinality and obsolete manual-completion wording in Phase 2, not by guessing.
- Candidate: #308 proposal and future reviewed amendments; candidate IDs remain provisional until accepted.
- Evidence: #309 baseline and linked Actions; tests, review notes and requirement traceability.
- Historical: the V2 implementation plan, old Issue inventory and release reports; preserve links/history. No mass deletion/rename until Phase 2 checks relative references, scripts, CI and traceability.
- Change all impacted navigation and guidance together. Update README translations in the same PR when their information changes.

## Decision and risk register

| Key | Decision / risk | Status and owner action |
| --- | --- | --- |
| D01 | Fixed or measured card geometry and overflow | Open; compare prototypes and visual/geometry evidence, owner accepts. |
| D02 | Incremental DOM vs component framework | Open; preserve public contracts, prototype and measure before choosing. |
| D03 | Adaptive breakpoints, menus, keyboard, visual tokens | Open; evaluate a UI fixture matrix and accept. |
| D04 | Performance budgets, browser/device support, release blockers | Open; use repeated baseline measurements and owner acceptance. |
| D05 | Issue and document dispositions, Goal/deletion semantics | Open; review #309 mapping and reconcile accepted decisions; no silent behavior change. |
| R01 | Data loss in locale, memory and persistence paths | Critical; B01/B02/B05/B06 confirmed deficiencies in tested paths; schedule first and require regression evidence. |
| R02 | Quality gate regression or incomplete audit | Former lint blocker resolved at 9d16e7e; monitor every new head. Phase 1 exit still requires evidence/disposition review. |
| R03 | Stale or contradictory docs; scope creep | Update guidance here; consolidate only reviewed specs; defer new features. |
| R04 | Underestimated UI-performance and geometry work | Exploratory observations only; use representative and repeatable fixtures. |

## Roles and reporting

- Product owner (maintainer): product direction, unresolved semantics, scope changes, phase exits and release approval.
- Project management: maintain this roadmap, backlog triage, risk/decision register, PR dependencies, status and next actions; do not declare unverified work complete.
- Implementation/review: deliver focused changes, tests and evidence; escalate ambiguous behavior instead of inventing requirements.

At each work session or material PR/CI change, review the live GitHub state, update this summary if facts or decisions change, and report: completed evidence, current work, blockers, next action, and decisions requiring the maintainer. Use GitHub Issues and PRs as the live execution ledger; no redundant parallel task list.

## Immediate handoff

- Stay in Phase 1. Resume from #309: review extended audit evidence (observed head 9d16e7e is green), complete the outstanding reproduction matrix or document accepted deferrals, and remove/generalize the temporary workflow before integration.
- Review #308, #309 and this management policy together; ensure the #309 baseline evidence includes the extended audit and latest checks, then obtain explicit Phase 1 exit and Phase 2 specification decisions.
- Do not merge either draft, bulk close old Issues, start Phase 2 implementation or create new features automatically.
