// Bahe Kurtiz – customer questions the owner answered on the website (wholesale, restock, messages).
//   GET  /api/answers?type=wholesale        → public: only answers the owner marked "show on website" (short name, question, reply, date)
//   GET  /api/answers                       → public: all such answers
//   POST /api/answers { action: "list", key }  → every saved answer, also private ones (owner)
//   POST /api/answers { action: "save", key, id?, type, name, question, reply, public, contact, product?, from? }  (product → shown on that product page too)  → new / edit (owner)
// Storage: Google Sheet "Answers" tab through the Orders API (apps-script/orders-api.gs v8). Phone / email / business details are
// never sent to the public: "contact" stays in the Sheet only; the owner writes the short display name and may shorten the question.
const J = (o, s = 200, cache = "no-store") => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": cache } });
const clean = (s, n) => String(s || "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/g, "").replace(/[ \t]+/g, " ").trim().slice(0, n);

async function api(request, env) { try { const u = new URL("/data/catalog.json", request.url); const r = await (env.ASSETS ? env.ASSETS.fetch(u) : fetch(u)); if (r.ok) { const a = ((await r.json()).settings || {}).orders_api; if (/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(String(a || ""))) return a; } } catch {} return ""; }

export async function onRequestGet({ request, env }) {
  const a = await api(request, env); if (!a) return J({ ok: false, error: "no_storage" });
  const type = clean(new URL(request.url).searchParams.get("type"), 20).replace(/[^a-z_]/g, "");
  try {
    const r = await (await fetch(a + "?" + new URLSearchParams({ action: "answers", type, t: Date.now() }), { redirect: "follow" })).json();
    if (!r || !r.ok || !Array.isArray(r.answers)) return J({ ok: false, error: r && r.error === "action" ? "old_script" : "sheet" });
    const list = r.answers.filter((x) => x && x.question && x.reply).map((x) => ({ id: clean(x.id, 30), type: clean(x.type, 20), name: clean(x.name, 40), question: clean(x.question, 800), reply: clean(x.reply, 1500), date: clean(x.date, 10), product: /^[a-z0-9-]{3,120}$/.test(String(x.product || "")) ? x.product : "", from: clean(x.from, 40) }));
    return J({ ok: true, answers: list }, 200, "public, max-age=60");
  } catch { return J({ ok: false, error: "sheet" }); }
}

export async function onRequestPost({ request, env }) {
  let b = {}; try { b = await request.json(); } catch { return J({ ok: false, error: "bad" }, 400); }
  const a = await api(request, env); if (!a) return J({ ok: false, error: "no_storage" });
  let body;
  if (b.action === "list") body = { action: "qa_list", key: b.key };
  else if (b.action === "save") body = { action: "qa_save", key: b.key, id: clean(b.id, 30), type: clean(b.type, 20), name: clean(b.name, 40), question: clean(b.question, 800), reply: clean(b.reply, 1500), public: b.public === true, contact: clean(b.contact, 120), product: clean(b.product, 120), from: clean(b.from, 40) };
  else return J({ ok: false, error: "action" }, 400);
  try {
    const r = await (await fetch(a, { method: "POST", headers: { "content-type": "text/plain;charset=utf-8" }, body: JSON.stringify(body), redirect: "follow" })).json();
    return J(r && r.error === "action" ? { ok: false, error: "old_script" } : r);
  } catch { return J({ ok: false, error: "sheet" }); }
}
