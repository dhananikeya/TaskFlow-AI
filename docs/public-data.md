# Public case data — provenance, suitability and controls

## Source and suitability

- Publisher: U.S. Consumer Financial Protection Bureau (CFPB).
- Dataset: [Consumer Complaint Database](https://www.consumerfinance.gov/data-research/consumer-complaints/). The source expressly permits free use, analysis and building on published complaint data.
- [Field definitions](https://www.consumerfinance.gov/complaint/data-use/) and [API documentation](https://cfpb.github.io/api/ccdb/fields.html).
- Scope: checking or savings account complaints received October 1–7, 2026; snapshot retrieved December 19, 2026. This is a complete bounded extract as returned by the API at retrieval, not a representative random sample.
- Rationale: Financial-services teams need to receive cases, classify the issue, route work, track response status and timeliness. The public data directly supports those concepts. Opening-account issues also illustrate onboarding friction, but the records are complaints, not an actual customer onboarding pipeline.
- Excluded: complaint narratives, ZIP codes, states, demographic tags, personal details, consent and any unrelated fields. Receiving company is a published organization attribute, not an internal team or performance ranking.

## Verified extraction

The extraction queried each date separately for the chosen product with a 1,000-record limit, checked the API total was exact and matched the returned count, checked no failed shards or timeout, validated product/date bounds and required unique complaint IDs. The original query links, per-day counts and retrieval metadata are bundled with the snapshot in `data/cfpb-checking-2026-10-01_to_07.js`. The data is losslessly packed by column for compact storage; no consumer narratives are embedded.

| Date received | Records |
|---|---:|
| 2026-10-01 | 338 |
| 2026-10-02 | 307 |
| 2026-10-03 | 178 |
| 2026-10-04 | 115 |
| 2026-10-05 | 260 |
| 2026-10-06 | 348 |
| 2026-10-07 | 327 |
| Total | 1,873 |

## Field mapping

| Source field | Usage | Interpretation |
|---|---|---|
| complaint_id | Public reference ID and duplicate protection for copied exercises | External record ID |
| date_received | Received date, bounded period | CFPB intake date, not TaskFlow creation date |
| date_sent_to_company | Forwarded date and intake-to-forwarding interval | Not resolution or closure date |
| product/sub_product | Financial product segments | Publisher's reported categories |
| issue/sub_issue | Case type, search, distribution | Reported complaint class |
| company | Receiving organization | Not a TaskFlow assignee |
| company_response | Historical response distribution | Source response category, not TaskFlow stage |
| timely | Reported response timeliness | Source Yes/No, not a calculated SLA |
| submitted_via | Submission channel | Source intake channel |

The source lacks internal work item owners, closure timestamps, approval history, evidence attachments, release plans and genuine onboarding milestones. Never fabricate these as public facts. Clicking **Create sandbox investigation** creates a new exercise dated today, with a synthetic five-calendar-day target and independent approval requirements. Its deterministic ID references the public record without changing it. All follow-up is hypothetical; no external messages are sent.

## Calculated metrics

- 1,873 records; 1,861 reported timely; 12 reported not timely; 99.4% timely among records with a Yes/No value.
- 1,128 classified as managing an account; 133 classified as opening an account.
- 2.4 calendar days mean intake-to-forwarding interval, using valid nonnegative received/forwarded date pairs; not resolution time.
- 1,485 closed with explanation; 259 closed with monetary relief; 107 closed with non-monetary relief; 20 in progress; 2 untimely response. These are source categories, not proof of adjudicated complaints.

Metrics recompute on the selected subset. The CFPB warns its database does not represent all consumer experiences. No company performance rankings are derived.

## Reproducibility and verification

The frozen source snapshot is versioned in Git for stable presentation and requires no API key or live API call in the browser. To regenerate the same date/product query later, run `python scripts/fetch_cfpb_snapshot.py` with network access. Historical records can be revised by the publisher; verify counts and review differences before publishing, and update snapshot-specific assertions if appropriate.

44 Node tests pass, including eight new tests for dataset scope, uniqueness, privacy-field exclusion, metrics, filtering, safe export, separate exercise creation and duplicate protection. Browser verification remains separate from rule tests.
