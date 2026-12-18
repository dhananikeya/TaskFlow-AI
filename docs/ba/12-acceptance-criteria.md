# Acceptance criteria catalogue

**TaskFlow AI | Keya Dhanani | Candidate v6 | 18 December 2026**

Status: portfolio working draft; fictional stakeholders and data. Real business approval is not claimed.

| Criterion | Given | When | Then |
|---|---|---|---|
| AC-T2 | task owner submitted evidence | same owner attempts approval | reject and preserve review state |
| AC-T4 | eligible prior cycle and existing target IDs | cycle rollover twice | first creates eligible unique new IDs, repeat creates zero; prior evidence untouched |
| AC-R2 | release task A then B depends on A | edit A to depend on B | circular graph rejected |
| AC-R5 | required checkpoint incomplete | submit readiness | reject |
| AC-R6 | all evidenced activities and independent reviewer | approve then record release | released with history; owner cannot approve |
| AC-C2 | incomplete or blocked stage | advance | reject; resolve with note and complete criteria to progress |
| AC-C4 | due active client, activated client and existing log key | run preview twice | only eligible messages, no actual mail, next date +7; no duplicates |
| AC-P1 | absent or corrupt original register | load report | coverage gap visible, enterprise counts remain |
| AC-AI2 | fabricated or malformed response | paste | reject with reason and log; no operational changes |
| AC-AI5 | valid grounded item approved | apply separately | artifact enters BA register, duplicate apply refused |
| AC-AI6 | applied task extraction | confirm required responsibility fields | new Pending record once, reference retained |
| AC-X4 | stale revision | mutate Sheets pilot | reject; reload |

Browser and Workspace execution not yet verified; see test cases and RTM.
