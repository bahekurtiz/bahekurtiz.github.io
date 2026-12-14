// Bahe Kurtiz – customer product reviews (owner approves before anything is shown).
//   POST /api/reviews { action: "submit", product, name, rating 1–5, text, photos?: [dataURL ×1–5] (photo = the first, for Orders API v8), order?: order number, website (honeypot), t (ms the form was open) }
//        order number of a Delivered order (with this product) → the review gets the "Verified Buyer" tag (checked in the Google Sheet, Orders API v7)
//        → saved as "pending"; spam guards: honeypot, minimum fill time, no links, 3 reviews per IP per hour, real product only
//   GET  /api/reviews?product=<slug>   → approved reviews of that product (public)
//   GET  /api/reviews?all=approved     → every approved review (public; the daily publish job copies them into content/site-reviews.json for the Review schema)
//   GET  /api/reviews?photo=<id>       → the photo of an approved review (pending photos only with the owner key: &key=…)
//   POST /api/reviews { action: "list", key }                     → all reviews, newest first (owner)
//   POST /api/reviews { action: "set", id, status, key }          → approved | rejected | pending (owner). There is no delete: nothing is ever lost.
//   POST /api/reviews { action: "shop", name, city, rating, text, order }  → only a Gmail to the owner about a /review/ page review (the browser saves it in the Sheet)
//   Every new review → Gmail to the owner (Brevo, BREVO_API_KEY) with an "Approve / reply in dashboard" button. Nothing goes live before approval.
//   POST /api/reviews { action: "add", product, name, place, rating, text, photos, order?, via: whatsapp|email|person, permission: true, key }
//        → the owner posts a real customer's review (sent on WhatsApp / Gmail, with permission); approved at once (Orders API v9)
//   POST /api/reviews { action: "reply", id, reply, key }         → the owner's public reply under the review ("Reply from Bahe Kurtiz"); empty = remove (Orders API v8)
// Storage: the Google Sheet "Reviews" tab through the Orders API (apps-script/orders-api.gs v5) when no Cloudflare KV is bound
// (the live site has none); KV (REVIEWS / ORDERS / VOTES) is used only if one is bound. Owner key = the dashboard key.
import { ownerOk } from "./order-steps.js";
import { mailOwner, mailBits } from "./help.js";

// Gmail to the owner as soon as a review arrives (it stays hidden until the owner approves it in the dashboard)
async function catTitle(request, env, slug) { try { const u = new URL("/data/catalog.json", request.url); const r = await (env.ASSETS ? env.ASSETS.fetch(u) : fetch(u)); if (r.ok) { const p = ((await r.json()).products || {})[slug]; return p ? p.title : ""; } } catch {} return ""; }
async function mailNewReview(request, env, rv, where) {
  const { esc, btn, quote, TEAL, SITE } = mailBits, n = Math.min(5, Math.max(1, Math.round(Number(rv.rating) || 0))), st = "★".repeat(n) + "☆".repeat(5 - n);
  const title = rv.product ? await catTitle(request, env, rv.product) : "";
  const subject = `⭐ Naya review aaya – ${n}★${rv.photo ? " 📷" : ""} · ${String(rv.name || "").slice(0, 40)}${title ? " · " + title.slice(0, 60) : ""}`;
  const inner = `<h1 style="margin:0 0 10px;font-family:Georgia,serif;font-weight:normal;font-size:22px;color:${TEAL}">New review on the website</h1>
<p style="margin:0 0 8px;font-size:18px;color:#a8812f">${st}</p><p style="margin:0 0 12px;font-size:14px"><b>${esc(rv.name)}</b>${rv.place ? " · " + esc(rv.place) : ""}${rv.order ? " · order " + esc(rv.order) : ""}${title ? `<br>on <a href="${SITE}/products/${esc(rv.product)}/">${esc(title)}</a>` : where ? "<br>" + esc(where) : ""}${rv.photo ? `<br>📷 with ${Number(rv.photo) > 1 ? Number(rv.photo) + " photos" : "a photo"}` : ""}</p>${quote(rv.text || "")}
<p style="margin:0 0 14px;font-size:14px">It is <b>not on the website yet</b> – it shows only after you approve it.</p>${btn(SITE + "/admin/dashboard/#dash-reviews", "APPROVE / REPLY IN DASHBOARD")}`;
  return mailOwner(env, request, subject, inner, "review-new");
}

const J = (o, s = 200, cache = "no-store") => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": cache } });
const kvOf = (env) => env.REVIEWS || env.ORDERS || env.VOTES;
const clean = (s, n) => String(s || "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
const PIC = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const picsOf = (b) => (Array.isArray(b.photos) ? b.photos : b.photo ? [b.photo] : []).map(String).filter((d) => PIC.test(d) && d.length <= 1200000).slice(0, 5);
const DRIVE = /^https:\/\/drive\.google\.com\/thumbnail\?id=[\w-]+&sz=w\d+$/;
const pub = (r) => ({ id: r.id, product: r.product, name: r.name, rating: r.rating, text: r.text, date: String(r.at || "").slice(0, 10), photo: r.photo ? `/api/reviews?photo=${r.id}` : "", photos: Array.from({ length: r.photo ? Number(r.photos) || 1 : 0 }, (_, i) => `/api/reviews?photo=${r.id}${i ? "&n=" + i : ""}`), via: r.via || "", reply: r.reply || "", reply_date: String(r.reply_at || "").slice(0, 10), place: r.place || "" });

async function all(KV) {
  const out = []; let cursor;
  do { const l = await KV.list({ prefix: "rv:", cursor }); for (const k of l.keys) out.push(k); cursor = l.list_complete ? null : l.cursor; } while (cursor);
  return out; // { name, metadata: { s, p } }
}
async function products(request, env) {
  try { const u = new URL("/data/catalog.json", request.url); const r = await (env.ASSETS ? env.ASSETS.fetch(u) : fetch(u)); if (r.ok) return Object.keys((await r.json()).products || {}); } catch {}
  return null;
}

// ---- Google Sheet mode (no KV): everything goes to the Orders API (Apps Script); it checks the owner key itself ----
async function api(request, env) { try { const u = new URL("/data/catalog.json", request.url); const r = await (env.ASSETS ? env.ASSETS.fetch(u) : fetch(u)); if (r.ok) { const a = ((await r.json()).settings || {}).orders_api; if (/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(String(a || ""))) return a; } } catch {} return ""; }
async function sheetGet(request, env, q) { const a = await api(request, env); if (!a) return { ok: false, error: "no_storage" }; try { const r = await (await fetch(a + "?" + new URLSearchParams({ ...q, t: Date.now() }), { redirect: "follow" })).json(); return r && r.ok ? r : { ok: false, error: r && r.error === "action" ? "no_storage" : (r && r.error) || "sheet" }; } catch { return { ok: false, error: "no_storage" }; } }
async function sheetPost(request, env, b) { const a = await api(request, env); if (!a) return { ok: false, error: "no_storage" }; try { const r = await (await fetch(a, { method: "POST", headers: { "content-type": "text/plain;charset=utf-8" }, body: JSON.stringify(b), redirect: "follow" })).json(); return r && r.error === "action" ? { ok: false, error: "no_storage" } : r; } catch { return { ok: false, error: "no_storage" }; } }

// automatic website-check test reviews ("TEST – please reject") are never public, even if approved by mistake
const isTestReview = (x) => /^\s*TEST\b|please reject|automatic test review/i.test(String((x && x.name) || "") + " " + String((x && x.text) || ""));
export async function onRequestGet({ request, env }) {
  const KV = kvOf(env);
  if (!KV) { const q = new URL(request.url).searchParams; if (q.get("photo")) return new Response("", { status: 404 });
    const r = await sheetGet(request, env, { action: "reviews", product: q.get("all") === "approved" ? "" : clean(q.get("product"), 120) });
    return J(r.ok ? { ok: true, reviews: (r.reviews || []).filter((x) => !isTestReview(x)).map((x) => ({ id: x.id, product: x.product, name: x.name, rating: x.rating, text: x.text, date: x.date, photo: x.photo || "", photos: (Array.isArray(x.photos) ? x.photos : x.photo ? [String(x.photo).replace(/sz=w\d+$/, "sz=w1600")] : []).filter((u) => DRIVE.test(u)).slice(0, 5), via: String(x.via || "").slice(0, 30), verified: !!x.verified, reply: x.reply || "", reply_date: x.reply_date || "", place: x.place || "" })) } : r, 200, r.ok ? "public, max-age=60" : "no-store"); }
  const q = new URL(request.url).searchParams;
  if (q.get("photo")) {
    const id = clean(q.get("photo"), 40); const r = JSON.parse((await KV.get("rv:" + id)) || "null"); if (!r || !r.photo) return new Response("", { status: 404 });
    if (r.status !== "approved" && !(await ownerOk(request, env, q.get("key")))) return new Response("", { status: 404 });
    const n = Math.min(4, Math.max(0, Number(q.get("n")) || 0)); const d = await KV.get("rvp:" + id + (n ? ":" + n : "")); const m = String(d || "").match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/); if (!m) return new Response("", { status: 404 });
    const bin = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
    return new Response(bin, { headers: { "content-type": m[1], "cache-control": r.status === "approved" ? "public, max-age=86400" : "no-store" } });
  }
  const want = q.get("all") === "approved" ? "" : clean(q.get("product"), 120); if (!want && q.get("all") !== "approved") return J({ ok: false, error: "product" }, 400);
  const keys = (await all(KV)).filter((k) => k.metadata && k.metadata.s === "approved" && (!want || k.metadata.p === want));
  const list = (await Promise.all(keys.map(async (k) => { try { return JSON.parse(await KV.get(k.name)); } catch { return null; } }))).filter((x) => x && !isTestReview(x)).sort((a, b) => String(b.at).localeCompare(String(a.at))).map(pub);
  return J({ ok: true, reviews: list }, 200, "public, max-age=60");
}

// the general /review/ page form is saved in the owner's customer Sheet by the browser; this only emails the owner (nothing is published)
const HITS = new Map();
async function shopReview(request, env, b) {
  const ip = request.headers.get("cf-connecting-ip") || "x", now = Date.now(), l = (HITS.get(ip) || []).filter((t) => now - t < 36e5); if (l.length >= 5) return { ok: false, error: "too_many" }; l.push(now); HITS.set(ip, l);
  const name = clean(b.name, 60), text = clean(b.text, 1200); if (name.length < 2 || text.length < 3) return { ok: false, error: "text" };
  if (/https?:\/\/|www\./i.test(name + " " + text)) return { ok: false, error: "links" };
  return { ok: await mailNewReview(request, env, { name, rating: b.rating, text, place: clean(b.city, 60), order: clean(b.order, 30) }, "Shop review (review page)").catch(() => false) };
}

export async function onRequestPost({ request, env }) {
  const KV = kvOf(env);
  let b = {}; try { b = await request.json(); } catch { return J({ ok: false, error: "bad" }, 400); }
  if (!KV) { // Google Sheet mode
    if (b.action === "submit") { const list = await products(request, env); if (!list || !list.includes(clean(b.product, 120))) return J({ ok: false, error: "product" }, 400);
      const r = await sheetPost(request, env, { action: "review_submit", product: b.product, name: b.name, rating: b.rating, text: b.text, photo: picsOf(b)[0] || "", photos: picsOf(b), website: b.website, t: b.t, order: clean(b.order, 30), place: clean(b.place, 40), ip: request.headers.get("cf-connecting-ip") || "x" });
      if (r && r.ok && !b.website) await mailNewReview(request, env, { product: clean(b.product, 120), name: clean(b.name, 40), rating: b.rating, text: clean(b.text, 1200), place: clean(b.place, 40), order: clean(b.order, 30), photo: picsOf(b).length }).catch(() => {});
      return J(r); }
    if (b.action === "shop") return J(await shopReview(request, env, b));
    if (b.action === "list") return J(await sheetPost(request, env, { action: "review_list", key: b.key }));
    if (b.action === "set") return J(await sheetPost(request, env, { action: "review_set", id: b.id, status: b.status, key: b.key }));
    if (b.action === "add") { const list = await products(request, env); if (!list || !list.includes(clean(b.product, 120))) return J({ ok: false, error: "product" });
      const r = await sheetPost(request, env, { action: "review_add", key: b.key, product: clean(b.product, 120), name: clean(b.name, 40), place: clean(b.place, 40), rating: b.rating, text: clean(b.text, 1200), photos: picsOf(b), order: clean(b.order, 30), via: clean(b.via, 10), permission: b.permission === true });
      return J(r && (r.error === "no_storage" || r.error === "action") ? { ok: false, error: "old_script" } : r); }
    if (b.action === "reply") { const r = await sheetPost(request, env, { action: "review_reply", id: b.id, reply: clean(b.reply, 1000), key: b.key }); return J(r && r.error === "no_storage" ? { ok: false, error: "old_script" } : r); }
    return J({ ok: false, error: "action" }, 400); }
  if (b.action === "submit") {
    if (b.website) return J({ ok: true, pending: true }); // honeypot – bots get a quiet "ok", nothing is saved
    if (!(Number(b.t) >= 4000)) return J({ ok: false, error: "too_fast" }, 400);
    const product = clean(b.product, 120), name = clean(b.name, 40), text = clean(b.text, 1200), rating = Math.round(Number(b.rating));
    const list = await products(request, env); if (!list || !list.includes(product)) return J({ ok: false, error: "product" }, 400);
    if (name.length < 2) return J({ ok: false, error: "name" }, 400);
    if (!(rating >= 1 && rating <= 5)) return J({ ok: false, error: "rating" }, 400);
    if (text.length < 10) return J({ ok: false, error: "text" }, 400);
    if (/https?:\/\/|www\.|\.(com|net|ru|xyz|top)\b/i.test(name + " " + text)) return J({ ok: false, error: "links" }, 400);
    const ip = request.headers.get("cf-connecting-ip") || "x", rk = "rl:rv:" + ip; const n = Number((await KV.get(rk)) || 0);
    if (n >= 3) return J({ ok: false, error: "too_many" }, 429);
    await KV.put(rk, String(n + 1), { expirationTtl: 3600 });
    const pics = picsOf(b), okPhoto = pics.length > 0;
    const id = "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const rec = { id, product, name, place: clean(b.place, 40), rating, text, photo: okPhoto, photos: pics.length, at: new Date().toISOString(), status: "pending" };
    for (let i = 0; i < pics.length; i++) await KV.put("rvp:" + id + (i ? ":" + i : ""), pics[i]);
    await KV.put("rv:" + id, JSON.stringify(rec), { metadata: { s: "pending", p: product } });
    await mailNewReview(request, env, { ...rec, order: clean(b.order, 30), photo: pics.length }).catch(() => {});
    return J({ ok: true, pending: true });
  }
  if (b.action === "shop") return J(await shopReview(request, env, b));
  if (!(await ownerOk(request, env, b.key))) return J({ ok: false, error: "key" }, 403);
  if (b.action === "list") {
    const keys = await all(KV);
    const list = (await Promise.all(keys.map(async (k) => { try { return JSON.parse(await KV.get(k.name)); } catch { return null; } }))).filter(Boolean).sort((a, b) => String(b.at).localeCompare(String(a.at)));
    return J({ ok: true, reviews: list.map((r) => ({ ...pub(r), status: r.status, at: r.at })) });
  }
  if (b.action === "set") {
    const id = clean(b.id, 40), st = ["approved", "rejected", "pending"].includes(b.status) ? b.status : ""; if (!id || !st) return J({ ok: false, error: "missing" }, 400);
    const r = JSON.parse((await KV.get("rv:" + id)) || "null"); if (!r) return J({ ok: false, error: "not_found" }, 404);
    r.status = st; r.decided = new Date().toISOString();
    await KV.put("rv:" + id, JSON.stringify(r), { metadata: { s: st, p: r.product } });
    return J({ ok: true, review: { ...pub(r), status: st } });
  }
  if (b.action === "add") {
    const product = clean(b.product, 120), name = clean(b.name, 40), text = clean(b.text, 1200), rating = Math.round(Number(b.rating));
    const list = await products(request, env); if (!list || !list.includes(product)) return J({ ok: false, error: "product" });
    if (name.length < 2 || text.length < 3 || !(rating >= 1 && rating <= 5)) return J({ ok: false, error: name.length < 2 ? "name" : text.length < 3 ? "text" : "rating" });
    if (b.permission !== true) return J({ ok: false, error: "permission" });
    const pics = picsOf(b), id = "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), now = new Date().toISOString();
    const rec = { id, product, name, place: clean(b.place, 40), rating, text, photo: pics.length > 0, photos: pics.length, at: now, decided: now, status: "approved", via: { whatsapp: "WhatsApp", email: "Email", person: "In person" }[b.via] || "WhatsApp", order: clean(b.order, 30) };
    for (let i = 0; i < pics.length; i++) await KV.put("rvp:" + id + (i ? ":" + i : ""), pics[i]);
    await KV.put("rv:" + id, JSON.stringify(rec), { metadata: { s: "approved", p: product } });
    return J({ ok: true, review: { ...pub(rec), status: "approved" }, photos_saved: pics.length });
  }
  if (b.action === "reply") {
    const id = clean(b.id, 40), r = JSON.parse((await KV.get("rv:" + id)) || "null"); if (!r) return J({ ok: false, error: "not_found" }, 404);
    r.reply = clean(b.reply, 1000); r.reply_at = r.reply ? new Date().toISOString() : "";
    await KV.put("rv:" + id, JSON.stringify(r), { metadata: { s: r.status, p: r.product } });
    return J({ ok: true, review: { ...pub(r), status: r.status } });
  }
  return J({ ok: false, error: "action" }, 400);
}
