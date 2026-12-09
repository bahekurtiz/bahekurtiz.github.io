// Bahe Kurtiz – privacy-safe inquiry counter (goal: 30–50 international inquiries a day).
//   POST /api/inq { t: "whatsapp" | "quote" | "email", g: "intl" | "b2b" | "shop" | "other" }
//        → adds 1 to the day's counter for that type + the visitor's country (from Cloudflare's cf-ipcountry header).
//   GET  /api/inq?days=14[&key=…]  → { ok, days: { "2026-12-09": { whatsapp: { US: 3 }, quote: {…}, email: {…} } }, groups: {…} }
// Stored: only date (IST) + type + 2-letter country + page group – no IP, no cookie, no name, no number.
// The browser sends nothing for EU visitors who have not accepted cookies (same rule as the Meta/GA tags).
// Storage: a Cloudflare KV binding named INQ (falls back to VOTES / ORDERS if those exist).
// Owner setup (once): Cloudflare → Workers & Pages → KV → Create "bahe-inquiries" → Pages project → Settings → Functions →
//   KV namespace bindings → Variable name INQ → that namespace → Save → redeploy. Optional secret INQ_KEY locks the GET report.
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const TYPES = new Set(["whatsapp", "quote", "email"]), GROUPS = new Set(["intl", "b2b", "shop", "other"]);
const kvOf = (env) => env.INQ || env.VOTES || env.ORDERS || null;
const istDay = (ms = Date.now()) => new Date(ms + 5.5 * 36e5).toISOString().slice(0, 10);
const HITS = new Map(); // per isolate flood guard: ip → timestamps (ip is only kept in memory for an hour, never stored)

export async function onRequestPost({ request, env }) {
  const host = new URL(request.url).host, from = request.headers.get("origin") || request.headers.get("referer") || "";
  try { if (from && new URL(from).host !== host) return J({ ok: false, error: "origin" }, 403); } catch { return J({ ok: false, error: "origin" }, 403); }
  const KV = kvOf(env); if (!KV) return J({ ok: false, error: "no_storage" });
  const ip = request.headers.get("cf-connecting-ip") || "x", now = Date.now(), l = (HITS.get(ip) || []).filter((x) => now - x < 36e5);
  if (l.length >= 30) return J({ ok: false, error: "too_many" }); l.push(now); HITS.set(ip, l);
  let b = {}; try { b = JSON.parse(await request.text()); } catch { return J({ ok: false, error: "bad" }, 400); }
  const t = String(b.t || ""), g = GROUPS.has(String(b.g || "")) ? String(b.g) : "other";
  if (!TYPES.has(t)) return J({ ok: false, error: "type" }, 400);
  let cc = String(request.headers.get("cf-ipcountry") || "XX").toUpperCase(); if (!/^[A-Z]{2}$/.test(cc) || cc === "T1") cc = "XX";
  const day = istDay(), key = `inq:${day}:${t}:${cc}:${g}`;
  const n = (parseInt(await KV.get(key), 10) || 0) + 1;
  await KV.put(key, String(n), { expirationTtl: 400 * 86400 });
  return J({ ok: true });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  if (env.INQ_KEY && url.searchParams.get("key") !== String(env.INQ_KEY)) return J({ ok: false, error: "key" }, 403);
  const KV = kvOf(env); if (!KV) return J({ ok: false, error: "no_storage" });
  const days = Math.max(1, Math.min(62, parseInt(url.searchParams.get("days"), 10) || 14)), out = {}, groups = {};
  for (let i = 0; i < days; i++) {
    const day = istDay(Date.now() - i * 864e5); out[day] = { whatsapp: {}, quote: {}, email: {} }; groups[day] = {};
    let cursor;
    do {
      const r = await KV.list({ prefix: `inq:${day}:`, cursor });
      const vals = await Promise.all(r.keys.map((k) => KV.get(k.name)));
      r.keys.forEach((k, j) => { const [, , t, cc, g] = k.name.split(":"), n = parseInt(vals[j], 10) || 0; if (!out[day][t]) return;
        out[day][t][cc] = (out[day][t][cc] || 0) + n; groups[day][g || "other"] = (groups[day][g || "other"] || 0) + n; });
      cursor = r.list_complete ? null : r.cursor;
    } while (cursor);
  }
  return J({ ok: true, tz: "Asia/Kolkata", days: out, groups });
}
