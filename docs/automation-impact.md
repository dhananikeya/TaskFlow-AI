# Workflow automation and operational impact

## Objective

Consolidate manual and recurring operational checks in one operator-facing console without changing the underlying controlled business processes. Record what actually ran and generated outputs, and model potential effort savings with transparent and editable assumptions.

## Workflow catalog

| Workflow | Scope and output | Repeat safety |
|---|---|---|
| Semiannual review generation | Creates assigned review cases for the chosen H1/H2 cycle | Stable cycle/workstream keys preserve existing cases |
| Review reminder scan | Creates local review reminder drafts | Same case/date/reason suppressed |
| Client follow-up scan | Creates local relationship and onboarding exception drafts | Same client/week/reason suppressed |
| Operational exception scan | Records current case, task, release and onboarding findings | Read-only source registers, new execution snapshot |
| Release readiness scan | Evaluates active release dependencies and evidence gates | Read-only source registers, no approval or deployment |

The operator runs every workflow manually. No real timer, automatic background job, email, production deployment or AI-provider execution occurs.

## Run controls and requirements

- Each run records unique run ID, workflow, applicable cycle parameters, local timestamp, result, checked count, generated count, findings, preserved-case count, local elapsed time and output details.
- Completed runs record outputs when eligible. Repeated generation and reminder scans produce a No changes outcome when no new outputs qualify. Read-only scans complete even if no findings.
- Invalid/unopened cycles and other rule violations record Failed with a message and no partial source-register writes.
- Direct review and onboarding run buttons delegate to the same shared execution engine and history.
- Run history and results are exportable as CSV. Run snapshots are included in the local activity log; no claims of tamper-proof storage.

## Impact methodology

The output volume is recorded, not estimated, and includes only completed generation and reminder runs captured after introduction of the shared console. The same run ID is counted once. Read-only diagnostic findings, failed/no-op runs and untracked historical outputs do not contribute modeled savings.

For workflow \(i\):

- Estimated manual minutes = recorded outputs × manual minutes per output.
- Estimated assisted minutes = recorded outputs × assisted minutes per output (including human review).
- Estimated net hours = (sum manual minutes − sum assisted minutes) / 60.
- Modeled labor value = net hours × assumed loaded hourly labor rate.
- Estimated net benefit = modeled labor value − incremental cost attributed to this activity period.
- Estimated ROI = net benefit / incremental cost × 100, unavailable when cost is zero.

Default example assumptions: 8 manual / 2 assisted minutes per review case; 4 manual / 1 assisted minutes per reminder draft; $40/hour illustrative loaded rate; $0 cost until entered. These are **not measured baselines**, employer policy, or monetary savings. Adjust them to reflect measured pilot effort and actual attributed cost. Negative modeled savings remain negative rather than being truncated to zero. Actual execution duration describes the local rule execution, not total human processing time.

## Acceptance and verification

84 Node tests passed, including 12 automation/impact tests verifying actual engine delegation, idempotency, read-only scans, no partial mutation on failed launch, duplicate-run handling, zero or negative modeled outcomes, and ROI validation. Static HTML bindings were checked. Browser UAT remains a separate verification step. The design assets are an explanatory architecture graphic, not a screenshot.

To validate manually: run an open review cycle twice; verify the second run does not generate duplicates. Run the exception scan and confirm no operational records are changed. Load fictional onboarding records and scan twice in one week. Inspect the execution log and impact model; change the baseline and period cost, confirm estimates recompute and export the model. Reload to check local persistence.

Production requirements include authenticated operators, server-side scheduling, transactional idempotency, immutable audit, approved notification providers, secrets management and a representative pilot measuring human effort and costs.
