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
