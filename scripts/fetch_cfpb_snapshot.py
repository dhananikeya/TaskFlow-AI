# TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries.
"""Reproduce the bounded historical source extraction (API can be revised over time)."""
import concurrent.futures
import datetime
import json
import pathlib
import urllib.parse
import urllib.request

BASE = "https://www.consumerfinance.gov/data-research/consumer-complaints/search/api/v1/"
PRODUCT = "Checking or savings account"
DATES = [f"2026-10-{n:02d}" for n in range(1, 8)]
FIELDS = ["complaint_id","date_received","date_sent_to_company","product","sub_product","issue","sub_issue","company","company_response","timely","submitted_via"]

def fetch(date):
    query = urllib.parse.urlencode({"date_received_min": date, "date_received_max": date, "product": PRODUCT, "size": "1000", "sort": "created_date_asc", "no_aggs": "true", "no_highlight": "true"})
    url = BASE + "?" + query
    with urllib.request.urlopen(url, timeout=35) as response:
        result = json.load(response)
    hits = result["hits"]["hits"]
    total = result["hits"]["total"]
    if total["relation"] != "eq" or len(hits) != total["value"] or result.get("timed_out") or result.get("_shards", {}).get("failed", 0):
        raise RuntimeError(f"Incomplete day {date}; stop and verify pagination before persisting.")
    rows = []
    for hit in hits:
        source = hit["_source"]
        row = {key: source.get(key) for key in FIELDS}
        row["complaint_id"] = str(source.get("complaint_id") or hit["_id"])
        for key in ["date_received", "date_sent_to_company"]:
            if row[key]:
                row[key] = row[key][:10]
        if row["product"] != PRODUCT or row["date_received"] != date:
            raise RuntimeError("Unexpected product or date outside query scope.")
        rows.append(row)
    return date, rows, url

def main():
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        batches = list(pool.map(fetch, DATES))
    records = [row for _, batch, _ in batches for row in batch]
    if len({r["complaint_id"] for r in records}) != len(records):
        raise RuntimeError("Duplicate source IDs; stop before replacing snapshot.")
    snapshot = {
        "source": "Consumer Financial Protection Bureau (CFPB) Consumer Complaint Database",
        "source_url": "https://www.consumerfinance.gov/data-research/consumer-complaints/",
        "retrieved_date": datetime.date.today().isoformat(),
        "period_start": DATES[0],
        "period_end": DATES[-1],
        "product": PRODUCT,
        "sampling": "All results for the specified product and received dates returned by the API at retrieval. One complete request per date; no narrative, ZIP, state or consumer details retained.",
        "queries": [{"date": date, "row_count": len(batch), "url": url} for date, batch, url in batches],
        "columns": FIELDS,
        "rows": [[row[key] for key in FIELDS] for row in records]
    }
    wrapper = '(function(root,packed){const {columns,rows,...meta}=packed;const data={...meta,records:rows.map(row=>Object.fromEntries(columns.map((key,i)=>[key,row[i]])))};if(typeof module==="object"&&module.exports)module.exports=data;else root.CFPB_SNAPSHOT=data;})(typeof globalThis!=="undefined"?globalThis:this,'
    destination = pathlib.Path(__file__).resolve().parents[1] / "data" / "cfpb-checking-2026-10-01_to_07.js"
    destination.write_text(wrapper + json.dumps(snapshot, separators=(",", ":"), ensure_ascii=False) + ");\n")
    print(f"Saved {len(records)} unique records. Review changes and run Node tests before publishing.")

if __name__ == "__main__":
    main()
