# Relationship management: commitments, transfer and handoff
Owner: Keya Dhanani | Candidate v7 | 18 December 2026 | Fictional data only

## Control purpose
Preserve every outstanding follow-up rather than overwriting a single next-date field. Assign accountability for each commitment, document escalation and closure, transfer outstanding work on reassignment, and track a separate handoff decision after onboarding activation. Simulated names are not authenticated business roles.

```mermaid
flowchart TD
 A[Manager logs interaction or creates commitment] --> B[Open commitment]
 B --> C{Blocked / concern?}
 C -- Yes --> D[Escalated]
 D --> E[Document resolution]
 E --> B
 C -- No --> F[Complete with evidence]
 B --> G[Cancel with rationale]
 B --> H[Reassign manager with confirmation]
 H --> B
 I[Activated client] --> J[Coordinator submits handoff evidence]
 J --> K{Designated relationship manager decision}
 K -- Return --> L[Provide missing evidence]
 L --> J
 K -- Accept --> M[Ongoing relationship management]
```

1. Select Relationship management and open client Details. Check assigned manager, stage, due commitments, handoff status and historical entries.
2. Record an interaction (Call, Meeting, Concern, Escalation, Follow-up). A valid optional follow-up due date creates a distinct Open commitment; later interactions do not overwrite older work. Alternatively add a named commitment directly. Required fields: assigned manager, title, due date on/after creation, notes. Duplicate open title/date on the same client is rejected.
3. Escalate open commitment with evidence; resolve escalation with rationale before completion. Complete with closure evidence or cancel with reason. Closed commitments are read-only. Next follow-up date is the earliest remaining Open/Escalated due date; empty if none. If older register had a single outstanding follow-up date and no commitment array, normalize once to a legacy commitment, preserving known note/date rather than inventing completion.
4. Reassign to distinct manager with reason and explicit transfer confirmation. All open/escalated commitments move to the new manager; closed owner and history stay unchanged. Prior manager can no longer act. Cannot reassign while submitted handoff awaits decision.
5. Coordinator submits handoff only after activation and no blocker. Assigned manager/recipient accepts with evidence or returns for rework. Returned handoff may resubmit; prior decisions remain; accepted handoff not resubmitted. No messages are sent.
6. Reporting shows open/overdue/escalated commitments, pending/accepted handoffs and source-labeled exception flags. Escalations mapped to blocked report column; cancellations reported in coverage, not completion. Relationship export contains nested commitment and handoff history.

## Data dictionary
| Field | Meaning |
|---|---|
| commitments[] | client-specific ID, title, owner, due, notes, status, creation, history, closure evidence/date/actor |
| relationshipHistory[] | manager transfer date, actor, previous/new manager, note |
| handoff | Not submitted, Submitted, Returned, Accepted; submitter, recipient, date/evidence, decision, history |
| nextFollowUp | derived oldest outstanding commitment due; no overwriting or fabricated closure |
| interactions[] | interaction type, source actor, note, date, optional original follow-up date |

Implementation: enterprise.js and identical apps-script/Enterprise.gs; portal.js; apps-script/Code.gs and Portal.html; portfolio-report.js. Sheets uses nested JSON client records; no added tab. Locally verified 10 pure rule/portfolio tests, one browser-handler and one mock adapter test. Real browser and cloud verification pending; pilot authorization required. Production identity, immutable history, multi-user role enforcement and recovery remain unmet.
