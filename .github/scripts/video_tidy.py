#!/usr/bin/env python3
"""Owner uploads a product video in the dashboard (any file name, e.g. "WhatsApp Video 2027-01-05 at 10.12.33.mp4").
This renames it to static/media/products/<product-slug>.mp4 (clean, descriptive URL for Google video search),
points the product's "video" field at the new name and sets "video_date" (date in the old file name, else today),
so build.mjs always emits VideoObject + video-sitemap.xml. Run by .github/workflows/video-seo.yml (added 26 Dec 2026)."""
import json, os, re, subprocess, glob, datetime, urllib.parse
changed = 0
today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).date().isoformat()
for f in sorted(glob.glob("content/products/*.json")):
    slug = os.path.basename(f)[:-5]
    raw = open(f, encoding="utf-8").read()
    d = json.loads(raw)
    v = str(d.get("video") or "")
    if not v.lower().endswith(".mp4"):
        continue
    old_rel = urllib.parse.unquote(v).lstrip("/")
    old_file = os.path.join("static", old_rel)
    new_url = f"/media/products/{slug}.mp4"
    new_file = os.path.join("static", new_url.lstrip("/"))
    if not os.path.exists(old_file):
        print("missing video file:", slug, v)
        continue
    need_date = not re.fullmatch(r"\d{4}-\d\d-\d\d", str(d.get("video_date") or ""))
    if os.path.normpath(old_file) == os.path.normpath(new_file) and not need_date:
        continue
    if os.path.normpath(old_file) != os.path.normpath(new_file):
        if os.path.exists(new_file):
            os.remove(new_file)  # an older video of this product is replaced by the new upload
            subprocess.run(["git", "rm", "-q", "--cached", "--ignore-unmatch", new_file], check=False)
        subprocess.run(["git", "mv", "-f", old_file, new_file], check=True)
    m = re.search(r"(20\d\d-\d\d-\d\d)", old_rel)
    if need_date:
        d["video_date"] = m.group(1) if m else today
    d["video"] = new_url
    indent = 2 if raw.startswith('{\n  "') else 1
    open(f, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, indent=indent) + "\n")
    changed += 1
    print(f"{slug}: {v} -> {new_url} (video_date {d['video_date']})")
print("videos tidied:", changed)
