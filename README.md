# TaskFlow AI — Enterprise Business Process Automation

**Project owner:** Keya Dhanani · Independent portfolio prototype · Synthetic data only

TaskFlow AI demonstrates how an internal solutions team can analyze operational inefficiencies, translate requirements into business rules, build workflows, and validate a working solution. This is an enterprise portfolio candidate, not production software or an employer-affiliated project.

## Start the demonstration

Open `index.html` in a modern browser or run `python -m http.server 8000` from the repository root and visit http://localhost:8000. No credentials, paid services or dependencies are required for the browser demo. The existing published GitHub Pages version is at https://dhananikeya.github.io/TaskFlow-AI/; this candidate is not considered published until the branch is approved and merged.

- **Executive overview:** current-cycle responsibility and onboarding KPIs, exceptions and recent activity.
- **Responsibility library:** create, assign, submit evidence, approve/reject independently, block/resolve, rollover eligible records without overwriting prior cycles. The demo uses synthetic reviewer names rather than real authentication.
- **Release management:** release plan, activity owners, dependency validation, UAT/rollback/communications checkpoints, linked verified responsibilities and independent go/no-go.
- **Client onboarding:** 15 fictional organizations, sequential evidence-backed milestone criteria, blockers, target dates, next reminder and history.
- **Relationship management:** record interactions, separate dated commitments, escalations and closure, reassign owner with transfer of open actions, and accept/return activated-client handoff.
- **Workflow automation center:** manually execute rollover, weekly reminder preview, exception scan, release readiness scan and KPI report; execution history includes results.
- **AI assistant:** ten workflow-specific Claude/Gemini manual-transfer prompts, exact-source validation, individual approval/rejection, explicit BA register application and optional one-time responsibility creation. No live provider connection.
- **Communication center:** deterministic preview messages, dates, recipients, owners and duplicate prevention. No messages are sent.
- **Reporting and audit:** cross-register counts and exceptions, source-labeled audit, responsibility distribution and CSV exports.
- **Task & case / AI studio:** the original working GitHub version, including guided request routing, daily task tracker, Claude/Gemini prompt generation and response validation, explicit approval, analytics and reports. Its existing local data is retained separately.

## Business context

Two illustrative use cases address dispersed semiannual responsibility spreadsheets and manual follow-up for approximately 10–20 clients. Five functional labels (Client Support, Manager Task Cases, Digital, Disputes / Arbitrators, Relationship Group) represent possible business areas; the organization of four departments remains an interview/discovery question.

## Architecture
```mermaid
flowchart TD
    UI[Enterprise browser portal] --> E[Enterprise business rules]
    E --> B[Existing business rules]
    UI --> R[Release readiness rules]
    UI --> P[Read-only portfolio report]
    P --> LS2
    P --> LS
    UI --> LS[(Local synthetic store)]
    OPS[Original case and AI studio] --> W[Workflow + core modules]
    W --> LS2[(Existing local register)]
    GS[Private Apps Script companion] --> EG[Shared Enterprise.gs rules]
    EG --> SH[(Dedicated Google Sheets)]
    TG[Weekly time trigger] --> GS
    GS --> LOG[Preview log, never client mail]
```

The two browser workspaces share navigation and visual identity; their existing local storage registers are intentionally kept distinct to avoid losing existing data. The Reporting page now reads both saved registers without modifying the original studio or claiming deduplicated totals. Open the original studio once if its saved register is unavailable. A common transactional datastore remains on the backlog. The Workspace pilot provides a smaller compatible task/onboarding/relationship view and server-side actions, not full browser parity.

## Automated workflow rules
| Workflow | Trigger | Output |
|---|---|---|
| Semiannual rollover | Authorized simulated operator initiates next cycle | New record IDs; historical evidence remains unchanged; duplicates and nonrecurring items skipped |
| Weekly preview | Manual run or configured private weekly trigger | Eligible active clients, outstanding criteria, preview log, next date +7 days |
| Review | Owner submission followed by designated separate reviewer | Approval, rejection or documented rework |
| Onboarding progression | Coordinator confirms stage checklist and evidence | Next stage and preserved milestone history |
| Exception scan | Manual run; proposed daily schedule | Overdue, blockers, missing owner, pending approvals, follow-ups |
| Release readiness | Manual run and submission gate | Evidence-backed dependencies, required checkpoints, go/no-go decision and exception history |
| Management report | Manual run; proposed weekly schedule | Cross-register calculated KPI snapshot and execution log |

## 10–15 minute interview demo

1. Show overview, explain source problems and synthetic sample records.
2. Create a responsibility with separate owner and reviewer; submit evidence. Try approval as the owner, show rejection, then approve as designated reviewer.
3. Rollover and show prior cycle; select the source again and rerun to demonstrate duplicate suppression.
4. Open client onboarding; advance one criterion-complete client; block and resolve another.
5. Run preview reminders, inspect communication center, execute again to show zero eligible.
6. Open Release management; resolve the sample UAT blocker, complete UAT, rollback and communication checkpoints, submit readiness, approve as the independent reviewer, and record the synthetic release.
7. Record a fictional relationship interaction; inspect the cross-register report and audit after opening the operations studio.
8. Open Task & case / AI studio, demonstrate guided lifecycle and safe AI proposal approval.
9. Discuss Apps Script companion, limitations, SOP, UAT and next steps. Do not imply live Workspace execution unless actually verified.

## Google Workspace setup

See [apps-script/README.md](apps-script/README.md). Apps Script requires a new dedicated synthetic spreadsheet, a private deployment, owner identity, and explicit authorization. The weekly trigger only produces previews. Optional test-only mail is a separate module disabled by default; no test email was sent. The original manual CSV bridge is retained at `google-sheets/Code.gs`.

## Reproducible testing

`node --test tests/*.test.js` — 94 tests passed in this candidate's local verification: all 82 v6 checks plus 10 relationship rule/report checks, one UI handler check and one mock Workspace adapter check.

For browser UAT: install Playwright and Chromium using your authorized local development environment, then run `node tests/browser-uat.cjs` (set CHROMIUM_PATH if necessary). This script has not completed in the build environment because its Chromium executable is missing. Mock service tests are **not** live Google Workspace tests. See [verification results](docs/verification.md).

## Repository structure
- `index.html`, `portal.css`, `portal.js`: extended enterprise browser portal
- `enterprise.js`, `business.js`, `release.js`: deterministic enterprise rules
- `portfolio-report.js`: read-only cross-register reporting
- `ai-ba.js`: manual-transfer BA prompts, validation, decision and application rules
- `operations.html`, `app.js`, `case-ui.js`, `workflow.js`, `core.js`, `demo.js`, `styles.css`: preserved original GitHub studio
- `apps-script/`: private Sheets pilot and separate optional test email module
- `google-sheets/`: legacy CSV tracker
- `tests/`: original, recovered, extended, mocked adapter, UI smoke and browser UAT
- `docs/`: recovered SOP, source assessment, requirements register, verification and legacy documentation

## Business analysis and implementation
- [Source assessment and prioritized backlog](docs/gap-assessment.md)
- [Requirements traceability and UAT](docs/requirements-traceability.md)
- [Enterprise SOP — version 2.0](docs/SOP.md) (candidate v7; proposed pilot procedure)
- [25-document business analysis package](docs/ba/README.md) — charter, requirements, traceability, process maps, UAT, implementation, training, KPI and sign-off templates
- [Existing business analysis](docs/business-analysis.md)
- [Relationship management and handoff procedure](docs/relationship-management.md)
- [AI-assisted business analysis and control procedure](docs/ai-business-analysis.md)
- [Release procedure and decision gates](docs/release-management.md)
- [Cross-register reporting and KPI definitions](docs/portfolio-reporting.md)
- [Original case demo walkthrough](docs/demo-walkthrough.md)
- [Verification and release gates](docs/verification.md)

The operating assumptions, KPI formulas, interview questions, acceptance criteria and production gates are illustrative. No stakeholder interviews, real activation rates, enterprise deployment, or measured cost savings are claimed.

## Known limitations
Browser local persistence is single-user and editable. Mock tests do not verify server deployment, access scopes, scheduling, real email, response time or UI layout. Separate App Script portal still has reduced UI parity. Synthetic owner name checks are not proof of real segregation of duties; production requires authenticated roles, immutable audit, transaction safety, retry and incident handling, spreadsheet permissions, backup/restore and actual UAT. No direct AI-provider integration exists. Release management, cross-register reporting and the AI workbench are browser-candidate features; they have not yet been ported to the private Workspace pilot. Common transactional IDs, bulk migration, provider evaluation and real access controls remain future work. The project owner will prepare the live demonstration and interview presentation separately.
