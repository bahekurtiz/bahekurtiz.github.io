// Bahe Kurtiz – customer product reviews (owner approves before anything is shown).
//   POST /api/reviews { action: "submit", product, name, rating 1–5, text, photo?: dataURL, website (honeypot), t (ms the form was open) }
//        → saved as "pending"; spam guards: honeypot, minimum fill time, no links, 3 reviews per IP per hour, real product only
//   GET  /api/reviews?product=<slug>   → approved reviews of that product (public)
//   GET  /api/reviews?all=approved     → every approved review (public; the daily publish job copies them into content/site-reviews.json for the Review schema)
//   GET  /api/reviews?photo=<id>       → the photo of an approved review (pending photos only with the owner key: &key=…)
//   POST /api/reviews { action: "list", key }                     → all reviews, newest first (owner)
//   POST /api/reviews { action: "set", id, status, key }          → approved | rejected | pending (owner). There is no delete: nothing is ever lost.
// Storage: Cloudflare KV (binding REVIEWS, else ORDERS, else VOTES). Owner key = the dashboard key, checked by the Orders API.
import { ownerOk } from "./order-steps.js";

const J = (o, s = 200, cache = "no-store") => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": cache } });
const kvOf = (env) => env.REVIEWS || env.ORDERS || env.VOTES;
const clean = (s, n) => String(s || "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
const pub = (r) => ({ id: r.id, product: r.product, name: r.name, rating: r.rating, text: r.text, date: String(r.at || "").slice(0, 10), photo: r.photo ? `/api/reviews?photo=${r.id}` : "" });

async function all(KV) {
  const out = []; let cursor;
  do { const l = await KV.list({ prefix: "rv:", cursor }); for (const k of l.keys) out.push(k); cursor = l.list_complete ? null : l.cursor; } while (cursor);
  return out; // { name, metadata: { s, p } }
}
async function products(request, env) {
  try { const u = new URL("/data/catalog.json", request.url); const r = await (env.ASSETS ? env.ASSETS.fetch(u) : fetch(u)); if (r.ok) return Object.keys((await r.json()).products || {}); } catch {}
  return null;
}

export async function onRequestGet({ request, env }) {
  const KV = kvOf(env); if (!KV) return J({ ok: false, error: "no_storage" });
  const q = new URL(request.url).searchParams;
  if (q.get("photo")) {
    const id = clean(q.get("photo"), 40); const r = JSON.parse((await KV.get("rv:" + id)) || "null"); if (!r || !r.photo) return new Response("", { status: 404 });
    if (r.status !== "approved" && !(await ownerOk(request, env, q.get("key")))) return new Response("", { status: 404 });
    const d = await KV.get("rvp:" + id); const m = String(d || "").match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/); if (!m) return new Response("", { status: 404 });
    const bin = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
    return new Response(bin, { headers: { "content-type": m[1], "cache-control": r.status === "approved" ? "public, max-age=86400" : "no-store" } });
  }
  const want = q.get("all") === "approved" ? "" : clean(q.get("product"), 120); if (!want && q.get("all") !== "approved") return J({ ok: false, error: "product" }, 400);
  const keys = (await all(KV)).filter((k) => k.metadata && k.metadata.s === "approved" && (!want || k.metadata.p === want));
  const list = (await Promise.all(keys.map(async (k) => { try { return JSON.parse(await KV.get(k.name)); } catch { return null; } }))).filter(Boolean).sort((a, b) => String(b.at).localeCompare(String(a.at))).map(pub);
  return J({ ok: true, reviews: list }, 200, "public, max-age=60");
}

export async function onRequestPost({ request, env }) {
  const KV = kvOf(env); if (!KV) return J({ ok: false, error: "no_storage" });
  let b = {}; try { b = await request.json(); } catch { return J({ ok: false, error: "bad" }, 400); }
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
    const photo = String(b.photo || ""); const okPhoto = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo) && photo.length <= 1200000;
    const id = "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const rec = { id, product, name, rating, text, photo: okPhoto, at: new Date().toISOString(), status: "pending" };
    if (okPhoto) await KV.put("rvp:" + id, photo);
    await KV.put("rv:" + id, JSON.stringify(rec), { metadata: { s: "pending", p: product } });
    return J({ ok: true, pending: true });
  }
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
  return J({ ok: false, error: "action" }, 400);
}
