// Bahe Kurtiz – order status timeline (owner only): the time of every step Paid → Packing → In Transit → Delivered.
// POST /api/order-steps { action: "add", ref, status, key }   → saves the first time this order reached this status
// POST /api/order-steps { action: "get", refs: [...], key }   → { ok, steps: { ref: { Paid: iso, Packed: iso, Shipped: iso, Delivered: iso } } }
// Safety: the owner key is checked by the Orders API (Google Apps Script) – same key as the dashboard. Nothing is trusted
// from the browser except the order number and status name. Storage: Cloudflare KV (binding ORDERS, else VOTES).
// The Google Sheet itself keeps "Status updated" (last change) as before – this only adds the per-step history.
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const okApi = (u) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(String(u || ""));
const STEPS = ["Paid", "Packed", "Shipped", "Delivered", "Cancelled", "Returned"];
const KEYOK = new Map(); // key → time it was confirmed (per worker instance, 10 minutes)

export const stepOf = (s) => { const x = String(s || "").trim().toLowerCase();
  if (/^(shipped|in transit|in-transit|dispatched|out for delivery)$/.test(x)) return "Shipped";
  if (/^(packed|packing)$/.test(x)) return "Packed";
  if (/^(delivered|completed?)$/.test(x)) return "Delivered";
  if (/^paid$/.test(x)) return "Paid";
  if (/^cancel/.test(x)) return "Cancelled";
  if (/^(returned|return|rto)/.test(x)) return "Returned";
  return ""; };

export async function ownerOk(request, env, key) {
  key = String(key || ""); if (key.length < 4) return false;
  const t = KEYOK.get(key); if (t && Date.now() - t < 600000) return true;
  let cat = null; try { const u = new URL("/data/catalog.json", request.url); const r = await (env.ASSETS ? env.ASSETS.fetch(u) : fetch(u)); if (r.ok) cat = await r.json(); } catch {}
  const api = cat && cat.settings && cat.settings.orders_api; if (!okApi(api)) return false;
  try { // a wrong key answers error "key"; the right key gets "not_found" for this made-up order number
    const r = await (await fetch(`${api}?action=get&ref=__keycheck__&key=${encodeURIComponent(key)}&t=${Date.now()}`, { redirect: "follow" })).json();
    if (r && r.error !== "key" && (r.ok || r.error === "not_found")) { KEYOK.set(key, Date.now()); return true; }
  } catch {}
  return false;
}

export async function onRequestPost({ request, env }) {
  const KV = env.ORDERS || env.VOTES; if (!KV) return J({ ok: false, error: "no_storage" });
  let b = {}; try { b = await request.json(); } catch { return J({ ok: false, error: "bad" }, 400); }
  if (!(await ownerOk(request, env, b.key))) return J({ ok: false, error: "key" }, 403);
  if (b.action === "add") {
    const ref = String(b.ref || "").trim().slice(0, 40), st = stepOf(b.status); if (!ref || !st) return J({ ok: false, error: "missing" }, 400);
    const k = "steps:" + ref; let cur = {}; try { cur = JSON.parse((await KV.get(k)) || "{}"); } catch {}
    if (!cur[st]) { cur[st] = String(b.at && !isNaN(Date.parse(b.at)) ? new Date(b.at).toISOString() : new Date().toISOString()); await KV.put(k, JSON.stringify(cur)); }
    return J({ ok: true, ref, steps: cur });
  }
  if (b.action === "get") {
    const refs = (Array.isArray(b.refs) ? b.refs : []).map((x) => String(x || "").trim().slice(0, 40)).filter(Boolean).slice(0, 300), steps = {};
    await Promise.all(refs.map(async (ref) => { try { const v = await KV.get("steps:" + ref); if (v) steps[ref] = JSON.parse(v); } catch {} }));
    return J({ ok: true, steps, order: STEPS });
  }
  return J({ ok: false, error: "action" }, 400);
}
