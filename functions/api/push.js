// Bahe Kurtiz – "🔔 Follow" (web push notifications, no login) – owner 2 Jan 2027:
// "notification jaana chahiye aur followers pe dikhne chahiye ki kitne log follow karte ja rahe hain".
//
// GET  /api/push?op=key     -> { key }             VAPID public key (made once, kept in KV – no owner setup)
// GET  /api/push?op=count   -> { followers }       real number of active followers (cached 10 min)
// GET  /api/push?op=latest  -> { title, body, url, icon }   what the service worker shows on a push
// POST /api/push { op:"sub", sub:{endpoint,keys} }  -> { ok, followers }
// POST /api/push { op:"unsub", endpoint }           -> { ok }
// POST /api/push { op:"send", id, title, body, url, skip_cc?, cursor? }  header x-key: INQ_KEY
//      -> { ok, sent, removed, next }  (40 followers per call; call again with cursor=next until next is null)
//
// Pushes carry no payload (no encryption needed): the service worker fetches op=latest and shows it.
// KV: binding PUSH or INQ (same namespace as /api/inq is fine), keys prefixed "push:" – nothing else is touched.
// Owner setup once (Cloudflare → Workers & Pages → KV → Create namespace "bahe-data" → Pages project bahekurtiz → Settings → Bindings → Add → KV namespace → Variable name INQ → bahe-data → Save → Retry deployment).
// Until then the 🔔 button falls back to the WhatsApp/number follow (no notification prompt).
const kvOf = (env) => env.PUSH || env.INQ || env.VOTES || env.ORDERS || null;
const json = (o, s = 200, cache = "no-store") => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": cache } });
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uStr = (s) => b64u(new TextEncoder().encode(s));
const SUBJECT = "https://bahekurtiz.com/";
const HITS = new Map();
const limited = (ip) => { const now = Date.now(), l = (HITS.get(ip) || []).filter((t) => now - t < 6e5); l.push(now); HITS.set(ip, l); return l.length > 30; };

async function vapid(kv) {
  let v = await kv.get("push:vapid", "json");
  if (!v) {
    const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const priv = await crypto.subtle.exportKey("jwk", k.privateKey), pub = await crypto.subtle.exportKey("raw", k.publicKey);
    v = { priv, pub: b64u(pub) };
    await kv.put("push:vapid", JSON.stringify(v));
  }
  return v;
}
async function jwt(v, aud) {
  const key = await crypto.subtle.importKey("jwk", v.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const head = b64uStr(JSON.stringify({ typ: "JWT", alg: "ES256" })), body = b64uStr(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT }));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(head + "." + body));
  return head + "." + body + "." + b64u(sig);
}
const idOf = async (endpoint) => b64u(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(endpoint))).slice(0, 32);
const okEndpoint = (e) => { try { const u = new URL(e); return u.protocol === "https:" && /(^|\.)(googleapis\.com|mozilla\.com|mozaws\.net|push\.apple\.com|notify\.windows\.com)$/.test(u.hostname); } catch { return false; } };

async function countSubs(kv, fresh) {
  if (!fresh) { const c = await kv.get("push:countcache", "json"); if (c && Date.now() - c.t < 6e5) return c.n; }
  let n = 0, cursor;
  do { const r = await kv.list({ prefix: "push:s:", cursor }); n += r.keys.length; cursor = r.list_complete ? undefined : r.cursor; } while (cursor);
  await kv.put("push:countcache", JSON.stringify({ n, t: Date.now() }));
  return n;
}

export async function onRequestGet({ request, env }) {
  const kv = kvOf(env); if (!kv) return json({ error: "storage not bound" }, 503);
  const op = new URL(request.url).searchParams.get("op");
  try {
    if (op === "key") return json({ key: (await vapid(kv)).pub }, 200, "public, max-age=3600");
    if (op === "count") return json({ followers: await countSubs(kv) }, 200, "public, max-age=300");
    if (op === "latest") return json((await kv.get("push:latest", "json")) || { title: "Bahe Kurtiz", body: "New from our Jaipur unit – tap to see.", url: "/" });
  } catch (e) { return json({ error: "failed" }, 500); }
  return json({ error: "unknown op" }, 400);
}

export async function onRequestPost({ request, env }) {
  const kv = kvOf(env); if (!kv) return json({ error: "storage not bound" }, 503);
  let b; try { b = await request.json(); } catch { return json({ error: "bad request" }, 400); }
  const ip = request.headers.get("cf-connecting-ip") || "";
  if (b.op === "sub") {
    if (limited(ip)) return json({ error: "slow down" }, 429);
    const s = b.sub || {}, e = String(s.endpoint || "");
    if (!okEndpoint(e) || e.length > 800) return json({ error: "bad subscription" }, 400);
    const id = await idOf(e), had = await kv.get("push:s:" + id);
    await kv.put("push:s:" + id, JSON.stringify({ e, t: Date.now(), cc: request.headers.get("cf-ipcountry") || "", lang: String(b.lang || "").slice(0, 8) }));
    if (!had) { const c = await kv.get("push:countcache", "json"); if (c) await kv.put("push:countcache", JSON.stringify({ n: c.n + 1, t: c.t })); }
    return json({ ok: true, followers: await countSubs(kv) });
  }
  if (b.op === "unsub") {
    const e = String(b.endpoint || ""); if (!okEndpoint(e)) return json({ ok: true });
    await kv.delete("push:s:" + (await idOf(e))); await countSubs(kv, true);
    return json({ ok: true });
  }
  if (b.op === "send") {
    if (!env.INQ_KEY || request.headers.get("x-key") !== env.INQ_KEY) return json({ error: "forbidden" }, 403);
    const id = String(b.id || "").slice(0, 80);
    if (!id) return json({ error: "id needed" }, 400);
    if (!b.cursor) {
      if (await kv.get("push:sent:" + id)) return json({ ok: true, skipped: "already sent", sent: 0, next: null });
      const msg = { id, title: String(b.title || "Bahe Kurtiz").slice(0, 60), body: String(b.body || "").slice(0, 160), url: /^\/[^/]/.test(String(b.url || "")) || b.url === "/" ? String(b.url) : "/", icon: "/apple-touch-icon.png" };
      await kv.put("push:latest", JSON.stringify(msg));
      await kv.put("push:sent:" + id, JSON.stringify({ t: Date.now() }), { expirationTtl: 90 * 86400 });
    }
    const v = await vapid(kv), r = await kv.list({ prefix: "push:s:", cursor: b.cursor || undefined, limit: 40 });
    let sent = 0, removed = 0; const tokens = {};
    for (const k of r.keys) {
      const s = await kv.get(k.name, "json"); if (!s?.e) continue;
      if (Array.isArray(b.skip_cc) && s.cc && b.skip_cc.includes(s.cc)) continue; // e.g. a US$-only sale is not sent to followers in India
      const aud = new URL(s.e).origin; tokens[aud] = tokens[aud] || await jwt(v, aud);
      try {
        const res = await fetch(s.e, { method: "POST", headers: { TTL: "86400", Urgency: "normal", "Content-Length": "0", Authorization: `vapid t=${tokens[aud]}, k=${v.pub}` } });
        if (res.status === 404 || res.status === 410) { await kv.delete(k.name); removed++; } else if (res.ok) sent++;
      } catch {}
    }
    if (r.list_complete) await countSubs(kv, true);
    return json({ ok: true, sent, removed, next: r.list_complete ? null : r.cursor });
  }
  return json({ error: "unknown op" }, 400);
}
