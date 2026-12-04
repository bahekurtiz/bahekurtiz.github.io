// Live check of customer reviews (manual GitHub Actions run). Never touches orders.
//   node scripts/live-check.mjs            → storage + form + public list
//   SEND_TEST=1 node scripts/live-check.mjs → also sends ONE test review (name "TEST – please reject") that waits as Pending
const SITE = "https://bahekurtiz.com", SLUG = "sage-teal-block-print-cotton-kurta-palazzo-set";
const j = async (u, o) => { const r = await fetch(SITE + u, o); let b = null; try { b = await r.json(); } catch {} return { status: r.status, b }; };
const g = await j(`/api/reviews?product=${SLUG}`);
console.log(`1) storage: /api/reviews → ${g.status} ${g.b && g.b.ok ? "OK (Google Sheet)" : "ERROR " + JSON.stringify(g.b)}`);
console.log(`   approved reviews for ${SLUG}: ${g.b && g.b.ok ? g.b.reviews.map((r) => r.name + " " + r.rating + "★").join(", ") || "none" : "-"}`);
const html = await (await fetch(`${SITE}/products/${SLUG}/`)).text();
console.log(`2) product page: form markup ${/data-rv-form/.test(html) ? "present" : "MISSING"} · reviews.js ${/assets\/reviews\.js/.test(html) ? "loaded" : "MISSING"} → the script shows the form when step 1 is OK`);
if (process.env.SEND_TEST) {
  const s = await j("/api/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "submit", product: SLUG, name: "TEST – please reject", rating: 5, text: "Automatic test review from the website check – please reject or delete this row.", website: "", t: 6000 }) });
  console.log(`3) test review sent → ${s.status} ${JSON.stringify(s.b)}`);
  const p = await j(`/api/reviews?product=${SLUG}&t=${Date.now()}`);
  console.log(`   public list right after (must NOT contain the test): ${p.b && p.b.ok ? (p.b.reviews.some((r) => /^TEST/.test(r.name)) ? "SHOWN – PROBLEM" : "not shown ✓ (Pending)") : JSON.stringify(p.b)}`);
}
// 4) Orders API version (public ping, no data) + live courier tracking (auto Delivered needs the Cloudflare secret TRACK17_KEY)
try { const cat = await (await fetch(SITE + "/data/catalog.json")).json(); const api = (cat.settings || {}).orders_api; const p = await (await fetch(api + "?action=ping", { redirect: "follow" })).json(); console.log(`4) Orders API: version ${p.version} · owner key set ${p.owner_key_set} · sheet id set ${p.sheet_id_set}${p.version >= 7 ? "" : " – paste apps-script/orders-api.gs v7 + Deploy → New version"}`); } catch (e) { console.log("4) Orders API ping →", e.message); }
try { const t = await j("/api/track-live?num=303020143370"); console.log(`5) live tracking /api/track-live → ${t.status} ${t.b && t.b.reason === "nokey" ? "NO 17TRACK KEY – auto Delivered can not work; use the dashboard ✅ Delivered button" : JSON.stringify({ ok: t.b && t.b.ok, status: t.b && t.b.status, pending: t.b && t.b.pending, reason: t.b && t.b.reason })}`); } catch (e) { console.log("5) track-live →", e.message); }
// 6) product videos: every mp4 in video-sitemap.xml must answer 200 (not blocked), robots.txt must list the video sitemap
try { const vs = await (await fetch(SITE + "/video-sitemap.xml")).text(); const mp4 = [...vs.matchAll(/<video:content_loc>([^<]+)<\/video:content_loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));
  const rob = await (await fetch(SITE + "/robots.txt")).text(); console.log(`6) video-sitemap.xml: ${mp4.length} videos · robots.txt lists it: ${/video-sitemap\.xml/.test(rob)} · /media/ blocked: ${/Disallow:\s*\/media/.test(rob)}`);
  for (const u of mp4) { const r = await fetch(u, { method: "HEAD", headers: { "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" } }); console.log(`   ${r.status} ${r.headers.get("content-type")} ${decodeURIComponent(u.split("/").pop())}`); } } catch (e) { console.log("6) videos →", e.message); }

// 6) Redirect check (read-only GET, no redirect follow): old URLs from the Search Console 404 report must answer 301 to a live page.
const OLD = ["/anarkali-suits-online-usa-uk/", "/stories/what-to-wear-to-a-sangeet-as-a-guest/", "/shop/purple-kurta-pant-dupatta-sets/", "/indian-kurta-sets-for-women-usa/", "/blog/diwali-outfit-ideas-for-women-in-the-uk-usa-and-canada/", "/import-kurtis-from-india-to-uk-wholesale/", "/bestsellers/", "/occasion/mehendi/", "/blog/tag/mehndi/"];
for (const u of OLD) {
  try { const r = await fetch(SITE + u, { redirect: "manual" }); const loc = r.headers.get("location") || "";
    let end = ""; if (loc) { const f = await fetch(new URL(loc, SITE), { redirect: "follow" }); end = ` → final ${f.status}`; }
    console.log(`6) redirect ${u} → ${r.status} ${loc}${end}`);
  } catch (e) { console.log(`6) redirect ${u} → error ${e.message}`); }
}
// 7) Redirect diagnosis: headers, long-standing rules, no-slash variant, is /_redirects served as a file
for (const u of ["/mirror/", "/products/", "/anarkali-suits-online-usa-uk", "/_redirects", "/_headers", "/collections/anarkali-suits/"]) {
  try { const r = await fetch(SITE + u, { redirect: "manual" }); const t = r.status === 200 ? (await r.text()).slice(0, 80).replace(/\s+/g, " ") : "";
    console.log(`7) ${u} → ${r.status} loc=${r.headers.get("location") || "-"} server=${r.headers.get("server")} cf-ray=${r.headers.get("cf-ray") ? "yes" : "no"} x-robots=${r.headers.get("x-robots-tag") || "-"} ${t}`);
  } catch (e) { console.log(`7) ${u} → error ${e.message}`); }
}
// 8) Is the live deploy current? Text added on recent dates + redirect lines from the top of the file
for (const [u, needle] of [["/blog/what-to-wear-to-an-indian-wedding-in-australia/", "heatwave"], ["/cotton-tunic-tops-short-kurtis-for-jeans/", "₹499"], ["/blog/what-to-wear-to-a-bangladeshi-wedding-as-a-guest/", "Hamtramck"], ["/de/", "Tunika"], ["/collections/anarkali-suits/", "Buying in India"], ["/video-sitemap.xml", "video"]]) {
  try { const r = await fetch(SITE + u); const t = await r.text(); console.log(`8) ${u} → ${r.status} contains "${needle}": ${t.includes(needle)} · last-modified=${r.headers.get("last-modified") || "-"} etag=${(r.headers.get("etag") || "-").slice(0, 20)}`); } catch (e) { console.log(`8) ${u} → error ${e.message}`); }
}
for (const u of ["/cart", "/policies/refund-policy", "/products/olive-green-silk-flared-anarkali-kurta-set-with-fully-flared-dupatta-for-womens/", "/collections/a-line-kurtis/", "/canada/"]) {
  try { const r = await fetch(SITE + u, { redirect: "manual" }); console.log(`8) rule ${u} → ${r.status} ${r.headers.get("location") || ""}`); } catch (e) { console.log(`8) rule ${u} → error ${e.message}`); }
}
// 9) Where does Cloudflare stop reading _redirects? (sources at file lines 60…240)
for (const u of ["/collections/front-slit-kurtis", "/collections/afghani-suits", "/collections/tiered-dresses", "/collections/cape-sets", "/collections/ready-to-wear-lehengas", "/collections/crop-tops", "/collections/salwars-churidars", "/collections/dupattas", "/collections/fabric-by-metre", "/shop/hand-embroidered-anarkali-suits", "/shop/college-dresses", "/shop/jaipuri-print-tunics"]) { try { const r = await fetch(SITE + u, { redirect: "manual" }); console.log(`9) ${u} → ${r.status} ${r.headers.get("location") || ""}`); } catch (e) { console.log(`9) ${u} → error`); } }
