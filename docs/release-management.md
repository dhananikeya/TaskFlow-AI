# Release management — operating procedure
Owner: Keya Dhanani | Candidate v5 | 18 December 2026 | Synthetic portfolio only

## Purpose and scope
Centralize release readiness activities formerly scattered through spreadsheets. The demonstration represents a fictional digital-wallet checklist pilot. It records workflow evidence and approval decisions; it does not deploy software or execute rollback.

## Roles and decisions
| Process step | Responsible | Accountable | Evidence |
|---|---|---|---|
| Create plan and define scope, dates, rollback | Release owner | Release owner | Scope, target date, rollback approach |
| Configure activities and dependencies | Release owner / activity owner | Release owner | Task IDs, owner, due date, category, dependencies |
| Complete activity, resolve blocker | Assigned activity owner | Release owner | Completion / resolution note |
| Submit readiness | Release owner | Release owner | All activities complete and required checkpoints present |
| Go/no-go review | Designated independent approver | Designated independent approver | Approval or rework note |
| Record release | Release owner | Release owner | Release completion evidence |

The browser compares synthetic actor names case-insensitively; real role-based access is a required production control.

```mermaid
flowchart TD
 A[Create plan] --> B[Assign activities and dependencies]
 B --> C{Dependencies complete and evidence present?}
 C -- No --> D[Resolve blocker or outstanding activity]
 D --> C
 C -- Yes --> E{UAT, rollback, communications complete?}
 E -- No --> B
 E -- Yes --> F[Submit readiness]
 F --> G{Independent approver accepts?}
 G -- Return for rework --> B
 G -- Approve --> H[Record release evidence]
 H --> I[Released and locked]
```

## Procedure
1. Go to Release management and choose New release plan. Enter title, function, scope, owner, distinct approver, target and rollback plan.
2. Open Details, add activities with categories and owners. Choose dependencies from existing activities and optionally link to a responsibility ID. An invalid, duplicate, unknown, self-referential or circular dependency is refused.
3. Complete predecessor activities first using the assigned synthetic owner and evidence. A linked responsibility must independently be Verified with evidence. A blocker requires a reason; Resolve requires a decision note. Reopen completed dependents before predecessors.
4. Run Release readiness scan in Workflow automation center. Inspect execution details and exceptions. Missing UAT, rollback or communications categories, incomplete tasks or invalid links prevent readiness.
5. Submit readiness as release owner with note. The plan locks outside Planning. Designated approver cannot be owner or an activity owner. Approve with decision evidence or Return for rework with reason. Rework clears approval and unlocks the plan.
6. Record release as release owner with completion evidence. Required checks are reevaluated. A released plan is locked. Go to Activity & audit logs or export release data as CSV.

## Field dictionary
| Entity | Field(s) | Control |
|---|---|---|
| Plan | id, title, area, description, owner, reviewer | Unique generated ID; required valid function and independent approver |
| Plan | created, target, rollback | ISO dates; target not before creation; rollback required |
| Plan | status | Planning, Awaiting approval, Approved, Released |
| Plan | submittedAt, approvedAt, releasedAt, approvalEvidence, releaseEvidence | Populated by controlled transitions |
| Activity | id, title, category, owner, due | Unique within plan; allowed category and due window |
| Activity | dependencies, responsibilityId | List of predecessor IDs, optional responsibility reference |
| Activity | status, evidence, blocker, completedAt | Open, Blocked, Complete; evidence required for completion |
| History | date, action, actor, note, recordId | Append-only through rules, not immutable in local storage |

## Acceptance and evidence
- R-01 Required fields, valid dates, distinct owner/approver.
- R-02 Unique activity IDs, known dependencies and acyclic graph.
- R-03 Complete only after dependencies, owner evidence and any linked verified responsibility.
- R-04 Blockers require resolution; reverse-order reopen prevents invalid completed dependents.
- R-05 All activities and required UAT, rollback, communication categories gate approval.
- R-06 Independent approver, note, locked plan, rework and release history.
- R-07 Release metrics and exception scan reflect actual local records.

Automated evidence: 11 pure release tests and release UI handler harness. Real-browser UAT and business sign-off remain unexecuted. No real releases or production change control claims.
