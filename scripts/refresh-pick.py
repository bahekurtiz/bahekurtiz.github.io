#!/usr/bin/env python3
"""CONTENT REFRESH MISSION (owner, 18 Dec 2026) – pick the old pages to make stronger (owner: 10 a week; FULL POWER MODE 18 Dec: 2 a day).

Rule: pages with impressions but position 8–20, or with impressions and (almost) no clicks.
Data: content/keyword-map.json (Search Console, refreshed only from real rows) – the owner's Monday
screenshot numbers in content/reports/search-console-weekly.md are added by the routine when they show per-page rows.

Skips:
  - pages refreshed in the last 6 weeks (README "Content refresh log") or with "updated" in the last 14 days
  - pages whose title/meta changed in the last 21 days (3-week rule) → listed as "body only" instead of skipped
  - CTR-log pages locked until 7 Jan 2027 → "body only"
  - do-not-touch pages (Gurpurab / Diwali / Dhanteras / Bhai Dooj / Thanksgiving), homepage, FR/JA/RU roots
Usage: python3 scripts/refresh-pick.py [--n 2]  ·  --ctr = today's title/meta candidates (max 10)
         (FULL POWER MODE, 18 Dec: 2 pages a day)
"""
import datetime as dt, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 2  # owner 18 Dec (FULL POWER MODE): 2 refreshes a day
TODAY = (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=5, minutes=30)).date()
DONT = re.compile(r"gurpurab|guru-nanak|diwali|dhanteras|bhai-dooj|thanksgiving|^/$|^/(fr|ja|ru)/$")
README = open(os.path.join(ROOT, "README.md"), encoding="utf8").read()


def section(title):
    i = README.find(title)
    if i < 0: return ""
    j = README.find("\n## ", i + 5)
    k = README.find("\n### ", i + 5)
    ends = [x for x in (j, k) if x > 0]
    return README[i:min(ends) if ends else len(README)]


def locked_ctr():
    """CTR-log batch 2 (17 Dec): no title/meta change before 7 Jan 2027."""
    if TODAY >= dt.date(2027, 1, 7): return set()
    return set(re.findall(r"\| (/[^ |]+/) ", section("### CTR log")))


def refreshed_recently():
    out = {}
    for d, url in re.findall(r"^\| (\d{4}-\d{2}-\d{2}) \| (/[^ |]+/) ", section("### Content refresh log"), re.M):
        out[url] = max(out.get(url, ""), d)
    return {u for u, d in out.items() if (TODAY - dt.date.fromisoformat(d)).days < 42}


def source_file(url):
    m = re.match(r"^/blog/([^/]+)/$", url)
    if m: return f"content/blog/{m.group(1)}.json"
    m = re.match(r"^/([^/]+)/$", url)
    if m and os.path.exists(os.path.join(ROOT, f"content/landing/{m.group(1)}.json")): return f"content/landing/{m.group(1)}.json"
    m = re.match(r"^/hi/([^/]+)/$", url)
    if m and os.path.exists(os.path.join(ROOT, f"content/hi/{m.group(1)}.json")): return f"content/hi/{m.group(1)}.json"
    m = re.match(r"^/collections/([^/]+)/$", url)
    if m and os.path.exists(os.path.join(ROOT, f"content/page-guides/collections--{m.group(1)}.json")): return f"content/page-guides/collections--{m.group(1)}.json"
    m = re.match(r"^/occasion/([^/]+)/$", url)
    if m and os.path.exists(os.path.join(ROOT, f"content/occasion-guides/{m.group(1)}.json")): return f"content/occasion-guides/{m.group(1)}.json"
    return None


def meta_changed_21d(f, days=21):
    """True if seo_title / seo_description / title differ from the version 21 days ago (3-week rule)."""
    if not f: return False
    def fields(rev):
        try:
            t = subprocess.run(["git", "show", f"{rev}:{f}"], cwd=ROOT, capture_output=True, text=True).stdout
            d = json.loads(t) if t else {}
        except Exception:  # noqa: BLE001
            return None
        return tuple(str(d.get(k, "")) for k in ("seo_title", "seo_description", "title", "h1"))
    old = subprocess.run(["git", "rev-list", "-1", f"--before={days} days ago", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    if not old: return True  # no history → be careful
    a, b = fields(old), fields("HEAD")
    return a is not None and a != b and a != ("",) * 4


def main():
    km = json.load(open(os.path.join(ROOT, "content/keyword-map.json")))
    lock, recent = locked_ctr(), refreshed_recently()
    rows, seen = [], set()
    for r in km["map"]:
        url, imp, clk, pos = r["owner"], r["impressions"] or 0, r["clicks"] or 0, r["position"]
        if url in seen or DONT.search(url) or url in recent or imp < 15 or pos is None: continue
        striking = 8 <= pos <= 20
        low_click = imp >= 30 and clk / imp < 0.02
        if not (striking or low_click): continue
        f = source_file(url)
        try: upd = json.load(open(os.path.join(ROOT, f))).get("updated", "") if f else ""
        except Exception: upd = ""  # noqa: E722
        if re.match(r"\d{4}-\d{2}-\d{2}$", str(upd)) and (TODAY - dt.date.fromisoformat(upd)).days < 14 and "--ctr" not in sys.argv:
            continue  # body was updated in the last 14 days – not again so soon
        if "--ctr" not in sys.argv and meta_changed_21d(f, 7):
            continue  # title/meta changed this week – keep the body as is so the CTR test stays clean
        title_ok = url not in lock and not meta_changed_21d(f)
        score = imp * (1.5 if striking else 1.0)
        rows.append((score, url, imp, clk, pos, "position 8–20" if striking else "few clicks", "title+meta OK" if title_ok else "body only (3-week/CTR-log lock)", f or "(generated page – edit in build.mjs)"))
        seen.add(url)
    rows.sort(reverse=True)
    if "--ctr" in sys.argv and TODAY <= dt.date(2026, 12, 28):  # owner 21 Dec: TITLE FREEZE until 28 Dec (safe) – body refresh, products, links go on
        print("TITLE FREEZE until 28 Dec 2026 (owner, 21 Dec) – no title/meta changes today. Do body refresh, new products and internal links instead.")
        return
    if "--ctr" in sys.argv:  # FULL POWER MODE: up to 10 title/meta changes a day, most impressions + fewest clicks first
        c = [r for r in rows if r[6] == "title+meta OK"]
        c += [(r["impressions"], r["owner"], r["impressions"], r["clicks"], r["position"], "low CTR", "title+meta OK", source_file(r["owner"]) or "(generated page – edit in build.mjs)")
              for r in km["map"] if r["owner"] not in seen and not DONT.search(r["owner"]) and (r["impressions"] or 0) >= 15 and r["position"]
              and (r["clicks"] or 0) / r["impressions"] < 0.02 and r["owner"] not in lock and not meta_changed_21d(source_file(r["owner"]))]
        c.sort(key=lambda r: (-(r[2]), r[3]))
        print(f"CTR picks {TODAY} – title/meta may change today (3-week rule + CTR-log lock checked); max 10 a day")
        print("| # | Page | Impr | Clicks | Pos | File |\n|---|---|---:|---:|---:|---|")
        for i, r in enumerate(c[:10], 1): print(f"| {i} | {r[1]} | {r[2]} | {r[3]} | {r[4]} | {r[7]} |")
        if not c: print("(none today – every page with data changed in the last 21 days or is CTR-log locked)")
        return
    print(f"Content refresh picks {TODAY} (data: {km.get('updated', '?')} keyword-map; max {N})")
    print("| # | Page | Impr | Clicks | Pos | Why | Title/meta | File |\n|---|---|---:|---:|---:|---|---|---|")
    for i, (_, url, imp, clk, pos, why, t, f) in enumerate(rows[:N], 1):
        print(f"| {i} | {url} | {imp} | {clk} | {pos} | {why} | {t} | {f} |")
    if len(rows) > N: print(f"\n{len(rows) - N} more candidates for next weeks.")


if __name__ == "__main__":
    main()
