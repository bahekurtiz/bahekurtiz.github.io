#!/usr/bin/env python3
"""Social search kit – Pinterest, YouTube Shorts, Instagram (owner, 17 Dec 2026 – MISSION 3).

Nothing is posted automatically: every file is a ready-to-paste draft for the owner.
Facts come only from the product files, content/settings.json and the facts the site already states
(same name, same facts, link bahekurtiz.com everywhere). No prices (they live on the site), no discounts,
no follower or review claims.

  python3 scripts/social-kit.py                  products kit: YouTube + Instagram file for every live product
                                                 that has none, 3 pins for every NEW product (added on/after
                                                 NEW_SINCE) with no pin yet, profiles.md, status.md
  python3 scripts/social-kit.py --month 2027-01  + monthly Pinterest bulk CSV (2 pins a day, ~60 a month)
  python3 scripts/social-kit.py --auto           what the GitHub bot runs: the kit, and from the 24th of a month
                                                 also next month's CSV if it does not exist yet
  python3 scripts/social-kit.py --refresh        rewrite every YouTube/Instagram file (e.g. after a fact change)
  python3 scripts/social-kit.py --count-since 2026-12-14   what was made since a date (for the Monday report)

Writes: content/social/youtube/<slug>.md, content/social/instagram/<slug>.md, content/social/profiles.md,
content/social/status.md, content/social/pinterest/<YYYY-MM>.csv, content/social/pinterest/new-products.csv,
static/images/pins/<slug>-<n>.jpg and static/images/pins/guide-<slug>.jpg (1000 px wide JPEG copies).
"""
import csv, datetime as dt, glob, io, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://bahekurtiz.com"
BRAND = "Bahe Kurtiz"
NEW_SINCE = "2026-12-17"  # products added from this day get their 3 pins automatically
OUT = os.path.join(ROOT, "content", "social")
PIN_DIR = os.path.join(ROOT, "static", "images", "pins")
TODAY = (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=5, minutes=30)).date()
PIN_TIMES = ("11:00:00", "19:30:00")
CSV_HEAD = ["Title", "Media URL", "Pinterest board", "Thumbnail", "Description", "Link", "Publish date", "Keywords"]

S = json.load(open(os.path.join(ROOT, "content", "settings.json"), encoding="utf-8"))
MOQ = re.split(r"[.(]", str(S.get("wholesale_moq") or "15–20 pieces per design"))[0].strip()
LINKS = {"instagram": "https://www.instagram.com/bahekurtiz/", "pinterest": "https://www.pinterest.com/bahekurtiz/", "youtube": "https://www.youtube.com/@bahekurtiz"}
UNIT = "made in our own unit in Sanganer, Jaipur"
B2B_FACTS = f"MOQ {MOQ} (sizes can be mixed), sample in 7–8 days, bulk about 10 days after sample approval, price on quote"

# Boards: keyword names (owner, 17 Dec). The first four are the owner's list; the rest already exist on Pinterest.
BOARDS = {
    "Indian Wedding Guest Outfits": "Indian wedding guest outfits for every function – Anarkali suits, embroidered kurta sets and festive co-ords for the mehndi, sangeet, wedding and reception. Handmade in Jaipur by Bahe Kurtiz, sizes XS–3XL with free custom fit, shipped worldwide.",
    "Block Print Kurta Sets": "Hand block print kurta sets from Sanganer, Jaipur – cotton kurta pant dupatta sets, kurta palazzo sets and co-ords in Sanganeri, Jaipuri and Bagru-style prints. Made in our own unit by Bahe Kurtiz.",
    "Anarkali Suits": "Anarkali suits for women – georgette, chinon, taffeta silk and velvet Anarkalis with gota, sequin and zardozi work, for weddings, festivals and parties. Handmade in Jaipur, sizes XS–3XL with free custom fit.",
    "Private Label Kurtis – Jaipur Manufacturer": f"Private label kurti and clothing manufacturer in Jaipur, India – kurtis, kurta sets, co-ords, Anarkalis and dresses under your own label. {B2B_FACTS[0].upper() + B2B_FACTS[1:]}. GST, MSME (Udyam) and IEC registered.",
    "Cotton Kurta Sets & Co-ords": "Breathable cotton kurta sets and co-ord sets for summer, office and everyday wear – embroidered, printed and hand block printed, made in Jaipur by Bahe Kurtiz.",
    "Kurtis & Tunic Tops": "Short kurtis and cotton tunic tops to wear with jeans – hand block print, embroidered and printed tunics, made in Jaipur by Bahe Kurtiz.",
    "Block Print & Cotton Dresses": "Cotton and hand block print dresses – maxi, midi and summer dresses made in Jaipur by Bahe Kurtiz.",
    "Haldi & Mehendi Outfits": "Haldi and mehendi outfits for guests – yellow, green, pink and bandhani kurta sets and Anarkalis you can sit and dance in. Handmade in Jaipur.",
}
PLAYLISTS = [
    ("Anarkali Suits | Wedding Guest Outfits", "Anarkali suits for weddings, sangeet and receptions – fabric, colour and fit in under a minute each."),
    ("Block Print Kurta Sets from Jaipur", "Hand block print cotton kurta sets made in our Sanganer, Jaipur unit."),
    ("Kurtis & Tunic Tops for Jeans", "Short kurtis and cotton tunic tops – easy everyday Indian wear."),
    ("Co-ord Sets & Dresses", "Indian co-ord sets and cotton dresses for summer, brunch and travel."),
    ("Private Label Kurti Manufacturer – Behind the Scenes", f"How we make clothes for boutiques and brands: {B2B_FACTS}."),
]
BLOCK = {"Hand Block Print", "Jaipuri Print", "Sanganeri Print", "Bagru Print", "Dabu Print"}
WED = {"Wedding Guest", "Sangeet", "Reception", "Wedding", "Party", "Mehndi", "Haldi & Mehndi"}
TAG = {  # search word -> hashtag
    "anarkali suit": "#AnarkaliSuit", "wedding guest outfit": "#WeddingGuestOutfit", "indian wedding guest outfit": "#IndianWeddingGuest",
    "block print kurta set": "#BlockPrintKurtaSet", "kurta set for women": "#KurtaSet", "cotton kurta set": "#CottonKurtaSet",
    "co-ord set": "#CoordSet", "short kurti for jeans": "#KurtiWithJeans", "cotton tunic top": "#TunicTop", "block print kurti": "#BlockPrintKurti",
    "block print dress": "#BlockPrintDress", "cotton maxi dress": "#CottonDress", "cotton dress": "#CottonDress", "mehendi outfit": "#MehendiOutfit", "haldi outfit": "#HaldiOutfit",
}


def arr(v):
    if isinstance(v, list):
        return [str(x) for x in v if str(x).strip()]
    if isinstance(v, str) and v.strip().startswith("["):
        try:
            return [str(x) for x in json.loads(v.replace("'", '"'))]
        except Exception:
            return []
    return [v] if v else []


def slugify(s):
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s.lower())).strip("-")


def clean_title(p):
    t = str(p.get("title") or "").strip()
    if " – " in t and len(t) > 60:  # "… Tunic Top for Women – Short Kurti for Jeans" → the product part only
        t = t.split(" – ")[0]
    t = re.sub(r"\s+for\s+Wom[a-z]*\b", "", t, flags=re.I)
    return re.sub(r"\s+", " ", t).strip(" –-")


def plain(md):
    t = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", md or "")
    t = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", t)
    return re.sub(r"[*_#>`]", "", t)


def sentences(md, limit=240):
    out = ""
    for s in re.split(r"(?<=[.!?])\s+", re.sub(r"\s+", " ", plain(md)).strip()):
        if len(out) + len(s) + 1 > limit and out:
            break
        out = (out + " " + s).strip()
    return out


def fit(s, n):
    if len(s) <= n:
        return s
    cut = s[: n + 1].rsplit(" ", 1)[0].rstrip(" ,–-:|&")
    return cut


def size_range(p):
    sz = arr(p.get("sizes"))
    return f"{sz[0]}–{sz[-1]}" if len(sz) > 1 else (sz[0] if sz else "XS–3XL")


def products():
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, "content", "products", "*.json"))):
        p = json.load(open(f, encoding="utf-8"))
        if str(p.get("draft")).lower() == "true" or (p.get("launchDay") and str(p["launchDay"]) > TODAY.isoformat()):
            continue
        p["slug"] = slugify(os.path.basename(f)[:-5])
        p["url"] = f"{SITE}/products/{p['slug']}/"
        p["imgs"] = arr(p.get("images"))
        if p["imgs"]:
            out.append(p)
    return out


def keywords(p):
    cat, craft, occ = str(p.get("category") or ""), set(arr(p.get("print_work"))), set(arr(p.get("occasion")))
    cotton, block = "cotton" in str(p.get("fabric") or "").lower(), bool(craft & BLOCK)
    k = []
    if cat.startswith("Anarkali"):
        k += ["anarkali suit"] + (["wedding guest outfit", "indian wedding guest outfit"] if occ & WED else []) + ["anarkali suit for women"]
    elif "Set" in cat and cat != "Co-ord Set":
        k += (["block print kurta set"] if block else []) + ["kurta set for women"] + (["cotton kurta set"] if cotton else [])
        k += ["wedding guest outfit"] if occ & WED else []
    elif cat == "Co-ord Set":
        k += ["co-ord set", "indian co-ord set for women"] + (["block print co-ord set"] if block else [])
    elif cat in ("Tunic", "Kurti"):
        k += ["short kurti for jeans"] + (["block print kurti"] if block else []) + (["cotton tunic top"] if cotton else ["tunic top for women"])
    elif cat == "Dress":
        maxi = "maxi" in str(p.get("title") or "").lower()
        k += (["block print dress"] if block else []) + ([("cotton maxi dress" if maxi else "cotton dress")] if cotton else ["indian summer dress"])
    else:
        k += [cat.lower()]
    if occ & {"Mehndi", "Haldi & Mehndi", "Haldi"}:
        k += ["mehendi outfit"] + (["haldi outfit"] if occ & {"Haldi", "Haldi & Mehndi"} else [])
    if block:
        k += ["hand block print"]
    k += ["jaipur " + ("kurta set" if "Kurta" in cat else "co-ord set" if cat == "Co-ord Set" else "anarkali" if cat.startswith("Anarkali") else cat.lower())]
    seen, res = set(), []
    for x in k:
        if x not in seen:
            seen.add(x)
            res.append(x)
    return res[:8]


def hashtags(p, kw):
    h = ["#BaheKurtiz"] + [TAG[k] for k in kw if k in TAG]
    if set(arr(p.get("print_work"))) & BLOCK:
        h.append("#HandBlockPrint")
    h += ["#JaipurFashion", "#IndianWear", "#MadeInJaipur"]
    seen, res = set(), []
    for x in h:
        if x.lower() not in seen:
            seen.add(x.lower())
            res.append(x)
    return res[:8]


def facts(p):
    crafts = [c for c in arr(p.get("print_work")) if c != "Solid"]
    bits = [str(p.get("fabric") or "").strip()] + crafts[:2] + [f"sizes {size_range(p)} + free custom fit", UNIT]
    ships = "ships worldwide from Jaipur" if str(p.get("ships_abroad")).lower() != "false" else "ships across India from Jaipur"
    return " · ".join(b for b in bits if b) + f" · {ships}"


def utm(url, src, camp):
    return f"{url}?utm_source={src}&utm_medium=social&utm_campaign={camp}"


def cap(s):
    return s[:1].upper() + s[1:]


SMALL = {"for", "and", "or", "of", "to", "in", "with", "a", "an", "the"}


def title_case(s):
    return " ".join(w if w.isupper() else (w if (i and w in SMALL) else w[:1].upper() + w[1:]) for i, w in enumerate(s.split()))


# ---------- YouTube + Instagram ----------
def youtube_md(p):
    kw = keywords(p)
    t = clean_title(p)
    title = fit(f"{title_case(kw[0])}: {t}", 90) + " #Shorts"
    vid = str(p.get("video") or "").strip()
    video = (f"Reel already shot – upload it as a Short: {SITE}{vid if vid.startswith('/') else '/' + vid}" if vid else
             "No reel yet – a 15–20 second vertical slideshow of these photos works as a Short:\n" + "\n".join(f"  - {SITE}{i}" for i in p["imgs"][:6]))
    tags = []
    for x in kw + [BRAND, "Bahe Kurtiz Jaipur", str(p.get("fabric") or ""), *arr(p.get("print_work"))[:2], "indian ethnic wear", "handmade in jaipur"]:
        if x and x.lower() not in [y.lower() for y in tags] and len(", ".join(tags + [x])) <= 480:
            tags.append(x)
    desc = "\n".join([
        f"{cap(kw[0])} – {p.get('style_name') or t} by {BRAND}, {UNIT}.",
        "",
        sentences(p.get("description"), 300),
        "",
        cap(facts(p)) + ".",
        f"Shop: {utm(p['url'], 'youtube', 'shorts')}",
        f"Wholesale & private label: {B2B_FACTS} – {SITE}/wholesale/",
        "",
        " ".join(hashtags(p, kw)[1:3] + ["#Shorts"]),
    ])
    return f"""# YouTube Short – {p.get('style_name') or t}

> Draft for the owner – copy, check, post yourself. Same name ({BRAND}) and link (bahekurtiz.com) as every other channel. No price in the video text: prices live on the site.

- **Product:** {p['url']}
- **Search words:** {", ".join(kw)}
- **Video:** {video}

## Title (≤ 100 characters)

{title}

## Description

{desc}

## Tags

{", ".join(tags)}

## Playlist

{playlist_for(p)}
"""


def playlist_for(p):
    cat = str(p.get("category") or "")
    if cat.startswith("Anarkali"):
        return PLAYLISTS[0][0]
    if set(arr(p.get("print_work"))) & BLOCK and "Set" in cat:
        return PLAYLISTS[1][0]
    if cat in ("Tunic", "Kurti"):
        return PLAYLISTS[2][0]
    if cat in ("Co-ord Set", "Dress"):
        return PLAYLISTS[3][0]
    return PLAYLISTS[1][0] if "Set" in cat else PLAYLISTS[3][0]


def instagram_md(p):
    kw = keywords(p)
    t = clean_title(p)
    name = p.get("style_name") or t
    colour = str(p.get("color_custom") or p.get("color") or "").strip()
    crafts = ", ".join(c.lower() for c in arr(p.get("print_work"))[:2] if c != "Solid")
    base_col = str(p.get("color") or "").strip()
    alt = fit(f"{t}{' in ' + colour if colour and base_col.lower() not in t.lower() else ''} – {str(p.get('fabric') or '').lower()}{', ' + crafts if crafts else ''}, by {BRAND}, Jaipur", 300)
    caption = "\n".join([
        f"{cap(kw[0])}: meet {name} – {t}.",
        "",
        sentences(p.get("description"), 400),
        "",
        cap(facts(p)) + ".",
        f"Shop: link in bio, or bahekurtiz.com/products/{p['slug']}/",
        f"Boutiques & brands: wholesale and private label from {MOQ} – DM us.",
        "",
        " ".join(hashtags(p, kw)),
    ])
    photos = "\n".join(f"{i + 1}. {SITE}{img}" for i, img in enumerate(p["imgs"][:10]))
    return f"""# Instagram – {name}

> Draft for the owner – copy, check, post yourself (the owner posts). First line carries the search word; no price, no discount, no giveaway or follower claims.

- **Product:** {p['url']}
- **Location tag:** Jaipur, Rajasthan, India
- **Search words:** {", ".join(kw)}

## Caption

{caption}

## Alt text (Advanced settings → Accessibility → Write alt text)

{alt}

## Photos for the carousel

{photos}
"""


# ---------- Pinterest ----------
def pin_image(src_rel, out_name):
    """1000 px wide JPEG copy of a site image (same as the 9 Dec pins). Returns the public URL or None."""
    out = os.path.join(PIN_DIR, out_name)
    if not os.path.exists(out):
        src = os.path.join(ROOT, "static", src_rel.lstrip("/"))
        if not os.path.exists(src):
            return None
        from PIL import Image
        im = Image.open(src).convert("RGB")
        if im.width > 1000:
            im = im.resize((1000, round(im.height * 1000 / im.width)), Image.LANCZOS)
        os.makedirs(PIN_DIR, exist_ok=True)
        im.save(out, "JPEG", quality=86, optimize=True, progressive=True)
    return f"{SITE}/images/pins/{out_name}"


def board_for(p, i):
    cat, craft, occ = str(p.get("category") or ""), set(arr(p.get("print_work"))), set(arr(p.get("occasion")))
    if cat.startswith("Anarkali"):
        return "Indian Wedding Guest Outfits" if occ & WED and i % 2 == 1 else "Anarkali Suits"
    if cat == "Co-ord Set":
        return "Indian Wedding Guest Outfits" if occ & WED and i % 2 == 0 else "Cotton Kurta Sets & Co-ords"
    if "Set" in cat:
        if craft & BLOCK:
            return "Block Print Kurta Sets"
        if occ & WED and i % 2 == 0:
            return "Indian Wedding Guest Outfits"
        return "Cotton Kurta Sets & Co-ords"
    if cat in ("Tunic", "Kurti"):
        return "Kurtis & Tunic Tops"
    return "Block Print & Cotton Dresses"


def product_pin(p, i, when, camp, nth=None):
    url = pin_image(p["imgs"][i], f"{p['slug']}-{i + 1}.jpg")
    if not url:
        return None
    kw = keywords(p)
    t = clean_title(p)
    title = fit(f"{title_case(kw[i % min(2, len(kw))])}: {t}", 100)
    desc = fit(f"{sentences(p.get('description'), 260)} {cap(facts(p))}.", 495)
    return [title, url, board_for(p, i if nth is None else nth), "", desc, utm(p["url"], "pinterest", camp), when, ", ".join(kw[:5])]


def b2b_pin(p, i, when, camp, page):
    url = pin_image(p["imgs"][i], f"{p['slug']}-{i + 1}.jpg")
    if not url:
        return None
    cat = str(p.get("category") or "Kurti")
    plural = cat if cat.endswith("s") else cat + "s"
    who = {"usa": "US", "uk": "UK", "uae": "UAE", "australia": "Australian", "canada": "Canadian"}.get(page.rstrip("/").split("-")[-1])
    title = fit(f"Private Label {plural} Made in Jaipur{' for ' + who + ' Boutiques' if who else ''} – Your Label, MOQ {MOQ.split(' per')[0]}", 100)
    desc = fit(f"We make {plural.lower()} like {p.get('style_name') or 'this one'} under your own label in our Sanganer, Jaipur unit: {B2B_FACTS}. "
               f"Neck label, hang tag and packaging your way. GST, MSME (Udyam) and IEC registered – we export with a commercial invoice.", 495)
    return [title, url, "Private Label Kurtis – Jaipur Manufacturer", "", desc, utm(f"{SITE}/{page}", "pinterest", camp), when,
            "private label kurti manufacturer, clothing manufacturer india, wholesale kurtis, kurti manufacturer jaipur"]


def guides():
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, "content", "blog", "*.json"))):
        b = json.load(open(f, encoding="utf-8"))
        if b.get("draft") is True or str(b.get("draft")).lower() == "true" or str(b.get("date", "9999"))[:10] > TODAY.isoformat():
            continue
        slug = os.path.basename(f)[:-5]
        if not b.get("cover") or not re.search(r"wedding|mehndi|mehendi|sangeet|haldi|reception|engagement|roka", slug):
            continue
        out.append((slug, b))
    return out


def guide_pin(slug, b, when, camp):
    url = pin_image(b["cover"], f"guide-{slug}.jpg")
    if not url:
        return None
    ans = " ".join(b["answer"]) if isinstance(b.get("answer"), list) else (b.get("excerpt") or "")
    title = fit(re.sub(r"\s*\|\s*Bahe Kurtiz$", "", b.get("seo_title") or b["title"]), 100)
    desc = fit(re.sub(r"\s+", " ", plain(ans)).strip() + " Read the full guide with photos.", 495)
    mehndi = re.search(r"mehndi|mehendi|haldi", slug)
    board = "Haldi & Mehendi Outfits" if mehndi else "Indian Wedding Guest Outfits"
    kw = ", ".join(dict.fromkeys(w for w in [re.sub(r"\s*[:(–|].*$", "", title).lower(), "mehendi outfit" if mehndi else "indian wedding guest outfit", "wedding guest outfit ideas"] if w))
    return [title, url, board, "", desc, utm(f"{SITE}/blog/{slug}/", "pinterest", camp), when, kw]


def all_csvs():
    return sorted(glob.glob(os.path.join(ROOT, "content", "pinterest-bulk-*.csv")) + glob.glob(os.path.join(OUT, "pinterest", "*.csv")))


def read_rows(f):
    with open(f, newline="", encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def pinned():
    """{slug: number of pins in any CSV}, set of media URLs used, last scheduled date."""
    count, media, last = {}, set(), None
    for f in all_csvs():
        for r in read_rows(f):
            media.add(r.get("Media URL", ""))
            m = re.search(r"/products/([^/?]+)/", r.get("Link", ""))
            if m:
                count[m.group(1)] = count.get(m.group(1), 0) + 1
            d = (r.get("Publish date") or "")[:10]
            if d and (last is None or d > last):
                last = d
    return count, media, last


def write_csv(path, rows, append=False):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    new = not (append and os.path.exists(path))
    with open(path, "a" if not new else "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh, lineterminator="\r\n")
        if new:
            w.writerow(CSV_HEAD)
        w.writerows(rows)


def month_csv(ym, force=False):
    path = os.path.join(OUT, "pinterest", f"{ym}.csv")
    if os.path.exists(path) and not force:
        return path, 0
    y, m = map(int, ym.split("-"))
    first = dt.date(y, m, 1)
    nxt = dt.date(y + (m == 12), m % 12 + 1, 1)
    count, media, last = pinned()
    start = max(first, (dt.date.fromisoformat(last) + dt.timedelta(days=1)) if last and last >= first.isoformat() else first, TODAY + dt.timedelta(days=1))
    slots = []
    d = start
    while d < nxt:
        slots += [f"{d.isoformat()}T{t}" for t in PIN_TIMES]
        d += dt.timedelta(days=1)
    camp = "pins_" + first.strftime("%b%Y").lower()
    ps = products()
    # least-pinned first, then bestsellers/featured, then newest
    ps.sort(key=lambda p: (count.get(p["slug"], 0), str(p.get("bestseller")).lower() != "true", str(p.get("featured")).lower() != "true", str(p.get("added_on") or "")[::-1]))
    gs = guides()
    b2b_pages = ["private-label-kurti-manufacturer-india/", "private-label-kurti-manufacturer-usa/", "private-label-kurti-manufacturer-uk/",
                 "private-label-kurti-manufacturer-uae/", "private-label-kurti-manufacturer-australia/", "private-label-kurti-manufacturer-canada/",
                 "wholesale/", "hand-block-print-kurti-manufacturer-jaipur/"]
    rows, used, pi, gi, bi = [], set(media), 0, 0, 0
    for n, when in enumerate(slots):
        row = None
        kind = "b2b" if n % 8 == 7 else ("guide" if n % 5 == 4 else "product")
        tries = 0
        while row is None and tries < len(ps) * 4 + len(gs) + 10:
            tries += 1
            if kind == "guide" and gi < len(gs):
                slug, b = gs[gi]
                gi += 1
                if f"{SITE}/images/pins/guide-{slug}.jpg" in used:
                    continue
                row = guide_pin(slug, b, when, camp)
            elif kind == "b2b":
                p = ps[(bi * 7 + 3) % len(ps)]
                i = 1 if len(p["imgs"]) > 1 else 0
                row = b2b_pin(p, i, when, camp, b2b_pages[bi % len(b2b_pages)])
                bi += 1
            else:
                p = ps[pi % len(ps)]
                pi += 1
                free = [i for i in range(len(p["imgs"])) if f"{SITE}/images/pins/{p['slug']}-{i + 1}.jpg" not in used]
                if not free:
                    continue
                done = sum(1 for u in used if f"/images/pins/{p['slug']}-" in u)
                row = product_pin(p, free[0], when, camp, nth=done)
            if kind == "guide" and gi >= len(gs) and row is None:
                kind = "product"
        if row:
            used.add(row[1])
            rows.append(row)
    write_csv(path, rows)
    return path, len(rows)


def new_product_pins():
    count, media, last = pinned()
    path = os.path.join(OUT, "pinterest", "new-products.csv")
    rows, day = [], TODAY + dt.timedelta(days=1)
    for p in products():
        if str(p.get("added_on") or "") < NEW_SINCE or count.get(p["slug"], 0) > 0:
            continue
        for k, i in enumerate(range(min(3, len(p["imgs"])))):
            row = product_pin(p, i, f"{(day + dt.timedelta(days=k)).isoformat()}T15:00:00", "pins_new_products")
            if row:
                rows.append(row)
        day += dt.timedelta(days=1)
    if rows:
        write_csv(path, rows, append=True)
    return len(rows)


# ---------- profiles + status ----------
def profiles_md():
    boards = "\n".join(f"### {k}\n\n{v}\n" for k, v in BOARDS.items())
    pls = "\n".join(f"- **{n}** – {d}" for n, d in PLAYLISTS)
    return f"""# One name, one set of facts – Pinterest, YouTube, Instagram

> Owner copies these once into each profile. Same name ({BRAND}), same link (bahekurtiz.com), same facts as the website.
> Profiles: Instagram {LINKS['instagram']} · Pinterest {LINKS['pinterest']} · YouTube {LINKS['youtube']}

## Facts (use only these)

- {BRAND} – women's Indian ethnic wear, {UNIT}.
- Kurta sets, Anarkali suits, co-ord sets, kurtis, tunics and dresses – hand block print, embroidered and printed.
- Sizes XS–3XL with free custom fit. Ships across India and worldwide from Jaipur.
- Wholesale & private label: {B2B_FACTS}. GST, MSME (Udyam) and IEC registered (numbers only to buyers on request).
- Website: https://bahekurtiz.com · WhatsApp +91 7073350886

## YouTube channel description

{BRAND} makes women's Indian ethnic wear in our own unit in Sanganer, Jaipur: Anarkali suits for wedding guests, hand block print kurta sets, co-ord sets, kurtis and cotton dresses. Short videos show each outfit up close – fabric, print, fit and how to style it for a wedding, mehndi, office or summer day. Sizes XS–3XL with free custom fit, shipped across India and worldwide. Boutiques and brands: wholesale and private label from {MOQ}. Shop: https://bahekurtiz.com

**Channel keywords:** anarkali suit, wedding guest outfit, indian wedding guest outfit, block print kurta set, kurta set for women, jaipur kurti, private label kurti manufacturer

## YouTube playlists

{pls}

## Instagram bio (≤ 150 characters)

Anarkalis, block print kurta sets & co-ords · made in our Jaipur unit · XS–3XL + free custom fit · ships worldwide ↓ bahekurtiz.com

## Pinterest profile

- **Name:** {BRAND} | Indian Wedding Guest Outfits & Block Print Kurta Sets
- **About:** Women's Indian ethnic wear made in our own unit in Sanganer, Jaipur – Anarkali suits, hand block print kurta sets, co-ords and kurtis. Sizes XS–3XL, free custom fit, ships worldwide. Wholesale & private label.
- **Website:** https://bahekurtiz.com (claimed – rich pins come from the product and article tags on every page)

## Pinterest boards (name + description) – create the new ones once with exactly these names

{boards}"""


def status():
    yt = len(glob.glob(os.path.join(OUT, "youtube", "*.md")))
    ig = len(glob.glob(os.path.join(OUT, "instagram", "*.md")))
    lines = [f"- `{os.path.relpath(f, ROOT)}` – {len(read_rows(f))} pins" for f in all_csvs()]
    return f"""# Social kit – status

Updated {TODAY.isoformat()} by `scripts/social-kit.py`.

- YouTube Shorts drafts: **{yt}** (`content/social/youtube/`)
- Instagram captions: **{ig}** (`content/social/instagram/`)
- Pinterest bulk CSVs (upload in Pinterest → Create → Bulk create pins):
""" + "\n".join(lines) + "\n"


def count_since(since):
    def git(*a):
        return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout
    added = git("log", f"--since={since}T00:00:00+05:30", "--diff-filter=A", "--name-only", "--format=").split()
    yt = sum(1 for f in added if f.startswith("content/social/youtube/"))
    ig = sum(1 for f in added if f.startswith("content/social/instagram/"))
    base = git("rev-list", "-1", f"--before={since}T00:00:00+05:30", "HEAD").strip()
    pins = 0
    for f in all_csvs():
        rel = os.path.relpath(f, ROOT)
        old = git("show", f"{base}:{rel}") if base else ""
        pins += len(read_rows(f)) - (len(list(csv.DictReader(io.StringIO(old)))) if old else 0)
    print(f"since {since}: pins {pins} · YouTube Shorts drafts {yt} · Instagram captions {ig}")


def main(argv):
    if "--count-since" in argv:
        return count_since(argv[argv.index("--count-since") + 1])
    refresh = "--refresh" in argv
    made = {"youtube": 0, "instagram": 0}
    for p in products():
        for kind, fn in (("youtube", youtube_md), ("instagram", instagram_md)):
            path = os.path.join(OUT, kind, p["slug"] + ".md")
            if refresh or not os.path.exists(path):
                os.makedirs(os.path.dirname(path), exist_ok=True)
                text = fn(p)
                if not os.path.exists(path) or open(path, encoding="utf-8").read() != text:
                    open(path, "w", encoding="utf-8").write(text)
                    made[kind] += 1
    np_ = new_product_pins()
    month = None
    if "--month" in argv:
        month = argv[argv.index("--month") + 1]
    elif "--auto" in argv and TODAY.day >= 24:
        n = dt.date(TODAY.year + (TODAY.month == 12), TODAY.month % 12 + 1, 1)
        month = n.strftime("%Y-%m")
    mrows = 0
    if month:
        path, mrows = month_csv(month, force="--force" in argv)
        print(f"Pinterest {month}: {mrows} pins → {os.path.relpath(path, ROOT)}" if mrows else f"Pinterest {month}: already there ({os.path.relpath(path, ROOT)})")
    open(os.path.join(OUT, "profiles.md"), "w", encoding="utf-8").write(profiles_md())
    open(os.path.join(OUT, "status.md"), "w", encoding="utf-8").write(status())
    print(f"YouTube drafts {made['youtube']} · Instagram captions {made['instagram']} · new-product pins {np_}")


if __name__ == "__main__":
    main(sys.argv[1:])
