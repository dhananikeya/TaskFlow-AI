# TaskFlow AI — Enterprise Operations Management

An independent business process automation project for teams that need a reliable daily view of work, blockers and commitments. Public reference data and simulated workspace records; independent project, not affiliated with any employer.

## Live application

**[Open TaskFlow AI — interactive website ↗](https://dhananikeya.github.io/TaskFlow-AI/workspace.html)**

No sign-in, installation or API key is required for the local workflows. The application uses public reference data and explicitly fictional internal work records.

| 1,873 | 2 | 5 | 112 |
| ---: | ---: | ---: | ---: |
| Public complaint records | Business use cases | Executable workflows | Automated tests passed |

![TaskFlow AI workflow architecture: public reference data informs two simulated workstreams, executed through shared operational controls, reporting and impact measurement.](assets/workflow-architecture.png)

## Product overview

TaskFlow AI is an independent enterprise operations prototype designed around two business problems: fragmented task and case management, and inconsistent client onboarding and relationship follow-up.

| Module | Capability |
|---|---|
| [Centralized case management](business-analysis.md) | Intake, accountable routing, SLA, evidence, exceptions and independent review |
| [Semiannual review cycles](review-cycle.md) | Recurring work creation and review reminder drafts |
| [Release management](release-management.md) | Live case dependencies, readiness evidence and approval gates |
| [Client onboarding](client-onboarding.md) | Checklist verification, controlled activation and weekly relationship follow-up |
| [Public case intelligence](public-data.md) | Real CFPB reference sample, analytics, inspection and CSV export |
| [Automation and operational impact](automation-impact.md) | On-demand workflow execution, run history and estimated business impact |
| AI-assisted extraction | Structured Claude/Gemini prompts, evidence validation and human approval |
| [Google Workspace bridge](google-workspace.md) | Validated snapshot transfer, Apps Script import, summary, exception and import-log tabs |

**Explore the application:** Start from [the live website](https://dhananikeya.github.io/TaskFlow-AI/workspace.html), visit Public case data to inspect real reference cases, run the controlled workflows in Automation center, then review the execution history and Operational impact page. See the [guided workflow walkthrough](demo-walkthrough.md) and [requirements / acceptance criteria](business-analysis.md).

## Real-world reference dataset

**Public case data** provides a historical read-only sample of **1,873 real consumer complaints** on checking and savings accounts received October 1–7, 2026, from the [CFPB Consumer Complaint Database](https://www.consumerfinance.gov/data-research/consumer-complaints/). The Bureau makes the published data freely available for use. It is relevant to intake, issue classification, routing, documented responses and reported timeliness in financial-services operations.

The snapshot retains only structured source fields; no narratives, ZIP, state or consumer demographics. Search and filter the register, inspect actual source records, view computed distributions and download filtered CSV. Create a **sandbox investigation** from a selected complaint to exercise the separate TaskFlow workflow. Simulated owner, deadline, evidence and review are not real company internal data or inferred outcomes. The reported forwarding time is not case resolution time. The sample is not representative of all customer experiences or company performance.

See [source provenance, field mapping and validation](public-data.md).

## Business problem
Daily updates arrive as inconsistent, unstructured notes. Teams spend time reconciling action items, identifying missing owners and dates, and collecting status for stakeholders. TaskFlow AI separates AI-assisted extraction from human-controlled record changes, then runs deterministic operational checks.

## Enterprise request orchestration
The default work queue demonstrates four synthetic internal banking operations workflows: access requests, reporting discrepancies, process changes, and control exceptions. Each request is routed by category to its accountable team, assigned an illustrative calendar-day SLA, and moved through controlled stages: intake, assignment, execution, review and closure. Exceptions enter a blocked state until a documented resolution is provided. A separate review step checks that the entered reviewer name differs from the owner and records the decision. This is a demonstration of workflow logic, not real identity verification or authorization.

Requests and daily tasks are separate registers: case stages govern end-to-end requests, and the AI studio proposes daily task changes. The Control Center and report combine their exceptions. Role-based access, real event-triggered routing, server-side concurrency, and automated notifications remain production requirements.

## Demo
Open `workspace.html` in a modern browser, or serve the directory with `python -m http.server 8000` and visit `http://localhost:8000/workspace.html`. The root page is the public project homepage. No package installation or API key is required. Data stays in browser local storage. For GitHub Pages, publish the root of the repository.

1. Start with **Guided demo** for the scripted seven-step request simulation, then open **Work queue** and submit a synthetic request. Examine routing and SLA, assign an owner, start, optionally block/resume, submit evidence, then close with an independent reviewer name. Open **Daily tasks** to inspect the separate task register.
2. In **AI prompt studio**, generate a prompt for Claude or Gemini from meeting notes.
3. For a no-key demonstration, load the clearly labeled sample response and validate it. Select proposals to approve. For a real test, copy a generated prompt to your own AI account and paste the returned JSON.
4. In **Control center**, examine missing owners, dates, overdue commitments and blockers.
5. In **AI evaluation**, generate both prompts for identical notes; paste each provider's response and compare structured validation and field coverage.
6. Review the **Activity log** before/after changes and copy the **Daily report**.
7. Export request and task CSVs for Google Sheets. Optional bound Apps Script companion: see the instructions below.

## Operational insights and stakeholder discovery

The request intake captures the requesting stakeholder, existing business problem, and desired outcome or acceptance criteria; it previews rule-based workstream routing, SLA date, and independent review requirements. The reporting view calculates stage distribution, open workload by workstream, overdue requests, due-soon commitments, on-time closure rate, and calendar-day cycle time directly from the local request register. When no dated closures exist, the closure metrics display an unavailable indicator rather than a fabricated score.

The AI workspace includes three synthetic scenarios (daily operations, access request follow-up, and control exception review). Sample responses are explicitly labeled as fixtures; actual Claude or Gemini outputs can be pasted for validation.

## Semiannual review cycle automation

Open **Semiannual reviews** in the navigation. Choose a year and H1/H2 to preview four synthetic workstream reviews. H1 opens June 1 with a June 30 deadline; H2 opens December 1 with a December 31 deadline. These illustrative dates are configurable in the source and are not an employer policy.

- **Run cycle automation** generates assigned cases with deterministic cycle IDs, a fixed deadline and source evidence requirements. Re-running preserves existing cases and creates only missing ones.
- Open each review case to execute the same controlled lifecycle as regular requests: work, blockers, resolution evidence, independent approval and closure.
- **Run reminder scan** creates local draft reminders for open reviews due within seven calendar days or overdue. Drafts are deduplicated per case, type and calendar day. Overdue drafts route to the workstream; upcoming drafts route to the owner.
- Review metrics, control exceptions, request CSV and activity history reflect the generated work. Copy drafts for manual follow-up; nothing is delivered or scheduled in the background.
- A late cycle launch retains its original deadline and identifies overdue work rather than moving the goalpost.

See [review-cycle requirements and verification](review-cycle.md).

## Release plan management

Open **Release plans** to create a planned operational change or load a fictional intake form improvement linked to the existing process change case. Each plan includes an accountable owner, planned date, scope, rollback strategy and one or more live request dependencies. Approvals require every dependency to be closed, all three evidence gates completed (business acceptance, technical validation, change readiness), decision notes and a reviewer name different from the owner.

Material edits and reopening reset readiness gates; approved plans cannot be edited until reopened. Recording execution requires approval, continuing readiness, an execution note and reaching the planned date. No real deployments, change approvals or notifications are performed. Release risks and portfolio summary join the control center, stakeholder report and local activity history.

See [release requirements, control rules and UAT](release-management.md).

## Client onboarding and relationship management

Open **Client onboarding** for a fictional client register informed by the public CFPB sample (133 opening-account complaints). The source complaints indicate onboarding friction worth exploring; they are not client profiles or actual onboarding histories.

- Create a fictional organization with an accountable relationship owner, service, outcome and target date. Follow the controlled lifecycle: Intake → Documentation → Verification → Approval → Approved → Activated, with documented holds and rework.
- Three illustrative checklist items track receipt, verification and evidence references. No real documents, identity numbers or account information should be entered.
- Independent reviewer names, evidence requirements and explicit activation are enforced by the rules. This is a simulated checklist, not an authenticated KYC, compliance or account-opening decision.
- Record relationship contact notes to schedule the next seven-day follow-up. Run weekly reminders manually; local drafts flag missing items, holds, overdue targets and due contacts, deduplicating by client/week/reason.
- Create a linked escalation in the existing work queue for held or overdue clients. Closing the escalation does not silently activate a client. The control center, stakeholder report and activity history include onboarding events.

See [onboarding requirements and UAT](client-onboarding.md).

## Workflow automation and operational impact

The **Automation center** centralizes five operator-run workflows: semiannual generation, review reminders, weekly client reminders, cross-workstream exception scanning, and release readiness scanning. Runs preserve status, scope, counts, outputs, findings, error details and local elapsed time. Existing review and onboarding run buttons use the same engine. Idempotency protects generated review cases and draft reminders; no-op and failed runs are recorded.

The **Operational impact** view calculates actual generated-output counts from the new execution log, applies editable illustrative manual/assisted minutes per output and hourly labor rate, and estimates labor value, net benefit and ROI for the corresponding attributable period cost. Read-only scans, failed runs, pre-console activity and no-ops are excluded from modeled savings. Estimates are not measured business outcomes. ROI is unavailable when period cost is zero.

See [automation and impact methodology](automation-impact.md).

## Visual workflow

```mermaid
flowchart TD
    A[Submit business request] --> B[Apply category routing and SLA rules]
    B --> C[Assign accountable owner]
    C --> D[Execute work]
    D --> E{Blocked?}
    E -->|Yes| F[Record blocker and resolution]
    F --> D
    E -->|No| G[Submit resolution evidence]
    G --> H{Independent reviewer approves?}
    H -->|Return for rework| D
    H -->|Approve| I[Close request]
    I --> J[Audit history and operational report]
```

## AI-assisted task processing
```
Meeting notes -> prompt builder -> external Claude / Gemini
             -> strict JSON + evidence validation -> human approval
             -> task register -> exception rules -> stakeholder report
                              -> local audit history -> CSV / Sheets
```

## Stakeholder reporting

The report brings together the current operational registers, exposes cross-workstream findings and prioritizes actions. It provides an executive brief, record-level follow-up register, request performance metrics and the existing detailed summaries. Filter findings by workstream and priority, download the scoped CSV, or copy/download the complete brief. See [reporting requirements and definitions](stakeholder-reporting.md).

## Controls
- AI output is a proposal, never an automatic write.
- Existing IDs must exist and may not appear twice in one proposal.
- Quotes must match the original notes exactly; date and enum values are checked.
- Exact quotes establish traceability, not semantic correctness. The reviewer must verify each proposed field.
- Changes store before/after snapshots in local audit history.
- CSV export mitigates spreadsheet formula injection by prefixing risky values.
- No credentials, proprietary information or consumer-identifying details are included. The public reference dataset is separate from synthetic operational records.

## Google Workspace bridge

Use **Google Workspace** in the live application to generate a versioned operational snapshot covering seven structured registers. Install [Code.gs](../google-sheets/Code.gs) and [WorkspaceCore.gs](../google-sheets/WorkspaceCore.gs) in the Apps Script project attached to a dedicated blank Google Sheet, initialize its bridge, then copy the transfer into **TF Import!A2** and run the import menu. The script validates the snapshot, enforces a document lock, checks existing headers, prevents a completed snapshot from being reimported, writes the managed tabs, and produces an as-of summary, exception report and import log. It does not send data to Google automatically.

See the [complete installation and test guide](google-workspace.md). Previous single-register CSV controls remain available in the script menu for backwards compatibility. The bridge has passed local Apps Script-compatible mock-runtime tests and two live sandbox imports in Google Sheets (25 seeded records, then 10 records transferred from the deployed website). Both runs logged Complete. The live summary reconciled to the new data, a repeated import did not duplicate the log, and an invalid chunk index was rejected. Remaining checks are tracked in the test guide.

## Reproducible tests
Run `node --test tests/*.test.js` with a modern Node.js version. 123 tests passed in the December 20, 2026 regression (including 11 Data Hub tests), covering validation, evidence, CSV safety, exception management, routing, SLA, controlled stage transitions, semiannual cycles, public data integrity, release readiness, client onboarding, relationship management, weekly reminders, workflow execution, impact modeling and workspace snapshot import. Browser interactions should be checked against the UAT checklist in `business-analysis.md`.

## Limitations and next steps
Models are accessed through their own UI. No API, automated model invocation, authentication, RBAC or server-side persistence is implemented. Local audit history is editable by the browser user and is not a tamper-proof enterprise audit log. Model comparison reports validation/coverage, not verified accuracy; actual provider outputs must be collected and reviewed. Multi-user concurrency, protected data handling, access controls, and a real deployment require further work.

## Technical components
HTML/CSS/JavaScript; dependency-free business rules and Node test suite; Google Apps Script; structured prompt design; CSV data transfer.
