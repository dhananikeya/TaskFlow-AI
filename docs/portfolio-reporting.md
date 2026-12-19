# Portfolio reporting and KPI framework
Owner: Keya Dhanani | Candidate v5 | 18 December 2026

## Reporting contract
The Reporting & analytics page reads enterprise state and the saved local operations studio register. It does not overwrite, migrate or merge either register. If the operations register is unavailable or corrupt, the page explains the coverage gap and still displays enterprise results. Open the studio once to initialize a fresh local register. Never treat separately reported entity types as one deduplicated workload.

| Register | Total | Completed | Open | Blocked | Overdue |
|---|---|---|---|---|---|
| Responsibility library | Selected cycle responsibilities | Verified | Total minus verified | Blocked status | Due before report date and not verified |
| Client onboarding | All clients | Activated | Not activated | Client flagged blocked | Target date passed, not activated |
| Release plans | All plans | Released | Not released | Open plan containing blocked activity | Open plan past target |
| Daily task studio | Existing saved tasks | Done | Total less Done | Blocked status | Due date passed, not done |
| Request/case queue | Existing saved cases | Closed | Nonclosed | Blocked cases | SLA breach, open |
 
Exception rows are source-labeled and may include multiple flags per record. The audit view combines source-labeled timestamps and record IDs; locally editable logs are not a production audit trail. CSV export from Reporting includes both KPI register rows and exception rows. Generate report saves a summary and execution time, not a complete immutable snapshot.

## KPI measurement plan
All baselines below are **not measured** for the actual business. Suggested targets are hypotheses for discussion, not achieved results.
| KPI | Calculation | Source | Cadence / owner | Proposed target |
|---|---|---|---|---|
| Task completion | Done / all daily tasks | Daily task register | Weekly / task lead | 90% |
| Review completion | Verified / all responsibilities in selected cycle | Responsibility register | Semiannual / review lead | 100% at close |
| Overdue task rate | Open overdue / total open responsibilities | Responsibility register | Weekly / operations lead | <5% |
| Onboarding completion | Activated / all clients | Client register | Weekly / onboarding lead | 90% by target date (cohort target to validate) |
| Average onboarding duration | Mean activation date minus intake date for valid known dates | Client register | Monthly / onboarding lead | Establish baseline then improve |
| Outstanding onboarding criteria | Count incomplete items for current stages | Client register | Weekly / coordinator | 0 at activation |
| Reminder coverage | Eligible clients receiving a preview for scheduled occurrence / clients eligible at run start | Eligibility and communication logs (future durable snapshot) | Weekly / coordinator | 100% |
| Duplicate preview rate | (Log count minus unique client ID + scheduled date keys) / log count | Preview log | Weekly / workflow owner | 0% |
| Blocked clients | Count blocked | Client register | Weekly / relationship lead | 0 unresolved past SLA |
| Exception volume | Count flags; records can have multiple flags | Combined exception register | Weekly / control lead | Baseline and trend |
| Release readiness | Open ready plans / open plans | Release rules | Before release / release owner | 100% before go decision |
| Manual processing time | Observed minutes per review cycle or follow-up x transaction volume | Time study, not implemented | Pilot / BA | Establish baseline |
| Estimated time savings | Baseline minutes less pilot minutes at matched volume | Validated time study (future) | Post-pilot / BA | Validate with stakeholders |

Unmeasurable ratios are displayed as unavailable rather than invented. Reminder coverage and effort measurement are defined but not implemented in the metrics engine. No actual savings or operational performance claims.

## UAT
Initialize the operations studio, add a synthetic request and daily task, return to reporting, verify separate counts and source-labeled flags and audit; select a prior responsibility cycle and verify only responsibility scope changes; export CSV; compare results to underlying records. Simulate absent/corrupt register and ensure coverage notice is present. Four rule tests and UI smoke test cover reporting logic; real-browser and Workspace verification remain unexecuted.

## Candidate v7 relationship reporting
Relationship commitments are separately scoped: total includes all commitments; completed excludes cancelled; open includes Open and Escalated; escalated mapped to blocked; overdue = open and due before report date. Coverage notes cancelled count. Source-labeled flags identify due follow-ups, escalations, missing relationship managers and activated clients without accepted handoff. No combined unique total.
