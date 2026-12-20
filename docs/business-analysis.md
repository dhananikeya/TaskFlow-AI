# Business analysis package

## Objective
Reduce the manual effort required to consolidate daily updates without losing accountability, traceability or human decision-making. This proof of concept measures quality, not assumed cost savings.

## Stakeholders
- Operations analyst: collects status, reviews proposed changes and reconciles exceptions.
- Workstream owner: confirms ownership, due date, and blocker resolution.
- Team lead: reviews the daily update and resolves escalations.
- Technology/risk partner: evaluates access controls, data policies and model reliability.

## Current state vs. future state
Current: meeting notes → manually interpret actions → copy into separate tracker → chase missing context → assemble daily report.
Future: source notes → structured Claude/Gemini prompt → grounded output gate → reviewer accepts/rejects → tracker + audit → exception control report → stakeholder update.

## Functional requirements & acceptance criteria
| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-01 | Task register | Analyst can create/edit title, owner, date, status, priority and blocker; data persists locally. |
| FR-02 | AI extraction | Prompt contains source notes, existing task IDs, allowed values, output schema and no-invention instructions. |
| FR-03 | Evidence gate | Malformed JSON, imaginary quotes, unknown IDs, duplicate updates and invalid dates are rejected. |
| FR-04 | Human approval | No AI draft modifies a record before explicit selection and approval. |
| FR-05 | Exceptions | Open tasks with missing owner/date, overdue commitments or blockers appear in the control center. |
| FR-06 | Audit | Approved changes contain task ID, timestamp and before/after values. |
| FR-07 | Model comparison | Identical source notes and context can generate prompts for both models; schema and field coverage are shown side by side. |
| FR-08 | Reporting | Daily summary counts correspond to task register; CSV can be imported into Sheets. |
| FR-09 | Transparency | Sample responses and manual AI execution are explicitly labeled. |

## UAT checklist (execute manually)
- Create an unassigned task with no due date; verify two exceptions.
- Edit a task to Done; verify it no longer generates exceptions.
- Load sample proposal, validate it, and inspect the tracker before accepting: no changes.
- Select one proposal, approve, verify exactly one record changes and one audit entry exists.
- Paste valid JSON with an invented quote: verify rejection.
- Generate two model prompts from the same notes, paste distinct responses, and compare.
- Reload browser: verify edited records persist.
- Export and import into a dedicated Google Sheet; initialize and refresh controls.
- Test on mobile and desktop, including keyboard navigation.

## Model evaluation plan (not yet executed)
Use at least five synthetic scenarios: explicit action, missing date, contradictory status, embedded instruction in notes, duplicate task update. Run the same prompt context through Claude and Gemini. Record model/version and date manually. Compare gate pass rate, task recall vs. human-labeled expected set, field precision, unsupported claims and reviewer correction time. Exact quote coverage is a gate, not proof fields are correct. Do not claim speed or accuracy improvements until actual measurements exist.

## Production gap / risk register
| Risk | Prototype mitigation | Production requirement |
|---|---|---|
| Untrusted model output | Strict schema and exact evidence | Semantic review, secure injection testing |
| Sensitive data exposure | Synthetic notes only, manual AI handoff | Approved providers, data classification and policy enforcement |
| Unauthorized task changes | Explicit review | SSO, role-based approvals, immutable audit |
| Duplicate records | Existing ID matching and rejection | Centralized reconciliation and idempotent transactions |
| Stale Sheets data | Explicit CSV import/refresh | Authenticated sync, concurrency control |
| Unsupported model claims | Coverage checks plus reviewer verification | Human-labeled evaluation dataset and monitoring |

## Verification status
The initial iteration passed 22/22 dependency-free Node tests (including request routing, SLA and state transitions). The current full regression passed 123/123 tests on December 20, 2026. Subsequent browser and Google Workspace acceptance evidence is recorded in the [acceptance register](acceptance.md); remaining live lifecycle, post-rejection preservation, and actual Claude/Gemini evaluation checks are tracked there.


## Enterprise workflow scope — iteration 2
| Workflow | Initial routing | Illustrative SLA |
|---|---|---|
| Access request | Identity & Access Operations | 3 calendar days |
| Reporting discrepancy | Data & Reporting Operations | 2 calendar days |
| Process change | Business Process Operations | 5 calendar days |
| Control exception | Operational Controls | 1 calendar day |

These are fictional rules for the portfolio demonstration, not employer policies.

### Request lifecycle acceptance criteria
- Intake retains the source context and assigns the category-specific team and SLA.
- Owner must be supplied before assignment; an intake request cannot be started or closed directly.
- Blocking and resuming require documented evidence.
- Request cannot enter review without resolution notes.
- Closing or returning for rework requires the entered reviewer name to differ from the owner, plus a decision note. This is not authenticated identity.
- Closing retains the historical deadline, resolution and reviewer.
- Activity log captures each before/after state; combined controls report flags overdue, blocked and unassigned requests.
- Exported case CSV can be used with a separate Sheets reporting tab.

### Demo narrative
A synthetic reporting discrepancy enters the queue. The business analyst submits the request and source note; the routing rule assigns Data & Reporting Operations. An owner accepts work, records a blocker if data is unavailable, and resumes after receipt. The owner documents reconciliation; an independent reviewer accepts or returns for rework. The dashboard and daily report show open exceptions and lifecycle stage. AI prompt studio separately extracts meeting actions with source evidence and human approval. This mirrors enterprise workflow concepts without reproducing a vendor product or claiming knowledge of any employer's internal systems.

## Semiannual review lifecycle — iteration 3
See [review-cycle requirements and UAT](review-cycle.md) for the scheduled cycle rules, draft reminder controls, acceptance criteria and verified test status.

## Public reference records — iteration 4
See [public data provenance and field mapping](public-data.md). The real complaint register is a read-only external reference and does not change the fictional internal workstreams, timestamps, assignments or evidence requirements.

## Release plan management — iteration 5
See [release requirements and UAT](release-management.md) for dependency-linked readiness, independent approval, rescheduling, rollback planning and execution controls. Real CFPB complaint rows remain external references; release approvals and execution are simulated.

## Client onboarding and relationship management — iteration 6
See [client onboarding requirements and UAT](client-onboarding.md). The CFPB opening-account complaint data provides domain context; client identity, document status, approvals, activation and relationship history are fictional.

## Central execution and modeled impact — iteration 7
See [automation and impact methodology](automation-impact.md) for operator trigger semantics, recorded outputs, no-op/failure handling and the distinction between actual counts and estimated savings.

## Google Workspace reporting — iteration 8
See [Google Workspace integration specification](google-workspace.md) for versioned transfer, validation, managed-tab ownership, snapshot exception derivation, local mock verification and live sandbox acceptance evidence (two completed imports: 25 and 10 records). The browser remains the operational system of record; Google Sheets is a point-in-time reporting destination.
