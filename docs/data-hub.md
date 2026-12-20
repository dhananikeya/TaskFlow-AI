# Universal Data Hub — operating guide and implementation boundaries

## Purpose

The Universal Data Hub extends TaskFlow AI beyond fixed operational schemas. An analyst can import supported tabular data, profile it, review findings, define business rules, evaluate AI recommendations and transfer approved follow-up drafts into the local operational task register. Use synthetic or authorized public data only.

## Process and architecture

```mermaid
flowchart TD
  A[CSV / TSV / JSON / XLSX / clipboard] --> B[Local import and schema discovery]
  B --> C[Browser-local dataset library]
  C --> D[Profiles, analytics and quality findings]
  C --> E[AI prompt and exact source-value checks]
  C --> F[Configurable deterministic rules]
  E --> G[Human-approved recommendations]
  F --> H[Human-approved draft actions]
  H --> I[Explicit import to Daily Tasks]
  I --> J[Operational task and activity register]
  D --> K[Governance reviews and reports]
  G --> K
  H --> K
```

- `data-hub.html`: UI, parsing, profiling, cleaning, AI prompts, rule execution, governance, and local persistence.
- `hub-task-bridge.js`: eligible draft discovery and creation of local task records after explicit selection, with duplicate prevention using a stable source-action ID.
- `taskflow-data-hub-v2`: browser-local dataset library. `taskflow-v1`: existing browser-local task and event register.
- Existing Google Workspace bridge remains a separate manually transferred snapshot of supported operational records. It is not a live database or authenticated spreadsheet-import connection.

## Operating procedure

| Step | Analyst action | Expected control |
| --- | --- | --- |
| 1. Ingest | Select CSV, TSV, JSON array, XLSX worksheet, or paste cells copied from a spreadsheet | Unique nonempty headers, supported format, import size and row limits |
| 2. Profile | Inspect field types, missing cells, repeated records and numeric summaries | No automatic source mutation; confirm numeric IDs versus measures |
| 3. Clean | Preview duplicate exclusion or missing-required-field exclusion; create a cleaned copy | Original remains unchanged; cleaned dataset records source ID |
| 4. Analyze | Enter a business objective, generate a prompt, review included rows and paste actual Claude or Gemini JSON | Model receives no data automatically; exact evidence values and references must match included rows |
| 5. Approve | Select AI recommendations or run a saved workflow and approve matched draft actions | No unapproved actions applied; repeat runs avoid additional drafts for already-approved rule/row pairs |
| 6. Transfer | Open Daily Tasks, select Import approved Data Hub drafts, choose eligible follow-ups | Only approved follow-up drafts are eligible; owner and due date remain blank; initial priority Medium and status To do |
| 7. Govern | Review quality findings with reviewer name, disposition and rationale; export summary | Accepted findings are not treated as repaired data; local activity and disposition history retained |

## Validation and UAT

Run `node --test tests/data-hub.test.js` from the repository root. Five grouped regression tests cover parsing, persistence and cleaning, AI grounding, rule-to-task integration, and governance. They use a simulated DOM and storage plus the actual bridge module. Separate development checks exercised actual XLSX archives with inline and shared strings using an XML adapter; they are not included in the five-test count.

For manual browser UAT, use a fresh browser profile or export existing datasets first. Import this synthetic dataset:

```csv
ID,Amount,Status,Owner,Date
A,10,Pending,,2026-12-01
A,10,Pending,,2026-12-01
B,20,Done,Sam,2026-12-22
```

Expected: three rows, five fields, two missing cells, one repeated record, sum of Amount = 40. Cleaned copy with duplicate removal retains two records. A Pending status rule produces two matches on the original; explicitly approve two follow-up drafts, then create two tasks. Reopening the import dialog should show no eligible drafts for those two action IDs while the task records remain. Confirm the source rows are unchanged and activity-log entries exist. The financial and employee samples were user-tested in earlier Data Hub versions. A live desktop browser import-to-task journey was verified on December 19, 2026 (Eastern time); see results below. Broader browser UAT and mobile inspection remain pending.

## Live acceptance evidence — December 19, 2026

The deployed GitHub Pages application was exercised in a separate browser test session using the synthetic CSV above, named **QA synthetic transactions**. No external notifications or provider calls occurred.

| Acceptance check | Observed result |
| --- | --- |
| Deployed navigation and Data Hub | All seven section links and panels visible |
| Import and schema detection | 3 records, 5 fields |
| Data quality | 2 missing cells, 1 repeated record, 2 open quality findings |
| Numeric summary | Amount count 3, sum 40, minimum 10, maximum 20 |
| Persistence | Renamed dataset and source records survived a page refresh |
| Workflow | Pending status condition matched 2 rows |
| Approval | 2 draft actions approved; source unchanged |
| Workflow repeat guard | Rerun reported 2 previously approved, 0 pending |
| Task bridge | 2 approved follow-up drafts eligible; explicit selection created 2 tasks |
| Task repeat guard | Immediately after import, 0 eligible drafts; create control disabled |
| Task register | Total tasks increased 6 to 8; both new records To do, Medium, unassigned with no due date |
| Operational activity log | Two creation events referenced the dataset name and source rows 1 and 2 |

This is one successful desktop journey, not blanket production acceptance. Current mobile layout, full AI provider comparison, live Excel import and cleaning still need broader browser testing. Governance disposition and AI response control checks were subsequently verified below. Local simulated tests cover several of those behaviors.

## Additional live control validation — December 19, 2026

Using the same synthetic dataset, a reviewer named QA Analyst recorded an Accepted disposition with rationale for the repeated-record finding. Open findings decreased from 2 to 1; all 3 original records remained. A generated AI prompt included 3 of 3 rows. An authored QA fixture with fabricated Status evidence was rejected; a corrected fixture with row 1, Status = Pending passed exact-value validation. Selecting approval created one recommendation, and both the disposition and recommendation persisted after reload. No external model was called; this is application-control evidence, not a Claude/Gemini evaluation.

The task editor was also updated to retain existing Data Hub source metadata during manual edits and AI-approved updates, and display the source row. Syntax verification passed; the live browser still showed the prior deployment when checked, so deployment and live behavioral validation of that patch remain pending. Automated behavioral verification passed in the finalization pass below.

[Formal operating procedure](data-hub-sop.md)

## Finalization pass — December 19, 2026

| Acceptance area | Evidence |
|---|---|
| Import hardening | Synthetic support, inventory and HR data; CSV/TSV quoting, trailing blanks, nested JSON and 20,000-record parsing boundary pass. Importing a 20,000-record dataset into browser storage remains quota-dependent. |
| Excel | Real generated two-sheet XLSX archive indexed and decompressed successfully using Node's native stream APIs. Browser XML parsing and worksheet picker still require live acceptance testing; the local Chromium binary could not launch. |
| Automatic field roles | Field names and observed types suggest identifier, measure, date, category or text; likely identifier fields are excluded from numeric totals by default. Explicit numeric role overrides remain available. |
| Workflow conditions | Present, not equal, at least, at most and date after are validated and evaluated; missing values never match not-equal. Existing explicit draft approval remains unchanged. |
| Controls | Simulated storage quota failure leaves prior data intact; manual and AI-approved task edits retain source metadata and audit references in the simulated DOM/storage harness. |
| Regression | 123/123 automated tests passed including 11 Data Hub groups, using Node 24.24.0. |

The final desktop/mobile browser acceptance pass and verification of the deployed release remain open. No external provider calls or real customer datasets were used for these checks.

## Operational boundaries

- Browser storage is quota-limited, per-origin and per-browser. It is not synchronized or authenticated. Export important records before deleting browser data. Concurrent tabs are not coordinated.
- CSV/TSV require a header row. JSON must be an array of objects. XLSX supports ordinary worksheet data, shared or inline strings and cached formulas; serial dates are numeric and formulas are not evaluated. Unsupported archive formats are rejected. Google Sheets supports copying cells or importing exported CSV, not OAuth/live sync.
- Initial limits: 5 MB source files, up to 20,000 records, 200 fields and ten datasets, subject to browser storage capacity. XLSX inflation is bounded. AI context uses the first selected 25/50/100 records, bounded by 24,000 serialized record characters, not necessarily the entire dataset.
- Evidence validation confirms exact data references, not that every interpretation or recommendation is true. Prompts and response transfer are manual. No AI provider performance claims are made.
- Workflow runs are operator-initiated. Approved actions are drafts; explicit Daily Tasks import creates only local follow-up tasks. No email, external task, or scheduled action executes automatically.
- Governance dispositions and audit history are local workflow records, not independent authentication, authorization or tamper-resistant evidence. A portfolio prototype is not a production enterprise deployment.

## Next improvements

Broader desktop and mobile UAT, authenticated multi-user storage, concurrency safeguards, permission-aware integrations, scheduled execution, and independently verified acceptance evidence.
