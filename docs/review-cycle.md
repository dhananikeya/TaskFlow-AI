# Semiannual review automation

**Scope:** Independent portfolio prototype; fictional departments, owners, deadlines and records.

## Business objective

Replace repeated manual creation of review assignments with a predictable, traceable cycle while retaining independent evidence review and human-controlled closure.

## Process change

| Current illustrative process | Proposed prototype |
|---|---|
| Analyst maintains a recurring checklist and manually creates work | Select the period and execute a deterministic cycle generation |
| Department ownership is copied into separate trackers | Assigned review cases join the existing request register |
| Repeated generation risks duplicates | Stable cycle/workstream case IDs preserve existing cases |
| Late work is discovered manually | Fixed deadlines populate existing SLA controls; reminder scan drafts follow-up |
| Completion and approval are recorded inconsistently | Evidence and independent-review transitions enforce required fields |

## Rules and acceptance criteria

| ID | Rule | Acceptance |
|---|---|---|
| RV-01 | H1 opens June 1; H2 opens December 1; due at period end | Before opening, launch is disabled and core rejects it |
| RV-02 | Catalog has four synthetic workstream reviews | One assigned case per catalog item, with owner, team, evidence requirement and fixed due date |
| RV-03 | Case identifier is unique by period and item | Re-run creates no duplicates; partially generated periods generate only missing records |
| RV-04 | Catch-up retains historical deadline | Late launch is flagged as overdue |
| RV-05 | Existing request controls remain in force | Review requires resolution evidence; owner cannot approve their own case |
| RV-06 | Reminders are deterministic | Open cases due within 7 days produce owner drafts; past due dates produce team escalation drafts; closed cases excluded |
| RV-07 | Repeating a reminder scan today is safe | No duplicate case/date/type drafts |
| RV-08 | Browser storage and event log retain results | Reload preserves cases, drafts and launch/scan event snapshots |
| RV-09 | No claim of automatic delivery | Outbox is labeled local draft; scan is manual with no external calls |

## User acceptance checklist

1. Choose an unopened period, confirm launch cannot run. Select an open period.
2. Confirm the planned rows, owners and deadline; launch. Confirm four assigned cases and no duplicate generation on re-run.
3. Open one case, start work, submit evidence, try same-owner approval, then record independent approval. Confirm the approved metric increases and the work queue reflects the status.
4. Choose a historical period past its deadline, launch and run the reminder scan. Verify escalation drafts and no duplicates on repeat scan.
5. Refresh the browser; confirm cases and drafts remain available. Confirm the activity log contains launch and reminder events.
6. Export the request CSV and inspect the generated case IDs and deadlines; optionally import into an isolated synthetic Sheets tracker.
7. Inspect desktop and mobile layouts and keyboard navigation.

## Verification and production gaps

36 dependency-free Node tests passed, including 10 new review cases, calendar validation, idempotency, catch-up, reminder rules and approval controls. Browser UAT was attempted but could not start because the Chromium binary was unavailable. Live Google Workspace UAT is not completed.

The prototype runs when an operator clicks a button, with local persistence. No background timer, delivered email, authenticated ownership, protected audit log, multi-user coordination or enterprise system connection is implemented. A production build would require configurable approved schedules/owners, server-side storage and idempotent transactions, authenticated reviewers, protected audit history, monitoring, authorized messaging, and calendar/timezone conventions validated by the business. Do not claim a realized ROI before measuring the actual baseline and pilot.
