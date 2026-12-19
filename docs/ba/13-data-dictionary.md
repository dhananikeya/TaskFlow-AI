# Data dictionary

**TaskFlow AI | Keya Dhanani | Candidate v7 | 18 December 2026**

Status: portfolio working draft; fictional stakeholders and data. Real business approval is not claimed.

| Entity | Field groups and format | Validation / persistence |
|---|---|---|
| Responsibility | id (base@cycle), cycle (YYYY-H1/H2), title, description, area, owner, assignedReviewer, priority, due, recurring | required; validated date/area/priority; independent reviewer; local or pilot |
| Responsibility | status, reviewer, evidence, blocker, previousId, history [] | Pending/In progress/Blocked/Awaiting review/Verified; history preserved |
| Client | id, name, email, area, owner, relationshipManager, intake, due | required; example.invalid only; target ≥ intake |
| Client | stage, requirements[], completedRequirements[], milestoneHistory[], blocked, blocker, activationDate, nextReminder, lastPreview, lastCommunication, nextFollowUp, interactions[] | stage order, evidence and blocked gate; date ISO |
| Communication | id=clientId@scheduledFor, clientId, scheduledFor, date, to, subject, body, status, type, owner, nextScheduled, error | preview-only; deterministic occurrence key |
| Release | id, title, area, owner, reviewer, target, rollback, status, tasks[], history[] | independent reviewer; readiness gates |
| Release task | id, category, dependencies[], responsibilityId, status, evidence, blocker, completedAt | acyclic, assigned owner, evidence |
| BA session | id, provider, workflow, title, source, createdAt, importedAt, items[], summary, questions[] | synthetic immutable source in UI; response once |
| BA item | id, title, fields{}, evidence, status, decision{}, applied{}, responsibilityId | exact quote, constrained profile, explicit review/apply |
| Relationship commitment | client FU ID, title, owner, due, status, closure evidence, history | preserve multiple open actions; transfer only outstanding work |
| Handoff and ownership | handoff status, coordinator submission and manager decision evidence, relationshipHistory[] | activated only, recipient decides, transfer rationale |
| Audit/run | at/event/id/detail; workflow/executed/result/summary/exceptions | local or pilot records; editable, not immutable production logs |
| Case / daily task | original register task ID/status/due/owner, case ID/stage/SLA/category | preserved original register, read-only aggregation |

Browser storage keys taskflow-business-v3 and taskflow-v1. Sheets pilot uses record_id + record_json on five dedicated tabs with revision control. Not all v6 entities are ported to Workspace. Detailed release and AI fields in procedure docs.
