#!/usr/bin/env python3
"""REACH MODE weekly list (owner 28 Dec 2026): every sitemap page with 0–10 impressions in the owner's GSC export.

Input: the owner's Search Console export, Performance → Pages tab saved as CSV
       (content/research/gsc/Pages-YYYY-MM-DD.csv – columns "Top pages, Clicks, Impressions, CTR, Position"; newest file is used).
       A page that is in the sitemap but not in the export = 0 impressions.
Output: content/reports/reach-weekly.md – the 0–10 list with in-content internal links per page, so next week's round fixes them
        (answer-first intro, FAQ, 3–5 links from strong pages, better title within the title rules). Never estimated: without an export it says so.
  python3 scripts/reach.py            # needs _site (node build.mjs) for the sitemap + link counts
"""
import csv, glob, pathlib, re, collections, datetime as dt, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent; S = ROOT / "_site"
sm = re.findall(r"<loc>https://bahekurtiz\.com(/[^<]*)</loc>", (S / "sitemap.xml").read_text())
inb = collections.Counter()
for f in S.rglob("*.html"):
    src = "/" + str(f.relative_to(S)).replace("index.html", ""); h = re.sub(r"<(header|footer|nav)\b.*?</\1>", "", f.read_text(errors="ignore"), flags=re.S)
    for m in set(re.findall(r'href="(/[^"#?]*)', h)):
        if m != src: inb[m] += 1
files = sorted(glob.glob(str(ROOT / "content/research/gsc/Pages-*.csv")))
out = ROOT / "content/reports/reach-weekly.md"
L = ["# Reach – pages with 0–10 impressions (weekly)", "", f"Updated {dt.date.today()} · rule (owner 28 Dec): every page gets traffic. Fix each listed page next week: answer-first intro, FAQ, 3–5 internal links from strong pages, better title (max 10 titles/day, 3-week lock).", ""]
if not files:
    L += ["**No GSC Pages export yet** – owner: Search Console → Performance → last 28 days → Pages → Export → CSV, save as `content/research/gsc/Pages-YYYY-MM-DD.csv`.", "", "Meanwhile (site data only): pages with the fewest in-content links:", ""]
    L += [f"- {u} – {inb[u]} links" for u in sorted(sm, key=lambda u: inb[u])[:30]]
    out.write_text("\n".join(L) + "\n"); print("reach: no GSC export – wrote link-only list"); sys.exit(0)
imp = {}
with open(files[-1], encoding="utf-8-sig") as fh:
    for r in csv.DictReader(fh):
        k = next((x for x in r if "page" in x.lower()), None)
        if not k: continue
        p = re.sub(r"^https?://(www\.)?bahekurtiz\.com", "", r[k]).split("?")[0].split("#")[0] or "/"
        imp[p] = imp.get(p, 0) + int(str(r.get("Impressions", "0")).replace(",", "") or 0)
low = sorted([u for u in sm if imp.get(u, 0) <= 10], key=lambda u: (imp.get(u, 0), inb[u]))
L += [f"Export: `{pathlib.Path(files[-1]).name}` · sitemap pages {len(sm)} · with 0–10 impressions: **{len(low)}** (0: {sum(1 for u in low if imp.get(u,0)==0)})", "", "| Page | Impressions (28 days) | In-content links |", "|---|---:|---:|"]
L += [f"| {u} | {imp.get(u, 0)} | {inb[u]} |" for u in low]
out.write_text("\n".join(L) + "\n"); print(f"reach: {len(low)} pages with 0–10 impressions → {out.relative_to(ROOT)}")
