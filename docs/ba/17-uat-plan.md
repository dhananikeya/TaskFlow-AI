# UAT test plan

**TaskFlow AI | Keya Dhanani | Candidate v7 | 18 December 2026**

Status: portfolio working draft; fictional stakeholders and data. Real business approval is not claimed.

## Objective and entry
Validate actual browser operation and private Workspace pilot against BRD/FRD/RTM using fictional seed (24 responsibilities and 15 clients as of initialization), isolated storage and test account. Baseline local tests: 94 pass; browser launch previously blocked; Google authorization required.

- Roles: process owner approves; BA/dev facilitates; coordinator, task reviewer and relationship lead execute; tech/risk verifies private access.
- Environments: modern desktop/mobile browser; dedicated new Sheet and owner-only Apps Script deployment. Never use real clients; optional test email only explicitly authorized.
- Test data: synthetic notes, named independent reviewer, blocked release, due and activated clients, invalid JSON, duplicate IDs and stale revision.
- Entry: candidate version pinned, clean test state saved, scripts installed privately and authorized where appropriate, expected results agreed.
- Execute [UAT cases](18-uat-cases.md), capture actual result, timestamp, environment and screenshot/log (actual evidence only), attach defect ID if failed.
- Exit: mandatory scenarios pass, no open high-severity defects; business owner signs off; production security/retention/rollback remain separate gates.
- Stop: any unexpected real mail, data exposure, irreversible mutation or uncertain partial write. Preserve logs; disable triggers and escalate.
