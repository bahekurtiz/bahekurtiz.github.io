// Daily inquiry report → content/reports/inquiries-daily.md
// Reads https://bahekurtiz.com/api/inq?days=14 (counts only: type × country × day, no names/numbers/emails).
// Mondays (IST): adds "Last 7 days by country" and emails it to the owner if BREVO_API_KEY + OWNER_EMAIL are set.
// Optional env: INQ_KEY (if the GET report is locked), SITE (default https://bahekurtiz.com), FORCE_MONDAY=1 (test).
import fs from "node:fs";
const SITE = (process.env.SITE || "https://bahekurtiz.com").replace(/\/$/, ""), OUT = "content/reports/inquiries-daily.md";
const T = ["whatsapp", "quote", "email"], LBL = { whatsapp: "WhatsApp taps", quote: "Quote forms", email: "Email taps" };
const istNow = new Date(Date.now() + 5.5 * 36e5), monday = istNow.getUTCDay() === 1 || !!process.env.FORCE_MONDAY;
let cname; try { cname = new Intl.DisplayNames(["en"], { type: "region" }); } catch {}
const nm = (cc) => (cc === "XX" || cc === "T1" ? "Unknown" : (cname && cname.of(cc)) || cc) + ` (${cc})`;
const sum = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0);
const intl = (o) => Object.entries(o || {}).reduce((a, [cc, n]) => a + (cc === "IN" ? 0 : n), 0);

let data = null, why = "";
try {
  const r = await fetch(`${SITE}/api/inq?days=14${process.env.INQ_KEY ? "&key=" + encodeURIComponent(process.env.INQ_KEY) : ""}`, { headers: { "user-agent": "bahe-report" } });
  data = await r.json().catch(() => null); if (!data || !data.ok) why = (data && data.error) || `HTTP ${r.status}`;
} catch (e) { why = String(e.message || e); }

const L = [`# Daily inquiries (WhatsApp / quote form / email)`, ``, `Updated: ${istNow.toISOString().slice(0, 16).replace("T", " ")} IST · Goal: 30–50 international inquiries a day.`, ``,
  `Counts are taps/submits per visitor per page (repeat taps within 60 s are counted once). Country comes from Cloudflare (IP), nothing personal is stored. EU visitors are counted only after they accept cookies.`, ``];
if (!data || !data.ok) {
  L.push(`## ⚠️ No numbers yet (${why})`, ``);
  if (why === "no_storage") L.push(`One-time setup in Cloudflare (2 minutes):`, ``, `1. Cloudflare dashboard → Storage & Databases → KV → Create namespace → name it **bahe-inquiries**.`,
    `2. Workers & Pages → bahekurtiz (Pages project) → Settings → Bindings → Add → KV namespace → Variable name **INQ** → choose bahe-inquiries → Save.`,
    `3. Deployments → latest → Retry deployment. From then on every WhatsApp tap, quote form and email tap is counted by country.`, ``,
    `Meanwhile the same events go to Google Analytics 4 as event **inquiry** (method = whatsapp / quote / email) – GA4 → Reports → Engagement → Events.`);
} else {
  const days = Object.keys(data.days).sort().reverse();
  L.push(`## Day by day`, ``, `| Day (IST) | WhatsApp | Quote form | Email | Total | International (not India) | Top countries |`, `|---|---:|---:|---:|---:|---:|---|`);
  for (const d of days) {
    const x = data.days[d], all = {}; T.forEach((t) => Object.entries(x[t] || {}).forEach(([cc, n]) => (all[cc] = (all[cc] || 0) + n)));
    const top = Object.entries(all).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([cc, n]) => `${cc} ${n}`).join(", ") || "–";
    L.push(`| ${d} | ${sum(x.whatsapp)} | ${sum(x.quote)} | ${sum(x.email)} | ${sum(all)} | **${intl(all)}** | ${top} |`);
  }
  const last7 = days.slice(1, 8), wk = {}; // last 7 completed days (today is still running)
  for (const d of last7) T.forEach((t) => Object.entries(data.days[d][t] || {}).forEach(([cc, n]) => { wk[cc] = wk[cc] || { whatsapp: 0, quote: 0, email: 0 }; wk[cc][t] += n; }));
  const rows = Object.entries(wk).map(([cc, o]) => [cc, o, o.whatsapp + o.quote + o.email]).sort((a, b) => b[2] - a[2]);
  const wkIntl = rows.reduce((a, r) => a + (r[0] === "IN" ? 0 : r[2]), 0);
  L.push(``, `## Last 7 full days by country (${last7.at(-1) || "–"} → ${last7[0] || "–"})`, ``, `International total: **${wkIntl}** (≈ ${(wkIntl / Math.max(1, last7.length)).toFixed(1)} a day; goal 30–50 a day)`, ``,
    `| Country | WhatsApp | Quote form | Email | Total |`, `|---|---:|---:|---:|---:|`, ...(rows.length ? rows.map(([cc, o, n]) => `| ${nm(cc)} | ${o.whatsapp} | ${o.quote} | ${o.email} | ${n} |`) : [`| – | 0 | 0 | 0 | 0 |`]));
  const gs = {}; for (const d of last7) Object.entries(data.groups[d] || {}).forEach(([g, n]) => (gs[g] = (gs[g] || 0) + n));
  const GL = { intl: "International pages", b2b: "B2B / private-label pages", shop: "Shop & product pages", other: "Other pages" };
  L.push(``, `By page type (7 days): ${Object.entries(gs).sort((a, b) => b[1] - a[1]).map(([g, n]) => `${GL[g] || g} ${n}`).join(" · ") || "–"}`);
  if (monday && process.env.BREVO_API_KEY && process.env.OWNER_EMAIL) {
    const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
    const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#222"><h2 style="margin:0 0 8px">🌍 Weekly inquiries by country</h2><p>Last 7 days (${esc(last7.at(-1))} → ${esc(last7[0])}): international <b>${wkIntl}</b> (≈ ${(wkIntl / Math.max(1, last7.length)).toFixed(1)}/day, goal 30–50/day).</p><table cellpadding="6" style="border-collapse:collapse;border:1px solid #ddd"><tr style="background:#f5f0ea"><th align="left">Country</th><th>WhatsApp</th><th>Quote</th><th>Email</th><th>Total</th></tr>${rows.slice(0, 25).map(([cc, o, n]) => `<tr><td>${esc(nm(cc))}</td><td align="center">${o.whatsapp}</td><td align="center">${o.quote}</td><td align="center">${o.email}</td><td align="center"><b>${n}</b></td></tr>`).join("")}</table><p style="color:#777;font-size:13px">Full report: content/reports/inquiries-daily.md in the website repo.</p></div>`;
    const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ sender: { name: "Bahe Kurtiz reports", email: String(process.env.BREVO_SENDER || "").trim() || "bahekurti@gmail.com" }, to: [{ email: process.env.OWNER_EMAIL }], subject: `🌍 Weekly inquiries: ${wkIntl} international (${last7.at(-1)} → ${last7[0]})`, htmlContent: html, tags: ["inq-weekly"] }) }).catch((e) => ({ status: String(e) }));
    console.log("weekly email:", r.status);
  }
}
fs.mkdirSync("content/reports", { recursive: true }); fs.writeFileSync(OUT, L.join("\n") + "\n");
console.log(`inquiries-daily: ${data && data.ok ? "ok" : "no data (" + why + ")"} → ${OUT}`);
