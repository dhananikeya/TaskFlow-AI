# Prototype validation and release readiness

**Scope:** TaskFlow AI independent operations sandbox, updated December 20, 2026 (Eastern). Public CFPB reference records are distinct from simulated internal operations. This is a portfolio prototype, not an enterprise production authorization.

## Acceptance register

| Area | Acceptance condition | Evidence / status |
| --- | --- | --- |
| Public data | 1,873 source records, documented provenance and separate synthetic investigations | Automated integrity checks; [data documentation](public-data.md) |
| Task and case management | Required routing, ownership, SLA, lifecycle and independent review controls | Automated rule checks; public landing queue visually verified; [requirements](business-analysis.md) |
| Semiannual reviews | New cases only, deterministic cycle IDs, preserved existing cases | Automated cycle and reminder checks; real scheduling not implemented |
| Release plans | Dependencies and readiness gates required for approval; no premature execution | Persisted deployed release verified December 20: one closed dependency, 3/3 gates, independent approval and simulated execution; activity and report reconciled. Calendar-day mismatch found and fixed in source; post-fix deployed retest and live negative-gate/reopen checks remain open. |
| Client relationships | Verification, hold/rework, approval, activation and weekly follow-up | Automated onboarding checks; live end-to-end acceptance pending |
| Automation center | Run results and findings recorded without changing source records during read-only scan | Live: 10 records checked, 5 findings; [execution evidence](assets/automation-run.jpg) |
| Stakeholder reporting | Baseline active/finding counts, unique affected records, priority filters, scoped CSV | Live: 9 active register records, 5 findings, 3 affected records, 2 escalation records; filter and CSV verified |
| Google Workspace | Valid import, reconciled summary, duplicate protection, invalid chunk rejection | Live: 25 seeded and 10 website snapshot records; summary matched; duplicate and invalid chunk rejection observed; live post-error preservation pending |
| AI evaluation | Fixed source, structural validation, scenario reference checks, exported evidence | Live QA fixtures: 3/3 actions, 18/18 fields; fabricated quote rejected; extra action detected; JSON export verified. Separate reference outcome added and unit-tested. Actual provider runs pending |
| Universal Data Hub | Configurable ingestion, evidence validation, approval-gated workflows and task transfer | 11 automated groups passed; deployed synthetic import-to-task and governance/AI fixture checks documented in [Data Hub guide](data-hub.md); broader browser UAT remains open |
| Accessibility / responsive layout | Keyboard navigation, accessible form labels, mobile overflow and screen-reader review | Partial visual and accessibility-tree inspection; formal accessibility conformance and mobile UAT pending |

## Test evidence

Run `node --test tests/*.test.js` from the repository root. The full suite was independently rerun against main commit `8c4e4bcc8f891488e9b3a3870768f5a4974c6a3c` on December 20, 2026 (ET) with Node.js 24.24.0: **123 passed, 0 failed, 0 skipped**. This total includes the 11 Data Hub tests and 10 Workspace tests (not additional tests). The Workspace mock confirms that invalid imports do not replace values, but this does not resolve the pending live post-error check. A subsequent regression after correcting the request date boundary passed **124/124 tests**, zero failed or skipped; the additional test covers New York and Tokyo calendar days across UTC midnight. Automated checks cover domain logic and mock integration; they do not replace all live browser and user acceptance testing.

## Open acceptance items

- Run OPS-01 and OPS-02 with actual Claude and Gemini responses, record model label and review semantic correctness.
- Retest the request date correction and negative approval/reopen controls in the deployed browser. Verify the client onboarding lifecycle and downstream reports.
- Reconfirm preservation of previously imported data after the rejected Google Sheets import.
- Verify clipboard transfers in a supported browser.
- Complete mobile and keyboard accessibility review.

## Production boundary

Authentication, authorization, centralized storage, multi-user concurrency, durable audit controls, real notifications, scheduled execution, enterprise change approvals, security and privacy reviews remain outside the present prototype. Labor-value estimates are illustrative, not realized savings. No external model response is represented as authentic unless it was supplied from a real provider and its provenance is recorded.
