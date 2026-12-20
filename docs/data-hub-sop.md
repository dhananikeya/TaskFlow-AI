# TaskFlow AI — Standard Operating Procedure

**Document ID:** TF-SOP-002  
**Version:** 1.0 (prototype)  
**Effective date:** December 19, 2026  
**Scope:** Configurable Universal Data Hub and browser-local operations workspace  
**Document owner:** Keya Dhanani (independent development)  
**Review status:** Core desktop workflow verified; production approval not applicable.

## 1. Purpose and scope

Establish a repeatable operating procedure for importing arbitrary supported tabular business datasets, profiling quality, generating evidence-grounded AI recommendations, configuring rules, approving draft actions, and transferring approved follow-ups into Daily Tasks. The application is an independent portfolio prototype. It must not be used as an enterprise system of record or for confidential, regulated or personal data.

## 2. Roles and responsibilities

| Role | Responsibility | Control |
| --- | --- | --- |
| Business stakeholder | Define the objective, source meaning and acceptance criteria | Confirm field interpretation and expected outcome |
| Data analyst | Import, profile, classify, review and clean source data | Keep original records intact; review quality findings |
| Workflow operator | Configure and manually execute rules | Review matching records and scope before approval |
| Reviewer | Evaluate evidence, rationale and proposed action | Approve only supported recommendations or drafts |
| Task owner | Accept assigned work and maintain status and due date | Unknown owner/date remain blank until confirmed |
| System administrator (future production role) | Manage access, retention, schedules and recovery | Not implemented in this browser-local prototype |

Roles are procedural distinctions only; the prototype does not authenticate identities or enforce separation of duties.

## 3. Prerequisites

- Modern browser, access to the deployed site or locally served repository.
- Synthetic or authorized public dataset in CSV, TSV, JSON array, XLSX worksheet, or pasted tabular cells.
- Unique nonempty headers; confirm meanings, formats, identifiers and expected row counts before import.
- Optional external Claude or Gemini account for manual analysis. Do not include confidential data in prompts.
- Browser storage availability; export source and action/governance evidence before clearing browser data. No cloud synchronization is implemented.

## 4. Procedure

| Step | Responsible role | Procedure | Evidence / exit criterion |
| --- | --- | --- | --- |
| 4.1 Intake | Stakeholder / analyst | Identify objective, data source, relevant fields, constraints and expected result. | Objective and authorized source established. |
| 4.2 Import | Analyst | Open Universal Data Hub, select file or paste data, choose worksheet if applicable, click Import. | Compare displayed record/field counts with source. Reject malformed or unsupported inputs. |
| 4.3 Profile | Analyst | Inspect missing cells, repeated records, inferred types, sums and distributions. Set field roles when needed. | Confirm measures are not identifiers; note anomalies. |
| 4.4 Clean | Analyst | Choose duplicate removal or required-field exclusion, preview counts, create cleaned copy if warranted. | Original remains unchanged; source lineage and retained/excluded counts visible. |
| 4.5 Govern | Reviewer | Review a quality finding, enter reviewer and rationale, record Open, Remediation planned or Accepted. | Disposition persisted. Acceptance does not repair or remove source records. |
| 4.6 AI analysis | Analyst | Enter business objective, select model and maximum prompt records, generate and inspect prompt scope, run externally, paste returned JSON. | Exact source references and values must validate; review limitations of sampled data. |
| 4.7 AI approval | Reviewer | Inspect each observation, recommendation, supporting value and open question; select only supported proposals. | Approved recommendations recorded, original rows unchanged. |
| 4.8 Rule setup | Operator | Choose field and condition, comparison, action type and instruction; save reusable workflow. | Rule description matches stakeholder objective. |
| 4.9 Rule run | Operator | Run & preview; review total records, matches and prior approved count. | Matches reconciled against known data; no unapproved task creation. |
| 4.10 Draft approval | Reviewer | Select eligible matching rows and approve draft actions. | Draft action register records approval and source evidence. |
| 4.11 Task transfer | Operator | Open Daily Tasks, import approved Data Hub drafts, select eligible follow-ups and create tasks. | Newly created local tasks, source row references and corresponding activity events; no duplicate imports for retained task IDs. |
| 4.12 Task assignment | Task owner / analyst | Confirm owner, due date, priority and status. Update the task via the existing editor. | No fabricated dates or owners; traceable activity entry. |
| 4.13 Reporting | Analyst | Review governance and operational reports; export governance JSON, executive brief or task register as appropriate. | Counts and limitations accurately stated; no claims of measured financial savings. |

## 5. Exception and escalation handling

| Condition | Required response |
| --- | --- |
| Import fails | Verify format, size, headers and worksheet; correct a separate copy and retry. Keep original. |
| Numeric summary appears meaningless | Configure field role as identifier/category/text, and verify the intended business measure. |
| Mixed types or missing values | Review exception and document rationale. Do not silently alter or assume data values. |
| AI evidence mismatch or invalid JSON | Reject output; revise prompt or request corrected JSON. Do not approve unsupported recommendations. |
| AI source scope incomplete | Restrict conclusions to included records; run separate analyses as needed. |
| Rule returns unexpected matches | Review field/operator/value, then define a corrected rule. Do not approve until reconciled. |
| Task transfer fails or a draft is no longer eligible | Reopen import preview. Do not force an import or overwrite existing tasks. |
| Browser storage full/unavailable | Export available evidence; reduce dataset size or remove a backed-up dataset with explicit confirmation. |
| Sensitive data encountered | Stop, remove the data from the prototype if authorized, and follow organizational data governance channels. |

## 6. Key controls and records

- Source-preserving cleaning and stable dataset/action identifiers.
- Deterministic rules applied to the selected dataset, with manual execution and explicit approval.
- Exact evidence-value validation for model output; interpretation remains a human judgment.
- Approved draft and task creation records with source references and timestamps.
- Local persistence and exportable governance reports. These are not independently authenticated or tamper-resistant audit records.
- No automatic email, external task writes, model API calls, scheduled automation, or OAuth spreadsheet sync.

## 7. Acceptance evidence and open items

Live desktop QA on December 19, 2026: three synthetic records, five fields, two missing cells, one duplicate and numeric total 40. Two pending rows produced two approved workflow drafts and two local tasks; rerun and import duplicate guards worked, and activity records referenced source rows. Additional live governance QA recorded an accepted duplicate finding while retaining all three source rows; open findings dropped from two to one. An authored synthetic AI response with a fabricated evidence value was rejected, a corrected response passed validation, and one approved recommendation survived refresh. These AI fixtures test application controls; they are not responses actually sourced from Claude or Gemini.

A lineage-preservation patch was committed so manual and AI task edits retain existing source metadata, and task labels identify the Data Hub row. Syntax verification passed; live deployment and behavioral re-test of that patch remain pending.

Broader mobile, live XLSX import, provider comparison and production controls remain outside verified acceptance coverage. See [Data Hub guide](data-hub.md) and [README](../README.md) for detailed evidence and limits.

## 8. Change management

Record the business requirement, update code and relevant documentation, run the regression suite (`node --test tests/data-hub.test.js`), and perform targeted browser UAT before treating an enhancement as validated. Distinguish committed functionality, automated tests, observed deployment results and future roadmap items. Do not record simulated outputs as actual organizational performance.
