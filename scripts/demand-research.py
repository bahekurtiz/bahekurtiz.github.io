#!/usr/bin/env python3
"""DEMAND ENGINE – weekly research (owner, 18 Dec 2026; runs every Monday from 22 Dec).

Collects REAL search demand and maps it to our products and existing pages:
  1. Google autocomplete (gl = US, GB, CA, AU, AE, IN) for a fixed seed list
  2. Google Trends (pytrends): last 4 weeks vs the 4 weeks before, per country (skipped politely on 429)
  3. Reddit search (post titles only – no usernames, no links to people), last month
Writes:
  content/research/raw/demand-raw-YYYY-MM-DD.json   (everything that was fetched)
  content/research/demand-YYYY-MM-DD.md            (DRAFT top-20; the Monday routine checks it, adds
                                                    "People also ask", AI-style questions and the owner's
                                                    Search Console screenshot, then picks 2–3 pages)
Needs open internet → runs on GitHub Actions (.github/workflows/demand-research.yml), not in the Claude session.
Nothing here is published on the site. No scraping of Google result pages ("People also ask" is done by hand).
"""
import datetime as dt, glob, json, os, re, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEOS = ["US", "GB", "CA", "AU", "AE", "IN"]
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"

# topic → seeds (what buyers type) + words that match our products
TOPICS = {
    "anarkali suit": {"seeds": ["anarkali suit", "anarkali dress", "anarkali for wedding"], "match": ["anarkali"], "page": "/collections/anarkali-suits/"},
    "kurta set for women": {"seeds": ["kurta set for women", "kurta set", "kurta pant dupatta set"], "match": ["kurta set", "kurta pant"], "page": "/collections/kurta-pant-dupatta-sets/"},
    "co-ord set": {"seeds": ["co ord set indian", "cotton co ord set women"], "match": ["co-ord", "co ord", "palazzo"], "page": "/collections/co-ord-sets/"},
    "wedding guest outfit": {"seeds": ["indian wedding guest outfit", "what to wear to an indian wedding", "indian wedding guest dress"], "match": ["anarkali", "kurta set", "velvet"], "page": "/indian-wedding-guest-outfits/"},
    "mehendi outfit": {"seeds": ["mehendi outfit", "mehndi outfit for guest"], "match": ["mehendi", "mehndi", "green", "yellow"], "page": "/occasion/mehndi/"},
    "haldi outfit": {"seeds": ["haldi outfit", "haldi outfit for guest"], "match": ["haldi", "yellow", "mustard"], "page": "/occasion/haldi/"},
    "sangeet outfit": {"seeds": ["sangeet outfit"], "match": ["anarkali", "sangeet"], "page": "/blog/sangeet-outfit-ideas-for-guests/"},
    "private label kurti": {"seeds": ["private label kurti", "private label clothing manufacturer india", "kurti manufacturer"], "match": ["*b2b"], "page": "/private-label-kurti-manufacturer-india/"},
    "kurti wholesale": {"seeds": ["kurti wholesale", "wholesale indian clothing", "jaipur kurti wholesale"], "match": ["*b2b"], "page": "/wholesale/"},
    "indian clothes usa": {"seeds": ["indian clothes online usa", "indian clothing store usa"], "match": ["*all"], "page": "/indian-clothes-online-usa/"},
    "indian clothes uk": {"seeds": ["indian clothes online uk", "indian clothes shop uk"], "match": ["*all"], "page": "/indian-clothes-online-uk/"},
    "indian clothes uae": {"seeds": ["indian clothes dubai", "kurti online dubai"], "match": ["*all"], "page": "/indian-clothes-online-uae/"},
    "indian clothes canada": {"seeds": ["indian clothes online canada", "punjabi suit online canada"], "match": ["*all"], "page": "/indian-clothes-online-canada/"},
    "indian clothes australia": {"seeds": ["indian clothes online australia"], "match": ["*all"], "page": "/indian-clothes-online-australia/"},
    "block print kurta": {"seeds": ["block print kurta", "hand block print kurta set", "jaipuri kurti"], "match": ["block print", "sanganeri"], "page": "/hand-block-print-kurta-sets/"},
    "indian size chart": {"seeds": ["indian size chart", "indian clothing size", "kurta size chart"], "match": ["*all"], "page": "/tools/indian-size-converter/"},
    "linen dress": {"seeds": ["linen midi dress", "white linen dress"], "match": ["linen"], "page": "/collections/dresses/"},
    "velvet anarkali": {"seeds": ["velvet anarkali", "velvet suit for winter wedding"], "match": ["velvet"], "page": "/blog/velvet-anarkali-for-winter-weddings-how-to-choose-style-and-care/"},
    "short kurti with jeans": {"seeds": ["short kurti for jeans", "cotton tunic tops"], "match": ["tunic", "short kurti"], "page": "/cotton-tunic-tops-short-kurtis-for-jeans/"},
    "plus size indian outfit": {"seeds": ["plus size indian outfits", "plus size anarkali"], "match": ["*all"], "page": "/plus-size-indian-outfits/"},
    "lohri outfit": {"seeds": ["lohri outfit", "lohri suit"], "match": ["kurta pant dupatta", "kurta set"], "page": "/festival/lohri/"},
    "eid outfit": {"seeds": ["eid outfit", "eid dress for women"], "match": ["anarkali", "kurta set"], "page": "/blog/eid-outfit-ideas-anarkali-and-kurta-sets-abroad/"},
    "holi outfit": {"seeds": ["holi outfit", "holi dress for women"], "match": ["white", "kurta set"], "page": "/blog/holi-outfit-ideas-for-women/"},
    "office kurta": {"seeds": ["office wear kurta set", "kurta for office"], "match": ["kurta set"], "page": "/occasion/office/"},
    "custom stitched suit": {"seeds": ["custom stitched salwar kameez", "made to measure indian suit"], "match": ["*all"], "page": "/custom-stitched-indian-suits-made-to-measure/"},
}
REDDIT_Q = ["indian wedding guest outfit", "where to buy indian clothes online", "anarkali", "kurta set",
            "indian clothes sizing", "kurti wholesale", "private label clothing india"]


def get(url, timeout=20):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "replace")


def autocomplete():
    out, errors = {}, 0
    for topic, t in TOPICS.items():
        for seed in t["seeds"]:
            for gl in GEOS:
                url = "https://suggestqueries.google.com/complete/search?" + urllib.parse.urlencode({"client": "firefox", "hl": "en", "gl": gl, "q": seed})
                try:
                    sug = json.loads(get(url))[1]
                except Exception as e:  # noqa: BLE001
                    errors += 1; sug = []
                    if errors == 1: print("autocomplete error:", e, file=sys.stderr)
                for s in sug:
                    s = s.strip().lower()
                    if s and s != seed and not OFF.search(s):
                        out.setdefault(topic, {}).setdefault(s, set()).add(gl)
                time.sleep(0.4)
    return {k: {s: sorted(g) for s, g in v.items()} for k, v in out.items()}, errors


def trends():
    try:
        from pytrends.request import TrendReq
    except ImportError:
        return {}, "pytrends not installed"
    res, note = {}, ""
    terms = [TOPICS[k]["seeds"][0] for k in TOPICS]
    py = TrendReq(hl="en-US", tz=330, timeout=(10, 25), retries=0, backoff_factor=0)
    for geo in GEOS:
        for i in range(0, len(terms), 5):
            batch = terms[i:i + 5]
            try:
                py.build_payload(batch, timeframe="today 3-m", geo=geo)
                df = py.interest_over_time()
            except Exception as e:  # noqa: BLE001  (429 = Google rate limit – keep what we have)
                note = f"trends stopped at {geo}: {str(e)[:80]}"
                return res, note
            if df is None or df.empty:
                continue
            for term in batch:
                if term not in df: continue
                s = list(df[term])
                last, prev = sum(s[-4:]), sum(s[-8:-4])
                res.setdefault(term, {})[geo] = {"last4": int(last), "prev4": int(prev), "change": (round((last - prev) / prev, 2) if prev else None)}
            time.sleep(2)
    return res, note


def reddit():
    res, note = {}, ""
    for q in REDDIT_Q:
        for host in ("www.reddit.com", "old.reddit.com"):
            try:
                d = json.loads(get(f"https://{host}/search.json?" + urllib.parse.urlencode({"q": q, "sort": "relevance", "t": "month", "limit": 25})))
                res[q] = [c["data"]["title"] for c in d["data"]["children"]][:25]
                break
            except Exception as e:  # noqa: BLE001  (Reddit often blocks cloud runners)
                note = f"reddit: {str(e)[:80]}"
        time.sleep(1.5)
    return res, note


def site_index():
    prods = []
    for f in glob.glob(os.path.join(ROOT, "content/products/*.json")):
        p = json.load(open(f))
        if p.get("draft") or p.get("coming"): continue
        prods.append(" ".join([p.get("title", ""), p.get("category", ""), p.get("fabric", "") or "", " ".join(p.get("occasion", []) or []), " ".join(p.get("print_work", []) or [])]).lower())
    pages = []
    for f in glob.glob(os.path.join(ROOT, "content/blog/*.json")):
        b = json.load(open(f))
        if b.get("draft"): continue
        pages.append(("/blog/" + os.path.basename(f)[:-5] + "/", b.get("title", "")))
    for f in glob.glob(os.path.join(ROOT, "content/landing/*.json")):
        l = json.load(open(f))
        pages.append(("/" + (l.get("slug") or os.path.basename(f)[:-5]) + "/", l.get("h1", "")))
    return prods, pages


# suggestions that are not our buyer (men/kids/shoes/other cities' wholesale markets) are dropped
OFF = re.compile(r"\b(men|mens|man|boy|boys|kids|kid|child|baby|girl|girls|shoe|shoes|meesho|myntra|amazon|flipkart|ajio|surat|kolkata|delhi|mumbai|ahmedabad|chennai|hyderabad|bangalore|near me|drawing|png|cartoon|images?|pic|pics|photo|photos)\b")

STOP = set("a an the for of to in on and or with what how is are do does i my your best online indian women womens buy".split())


def words(s):
    return {w for w in re.findall(r"[a-z0-9]+", s.lower()) if w not in STOP and len(w) > 2}


def main():
    today = (dt.datetime.utcnow() + dt.timedelta(hours=5, minutes=30)).date().isoformat()
    ac, ac_err = autocomplete()
    tr, tr_note = trends()
    rd, rd_note = reddit()
    prods, pages = site_index()
    rows = []
    for topic, t in TOPICS.items():
        sugs = ac.get(topic, {})
        countries = sorted({g for gs in sugs.values() for g in gs})
        only = {g: sum(1 for gs in sugs.values() if gs == [g]) for g in GEOS}
        local = ", ".join(f"{g}+{n}" for g, n in sorted(only.items(), key=lambda x: -x[1]) if n)
        trend = tr.get(t["seeds"][0], {})
        ups = [g for g, v in trend.items() if v.get("change") is not None and v["change"] >= 0.15]
        if "*all" in t["match"]: n_prod = len(prods)
        elif "*b2b" in t["match"]: n_prod = -1
        else: n_prod = sum(1 for p in prods if any(m in p for m in t["match"]))
        tw = words(topic + " " + " ".join(t["seeds"]))
        best = sorted(((len(tw & words(title + " " + url.replace("-", " "))), url) for url, title in pages), reverse=True)[:2]
        existing = [t["page"]] + [u for n, u in best if n >= 2 and u != t["page"]][:1]
        reddit_hits = sum(1 for titles in rd.values() for x in titles if any(w in x.lower() for w in words(topic)))
        score = len(sugs) + 3 * len(countries) + 4 * len(ups) + min(reddit_hits, 10)
        rows.append({"topic": topic, "score": score, "suggestions": len(sugs), "countries": countries, "country_only": local, "trend_up": ups,
                     "reddit_titles": reddit_hits, "our_products": n_prod, "existing_pages": existing,
                     "top_suggestions": sorted(sugs, key=lambda s: -len(sugs[s]))[:6]})
    rows.sort(key=lambda r: -r["score"])
    os.makedirs(os.path.join(ROOT, "content/research/raw"), exist_ok=True)
    raw = {"date": today, "autocomplete": ac, "autocomplete_errors": ac_err, "trends": tr, "trends_note": tr_note,
           "reddit_titles": rd, "reddit_note": rd_note, "ranking": rows}
    json.dump(raw, open(os.path.join(ROOT, f"content/research/raw/demand-raw-{today}.json"), "w"), indent=1, ensure_ascii=False)

    md = [f"# Demand research – {today} (DRAFT from the bot)", "",
          "Bot data: Google autocomplete (US, GB, CA, AU, AE, IN), Google Trends (last 4 weeks vs 4 before), Reddit titles.",
          "The Monday routine still adds: People also ask (by hand), AI-style questions, the owner's Search Console screenshot,",
          "then marks the 2–3 pages for this week. Method and page log: content/research/README.md", "",
          f"Sources: autocomplete {'OK' if ac else 'FAILED'}{f' ({ac_err} errors)' if ac_err else ''} · trends {'OK' if tr else 'none'}{(' – ' + tr_note) if tr_note else ''} · reddit {'OK' if rd else 'none'}{(' – ' + rd_note) if rd_note and not rd else ''}", "",
          "| # | Topic | Search demand (autocomplete ideas · seen only in) | Trend up (≥15%) | Reddit titles | Our products | Our page to upgrade (main · related) | Top searches |",
          "|---|---|---|---|---:|---:|---|---|"]
    for i, r in enumerate(rows[:20], 1):
        prod = "B2B (wholesale/private label)" if r["our_products"] == -1 else str(r["our_products"])
        md.append(f"| {i} | {r['topic']} | {r['suggestions']} · {r['country_only'] or 'same everywhere'} | {','.join(r['trend_up']) or '–'} | {r['reddit_titles']} | {prod} | {' · '.join(r['existing_pages'])} | {'; '.join(r['top_suggestions'][:4])} |")
    md += ["", "## Reddit – what people ask (titles only, last month)"]
    if not rd:
        md.append("- Reddit blocks the GitHub bot. The Monday routine checks Reddit/Quora questions with WebSearch (`site:reddit.com …`) and writes them as \"reference\".")
    for q, titles in rd.items():
        md.append(f"- **{q}**: " + " · ".join(t.replace("|", "/")[:90] for t in titles[:5]))
    open(os.path.join(ROOT, f"content/research/demand-{today}.md"), "w").write("\n".join(md) + "\n")
    print(f"demand research {today}: {len(rows)} topics, autocomplete {sum(len(v) for v in ac.values())} ideas ({ac_err} errors), trends {len(tr)} terms {tr_note}, reddit {len(rd)} queries {rd_note}")


if __name__ == "__main__":
    main()
