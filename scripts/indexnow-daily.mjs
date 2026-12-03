// Daily IndexNow ping (GitHub Actions, no sign-in needed): tells Bing – and through Bing, Copilot and ChatGPT search –
// plus Yandex, Seznam and Naver about changed pages. Reads the LIVE sitemap, sends every URL whose lastmod is in the
// last 2 days; on Mondays (IST) it sends all URLs once. The key file is served at https://bahekurtiz.com/<key>.txt
// (written by build.mjs). The Cloudflare build also pings IndexNow for changed pages on each live deploy – this is the
// independent daily backup with a visible log.
//   node scripts/indexnow-daily.mjs            (normal run)
//   node scripts/indexnow-daily.mjs --all      (send every sitemap URL)
const SITE_URL = "https://bahekurtiz.com";
import fs from "node:fs";
const key = fs.readFileSync(new URL("../content/indexnow-key.txt", import.meta.url), "utf8").trim(); // same key build.mjs serves at /<key>.txt
const ist = new Date(Date.now() + 5.5 * 36e5);
const all = process.argv.includes("--all") || ist.getUTCDay() === 1;
const since = new Date(ist.getTime() - 2 * 864e5).toISOString().slice(0, 10);
const get = async (u) => { const r = await fetch(u, { headers: { "user-agent": "bahe-indexnow/1.0" } }); if (!r.ok) throw new Error(`${u} → ${r.status}`); return r.text(); };
// host check (logged daily): www and http must 301 to https://bahekurtiz.com/ so Google keeps one copy of every page
for (const u of ["http://www.bahekurtiz.com/", "https://www.bahekurtiz.com/", "http://bahekurtiz.com/", "https://www.bahekurtiz.com/collections/anarkali-suits/"]) {
  try { const r = await fetch(u, { redirect: "manual" }); console.log(`host check ${u} → ${r.status} ${r.headers.get("location") || ""}`); } catch (e) { console.log(`host check ${u} → ${e.message}`); }
}
// storage check (logged daily): customer reviews + order step times need a Cloudflare KV binding (REVIEWS, ORDERS or VOTES)
try { const r = await (await fetch(SITE_URL + "/api/reviews?product=__check__")).json(); console.log(`storage check /api/reviews → ${r.ok ? "reviews storage OK (Google Sheet or KV)" : "ERROR " + (r.error || "?") + (r.error === "no_storage" ? " – paste apps-script/orders-api.gs v5 and deploy a New version" : "")}`); } catch (e) { console.log(`storage check /api/reviews → ${e.message}`); }
// crawler check (logged daily): search and AI crawlers must get a 200, not a Cloudflare challenge (cf-mitigated) or 403
for (const [name, ua] of [["bingbot", "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)"], ["Googlebot", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"], ["OAI-SearchBot", "Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)"], ["GPTBot", "Mozilla/5.0 (compatible; GPTBot/1.1; +https://openai.com/gptbot)"], ["PerplexityBot", "Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)"], ["ClaudeBot", "Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)"]]) {
  for (const pth of ["/", "/products.json"]) {
    try { const r = await fetch(SITE_URL + pth, { headers: { "user-agent": ua }, redirect: "manual" }); console.log(`crawler check ${name} ${pth} → ${r.status} cf-mitigated=${r.headers.get("cf-mitigated") || "-"}`); } catch (e) { console.log(`crawler check ${name} ${pth} → ${e.message}`); }
  }
}
try {
  const keyTxt =(await get(`${SITE_URL}/${key}.txt`)).trim();
  if (keyTxt !== key) throw new Error("live key file does not match – IndexNow would reject the ping");
  const xml = await get(`${SITE_URL}/sitemap.xml`);
  const entries = [...xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => ({ loc: m[1], lm: (m[2] || "").slice(0, 10) }));
  const list = (all ? entries : entries.filter((e) => e.lm && e.lm >= since)).map((e) => e.loc).slice(0, 10000);
  console.log(`IndexNow: ${entries.length} sitemap URLs, sending ${list.length} (${all ? "all – weekly full ping" : "changed since " + since})`);
  if (!list.length) process.exit(0);
  const kr = await fetch(`${SITE_URL}/${key}.txt`, { headers: { "user-agent": "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)" } });
  console.log(`key file as bingbot: ${kr.status} ${kr.headers.get("content-type")} cf-mitigated=${kr.headers.get("cf-mitigated") || "-"} server=${kr.headers.get("server")}`);
  const body = JSON.stringify({ host: new URL(SITE_URL).host, key, keyLocation: `${SITE_URL}/${key}.txt`, urlList: list });
  let ok = 0; // each search engine shares IndexNow pings with the others – one acceptance is enough
  for (const ep of ["https://api.indexnow.org/indexnow", "https://www.bing.com/indexnow", "https://yandex.com/indexnow"]) {
    try { const r = await fetch(ep, { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body }); const t = [200, 202].includes(r.status) ? "accepted" : (await r.text()).slice(0, 200); console.log(`${ep} → ${r.status} ${t}`); if ([200, 202].includes(r.status)) ok++; } catch (e) { console.log(`${ep} → ${e.message}`); }
  }
  if (!ok) process.exit(1);
} catch (e) { console.error("IndexNow failed:", e.message); process.exit(1); }
