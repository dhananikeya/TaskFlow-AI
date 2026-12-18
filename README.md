# TaskFlow AI — Enterprise Business Process Automation

**Project owner:** Keya Dhanani · Independent portfolio prototype · Synthetic data only

TaskFlow AI demonstrates how an internal solutions team can analyze operational inefficiencies, translate requirements into business rules, build workflows, and validate a working solution. This is an enterprise portfolio candidate, not production software or an employer-affiliated project.

## Start the demonstration

Open `index.html` in a modern browser or run `python -m http.server 8000` from the repository root and visit http://localhost:8000. No credentials, paid services or dependencies are required for the browser demo. The existing published GitHub Pages version is at https://dhananikeya.github.io/TaskFlow-AI/; this candidate is not considered published until the branch is approved and merged.

- **Executive overview:** current-cycle responsibility and onboarding KPIs, exceptions and recent activity.
- **Responsibility library:** create, assign, submit evidence, approve/reject independently, block/resolve, rollover eligible records without overwriting prior cycles. The demo uses synthetic reviewer names rather than real authentication.
- **Client onboarding:** 15 fictional organizations, sequential evidence-backed milestone criteria, blockers, target dates, next reminder and history.
- **Relationship management:** record interactions, concerns, escalations, handoff notes and follow-up commitments.
- **Workflow automation center:** manually execute rollover, weekly reminder preview, exception scan and KPI report; execution history includes results.
- **Communication center:** deterministic preview messages, dates, recipients, owners and duplicate prevention. No messages are sent.
- **Reporting and audit:** responsibility distribution, calculated completion/exception metrics, exportable local state.
- **Task & case / AI studio:** the original working GitHub version, including guided request routing, daily task tracker, Claude/Gemini prompt generation and response validation, explicit approval, analytics and reports. Its existing local data is retained separately.

## Business context

Two illustrative use cases address dispersed semiannual responsibility spreadsheets and manual follow-up for approximately 10–20 clients. Five functional labels (Client Support, Manager Task Cases, Digital, Disputes / Arbitrators, Relationship Group) represent possible business areas; the organization of four departments remains an interview/discovery question.

## Architecture
```mermaid
flowchart TD
    UI[Enterprise browser portal] --> E[Enterprise business rules]
    E --> B[Existing business rules]
    UI --> LS[(Local synthetic store)]
    OPS[Original case and AI studio] --> W[Workflow + core modules]
    W --> LS2[(Existing local register)]
    GS[Private Apps Script companion] --> EG[Shared Enterprise.gs rules]
    EG --> SH[(Dedicated Google Sheets)]
    TG[Weekly time trigger] --> GS
    GS --> LOG[Preview log, never client mail]
```

The two browser workspaces share navigation and visual identity; their existing local storage registers are intentionally kept distinct to avoid losing existing data. Full unified cross-register reporting remains on the backlog. The Workspace pilot provides a smaller compatible task/onboarding view and server-side actions, not full browser parity.

## Automated workflow rules
| Workflow | Trigger | Output |
|---|---|---|
| Semiannual rollover | Authorized simulated operator initiates next cycle | New record IDs; historical evidence remains unchanged; duplicates and nonrecurring items skipped |
| Weekly preview | Manual run or configured private weekly trigger | Eligible active clients, outstanding criteria, preview log, next date +7 days |
| Review | Owner submission followed by designated separate reviewer | Approval, rejection or documented rework |
| Onboarding progression | Coordinator confirms stage checklist and evidence | Next stage and preserved milestone history |
| Exception scan | Manual run; proposed daily schedule | Overdue, blockers, missing owner, pending approvals, follow-ups |
| Management report | Manual run; proposed weekly schedule | Calculated KPI snapshot and execution log |

## 10–15 minute interview demo

1. Show overview, explain source problems and synthetic sample records.
2. Create a responsibility with separate owner and reviewer; submit evidence. Try approval as the owner, show rejection, then approve as designated reviewer.
3. Rollover and show prior cycle; select the source again and rerun to demonstrate duplicate suppression.
4. Open client onboarding; advance one criterion-complete client; block and resolve another.
5. Run preview reminders, inspect communication center, execute again to show zero eligible.
6. Record a fictional relationship interaction with follow-up date; inspect reporting and audit.
7. Open Task & case / AI studio, demonstrate guided lifecycle and safe AI proposal approval.
8. Discuss Apps Script companion, limitations, SOP, UAT and next steps. Do not imply live Workspace execution unless actually verified.

## Google Workspace setup

See [apps-script/README.md](apps-script/README.md). Apps Script requires a new dedicated synthetic spreadsheet, a private deployment, owner identity, and explicit authorization. The weekly trigger only produces previews. Optional test-only mail is a separate module disabled by default; no test email was sent. The original manual CSV bridge is retained at `google-sheets/Code.gs`.

## Reproducible testing

`node --test tests/*.test.js` — 50 tests passed in this candidate's local verification: 26 original GitHub, seven recovered prototype, 11 enterprise controls, three mock Workspace service tests, and three UI handler smoke tests.

For browser UAT: install Playwright and Chromium using your authorized local development environment, then run `node tests/browser-uat.cjs` (set CHROMIUM_PATH if necessary). This script has not completed in the build environment because its Chromium executable is missing. Mock service tests are **not** live Google Workspace tests. See [verification results](docs/verification.md).

## Repository structure
- `index.html`, `portal.css`, `portal.js`: extended enterprise browser portal
- `enterprise.js`, `business.js`: deterministic enterprise rules
- `operations.html`, `app.js`, `case-ui.js`, `workflow.js`, `core.js`, `demo.js`, `styles.css`: preserved original GitHub studio
- `apps-script/`: private Sheets pilot and separate optional test email module
- `google-sheets/`: legacy CSV tracker
- `tests/`: original, recovered, extended, mocked adapter, UI smoke and browser UAT
- `docs/`: recovered SOP, source assessment, requirements register, verification and legacy documentation

## Business analysis and implementation
- [Source assessment and prioritized backlog](docs/gap-assessment.md)
- [Requirements traceability and UAT](docs/requirements-traceability.md)
- [Recovered SOP — baseline](docs/SOP.md) (v1.0; superseded where this candidate adds controls)
- [Existing business analysis](docs/business-analysis.md)
- [Original case demo walkthrough](docs/demo-walkthrough.md)
- [Verification and release gates](docs/verification.md)

The operating assumptions, KPI formulas, interview questions, acceptance criteria and production gates are illustrative. No stakeholder interviews, real activation rates, enterprise deployment, or measured cost savings are claimed.

## Known limitations
Browser local persistence is single-user and editable. Mock tests do not verify server deployment, access scopes, scheduling, real email, response time or UI layout. Separate App Script portal still has reduced UI parity. Synthetic owner name checks are not proof of real segregation of duties; production requires authenticated roles, immutable audit, transaction safety, retry and incident handling, spreadsheet permissions, backup/restore and actual UAT. No direct AI-provider integration exists. Release readiness/dependency management and bulk migration are future work.
