// Unlive-post guard (owner, 2 Dec 2026): a blog post with a future date or draft:true must never appear in any public file –
// sitemap, RSS, llms.txt, blog lists, related posts, internal links, feeds, data JSON – so Google never finds the URL before it is live.
// The only allowed place is _redirects (future posts: temporary 302 to /blog/; drafts: 301 to their same-topic page).
// Runs at the end of `node build.mjs`; a leak stops the build (and so the deploy).
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "_site");
const today = new Date().toISOString().slice(0, 10); // same rule as build.mjs posts filter
const dir = path.join(ROOT, "content/blog");
const unlive = [];
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
  if (!f.endsWith(".json")) continue;
  let b; try { b = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch { continue; }
  const slug = f.replace(/\.json$/, "");
  if (b.draft === true || String(b.date || today).slice(0, 10) > today) unlive.push(slug);
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const re = unlive.length ? new RegExp(`(?:blog|stories)/(${unlive.map(esc).join("|")})(?![a-z0-9-])`) : null;
const SKIP = new Set(["_redirects"]);
const leaks = [];
const walk = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, n.name);
  if (n.isDirectory()) { walk(p); continue; }
  if (SKIP.has(n.name) || !/\.(html|xml|txt|json|jsonl|tsv|csv|js|md|webmanifest)$/.test(n.name)) continue;
  const m = re && fs.readFileSync(p, "utf8").match(re); if (m) leaks.push(`${path.relative(OUT, p)} → ${m[0]}`); } };
if (re && fs.existsSync(OUT)) walk(OUT);
if (leaks.length) { console.error(`unlive-guard: ${leaks.length} file(s) mention a future/draft post:\n  ` + leaks.slice(0, 20).join("\n  ")); process.exit(1); }
console.log(`unlive-guard: ${unlive.length} future/draft posts – none appear in the public files`);
