# Risk and issue register

**TaskFlow AI | Keya Dhanani | Candidate v6 | 18 December 2026**

Status: portfolio working draft; fictional stakeholders and data. Real business approval is not claimed.

| ID | Type | Risk / issue | Impact | Mitigation / owner | Status |
|---|---|---|---|---|---|
| RI-01 | Issue | Chromium executable absent | Real browser UAT blocked | BA/dev: install authorized browser and run tests | Open |
| RI-02 | Risk | Shared browser/Sheets identities not authenticated roles | Separation-of-duties bypass | technology risk: SSO + RBAC; private pilot only | Open |
| RI-03 | Risk | Local state editable, separate stores | Audit not durable; double counting | source label; transaction design and common IDs | Open |
| RI-04 | Risk | AI valid quote misrepresents source | incorrect requirement | human accuracy attestation, no auto-change | Mitigated prototype |
| RI-05 | Risk | Client mail accidental | privacy breach | preview only; optional approved mailbox separated | Mitigated prototype |
| RI-06 | Issue | Actual trigger/Sheet not executed | unverified operations | owner authorizes private pilot, captures run evidence | Open |
| RI-07 | Risk | Cross-tab write partially fails | inconsistent data | lock + revision, restore/reconcile plan | Open production |
| RI-08 | Risk | Stakeholder rules unvalidated | wrong process | sponsor confirm area names, checklists and SLA | Open |
| RI-09 | Risk | No baseline observations | unsupported benefits | measure time samples pre/post | Open |

For each update record date, owner, likelihood, severity, mitigation due, evidence, decision and sign-off. Severity/likelihood to be assigned by actual stakeholders.
