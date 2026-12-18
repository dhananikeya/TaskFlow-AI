# Future-state process maps

**TaskFlow AI | Keya Dhanani | Candidate v6 | 18 December 2026**

Status: portfolio working draft; fictional stakeholders and data. Real business approval is not claimed.

```mermaid
flowchart TD
 A[Create / assign responsibility] --> B[Owner submits evidence]
 B --> C{Independent reviewer accepts?}
 C -- No --> D[Rework or resolve blocker]
 D --> B
 C -- Yes --> E[Verified]
 E --> F[Cycle close]
 F --> G[Carry recurring rows with new IDs; preserve history]
```

```mermaid
flowchart TD
 A[Intake] --> B[Documentation]
 B --> C[Configuration]
 C --> D[Validation]
 D --> E[Activated]
 B --> F{Due preview and active?}
 C --> F
 D --> F
 F -- Yes --> G[Generate preview; log; date +7]
 F -- No --> H[Skip or log exception]
```

Every transition requires evidence and checklist; block must resolve first; activated clients excluded from preview. Release and AI decision maps: [release procedure](../release-management.md), [AI workbench](../ai-business-analysis.md). Pilot boundaries: no actual messages, local synthetic identities, scheduled execution unverified.
