# TaskFlow AI — Business Process Automation SOP
Version 1.0 | Portfolio prototype | Prepared by Keya Dhanani | December 18, 2026
**Status:** Proposed operating procedure for a fictional pilot. Approval required before use with real business data.

## 1. Purpose and scope
This SOP defines how an internal solutions team discovers, designs, implements, operates and improves digital workflows. It covers two role-brief scenarios: semiannual task/case library maintenance and client onboarding with weekly communication. The team acts as the internal partner; the business owner retains accountability for decisions. The 40% business analysis / 60% development split is the role brief, not a measured time allocation from this project.

The proposed pilot covers Manager Task Cases, Client Support, Digital, Disputes / Arbitrators and Relationship Group as functional labels. The source states four departments but names five functions. Confirm formal ownership and reporting lines during kickoff. No bank-specific policies, production credentials or actual client records are included.

## 2. Governance and responsibilities
| Role | Accountable activity | Required artifact |
|---|---|---|
| Business sponsor | Prioritize requests, authorize scope and pilot, accept results | Intake decision, signed acceptance |
| Business process owner | Confirm current/future process, business rules, escalation and data ownership | Process map and rule register |
| BA / solutions developer | Facilitate discovery, write requirements, design/build, test, coordinate release | Traceability matrix, code, test evidence, SOP |
| Task owner / client coordinator | Maintain records; document milestones, delays and evidence | Verified records and blocker notes |
| Reviewer | Check evidence and independent approval where applicable | Review decision and notes |
| Technology / risk partner | Assess data access, security, privacy, platform permissions, retention | Security review and go-live approval |
| Service owner | Monitor reminders, failures and incidents; own maintenance | Runbook, issue log, KPI review |

**RACI conventions:** R performs the work; A owns the decision; C is consulted; I is informed. Intake: BA R, sponsor A, owner C. Discovery: BA R, process owner A, coordinator C. Build/test: developer R, service owner A, risk and owner C. UAT: coordinator R, business owner A, BA C. Deployment: developer R, service owner A, technology/risk C. Operations: coordinator R, process owner A, developer C. Escalation: service owner R, sponsor A. Each business decision must have one confirmed accountable owner.

## 3. Intake, discovery and prioritization
1. Submit request with request ID, department/function, sponsor, process owner, current challenge, impacted users, frequency, volume, files/systems, existing controls, desired outcome, dependencies and target date. Store in an approved request register.
2. BA schedules stakeholder interview; identify process start/end, triggering event, handoffs, inputs and outputs. Ask which activities are manual, which steps repeat, which exceptions need an authorized decision and what data is sensitive.
3. Observe a sample workflow from beginning to end. Obtain de-identified sample rows. Record actual time per step, error rates, missing information, duplicates, and escalation delays. Do not infer savings from anecdote.
4. Map current state, separate the root cause from symptoms, and identify control points. Example: inconsistent spreadsheet columns create reconciliation work; unowned onboarding handoffs cause missed follow-ups.
5. Score request from 1–5 for process pain, business impact, frequency, feasible effort (reverse scored), and control risk. Risk is a gate: high-risk requests require review irrespective of score. Sponsor confirms priority and assigns owner.
6. Hold a requirements playback. Business owner approves scope, milestones, data fields, success metrics, exceptions and assumptions. Defer unapproved items to backlog. No development against assumed organizational ownership.

## 4. Business requirements and acceptance
| ID | Business need and acceptance criterion | Evidence |
|---|---|---|
| T01 | Maintain one register; search/filter by owner, title, business area and cycle. | Demonstration of filtered results |
| T02 | Add a responsibility with required owner and valid area. | Reject empty owner; show unique ID |
| T03 | Independent reviewer records evidence; owner name cannot self-verify. | Reject same name; confirm review and evidence |
| T04 | Start next half-year; copy prior responsibilities, reset review status, preserve prior rows and skip duplicate IDs. | Roll 24; repeat same cycle and get 0 new |
| T05 | Export CSV for reporting and archive; formula-like cell values are escaped. | Inspect exported rows |
| C01 | Create a client with owner, business area, target date and synthetic email. | Validate invalid date / email |
| C02 | Advance Intake, Documentation, Configuration, Validation, Activated in order only with evidence. | Stage sequence and evidence |
| C03 | Block a client with reason; prevent milestone advance until documented resolution. | Block/advance rejection and resume |
| C04 | Preview reminder for eligible active records every 7 days; exclude activated; repeated run does not duplicate message. | Run 12 previews from seed, then 0 on same date |
| C05 | Store recipient, subject, body, date, status and next reminder; export log. | Communication export |
| X01 | Track create/review/rollover/stage changes and reminder runs. | Activity history |
| X02 | Generate Claude/Gemini structured prompts and require reviewer approval before task changes (legacy studio). | Validation gates, human approval |
| X03 | Shared pilot checks stale revisions and serializes script writes. | Google Workspace UAT pending |
| X04 | Future production controls: authenticated identity, RBAC, durable audit, transaction safety and communications approval. | Design and risk sign-off before deployment |

## 5. Future-state workflow A — responsibility library
**Trigger:** start of first or second half-year; new responsibility, release or procedure change. Inputs: approved task list, source workbook ownership, business area, owner, due cycle, historic review evidence.
1. Import preparation: create crosswalk from each workbook column to canonical fields, normalize department names, date formats, statuses and unique ID. Review duplicates and conflicts with owner; archive sources read-only. Current demo seeds records instead of implementing a bulk migration.
2. Create or search responsibility; assign an owner and business area. Record ID uses responsibility base plus half-year; due date is June 30 for H1 and December 31 for H2.
3. Owner validates responsibility text against approved process documentation. Reviewer validates source and enters evidence using Verify. Same-name reviewer is rejected; production must authenticate separate individuals. Record becomes Verified, with reviewer and evidence.
4. For exceptions, track pending/overdue responsibilities in metrics. Process owner contacts accountable owner and determines revised plan. Do not falsify review status to meet reporting deadline.
5. At each semiannual transition, select prior cycle and Start next cycle. Confirm count and compare against source. Each responsibility receives new cycle-specific ID; previous historical record remains unchanged. New records are Pending and require new review evidence. Repeat rollover must add zero duplicates.
6. Export cycle records and evidence; reconcile counts with approved list. Owner confirms completeness and archives prior cycle under approved retention schedule.

**Output:** single searchable register with owner, review cycle, status, evidence and prior cycles. Target SLA: review by cycle-end (illustrative; business owner approves). Escalate overdue or unowned tasks to process owner; owner decides remediation.

## 6. Future-state workflow B — client onboarding and relationship management
**Trigger:** business owner approves intake of candidate client. Inputs: client reference, accountable coordinator, functional area, communication contact, target activation date and approved milestones.
1. Open Client onboarding, add client, and confirm required details. In demo only example.invalid addresses are accepted; no real client data.
2. Coordinator confirms intake and uploads or references approved evidence in organizational repository (record a short evidence note in demo). Advance one milestone at a time: Intake, Documentation, Configuration, Validation, Activated. Confirm business-specific checklists for each stage.
3. If dependency blocks delivery, select Block and record reason. Advance is disallowed while blocked. Record resolution before unblocking. Escalate delays or missing dependencies to process owner and agree corrective plan.
4. Each active client has a next reminder date. Weekly batch checks date eligibility and excludes Activated. For blocked clients, message notes coordinator is reviewing a dependency. Use a scheduled-date key to prevent duplicate previews; successful preview updates last preview and next reminder to run date + 7 days. Re-running same day generates no duplicate.
5. Communication Log contains preview recipient, subject, body, scheduled date, run date and status. Review template and audience with business owner. No actual mail leaves demo. Before enabling live delivery, add approved recipients, consent, sender identity, explicit preview/send states, delivery receipts, retries, failure handling and monitoring.
6. Activate only when validation criteria are complete. The stage prevents further advancement and removes reminder eligibility. Relationship owner accepts handoff, confirms contact plan and reviews any open risks.

**Output:** up-to-date client pipeline, milestone evidence, blockers and reminder history. Proposed escalation: coordinator reviews overdue targets daily; business owner approves exception and communication policy.

## 7. Solution architecture and data management
Browser demo: HTML/CSS/JavaScript UI calls shared business rules (business.js) and stores synthetic records in local storage. portal.js handles view, forms, filters, exports and audit. No API key. operations.html retains prior workflow, tracker, control center, AI prompt studio, evaluation and reports.

Sheets pilot: deploy privately as an Apps Script web app using apps-script/Code.gs, Business.gs and Portal.html. Four tabs store Responsibilities, Clients, Communication Log and Activity. Server-side actions run shared validation; script lock and revision checks protect against overlapping or stale web actions. A Monday time trigger runs reminder preview generation. Direct sheet edits are unsupported and bypass validation. The store rewrites four tabs and lacks atomic multi-tab transactions; use only in a small synthetic pilot.

| Entity | Required fields / key | Control |
|---|---|---|
| Responsibility | ID, title, area, owner, cycle, due, status, reviewer, evidence | unique cycle ID; separate reviewer |
| Client | ID, name, synthetic email, area, owner, due, stage, blocked, blocker, next reminder, last preview, evidence | milestone order, blocker checks |
| Communication | ID = client ID + scheduled date, recipient, subject, body, run date, status | exclude activated; preview only; deduplication |
| Activity | UTC timestamp, event, record ID, detail | local / Sheet history, editable not immutable |
| AI proposal | task ID, proposed fields, source quote, model output | exact quote and schema validation, explicit human decision |

Use a dedicated synthetic Sheet; restrict deployment to owner. Keep production data classification, permissions, retention and encryption subject to policy. Do not send client information to an AI provider; use approved redacted examples only. Treat AI output as draft, never source of truth.

## 8. Build and change-management procedure
1. Create a version-controlled branch and issue linked to requirement ID. Design the smallest viable workflow first: validation, state transition and exception behavior before UI details.
2. Use approved AI development tools to draft functions, review test cases and propose alternatives; inspect code for security flaws and errors. Legacy studio demonstrates Claude/Gemini prompt generation and comparison, not actual provider usage or API calls.
3. Implement pure rule functions and tests with synthetic fixtures; connect UI and persistent store. Use pull request review to check acceptance criteria, data handling, audit logic and accessibility.
4. Test happy path, invalid inputs, blocked records, duplicate reruns, boundary dates, concurrent updates and unauthorized access. Retain results with version and evidence.
5. Schedule UAT with process owner and end users. Record pass/fail, defect severity, owner and retest. Resolve critical defects before release. Business owner signs acceptance; tech/risk partner signs deployment and communications permissions.
6. Deploy small pilot; backup existing register before migration. Restrict access, set trigger and timezone, validate counts, observe first scheduled run, and document rollback.
7. Train end users using live walkthrough and quick reference. Publish SOP, support contact, known limitations and version history. Collect feedback and review new requests through backlog.

## 9. Test plan and evidence
**Automated rules:** npm is not required. From repository root, run node --test tests/*.test.js. 29 tests passed at build (22 original, 7 new). The newly added tests cover seed, rollover, independent review, invalid values, blockers, weekly reminder rules and CSV escaping.

**Manual UAT:** Browser launch was attempted in build environment but Chromium's binary was missing, so these remain open:
- UAT01: filter Manager Task Cases, verify pending row with a different reviewer, inspect evidence.
- UAT02: open next cycle; compare 24 source/new records and verify prior history. Return to source cycle and repeat rollover; expect no duplicates.
- UAT03: add client, advance with evidence, block and verify invalid advancement; resolve and advance.
- UAT04: from fresh seed, preview reminders (12 of 15; 3 activated excluded). Run immediately again; expect zero. Confirm message content, dates and CSV.
- UAT05: reload browser, validate persistence; check keyboard, mobile and CSV exports.
- UAT06: install and deploy Apps Script privately; test Sheets round-trip, revision mismatch, trigger installation/timezone, no duplicate scheduled preview, safe deletion.
- UAT07: execute actual Claude/Gemini comparisons using synthetic notes and record model, date, recall, field precision, evidence validation and corrections. No model results claimed yet.

Defect log fields: ID, requirement, reproduction, expected, actual, severity, screenshot/evidence, owner, status and retest. Go-live gate: every critical criterion passed, no open high-severity defects, sponsor and technology approval recorded.

## 10. Operations, incidents and measurement
Daily: coordinator opens register/pipeline, checks overdue and blocked items, resolves or escalates, confirms owner and date. Weekly: service owner checks reminder eligibility vs preview log, reviews duplicates/failures and verifies next dates. Half-year: owner validates rollover completeness and archive. Monthly: owner reviews KPIs and backlog.
Incident: stop trigger on unexpected reminder or repeated errors; preserve logs and backup, inform process owner and technology partner, reconcile record state and avoid retrying an already processed batch until delivery disposition is known. Restore prior known-good backup if authorized; test recovery. Document cause, fix, affected records and closure. In browser, Reset Demo erases current local sample data; export before reset if desired.

| KPI | Calculation | Baseline and target |
|---|---|---|
| Review completion | verified / responsibilities in selected cycle | measure baseline at kickoff; target agreed |
| Overdue rate | overdue open / open responsibilities | baseline and review cadence agreed |
| Onboarding cycle time | activation timestamp minus intake timestamp | requires production timestamp history; not currently measured |
| Milestone completion | activated / tracked clients | synthetic snapshot only |
| Reminder coverage | eligible clients with logged preview / eligible clients | pilot check; target 100% of eligible preview records |
| Duplicate rate | duplicate keys / batch records | target 0 in synthetic UAT |
| Effort saved | baseline minutes per case minus future-state minutes, multiplied by observed volume | collect like-for-like timing before reporting |

No measured savings or production adoption results exist. Use the pilot to collect them; do not present targets as achieved.

## 11. Business materials and approval templates
**Stakeholder interview:** team/function; workflow trigger; current steps; required fields and system; errors and frequency; decision rights; privacy constraints; exception paths; success measure; validation owner; follow-up.
**Requirements register:** ID; user story (As a [role], I need [capability], so that [outcome]); current pain; functional rule; acceptance criterion; priority; owner; test ID; status.
**Process map template:** current input and trigger; actor; tool; action; decision; handoff; output; manual effort; risk. Future state: same fields plus automation rule, exception handling, approval and audit evidence.
**Change request:** change ID, reason, impacted workflow/records, impact assessment, acceptance criteria, estimates, security risks, business decision, release/version and rollback.
**UAT sign-off:** release, scenario, test results, open defects, risk decision, process owner name/date, technology approval, deployment owner and rollback readiness.
**Training/management update:** scope completed, current queue counts, risks/decisions, outstanding dependencies, next milestone, responsible owner and date.
**Handoff checklist:** repository and deployment instructions, access owner, data dictionary, scheduled job owner, approved contact templates, escalation path, recovery procedure, test results, release notes, operating SOP, training and backlog.

## 12. Live interview demo script (7–9 minutes)
0:00–1:00: Explain the two provided problems and why a hybrid BA/developer must first map the process and acceptance criteria.
1:00–3:00: Open index.html, show fictional task library, filter Manager Task Cases, verify a pending responsibility and inspect evidence, start next cycle, return to previous cycle.
3:00–5:00: Client onboarding, select active client, show evidence-based milestone and blocker. Run weekly preview; show communication log and next date; repeat to demonstrate duplicate suppression.
5:00–6:00: Open activity history and export CSV. In AI & operations studio, show request routing and prompt preview with human approval. Explain actual AI provider output still requires independent run.
6:00–7:30: Explain Google Apps Script implementation: server functions, Sheets tabs, validation, lock/revision, weekly installable trigger. Demonstrate only after successful private deployment; otherwise show the code and UAT plan.
7:30–9:00: Present risks, test results, rollout and KPI plan. Invite interviewer to choose a failure scenario to explore.

**Source basis:** User-provided Role Overview – Business Process Automation / Solutions Development; existing TaskFlow AI source; newly authored synthetic demo. All field rules, names and cadence details beyond the role brief are illustrative design decisions.
