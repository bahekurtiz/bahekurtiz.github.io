// Product video thumbnails + facts for Google video indexing (run locally when a product video is added or changed):
//   node scripts/video-thumbs.mjs
// For every product whose "video" is an .mp4 in static/: takes a REAL frame from the video (at 1/3 of its length),
// makes a 1280x720 JPEG (the vertical frame centred on a blurred copy of itself) → static/images/video/<slug>.jpg,
// and writes duration + size to content/video-meta.json (build.mjs uses both for VideoObject, the poster and video-sitemap.xml).
// Needs ffmpeg + ffprobe. Existing thumbnails are rebuilt only if the video file changed (size + duration).
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const META = path.join(ROOT, "content/video-meta.json"), OUT = path.join(ROOT, "static/images/video");
const old = fs.existsSync(META) ? JSON.parse(fs.readFileSync(META, "utf8")) : {}; const meta = {};
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, "content/products")).filter((x) => x.endsWith(".json")).sort()) {
  const p = JSON.parse(fs.readFileSync(path.join(ROOT, "content/products", f), "utf8")), slug = f.replace(/\.json$/, "");
  const v = String(p.video || ""); if (!/\.mp4$/i.test(v)) continue;
  const file = path.join(ROOT, "static", decodeURI(v).replace(/^\//, "")); if (!fs.existsSync(file)) { console.log("missing video file:", slug, v); continue; }
  const probe = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", file]).toString();
  const j = JSON.parse(probe), dur = Math.round(Number(j.format.duration) || 0), w = j.streams[0].width, h = j.streams[0].height, bytes = fs.statSync(file).size;
  const thumb = `/images/video/${slug}.jpg`, tf = path.join(ROOT, "static", thumb);
  const same = old[slug] && old[slug].bytes === bytes && old[slug].duration === dur && fs.existsSync(tf);
  if (!same) execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", String(Math.max(1, Math.round(dur / 3))), "-i", file, "-frames:v", "1",
    "-filter_complex", "[0:v]split[a][b];[a]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,boxblur=24:2,eq=brightness=-0.06[bg];[b]scale=-2:720[fg];[bg][fg]overlay=(W-w)/2:0",
    "-q:v", "4", tf]);
  meta[slug] = { video: v, duration: dur, width: w, height: h, bytes, thumb, thumb_w: 1280, thumb_h: 720 };
  console.log(`${same ? "kept " : "made "} ${thumb}  ${dur}s  ${w}x${h}`);
}
fs.writeFileSync(META, JSON.stringify({ _help: "Written by scripts/video-thumbs.mjs – do not edit by hand.", ...meta }, null, 1) + "\n");
console.log(Object.keys(meta).length, "videos");
