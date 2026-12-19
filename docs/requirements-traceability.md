# Requirements traceability — v4 candidate
Status: local automation evidence; UAT awaiting browser and Google Workspace verification.

| ID | Acceptance criterion | Implementation | Test evidence |
|---|---|---|---|
| T-01 | A responsibility requires owner and distinct assigned reviewer, description, valid date/priority. | enterprise.js taskFields; portal.js | enterprise.test.js reviewer validation; portal-smoke creation |
| T-02 | Approval cannot occur until owner submits evidence; assigned independent reviewer decides. | taskAction | test approval, independence, Portal smoke and Apps Script mock |
| T-03 | Reject clears evidence and captures decision; blocked item cannot submit until resolution. | taskAction | enterprise rejection/block/resolution test |
| T-04 | New cycle preserves source; excludes nonrecurring, duplicate ID; resets new history. | rollover | recovered business.test; enterprise rollover test |
| C-01 | Client email must be synthetic; required fields and dates are valid. | Business.makeClient; Enterprise.clientFields | recovered valid/invalid inputs |
| C-02 | Every stage checklist item and evidence is required; blocked client cannot advance. | advanceClient, B.block | enterprise milestone test; Apps Script mock |
| C-03 | Activation removes reminder eligibility and records history/date. | advanceClient | enterprise activation test |
| C-04 | Preview only for due active clients; prevents duplicate IDs, invalid recipients logged; schedules +7d. | reminderPreview | enterprise preview, duplicates, bad recipient tests; mock trigger |
| C-05 | Relationship notes require manager, valid date and record interaction separate from preview. | interaction | enterprise interaction test |
| X-01 | Current cycle metrics and unavailable rates do not fabricate data. | metrics | enterprise metrics test and UI smoke |
| X-02 | Model JSON must match schema and exact quotes; changes require human review. | core.js, original app.js | original 12 core tests; UI approval UAT pending |
| X-03 | Request lifecycle routes SLA, enforces evidence and independent review. | workflow.js; original case-ui.js | original 14 workflow tests |
| X-04 | Workspace owner only, stale revisions refused, typed JSON records. | apps-script/Code.gs | three mocked tests; actual Workspace authorization required |
| X-05 | Render eight local views and execute selected handlers. | portal.js | three DOM harness smoke tests; real browser UAT not run |

## UAT checklist
Record tester, version, timestamp, evidence link, actual result, pass/fail and defect ID per scenario. All listed scenarios remain **not executed in a real browser or Google Workspace**, unless noted as automated checks only.
1. Overview: counts match 24 responsibilities, 15 clients; verify readable desktop/mobile layout.
2. Create responsibility, reject missing owner and same reviewer, submit evidence, approve independently; rejection and block/resolve.
3. Rollover from selected cycle, switch to old cycle, verify original evidence, rerun and inspect zero new records.
4. New synthetic client, reject real address, checklist fail/pass, block and resolve, final activation excluded from reminders.
5. Preview eligible weekly messages, read outstanding criteria, rerun, confirm next date and zero duplicates.
6. Record interaction and due follow-up; export CSV; reload browser; original guided workflow and AI studio.
7. Private Sheet initialize and verify typed fields and revision conflict; install and observe trigger; remove trigger.
8. Test mail only after owner approval; require explicit confirmation and approved mailbox; verify no client mail.

## Acceptance gates
No high-severity defects; evidence of safe reminder run; independent review rule verified; known limitations accepted by project owner. Production requires security, permission, data retention, transactional recovery and business owner sign-off.

## Candidate v5 extension
| ID | Acceptance criterion | Implementation | Evidence |
|---|---|---|---|
| R-01 | Valid release scope, target, rollback and independent approver | release.js create | release.test.js |
| R-02 | Reject unknown, duplicate, self and circular dependencies | release.js dependencies/addTask/editTask | release.test.js |
| R-03 | Require predecessor completion, linked verification and evidence | release.js taskIssues/taskAction | release.test.js |
| R-04 | Require blocker resolution; reopen dependents first | release.js taskAction | release.test.js |
| R-05 | Mandatory UAT, rollback, communication categories; readiness gate | release.js readiness/transition | release.test.js and portal-smoke.test.js |
| R-06 | Independent go/no-go, rework and release evidence, locked state | release.js transition | release.test.js and portal-smoke.test.js |
| R-07 | Dashboard and readiness exceptions reflect release state | release.js metrics/exceptions; portal.js | release.test.js |
| P-01 | Read distinct local registers; unavailable and corrupt source clearly indicated | portfolio-report.js parseLegacy/build | portfolio-report.test.js |
| P-02 | Combine source-labeled milestones and case/daily task counts, exceptions, audit without mutation | portfolio-report.js build | portfolio-report.test.js and portal-smoke.test.js |
| P-03 | Historical cycle scoped, other registers stay independent | portfolio-report.js build | portfolio-report.test.js |

Manual UAT additions: resolve seed release blocker; complete activities in order; refuse pre-readiness submission; refuse owner approval; independently approve and record release; verify log and export. Initialize studio and verify source-labeled report/exception/audit with separate counts. See tests/browser-uat.cjs and docs/release-management.md. These browser scenarios are not yet executed.

## Candidate v6 AI requirements
| ID | Acceptance criterion | Implementation | Evidence |
|---|---|---|---|
| AI-01 | Select one of ten BA profiles and Claude or Gemini; prompt requires workflow schema | ai-ba.js create/prompt | ai-ba.test.js |
| AI-02 | Reject malformed/extra fields, invalid requirement type, unsupported quote, duplicates or excessive content | ai-ba.js parse | ai-ba.test.js; portal-smoke.test.js |
| AI-03 | Successful import retains source and proposed items without affecting operations | ai-ba.js importResponse | ai-ba.test.js; UI harness |
| AI-04 | Approve only after confirmation with actor and rationale; reject with rationale | ai-ba.js decide | ai-ba.test.js; UI harness |
| AI-05 | Only explicitly applied approved record enters register; duplicate application blocked | ai-ba.js apply/register | ai-ba.test.js; UI harness |
| AI-06 | Applied task extraction can create a single Pending responsibility with newly confirmed fields | ai-ba.js linkResponsibility; portal.js aiTask | ai-ba.test.js; UI harness |
| AI-07 | All source quote, provider selection, decisions and links retained, validation failures logged; no email | portal.js; ai-ba.js | UI harness; local inspection |

External provider quality assessment, real browser UAT and Workspace verification remain unexecuted.

## Candidate v7 relationship requirements
| ID | Acceptance criterion | Implementation | Evidence |
|---|---|---|---|
| C-06 | Multiple commitments persist; old follow-up carried once; next date derived | Enterprise.relationshipState/interaction/relationshipAction | relationship.test.js |
| C-07 | Assigned manager adds, escalates, resolves, completes/cancels with reason; closed immutable via rules | Enterprise.relationshipAction | relationship.test.js; portal smoke |
| C-08 | Distinct new manager with transfer confirmation; open actions transferred; closed owner preserved | Enterprise.relationshipAction | relationship.test.js; mock Apps Script |
| C-09 | Activated/unblocked only; coordinator submits; designated recipient accepts/returns; preserve decision history | Enterprise.relationshipAction | relationship.test.js; browser handler; fake Sheets adapter |
| P-04 | Source-labeled relationship flags and scoped commitment counts | Enterprise.controls/relationshipMetrics; portfolio-report.js | relationship.test.js |
| X-06 | Dedicated private pilot relationship operations validate roles and persist nested fields | apps-script Code.gs, Enterprise.gs, Portal.html | mock Apps Script adapter only |

Real browser and Workspace UAT remain unexecuted.
