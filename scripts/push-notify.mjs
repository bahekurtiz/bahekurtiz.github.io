// 🔔 Follow notifications – daily (~18:01 IST), owner 2 Jan 2027.
// Picks at most ONE message a day: manual (content/push-messages.json) > sale starting today > new products (added in the last 2 days).
// Sends through /api/push (op=send, x-key INQ_KEY), then logs the follower count in content/reports/followers-daily.md.
import fs from "node:fs";
import { execSync } from "node:child_process";
const SITE = "https://bahekurtiz.com", KEY = process.env.INQ_KEY || "", DRY = process.argv.includes("--dry");
const today = new Date(Date.now() + 198e5).toISOString().slice(0, 10);
const S = JSON.parse(fs.readFileSync("content/settings.json", "utf8"));
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
const cands = [];
try { for (const m of JSON.parse(fs.readFileSync("content/push-messages.json", "utf8")).messages || []) if (m && m.date === today && m.id && m.title) cands.push(m); } catch {}
for (const c of S.coupons || []) if (c && c.active !== false && c.sale && String(c.start).slice(0, 10) === today) {
  const intl = /Int/.test(c.market || ""), india = /India|₹/.test(c.market || "") && !intl;
  cands.push({ id: `sale-${String(c.code).toUpperCase()}-${today}`, title: `${String(c.sale).split(" – ")[0]}: ${Number(c.sale_percent) || Number(c.value)}% off everything`, body: `Code ${String(c.code).toUpperCase()}, applied at checkout${String(c.sale).includes(" – ") ? " – " + String(c.sale).split(" – ")[1] : ""}. Hand-finished in Jaipur.`, url: "/", ...(intl ? { skip_cc: ["IN"] } : {}), ...(india ? { only: "IN" } : {}) });
}
let added = [];
try { added = execSync('git log --since="2 days ago" --diff-filter=A --name-only --format= -- content/products', { encoding: "utf8" }).split("\n").filter((f) => f.endsWith(".json") && fs.existsSync(f)); } catch {}
if (added.length) {
  let live = []; try { live = (await (await fetch(SITE + "/products.json")).json()).products || []; } catch {}
  for (const f of added) { const p = JSON.parse(fs.readFileSync(f, "utf8")); if (p.draft || p.coming || p.in_stock === false) continue;
    const L = live.find((x) => x.title === p.title); if (!L) continue; // not live yet
    const short = p.title.split(" – ").pop().length < 30 && p.title.includes(" – ") ? p.title.split(" – ").pop() : "";
    cands.push({ id: `new-${L.id}`, title: `New in${short ? ": " + short : ""} ✨`.slice(0, 60), body: `${p.title.split(" – ")[0]} – ${inr(L.price_inr)} / US$${L.price_usd}. Made in our own unit in Jaipur.`.slice(0, 160), url: new URL(L.url).pathname }); }
}
console.log("today", today, "candidates:", cands.map((c) => c.id));
let sentId = "", sentN = 0;
const post = (b) => fetch(SITE + "/api/push", { method: "POST", headers: { "content-type": "application/json", "x-key": KEY }, body: JSON.stringify(b) }).then((r) => r.json());
if (!KEY) console.log("INQ_KEY missing – nothing sent");
else if (!DRY) for (const c of cands) {
  if (c.only) continue; // India-only sale: needs a per-country send (not used yet)
  let r = await post({ op: "send", ...c });
  if (r.skipped) { console.log("already sent:", c.id); continue; }
  if (!r.ok) { console.log("send failed:", c.id, r); break; }
  sentId = c.id; sentN = r.sent || 0;
  while (r.next) { r = await post({ op: "send", ...c, cursor: r.next }); sentN += r.sent || 0; }
  break; // max one notification a day
}
let n = "?"; try { n = (await (await fetch(SITE + "/api/push?op=count&t=" + Date.now())).json()).followers; } catch {}
const file = "content/reports/followers-daily.md";
const head = "# 🔔 Followers (web push) – daily\n\nReal count of phones/browsers that tapped 🔔 Follow and allowed notifications (expired ones are removed when a notification bounces). Live: https://bahekurtiz.com/api/push?op=count\n\n| Date (IST) | Followers | Notification sent today |\n|---|---|---|\n";
const old = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").filter((l) => /^\| \d{4}-/.test(l) && !l.startsWith(`| ${today} `)) : [];
if (!DRY) fs.writeFileSync(file, head + [`| ${today} | ${n} | ${sentId ? `${sentId} → ${sentN} phones` : "–"} |`, ...old].join("\n") + "\n");
console.log("followers", n, "sent", sentId || "none", sentN);
