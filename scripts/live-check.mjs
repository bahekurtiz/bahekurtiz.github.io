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
try { const cat = await (await fetch(SITE + "/data/catalog.json")).json(); const api = (cat.settings || {}).orders_api; const p = await (await fetch(api + "?action=ping", { redirect: "follow" })).json(); console.log(`4) Orders API: version ${p.version} · owner key set ${p.owner_key_set} · sheet id set ${p.sheet_id_set}${p.version >= 8 ? "" : " – paste apps-script/orders-api.gs v8 + Deploy → New version"}`); } catch (e) { console.log("4) Orders API ping →", e.message); }
try { const t = await j("/api/track-live?num=303020143370"); console.log(`5) live tracking /api/track-live → ${t.status} ${t.b && t.b.reason === "nokey" ? "NO 17TRACK KEY – auto Delivered can not work; use the dashboard ✅ Delivered button" : JSON.stringify({ ok: t.b && t.b.ok, status: t.b && t.b.status, pending: t.b && t.b.pending, reason: t.b && t.b.reason })}`); } catch (e) { console.log("5) track-live →", e.message); }
// 6) product videos: every mp4 in video-sitemap.xml must answer 200 (not blocked), robots.txt must list the video sitemap
try { const vs = await (await fetch(SITE + "/video-sitemap.xml")).text(); const mp4 = [...vs.matchAll(/<video:content_loc>([^<]+)<\/video:content_loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));
  const rob = await (await fetch(SITE + "/robots.txt")).text(); console.log(`6) video-sitemap.xml: ${mp4.length} videos · robots.txt lists it: ${/video-sitemap\.xml/.test(rob)} · /media/ blocked: ${/Disallow:\s*\/media/.test(rob)}`);
  for (const u of mp4) { const r = await fetch(u, { method: "HEAD", headers: { "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" } }); console.log(`   ${r.status} ${r.headers.get("content-type")} ${decodeURIComponent(u.split("/").pop())}`); } } catch (e) { console.log("6) videos →", e.message); }

// 6) Redirect check (read-only GET, no redirect follow): old URLs from the Search Console 404 report must answer 301 to a live page.
const OLD = ["/stories/diwali-outfits-for-plus-size-women/", "/shop/purple-kurta-pant-dupatta-sets/", "/stories/winter-wedding-and-christmas-outfits-how-to-layer-a-kurta-set/", "/stories/what-is-chanderi-fabric-how-to-style-a-chanderi-kurta-set/", "/anarkali-suits-online-usa-uk/", "/stories/destination-wedding-outfits-goa-udaipur-jaipur/", "/blog/diwali-outfit-ideas-for-women-in-the-uk-usa-and-canada/", "/stories/what-to-wear-to-a-gujarati-wedding-as-a-guest/", "/indian-kurta-sets-for-women-usa/", "/stories/what-to-wear-to-a-sangeet-as-a-guest/", "/blog/what-to-wear-to-an-indian-wedding-in-the-usa/", "/block-print-dress-manufacturer-jaipur/", "/stories/christmas-outfit-ideas-indian-ethnic-wear-for-women/", "/import-kurtis-from-india-to-uk-wholesale/", "/stories/what-to-wear-to-an-indian-wedding-in-the-usa/", "/stories/mother-of-the-bride-outfit-ideas-indian-wedding/", "/blog/what-to-wear-to-an-indian-wedding-in-canada/", "/import-kurtis-from-india-to-malaysia-wholesale/", "/import-kurtis-from-india-to-usa-wholesale/", "/stories/red-and-green-indian-outfits-for-christmas/", "/stories/eid-outfit-ideas-anarkali-and-kurta-sets-abroad/", "/import-kurtis-from-india-to-uae-wholesale/", "/blog/how-to-wash-and-care-for-block-printed-cotton-kurtis/", "/stories/what-to-wear-to-a-pre-wedding-puja-or-griha-shanti/", "/sanganeri-print-kurti-wholesale/", "/stories/diwali-party-outfits-for-the-office-usa-uk/", "/stories/reception-outfit-ideas-for-women/", "/stories/new-years-eve-party-outfit-ideas-indo-western/", "/occasion/mehendi/", "/blog/tag/mehndi/", "/collections/all/", "/pages/about-us/", "/pages/contact/", "/policies/shipping-policy/", "/policies/refund-policy/", "/policies/privacy-policy/", "/policies/terms-of-service/", "/collections/anarkali-suit-sets", "/blog/feed/"]; // Search Console 404 report (owner screenshots, 4 Dec 2026)
for (const u of OLD) {
  try { const r = await fetch(SITE + u, { redirect: "manual" }); const loc = r.headers.get("location") || "";
    let end = ""; if (loc) { const f = await fetch(new URL(loc, SITE), { redirect: "follow" }); end = ` → final ${f.status}`; }
    console.log(`7) ${r.status === 301 && / 200$/.test(end) ? "OK " : "BAD"} ${u} → ${r.status} ${loc}${end}`);
  } catch (e) { console.log(`6) redirect ${u} → error ${e.message}`); }
}
// 8) pages that must answer 200 (not a redirect): /bestsellers/ is a live page again since 4 Dec 2026
for (const u of ["/bestsellers/"]) { try { const r = await fetch(SITE + u, { redirect: "manual" }); console.log(`8) ${r.status === 200 ? "OK " : "BAD"} ${u} → ${r.status}`); } catch (e) { console.log(`8) ${u} → error ${e.message}`); } }
// 9) one host: http://, http://www. and https://www. must reach https://bahekurtiz.com/<same path> in ONE 301 (no chain) – on every page, not only the homepage
for (const pth of ["/", "/shop/", "/products/purple-bandhani-chiffon-anarkali-suit-set/", "/blog/christmas-outfit-ideas-indian-ethnic-wear-for-women/", "/products/wine-velvet-anarkali-suit-set-organza-dupatta/?size=4XL"]) {
  for (const h of ["http://www.bahekurtiz.com", "http://bahekurtiz.com", "https://www.bahekurtiz.com"]) {
    try { const hops = []; let u = h + pth; for (let i = 0; i < 4; i++) { const r = await fetch(u, { redirect: "manual" }); const loc = r.headers.get("location"); hops.push(`${r.status}${loc ? " " + loc : ""}`); if (!loc) break; u = new URL(loc, u).href; }
      const ok = hops.length === 2 && hops[0].startsWith("301 https://bahekurtiz.com" + pth.split("?")[0]) && hops[1].startsWith("200");
      console.log(`9) ${ok ? "OK " : "BAD"} ${h}${pth} → ${hops.join(" → ")}`); } catch (e) { console.log(`9) ${h}${pth} → error ${e.message}`); } } }
// 10) ?size= product URLs: 200, canonical = clean URL, no ?size anywhere in the HTML (schema, links)
for (const pth of ["/products/wine-velvet-anarkali-suit-set-organza-dupatta/?size=4XL", "/products/purple-bandhani-chiffon-anarkali-suit-set/?size=XS", "/products/royal-blue-georgette-anarkali-suit-gota-handwork-dupatta/?size=M"]) {
  try { const r = await fetch(SITE + pth, { redirect: "manual" }); const t = await r.text(); const can = (t.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || "none";
    const leak = (t.match(/[?&]size=/g) || []).length - (t.match(/get\("size"\)|has\("size"\)|delete\("size"\)/g) || []).length;
    console.log(`10) ${r.status === 200 && can === SITE + pth.split("?")[0] && leak <= 0 ? "OK " : "BAD"} ${pth} → ${r.status} · canonical ${can} · ?size= in HTML: ${Math.max(0, leak)}`); } catch (e) { console.log(`10) ${pth} → error ${e.message}`); } }
// 11) season push (5 Dec 2026): the date-gated season sections are live on the homepage and /blog/
for (const pth of ["/", "/blog/", "/blog/what-to-wear-for-lohri-outfit-ideas/"]) { try { const t = await (await fetch(SITE + pth)).text(); const ids = [...t.matchAll(/id="season-([a-z-]+)"|class="season-box"/g)].map((m) => m[1] || "post-box"); console.log(`11) ${ids.length ? "OK " : "BAD"} ${pth} → ${ids.join(", ") || "no season section"}`); } catch (e) { console.log(`11) ${pth} → error ${e.message}`); } }
// 12) Pinterest bulk CSV (9 Dec 2026): every Media URL must answer 200 as a real JPEG, and every Link must answer 200
{ const fs = await import("node:fs"); const f = new URL("../content/pinterest-bulk-dec.csv", import.meta.url);
  if (fs.existsSync(f)) { const rows = fs.readFileSync(f, "utf8").split(/\r?\n/).slice(1).filter(Boolean); let ok = 0, bad = 0;
    for (const line of rows) { const media = (line.match(/https:\/\/bahekurtiz\.com\/images\/[^,"]+/) || [])[0], link = (line.match(/https:\/\/bahekurtiz\.com\/(?:products|blog|festival)\/[^,"]+/) || [])[0];
      try { const r = await fetch(media); const b = Buffer.from(await r.arrayBuffer()); const jpg = b[0] === 0xff && b[1] === 0xd8; const l = link ? await fetch(link, { redirect: "manual" }) : { status: "none" };
        const good = r.status === 200 && jpg && /image\/jpeg/.test(r.headers.get("content-type") || "") && l.status === 200; good ? ok++ : bad++;
        if (!good) console.log(`12) BAD ${media} → ${r.status} ${r.headers.get("content-type")} jpeg=${jpg} · link ${link} → ${l.status}`); } catch (e) { bad++; console.log(`12) BAD ${media} → error ${e.message}`); } }
    console.log(`12) Pinterest CSV: ${ok} of ${rows.length} pins OK (image 200 + JPEG, link 200)${bad ? ` · ${bad} BAD` : ""}`); } }
// 13) Google Merchant feeds (9 Dec 2026): live file = new feed titles "<Type> – <Fabric>, <Colour>…", 5 product_highlight + product_detail, size_system, no sale_price
for (const f of ["/feeds/google-merchant.xml", "/feeds/google-merchant-usd.xml"]) {
  try { const r = await fetch(SITE + f + "?t=" + Date.now()); const t = await r.text(); const items = t.split("<item>").slice(1);
    const ttl = (s) => ((s.match(/<g:title>([^<]*)<\/g:title>/) || [])[1] || "").replace(/&amp;/g, "&");
    const newT = items.filter((s) => / – [A-Z][^,]*, /.test(ttl(s)) && /for Women – Bahe Kurtiz$/.test(ttl(s))).length;
    const hl = items.filter((s) => (s.match(/<g:product_highlight>/g) || []).length >= 4).length, det = items.filter((s) => /<g:product_detail>/.test(s)).length, ss = items.filter((s) => /<g:size_system>/.test(s)).length;
    console.log(`13) ${r.status === 200 && items.length && newT === items.length && hl === items.length && det === items.length && !/<g:sale_price>/.test(t) ? "OK " : "BAD"} ${f} → ${r.status} · ${items.length} items · new titles ${newT} · highlights ${hl} · details ${det} · size_system ${ss} · sale_price ${(t.match(/<g:sale_price>/g) || []).length} · cache-control "${r.headers.get("cache-control")}" · age ${r.headers.get("age") || "-"} · last-modified ${r.headers.get("last-modified") || "-"}`);
    console.log(`13)    first title: ${ttl(items[0] || "")}`);
  } catch (e) { console.log(`13) ${f} → error ${e.message}`); }
}
// 14) Pinterest product pins + AI files (daily SEO round 13 Dec): pin feed answers 200 with items; llms.txt, agents.md and brand-facts.json carry today's IST date
try { const r = await fetch(SITE + "/feeds/pinterest-products.xml?t=" + Date.now()), t = await r.text(), n = (t.match(/<item>/g) || []).length;
  console.log(`14) ${r.status === 200 && n > 0 ? "OK " : "BAD"} /feeds/pinterest-products.xml → ${r.status} · ${n} pins`); } catch (e) { console.log(`14) pinterest feed → error ${e.message}`); }
{ const day = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10);
  for (const f of ["/llms.txt", "/agents.md", "/brand-facts.json"]) { try { const r = await fetch(SITE + f + "?t=" + Date.now()), t = await r.text();
    console.log(`14) ${r.status === 200 && t.includes(day) ? "OK " : "OLD"} ${f} → ${r.status} · dated ${(t.match(/(?:Last updated: |"updated": ?")(\d{4}-\d\d-\d\d)/) || [])[1] || "?"}`); } catch (e) { console.log(`14) ${f} → error ${e.message}`); } } }
