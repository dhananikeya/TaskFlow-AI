# TaskFlow AI — Enterprise Business Process Automation SOP

**Document control:** TF-SOP-001 | Version 2.0, candidate v7 | Effective date: pending approval | Project owner: Keya Dhanani | 18 December 2026

**Status:** Proposed internal operating standard for a fictional portfolio pilot. This procedure is not an approved enterprise policy or evidence of a production deployment.

## 1. Executive summary, purpose and scope

TaskFlow AI centralizes semiannual responsibility review and client onboarding/relationship activities. It demonstrates the business analysis and solutions development lifecycle: discovery, controlled development, testing and service management.

| Problem | Business objective | Validation evidence |
|---|---|---|
| Dozens of spreadsheets maintained twice annually; duplicates and inconsistent ownership | Maintain unique cycle-specific responsibility records and preserve evidence | Record reconciliation, independent review, rollback and rollover tests |
| Recurring manual follow-ups for an illustrative 10–20 onboarding clients | Gate progress by milestone criteria; track commitments and preview weekly messages | Checklist tests, due-date rules, preview run records |
| Fragmented visibility across operational workstreams | Provide scoped management metrics, exceptions and accountable actions | Register counts, source-labeled flags and export checks |
| Draft requirements and communications prepared manually | Support grounded AI drafting with human approval and separate application | Source quote, reviewer and disposition audit |

**Scope boundaries.** Synthetic clients only. Client Support, Manager Task Cases, Digital, Disputes / Arbitrators and Relationship Group are five functional labels; the brief references four departments, so organizational ownership must be confirmed. No employer policy or actual business performance is represented. The browser demonstration is local and editable; the dedicated Sheets-backed pilot requires owner authorization and actual verification. Release and AI browser features are not ported to Workspace. No production use or client email is authorized.

**Document approval:** Process owner, technology/risk and sponsor must review scope, controls, UAT and deployment evidence before use. Signatures and dates remain pending. The 25 BA artifacts in docs/ba are supporting drafts.

## 2. Governance, role ownership and intake

The solutions team partners with business owners. Confirm accountable authority for the roles below before starting work.

| Role | Required responsibility |
|---|---|
| Sponsor / process owner | Approve outcome, scope, risk, funding priority and UAT decisions |
| BA / solutions developer | Lead discovery, requirements, build, test and documentation |
| Task and release owner | Maintain assignments, dependencies, evidence and blockers |
| Independent reviewer | Verify evidence/readiness; issue independent decision |
| Onboarding coordinator | Maintain stage evidence, exceptions and submit handoff |
| Relationship manager | Manage interactions, commitments, escalations and handoff |
| Technology/risk / service owner | Authorize access; monitor, reconcile and restore |

### RACI
| Activity | Sponsor | BA/dev | Process owner | Operator | Reviewer | Tech/risk | Service owner |
|---|---|---|---|---|---|---|---|
| Prioritize | A | R | C | I | I | C | I |
| Discovery/approval | I | R | A | C | C | C | I |
| Build/test design | I | R | C | C | C | A | C |
| Record evidence | I | I | A | R | C | I | I |
| Review decision | I | I | C | I | A/R | I | I |
| UAT / sign-off | I | R | A | R | C | C | I |
| Incidents/support | I | C | C | R | I | C | A |

R = responsible; A = accountable; C = consulted; I = informed. Proposed roles; confirm who actually holds authority.

### Request intake and prioritization

1. Capture request ID, source, process, pain point, tools, sponsor, impact, evidence and desired outcome. Route by case category; illustrative SLAs are not contractual.
2. Score value, control urgency, frequency, feasibility and dependency (1–5 each). Prioritize P0 issues; confirm capacity with sponsor.
3. Record approve/defer/reject decision, rationale, owner, scope and next review. Use the change request template for changes; maintain weekly status.
4. Escalate ownership/evidence gaps to process owner and suspected data exposure or unauthorized communications immediately to technology/risk. Never bypass controls.

## 3. Discovery and business analysis

### Discovery and qualitative analysis

1. Prepare interview guide, objective, participants, process boundaries and representative artifacts. Validate department/function labels, owner/reviewer authority, constraints and terminology before assumptions become requirements.
2. Interview affected staff and decision makers. Ask where work starts, how inputs arrive, which records repeat, where queues wait, how exceptions are handled, who reviews evidence, what handoffs fail, and how long work actually takes. Ask what data can leave Workspace and what must stay private.
3. Capture exact source notes, date and role, distinguish observed fact from interpretation and assumptions, group findings into manual effort, duplicate data, ownership, control and customer delay. Return summary for stakeholder validation.
4. Map current and proposed processes using actors, systems, decisions, evidence, inputs and outputs. Use the gap register to classify business, data, controls and technology gaps. For recurring problems apply Five Whys and test each proposed root cause with actual observations; an unverified cause is a hypothesis.
5. Document functional and nonfunctional requirements, user stories, Given/When/Then acceptance tests and traceability IDs. Prioritize Must/Should/Could/Deferred and obtain documented business approval before building. Record changes, impacted artifacts and retest scope.

### Illustrative process maps (validate during discovery)

| Current state | Future state |
|---|---|
| Review due → locate workbooks → manually reconcile → email owners → compile report | Create/assign → owner submits evidence → separate reviewer decision → verified record → rollover new cycle ID |
| Client intake → separate trackers → manually check dates → write follow-up → update status | Intake → documentation → configuration → validation → activation → acknowledged relationship handoff |
| Missed reminders resolved by ad hoc follow-up | Due-date decision → preview eligible active record → log → next date +7 days; duplicate or activated records skipped |

Required outputs: charter, stakeholder register, interview questionnaire/notes, current/future maps, gap/RCA findings, BRD, FRD, backlog, acceptance criteria and RTM (docs/ba/01–12). Business review: check every proposed rule against source evidence and obtain process-owner sign-off; no actual stakeholder responses are fabricated.

## 4. Requirements and solution acceptance

| ID | Functional control | Acceptance |
|---|---|---|
| T-01–04 | Responsibility fields, evidence, independent review and cycle generation | Same owner cannot approve; prior history intact; duplicate rollover skipped |
| R-01–07 | Release scope, task dependencies, checkpoints and go/no-go | Reject circular/repeated dependencies and unready submission |
| C-01–04 | Client profile, milestone criteria, blocker and reminder | Not all criteria / blocked → reject progress; active due preview only |
| C-05–09 | Relationship interactions, open commitments, transfer, escalation and accepted handoff | No overwritten old due date; closed history retained; activated-only handoff |
| X-03 | Categorized request lifecycle | Assignment and evidence precede separate review and closure |
| P-01–03 | Distinct register reporting and source-labeled audit | Unavailable source indicated; no deduplicated total claim |
| AI-01–07 | Structured prompt, validation, approval/apply and optional linked responsibility | Reject invalid/extraneous fields and invented quote; explicit review and apply |
| X-04 | Private Sheets adapter and revision control | Unrecognized account or stale revision refused |

Nonfunctional requirements: responsive desktop and mobile, accessible keyboard and readable visual hierarchy; actual layout and accessibility verification pending. Validate required fields on server in Workspace, avoid real client information, maintain structured logs and safe exports. For production obtain approved authenticated roles, access/retention policy, durable audit, transactions, data recovery, capacity and performance targets. No performance SLA or productivity result measured.

Example story: As a responsibility owner I want to submit completion evidence so an independent reviewer can verify the work. Given an Awaiting review responsibility, when the same owner attempts approval, then the system refuses and retains state; designated reviewer with evidence can approve. Full RTM and test cases live in docs/requirements-traceability.md and docs/ba/10, 12 and 18. Collect business approval for each requirement or deferred gap.

## 5. Technical architecture and development standard

The static browser portal runs without external credentials. The enterprise register uses browser localStorage; the preserved operations studio uses a separate register read by reporting. The private pilot is an Apps Script HTML Service portal backed by a fresh dedicated Sheet. It reuses deterministic business logic and includes task, onboarding and relationship controls. Browser-only release planning, AI workbench and cross-register reporting are not in the pilot.

| Layer | Component | Responsibility |
|---|---|---|
| UI | index.html, portal.js, portal.css | Forms, tables, evidence, local persistence |
| Rules | business.js, enterprise.js, release.js, ai-ba.js | Validated transitions, repeat-safe workflow controls |
| Reports | portfolio-report.js, core.js, workflow.js | Distinct scopes, real local counts, flags and history |
| Workspace | apps-script/Code.gs, Business.gs, Enterprise.gs, Portal.html | Owner access, lock, expected revision, typed JSON and private UI |
| Datastore | taskflow-business-v3, taskflow-v1, five dedicated Sheets tabs | Local or private synthetic data; not a shared production database |

**Workspace flow:** Private portal → authenticated pilot owner → server validates revision and action inside script lock → dedicated Sheet records → returns updated revision. Time-driven weekly job → due-date rules → preview log → updated next reminder. Cross-tab writes are not transactional; service owner reconciles partial writes.

### Development and source control

1. Open change request linked to BR/FR/RTM. Define expected behavior, negative tests, access controls and rollback before development.
2. Keep business logic separate from rendering. Validate enums, exact calendar dates, required evidence, role placeholders, dependency cycles and duplicate keys. Escape output HTML and CSV formula-like text. No secrets/API keys, real contact data or confidential notes in repo.
3. Use a review branch, clear commits and confirmed account identity; preserve working code. Run Node tests and review diffs, update requirements, data dictionary, SOP and test record. No unreviewed author attribution or production publication.
4. When using Claude/Gemini to assist development, provide synthetic source, specify constraints and output schema, inspect changes and execute tests; never apply model output blindly. Validate assumptions against actual code and requirements.

## 6. Data dictionary and control standards

| Record | Key and selected fields | Business control |
|---|---|---|
| Responsibility | base ID@YYYY-H1/H2; owner, reviewer, area, description, priority, due, recurring, status, evidence, history, previousId | Separate owner/reviewer; verified history read-only |
| Release / activity | plan ID, activity ID, owner, approver, target, rollback, dependencies, linked responsibility, evidence | No cycles; required UAT, rollback, communications |
| Client | ID, name, synthetic email, area, coordinator, manager, intake, due, stage, requirements, blocker, milestone history | example.invalid only; sequential evidence |
| Reminder | client ID@scheduledDate, recipient, subject/body, execution date/status, next date | Preview-only log; occurrence idempotency |
| Commitment | client-specific FU ID, title, owner, due, status, history, closure evidence | Multiple open obligations; no silent overwrite |
| Handoff | status, submitter, recipient, submission and decision evidence, history | Activated/unblocked; coordinator submits, designated manager decides |
| AI session/item | source, provider choice, workflow, exact quote, fields, review/apply actors/rationale, linked responsibility | Draft review then explicit apply |
| Audit and run | timestamp, record ID, event/action, detail, execution result and exception text | Structured logs, editable locally |

Dates use ISO calendar format. The Sheet pilot stores record_id and record_json on Responsibilities, Clients, Communication Log, Activity and Automation Runs; nested arrays and booleans preserved under revision checks. Larger records are rejected at conservative cell-size limit. Direct Sheet editing bypasses rules; retain owner-only access. Existing legacy follow-up dates are normalized into one carried commitment when no commitment register exists; no completion is invented.

### Security and validation

Use synthetic data exclusively; no real addresses or credentials. Browser names represent simulated roles, not authenticated separation. Workspace restricts access to initialized active user identity; role names inside data remain simulated. Production requires permission groups, identity claims, backend authorization, access review, backup retention, privacy/security approval, append-only durable audit, and crash-safe writes. Record any validation failure, escalation, rejected decision or unexpected exception; do not conceal failed controls.

## 7. Responsibility, case and semiannual review procedures

**Owner:** Process owner / designated reviewer. Inputs: approved task description, accountable owner, reviewer, evidence, cycle and due date. Outputs: checked responsibility register, historical review decision, new cycle-specific records and activity log.

1. In Responsibility library, select current review cycle; create a responsibility with title, function, description, accountable owner, distinct assigned reviewer, priority, due and supporting reference. Set whether it recurs. Search existing records first; use the correct ID.
2. Owner examines approved documentation; if blocked, record reason and resolve with note before proceeding. Submit updated evidence as owner. No same-person verification.
3. Designated reviewer reads supporting evidence; approve with rationale or reject for rework. Rejection clears prior submission evidence and preserves decision history. Verified responsibilities and historical cycle records are read-only through controls.
4. At half-year close, compare status and exceptions with process owner. Start next cycle from source cycle. Review new, duplicate-skipped and excluded nonrecurring counts. New IDs use the prior base and next half-year, reset evidence/approval and preserve original records. Select prior cycle to confirm evidence untouched; rerun source and confirm no added duplicate IDs.
5. Export records, retain review evidence and decision, reconcile count and carry exceptions to the responsible owner. Bulk workbook migration is not implemented: stage a column/ID crosswalk, verify duplicates and archive original sources before a future controlled import.

**Decision map:** Pending/In progress → owner submits evidence → Awaiting review → assigned independent reviewer → Verified or rework. Block → reason → owner resolves → prior state. Cycle rollover → eligible recurring rows → deterministic new IDs → history retained.

Case requests in the preserved studio follow Intake → Assigned → In progress → Review → Closed, with blocked/rework states. Route by category, assign owner, document resolution, obtain separate review, retain SLA and decision. Source-labeled reports distinguish legacy cases from responsibilities and release activities; never sum them as unique tasks.

## 8. Release readiness and approval procedure

**Owner:** Release owner and independent approver. Inputs: scope, target, rollback plan, activity list, evidence and dependencies. Outputs: readiness exceptions, go/no-go decision and recorded release. Recording release is evidence tracking only; TaskFlow AI does not deploy software.

1. Create release plan with scope, area, accountable owner, target and rollback approach; approver must differ from release owner and all activity owners.
2. Add activities and dates within release window, choose checkpoint category and predecessor dependencies. Link a verified responsibility where relevant. Duplicate, unknown, self or circular dependency IDs are refused.
3. Work predecessor first. Record completion evidence by assigned activity owner. Linked responsibility must be verified with evidence. Block with reason, resolve with note; reopen completed dependent activities before predecessor. Required UAT, rollback and communications checks must be present and complete.
4. Run Release readiness scan. Resolve listed exceptions; submit readiness as release owner with note. Planning changes lock while awaiting review or approved. Independent designated approver issues approval or returns for rework with decision evidence.
5. On approved release, record final release evidence as owner. Rule engine rechecks readiness. Released plan locks; retain history and export. Real release authority, actual rollback exercise and deployment gates remain outside local prototype.

| Decision | If yes | If no |
|---|---|---|
| Dependencies and all activity evidence complete? | Check categories | Resolve or return to planning |
| UAT, rollback, communications present? | Submit | Add/complete checkpoints |
| Independent approver accepts? | Approved | Rework with rationale |
| Final evidence and readiness valid? | Released | Do not close |

Reference: docs/release-management.md. The release browser workflow is not part of the current private Workspace pilot.

## 9. Client onboarding and weekly preview procedure

**Owner:** Coordinator; relationship manager joins at handoff. Inputs: fictional client, synthetic contact, accountable coordinator, manager, intake, target, checklist and outstanding criteria. Outputs: milestone history, blockers and preview log.

1. Add client and unique example.invalid email, confirm area/owner, relationship manager, valid dates and intake scope. Search for duplicate email. Confirm synthetic record before saving.
2. Advance milestones in order: Intake (confirm scope/coordinator) → Documentation (receive and validate required documents) → Configuration (complete configuration and checklist) → Validation (perform validation and obtain activation approval) → Activated. Record evidence and tick all required criteria per stage. Do not advance a blocked or incomplete record.
3. Record blocker reason; resolve with documented evidence. Maintain target dates and review overdue stage/control flags. Preserve milestone history. Activation clears future reminder eligibility; it does not by itself mean relationship handoff is complete.

### Weekly communication automation

1. Run weekly preview from the Workflow Automation Center or private pilot. Trigger: operator or authorized weekly time-driven job (proposed Monday 09:00 UTC; execution may be approximate).
2. Check active nonactivated stage, valid synthetic recipient, owner, due reminder date and unique occurrence key clientId@scheduledFor. Activated/future records excluded; malformed eligible records recorded as exceptions; duplicate keys skipped.
3. Generate approved illustrative reminder template personalized to outstanding requirements, stage, coordinator and target. Store subject, body, recipient, scheduled/execution date, owner, status Preview only and next date seven calendar days after run. Update lastPreview, not actual client communication.
4. Verify execution count, communication log and exceptions. Rerun same day and confirm no duplicate. Escalate discrepancies; reconcile partial writes before retry. No client email is sent. Optional test email module remains off unless explicitly authorized and fixed to an approved test mailbox. Do not use actual client addresses.

## 10. Relationship management and ongoing commitments

**Owner:** Assigned relationship manager; coordinator submits activation handoff. Inputs: interaction details, follow-up commitments, due dates, escalation and transfer rationale. Outputs: accountable work, history and accepted handoff.

| Workflow | Decision and action |
|---|---|
| Interaction | Manager logs call, meeting, concern, escalation or follow-up; optional dated commitment creates a separate Open record |
| Commitment | Add title, date and evidence; reject duplicate open title/date; oldest open due date drives next follow-up |
| Escalation | Open → Escalated with note → Resolve escalation with evidence → Open |
| Closure | Open → Completed with closure evidence, or Cancelled with rationale; closed record read-only; escalation must resolve before completion |
| Manager change | Current manager confirms transfer; new owner takes all open/escalated work; completed/cancelled history unchanged |
| Handoff | Activated/unblocked → coordinator submits with evidence → designated manager Accepts or Returns → Returned can resubmit |

1. Open Relationship management and select client Details. Inspect interactions, commitments, due date, handoff status and history. Record actual fictional interactions separately from operational reminder previews.
2. Create standalone commitment or record interaction with optional due date and title. Multiple outstanding commitments remain visible; a later interaction without follow-up does not delete them. Review overdue and due-today list, escalation queue and handoff flags.
3. Manager can escalate with reason and resolve with evidence. Complete or cancel with rationale; do not delete historical commitments. Reassign to different manager with explicit acknowledgement of transfer; pending submitted handoff must be decided before reassignment. No closed historical owner is rewritten.
4. Coordinator submits handoff after activation and unblocked status, including activation reference and open commitments. Assigned recipient reviews, accepts or returns with rationale. Open commitments persist into relationship work. Prior rejection and submission history remain, and accepted handoff stays recorded.
5. Export relationship register with nested histories; inspect source-labeled relationship exception flags and separate commitment counts. Escalated counts shown as blocked in unified report; cancelled items are separate, not completed. No communication is transmitted by these actions.

Browser rules and mock Sheets adapter verified locally; actual authenticated multi-user ownership and cloud operations unverified.

## 11. AI-assisted analysis, exception management and reporting

### AI-assisted analysis

1. Choose one of ten AI profiles: action extraction, stakeholder interview summary, requirements discovery, stories, acceptance criteria, process improvement, client communication, exceptions, management update or process documentation. Select Claude/Gemini, source title and fictional notes.
2. Generate prompt and manually transfer to chosen provider. Paste returned JSON; validate profile keys, field limits, exact quote, duplicate title and required evidence. Selected provider is a label, not authenticated model provenance.
3. Inspect draft against original source. Exact quote presence does not prove semantic accuracy. Review assumptions, correct needs externally by a new session, reject or approve with reviewer and rationale. No automatic operational update.
4. Explicitly Apply approved proposals to BA register with actor and rationale. Prevent equivalent source/title/workflow application; near-duplicates require human inspection. Optionally create one new Pending responsibility from applied task extraction after confirming owner, reviewer and due date. Communication draft is never sent. Retain source, decision and apply history, export applied records.

### Exception and reporting procedures

1. Run daily proposed controls scan manually. Inspect overdue, missing owners, blockers, approval, relationship follow-up, handoff and escalation flags across registers. Identify responsible role and agree action/date; preserve exception evidence.
2. Escalate highest control/privacy issues immediately, then overdue unresolved items to process owner. Do not falsify statuses. If automation fails, inspect run result, reconcile record IDs and duplicate keys, and only rerun when safe.
3. Generate weekly management report. Confirm cycle and register coverage, count responsibility, client, release, relationship commitments, original studio tasks and requests separately. Distinct entities may overlap, so no combined unique workload total. Inspect exceptions, audit and exports. Missing/corrupt original register remains clearly unavailable.
4. Measure review completion, overdue rate, activation completion/duration, outstanding criteria, blocked clients, reminder duplicate rate, open commitments, overdue commitments, accepted handoffs and exception volume from actual records. Reminder coverage requires durable eligibility-at-start snapshot (future). Baseline manual effort from observed comparable transactions; post-pilot validate time savings. No fabricated baseline, ROI or gains.

## 12. Quality assurance, implementation and service management

**Test evidence and release gate.** Run node --test tests/*.test.js from repository root. Candidate v7: 94 local automated tests passed; pure business rules, browser DOM handler harness, in-memory Workspace adapter. Real browser launch previously blocked by absent Chromium executable; actual layout, exports/downloads, reload and keyboard/mobile testing pending. Live Workspace round-trip, access and scheduled run require explicit authorization. AI provider evaluation not executed.

1. Before UAT, collect approved BRD/FRD, pinned candidate, synthetic seed, test cases and expected outcomes. Test positive/negative status, evidence, dates, duplicate prevention, role rules, dependencies, blockers, CSV, persistence, responsive views, invalid AI and relationship closure/transfer/handoff.
2. Record version, tester, environment, actual/expected, result, log/screenshot, defect and retest. Triage severity/priority; fix or obtain explicit accepted risk. Browser assertions did not run in earlier blocked launch. Never mark unexecuted scenarios passed. Process owner signs UAT; technology/risk authorizes pilot/security separately.
3. For authorized Workspace pilot create brand-new blank dedicated Sheet, install Code.gs, Business.gs, Enterprise.gs and Portal.html, set UTC/V8, initialize privately (active owner), verify 5 tabs, typed round-trip and stale revision rejection. Deploy web app execute as owner, restricted to self. Install one approved weekly preview trigger; observe actual execution result, verify no email, remove when finished. No deployment claimed.
4. Pilot rollout: confirm communications and access, train operators using synthetic state, provide support contacts and escalation route, run parallel reconciliations against approved source, collect feedback and measure baseline/cycle times. Release to broader users only after authentication, retention, access review, scalability, immutable audit, resilience and stakeholder sign-off.
5. Service owner monitors exception runs, ownership, outstanding follow-up and overdue deadlines. Log incident severity, impact, time, version and remediation; stop on suspected disclosure or unintended communications. Disable optional test email and trigger; preserve logs and backup, restore approved snapshot after reconciliation. Cross-tab write is not transactional. Never retry uncertain sends or partial updates blindly.
6. Maintenance: review permissions, validation and dependency rules, data retention and backup restore at agreed cadence. Record change request, regression tests, UAT and sign-off before merge/deploy. Review KPI outcomes and post-implementation feedback; prioritize gaps through sponsor. Keep status draft until sign-off, and link actual evidence to version.

Supporting controlled artifacts: docs/ba/13–25; docs/verification.md; docs/requirements-traceability.md; apps-script/README.md. All approval fields in separately editable sign-off template remain pending.
