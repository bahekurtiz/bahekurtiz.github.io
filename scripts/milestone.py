#!/usr/bin/env python3
"""TARGET 10,000 impressions/day by 31 Mar 2027 (owner, 21 Dec 2026) – AHEAD / BEHIND check.

Milestones: 31 Dec ~900 · 31 Jan ~3,000 · 28 Feb ~6,000 · 31 Mar 10,000 impressions/day.
Expected value for any date = straight line between the start point (19 Dec 2026, 310/day –
owner's Search Console screenshot) and the milestones.

Current impressions/day comes ONLY from the owner's Search Console screenshot file
(content/reports/search-console-weekly.md, newest block: the line "≈ N impressions/day"),
or from --current N. Never estimated.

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
    t = (ROOT / "content/reports/search-console-weekly.md").read_text(encoding="utf8")
    for block in re.split(r"\n(?=## )", t)[1:]:
        h = re.match(r"## (\d{1,2}) (\w{3})\w* (\d{4})", block)
        n = re.search(r"≈\s*([\d,]+)\s*impressions/day", block)
        if h and n:
            return int(n.group(1).replace(",", "")), dt.date(int(h.group(3)), MONTHS[h.group(2).lower()], int(h.group(1))), "rolling" in block.lower() or "last 7" in block.lower() or "last 28" in block.lower()
    return None, None, False

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--current", type=int)
    ap.add_argument("--date")
    a = ap.parse_args()
    cur, d, recent = (a.current, dt.date.fromisoformat(a.date) if a.date else dt.date.today(), True) if a.current else from_file()
    if cur is None:
        print("impressions/din: data nahi – no screenshot block with '≈ N impressions/day'"); return 1
    today = dt.date.fromisoformat(a.date) if a.date else dt.date.today()
    exp = expected(today)  # latest known number vs where we should be TODAY (old data never reads as "on track")
    nxt = next(((md, mv) for md, mv in MILESTONES if md >= today), MILESTONES[-1])
    status = "AHEAD" if cur >= exp else "BEHIND"
    note = "" if recent else " (3-month average from the screenshot – the real current rate may be higher; ask for a 'last 7 days' view)"
    print(f"impressions/din: {cur:,} (data {d:%d %b}) vs padaav {exp:,} ({today:%d %b}) → {status} · next milestone {nxt[0]:%d %b}: {nxt[1]:,}/din{note}")
    if status == "BEHIND":
        print("DOUBLE MODE this week: 2x refresh (4/day), 2x demand pages, 2x internal links – never skip a day")
    return 0

if __name__ == "__main__":
    sys.exit(main())
