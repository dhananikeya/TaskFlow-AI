# Functional requirements document

**TaskFlow AI | Keya Dhanani | Candidate v7 | 18 December 2026**

Status: portfolio working draft; fictional stakeholders and data. Real business approval is not claimed.

| Functional ID | Input and action | Expected output / rejection | Source |
|---|---|---|---|
| T-01–03 | Create, edit, block, submit, approve/reject with actors | Pending/blocked/review/verified; evidence and reviewer independence | enterprise.js |
| T-04 | Prior cycle and target | Applicable new cycle IDs; original rows intact; reset evidence; no duplicate | enterprise.js |
| R-01–07 | Release scope, owners, due, dependency graph, checkpoints | Readiness gate, rejection/rework, approval and released lock | release.js |
| C-01–03 | Synthetic contact, intake date, criteria, evidence, blocker | Valid profile and sequential stage; activation clears next reminder | enterprise.js |
| C-04 | Due date, stage, outstanding requirements, log keys | Preview message, log, seven-day follow-up; invalid data logged | enterprise.js |
| C-05 | Manager, interaction note, next follow-up | History and date control; assigned manager only | enterprise.js |
| X-03 | Request category and lifecycle | route SLA, owner, resolution, independent review | workflow.js |
| P-01–03 | Selected cycle and saved registers | source-labeled counts, coverage warning and exceptions; no dedup claim | portfolio-report.js |
| AI-01–07 | Source, provider, workflow, model JSON, decision, application | strict workflow schema, quote, approved BA artifact, optional new task | ai-ba.js |
| X-04 | Authenticated owner, expected revision, action | locked write or rejection, typed JSON rows | apps-script/Code.gs |

Nonfunctional baseline: readable 390px/1440px, keyboard navigation and contrast are UAT targets not verified. Client-side data persists in localStorage; production requires multi-user auth, encryption/access review, backups, transaction recovery, retention, audit immutability, concurrency and monitoring. No timing or accessibility SLA measured. See [RTM](10-rtm.md).

**v7 relationship extension:** C-06 multiple dated commitments and derived next follow-up; C-07 escalate/resolve/complete/cancel with evidence; C-08 reassignment with explicit transfer confirmation; C-09 coordinator submits activated handoff and recipient accepts/returns. P-04 source-labeled commitment flags; X-06 shared rules in private pilot. See [procedure](../relationship-management.md).
