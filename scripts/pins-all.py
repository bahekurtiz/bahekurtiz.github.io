#!/usr/bin/env python3
"""Pinterest bulk CSV: one pin per live product + one per live blog guide.

Writes content/social/pinterest/all-pages-2026-12-28.csv (stdlib only).
Run after the site is built (_site/ is used to verify links, images, sitemap).
"""
import csv
import datetime as dt
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "_site")
STATIC = os.path.join(ROOT, "static")
OUT = os.path.join(ROOT, "content/social/pinterest/all-pages-2026-12-28.csv")
BASE = "https://bahekurtiz.com"
HEADER = ["Title", "Media URL", "Pinterest board", "Thumbnail", "Description",
          "Link", "Publish date", "Keywords"]
START = dt.date(2026, 12, 30)
TIMES = ["10:00:00", "13:00:00", "16:00:00", "19:00:00", "21:00:00", "22:30:00"]  # IST
TAIL = "Hand-finished in Jaipur · sizes XS–3XL or free custom fit · ships worldwide"

B_WED = "Indian Wedding Guest Outfits"
B_KURTI = "Kurtis & Tunic Tops"
B_DRESS = "Block Print & Cotton Dresses"
B_B2B = "Private Label Kurtis – Jaipur Manufacturer"
B_BPSET = "Block Print Kurta Sets"
B_COTTON = "Cotton Kurta Sets & Co-ords"
B_HALDI = "Haldi & Mehendi Outfits"
B_ANAR = "Anarkali Suits"

# sentences containing any of these are dropped (truth rules: no prices,
# no duty claims, no ratings, no superlatives)
BANNED = re.compile(
    r"(₹|\$|\bRs\.?\s?\d|\bINR\b|\bUSD\b|\bprice|\bduty|\bduties|\bDDP\b|\bcustoms\b"
    r"|\brating|\brated\b|\bstars?\b|\breview|\bNo\.?\s?1\b|\bnumber one\b|#1|\bbest\b"
    r"|\bcheapest\b|\baward)", re.I)


def truthy(v):
    return v is True or str(v).strip().lower() == "true"


def clean(text):
    text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text or "")
    text = re.sub(r"(?m)^\s*([#>|*-]+|\d+\.)\s*", "", text)
    text = re.sub(r"\s+", " ", text.replace("**", "")).strip()
    text = re.sub(r"\bhand[- ]?made\b", "hand-finished", text, flags=re.I)
    sentences = re.split(r"(?<=[.!?])\s+", text)
    kept = [s for s in sentences if s and not BANNED.search(s)
            and not re.search(r"(?i)\bsee the .* section\b", s)]
    # drop a trailing "ships worldwide" sentence: TAIL already says it
    kept = [s for s in kept if not re.fullmatch(r"(?i)\s*ships? worldwide[^.]*\.?", s)]
    return " ".join(kept).strip()


def clean_title(t):
    t = re.sub(r"(?i)\bhand[- ]?made\b", "hand-finished", t)
    t = re.sub(r"(?i)\s*\bunder\s*[$₹]\s?\d+", " on a Budget", t)
    t = re.sub(r"(?i)\s+best\?", "?", t)
    t = re.sub(r"(?i)^best\s+", "", t)
    t = re.sub(r"(?i)\bthe best\b\s*", "", t)
    return re.sub(r"\s+", " ", t).strip()


def fit(text, limit):
    if len(text) <= limit:
        return text
    cut = text[:limit - 1].rsplit(" ", 1)[0].rstrip(",;:–- ")
    return cut + "…"


def describe(*candidates):
    base = ""
    for c in candidates:
        c = clean(c)
        if len(c) >= 80:
            base = c
            break
        base = base or c
    if base and base[-1] not in ".!?…":
        base += "."
    room = 480 - len(TAIL) - 1
    return (fit(base, room) + " " + TAIL).strip()


def site_has(path):
    return os.path.isfile(os.path.join(SITE, path.lstrip("/")))


def page_exists(url_path):
    return os.path.isfile(os.path.join(SITE, url_path.strip("/"), "index.html"))


def product_board(d):
    cat = (d.get("category") or "").lower()
    occ = " ".join(d.get("occasion") or []).lower()
    work = " ".join(d.get("print_work") or []).lower()
    if "anarkali" in cat:
        return B_ANAR
    if "co-ord" in cat:
        return B_COTTON
    if "dress" in cat:
        return B_DRESS
    if "tunic" in cat or cat == "kurti":
        return B_KURTI
    if "block print" in work:
        return B_BPSET
    if "wedding" in occ:
        return B_WED
    return B_COTTON


CAT_KW = {
    "Kurta Pant Dupatta Set": ["kurta pant dupatta set", "kurta set for women"],
    "Kurta Pant Set": ["kurta pant set", "kurta set for women"],
    "Kurta Palazzo Set": ["kurta palazzo set", "kurta set for women"],
    "Anarkali Suit": ["anarkali suit", "anarkali dress for women"],
    "Anarkali Gown": ["anarkali gown", "indian gown for women"],
    "Co-ord Set": ["co-ord set", "indian co-ord set for women"],
    "Dress": ["cotton maxi dress", "block print dress"],
    "Tunic": ["tunic top for women", "short kurti for jeans"],
    "Kurti": ["kurti for women", "short kurti for jeans"],
}


def product_keywords(d):
    kw = list(CAT_KW.get(d.get("category"), [str(d.get("category", "")).lower()]))
    work = [w.lower() for w in (d.get("print_work") or [])]
    if work:
        kw.append(work[0])
    occ = [o.lower() for o in (d.get("occasion") or [])]
    if "wedding guest" in occ:
        kw.append("wedding guest outfit")
    elif d.get("fabric"):
        kw.append(str(d["fabric"]).lower() + " " + str(d.get("category", "")).lower())
    kw.append("jaipur ethnic wear")
    out = []
    for k in kw:
        k = k.strip()
        if k and k not in out:
            out.append(k)
    return ", ".join(out[:5])


def guide_board(slug, tags):
    t = (slug + " " + " ".join(tags)).lower()
    if re.search(r"haldi|mehendi|mehndi", t):
        return B_HALDI
    if re.search(r"wholesale|private[- ]label|manufactur|boutique|bulk|cmt|export|supplier|stitching", t):
        return B_B2B
    if re.search(r"wedding|sangeet|bridesmaid|reception|shaadi|engagement|cocktail", t):
        return B_WED
    if "anarkali" in t:
        return B_ANAR
    if re.search(r"dress", t):
        return B_DRESS
    if re.search(r"kurti|tunic", t):
        return B_KURTI
    if re.search(r"block[- ]print|sanganeri|bagru|dabu|ajrakh|indigo", t):
        return B_BPSET
    return B_COTTON


def guide_keywords(d, board):
    kw = [str(x).lower() for x in (d.get("tags") or [])][:3]
    extra = {B_WED: "indian wedding guest outfit", B_HALDI: "haldi outfit",
             B_B2B: "private label kurti manufacturer", B_ANAR: "anarkali suit",
             B_DRESS: "block print dress", B_KURTI: "kurti styling",
             B_BPSET: "block print kurta set", B_COTTON: "cotton kurta set"}[board]
    kw += [extra, "jaipur ethnic wear"]
    out = []
    for k in kw:
        k = k.replace(",", " ").strip()
        if k and k not in out:
            out.append(k)
    return ", ".join(out[:5])


def main():
    sitemap = open(os.path.join(SITE, "sitemap.xml"), encoding="utf-8").read()
    locs = set(re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", sitemap))
    rows, skipped = [], []

    # products
    prods = []
    for f in sorted(glob.glob(os.path.join(ROOT, "content/products/*.json"))):
        slug = os.path.basename(f)[:-5]
        d = json.load(open(f, encoding="utf-8"))
        if truthy(d.get("coming")) or truthy(d.get("draft")) or d.get("price") in (None, ""):
            skipped.append(("product", slug, "coming/draft/no price"))
            continue
        link_path = "/products/%s/" % slug
        if not page_exists(link_path):
            skipped.append(("product", slug, "page not built"))
            continue
        pin = "/images/pins/%s-1.jpg" % slug
        media = None
        if os.path.isfile(os.path.join(STATIC, pin.lstrip("/"))) and site_has(pin):
            media = pin
        else:
            for img in d.get("images") or []:
                if site_has(img):
                    media = img
                    break
        if not media:
            skipped.append(("product", slug, "no image"))
            continue
        prods.append((d.get("sort_order"), slug, d, link_path, media))

    def so(v):
        try:
            return int(v)
        except (TypeError, ValueError):
            return 9999
    prods.sort(key=lambda p: (so(p[0]), p[1]))
    product_rows = []
    for _, slug, d, link_path, media in prods:
        product_rows.append([
            fit(clean_title(d.get("title") or slug), 100), BASE + media, product_board(d), "",
            describe(d.get("seo_description"), (d.get("description") or "").split("\n")[0],
                     d.get("description")),
            BASE + link_path, "", product_keywords(d)])

    # guides
    guide_rows = []
    for f in sorted(glob.glob(os.path.join(ROOT, "content/blog/*.json"))):
        slug = os.path.basename(f)[:-5]
        d = json.load(open(f, encoding="utf-8"))
        link = "%s/blog/%s/" % (BASE, slug)
        if truthy(d.get("draft")) or d.get("merged_into") or link not in locs:
            skipped.append(("guide", slug, "not in sitemap/draft/merged"))
            continue
        if not page_exists("/blog/%s/" % slug):
            skipped.append(("guide", slug, "page not built"))
            continue
        cover = d.get("cover") or d.get("image")
        if not cover or not site_has(cover):
            skipped.append(("guide", slug, "no cover image"))
            continue
        board = guide_board(slug, d.get("tags") or [])
        guide_rows.append([
            fit(clean_title(d.get("title") or slug), 100), BASE + cover, board, "",
            describe(d.get("seo_description"), d.get("excerpt"), d.get("answer"),
                     re.sub(r"(?m)^#.*$", "", d.get("body") or "")[:3000]),
            link, "", guide_keywords(d, board)])

    # interleave: product, guide, product, guide ... then the rest
    merged = []
    for i in range(max(len(product_rows), len(guide_rows))):
        if i < len(product_rows):
            merged.append(product_rows[i])
        if i < len(guide_rows):
            merged.append(guide_rows[i])
    for i, r in enumerate(merged):
        day = START + dt.timedelta(days=i // len(TIMES))
        r[6] = "%sT%s" % (day.isoformat(), TIMES[i % len(TIMES)])
    rows = merged

    # verify
    errors = []
    for r in rows:
        path = r[5][len(BASE):]
        if not page_exists(path):
            errors.append("missing page " + path)
        if not site_has(r[1][len(BASE):]):
            errors.append("missing media " + r[1])
        if len(r[0]) > 100 or len(r[4]) > 480:
            errors.append("too long " + r[5])
        if re.search(r"(?i)duties included|\bDDP\b|handmade|\bNo\.?\s?1\b|\bbest\b|₹|\$|rating", r[4] + " " + r[0]):
            errors.append("truth rule " + r[5])

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8", newline="") as fh:
        w = csv.writer(fh, quoting=csv.QUOTE_MINIMAL)
        w.writerow(HEADER)
        w.writerows(rows)

    print("product pins:", len(product_rows))
    print("guide pins:", len(guide_rows))
    print("total rows:", len(rows), "| last publish:", rows[-1][6] if rows else "-")
    print("skipped:", len(skipped))
    for s in skipped:
        print("  skip", *s)
    print("errors:", len(errors))
    for e in errors:
        print("  ", e)
    print("wrote", os.path.relpath(OUT, ROOT))
    return 1 if errors else 0




# Pinterest bulk upload wants JPG/PNG: swap .webp covers for the product's JPG pin, else convert once into static/images/pins/ (28 Dec 2026)
def _jpg_pins(f):
    import csv, re, os
    try:
        from PIL import Image
    except Exception:
        Image = None
    rows = list(csv.DictReader(open(f, encoding="utf8")))
    if not rows: return
    hdr = list(rows[0].keys())
    for r in rows:
        m = r["Media URL"]
        if not m.endswith(".webp"): continue
        s = re.search(r"/images/products/(?:v2/)?([a-z0-9-]+?)-\d+\.webp$", m)
        if s and os.path.exists(f"static/images/pins/{s.group(1)}-1.jpg"):
            r["Media URL"] = f"https://bahekurtiz.com/images/pins/{s.group(1)}-1.jpg"; continue
        rel = m.replace("https://bahekurtiz.com/", ""); name = os.path.basename(rel)[:-5]; out = f"static/images/pins/{name}.jpg"
        src = "static/" + rel if os.path.exists("static/" + rel) else "_site/" + rel
        if not os.path.exists(out) and Image and os.path.exists(src):
            im = Image.open(src).convert("RGB")
            if im.width > 1000: im = im.resize((1000, round(im.height * 1000 / im.width)))
            im.save(out, "JPEG", quality=84, optimize=True)
        if os.path.exists(out): r["Media URL"] = f"https://bahekurtiz.com/images/pins/{name}.jpg"
    with open(f, "w", newline="", encoding="utf8") as o:
        w = csv.DictWriter(o, fieldnames=hdr); w.writeheader(); w.writerows(rows)

if __name__ == "__main__":
    rc = main()
    import glob as _g
    for _f in _g.glob("content/social/pinterest/all-pages-*.csv"): _jpg_pins(_f)
    sys.exit(rc)
