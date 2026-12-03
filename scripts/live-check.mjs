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
