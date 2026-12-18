// Daily inquiry report → content/reports/inquiries-daily.md  (no owner setup needed)
// Source 1 (main): Brevo's email log. Every owner alert for an inquiry (WhatsApp tap, quote form, enquiry form) is sent
//   through Brevo with the tag  inq:<type>:<country>:<page>  (functions/_lib/inq.js). This script reads those tags back
//   with BREVO_API_KEY (already a GitHub secret). Alerts sent before the tag existed (WhatsApp, "· City, Country" in the
//   subject) are counted from the subject. Only type / country / page are read – no emails or numbers are written here.
// Source 2 (optional): /api/inq counter (needs a KV binding; adds email-link taps). Used only when it answers.
// Mondays (IST): "Last 7 days by country" is also emailed to the owner (OWNER_EMAIL). FORCE_MONDAY=1 to test.
import fs from "node:fs";
const SITE = (process.env.SITE || "https://bahekurtiz.com").replace(/\/$/, ""), OUT = "content/reports/inquiries-daily.md", KEY = process.env.BREVO_API_KEY;
const T = ["whatsapp", "quote", "form", "email"], TL = { whatsapp: "WhatsApp", quote: "Quote form", form: "Enquiry form", email: "Email tap" };
const DAYS = 14, istNow = new Date(Date.now() + 5.5 * 36e5), monday = istNow.getUTCDay() === 1 || !!process.env.FORCE_MONDAY;
const istDay = (d) => new Date(new Date(d).getTime() + 5.5 * 36e5).toISOString().slice(0, 10);
let cname; try { cname = new Intl.DisplayNames(["en"], { type: "region" }); } catch {}
const nm = (cc) => (cc === "XX" || cc === "T1" ? "Unknown" : (cname && cname.of(cc)) || cc) + ` (${cc})`;
const CODE = new Map(); if (cname) for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) { const c = String.fromCharCode(a, b); try { const n = cname.of(c); if (n && n !== c) CODE.set(n.toLowerCase(), c); } catch {} }
for (const [n, c] of [["uae", "AE"], ["usa", "US"], ["uk", "GB"], ["united states", "US"], ["united kingdom", "GB"]]) CODE.set(n, c);
const group = (p) => /^\/(indian-clothes-online|[a-z]{2}\/|canada\/|international)/.test(p) ? "intl" : /private-label|manufacturer|wholesale|supplier|import-kurtis/.test(p) ? "b2b" : /^\/(products|collections|shop|bestsellers)\b|^\(product\)/.test(p) ? "shop" : "other";
const days = {}; for (let i = 0; i < DAYS; i++) days[istDay(Date.now() - i * 864e5)] = Object.fromEntries(T.map((t) => [t, {}]));
const recs = []; // {day, t, cc, page}
const add = (day, t, cc, page) => { if (!days[day]) return; days[day][t][cc] = (days[day][t][cc] || 0) + 1; recs.push({ day, t, cc, page }); };
const sources = [];

// ---- Brevo email log ----
let brevoErr = ""; const tests = [];
if (KEY) {
  try {
    let n = 0, tagged = 0, legacy = 0;
    for (let off = 0; off < 50000; off += 2500) {
      const r = await fetch(`https://api.brevo.com/v3/smtp/statistics/events?event=requests&days=${DAYS}&limit=2500&offset=${off}&sort=desc`, { headers: { "api-key": KEY, accept: "application/json" } });
      if (!r.ok) { brevoErr = `Brevo HTTP ${r.status}`; break; }
      const ev = (await r.json()).events || []; n += ev.length;
      for (const e of ev) {
        const raw = JSON.stringify([e.tag, e.tags]), m = raw.match(/inq:(whatsapp|quote|form):([A-Z]{2}):([^"\\,\]]*)/), day = istDay(e.date);
        if (m && /^\/test-inquiry\//.test(m[3] || "")) { tests.push({ day, at: e.date, subject: e.subject || "" }); continue; } // our own test (inquiry-test.yml) – never counted
        if (m) { tagged++; add(day, m[1], m[2], m[3] || "/"); continue; }
        if (/lead-whatsapp/.test(raw) || /^🟢 Website se WhatsApp enquiry/.test(e.subject || "")) { // before the tag (subject: "… – <page or product> · City, Country")
          const s = String(e.subject || "").replace(/^🟢 Website se WhatsApp enquiry – /, ""), parts = s.split(" · "), place = parts.length > 1 ? parts.pop() : "", what = parts.join(" · ");
          const cc = CODE.get(place.split(",").pop().trim().toLowerCase()) || "XX"; legacy++;
          add(day, "whatsapp", cc, what.startsWith("/") ? what : "(product) " + what.slice(0, 70));
        }
      }
      if (ev.length < 2500) break;
    }
    sources.push(`Brevo email log (${n} emails in ${DAYS} days → ${tagged} tagged inquiries + ${legacy} older WhatsApp alerts read from the subject)`);
    console.log(`brevo: ${n} events, ${tagged} tagged, ${legacy} legacy`);
  } catch (e) { brevoErr = String(e.message || e); }
} else brevoErr = "no BREVO_API_KEY";

// ---- optional KV counter (adds email-link taps) ----
try {
  const r = await fetch(`${SITE}/api/inq?days=${DAYS}${process.env.INQ_KEY ? "&key=" + encodeURIComponent(process.env.INQ_KEY) : ""}`, { headers: { "user-agent": "bahe-report" } });
  const j = await r.json().catch(() => null);
  if (j && j.ok) { let k = 0; for (const [d, x] of Object.entries(j.days || {})) for (const [cc, n] of Object.entries((x && x.email) || {})) for (let i = 0; i < n; i++) { add(d, "email", cc, "(email link)"); k++; } sources.push(`site counter /api/inq (${k} email-link taps)`); }
} catch {}

const sum = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0), intl = (o) => Object.entries(o || {}).reduce((a, [cc, n]) => a + (cc === "IN" ? 0 : n), 0);
const L = [`# Daily inquiries (WhatsApp / quote form / enquiry form)`, ``, `Updated: ${istNow.toISOString().slice(0, 16).replace("T", " ")} IST · Goal: 30–50 international inquiries a day.`, ``,
  `What counts: a tap on a WhatsApp button to our number, a sent quote form, a sent enquiry form. Country comes from the visitor's connection (Cloudflare). Nothing personal is stored in this report.`, ``,
  `Source: ${sources.join(" + ") || "none"}${brevoErr ? ` · ⚠️ ${brevoErr}` : ""}`, ``];
const dl = Object.keys(days).sort().reverse();
L.push(`## Day by day`, ``, `| Day (IST) | WhatsApp | Quote form | Enquiry form | Email tap | Total | International (not India) | Top countries |`, `|---|---:|---:|---:|---:|---:|---:|---|`);
for (const d of dl) { const x = days[d], all = {}; T.forEach((t) => Object.entries(x[t]).forEach(([cc, n]) => (all[cc] = (all[cc] || 0) + n)));
  L.push(`| ${d}${d === dl[0] ? " (today so far)" : ""} | ${sum(x.whatsapp)} | ${sum(x.quote)} | ${sum(x.form)} | ${sum(x.email)} | ${sum(all)} | **${intl(all)}** | ${Object.entries(all).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([cc, n]) => `${cc} ${n}`).join(", ") || "–"} |`); }
const last7 = dl.slice(1, 8), set7 = new Set(last7), r7 = recs.filter((r) => set7.has(r.day)), wk = {};
for (const r of r7) { wk[r.cc] = wk[r.cc] || Object.fromEntries(T.map((t) => [t, 0])); wk[r.cc][r.t]++; }
const rows = Object.entries(wk).map(([cc, o]) => [cc, o, T.reduce((a, t) => a + o[t], 0)]).sort((a, b) => b[2] - a[2]), wkIntl = rows.reduce((a, r) => a + (r[0] === "IN" ? 0 : r[2]), 0);
L.push(``, `## Last 7 full days by country (${last7.at(-1)} → ${last7[0]})`, ``, `All: **${r7.length}** · International: **${wkIntl}** (≈ ${(wkIntl / 7).toFixed(1)} a day; goal 30–50 a day)`, ``,
  `| Country | WhatsApp | Quote form | Enquiry form | Email tap | Total |`, `|---|---:|---:|---:|---:|---:|`, ...(rows.length ? rows.map(([cc, o, n]) => `| ${nm(cc)} | ${o.whatsapp} | ${o.quote} | ${o.form} | ${o.email} | ${n} |`) : [`| – | 0 | 0 | 0 | 0 | 0 |`]));
const pages = {}; for (const r of r7) pages[r.page] = (pages[r.page] || 0) + 1;
// owner 16 Dec (Mission 2): source page + country for every inquiry – countries per top page
const ccOf = (pg) => { const c = {}; for (const r of r7) if (r.page === pg) c[r.cc] = (c[r.cc] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", "); };
const gs = {}; for (const r of r7) { const g = group(r.page); gs[g] = (gs[g] || 0) + 1; }
const GL = { intl: "International pages", b2b: "B2B / private-label pages", shop: "Shop & product pages", other: "Other pages" };
L.push(``, `By page type (7 days): ${Object.entries(gs).sort((a, b) => b[1] - a[1]).map(([g, n]) => `${GL[g]} ${n}`).join(" · ") || "–"}`, ``, `### Top pages (7 days)`, ``,
  ...(Object.keys(pages).length ? Object.entries(pages).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([p, n]) => `- ${p.startsWith("/") ? `[${p}](${SITE}${p})` : p} – ${n} (${ccOf(p)})`) : ["- –"]));
if (monday && KEY && process.env.OWNER_EMAIL) {
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#222"><h2 style="margin:0 0 8px">🌍 Weekly inquiries by country</h2><p>Last 7 days (${esc(last7.at(-1))} → ${esc(last7[0])}): all <b>${r7.length}</b>, international <b>${wkIntl}</b> (≈ ${(wkIntl / 7).toFixed(1)}/day, goal 30–50/day).</p><table cellpadding="6" style="border-collapse:collapse;border:1px solid #ddd"><tr style="background:#f5f0ea"><th align="left">Country</th><th>WhatsApp</th><th>Quote</th><th>Form</th><th>Total</th></tr>${rows.slice(0, 25).map(([cc, o, n]) => `<tr><td>${esc(nm(cc))}</td><td align="center">${o.whatsapp}</td><td align="center">${o.quote}</td><td align="center">${o.form}</td><td align="center"><b>${n}</b></td></tr>`).join("")}</table><p style="color:#777;font-size:13px">Full report: content/reports/inquiries-daily.md in the website repo.</p></div>`;
  const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": KEY, "content-type": "application/json" },
    body: JSON.stringify({ sender: { name: "Bahe Kurtiz reports", email: String(process.env.BREVO_SENDER || "").trim() || "bahekurti@gmail.com" }, to: [{ email: process.env.OWNER_EMAIL }], subject: `🌍 Weekly inquiries: ${wkIntl} international, ${r7.length} all (${last7.at(-1)} → ${last7[0]})`, htmlContent: html, tags: ["report-inq-weekly"] }) }).catch((e) => ({ status: String(e) }));
  console.log("weekly email:", r.status);
}
L.push(``, `## Test inquiries (not counted above)`, ``, tests.length ? tests.slice(0, 5).map((x) => `- ${x.day}: test quote form → owner alert email accepted by Brevo (${istDay(x.at) === x.day ? new Date(new Date(x.at).getTime() + 5.5 * 36e5).toISOString().slice(11, 16) : ""} IST)`).join("\n") : `- none in ${DAYS} days (run the "Inquiry test" workflow to check the form → email path)`);
fs.mkdirSync("content/reports", { recursive: true }); fs.writeFileSync(OUT, L.join("\n") + "\n");
console.log(`inquiries-daily: ${recs.length} inquiries in ${DAYS} days → ${OUT}`);
