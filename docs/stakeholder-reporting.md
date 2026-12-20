# Stakeholder reporting — requirements and acceptance criteria

## Business objective

Enable an operations lead to review accountable work and exceptions in one place, identify decisions and follow-ups, and distribute a reproducible point-in-time briefing without manually reconciling separate trackers.

## Delivered requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| SR-01 | Current executive snapshot | A dated view combines current request, task, release and onboarding registers. |
| SR-02 | Distinguish record and finding counts | One record with multiple exceptions increments findings individually but counts once as an affected record. |
| SR-03 | Prioritized action register | Existing overdue, blocked, hold and missing dependency conditions are flagged for escalation; remaining findings for follow-up. This is illustrative triage, not an authenticated approval or enterprise SLA severity policy. |
| SR-04 | Workstream filtering | Area and priority filters intersect; the export reflects only visible findings. |
| SR-05 | Reproducible stakeholder brief | Complete text includes as-of date, counts, actionable findings and all-time automation history. |
| SR-06 | Safe export | CSV quotes content and prefixes formula-like values; no external data transmission. |
| SR-07 | No artificial outcomes | Empty registers show zero; closure performance remains unavailable when no dated closures exist. |

## Metric definitions and scope

- Active work is the sum of open requests, unfinished daily tasks, unreleased release plans and clients not activated. Linked records can represent overlapping business activities.
- Findings are the individual outputs of existing operational controls; affected records are distinct register/ID pairs. Escalation records are distinct register/ID pairs with at least one escalation condition.
- Client relationship follow-up can occur after activation; an activated client with a follow-up finding is not counted as active onboarding.
- Request lifecycle and performance use the existing dated closure metrics. Automation counts reflect deduplicated recorded runs, not a selected date range.
- The public complaint dataset remains separate; no consumer data is incorporated into the internal executive brief.
- Outputs represent current browser-local synthetic data, not historical trends or realized business value. No notifications or reports are automatically sent.

## Acceptance walkthrough

1. Open **Stakeholder report** in a fresh browser workspace. The default seeded records contain 4 open requests and 5 open tasks; the briefing displays 9 active register records, 5 current findings spanning 3 affected records, and 2 escalation records.
2. Set workstream to Daily tasks. Two findings relate to the blocked overdue task. Selecting Follow up should show no findings for the baseline dataset; export is disabled.
3. Restore all filters and download CSV. Verify the 5 finding rows plus header, with record IDs, accountable owner, date, condition and recommended action.
4. Copy/download the full executive brief. It remains unfiltered and explicitly labels synthetic scope and all-time automation activity.
5. Change a task status or run a workflow, then revisit the report. Current register totals and recorded automation counts should reflect the updated state.

## Verification

The automated suite includes eight reporting tests covering empty data, distinct affected counts, non-mutating snapshots, completed records, filter intersection, CSV safety, activated-client follow-ups, release dependency risks, and deduplicated automation history. The full suite passed 123 tests on December 20, 2026, including the eight reporting tests. Browser acceptance checks are separate from automated rule verification.

Live browser verification (December 19, 2026): baseline counts matched; Daily tasks filter showed 2 of 5; adding Follow up showed 0 of 5 and disabled the export; restoring filters showed 5 of 5. CSV download contained the expected header and five findings. The direct clipboard transfer was not independently verified.
