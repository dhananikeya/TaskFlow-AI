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

Expected: three rows, five fields, two missing cells, one repeated record, sum of Amount = 40. Cleaned copy with duplicate removal retains two records. A Pending status rule produces two matches on the original; explicitly approve two follow-up drafts, then create two tasks. Reopening the import dialog should show no eligible drafts for those two action IDs while the task records remain. Confirm the source rows are unchanged and activity-log entries exist. The financial and employee samples were user-tested in earlier Data Hub versions; full current browser UAT and mobile inspection remain pending.

## Operational boundaries

- Browser storage is quota-limited, per-origin and per-browser. It is not synchronized or authenticated. Export important records before deleting browser data. Concurrent tabs are not coordinated.
- CSV/TSV require a header row. JSON must be an array of objects. XLSX supports ordinary worksheet data, shared or inline strings and cached formulas; serial dates are numeric and formulas are not evaluated. Unsupported archive formats are rejected. Google Sheets supports copying cells or importing exported CSV, not OAuth/live sync.
- Initial limits: 5 MB source files, up to 20,000 records, 200 fields and ten datasets, subject to browser storage capacity. XLSX inflation is bounded. AI context uses the first selected 25/50/100 records, bounded by 24,000 serialized record characters, not necessarily the entire dataset.
- Evidence validation confirms exact data references, not that every interpretation or recommendation is true. Prompts and response transfer are manual. No AI provider performance claims are made.
- Workflow runs are operator-initiated. Approved actions are drafts; explicit Daily Tasks import creates only local follow-up tasks. No email, external task, or scheduled action executes automatically.
- Governance dispositions and audit history are local workflow records, not independent authentication, authorization or tamper-resistant evidence. A portfolio prototype is not a production enterprise deployment.

## Next improvements

Live end-to-end and mobile UAT, authenticated multi-user storage, concurrency safeguards, permission-aware integrations, scheduled execution, and independently verified acceptance evidence.
