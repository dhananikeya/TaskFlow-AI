# Private Google Workspace pilot
Status: code supplied and in-memory adapter tests passed; not deployed to a real Google account.

1. Create a **new, blank, dedicated** Google Sheet. Do not import real client data. This candidate changes the prior pilot's sheet schema to record ID + JSON so arrays, milestone histories and booleans survive round trips. Do not install over an existing workbook.
2. Extensions → Apps Script. Copy Code.gs, Business.gs, Enterprise.gs and Portal.html as separate files. Set project timezone UTC and use V8.
3. Save, reload the Sheet and choose TaskFlow Business → Initialize demo. Authorize only if appropriate. Initialization uses the active account as the pilot owner; absence of identity fails closed. Five tabs: Responsibilities, Clients, Communication Log, Activity, Automation Runs.
4. Deploy → New deployment → Web app, execute as yourself, restrict access to yourself. Use only this private synthetic test environment. The portal has a smaller task/onboarding/relationship UI than the browser demo.
5. Confirm 24 responsibilities and 15 clients; submit evidence as owner, approve with a distinct designated reviewer, reject invalid review, execute rollover and inspect historical rows.
5a. In Relationship management, add two distinct follow-ups, escalate/resolve, complete with evidence, transfer open commitments to a new manager, and submit/accept an activated client handoff. Confirm nested client JSON history persists and old actor cannot complete after reassignment. These controls passed the mock adapter only; actual cloud UAT pending.
6. Preview weekly reminders and rerun immediately. Expect 12 previews on a fresh seed and then zero, with dates advanced seven calendar days. No messages leave the application.
7. Install weekly trigger from the Sheet menu; verify one Monday 09:00 UTC trigger, execution log and preview-only behavior. Remove when finished. The time-driven trigger is approximate and not an exact minute scheduler.
8. Stale revisions are rejected; reload from Sheets. Direct Sheet edits bypass business logic, so keep the workbook owner-only. Cross-tab writes use a script lock but are not transactional; back up and reconcile on partial write. No immutable audit or actual multi-user RBAC.
9. OPTIONAL test email: only after explicit owner authorization, add optional/TestEmail.gs. In script properties set ENABLE_TEST_EMAIL=true and APPROVED_TEST_RECIPIENT to a single explicitly approved test mailbox. Add sendApprovedTestEmail to the private spreadsheet menu; click it and type SEND TEST when you intend one controlled test. The method never uses a client address, is not called by any trigger, and claims a daily key before invocation to avoid retrying uncertain delivery. Disable ENABLE_TEST_EMAIL and remove the optional module after use. No email has been sent or verified in this project.
10. Record actual results and screenshots in UAT. Private deployment, identity availability, trigger invocation, permissions, Sheet round-trip and optional test mail remain unverified. Mock tests in tests/apps-script.test.js use in-memory services only.

## Rollback
Remove the weekly trigger, disable test email, preserve log and spreadsheet snapshot, unregister the private deployment if necessary, restore only from an approved known-good dedicated test spreadsheet. Do not blindly retry a partial write or uncertain email attempt.
