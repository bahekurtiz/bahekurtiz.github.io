// URL guard (owner rule 30 Nov 2026: "aisi problems dobara nahi aani chahiye").
// Every URL the site has EVER published is remembered in content/known-urls.txt. On each build, any remembered URL
// that has no page and no redirect gets an automatic 301 to its nearest live section, so Google never finds a new 404
// when a page is renamed, merged or removed. The list grows by itself from the sitemap.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "_site"), LIST = path.join(ROOT, "content/known-urls.txt"), RED = path.join(OUT, "_redirects");
const norm = (p) => { p = String(p || "").trim().replace(/^https?:\/\/[^/]+/, "").split(/[?#]/)[0]; if (!p.startsWith("/") || p.includes("*") || /\s/.test(p)) return ""; return p; };
const known = new Set(fs.existsSync(LIST) ? fs.readFileSync(LIST, "utf8").split("\n").map(norm).filter(Boolean) : []);
const sm = fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8");
for (const m of sm.matchAll(/<loc>([^<]+)<\/loc>/g)) { const p = norm(m[1]); if (p && !/\.(webp|jpe?g|png|xml|txt)$/i.test(p)) known.add(p); }
const lines = fs.readFileSync(RED, "utf8").split("\n");
const exact = new Set(), wild = [];
for (const l of lines) { const s = l.trim().split(/\s+/)[0]; if (!s || s.startsWith("#")) continue; if (s.endsWith("/*")) wild.push(s.slice(0, -1)); else exact.add(s.replace(/\/+$/, "") || "/"); }
const exists = (p) => { const f = path.join(OUT, p.replace(/^\//, "")); return fs.existsSync(path.join(f, "index.html")) || (fs.existsSync(f) && fs.statSync(f).isFile()); };
const live = (p) => p && exists(p);
const nearest = (p) => {
  const sec = { products: "/shop/", collections: "/shop/", stories: "/blog/", blog: "/blog/", occasion: "/shop/", craft: "/shop/", festival: "/festival/", hi: "/hi/", fr: "/fr/", de: "/de/", ja: "/ja/", ru: "/ru/" };
  const parts = p.split("/").filter(Boolean);
  for (let i = parts.length - 1; i > 0; i--) { const up = "/" + parts.slice(0, i).join("/") + "/"; if (live(up)) return up; }
  const s = sec[parts[0]]; return s && live(s) ? s : "/";
};
const added = [];
for (const p of [...known].sort()) {
  const bare = p.replace(/\/+$/, "") || "/";
  if (exists(p) || exact.has(bare) || wild.some((w) => p.startsWith(w))) continue;
  const to = nearest(p); added.push(`${bare} ${to} 301`, `${bare}/ ${to} 301`);
}
if (added.length) fs.appendFileSync(RED, "\n# url-guard: once-published URLs with no page any more → nearest live section (automatic)\n" + added.join("\n") + "\n");
fs.writeFileSync(LIST, [...known].sort().join("\n") + "\n");
console.log(`url-guard: ${known.size} known URLs remembered, ${added.length / 2} without a page now sent to the nearest section${added.length ? " – give them a better target in content/redirects.txt: " + added.filter((_, i) => i % 2 === 0).map((x) => x.split(" ")[0]).slice(0, 8).join(", ") : ""}`);
