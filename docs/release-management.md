# Release management — business requirements and UAT

## Objective

A change portfolio should connect planned releases to the individual business requests that must be completed first. The release plan should show prerequisites, evidence, independent decision history and readiness without falsely claiming to deploy software or deliver notifications. This is a simulated internal change-management workflow; the historical CFPB source register does not contain real company release dates, approvers or change plans.

## Current-to-future workflow

| Illustrative problem | Prototype capability |
|---|---|
| Teams track release dates across disconnected notes | Centralized plans, owner, target date and scope |
| Readiness is reported manually without supporting evidence | Three readiness gates with actor, date and outcome |
| Dependencies are stale copies | Live lookup of linked TaskFlow request state |
| Decisions occur before prerequisite work completes | Enforced dependency and evidence checks before approval |
| Scope changes invalidate earlier review | Draft-only edit; all evidence reset after material edits or reopening |
| Go-live risk is difficult to monitor | Release risks in control center and stakeholder reporting |

## Requirements and acceptance criteria

| ID | Requirement | Acceptance |
|---|---|---|
| REL-01 | Capture plan | Title, owner, valid date, scope, rollback and at least one unique existing dependency are required |
| REL-02 | Evaluate live dependency status | A closed request counts complete; blocked, overdue or missing open dependencies generate risk |
| REL-03 | Record readiness evidence | Business acceptance/UAT, technical validation and change readiness require evidence and a responsible name |
| REL-04 | Gate approval | All linked requests closed and all three readiness gates recorded; approving name differs from owner; decision note required |
| REL-05 | Prevent unauthorized editing | Only Draft can edit or record evidence; Approved must reopen with reason; material changes/reopening clear evidence |
| REL-06 | Record execution separately | Approved and still ready, actual date on/after planned date, actor and execution note required |
| REL-07 | Maintain traceability | Plan history plus before/after activity log snapshots; released plans excluded from active risk counts |
| REL-08 | Avoid false deployment claims | "Mark released" records a simulated execution event only; no external deployment or notification occurs |

## Operator walkthrough

1. In Release plans, choose **Load example plan** to link the existing fictional operational intake process change request. Alternatively create a custom release linked to one or more relevant request cases. The sample is an illustrative plan, not a real CFPB or employer release.
2. Inspect readiness: the plan remains Draft until the linked request is closed. Use **Open request** to review the original request, record evidence, then obtain an independent closure decision.
3. Record each of three readiness gates with actual evidence from the sandbox exercise and a fictional responsible reviewer. Try approving before all gates complete; it must fail.
4. Try approving with the plan owner's name; it must fail. Enter a distinct reviewer and a meaningful approval note.
5. If a material scope or target change is needed, reopen with a reason. Confirm prior approval and readiness evidence are invalidated; edit the draft and re-enter required evidence.
6. When the approved target date arrives, mark released with execution evidence. Confirm status, risk metrics, workstream controls and report reflect the decision.
7. Reload the browser to verify local persistence; review the activity log.

## Test status and limitations

The initial release iteration passed 57 Node tests, including 13 release tests covering field validation, dependency integrity, live readiness, independent approval, invalidation when scope changes, reapproval, execution timing and risk metrics. Static UI-binding checks also pass. On December 20, 2026 (ET), a persisted deployed sample, `REL-EXAMPLE-INTAKE`, was inspected without creating or changing records: one closed linked request (`REQ-1003`), three recorded readiness gates, independent approval (owner Alex, reviewer Maya), simulated execution, and corresponding activity history were visible. Stakeholder reporting reconciled 0 active releases, 1 completed release and 0 release findings. The case history labeled closure December 20 while the activity log recorded it locally on December 19; request lifecycle defaults used UTC rather than the browser-local calendar. The source was corrected to use the same local calendar as the release module. Full regression: 124/124 passed, including the new date-boundary test. Previously stored historical records are untouched. A deployed post-fix retest, and live negative approval/reopen and early-execution tests, remain pending; those control rules already have automated coverage.

Dates, gate policy and role names are illustrative. Local browser storage is not a production approval system; entered names are not authenticated identities, evidence is not verified independently and no actual release deployment is initiated. A production implementation needs authorized identity, immutable audit, calendar conventions, transactional dependency checking, role permissions, approved change policy, monitoring and rollback procedure validation.
