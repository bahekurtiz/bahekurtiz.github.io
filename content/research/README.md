# DEMAND ENGINE – research and page log (owner, 18 Dec 2026; runs from 22 Dec)

Not published on the site. Rule: **quality > quantity** – no bulk/thin AI pages, no copied text (spam update).

## 1. Research (every Monday)
- **Bot (GitHub, Monday 08:40 IST):** `.github/workflows/demand-research.yml` → `scripts/demand-research.py`
  - Google autocomplete for US, GB, CA, AU, AE, IN · Google Trends (last 4 weeks vs 4 before) · Reddit titles (no usernames).
  - Writes `demand-YYYY-MM-DD.md` (draft top 20) and `raw/demand-raw-YYYY-MM-DD.json`.
  - If a source is blocked (Trends 429, Reddit 403) the file says so – never fill it with guesses.
- **Monday routine (by hand) adds:**
  - "People also ask" + AI-style questions ("best place to buy Indian kurta set online", "private label kurti manufacturer India") from web search – written as "reference", not Google counts.
  - Owner's Search Console screenshot (`content/reports/search-console-weekly.md`): our own queries with impressions but few clicks.
  - Final top 20 table and the **2–3 pages for this week** (marked ✅).

### Top-20 format
| # | Topic | Search demand (evidence) | Countries | Our matching products | Target page |
|---|---|---|---|---|---|

Target page = **upgrade the existing page** when one already covers the topic (no second page for the same search – no cannibalisation). New page only when nothing covers it and we have real products for it.

## 2. Build (max 2–3 pages a week)
Each page: direct answer in the first 2–3 lines · real products from the catalogue · FAQ schema (real questions from the research) · internal links (product, collection, guide) · our own photos only · no fake reviews, no wholesale price, prices only from settings.
Before push: `node build.mjs`, `scripts/site-audit.py` (0 broken), `scripts/price-check.py` (0 mismatch), `scripts/buyer-eye.py --pages <url>`.

## 3. AI engines
For each page add 1 entry to `content/demand-qa.json` (`{"url": "/blog/x/", "q": "...", "a": "3–5 lines, facts only"}`) → build adds it to llms.txt and agents.md (only when the page is live).

## 4. Measure (3 weeks after the page goes live)
Impressions/clicks from the owner's Search Console screenshot → fill the log below and put one line in the Monday report.

## Demand pages log
| Built | URL | Topic | New / upgrade | Measure on | Impressions | Clicks | Note |
|---|---|---|---|---|---:|---:|---|
| 2026-12-27 | /kurti-manufacturer-jaipur/ | kurti manufacturer in jaipur (pos 75), kurti wholesale (65), indian clothing wholesale (67) | new (owner 27 Dec) | 2027-01-17 | | | links from /wholesale/, private-label India, hand-block Jaipur + all B2B pages |
| 2026-12-27 | /wholesale/ | kurti wholesale / indian clothing wholesale (pos 12.7) | upgrade: MOQ & terms table, Sanganer unit section, 2 buyer questions | 2027-01-17 | | | |
