#!/usr/bin/env python3
"""Free Search Console data, no paid connector (owner, 26 Dec 2026).
Needs the GitHub secret GSC_SERVICE_ACCOUNT_JSON (a Google Cloud service-account key whose e-mail the owner added as a
"Restricted" user in Search Console → Settings → Users and permissions). Without the secret it exits quietly.
Writes summary CSVs to ./gsc-out/ – uploaded as a workflow ARTIFACT only (never committed: rule "no raw GSC exports in git").
The daily SEO run reads them with: gh api repos/<owner>/<repo>/actions/artifacts?name=gsc-data"""
import os, json, csv, datetime, sys
key = os.environ.get("GSC_SERVICE_ACCOUNT_JSON", "").strip()
if not key:
    print("GSC_SERVICE_ACCOUNT_JSON not set – nothing to do"); sys.exit(0)
from google.oauth2 import service_account
from googleapiclient.discovery import build
creds = service_account.Credentials.from_service_account_info(json.loads(key), scopes=["https://www.googleapis.com/auth/webmasters.readonly"])
svc = build("searchconsole", "v1", credentials=creds, cache_discovery=False)
site = os.environ.get("GSC_SITE", "sc-domain:bahekurtiz.com")
end = datetime.date.today() - datetime.timedelta(days=2)
os.makedirs("gsc-out", exist_ok=True)
def q(days, dims, name, limit=5000):
    start = end - datetime.timedelta(days=days - 1)
    rows, start_row = [], 0
    while True:
        r = svc.searchanalytics().query(siteUrl=site, body={"startDate": str(start), "endDate": str(end), "dimensions": dims, "rowLimit": 25000 if limit > 25000 else limit, "startRow": start_row, "dataState": "final"}).execute().get("rows", [])
        rows += r
        if len(r) < 25000 or len(rows) >= limit: break
        start_row += 25000
    with open(f"gsc-out/{name}.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(dims + ["clicks", "impressions", "ctr", "position"])
        for x in rows: w.writerow(x["keys"] + [x["clicks"], x["impressions"], round(x["ctr"], 4), round(x["position"], 1)])
    print(name, len(rows), "rows", start, "→", end)
try:
    q(28, ["date"], "daily-28d")
except Exception as e:
    if "sufficient permission" in str(e) or "403" in str(e):
        print("Search Console has not given gsc-reader access yet (add it in Search Console → Users and permissions). Nothing pulled."); sys.exit(0)
    raise
q(90, ["country"], "countries-3m")
q(90, ["page"], "pages-3m")
q(28, ["page"], "pages-28d")
q(90, ["country", "query"], "country-query-3m", 25000)
q(90, ["country", "page"], "country-page-3m", 25000)
