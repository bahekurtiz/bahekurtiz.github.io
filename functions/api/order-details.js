// Bahe Kurtiz – full order details for the owner dashboard (owner key only).
// order-notify saves every paid order here (Cloudflare KV "order:<ref>") straight from the checkout: name, email, phone,
// full address, items with size/qty/photo, totals, payment id. The dashboard fills any field the Google Sheet line is missing,
// so a packing slip is always complete. POST { key, refs: [...] } → { ok, orders: { ref: {...} } }
import { ownerOk } from "./order-steps.js";
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
export async function onRequestPost({ request, env }) {
  const KV = env.ORDERS || env.VOTES; if (!KV) return J({ ok: false, error: "no_storage" });
  let b = {}; try { b = await request.json(); } catch { return J({ ok: false, error: "bad" }, 400); }
  if (!(await ownerOk(request, env, b.key))) return J({ ok: false, error: "key" }, 403);
  const refs = [...new Set((Array.isArray(b.refs) ? b.refs : []).map((r) => String(r || "").trim().replace(/[^\w-]/g, "")).filter(Boolean))].slice(0, 300);
  const orders = {};
  await Promise.all(refs.map(async (r) => { try { const v = await KV.get("order:" + r); if (v) orders[r] = JSON.parse(v); } catch {} }));
  return J({ ok: true, orders });
}
