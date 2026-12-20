# Client onboarding and relationship management

## Business purpose and source fit

Provide a centralized view of fictional client onboarding milestones and relationship commitments. The frozen public CFPB sample includes 133 complaints classified as opening an account; those real complaint records provide context for investigating friction. They do not provide actual client identities, verification results, activation dates or relationship information. The client register uses fictional organizations and metadata-only checklists; no real customer records, account details, identity documents or regulated decisions are stored.

## Proposed process

| Illustrative current problem | Prototype solution |
|---|---|
| New requests arrive without an accountable owner | Required client intake, owner, service, outcome and activation target |
| Checklist collection and verification are conflated | Separate document receipt/verification and recorded evidence/reference |
| Missing documents, holds and corrections are difficult to trace | Required rework/hold/resume notes and local lifecycle history |
| Early activation bypasses review | All checklists verified, independent reviewer name and separate activation |
| Relationship follow-up is managed manually | Logging contact schedules next follow-up in 7 calendar days |
| Missed targets and contacts require repetitive reminders | Manual weekly reminder scan with client/week/reason deduplication |
| Critical exceptions remain disconnected | Linked escalation case in the existing request work queue |

## Business rules and acceptance

| ID | Rule | Acceptance |
|---|---|---|
| ONB-01 | New fictional client requires owner, service, scope and valid target date | New record begins Intake; three checklists not received; first contact due in seven calendar days |
| ONB-02 | Document collection is separate from verification | Receipt only in Documentation; all required items received before Verification |
| ONB-03 | Verification requires evidence and actor | Only received items can be verified; documented rework returns to Documentation |
| ONB-04 | Approval and activation are distinct | All items verified; independent entered name differs from the relationship owner; explicit activation decision |
| ONB-05 | Return for rework invalidates approval | All checklist items require rework and re-verification before re-approval |
| ONB-06 | Holds and resumption are controlled | Hold reason and resolution notes required; resume restores prior stage |
| ONB-07 | Weekly relationship management continues after activation | Record contact with actor and notes; next due seven days from contact |
| ONB-08 | Weekly scan is deterministic | Drafts generated for missing checklists in relevant stages, hold, overdue targets, and due contacts; Monday-based week; same client/week/reason suppressed |
| ONB-09 | Escalation integrates the existing work queue | Only open held or overdue clients eligible; stable escalation ID prevents duplicates; original client status stays independent |
| ONB-10 | Source integrity and privacy | CFPB sample remains unchanged; fictional checklist metadata only, no regulated identity checks or real customer communications |

## Manual UAT

1. Open Client onboarding and select **Load sample clients**. Confirm only three fictional examples are loaded and a repeated attempt does not duplicate them.
2. Inspect the held client, resume with a note, receive missing checklist items and verify them. Attempt to submit for approval prematurely; the rule must reject it.
3. Try owner self-approval; it must fail. Record independent review and activate. Confirm the original public CFPB data is unchanged.
4. Open the held/overdue example and create an escalation. Confirm the linked request appears in the work queue and repeats open the existing escalation.
5. Run the weekly reminder scan twice; no duplicate client/week/reason drafts appear. Record a contact for an activated client and verify the next contact due seven days later.
6. Inspect control center and copy the stakeholder report; confirm onboarding summary and active risks are present. Reload to check local persistence.

## Verification and limitations

At the onboarding iteration, 72 automated Node tests passed; the December 20, 2026 full suite passed 123 tests, including 15 onboarding tests for validation, stages, receipt/verification/rework, independent approval, holds, activation, relationship scheduling, weekly reminders and linked escalations. Static UI binding checks passed. End-to-end browser UAT remains separate.

The workflow runs on demand in local browser storage. The checklist items are illustrative, not KYC or compliance requirements. Reviewer names are not authenticated identities. No real documents, consumer PII, account credentials, actual activation, email delivery or external notifications are involved. Production would require approved eligibility and document policies, encrypted data handling, authenticated role separation, secure document and consent management, authorized communications, immutable audit history, escalation SLAs and a secure transactional backend.
