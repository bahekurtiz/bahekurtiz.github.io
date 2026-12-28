// Bahe Kurtiz – "Get a quote in 24 hours" form on the international + B2B pages.
// POST /api/quote { name, country, contact (email or WhatsApp), qty, msg, page, website(honeypot) }
//   or (private label / wholesale form) { email, phone, page, website } – both required, country from Cloudflare
// → Gmail to the owner (with a one-tap WhatsApp / email reply button) + a short "we reply within a few hours" email to the buyer
//   when she gave an email (+ Brevo enquiry list, offers only if she asked – she can't tick it here, so never).
// Nothing is published; no price is sent anywhere. Guards: same-site only, honeypot, max 8 per visitor per hour.
import { mailOwner, mailBits, sendMail } from "./help.js";
import { saveLead } from "./subscribe.js";
import { inqTag } from "../_lib/inq.js";
import { checkEmail, checkPhone, domainTakesMail } from "../_lib/contact.js";

const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const clean = (s, n) => String(s || "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n);
const HITS = new Map();
const okMail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

export async function onRequestPost({ request, env }) {
  const host = new URL(request.url).host, from = request.headers.get("origin") || request.headers.get("referer") || "";
  try { if (from && new URL(from).host !== host) return J({ ok: false, error: "origin" }, 403); } catch { return J({ ok: false, error: "origin" }, 403); }
  const ip = request.headers.get("cf-connecting-ip") || "x", now = Date.now(), l = (HITS.get(ip) || []).filter((t) => now - t < 36e5);
  if (l.length >= 8) return J({ ok: false, error: "too_many" }); l.push(now); HITS.set(ip, l);
  let b = {}; try { b = JSON.parse(await request.text()); } catch { return J({ ok: false, error: "bad" }, 400); }
  if (b.website) return J({ ok: true }); // honeypot
  const cc = request.headers.get("cf-ipcountry") || "", seen = (() => { try { return cc && cc !== "XX" && cc !== "T1" ? new Intl.DisplayNames(["en"], { type: "region" }).of(cc) : ""; } catch { return ""; } })();
  const slim = b.phone !== undefined && b.contact === undefined; // private label / wholesale form: only email + mobile (both required)
  let name = clean(b.name, 80), country = clean(b.country, 40), qty = clean(b.qty, 30), email = "", phone = "", digits = "";
  const product = clean(b.product, 120), msg = [clean(b.msg, 1500), product ? "Product: " + product : ""].filter(Boolean).join(" · "), page = clean(b.page, 200).replace(/^https?:\/\/[^/]+/, "");
  if (slim) {
    const ce = checkEmail(clean(b.email, 120)), cp = checkPhone(clean(b.phone, 20), cc === "IN");
    if (ce.err || cp.err) return J({ ok: false, error: ce.err ? "email" : "phone", msg: ce.err || cp.err }, 400);
    if (!(await domainTakesMail(ce.dom))) return J({ ok: false, error: "email", msg: "This email address can't receive mail – please check it." }, 400);
    const e = ce.email; digits = cp.phone.slice(1);
    email = e; phone = "+" + digits; name = name || e.split("@")[0]; country = country || seen || "–"; qty = qty || "not given";
  } else {
    const contact = clean(b.contact, 120); email = okMail(contact) ? contact.toLowerCase() : ""; digits = contact.replace(/\D/g, ""); phone = !email && digits.length >= 7 && digits.length <= 15 ? contact : "";
    if (!name || !country || (!email && !phone) || !qty) return J({ ok: false, error: "missing" }, 400);
  }
  const { esc, btn, quote, TEAL, SITE } = mailBits;
  const b2b = /private-label|manufacturer|wholesale|supplier|import-kurtis/.test(page);
  const subject = slim ? `🏬 Wholesale / private label enquiry (reply in a few hours) – ${phone} · ${email}${seen ? " · " + seen : ""}` : `${b2b ? "🏬" : "🌍"} Quote request (reply in a few hours) – ${name}, ${country} · ${qty}`;
  const waReply = phone ? "https://wa.me/" + digits + "?text=" + encodeURIComponent(slim ? `Hi! This is Bahe Kurtiz from Jaipur 🌸 Thank you for your wholesale / private label enquiry on our website. What would you like to order – styles, quantity and your country?` : `Hi ${name.split(/\s+/)[0]}! This is Bahe Kurtiz from Jaipur 🌸 Thank you for your quote request (${qty}).`) : "";
  const inner = `<h1 style="margin:0 0 10px;font-family:Georgia,serif;font-weight:normal;font-size:22px;color:${TEAL}">New quote request – reply within a few hours</h1>
${slim ? `<p style="margin:0 0 12px;font-size:14px;line-height:1.6">Name: <b>${esc(name)}</b> · Country: <b>${esc(country)}</b> · Qty: <b>${esc(qty)}</b>${product ? `<br>Product: <b>${esc(product)}</b>` : ""}<br>Email: <b>${esc(email)}</b><br>Mobile / WhatsApp: <b>${esc(phone)}</b><br>Connection from: ${esc(seen || "unknown")}<br>Page: <a href="${SITE}${esc(page || "/")}">${esc(page || "/")}</a></p>
${btn(waReply, "REPLY ON WHATSAPP")}${btn("mailto:" + email + "?subject=" + encodeURIComponent("Your wholesale enquiry – Bahe Kurtiz"), "REPLY BY EMAIL")}` : `<p style="margin:0 0 12px;font-size:14px;line-height:1.6"><b>${esc(name)}</b> · ${esc(country)}${seen && seen !== country ? ` <span style="color:#7a6f66">(connection from ${esc(seen)})</span>` : ""}<br>${email ? `Email: <b>${esc(email)}</b>` : `WhatsApp: <b>${esc(phone)}</b>`}<br>Quantity: <b>${esc(qty)}</b><br>Page: <a href="${SITE}${esc(page || "/")}">${esc(page || "/")}</a></p>
${msg ? quote(msg) : ""}${waReply ? btn(waReply, "REPLY ON WHATSAPP") : btn("mailto:" + email + "?subject=" + encodeURIComponent("Your quote request – Bahe Kurtiz"), "REPLY BY EMAIL")}`}
<p style="margin:12px 0 0;font-size:12px;color:#7a6f66">The form promised a reply within a few hours on WhatsApp/email. No price was shown on the form.</p>`;
  const sent = await mailOwner(env, request, subject, inner, [inqTag("quote", cc, page), "quote"], email || undefined).catch(() => false);
  if (email) {
    const ack = `<h1 style="margin:0 0 12px;font-family:Georgia,serif;font-weight:normal;font-size:24px;color:${TEAL}">Thank you${slim ? "" : ", " + esc(name.split(/\s+/)[0])}</h1>
<p style="margin:0 0 12px;font-size:15px;line-height:1.6">We have your ${slim ? "wholesale / private label enquiry" : `quote request (${esc(qty)})`}. Someone from our Jaipur team will reply within a few hours on WhatsApp/email.</p>${msg ? quote(msg) : ""}<p style="margin:0;font-size:13px;color:#7a6f66">Bahe Kurtiz · our own unit in Sanganer, Jaipur</p>`;
    await Promise.all([sendMail(env, email, "We got your quote request – reply within a few hours", ack, "quote-ack").catch(() => false),
      saveLead(env, b2b ? "wholesale" : "enquiry", { email, name: slim ? "" : name, phone: "", country, news: false }).catch(() => false)]);
  }
  return J({ ok: sent });
}
