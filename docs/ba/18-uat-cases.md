# UAT test cases and execution record

**TaskFlow AI | Keya Dhanani | Candidate v7 | 18 December 2026**

Status: portfolio working draft; fictional stakeholders and data. Real business approval is not claimed.

Actual browser/Workspace results below are **not executed**. Local automated evidence is separate in [verification](../verification.md).

| UAT | Steps | Expected | Actual | Status |
|---|---|---|---|---|
| U01 | create task; omit required owner; submit evidence; attempt self-review; approve as reviewer | valid task persists; invalid actions rejected | — | Not executed browser |
| U02 | roll cycle twice; revisit prior cycle | unique new IDs, evidence reset and history untouched | — | Not executed browser |
| U03 | create release, circular edit, try premature submit, complete all gates, approve and record | reject invalid graph/readiness; independent go | — | Not executed browser |
| U04 | create synthetic client; invalid email; block; advance; resolve; complete criteria | stage gates and evidence; activation excludes preview | — | Not executed browser |
| U05 | preview twice, inspect dates/log | due active only; next +7; no duplicate | — | Not executed browser |
| U06 | record two follow-ups, wrong-actor interaction, escalate/resolve, close, transfer open actions, submit/accept handoff | due flags, invalid actor rejected, closed owners preserved, activated-only handoff | — | Not executed browser |
| U07 | open original studio then report; export CSV/reload | distinct scoped counts, flags, persistence and export | — | Not executed browser |
| U08 | generate AI prompt; paste unsupported quote; valid JSON; approve/apply; create task once | rejected invalid; audit; explicit approval, no duplicate task | — | Not executed browser |
| U09 | desktop 1440px, phone 390px, keyboard and validation | readable, no unintended overflow; meaningful controls | — | Blocked Chromium |
| U10 | private Sheet initialize; validate revision conflicts and typed histories | owner allowed, stale revision refused, round trip | — | Authorization required |
| U11 | install weekly trigger; observe execution; remove | preview-only log, no real send | — | Authorization required |
| U12 | optionally enable approved test recipient after explicit consent | one approved test message only | — | Not authorized / not executed |

Execution record per case: version ___; tester ___; timestamp ___; environment ___; actual ___; status ___; evidence ___; defect ___; retest ___.
