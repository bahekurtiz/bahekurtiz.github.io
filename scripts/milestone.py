#!/usr/bin/env python3
"""TARGET 10,000 impressions/day by 31 Mar 2027 (owner, 21 Dec 2026) – AHEAD / BEHIND check.

Milestones: 31 Dec ~900 · 31 Jan ~3,000 · 28 Feb ~6,000 · 31 Mar 10,000 impressions/day.
Expected value for any date = straight line between the start point (19 Dec 2026, 310/day –
owner's Search Console screenshot) and the milestones.

Current impressions/day = ALWAYS the LAST-7-DAYS rate (owner, 21 Dec 2026), never a 3-month
average. It comes ONLY from the owner's Search Console screenshot file
(content/reports/search-console-weekly.md): the newest line "≈ N impressions/day (last 7 days …
data until YYYY-MM-DD …)", or from --current N. Never estimated. Lines without "last 7" (e.g. the
3-month average) are ignored; if no last-7-days line exists, it says so and asks for that view.

  python3 scripts/milestone.py              # uses the newest block's data date
  python3 scripts/milestone.py --current 650 --date 2026-12-28
Prints one line: "impressions/din: X vs padaav Y (date) → AHEAD/BEHIND …" and, when BEHIND,
"DOUBLE MODE" (2x refresh, 2x demand pages, 2x internal links that week).
"""
import argparse, datetime as dt, re, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
POINTS = [(dt.date(2026, 12, 19), 310), (dt.date(2026, 12, 31), 900), (dt.date(2027, 1, 31), 3000),
          (dt.date(2027, 2, 28), 6000), (dt.date(2027, 3, 31), 10000)]
MILESTONES = POINTS[1:]

def expected(d):
    if d <= POINTS[0][0]: return POINTS[0][1]
    for (d0, v0), (d1, v1) in zip(POINTS, POINTS[1:]):
        if d <= d1:
            return round(v0 + (v1 - v0) * (d - d0).days / (d1 - d0).days)
    return POINTS[-1][1]

MONTHS = {m: i for i, m in enumerate(["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], 1)}

def from_file():
    """Newest '≈ N impressions/day (last 7 days …)' line. Returns (n, data_date) or (None, None)."""
    t = (ROOT / "content/reports/search-console-weekly.md").read_text(encoding="utf8")
    for block in re.split(r"\n(?=## )", t)[1:]:
        h = re.match(r"## (\d{1,2}) (\w{3})\w* (\d{4})", block)
        for line in block.splitlines():
            n = re.search(r"≈\s*([\d,]+)\s*impressions/day", line)
            if not (h and n and re.search(r"last\s*7", line, re.I)):
                continue
            du = re.search(r"data until (\d{4}-\d{2}-\d{2})", line)
            d = dt.date.fromisoformat(du.group(1)) if du else dt.date(int(h.group(3)), MONTHS[h.group(2).lower()], int(h.group(1)))
            return int(n.group(1).replace(",", "")), d
    return None, None

# Owner, 21 Dec 2026: DOUBLE MODE stays on this week even when AHEAD (safe – title freeze until 28 Dec).
FORCE_DOUBLE_UNTIL = dt.date(2026, 12, 27)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--current", type=int)
    ap.add_argument("--date")
    a = ap.parse_args()
    today = dt.date.fromisoformat(a.date) if a.date else dt.date.today()
    cur, d = (a.current, today) if a.current else from_file()
    if cur is None:
        print("impressions/din: data nahi – no '≈ N impressions/day (last 7 days …)' line; ask the owner for the Search Console 'last 7 days' view"); return 1
    exp = expected(today)  # latest last-7-days rate vs where we should be TODAY
    nxt = next(((md, mv) for md, mv in MILESTONES if md >= today), MILESTONES[-1])
    status = "AHEAD" if cur >= exp else "BEHIND"
    print(f"impressions/din: {cur:,} (last 7 days, data {d:%d %b}) vs padaav {exp:,} ({today:%d %b}) → {status} · next milestone {nxt[0]:%d %b}: {nxt[1]:,}/din")
    if status == "BEHIND":
        print("DOUBLE MODE this week: 2x refresh (4/day), 2x demand pages, 2x internal links – never skip a day")
    elif today <= FORCE_DOUBLE_UNTIL:
        print(f"DOUBLE MODE kept until {FORCE_DOUBLE_UNTIL:%d %b} (owner's order) – 2x refresh, 2x demand pages, 2x internal links; no title changes until 28 Dec")
    return 0

if __name__ == "__main__":
    sys.exit(main())
