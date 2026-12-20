# Google Workspace integration

## Purpose

The browser prototype manages operational workflows. The Google Workspace bridge enables a stakeholder to move a structured snapshot into a dedicated spreadsheet and generate reports with container-bound Apps Script. It intentionally uses a user-initiated transfer instead of a public Apps Script endpoint or automatic transmission. The browser remains the source of operational workflow changes.

## Installation

1. Open the [live TaskFlow application](https://dhananikeya.github.io/TaskFlow-AI/workspace.html). Generate fictional workflow records and execute at least one automation.
2. Create a dedicated blank Google Sheet in your own account. Do not use a production workbook or real client data.
3. In the Sheet, open **Extensions → Apps Script**. Paste [Code.gs](../google-sheets/Code.gs) into the original script editor file. Create another script file named `WorkspaceCore` and paste [WorkspaceCore.gs](../google-sheets/WorkspaceCore.gs). Save both.
4. Reload the spreadsheet. Choose **TaskFlow AI → Initialize workspace bridge**. If Google prompts for authorization, inspect the requested access and authorize only if comfortable. The script uses the active spreadsheet and a document lock; no external-service keys are required.
5. In TaskFlow's Google Workspace page, click **Copy Sheets transfer**. On the Sheet tab named `TF Import`, remove prior staging data below the header, then paste at A2. The transfer is two columns: chunk index and prefixed JSON fragment. Do not edit or reorder the fragments.
6. Choose **TaskFlow AI → Import workspace snapshot**. Inspect **TF Summary**, **TF Exceptions**, **TF Import Log** and the managed registers. Import replaces only managed TF snapshot data below its headers; it does not write back to the browser.
7. For the next update, create a fresh snapshot by changing the underlying browser data, clear prior staging rows, paste again and run import. Re-running the same completed snapshot ID is a no-op. New data remains separate in the browser.

## Contract

Seven structured tabs: TF Tasks, TF Requests, TF Releases, TF Clients, TF Review Drafts, TF Client Drafts, TF Runs. Additional managed tabs: TF Import, TF Summary, TF Exceptions, TF Import Log. The source as-of date is retained; the derived report uses it rather than the date the file is opened. No full CFPB public dataset, narrative, document evidence, internal contact notes, credentials, or client identity documents are transferred. Source complaint IDs and fictional record titles/owners remain so reports can trace records.

- Versioned schema, strict header and date/ID checks, duplicate ID detection, finite numeric counts, size limits and ordered chunk validation.
- Document lock serializes runs; existing unexpected managed-tab headers stop initialization/import before replacement.
- Formula-like text is prefixed with an apostrophe before managed cell writes. No user text is evaluated as a formula.
- New snapshots replace the managed registers; unrelated tabs are preserved. Prior values are backed up in memory during each import and restored on write failure where possible. Apps Script writes across multiple tabs are **not transactional**; incomplete rollback requires inspection and restore from the earlier export. Review the import log and keep prior JSON exports.
- Reports derive findings across overdue/missing-owner tasks, requests, release dependency risks, and onboarding/follow-up exceptions using imported fields. Some richer browser checks (e.g. blocker evidence) are deliberately excluded, so the summary is a reporting snapshot rather than an exact mirror of all browser control counts.
- Legacy task and request CSV functions remain in the menu.

## Verification

The December 20, 2026 full regression passed 123 automated Node tests, including 10 workspace tests: byte-identical portable script, seven-register extraction, omission of narrative fields, UTF-8 transfer round-trip, invalid schema/duplicate IDs/order/date rejection, formula injection mitigation, derived metrics, and Apps Script-compatible mock tests for guarded initialization, import, duplicate suppression, replacement and unrelated-tab preservation.

### Live sandbox acceptance testing — December 19, 2026 (ET)

The repository owner installed both script files in a dedicated personal Google Sheet, initialized the bridge, and ran the import menu. Import log screenshots confirmed two completed imports; the second transfer came from the deployed TaskFlow AI application. No real client information or external production systems were used.

| Check | Expected | Observed | Result |
|---|---|---|---|
| Initial sandbox import | One completed import of 25 seeded operational records | Complete; 25 rows | Pass |
| Browser clipboard transfer | Valid versioned snapshot with seven registers | Transfer contained six tasks and four requests, with five empty registers | Pass |
| Changed snapshot import | A second completed import of 10 records, preserving import history | Both completed log rows remained visible (25 and 10) | Pass |
| Same-snapshot retry | No additional completed log row | After replay, the same two completed rows remained | Pass |
| Reconcile current summary | Five open tasks, four open requests, five snapshot exception findings, zero active releases and onboarding clients | All five metrics matched in TF Summary; previously populated aggregate counts reset | Pass |
| Reject malformed transfer | Reject chunk index 2 when chunk 1 is expected | Google Sheets displayed `Invalid or out-of-order import chunk 1` | Pass |
| Preservation after malformed transfer | Prior managed data unchanged | Validation rejected the input before writes; independent live post-error inspection pending | Pending inspection |

The live import evidence establishes installation, clipboard transfer, successful processing, retained run history, reconciled summary, duplicate suppression, and malformed-chunk rejection. It does not establish continuous synchronization, production readiness, platform quota behavior, or all control scenarios. Private workbook URLs and account details are not published.

Official Google documentation: [Container-bound scripts](https://developers.google.com/apps-script/guides/bound), [custom menus](https://developers.google.com/apps-script/guides/menus), [LockService](https://developers.google.com/apps-script/reference/lock/lock-service).
