# Workflow automation register

**TaskFlow AI | Keya Dhanani | Candidate v6 | 18 December 2026**

Status: portfolio working draft; fictional stakeholders and data. Real business approval is not claimed.

| Workflow | Trigger/frequency | Rules and output | State |
|---|---|---|---|
| Cycle rollover | operator, semiannual | prior cycle recurring; skip duplicate; new Pending rows | local manual |
| Reminder preview | operator / weekly proposed | active + due + unique key; log/next +7; errors | local manual; mock Workspace trigger |
| Deadline/owner/blocker scan | operator, daily proposed | exception flags by register | local manual |
| Release readiness | operator / submission | checkpoints, dependencies, evidence, decision | local manual and event |
| Review routing | owner submission / reviewer | independence, evidence, decision | event |
| Milestone | coordinator | all criteria, not blocked; stage advances | event |
| AI validation | paste | strict JSON, quote, duplicate, log | event |
| AI application | human approvals and apply | no automatic tasks; optional new Pending | event |
| Management report | operator, weekly proposed | separate scope KPIs and exception summary | local manual |
| Duplicate prevention | rollover/reminder/AI application events | deterministic keys and guard | rules |

Automation center stores manual execution history, not proof of installed schedule. Only weekly preview trigger implementation is supplied; actual run not verified. Inspect last execution/output via Automation Center.
