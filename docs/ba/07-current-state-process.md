# Illustrative current-state process maps

**TaskFlow AI | Keya Dhanani | Candidate v6 | 18 December 2026**

Status: portfolio working draft; fictional stakeholders and data. Real business approval is not claimed.

These are scenario-based hypotheses, not observed company workflows. Validate with artifacts, walkthroughs and interview notes.

```mermaid
flowchart LR
 A[Review due twice yearly] --> B[Find distributed workbooks]
 B --> C[Manually reconcile rows and owners]
 C --> D[Email owners for evidence]
 D --> E{Missing or outdated info?}
 E -- Yes --> C
 E -- No --> F[Compile updates and reports]
```

```mermaid
flowchart LR
 A[Client added to intake list] --> B[Track docs in separate tools]
 B --> C[Coordinator manually checks due dates]
 C --> D[Write follow-up and update tracker]
 D --> E{Blocked?}
 E -- Yes --> C
 E -- No --> F[Configuration and validation]
 F --> G[Handoff]
```

Measure source tool count, handoffs, rework rate, time per follow-up, completeness and missed-date frequency. Source: project brief; actual workbooks, interviews and baseline TBD.
