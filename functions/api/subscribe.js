// Bahe Kurtiz – add website visitors to Brevo email lists (no list IDs to configure).
// Needs one Cloudflare secret: BREVO_API_KEY.  Lists are created automatically by name.
// POST /api/subscribe  {type, email, name, country, consent}
const B = "https://api.brevo.com/v3";
const LISTS = { vip: "Bahe VIP", checkout: "Bahe Checkout Started", customers: "Bahe Customers", festival: "Bahe Festival Reminders", restock: "Bahe Restock Alerts", wholesale: "Bahe Wholesale Enquiries", enquiry: "Bahe Website Enquiries" };
let cache = null;
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });

async function api(key, path, method = "GET", body) {
  const r = await fetch(B + path, { method, headers: { "api-key": key, accept: "application/json", "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let d = {}; try { d = t ? JSON.parse(t) : {}; } catch {}
  return { ok: r.ok, status: r.status, d };
}
async function listIds(key) {
  if (cache) return cache;
  const have = {}; let off = 0;
  for (;;) { const r = await api(key, `/contacts/lists?limit=50&offset=${off}`); const ls = r.d.lists || []; ls.forEach((l) => (have[l.name] = l.id)); if (ls.length < 50) break; off += 50; }
  let folder = (await api(key, "/contacts/folders?limit=1")).d.folders?.[0]?.id;
  if (!folder) folder = (await api(key, "/contacts/folders", "POST", { name: "Bahe Kurtiz" })).d.id;
  const out = {};
  for (const [k, name] of Object.entries(LISTS)) out[k] = have[name] || (await api(key, "/contacts/lists", "POST", { name, folderId: folder })).d.id;
  return (cache = out);
}

// bag reminder data (scripts/cart-reminders.mjs reads these): text attributes created once in Brevo
const CART_ATTRS = ["CHECKOUT_AT", "CART_URL", "CART_ITEMS", "CART_TOTAL", "REMIND1_AT", "REMIND2_AT"];
let attrsOk = false;
async function ensureAttrs(key) { if (attrsOk) return; for (const a of CART_ATTRS) { try { await api(key, `/contacts/attributes/normal/${a}`, "POST", { type: "text" }); } catch {} } attrsOk = true; }
// bag → link + readable list + total, using the published catalog (prices never trusted from the browser)
async function cartInfo(request, env, cart, cur) {
  if (!Array.isArray(cart) || !cart.length) return null;
  let cat = null; try { const u = new URL("/data/catalog.json", request.url); const r = await (env.ASSETS ? env.ASSETS.fetch(u) : fetch(u)); if (r.ok) cat = await r.json(); } catch {}
  const P = (cat && cat.products) || {}, usd = cur === "USD";
  const items = cart.slice(0, 20).map((i) => ({ s: String(i.s || ""), z: String(i.z || "").slice(0, 20), q: Math.max(1, Math.min(10, parseInt(i.q, 10) || 1)) })).filter((i) => P[i.s] && (usd ? P[i.s].price_usd : P[i.s].price));
  if (!items.length) return null;
  const total = items.reduce((t, i) => t + (usd ? P[i.s].price_usd : P[i.s].price) * i.q, 0);
  return { url: "https://bahekurtiz.com/checkout/?cart=" + items.map((i) => `${i.s}:${encodeURIComponent(i.z)}:${i.q}`).join(","),
    items: items.map((i) => `${String(P[i.s].title).split(" – ")[0]} – ${String(P[i.s].title).split(" – ").slice(1).join(" – ") || P[i.s].title}${i.z ? " (" + i.z + ")" : ""}${i.q > 1 ? " × " + i.q : ""}`).join("; ").slice(0, 900),
    total: usd ? "$" + (Math.round(total * 100) / 100) : "₹" + Math.round(total).toLocaleString("en-IN") };
}

// every website enquiry (wholesale form, contact message) → Brevo contact in "Bahe Wholesale Enquiries" / "Bahe Website Enquiries"
// with name, WhatsApp, country and whether they ticked "email me new designs" (OFFERS_OK). Called by functions/api/help.js.
// The owner can later email these lists from Brevo (Campaigns) – Brevo adds the unsubscribe link itself.
let leadAttrsOk = false;
export async function saveLead(env, which, { email, name, phone, country, news }) {
  const key = env.BREVO_API_KEY; email = String(email || "").trim().toLowerCase();
  if (!key || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !["wholesale", "enquiry"].includes(which)) return false;
  try {
    const ids = await listIds(key);
    if (!leadAttrsOk) { for (const a of ["WHATSAPP", "COUNTRY", "LEAD_TYPE", "LEAD_AT", "OFFERS_OK"]) { try { await api(key, `/contacts/attributes/normal/${a}`, "POST", { type: "text" }); } catch {} } leadAttrsOk = true; }
    const nm = String(name || "").trim().slice(0, 60), attributes = { WHATSAPP: String(phone || "").slice(0, 30), COUNTRY: String(country || "").slice(0, 60), LEAD_TYPE: which, LEAD_AT: new Date().toISOString().slice(0, 10), OFFERS_OK: news ? "yes" : "no" };
    if (nm) { attributes.FIRSTNAME = nm.split(/\s+/)[0]; attributes.LASTNAME = nm.split(/\s+/).slice(1).join(" "); }
    const lists = [ids[which]]; if (news && ids.vip) lists.push(ids.vip); // ticked "email me new designs" → also the VIP list
    const r = await api(key, "/contacts", "POST", { email, updateEnabled: true, listIds: lists, attributes });
    return r.ok || r.status === 204;
  } catch { return false; }
}

const FROM = { name: "Bahe Kurtiz", email: "bahekurti@gmail.com" };
function welcome(email, name) {
  const first = (String(name || "").trim().split(/\s+/)[0] || "there").replace(/[<>&"]/g, "");
  const html = `<!doctype html><html><body style="margin:0;background:#f6f1e9;font-family:Arial,Helvetica,sans-serif;color:#2b2522">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f1e9;padding:24px 0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#ffffff;padding:22px;text-align:center;border-bottom:3px solid #0e5b59"><img src="https://bahekurtiz.com/images/site/logo.png" alt="Bahe Kurtiz" width="150" style="display:inline-block"></td></tr>
<tr><td style="padding:30px 32px 10px">
<p style="margin:0 0 6px;font-size:12px;letter-spacing:3px;color:#a8812f">BAHE VIP</p>
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:normal;font-size:26px;color:#0e5b59">Welcome, ${first}!</h1>
<p style="margin:0 0 14px;font-size:15px;line-height:1.6">Every Bahe piece is made in our own unit in Jaipur. Choose a ready size, or free custom fit stitched to your measurements.</p>
<p style="margin:0 0 14px;font-size:15px;line-height:1.6"><b>Your VIP gift:</b> a free handmade potli with your first order. It is packed automatically – no code needed.</p>
<p style="margin:0 0 22px;font-size:15px;line-height:1.6">As a VIP, you hear first about new prints and festive edits.</p>
<p style="margin:0 0 26px;text-align:center"><a href="https://bahekurtiz.com/shop/" style="background:#0e5b59;color:#ffffff;text-decoration:none;padding:13px 28px;border-radius:6px;font-size:14px;letter-spacing:1px;display:inline-block">SHOP NEW ARRIVALS</a></p>
<p style="margin:0 0 6px;font-size:14px;line-height:1.6">Need help with size or a custom fit? <a href="https://wa.me/917073350886" style="color:#0e5b59">WhatsApp us</a> – a real person from our Jaipur team will reply.</p>
<p style="margin:18px 0 26px;font-size:14px">With love from Jaipur,<br>Team Bahe Kurtiz</p>
</td></tr>
<tr><td style="background:#f6f1e9;padding:14px;text-align:center;font-size:11px;color:#7a6f66">Free express shipping to 15+ countries, duties included · <a href="https://bahekurtiz.com" style="color:#7a6f66">bahekurtiz.com</a><br>Anushka Creation (Bahe Kurtiz), Plot No. 140, Kanak Vihar, Kankha Ki Dhani, Sanganer, Jaipur, Rajasthan 302029, India · You get this because you joined Bahe VIP. <a href="mailto:bahekurti@gmail.com?subject=Unsubscribe" style="color:#7a6f66">Unsubscribe</a></td></tr>
</table></td></tr></table></body></html>`;
  return { sender: FROM, to: [{ email, name: first }], replyTo: FROM, subject: "Welcome to Bahe VIP 💚 Your free potli is waiting", htmlContent: html, tags: ["welcome"], headers: { "List-Unsubscribe": "<mailto:bahekurti@gmail.com?subject=Unsubscribe>" } };
}

export async function onRequestPost({ request, env }) {
  const key = env.BREVO_API_KEY; if (!key) return J({ ok: false, error: "no key" }, 200);
  let b = {}; try { b = await request.json(); } catch { return J({ error: "bad" }, 400); }
  const email = String(b.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) return J({ ok: false, error: "email" }, 200);
  const type = String(b.type || "");
  const which = type === "paid" ? "customers" : type === "checkout_started" ? "checkout" : type === "festival" ? "festival" : type === "restock" ? "restock" : ["signup", "google", "follow"].includes(type) ? "vip" : "";
  if (!which) return J({ ok: false, error: "type" }, 200);
  if ((which === "festival" || which === "restock") && b.consent !== "yes") return J({ ok: false, error: "consent" }, 200);
  if (which !== "customers" && b.consent !== "yes") return J({ ok: false, error: "consent" }, 200); // marketing lists only with an explicit tick
  try {
    const ids = await listIds(key);
    const name = String(b.name || "").trim().slice(0, 60);
    const attributes = name ? { FIRSTNAME: name.split(/\s+/)[0] } : {};
    if (which === "checkout") { const ci = await cartInfo(request, env, b.cart, b.cur === "USD" ? "USD" : "INR"); if (ci) { await ensureAttrs(key); Object.assign(attributes, { CHECKOUT_AT: new Date().toISOString(), CART_URL: ci.url, CART_ITEMS: ci.items, CART_TOTAL: ci.total, REMIND1_AT: "", REMIND2_AT: "" }); } }
    const r = await api(key, "/contacts", "POST", { email, updateEnabled: true, listIds: [ids[which]], attributes });
    // New VIP (contact just created) -> send the welcome email directly, no Brevo automation needed
    if (which === "vip" && r.status === 201) { try { await api(key, "/smtp/email", "POST", welcome(email, name)); } catch {} }
    if (which === "customers" && ids.checkout) await api(key, `/contacts/${encodeURIComponent(email)}`, "PUT", { unlinkListIds: [ids.checkout] });
    return J({ ok: r.ok || r.status === 204, list: LISTS[which] });
  } catch (e) { return J({ ok: false, error: "down" }, 200); }
}
