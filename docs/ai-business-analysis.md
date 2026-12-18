# AI-assisted business analysis — controlled manual transfer
Owner: Keya Dhanani | Candidate v6 | 18 December 2026

## Purpose and bounds
The workbench converts fictional source material into structured candidate BA records for human review. Claude and Gemini are provider choices used to label and construct prompts; no API calls, identity verification, external inference, or provider benchmarking are implemented. A pasted response can be created manually and may be falsely attributed to a model, so the provider label is a user selection, not authenticated provenance. Original operations studio model-comparison and task-update features remain preserved.

## Workflow
```mermaid
flowchart TD
 A[Synthetic source and model choice] --> B[Generate structured prompt]
 B --> C[Human transfers prompt and response]
 C --> D{Strict schema and exact quote valid?}
 D -- No --> E[Reject import and log validation error]
 D -- Yes --> F[Pending review]
 F --> G{Human decision with rationale}
 G -- Reject --> H[Rejected and retained]
 G -- Approve --> I[Approved but not applied]
 I --> J[Explicit application to BA register]
 J --> K{Task extraction artifact?}
 K -- No --> L[Export structured BA record]
 K -- Yes --> M[Optional separately confirmed responsibility creation]
```

## Source workflow catalogue
| Workflow | Required structured fields | Intended artifact |
|---|---|---|
| Task extraction | action, proposedOwner, proposedDue, completionCriteria | Action item |
| Stakeholder interview summary | finding, stakeholderNeed, openQuestion | Discovery finding |
| Requirements discovery | requirement, type (Functional / Nonfunctional), businessRationale, validationQuestion | Candidate requirement |
| User stories | persona, need, benefit, acceptanceCriteria | Story backlog candidate |
| Acceptance criteria | given, when, then, negativeScenario | Draft acceptance scenario |
| Process improvement | currentState, proposedChange, expectedBenefit, risk | Improvement recommendation |
| Client communication | subject, body, followUp | Draft text, never email |
| Operational exceptions | exception, impact, recommendedAction, escalation | Exception analysis |
| Management update | statusSummary, risk, decisionNeeded, nextStep | Draft status update |
| Process documentation | role, procedure, decisionPoint, requiredEvidence | Draft SOP step |

All workflows also require title and exact consecutive source quote for each item, plus summary and openQuestions at response level. Unknown data must stay unconfirmed. No model-generated status, record IDs, update commands or extra fields are accepted.

## Operating procedure
1. Select AI assistant → New analysis session. Choose workflow and provider; enter a source title and synthetic notes. Source is retained unchanged in the session.
2. Open session, select the structured prompt to copy; manually transfer to the chosen external model. Do not use real confidential notes or credentials.
3. Paste the returned JSON. A malformed, unsupported, duplicate-title, oversized, or unsupported-evidence response is rejected and logged. Once imported, a session cannot be overwritten: create another session for revisions.
4. Inspect each proposal against the source. A matching quote proves presence in source, not correctness of a generated interpretation. Review all assumptions and draft content. Approve with reviewer name, rationale and explicit confirmation, or reject with rationale.
5. Approved items do not change records automatically. Use Apply to BA register with operator and rationale; only Applied items enter the exportable register. Identical normalized titles from the same normalized source and workflow cannot be applied twice. Semantic near-duplicates still require a human check.
6. Task extraction items optionally permit Create responsibility. Enter confirmed business area, owner, independent reviewer, due date, description, priority, recurring selection. Existing task rules build a new Pending responsibility in the latest stored cycle. The task has a BA artifact reference; the artifact stores its linked ID. Duplicate linking is blocked. No existing operational record is overwritten.
7. Inspect audit events and export the BA register as CSV. The export contains applied artifact fields, exact quote, human reviewer, operator and optional task ID. Retain any rejected proposals in the original session.

## Control and test evidence
| ID | Control | Verification |
|---|---|---|
| AI-01 | Ten workflow-specific prompts and required JSON keys | Pure test profiles x providers |
| AI-02 | Schema limits, exact quote, duplicate title and requirements type | Pure tests and invalid import DOM test |
| AI-03 | No auto-update; clear pending/approved/rejected/applied states | Pure tests and DOM handler |
| AI-04 | Human review acknowledgement, actor, rationale; separate Apply | Pure tests and UI handler |
| AI-05 | Idempotent application by source/title/workflow and one linked responsibility | Pure tests and UI handler |
| AI-06 | Traceable metadata and application audit | Pure tests and local storage DOM handler |
| AI-07 | Communication is draft only; no real transmission | Pure tests, architecture review |

Important limitations: exact quotes do not prove a claim; local storage and synthetic identities are editable; no authenticated permissions or source redaction engine; data is limited to fictional notes by policy, not a complete detector. Browser UAT, external model quality benchmarking and production privacy/security review remain open. The v6 AI workbench is not ported to Apps Script.
