// Bahe Kurtiz – Gmail to the owner for every enquiry that starts on the website and has no other email yet:
//   POST /api/notify { kind: "whatsapp", page, product, text }                 → a visitor tapped a WhatsApp button (to the shop's own number)
//   POST /api/notify { kind: "wa_callback", phone, name, page, product, text } → came back from WhatsApp without sending, left her number
//   POST /api/notify { kind: "restock", product, size, phone, name }           → "tell me when it is back" request
//   POST /api/notify { kind: "return_request", order, name, phone, text }      → return / exchange request form
// (Wholesale enquiry, contact message and Help Center send their own email through /api/help; reviews through /api/reviews; orders through /api/order-notify.)
// Nothing is stored or published here. Guards: same-site only, max 12 emails per visitor per hour.
import { mailOwner, mailBits } from "./help.js";

const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const clean = (s, n) => String(s || "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n);
const HITS = new Map();
const COUNTRY = (cc) => { try { return cc && cc !== "XX" ? new Intl.DisplayNames(["en"], { type: "region" }).of(cc) : ""; } catch { return cc || ""; } };

async function title(request, env, slug) {
  if (!/^[a-z0-9-]{3,120}$/.test(slug)) return "";
  try { const u = new URL("/data/catalog.json", request.url); const r = await (env.ASSETS ? env.ASSETS.fetch(u) : fetch(u)); if (r.ok) { const p = ((await r.json()).products || {})[slug]; return p ? p.title : ""; } } catch {}
  return "";
}

export async function onRequestPost({ request, env }) {
  const host = new URL(request.url).host, from = request.headers.get("origin") || request.headers.get("referer") || "";
  try { if (from && new URL(from).host !== host) return J({ ok: false, error: "origin" }, 403); } catch { return J({ ok: false, error: "origin" }, 403); }
  const ip = request.headers.get("cf-connecting-ip") || "x", now = Date.now(), l = (HITS.get(ip) || []).filter((t) => now - t < 36e5);
  if (l.length >= 12) return J({ ok: false, error: "too_many" }); l.push(now); HITS.set(ip, l);
  let b = {}; try { b = JSON.parse(await request.text()); } catch { return J({ ok: false, error: "bad" }, 400); }
  const { esc, btn, quote, TEAL, SITE } = mailBits, kind = clean(b.kind, 20), slug = clean(b.product, 120), pt = await title(request, env, slug);
  const page = clean(b.page, 200).replace(/^https?:\/\/[^/]+/, ""), where = COUNTRY(request.headers.get("cf-ipcountry") || ""), city = clean((request.cf && request.cf.city) || "", 60);
  const place = [city, where].filter(Boolean).join(", "), plink = pt ? `<a href="${SITE}/products/${esc(slug)}/">${esc(pt)}</a>` : page ? `<a href="${SITE}${esc(page)}">${esc(page)}</a>` : "website";
  const h = (t) => `<h1 style="margin:0 0 10px;font-family:Georgia,serif;font-weight:normal;font-size:22px;color:${TEAL}">${t}</h1>`;
  let subject = "", inner = "";
  if (kind === "whatsapp") {
    const text = clean(b.text, 600);
    subject = `🟢 Website se WhatsApp enquiry – ${pt || page || "website"}${place ? " · " + place : ""}`;
    inner = `${h("Someone tapped WhatsApp on your website")}<p style="margin:0 0 10px;font-size:14px">Page: ${plink}${place ? `<br>From: <b>${esc(place)}</b>` : ""}</p>${text ? `<p style="margin:0 0 6px;font-size:13px;color:#7a6f66">Message they started with:</p>${quote(text)}` : ""}<p style="margin:0 0 14px;font-size:14px">Their message comes to your <b>WhatsApp</b> – reply there. (If they did not press send, no message will come.)</p>`;
  } else if (kind === "wa_callback") {
    // the visitor came back from WhatsApp without sending and left her number herself ("Message me on WhatsApp")
    const ph = clean(b.phone, 30), nm = clean(b.name, 60), text = clean(b.text, 600), dg = ph.replace(/\D/g, "");
    if (dg.length < 10 || dg.length > 15) return J({ ok: false, error: "phone" }, 400);
    subject = `📲 WhatsApp karein: ${nm || "website visitor"} ${ph} – ${pt || page || "website"}`;
    inner = `${h("She tapped WhatsApp but the message didn't go – she asks you to message her")}<p style="margin:0 0 10px;font-size:14px">${nm ? esc(nm) + " · " : ""}WhatsApp: <b>${esc(ph)}</b><br>Page: ${plink}${place ? `<br>From: <b>${esc(place)}</b>` : ""}</p>${text ? `<p style="margin:0 0 6px;font-size:13px;color:#7a6f66">Message she started with:</p>${quote(text)}` : ""}${btn("https://wa.me/" + dg + "?text=" + encodeURIComponent(`Hi${nm ? " " + nm : ""}! This is Bahe Kurtiz from Jaipur 🌸 You tapped WhatsApp on our website${pt ? " for " + pt : ""} – how can we help?`), "WHATSAPP HER NOW")}<p style="margin:12px 0 0;font-size:12px;color:#7a6f66">She gave this number herself for this question only – please don't add her to broadcast lists without asking.</p>`;
  } else if (kind === "restock") {
    const ph = clean(b.phone, 30), sz = clean(b.size, 20), nm = clean(b.name, 60);
    if (ph.replace(/\D/g, "").length < 7) return J({ ok: false, error: "phone" }, 400);
    subject = `🔔 Restock request – ${pt || slug}${sz ? " · size " + sz : ""}`;
    inner = `${h("A customer wants this back in stock")}<p style="margin:0 0 14px;font-size:14px">${plink}${sz ? ` · size <b>${esc(sz)}</b>` : ""}<br>${nm ? esc(nm) + " · " : ""}WhatsApp: <b>${esc(ph)}</b>${place ? `<br>From: ${esc(place)}` : ""}</p>${btn(`https://wa.me/${ph.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}`, "WHATSAPP THEM")}`;
  } else if (kind === "return_request") {
    const ord = clean(b.order, 30), nm = clean(b.name, 60), ph = clean(b.phone, 30), text = clean(b.text, 1200);
    if (!ord && !ph) return J({ ok: false, error: "missing" }, 400);
    subject = `↩️ Return / exchange request – ${ord || nm}`;
    inner = `${h("New return / exchange request")}<p style="margin:0 0 12px;font-size:14px">Order <b>${esc(ord || "-")}</b><br>${esc(nm)}${ph ? " · " + esc(ph) : ""}</p>${text ? quote(text) : ""}${btn(SITE + "/admin/dashboard/#dash-req", "OPEN DASHBOARD")}`;
  } else return J({ ok: false, error: "kind" }, 400);
  const sent = await mailOwner(env, request, subject, inner, "lead-" + kind).catch(() => false);
  return J({ ok: sent });
}
