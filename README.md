# TaskFlow AI

**Configurable data intelligence · Business process automation · Controlled workflow management**

**Project owner: Keya Dhanani. © 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani.** No open-source license is granted. See the [copyright and permitted-use notice](LICENSE) and [project ownership notice](ownership.html).

TaskFlow AI is an independent operations platform prototype directed by Keya Dhanani with AI-assisted implementation to centralize work, surface exceptions, and automate repeatable business processes. It combines schema-independent tabular data ingestion, business analysis, deterministic workflow rules, source-grounded AI-assisted recommendations, explicit human review, and a Google Workspace reporting bridge. The existing operations workflows are retained alongside the configurable Data Hub.

**[Visit the TaskFlow AI website →](https://taskflow-ai-portfolio.vercel.app/)**

### Walkthrough & demo

| Resource | Access |
| --- | --- |
| **[Public application walkthrough and visual demo ↗](https://taskflow-ai-portfolio.vercel.app/#walkthrough)** | No login required; screenshots and recorded sandbox results |
| **[Guided demo script ↗](docs/demo-walkthrough.md)** | Private repository; step-by-step demonstration instructions |
| **[Run the interactive demo ↗](#run-locally)** | Authorized repository access and local setup required |
| [Business requirements](docs/business-analysis.md) · [Data Hub guide](docs/data-hub.md) | Private supporting documentation |

The public portfolio is a read-only showcase. This repository is private; authorized collaborators can run the interactive application locally using the instructions below.

[![TaskFlow AI public portfolio homepage, captured December 20, 2026](docs/assets/portfolio-home.jpg)](https://taskflow-ai-portfolio.vercel.app/)

### Public portfolio gallery

| Business solution | Application walkthrough |
| --- | --- |
| [![Business solution section](docs/assets/portfolio-solution.jpg)](https://taskflow-ai-portfolio.vercel.app/#solution) | [![Application walkthrough section](docs/assets/portfolio-walkthrough.jpg)](https://taskflow-ai-portfolio.vercel.app/#walkthrough) |

[![Solution architecture section](docs/assets/portfolio-architecture.jpg)](https://taskflow-ai-portfolio.vercel.app/#validation)

*Actual public website screenshots captured December 20, 2026. The application screenshots below remain as evidence of the private working prototype.*

| Public reference records | Example operational use cases | Built-in operational workflows | Verified automated tests |
| ---: | ---: | ---: | ---: |
| 1,873 | 2 | 5 | 124/124 passing |

![Live operations overview showing request metrics, workstream workload, operational exceptions and case queue.](docs/assets/operations-overview.jpg)

*Live application, December 19, 2026. The internal work register contains simulated records.*

## Universal Data Hub

The Data Hub supports different user-supplied tabular schemas without hardcoded department templates. It complements the original operations sandbox.

| Capability | Implementation |
| --- | --- |
| Data ingestion | CSV, TSV, JSON arrays, XLSX worksheet selection, spreadsheet clipboard paste |
| Data intelligence | Inferred field types, numeric summaries, selectable distributions, search and sorting |
| Data quality | Missing cells, repeated records, automatic field-role suggestions, manual overrides, non-destructive cleaning and lineage |
| AI workspace | Dataset-specific prompts for Claude or Gemini, exact evidence-value validation, selective recommendation approval |
| Workflow studio | Field-based conditions including presence, comparisons and dates, reusable saved rules, manual execution, approval-gated follow-up drafts |
| Operational integration | Explicit transfer of approved follow-up drafts into Daily Tasks with a stable source-action ID |
| Governance | Dataset portfolio, review dispositions and rationale, local history, executive brief and JSON export |

**[Data Hub operating guide, architecture and UAT](docs/data-hub.md)**

The Data Hub uses browser-local storage. Native XLSX support is limited to ordinary tabular worksheet data; Google Sheets ingestion is via pasted cells or CSV export. Provider calls, scheduled workflows, live cloud sync and authenticated access are not implemented.

## Business problem and solution

Operational teams often coordinate requests, deadlines, recurring reviews, release approvals, and customer follow-ups across disconnected trackers and meeting notes. Fragmentation makes it difficult to identify overdue work, enforce ownership, and produce reliable stakeholder updates.

TaskFlow AI brings these activities into a shared workflow model with explicit decision points, status reporting, controlled transitions, and repeatable exception checks.

| Business use case | Delivered capability | Intended business value |
| --- | --- | --- |
| **Centralized task and case management** | Intake, category-based routing, SLA targets, accountable owners, semiannual review generation, release dependencies and readiness gates | Clear ownership, consistent follow-up, visible blockers and evidence-backed handoffs |
| **Client onboarding and relationship management** | Controlled onboarding stages, checklist verification, documented holds, independent review, client contact tracking and weekly follow-up drafts | Earlier visibility of missing requirements, consistent relationship cadence and escalation |

## Solution architecture

![Architecture diagram showing public reference data, simulated workstreams, workflow automation, shared controls and operational reporting.](docs/assets/workflow-architecture.png)

The application uses a dependency-free HTML/CSS/JavaScript interface and business-rule modules. Browser-local registers support the operational sandbox. A versioned snapshot transfers selected records into a dedicated Google Sheet through bound Apps Script validation and reporting. The transfer is manually initiated; it is not a continuously synchronized backend.

AI-assisted extraction uses generated prompts for Claude or Gemini, structured JSON validation, exact evidence-quote checks and selective human approval. The application does not invoke either model through an API. The controlled evaluation workspace supplies identical prompts, two fixed synthetic scenarios, reference field checks and local JSON evidence exports. Actual provider responses must be supplied manually; no provider performance results are claimed.

## Workflow automation

| Executable workflow | Output / control |
| --- | --- |
| Semiannual review generation | Creates missing assigned review cases for H1/H2; preserves existing cases |
| Review reminder scan | Drafts eligible upcoming or overdue review reminders |
| Weekly client follow-up scan | Drafts due-contact and onboarding exception reminders |
| Operational exception scan | Records findings across active work registers without changing source records |
| Release readiness scan | Checks dependencies and recorded evidence gates without approving a release |

All triggers are operator-initiated. Reminder outputs are drafts, not sent messages. The execution history records run identity, outcome, scope, counts, findings and local duration.

![Actual completed operational exception scan in the deployed browser app showing ten checked records and five findings.](docs/assets/automation-run.jpg)

*Verified live run, December 19, 2026: 10 records checked, 5 findings recorded. Findings include overlapping conditions on the same record; they are not 5 distinct affected records.*

## Stakeholder reporting

The Stakeholder report combines request management, daily tasks, release readiness and client operations into a dated executive brief. It distinguishes total control findings from affected records, identifies records requiring escalation, shows workstream-level active/completed totals, and supports filtered CSV export and a downloadable text brief. These are current sandbox counts, not historical trends or actual financial results.

![Live executive operations brief showing nine active register records, five findings and two escalation records.](docs/assets/stakeholder-report.jpg)

*Verified browser view, December 19, 2026: 9 active work records, 5 findings across 3 affected records, and 2 escalation records.*

[Reporting requirements, definitions and acceptance checks](docs/stakeholder-reporting.md)

## Public data and responsible design

The [CFPB Consumer Complaint Database](https://www.consumerfinance.gov/data-research/consumer-complaints/) provides the real-world reference sample: **1,873 checking and savings account complaints received October 1–7, 2026**. The data is relevant to financial-services intake, issue classification, escalation, documented responses and reported timeliness.

The public register supports filtering, source-record inspection, analytics, and CSV export. Users may create a separate simulated investigation from a selected public complaint. Internal owners, tasks, SLA targets, clients, review decisions and release evidence are fictional; they are not records of any employer. Narratives, ZIP codes, state and consumer demographics are excluded from the bundled sample. Reported forwarding time is not resolution time.

[Dataset provenance, mappings and limitations](docs/public-data.md)

## Verification and operational impact

| Verification | Result |
| --- | --- |
| Full automated Node.js regression suite | **124/124 passed, December 20, 2026 (ET), Node 24.24.0** — rule validation, controls, data integrity, workflows, stakeholder reporting, AI evaluation and Apps Script mock integration |
| Data Hub regression suite | **11/11 grouped tests passed (included in the 123 total)** — simulated DOM/storage and actual task bridge |
| Deployed Data Hub import-to-task UAT | **Passed, December 19, 2026 (ET)** — 3 records, 5 fields, 2 pending matches, 2 approved drafts, 2 new local tasks, repeat guard and audit entries verified; broader browser and mobile UAT pending |
| Deployed governance and AI controls | **Passed with authored QA fixtures** — reviewer disposition and approved recommendation persisted; fabricated evidence rejected; no actual provider call |
| Deployed browser exception scan | **Completed** — 10 checked, 5 findings |
| Google Sheets sandbox initialization and web transfer | **Complete** — 25 seeded records; subsequent 10-record website snapshot |
| Sheets summary reconciliation | **Matched** — 5 open tasks, 4 open requests, 5 exception findings |
| Duplicate snapshot / invalid chunk rejection | **Observed** — duplicate avoided; malformed index rejected |
| Deployed AI evaluation | **Verified with authored QA fixtures** — valid extraction, fabricated-evidence rejection, no-action / extra-candidate detection, evidence download; actual provider runs pending |
| Deployed stakeholder report | **Verified** — baseline counts, workstream/priority filtering, empty-result control and CSV download |
| Deployed release lifecycle persistence and reporting | **Verified, December 20, 2026** — closed dependency, three recorded gates, independent approval, simulated execution, audit entries and 0 active / 1 completed / 0 findings; date-boundary correction regression passed; live post-fix retest pending |
| Live post-rejection preservation check | **Pending** — covered by automated mock tests; live follow-up verification remains open |

The Operational impact module combines actual local generated-output counts with editable assumptions for manual versus assisted time and labor cost. It estimates potential labor value and ROI, rather than claiming measured organizational savings. Read-only scans do not count as saved labor in this model.

[Impact methodology](docs/automation-impact.md) · [Workspace integration and testing](docs/google-workspace.md)

## Explore the application

0. Start the local demo as described under **Run locally**. Open the Universal Data Hub at `http://localhost:8000/data-hub.html` and follow the [data-to-task operating guide](docs/data-hub.md) using a synthetic dataset.
1. Open the local application at `http://localhost:8000/workspace.html` and inspect the work queue or select **Guided demo**.
2. Explore **Public case data** and create a synthetic investigation.
3. Select **Automation center** and run an operational exception scan; inspect the resulting findings and history.
4. Generate a review cycle or exercise the client onboarding workflow; inspect the related controls and **Stakeholder report**. Export the brief or filter findings by workstream and priority.
5. Use **AI evaluation** to compare actual Claude/Gemini responses against a shared synthetic scenario, or **AI prompt studio** to validate a proposal before approval.
6. Use **Google Workspace** to copy a snapshot for manual import into an authorized test spreadsheet.

## Documentation

| Artifact | Contents |
| --- | --- |
| [Universal Data Hub SOP](docs/data-hub-sop.md) | Operating responsibilities, controls, exception handling and verified acceptance evidence |
| [Universal Data Hub guide](docs/data-hub.md) | Configurable import, architecture, AI, workflows, governance, limitations and manual UAT |
| [Prototype acceptance register](docs/acceptance.md) | Verified results, pending UAT and production boundaries |
| [Business analysis](docs/business-analysis.md) | Requirements, workflow controls, acceptance criteria and UAT |
| [Platform guide](docs/platform-guide.md) | Detailed features, business logic, AI workflow and implementation boundaries |
| [Guided walkthrough](docs/demo-walkthrough.md) | Step-by-step application walkthrough |
| [Review cycle](docs/review-cycle.md) · [Release management](docs/release-management.md) · [Client onboarding](docs/client-onboarding.md) | Domain requirements and verification |
| [AI evaluation](docs/ai-evaluation.md) | Controlled scenarios, scoring definitions, evidence protocol and acceptance checks |
| [Public data](docs/public-data.md) · [Automation and impact](docs/automation-impact.md) | Source lineage, rules and calculation methodology |
| [Google Workspace](docs/google-workspace.md) | Apps Script installation, snapshot format, controls and integration tests |

## Run locally

Clone the repository, open its root directory, and serve it locally:

```sh
python -m http.server 8000
```

Visit `http://localhost:8000` for the project website or `http://localhost:8000/workspace.html` for the operations workspace. To reproduce the automated tests with modern Node.js:

```sh
node --test tests/*.test.js
# Focused Data Hub regression
node --test tests/data-hub.test.js
```

Optional Google Sheets integration: follow the [Apps Script setup](docs/google-workspace.md) using a dedicated sandbox. Keep the private spreadsheet and account credentials out of the public repository.

## Development scope

TaskFlow AI is a working independent prototype, not a bank production system. Roadmap items include authenticated multi-user access, server-side data persistence, concurrency control, tamper-resistant auditing, scheduled execution, permission-aware notifications and verified model evaluation. All current internal scenarios are synthetic and all approvals are workflow simulations.

**Project directed by Keya Dhanani, with AI-assisted implementation.** Independent project; no affiliation with or endorsement by a financial institution.


The static website documentation is generated from `docs/*.md` using `python scripts/build_guide.py` (Pandoc is required only to regenerate the public guide; the website itself has no build dependency).
