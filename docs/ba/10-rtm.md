# Requirements traceability matrix

**TaskFlow AI | Keya Dhanani | Candidate v7 | 18 December 2026**

Status: portfolio working draft; fictional stakeholders and data. Real business approval is not claimed.

| Business requirement | Functional IDs | Implementation | Local evidence / remaining gate |
|---|---|---|---|
| BR-01 | T-01,T-04 | enterprise.js; portal.js | enterprise, business and handler tests / browser UAT |
| BR-02 | T-02,T-03 | enterprise.js taskAction | independent review tests / authenticated roles |
| BR-03 | R-01–07 | release.js | release.test.js / real browser and Workspace parity |
| BR-04 | C-01–03 | enterprise.js; business.js | enterprise/business tests / actual client criteria confirm |
| BR-05 | C-04 | reminderPreview; Code.gs | preview/duplicate and mocked trigger / authorized actual run |
| BR-06 | C-05–09 | enterprise.js interaction/relationshipAction | relationship.test.js and mock adapter / actual browser and Workspace UAT |
| BR-07 | P-01–03 | portfolio-report.js | portfolio-report.test.js / export and reload UAT |
| BR-08 | AI-01–07 | ai-ba.js and portal.js | ai-ba.test.js and handler / external evaluation |
| BR-09 | X-04 | Apps Script adapter | apps-script.test.js / Workspace authorization |
| BR-10 | X-05 | portal.js; docs | UI harness; manual UAT pending |

Full criteria and verification filenames: [RTM details](../requirements-traceability.md). Version-level sign-off blank until acceptance.
