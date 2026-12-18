#!/usr/bin/env python3
"""BUYER KI NAZAR (owner, 18 Dec 2026) – read pages the way a buyer reads them.

Reads built pages in _site/ (what goes live) or live URLs (--live, from GitHub Actions) and reports:
  - two different numbers for the same thing on one page: delivery total, MOQ (pieces), sample time
  - old production time ("15–20 days" bulk) and old years (2025 or earlier as a current date)
  - the same visible line twice in the main content (link/button text and the page title are allowed to repeat)
  - buttons/links with no target (href="" or "#") in the main content
Each page is read twice: as an India (₹) buyer and as an international ($) buyer – lines for the other
market (cur-usd / cur-inr, aud-intl / aud-in) are hidden, exactly like on the site.

Usage:
  python3 scripts/buyer-eye.py                 # 5 pages: home, /wholesale/, 2 random products, 1 random guide
  python3 scripts/buyer-eye.py --all-products  # Monday: every product page
  python3 scripts/buyer-eye.py --pages /a/ /b/ # given pages
  python3 scripts/buyer-eye.py --live          # fetch https://bahekurtiz.com instead of _site/
Exit code 1 when something is found (report lines start with "✗").
"""
import glob, html, os, random, re, sys, urllib.request
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "_site")
LIVE = "https://bahekurtiz.com"
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
BLOCK = {"p", "li", "h1", "h2", "h3", "h4", "dt", "dd", "td", "th", "summary", "figcaption", "blockquote", "div", "section", "a", "button", "label", "span"}


class Reader(HTMLParser):
    """Visible text lines inside <main> for one market ('in' or 'intl')."""
    def __init__(self, market):
        super().__init__(convert_charrefs=True)
        self.market, self.stack, self.lines, self.buf, self.links, self.nav = market, [], [], [], [], set()
        self.hide_cls = ("cur-usd", "aud-intl") if market == "in" else ("cur-inr", "aud-in")

    def hidden(self):
        return any(h for (_, h, _) in self.stack)

    def in_main(self):
        return any(m for (_, _, m) in self.stack)

    def flush(self):
        t = re.sub(r"\s+", " ", "".join(self.buf)).strip()
        if t and self.in_main():
            self.lines.append(t)
            if any(tg in ("a", "button", "h1") for (tg, _, _) in self.stack):
                self.nav.add(t)  # link/button text and the page title repeat on purpose (breadcrumb, sticky bar, cards)
        self.buf = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = set((a.get("class") or "").split())
        hid = tag in ("script", "style", "noscript", "template", "svg") or "hidden" in a or a.get("aria-hidden") == "true" \
            or any(c in cls for c in self.hide_cls) or "sr-only" in cls
        if tag in BLOCK:
            self.flush()
        if tag == "a" and self.in_main() and not self.hidden() and not hid and a.get("href") in ("", "#"):
            self.links.append(a.get("class") or "link")
        if tag not in VOID:
            self.stack.append((tag, hid, tag == "main"))

    def handle_endtag(self, tag):
        if tag in BLOCK:
            self.flush()
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_data(self, d):
        if not self.hidden() and self.in_main():
            self.buf.append(d)


def read(src, market):
    r = Reader(market)
    r.feed(src)
    r.flush()
    return r.lines, r.links, r.nav


R = lambda a, b: f"{a}–{b}"
NUM = r"(\d{1,3})\s*(?:–|-|to)\s*(\d{1,3})"


def facts(lines):
    t = " \n ".join(lines)
    f = {}
    f["delivery total (ready sizes)"] = {R(*m) for m in re.findall(r"about " + NUM + r" working days from order for ready sizes", t)} | \
        {R(*m) for m in re.findall(r"in total about " + NUM + r" working days", t)}
    f["MOQ (pieces per design)"] = {R(*m) for m in re.findall(r"(?:MOQ|minimum(?: order)?|from)\s*(?:of\s*)?" + NUM + r"\s*pieces", t, re.I)}
    f["sample time"] = {R(*m) for m in re.findall(r"samples?\s*(?:ready\s*)?(?:in|within|:)?\s*(?:about\s*)?" + NUM + r"\s*(?:working\s*)?days", t, re.I)}
    return f


def check(path, src):
    out = []
    for market in ("in", "intl"):
        lines, links, nav = read(src, market)
        if not lines:
            continue
        who = "₹ buyer" if market == "in" else "$ buyer"
        for k, v in facts(lines).items():
            if len(v) > 1:
                out.append(f"✗ {path} ({who}): two different {k}: {', '.join(sorted(v))}")
        t = " \n ".join(lines)
        if re.search(r"(15\s*(–|-|to)\s*20 days|about 15 days for 100 pieces)", t) and re.search(r"bulk|production", t, re.I):
            out.append(f"✗ {path} ({who}): old bulk production time (15–20 days) – it is 10 days after sample approval")
        for y in sorted(set(re.findall(r"\b(20(?:1\d|2[0-5]))\b", t))):
            ctx = re.search(r".{0,40}\b" + y + r"\b.{0,40}", t).group(0)
            if not re.search(r"since|founded|started|established|in clothing|est\.|©|lockdown|20(1\d|2[0-5])\s*[–-]", ctx, re.I):
                out.append(f"✗ {path} ({who}): old year {y}: “…{ctx.strip()}…”")
        seen = {}
        for ln in lines:
            if len(ln) >= 45 and ln not in nav:
                seen[ln] = seen.get(ln, 0) + 1
        for ln, n in seen.items():
            if n > 1:
                out.append(f"✗ {path} ({who}): same line {n}×: “{ln[:90]}”")
        if links:
            out.append(f"✗ {path} ({who}): {len(links)} link/button(s) with no target")
    # the same problem in both views → say it once
    uniq, seen2 = [], set()
    for o in out:
        k = re.sub(r" \((₹|\$) buyer\)", "", o)
        if k not in seen2:
            seen2.add(k)
            uniq.append(o)
    return uniq


def sitemap_pages():
    req = urllib.request.Request(LIVE + "/sitemap.xml", headers={"user-agent": "bahe-buyer-eye"})
    xml = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
    return sorted({re.sub(r"^https?://[^/]+", "", u) for u in re.findall(r"<loc>([^<]+)</loc>", xml)})


def pick(args, live=False):
    if "--pages" in args:
        return args[args.index("--pages") + 1:]
    if live:  # live site: page list from the live sitemap
        allp = sitemap_pages()
        prods = [x for x in allp if re.match(r"^/products/[^/]+/$", x)]
        if "--all-products" in args:
            return prods
        guides = [x for x in allp if re.match(r"^/blog/[^/]+/$", x)]
        rnd = random.Random()
        return ["/", "/wholesale/"] + rnd.sample(prods, min(2, len(prods))) + rnd.sample(guides, min(1, len(guides)))
    prods = sorted("/" + os.path.relpath(os.path.dirname(f), SITE).replace(os.sep, "/") + "/" for f in glob.glob(os.path.join(SITE, "products", "*", "index.html")))
    if "--all-products" in args:
        return prods
    guides = sorted("/" + os.path.relpath(os.path.dirname(f), SITE).replace(os.sep, "/") + "/" for f in glob.glob(os.path.join(SITE, "blog", "*", "index.html")) if "/page/" not in f and "/tag/" not in f)
    rnd = random.Random()
    return ["/", "/wholesale/"] + rnd.sample(prods, min(2, len(prods))) + rnd.sample(guides, min(1, len(guides)))


def load(p, live):
    if live:
        req = urllib.request.Request(LIVE + p, headers={"user-agent": "bahe-buyer-eye"})
        return urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
    f = os.path.join(SITE, p.strip("/"), "index.html") if p.strip("/") else os.path.join(SITE, "index.html")
    return open(f, encoding="utf-8").read()


def main():
    args = sys.argv[1:]
    live = "--live" in args
    args = [a for a in args if a != "--live"]
    pages = pick(args, live)
    bad = []
    for p in pages:
        try:
            bad += check(p, load(p, live))
        except Exception as e:  # missing page / network
            bad.append(f"✗ {p}: could not open ({e})")
    print(f"BUYER KI NAZAR – {len(pages)} pages ({'live' if live else '_site'}): " + ", ".join(pages[:6]) + (" …" if len(pages) > 6 else ""))
    print("\n".join(bad) if bad else "✓ nothing found – numbers agree, no duplicate lines, no old dates, no empty buttons")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
