/* Bahe Kurtiz storefront: menu, bag, gallery, ₹/$ currency, wishlist, reels, checkout */
(() => {
  const BK = window.BK || { base: "/", wa: "", brand: "Bahe Kurtiz" };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LITE = (() => { try { const c = navigator.connection; return !!(c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || ""))); } catch { return false; } })(); // data-saver or slow network
  const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const usd = (n) => "$" + (Math.round(n * 100) % 100 ? (Math.round(n * 100) / 100).toFixed(2) : String(Math.round(n)));
  const isUSD = () => document.documentElement.classList.contains("usd");
  // first-visit country guess: time zone first (catches UAE / Australia / UK browsers set to en-US), then the browser region
  const TZC = { "Asia/Dubai": "AE", "Asia/Muscat": "OM", "Asia/Qatar": "QA", "Asia/Riyadh": "SA", "Asia/Kuwait": "KW", "Asia/Bahrain": "BH", "Europe/London": "GB", "Europe/Dublin": "IE", "Asia/Singapore": "SG", "Pacific/Auckland": "NZ", "Asia/Tokyo": "JP", "Asia/Kathmandu": "NP", "Asia/Hong_Kong": "HK", "Asia/Kuala_Lumpur": "MY", "Asia/Kuching": "MY", "Europe/Paris": "FR", "Europe/Berlin": "DE", "Europe/Rome": "IT", "Europe/Madrid": "ES", "Europe/Amsterdam": "NL", "Europe/Zurich": "CH", "Africa/Johannesburg": "ZA", "Europe/Moscow": "RU", "Europe/Kaliningrad": "RU", "Europe/Samara": "RU", "Europe/Volgograd": "RU", "Asia/Yekaterinburg": "RU", "Asia/Novosibirsk": "RU", "Asia/Krasnoyarsk": "RU", "Asia/Irkutsk": "RU", "Asia/Vladivostok": "RU" };
  const guessCC = () => { let z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
    if (/Calcutta|Kolkata/.test(z)) return "IN";
    const t = TZC[z] || (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Whitehorse|Yellowknife|Iqaluit|Glace_Bay|Goose_Bay|Swift_Current|Dawson_Creek)$/.test(z) ? "CA" : /^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Adak|Sitka|Nome|Menominee|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)|Pacific\/Honolulu)$/.test(z) ? "US" : /^Australia\//.test(z) ? "AU" : "");
    if (t) return t;
    const m = (navigator.language || "").match(/-([A-Z]{2})$/i), r = m ? m[1].toUpperCase() : "";
    if (r && (r !== "IN" || !z)) return r; // en-IN browser outside India keeps USD pricing (matches the head currency script)
    return isUSD() ? "US" : "IN"; };
  const money = (n) => (isUSD() ? usd(n) : inr(n));
  const moneyH = (n) => (isUSD() ? `<span data-usdv="${n}">${usd(n)}</span>` : inr(n));
  const unit = (p) => (isUSD() ? p.price_usd : p.price);
  // ---------- sale prices (Etsy-like): the open sale for this visitor (India ₹ / abroad $, optional countries, start–end on India time) ----------
  const saleNow = () => { try { const d = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10), cc = document.documentElement.getAttribute("data-cc") || "", u = isUSD();
    return (BK.sp || []).find((x) => d >= x.s && d <= x.e && (u ? x.r !== "in" : x.r !== "intl") && (!x.m || x.m.includes(cc))) || null; } catch { return null; } };
  const saleFinal = (v, x) => (isUSD() ? Math.round(v * (100 - x.v)) / 100 : Math.round((v * (100 - x.v)) / 100));
  const saleEnds = (x) => { const d = Math.ceil((Date.parse(x.e + "T23:59:59+05:30") - Date.now()) / 864e5); return d <= 1 ? "Sale ends today" : `Sale ends in ${d} days`; };
  const isEU = () => document.documentElement.hasAttribute("data-eu");
  const salePaint = (root = document) => { const x = saleNow(); if (!x || x.min) return; const u = isUSD(), eu = u && isEU();
    $$(u ? ".price[data-usdv]" : ".price[data-inrv]", root).forEach((el) => { if (el.dataset.sx) return; const v = +(u ? el.dataset.usdv : el.dataset.inrv); if (!v) return; el.dataset.sx = "1"; const f = saleFinal(v, x), b = document.createElement("span"); b.className = "sale-x";
      if (eu) { const lo = +el.dataset.low; if (!lo) return; b.innerHTML = `<b>Sale price: <span data-usdv="${f}">${usd(f)}</span></b> <span class="sale-low">Lowest price in the last 30 days: <span data-usdv="${lo}">${usd(lo)}</span></span>`; } // EU (Omnibus): no "was" or % – only the 30-day low
      else b.innerHTML = `<b class="sale-fin">${u ? `<span data-usdv="${f}">${usd(f)}</span>` : inr(f)}</b> <span class="sale-pct">Extra ${x.v}% off</span> <span class="sale-end">${saleEnds(x)}</span>`;
      el.parentElement.appendChild(b); }); };
  // the bag shows the sale price only when checkout will apply the sale code (no other code chosen, not removed, no referral offer)
  const saleForBag = () => { const x = saleNow(); if (!x) return null; try { const st = sessionStorage.getItem("bk_cpn") || ""; if (sessionStorage.getItem("bk_cpn_off") === "1" || (st && st !== x.c)) return null;
    if (!st && BK.rc) { const r = JSON.parse(localStorage.getItem("bk_ref") || "null"); if (r && Date.now() - r.t < 30 * 864e5 && !localStorage.getItem("bk_bought")) return null; } } catch {} return x; };
  try { if (saleNow()) { salePaint(); if ("MutationObserver" in window) { let st; new MutationObserver(() => { clearTimeout(st); st = setTimeout(() => salePaint(), 80); }).observe(document.body, { childList: true, subtree: true }); } } } catch {}
  const url = (p) => (/^https?:/.test(p) ? p : BK.base + String(p || "").replace(/^\//, ""));
  // ---------- delivery estimate: ONE function for product page, bag and checkout (numbers = BK.ship from settings) ----------
  // today + dispatch (ready 7–10 / custom fit 10–15 working days) + transit (India 3–5 working / international 5–10 business days); Sundays skipped
  const SH = Object.assign({ dMin: 7, dMax: 10, cMin: 10, cMax: 15, inMin: 3, inMax: 5, intlMin: 5, intlMax: 10 }, BK.ship || {});
  const CUSTOM = "Custom Fit", isCustom = (sz) => /^custom fit/i.test(String(sz || "").trim());
  const etaCC = () => { if (!isUSD()) return "IN"; let c = ""; try { c = (JSON.parse(localStorage.getItem("bk_country") || "null") || {}).c || ""; } catch {} if (!c || c === "IN") c = guessCC(); return !c || c === "IN" ? "US" : c; };
  const addWorkD = (n, from, biz) => { const d = from ? new Date(from) : new Date(); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); const w = d.getDay(); if (w !== 0 && !(biz && w === 6)) k++; } return d; }; // dispatch: Mon–Sat; transit abroad: business days Mon–Fri
  const fmtEta = (d) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  function bkEta(custom, proc) {
    const intl = isUSD(), cc = etaCC(), mk = intl ? (BK.mk || {})[cc] : null;
    const d = custom ? [SH.cMin, SH.cMax] : proc && proc.length ? [proc[0], proc[1] || proc[0]] : [SH.dMin, SH.dMax];
    const t = mk && Array.isArray(mk.t) && mk.t.length > 1 ? mk.t : intl ? [SH.intlMin, SH.intlMax] : [SH.inMin, SH.inMax];
    return { intl, cc, d, t, range: `${fmtEta(addWorkD(t[0], addWorkD(d[0]), intl))} – ${fmtEta(addWorkD(t[1], addWorkD(d[1]), intl))}`, name: cc === "IN" ? "India" : (BK.countries || []).find((r) => r[0] === cc)?.[1] || cc };
  }
  const etaHtml = (custom) => { const e = bkEta(custom); return `Order today → est. delivery <b>${e.range}</b>${custom ? " <small>(custom fit)</small>" : ""}`; };
  // event date → { cls: ok|tight|no, last: last safe order day (ok only), best, worst } – keeps 2 days spare (used by product page + guides)
  function evPlan(e, evDate) {
    const dl = (k, from) => addWorkD(e.t[k], addWorkD(e.d[k], from), e.intl);
    const safeBy = new Date(evDate); safeBy.setDate(safeBy.getDate() - 2);
    const best = dl(0), worst = dl(1);
    if (worst <= safeBy) { let last = new Date(); for (let i = 0; i < 180; i++) { const n = new Date(last); n.setDate(n.getDate() + 1); if (dl(1, n) > safeBy) break; last = n; } return { cls: "ok", last, best, worst }; }
    return { cls: best <= safeBy ? "tight" : "no", best, worst };
  }
  const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function paintBagEta() { const custom = bag.some((i) => isCustom(i.size)); $$("[data-cart-eta],[data-co-eta]").forEach((el) => { el.hidden = !bag.length; if (bag.length) el.innerHTML = etaHtml(custom); }); }

  // ---------- Meta Pixel events (only if pixel is on) ----------
  const GA = { ViewContent: "view_item", AddToCart: "add_to_cart", InitiateCheckout: "begin_checkout", Purchase: "purchase", AddToWishlist: "add_to_wishlist", Search: "search", Lead: "generate_lead", CompleteRegistration: "sign_up", Subscribe: "join_group" }, PIN = { ViewContent: "pagevisit", AddToCart: "addtocart", Purchase: "checkout", Search: "search", Lead: "lead", CompleteRegistration: "signup" };
  // shopper's 2-letter country: typed checkout country → chosen country (bk_country) → ₹/$ mode
  const userCC = (u) => { const n = String((u && u.country) || "").trim(); if (n) { if (/^[A-Z]{2}$/i.test(n)) return n.toUpperCase(); if (/^(india|bharat)$/i.test(n)) return "IN"; const r = (BK.countries || []).find((x) => x[1].toLowerCase() === n.toLowerCase()); if (r) return r[0]; }
    try { const k = JSON.parse(localStorage.getItem("bk_country") || "null"); if (k && k.c) return k.c; } catch {} return isUSD() ? "" : "IN"; };
  // every event gets an id; the same id goes to the Pixel (browser) and to /api/capi (server) so Meta counts it once
  const capi = (ev, id, data) => { try { if (!BK.px) return; if (window.BKeu && localStorage.getItem("bk_consent") !== "yes") return; let u = {}; try { u = JSON.parse(localStorage.getItem("bk_user_v1")) || {}; } catch {}
    const c2 = userCC(u), ph0 = String(u.phone || "").replace(/\D/g, ""), ph = ph0 && ph0.length === 10 && c2 === "IN" ? "91" + ph0 : ph0 || undefined;
    const body = JSON.stringify({ event_name: ev, event_id: id, url: location.href, data, fbclid: new URLSearchParams(location.search).get("fbclid") || undefined, user: { em: u.email, ph, fn: u.name, ct: u.city, zp: u.pincode, country: c2 ? c2.toLowerCase() : undefined, id: u.phone } });
    (navigator.sendBeacon && navigator.sendBeacon(url("api/capi"), new Blob([body], { type: "text/plain" }))) || fetch(url("api/capi"), { method: "POST", body, keepalive: true }).catch(() => {}); } catch {} };
  // GA4 item list from bag-style lines [{slug,size,qty}] + catalog
  const gaItems = (cat, lines) => lines.filter((i) => cat.products[i.slug]).map((i) => { const p = cat.products[i.slug]; return { item_id: i.slug, item_name: p.title, item_brand: BK.brand, item_variant: i.size || undefined, price: unit(p) || undefined, quantity: i.qty || 1 }; });
  const track = (ev, data = {}, id, gx) => { id = id || `${ev}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`; capi(ev, id, data); try { window.fbq && window.fbq("track", ev, data, { eventID: id }); } catch {} try { if (window.gtag && GA[ev]) { const gp = { value: data.value, currency: data.currency, items: (data.content_ids || []).map((x) => ({ item_id: x })), ...(gx || {}) }; if (ev === "Purchase") gp.transaction_id = id; window.gtag("event", GA[ev], gp); } } catch {} try { window.pintrk && PIN[ev] && window.pintrk("track", PIN[ev], { value: data.value, currency: data.currency, order_id: id }); } catch {} };
  // WhatsApp order / question link on a product page → Meta "Contact" (Pixel + CAPI, same event id) so WhatsApp buyers from ads are not invisible
  document.addEventListener("click", (e) => { const a = e.target && e.target.closest ? e.target.closest("a.wa-mini, a.wa-order") : null; if (!a) return;
    const slug = document.querySelector("[data-wish]")?.dataset.wish; track("Contact", { content_ids: slug ? [slug] : undefined, content_type: "product", content_category: "whatsapp" }); }, true);

  if (window.BKpv) capi("PageView", window.BKpv, {});
  // ---------- storage (safe) ----------
  const KEY = "bk_bag_v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const save = (b) => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch {} };
  let bag = load();
  // bag link from a reminder email: /checkout/?cart=slug:size:qty,slug:size:qty – fills the bag on any device, then the link is cleaned
  try { const u0 = new URL(location.href), q0 = u0.searchParams.get("cart"); if (q0) { const it = q0.split(",").map((x) => x.split(":")).filter((a) => /^[a-z0-9-]{3,140}$/.test(a[0])).slice(0, 20).map((a) => ({ slug: a[0], size: String(a[1] || "").slice(0, 20), qty: Math.max(1, Math.min(10, parseInt(a[2], 10) || 1)) })); if (it.length) { bag = it; save(bag); } u0.searchParams.delete("cart"); history.replaceState(null, "", u0.pathname + u0.search + u0.hash); } } catch {}

  // ---------- catalog ----------
  let catalogP;
  const catalog = () => (catalogP ||= fetch(url("data/catalog.json"), { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error("catalog " + r.status); return r.json(); }).catch((e) => { catalogP = null; throw e; }));

  // ---------- toast ----------
  const toast = (msg) => { const t = $("[data-toast]"); if (!t) return; t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); };

  // ---------- customers: sign-in + list for future offers (saved to your Google Sheet) ----------
  const UK = "bk_user_v1";
  const getUser = () => { try { return JSON.parse(localStorage.getItem(UK)) || null; } catch { return null; } };
  const setUser = (x) => { try { x ? localStorage.setItem(UK, JSON.stringify(x)) : localStorage.removeItem(UK); } catch {} paintUser(); };
  // Gmail to the owner for enquiries that start on the website (/api/notify). sendBeacon survives the jump to WhatsApp.
  const bkNotify = (d) => { try { const body = JSON.stringify(d); if (!(navigator.sendBeacon && navigator.sendBeacon(BK.base + "api/notify", new Blob([body], { type: "application/json" })))) fetch(BK.base + "api/notify", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {}); } catch {} };
  // inquiry counter (goal: 30–50 international inquiries a day): WhatsApp tap / quote form / email click → /api/inq counts date + type + country (from the server) + page group.
  // No cookie, no id, no personal data; EU visitors only after they accept cookies (same rule as the ad tags). Also a GA4 "inquiry" event where GA runs.
  const inqGroup = () => { const p = location.pathname; return /indian-clothes-online|international-|-usa\/|-uk\/|-canada\/|-australia\/|-uae\/|-singapore\/|-malaysia\//.test(p) && !/private-label|manufacturer|wholesale|supplier|import-kurtis/.test(p) ? "intl" : /private-label|manufacturer|wholesale|supplier|import-kurtis|work-with-us|group-orders/.test(p) ? "b2b" : /^\/(products|shop|collections|occasion|bestsellers)\//.test(p) ? "shop" : "other"; };
  const inq = (t) => { try { if (/^\/admin\//.test(location.pathname)) return; if (window.BKeu && localStorage.getItem("bk_consent") !== "yes") return;
      const k = "bk_inq_" + t + location.pathname, last = Number(sessionStorage.getItem(k) || 0); if (Date.now() - last < 6e4) return; sessionStorage.setItem(k, String(Date.now()));
      const g = inqGroup(), body = JSON.stringify({ t, g }); if (!(navigator.sendBeacon && navigator.sendBeacon(BK.base + "api/inq", new Blob([body], { type: "text/plain" })))) fetch(BK.base + "api/inq", { method: "POST", body, keepalive: true }).catch(() => {});
      if (window.gtag) window.gtag("event", "inquiry", { method: t, page_group: g }); } catch {} };
  window.bkInq = inq;
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest('a[href^="mailto:"]'); if (a) inq("email"); }, true);
  (() => { if (!BK.wa || /^\/admin\//.test(location.pathname)) return; // a tap on any WhatsApp button to the shop's own number → one email per page per 10 minutes
    const mine = (u) => { try { const x = new URL(String(u), location.href); return ((x.hostname === "wa.me" && x.pathname.replace(/\D/g, "") === BK.wa) || (/whatsapp\.com$/.test(x.hostname) && String(x.searchParams.get("phone") || "").replace(/\D/g, "") === BK.wa)) ? x : null; } catch { return null; } };
    const tell = (x) => { try { const k = "bk_wa_" + location.pathname, t = Number(sessionStorage.getItem(k) || 0); if (Date.now() - t < 6e5) return; sessionStorage.setItem(k, String(Date.now())); } catch {}
      const pe = /\/products\/[^/]+\/?$/.test(location.pathname) ? document.querySelector("[data-product]") : null; bkNotify({ kind: "whatsapp", page: location.pathname, product: (pe && pe.dataset.product) || "", text: (x.searchParams.get("text") || "").slice(0, 600) }); };
    document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[href]"); const x = a && mine(a.href); if (x) { tell(x); inq("whatsapp"); } }, true);
    const wo = window.open; window.open = function (u, ...r) { const x = mine(u); if (x) { tell(x); inq("whatsapp"); } return wo.call(window, u, ...r); };
  })();
  const sendSheet = (data) => { try { if (data && data.type === "paid") localStorage.setItem("bk_bought", "1"); if (data && /^(signup|google|follow)$/.test(data.type) && data.email) localStorage.setItem("bk_vip", "1"); } catch {} const noSub = !!(data && data._noSub); if (data) delete data._noSub; try { if (!noSub && data && data.email && /^(signup|google|follow|checkout_started|paid)$/.test(data.type)) fetch("/api/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type: data.type, email: data.email, name: data.name || "", consent: data.consent || "", source: data.source || undefined, ...(data.type === "checkout_started" ? { cart: bag.slice(0, 20).map((i) => ({ s: i.slug, z: i.size || "", q: i.qty || 1 })), cur: document.documentElement.classList.contains("usd") ? "USD" : "INR" } : {}) }), keepalive: true }).catch(() => {}); } catch {} try { if (data && data.type === "checkout_started" && BK.oapi && !sessionStorage.getItem("bk_ab")) { sessionStorage.setItem("bk_ab", "1"); fetch(BK.oapi, { method: "POST", mode: "no-cors", headers: { "content-type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "abandoned", stage: "checkout started", name: data.name || "", email: data.email || "", phone: data.phone || "", country: data.country || "" }), keepalive: true }).catch(() => {}); } } catch {} if (!BK.sheet) return; try { fetch(BK.sheet, { method: "POST", mode: "no-cors", headers: { "content-type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ...data, page: location.pathname, ts: new Date().toISOString(), currency: data.currency || (document.documentElement.classList.contains("usd") ? "USD" : "INR"), device: /Mobi/i.test(navigator.userAgent) ? "mobile" : "desktop" }) }).catch(() => {}); } catch {} };
  function saveCustomer(f, type, extra = {}) {
    const coc = document.querySelector("[data-co-consent]"); const consent = coc ? coc.checked : !!getUser()?.consent;
    const u0 = getUser() || {};
    setUser({ ...u0, name: f.name || u0.name, phone: f.phone || u0.phone, email: f.email || u0.email, city: f.city || u0.city, state: f.state || u0.state, pincode: f.pincode || u0.pincode, address: f.address || u0.address, country: f.country || u0.country || "", consent });
    sendSheet({ type, name: f.name, phone: f.phone, email: f.email || "", city: f.city || "", state: f.state || "", country: f.country || "India", pincode: f.pincode || "", address: type === "order" || type === "paid" ? String(f.address || "").slice(0, 300) : "", consent: consent ? "yes" : "no", ref: refText().replace(/\n?Referred by: /, ""), via: [aiText().replace(/\n?Found us via: /, ""), srcText()].filter(Boolean).join(" | "), gift: f.gift_to ? "yes" : "", ...extra });
  }
  function paintUser() { const u0 = getUser(); document.querySelectorAll("[data-acct-dot]").forEach((d) => (d.hidden = !u0)); }

  const giftText = (f) => (f.gift_to || f.gift_msg ? `\n\n🎁 GIFT${f.gift_to ? "\nFor: " + f.gift_to : ""}${f.gift_msg ? "\nCard message: " + f.gift_msg : ""}${f.gift_hide === "yes" ? "\nDo NOT put price/invoice in the parcel" : ""}` : "");
  const gcText = () => { try { const g = localStorage.getItem("bk_gc"); return g ? `\nGift card: ${g}` : ""; } catch { return ""; } };
  const evText = () => { try { const v = localStorage.getItem("bk_event"), td = new Date(); const tday = `${td.getFullYear()}-${String(td.getMonth() + 1).padStart(2, "0")}-${String(td.getDate()).padStart(2, "0")}`; return v && /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= tday ? `\nEvent date (buyer): ${v} – please confirm` : ""; } catch { return ""; } }; // from the product-page event check
  const heardText = () => { const v = document.querySelector("[data-co-form] [name=heard]")?.value; return v ? `\nHeard about us: ${v}` : ""; };
  const refText = () => { try { const r = JSON.parse(localStorage.getItem("bk_ref") || "null"); return r && Date.now() - r.t < 30 * 864e5 ? `\nReferred by: ${r.code}` : ""; } catch { return ""; } };
  try { const src = (new URLSearchParams(location.search).get("utm_source") || "") + " " + (document.referrer || ""); const m = src.match(/chatgpt|openai|perplexity|gemini|copilot|claude|bard/i); if (m) localStorage.setItem("bk_ai", JSON.stringify({ src: m[0].toLowerCase(), t: Date.now() })); } catch {}
  try { const q = new URLSearchParams(location.search), s = q.get("utm_source"); if (s && !/whatsapp/i.test(q.get("utm_medium") || "") ) localStorage.setItem("bk_src", JSON.stringify({ s: [s, q.get("utm_medium"), q.get("utm_campaign")].filter(Boolean).join(" / ").slice(0, 80), t: Date.now() })); } catch {}
  const srcText = () => { try { const a = JSON.parse(localStorage.getItem("bk_src") || "null"); return a && Date.now() - a.t < 30 * 864e5 ? a.s : ""; } catch { return ""; } };
  const aiText = () => { try { const a = JSON.parse(localStorage.getItem("bk_ai") || "null"); return a && Date.now() - a.t < 30 * 864e5 ? `\nFound us via: ${a.src}` : ""; } catch { return ""; } };
  try { const rc = new URLSearchParams(location.search).get("ref"); if (rc && /^[A-Za-z0-9-]{3,20}$/.test(rc)) { const old = JSON.parse(localStorage.getItem("bk_ref") || "null"); if (!(old && Date.now() - old.t < 30 * 864e5)) localStorage.setItem("bk_ref", JSON.stringify({ code: rc, t: Date.now() })); } } catch {}

  // ---------- overlay helpers ----------
  const scrim = $("[data-scrim]");
  const lock = (on) => { document.documentElement.classList.toggle("locked", on); if (scrim) scrim.hidden = !on; };
  const unlockIfFree = () => { if (!$("#mnav.open, #cart.open") && !document.querySelector("dialog[open]")) document.documentElement.classList.remove("locked"); };
  let _ret = null;
  const setInert = (el, off) => { if (el) { el.inert = off; } };
  const nav = $("#mnav"), drawer = $("#cart");
  const closeAll = () => { const was = nav?.classList.contains("open") || drawer?.classList.contains("open"); nav?.classList.remove("open"); nav?.setAttribute("aria-hidden", "true"); setInert(nav, true); drawer?.classList.remove("open"); drawer?.setAttribute("aria-hidden", "true"); setInert(drawer, true); $("[data-open-menu]")?.setAttribute("aria-expanded", "false"); lock(false); if (was && _ret?.focus) { _ret.focus(); _ret = null; } };
  setInert(nav, true); setInert(drawer, true);
  $$("[data-open-menu]").forEach((b) => b.addEventListener("click", () => { _ret = b; nav.classList.add("open"); nav.setAttribute("aria-hidden", "false"); setInert(nav, false); b.setAttribute("aria-expanded", "true"); lock(true); $("[data-close-menu]", nav)?.focus(); }));
  $$("[data-close-menu]").forEach((b) => b.addEventListener("click", closeAll));
  $$("[data-open-cart]").forEach((b) => b.addEventListener("click", () => openCart()));
  $$("[data-close-cart]").forEach((b) => b.addEventListener("click", closeAll));
  scrim?.addEventListener("click", closeAll);
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeAll());
  function openCart() { _ret = document.activeElement; drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); setInert(drawer, false); lock(true); renderCart().catch(() => {}); $("[data-close-cart]", drawer)?.focus(); }

  // ---------- bag ----------
  const count = () => bag.reduce((s, i) => s + i.qty, 0);
  function setBag(b) { bag = b.filter((i) => i.qty > 0); save(bag); updateCount(); renderCart(); if ($("[data-checkout]")) renderCheckout(); }
  function updateCount() { $$("[data-bag-count]").forEach((el) => { const c = count(); el.textContent = c; el.hidden = !c; }); }
  function addItem(slug, size, qty = 1) {
    const b = [...bag]; const f = b.find((i) => i.slug === slug && i.size === size);
    if (f) f.qty = Math.min(10, f.qty + qty); else b.push({ slug, size, qty });
    setBag(b);
    const pr = Number($("[data-product]")?.dataset.price) || undefined;
    const prU = Number($("[data-product]")?.dataset.usd) || undefined;
    const pv0 = isUSD() ? prU : pr;
    track("AddToCart", { content_ids: [slug], content_type: "product", value: pv0, currency: isUSD() ? "USD" : "INR" }, undefined, { value: pv0 ? pv0 * qty : undefined, items: [{ item_id: slug, item_name: $("h1")?.textContent?.trim() || slug, item_brand: BK.brand, item_variant: size || undefined, price: pv0, quantity: qty }] });
  }
  async function renderCart() {
    const box = $("[data-cart-items]"); if (!box) return;
    if (!bag.length) { const sb = $("[data-ship-bar]"); if (sb) sb.hidden = true; box.innerHTML = `<p class="empty">Your bag is empty.<br><a class="link" href="${url("shop/")}">Start shopping →</a></p>`; $("[data-cart-foot]").hidden = true; return; }
    let cat; try { cat = await catalog(); } catch { box.innerHTML = `<p class="empty">Could not load your bag. Check your internet and try again.</p>`; return; }
    let sub = 0;
    const items = bag.filter((i) => cat.products[i.slug]); const sx = saleForBag(), sxEU = isUSD() && isEU();
    box.innerHTML = items.map((i, n) => { const p = cat.products[i.slug]; const pr = unit(p); sub += (pr || 0) * i.qty;
      return `<div class="line"><img src="${esc(url(p.thumb || p.image))}" alt="${esc(p.title)}" width="64" height="96" decoding="async"><div><a href="${url(p.url)}">${esc(p.title)}</a><small>${isCustom(i.size) ? "Custom Fit – made to your measurements (no change-of-mind returns)" : i.size ? "Size " + esc(i.size) : ""}</small>${pr == null ? `<small class="warn">${isUSD() ? "Ships within India only" : "Price on request"}</small>` : ""}
      <div class="qty"><button data-q="${n}" data-d="-1" aria-label="Less">−</button><span>${i.qty}</span><button data-q="${n}" data-d="1" aria-label="More">+</button><button class="rm" data-rm="${n}">Remove</button></div></div><strong>${pr == null ? "–" : sx ? `${sxEU ? "" : `<s class="mrp">${moneyH(pr * i.qty)}</s> `}${moneyH(saleFinal(pr, sx) * i.qty)}` : moneyH(pr * i.qty)}</strong></div>`; }).join("");
    const sxOk = sx && !(sx.min && sub < sx.min), sxSub = sxOk ? Math.max(0, Math.round((sub - (isUSD() ? Math.round(sub * sx.v) / 100 : Math.round((sub * sx.v) / 100))) * 100) / 100) : sub; // same maths as checkout
    $("[data-cart-subtotal]").innerHTML = moneyH(sxSub) + (sxOk ? `<small class="sale-note">${esc(sx.n)}: extra ${sx.v}% off – applied at checkout</small>` : ""); $("[data-cart-foot]").hidden = false; try { cartPerks(); } catch {}
    const lim = isUSD() ? cat.settings.intl_free_shipping_above_usd : cat.settings.free_shipping_above, bar = $("[data-ship-bar]");
    if (bar) { bar.hidden = !lim; if (lim) { const left = lim - sub; $("[data-ship-text]").innerHTML = left > 0 ? `Add <strong>${money(left)}</strong> more for <strong>FREE shipping</strong>` : `You have unlocked <strong>FREE shipping</strong>`; $("[data-ship-fill]").style.width = Math.min(100, (sub / lim) * 100) + "%"; } }
    $$("[data-q]", box).forEach((b) => b.onclick = () => { const b2 = [...items]; b2[b.dataset.q].qty = Math.max(0, Math.min(10, b2[b.dataset.q].qty + +b.dataset.d)); setBag(b2); });
    $$("[data-rm]", box).forEach((b) => b.onclick = () => { const b2 = [...items]; b2.splice(+b.dataset.rm, 1); setBag(b2); });
  }
  updateCount();

  // ---------- product page ----------
  const prod = $("[data-product]");
  if (prod) {
    const slug = prod.dataset.product; let size = "";
    const shadeBtns = $$(".shade", prod); let shade = shadeBtns[0]?.dataset.shade || "";
    shadeBtns.forEach((b) => b.addEventListener("click", () => { shade = b.dataset.shade; shadeBtns.forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); const n = $("[data-shade-name]", prod); if (n) n.textContent = shade; if (b.dataset.go) { const t = $(`.thumb[data-go="${b.dataset.go}"]`) || $$("[data-dots] button")[+b.dataset.go]; if (t) t.click(); } }));
    const fullSize = () => (shadeBtns.length && shade && (shade !== shadeBtns[0].dataset.shade || $("[data-always]", prod)) ? `${size} · ${shade}` : size);
    const sizes = $$(".size", prod); let wantCustom = false;
    const pick = (b) => { size = b ? b.dataset.size : ""; sizes.forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); const e = $("[data-size-error]"); if (e && b) { e.hidden = true; const t = $("[data-toast]"); if (t && t.textContent === "Please select a size") t.classList.remove("show"); } if (b && !isCustom(size) && /Custom Fit/.test(fitNote?.innerHTML || "")) paintFit(false); document.dispatchEvent(new CustomEvent("bk:size", { detail: size })); };
    sizes.forEach((b) => b.addEventListener("click", () => { if (b.dataset.out) { openNotify(slug, b.dataset.size); return; }
      if (isCustom(b.dataset.size) && !(getFit() || {}).bust) { wantCustom = true; openFit(); return; } pick(b); if (isCustom(b.dataset.size)) paintCustom(); }));
    // ---------- Mera Size: remembered fit -> suggested size (on this phone only) ----------
    const ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL"], INTL = { XS: "US 2 · UK 6 · EU 34", S: "US 4 · UK 8 · EU 36", M: "US 6–8 · UK 10–12 · EU 38–40", L: "US 10 · UK 14 · EU 42", XL: "US 12 · UK 16 · EU 44", XXL: "US 14 · UK 18 · EU 46", "3XL": "US 16 · UK 20 · EU 48", "4XL": "US 18 · UK 22 · EU 50", "5XL": "US 20 · UK 24 · EU 52" };
    const fitNote = $("[data-fit-note]"), chart = (() => { try { return JSON.parse(prod.dataset.chart || "[]"); } catch { return []; } })(), pfit = prod.dataset.fit || "";
    const getFit = () => { try { return JSON.parse(localStorage.getItem("bk_fit") || "null"); } catch { return null; } };
    const recSize = (f) => { if (!f) return ""; const avail = sizes.map((b) => b.dataset.size.toUpperCase()); let r = "";
      const adj = (f.pref === "Snug" ? -1 : f.pref === "Loose" ? 2 : 0) + (/fitted/i.test(pfit) && f.pref !== "Snug" ? 1 : 0);
      if (f.bust) { const tb = +f.bust + adj, tw = f.waist ? +f.waist + adj : 0, th = f.hip ? +f.hip + adj : 0; r = (chart.find((c) => c[1] >= tb && (!tw || !c[2] || c[2] >= tw) && (!th || !c[3] || c[3] >= th)) || chart[chart.length - 1] || [""])[0]; }
      else if (f.usual) { const i = ORDER.indexOf(f.usual) + (f.pref === "Loose" ? 1 : 0) + (/fitted/i.test(pfit) && f.pref !== "Snug" ? 1 : 0); r = ORDER[Math.min(ORDER.length - 1, Math.max(0, i))]; }
      r = String(r).toUpperCase(); if (avail.includes(r)) return r; const up = ORDER.slice(ORDER.indexOf(r)).find((s) => avail.includes(s)); return up || ""; };
    const waFit = (f) => { if (!BK.wa) return ""; const t = `Hi Bahe Kurtiz! I'd like a custom fit for "${document.querySelector("h1")?.textContent?.trim() || "this outfit"}".${f && f.bust ? ` My measurements (inches): bust ${f.bust}${f.waist ? ", waist " + f.waist : ""}${f.hip ? ", hip " + f.hip : ""}${f.height ? ", height " + f.height : ""}.` : ""} ${location.href}`; return `https://wa.me/${String(BK.wa).replace(/\D/g, "").replace(/^(?!91)(\d{10})$/, "91$1")}?text=${encodeURIComponent(t)}`; };
    const paintCustom = () => { if (!fitNote) return; const f = getFit() || {}; fitNote.hidden = false; fitNote.innerHTML = `<b>Custom Fit</b> – stitched to your measurements${f.bust ? ` (bust ${f.bust}"${f.waist ? ", waist " + f.waist + '"' : ""}${f.hip ? ", hip " + f.hip + '"' : ""})` : ""} · dispatched in ${SH.cMin}–${SH.cMax} working days · <button type="button" class="link" data-fit-open>Edit measurements</button><br><small>Made only for you, so no change-of-mind returns – if we stitch it wrong, we remake it free.</small>`; $("[data-fit-open]", fitNote)?.addEventListener("click", openFit); };
    const intlLine = (s) => (document.documentElement.classList.contains("usd") && INTL[s] ? ` <small class="muted">(${s} ≈ ${INTL[s]})</small>` : "");
    const tooBig = (f) => !!(f && f.bust && chart.length && +f.bust > +chart[chart.length - 1][1]);
    const paintFit = (auto) => { if (!fitNote) return; const f = getFit(); if (tooBig(f)) { fitNote.hidden = false; fitNote.innerHTML = `Your measurements are above our largest size for this style (${chart[chart.length - 1][0]}). Custom fit is available up to 3XL (4XL in our linen & velvet styles) – please <a class="link" href="${waFit(f)}" target="_blank" rel="noopener">message us on WhatsApp</a> before ordering.`; return; } const r = recSize(f); if (!f || !r) { fitNote.hidden = !size; fitNote.innerHTML = size ? intlLine(size.toUpperCase()) : ""; return; }
      const btn = sizes.find((b) => b.dataset.size.toUpperCase() === r); fitNote.hidden = false;
      if (btn?.dataset.out) fitNote.innerHTML = `Your size <b>${r}</b> is sold out right now. <button type="button" class="link" data-fit-notify>Notify me</button> · <a class="link" href="${waFit(getFit())}" target="_blank" rel="noopener">Get it custom-made</a>`;
      else { fitNote.innerHTML = `<span>Your size:</span> <b>${r}</b>${/relaxed/i.test(pfit) ? " <span>(relaxed fit)</span>" : ""}<span>${intlLine(r)}</span> · <button type="button" class="link" data-fit-open>Change</button>${BK.wa ? ` · <a class="link" href="${waFit(getFit())}" target="_blank" rel="noopener">Or stitch it to my exact measurements</a>` : ""}`; if (auto && btn && !size) btn.click(); }
      $("[data-fit-notify]", fitNote)?.addEventListener("click", () => openNotify(slug, btn.dataset.size)); $("[data-fit-open]", fitNote)?.addEventListener("click", openFit); };
    function openFit() {
      let d = $("[data-fit-dlg]"); const f = getFit() || {};
      if (!d) { d = document.createElement("dialog"); d.className = "fit-dlg"; d.dataset.fitDlg = ""; document.body.appendChild(d); }
      d.innerHTML = `<form method="dialog" class="fit-form"><p class="eyebrow">Fit finder</p><h2>Find your perfect size</h2><p class="muted small">Takes 20 seconds. Saved on this device only – every product will then show your size.</p>
        <div class="fit-unit"><label><input type="radio" name="unit" value="in"${f.unit !== "cm" ? " checked" : ""}><span>Inches</span></label><label><input type="radio" name="unit" value="cm"${f.unit === "cm" ? " checked" : ""}><span>cm</span></label></div>
        <div class="fit-meas"><label>Bust<input name="bust" type="number" min="20" max="160" step="0.5" inputmode="decimal" value="${f.bust ? (f.unit === "cm" ? Math.round(f.bust * 2.54) : f.bust) : ""}" placeholder="e.g. 36"></label><label>Waist<input name="waist" type="number" min="18" max="150" step="0.5" inputmode="decimal" value="${f.waist ? (f.unit === "cm" ? Math.round(f.waist * 2.54) : f.waist) : ""}" placeholder="e.g. 30"></label><label>Hip<input name="hip" type="number" min="20" max="160" step="0.5" inputmode="decimal" value="${f.hip ? (f.unit === "cm" ? Math.round(f.hip * 2.54) : f.hip) : ""}" placeholder="e.g. 38"></label><label>Height<input name="height" type="text" maxlength="12" value="${f.height || ""}" placeholder="e.g. 5'4&quot;"></label></div>
        <p class="label">Don't know your measurements? Pick your usual size</p><div class="fit-chips">${ORDER.slice(1, 8).map((s) => `<label><input type="radio" name="usual" value="${s}"${f.usual === s ? " checked" : ""}><span>${s}</span></label>`).join("")}</div>
        <p class="label">How do you like it to fit?</p><div class="fit-chips">${["Snug", "Regular", "Loose"].map((s) => `<label><input type="radio" name="pref" value="${s}"${(f.pref || "Regular") === s ? " checked" : ""}><span>${s === "Snug" ? "Fitted" : s === "Loose" ? "Relaxed" : "Regular"}</span></label>`).join("")}</div>
        <p class="fit-tip">✂️ Between sizes? We can stitch it to your exact measurements at no extra cost.</p>
        <div class="fit-b"><button class="btn" value="save">Show my size</button><button class="btn btn-ghost" value="cancel" formnovalidate>Cancel</button></div></form>`;
      d.onclose = () => { if (d.returnValue !== "save") { wantCustom = false; return; } const fd = new FormData($("form", d)); const k = fd.get("unit") === "cm" ? 1 / 2.54 : 1; const m = (x) => { const v = +fd.get(x) || 0; return v ? Math.round(v * k * 2) / 2 : 0; };
        const nf = { usual: fd.get("usual") || "", bust: m("bust"), waist: m("waist"), hip: m("hip"), height: String(fd.get("height") || "").trim(), unit: fd.get("unit") || "in", pref: fd.get("pref") || "Regular" };
        if (wantCustom && !nf.bust) { toast("Enter your bust (and waist / hip) for Custom Fit"); wantCustom = false; return; }
        if (!nf.usual && !nf.bust) { toast("Enter your bust or pick your usual size"); return; } try { localStorage.setItem("bk_fit", JSON.stringify(nf)); } catch {}
        if (wantCustom || isCustom(size)) { wantCustom = false; pick(sizes.find((x) => isCustom(x.dataset.size))); paintCustom(); toast("Measurements saved – we will stitch it to your size"); return; } size = ""; sizes.forEach((x) => x.classList.remove("on")); paintFit(true); const r = recSize(nf); if (r) toast(`Your size: ${r}`); };
      d.showModal();
    }
    $$("[data-fit-open]", prod).forEach((b) => b.addEventListener("click", openFit));
    sizes.forEach((b) => b.addEventListener("click", () => { if (!getFit() && fitNote && !isCustom(b.dataset.size)) { fitNote.hidden = !intlLine(b.dataset.size.toUpperCase()); fitNote.innerHTML = intlLine(b.dataset.size.toUpperCase()); } }));
    paintFit(true);
    const need = () => { if (sizes.length && !size) { const e = $("[data-size-error]"); if (e) e.hidden = false; $(".sizes")?.scrollIntoView({ behavior: "smooth", block: "center" }); toast("Please select a size"); return false; } return true; };
    $$("[data-add]").forEach((b) => b.addEventListener("click", () => { if (!need()) return; addItem(slug, fullSize()); openCart(); }));
    $$("[data-buy]").forEach((b) => b.addEventListener("click", () => { if (!need()) return; if (!bag.some((i) => i.slug === slug && i.size === fullSize())) addItem(slug, fullSize()); location.href = url("checkout/"); }));
    // gallery: swipe on mobile, dots + thumbs
    const slides = $("[data-slides]"), dots = $$("[data-dots] button"), thumbs = $$(".thumb");
    const rtl = () => document.documentElement.dir === "rtl"; // RTL (Arabic): scrollLeft runs negative
    const go = (i) => slides.scrollTo({ left: (rtl() ? -1 : 1) * slides.clientWidth * i, behavior: "smooth" });
    dots.forEach((d, i) => d.addEventListener("click", () => go(i)));
    thumbs.forEach((t) => t.addEventListener("click", () => go(+t.dataset.go)));
    // gallery photos 2+ load only when they come near view (a swipe carousel otherwise downloads every photo at once)
    const galImgs = slides ? [...slides.querySelectorAll("img[data-gal][data-src]")] : [];
    const galLoad = (im) => { if (!im.dataset.src) return; if (im.dataset.srcset) { im.srcset = im.dataset.srcset; im.removeAttribute("data-srcset"); } im.src = im.dataset.src; im.removeAttribute("data-src"); };
    // preload the gallery one photo at a time, in order: photo 2 starts when photo 1 has arrived, then 3, and so on,
    // so on a slow phone the next photo is ready before the swipe and the bandwidth is never split
    { const queue = LITE ? [] : galImgs.slice(0, 1); let busy = false; // only the next photo; the rest load when swiped into view
      const step = () => { if (busy) return; const im = queue.find((x) => x.dataset.src); if (!im) return; busy = true;
        const done = () => { busy = false; setTimeout(step, 0); }; im.addEventListener("load", done, { once: true }); im.addEventListener("error", done, { once: true }); galLoad(im); };
      const first = slides?.querySelector("img:not([data-src])");
      if (!first || (first.complete && first.naturalWidth)) step(); else { first.addEventListener("load", step, { once: true }); first.addEventListener("error", step, { once: true }); setTimeout(step, 3000); } }
    if (galImgs.length) { if ("IntersectionObserver" in window) { const sc = getComputedStyle(slides).overflowX !== "visible"; const gio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { galLoad(e.target); gio.unobserve(e.target); } }), { root: sc ? slides : null, rootMargin: sc ? "0px 50% 0px 50%" : "300px 0px" }); galImgs.forEach((im) => gio.observe(im)); } else galImgs.forEach(galLoad); }
    slides?.addEventListener("scroll", () => { const i = Math.round(Math.abs(slides.scrollLeft) / slides.clientWidth); dots.forEach((d, k) => d.classList.toggle("on", k === i)); thumbs.forEach((t, k) => t.classList.toggle("on", k === i)); }, { passive: true });
    // sticky bar when main buttons scroll out of view
    const sticky = $("[data-sticky]"), main = $(".buy-row");
    if (sticky && main && "IntersectionObserver" in window) new IntersectionObserver(([e]) => { const on = !e.isIntersecting; /* also while the main buttons are still below the first screen (phones) */ sticky.classList.toggle("show", on); document.body.classList.toggle("sticky-on", on); }).observe(main);
  }

  // ---------- listing sort ----------
  const sort = $("[data-sort]"), grid = $("[data-grid]");
  sort?.addEventListener("change", () => {
    const cards = $$(".card", grid); const v = sort.value; const pr = (c) => { const v = isUSD() ? c.dataset.usd : c.dataset.price; return v === "" || v == null ? Infinity : +v; };
    cards.sort((a, b) => v === "low" ? pr(a) - pr(b) : v === "high" ? (pr(b) === Infinity ? -1 : pr(a) === Infinity ? 1 : pr(b) - pr(a)) : +a.dataset.i - +b.dataset.i).forEach((c) => grid.appendChild(c));
  });

  // ---------- checkout (online payment via Razorpay; WhatsApp/UPI as fallback; no COD) ----------
  const co = $("[data-checkout]");
  let method = "", online = false;
  // coupons (validated again on the payment server for online payments)
  let coupon = (() => { try { return sessionStorage.getItem("bk_cpn") || ""; } catch { return ""; } })();
  let refAuto = false; // referral: friend's first-order discount, only via a referral link (30 days) and only before their first order on this device
  if (!coupon && BK.rc) { try { const r = JSON.parse(localStorage.getItem("bk_ref") || "null"); if (r && Date.now() - r.t < 30 * 864e5 && !localStorage.getItem("bk_bought")) { coupon = BK.rc; refAuto = true; } } catch {} }
  // international welcome offer: applied automatically on the first order (shoppers abroad should never have to hunt for the code); removable in the coupon box
  // an open sale (abroad) is applied for everyone; otherwise the first-order welcome offer. One code per order. Removable in the coupon box.
  let welcomeAuto = false, saleAuto = null; try { const d = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10); const cc0 = document.documentElement.getAttribute("data-cc") || ""; saleAuto = saleNow() || (isUSD() ? (BK.sl || []).find((x) => d >= x.s && d <= x.e && (!x.m || x.m.includes(cc0))) || null : null);
    if (!coupon && sessionStorage.getItem("bk_cpn_off") !== "1") { if (saleAuto) coupon = saleAuto.c; else if (BK.wc && isUSD() && !localStorage.getItem("bk_bought")) { coupon = BK.wc; welcomeAuto = true; } } } catch {}
  const istToday = () => new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10);
  const findCoupon = (cat, code, sub) => { const c = (cat.settings.coupons || []).find((x) => x.c === String(code || "").trim().toUpperCase()); if (!c) return [null, "This code is not valid."];
    if ((c.m === "in" && isUSD()) || (c.m === "intl" && !isUSD())) return [null, isUSD() ? "This code is for India orders." : "This code is for international orders."];
    const d = istToday(); if ((c.s && d < c.s) || (c.e && d > c.e)) return [null, "This code is not active right now."];
    if (c.min && sub < c.min) return [null, `Add ${isUSD() ? usd(c.min - sub) : inr(c.min - sub)} more to use this code.`]; return [c, ""]; };
  function totals(cat, m) {
    const t0 = totals0(cat, m); if (!coupon) return t0;
    const [c] = findCoupon(cat, coupon, t0.sub); if (!c) return t0;
    const off = c.k === "Free shipping" ? 0 : c.k === "Percent" ? (isUSD() ? Math.round(t0.sub * c.v) / 100 : Math.round(t0.sub * c.v / 100)) : Math.min(c.v, t0.sub);
    const shipping = c.k === "Free shipping" ? 0 : t0.shipping;
    const total = Math.max(0, Math.round((t0.sub - t0.discount - off + shipping) * 100) / 100);
    return { ...t0, coupon: c.c, couponOff: off + (c.k === "Free shipping" ? t0.shipping : 0), shipping, total };
  }
  function totals0(cat, m) {
    const s = cat.settings; let sub = 0;
    if (isUSD()) {
      for (const i of bag) { const p = cat.products[i.slug]; if (p && p.price_usd) sub += p.price_usd * i.qty; }
      const shipping = s.intl_free_shipping_above_usd && sub >= s.intl_free_shipping_above_usd ? 0 : (s.intl_shipping_charge_usd || 0);
      return { sub, discount: 0, shipping, total: Math.round((sub + shipping) * 100) / 100 };
    }
    for (const i of bag) { const p = cat.products[i.slug]; if (p && p.price) sub += p.price * i.qty; }
    const prepaid = m === "online" || m === "upi";
    const discount = prepaid && s.prepaid_discount_percent ? Math.round(sub * s.prepaid_discount_percent / 100) : 0;
    const shipping = s.free_shipping_above && sub >= s.free_shipping_above ? 0 : (s.shipping_charge || 0);
    return { sub, discount, shipping, total: sub - discount + shipping };
  }
  async function renderCheckout() {
    const cat = await catalog();
    const skipped = isUSD() ? bag.filter((i) => cat.products[i.slug] && !cat.products[i.slug].price_usd) : [];
    bag = bag.filter((i) => cat.products[i.slug] && unit(cat.products[i.slug]));
    const itemsBox = $("[data-co-items]");
    if (!bag.length) { co.innerHTML = `<h1>Checkout</h1><p class="empty">${skipped.length ? "The styles in your bag ship within India only. " : ""}Your bag is empty. <a class="link" href="${url("shop/")}">Shop the collection →</a></p>`; return; }
    itemsBox.innerHTML = (skipped.length ? `<p class="warn">${skipped.length} style(s) in your bag ship within India only and are not included.</p>` : "") + bag.map((i, n) => { const p = cat.products[i.slug]; return `<div class="line"><img src="${esc(url(p.thumb || p.image))}" alt="${esc(p.title)}" width="64" height="96" decoding="async"><div><span>${esc(p.title)}</span><small>${isCustom(i.size) ? "Custom Fit – made to your measurements (no change-of-mind returns)" : i.size ? "Size " + esc(i.size) : ""}</small><div class="qty"><button type="button" data-cq="${n}" data-cd="-1" aria-label="Less">−</button><span>${i.qty}</span><button type="button" data-cq="${n}" data-cd="1" aria-label="More">+</button><button type="button" class="rm" data-crm="${n}">Remove</button></div></div><strong>${moneyH(unit(p) * i.qty)}</strong></div>`; }).join("");
    $$("[data-cq]", itemsBox).forEach((b) => b.onclick = () => { const b2 = bag.map((x) => ({ ...x })), it = b2[+b.dataset.cq]; it.qty = Math.max(0, Math.min(10, it.qty + +b.dataset.cd)); setBag(b2); });
    $$("[data-crm]", itemsBox).forEach((b) => b.onclick = () => { const b2 = bag.map((x) => ({ ...x })); b2.splice(+b.dataset.crm, 1); setBag(b2); });
    const t = totals(cat, method);
    $("[data-co-totals]").innerHTML = `<div class="row"><span>Subtotal</span><span>${moneyH(t.sub)}</span></div>
      ${t.discount ? `<div class="row save"><span>Online payment discount</span><span>−${moneyH(t.discount)}</span></div>` : ""}${t.coupon ? `<div class="row save"><span>Coupon ${esc(t.coupon)}</span><span>−${moneyH(t.couponOff)}</span></div>` : ""}
      <div class="row"><span>${isUSD() ? "International shipping" : "Shipping"}</span><span>${t.shipping ? moneyH(t.shipping) : "Free"}</span></div>${isUSD() ? `<div class="row"><span>Import duties/VAT</span><span>Paid by you on delivery</span></div>` : ""}
      <div class="row total"><span>Total</span><span>${isUSD() ? moneyH(t.total) : money(t.total)}</span></div>${isUSD() ? `<div class="row co-charge"><span>You pay (PayPal / card)</span><span><b>US${usd(t.total)}</b></span></div>` : ""}`;
    try { paintBagEta(); } catch {}
    $("[data-place]").textContent = method === "paypal" ? `Continue to secure payment · ${cc && cc.cur !== "USD" ? "US" : ""}${usd(t.total)}` : method === "online" ? `Pay ${inr(t.total)} securely` : method === "upi" ? `Pay ${inr(t.total)} by UPI` : `Send order on WhatsApp · ${inr(t.total)}`;
  }
  function loadRazorpay() {
    return new Promise((res, rej) => {
      if (window.Razorpay) return res();
      const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => res(); s.onerror = () => rej(new Error("Payment window could not load. Check your internet and try again."));
      document.head.appendChild(s);
    });
  }
  const cpIn = $("[data-coupon-in]"), cpMsg = $("[data-coupon-msg]");
  const syncFill = () => { const fb = $("[data-cpn-fill]"); if (fb) fb.closest("p").hidden = !!coupon && coupon === fb.dataset.cpnFill; };
  $("[data-cpn-fill]")?.addEventListener("click", (e) => { if (!cpIn) return; cpIn.value = e.currentTarget.dataset.cpnFill; $("[data-coupon-go]")?.click(); });
  syncFill(); $("[data-coupon-go]")?.addEventListener("click", () => setTimeout(syncFill, 600));
  if (cpIn) { if (coupon) cpIn.value = coupon; if (refAuto && cpMsg) { cpMsg.textContent = "Referral discount applied – 10% off your first order"; cpMsg.className = "small save"; } else if (saleAuto && coupon === saleAuto.c && cpMsg) { cpMsg.textContent = `${saleAuto.n}: ${saleAuto.v}% off applied (${saleAuto.c})`; cpMsg.className = "small save"; const cb = cpIn.closest("details"); if (cb) cb.open = true; } else if (welcomeAuto && cpMsg) { cpMsg.textContent = `Welcome offer ${BK.wc} applied – ${BK.wv}% off your first order`; cpMsg.className = "small save"; const cb = cpIn.closest("details"); if (cb) cb.open = true; }
    $("[data-coupon-go]")?.addEventListener("click", async () => { const cat = await catalog(); const code = cpIn.value.trim().toUpperCase();
      if (!code) { coupon = ""; try { sessionStorage.removeItem("bk_cpn"); sessionStorage.setItem("bk_cpn_off", "1"); } catch {} cpMsg.textContent = ""; renderCheckout(); return; }
      const [c, err] = findCoupon(cat, code, totals0(cat, method).sub);
      if (!c) { cpMsg.textContent = "❌ " + err; cpMsg.className = "small warn"; return; }
      coupon = c.c; try { sessionStorage.setItem("bk_cpn", coupon); } catch {} cpMsg.textContent = `✅ ${coupon} applied`; cpMsg.className = "small save"; renderCheckout(); }); }
  async function setupPayOptions() {
    const btn = $("[data-place]"); btn.disabled = true;
    let s = {};
    try { s = (await catalog()).settings; } catch {}
    // form fields differ for India and international
    const intl = isUSD(), q = (k) => (k === "country" ? $("input[data-country]") : $(`[data-${k}]`));
    if (q("country")) q("country").required = intl;
    if (q("state")) q("state").required = !intl;
    if (q("email")) q("email").required = intl;
    if (q("phone")) { q("phone").placeholder = intl ? "+1 555 123 4567" : "10-digit mobile"; q("phone").inputMode = "tel"; }
    if (q("pin")) q("pin").inputMode = intl ? "text" : "numeric";
    if (intl && q("country") && !q("country").value) { // prefill from saved details or the country picked / detected on the site
      let n = String(getUser()?.country || "").trim(); const CLx = BK.countries || [];
      if (!n || /^(india|in)$/i.test(n)) { n = ""; try { const k = JSON.parse(localStorage.getItem("bk_country") || "null"); if (k && k.c && k.c !== "IN") n = k.n; } catch {}
        if (!n) { const g = guessCC(), r = CLx.find((x) => x[0] === g && x[0] !== "IN"); if (r) n = r[1]; } }
      if (n) q("country").value = n;
    }
    if (intl) {
      method = "paypal";
      const ccP = (() => { try { const k = JSON.parse(localStorage.getItem("bk_country") || "null"); if (k && k.c && k.c !== "IN") return k; } catch {} const g = guessCC(), r = (BK.countries || []).find((x) => x[0] === g); return r && r[0] !== "IN" ? { c: r[0], n: r[1], cur: r[2] } : null; })();
      const fx = ccP && ccP.cur && ccP.cur !== "USD" ? `<span class="pay-fx">💱 You pay in US $ – your bank converts it to ${esc(ccP.cur)}${ccP.n ? ` (${esc(ccP.n)})` : ""}. No extra fees from us.</span>` : ccP && ccP.c === "US" ? `<span class="pay-fx">PayPal may also offer Venmo or Pay Later at the next step, if you are eligible.</span>` : "";
      $("[data-pay-opts]").innerHTML = `<label class="pay"><input type="radio" name="pay" value="paypal" checked><span><strong>PayPal or debit / credit card</strong><small>Pay securely in USD on the next step – no PayPal account needed. Import duties/VAT, if any, are paid by the buyer on delivery, as per local rules.</small>${fx}</span></label>`;
      const sec = $("[data-secure]"); if (sec) sec.hidden = true;
      await renderCheckout(); btn.disabled = false; return;
    }
    try { const r = await fetch(url("api/payment-status"), { cache: "no-store" }); online = r.ok && (await r.json()).online === true; } catch { online = false; } $$("[data-prepaid-hint]").forEach((h) => (h.hidden = !online));
    const opts = [];
    if (online) opts.push(["online", "Pay online", "UPI, cards, netbanking, wallets" + (s.prepaid_discount_percent ? ` · <b>${s.prepaid_discount_percent}% off</b>` : "")]);
    if (!online && s.upi_id) opts.push(["upi", "Pay by UPI", "GPay, PhonePe, Paytm" + (s.prepaid_discount_percent ? ` · <b>${s.prepaid_discount_percent}% off</b>` : "")]);
    if (!online) opts.push(["whatsapp", "Order on WhatsApp", "We confirm your order and share payment details on chat"]);
    method = opts[0][0];
    $("[data-pay-opts]").innerHTML = opts.map(([v, a, b], i) => `<label class="pay"><input type="radio" name="pay" value="${v}"${i === 0 ? " checked" : ""}><span><strong>${a}</strong><small>${b}</small></span></label>`).join("");
    $$("[name=pay]").forEach((r) => r.addEventListener("change", () => { method = r.value; renderCheckout(); }));
    const sec = $("[data-secure]"); if (sec) sec.hidden = !online;
    if (online) loadRazorpay().catch(() => {});
    await renderCheckout();
    btn.disabled = false;
  }
  const orderRef = () => { const d = new Date(); return "BK" + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + (() => { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = new Uint8Array(6); try { crypto.getRandomValues(r); } catch { for (let i = 0; i < 6; i++) r[i] = Math.random() * 256; } return [...r].map((x) => A[x % A.length]).join(""); })(); };
  function orderText(cat, f, ref, total, payLine) {
    const lines = bag.map((i) => { const p = cat.products[i.slug]; return `• ${p.title}${i.size ? " | Size " + i.size : ""} | Qty ${i.qty} | ${inr(p.price * i.qty)}`; }).join("\n");
    return `New order ${ref}\n\n${lines}\n\n${coupon ? "Coupon: " + coupon + "\n" : ""}Total: ${inr(total)}\nPayment: ${payLine}\n\nName: ${f.name}\nPhone: ${f.phone}${f.email ? "\nEmail: " + f.email : ""}\nAddress: ${f.address}, ${f.city}, ${f.state} - ${f.pincode}${giftText(f)}${refText()}${aiText()}${gcText()}`;
  }
  const waUrl = (txt) => `https://wa.me/${BK.wa}?text=${encodeURIComponent(txt)}`;
  // Order emails (owner alert + customer confirmation) after a PAID order. Never blocks or breaks checkout.
  // PayPal shows these on the transaction, so the owner always sees item + size even if the Sheet line misses them
  const ppDesc = (cat, its, ref) => (`${ref}: ` + (its || []).map((i) => `${String(cat.products[i.slug]?.title || i.slug).split(" – ")[0].slice(0, 34)} ${i.size || ""} x${i.qty}`).join("; ")).slice(0, 127);
  const ppSkus = (its) => (its || []).map((i) => `${(cat0(i.slug))}|${i.size || ""}|${i.qty}`).join(";").slice(0, 127);
  const cat0 = (s) => String(s || "").slice(0, 40);
  const notifyOrder = (cat, f, ref, t, cur, pay, its) => { try {
    const fit = (() => { try { return JSON.parse(localStorage.getItem("bk_fit") || "null") || {}; } catch { return {}; } })();
    const unitP = (p) => (cur === "USD" ? p?.price_usd : p?.price) || 0;
    const body = { ref, currency: cur, total: pay.total, sub: t.sub, shipping: t.shipping || 0, discount: (t.discount || 0) + (t.couponOff || 0), coupon: t.coupon || "",
      method: pay.method, payment_id: pay.id || "", paypal_order: pay.paypal_order || "", razorpay_order_id: pay.rzp_order || "", razorpay_signature: pay.rzp_sig || "",
      name: f.name, email: f.email || "", phone: pay.phone || f.phone || "", address: String(f.address || "").slice(0, 300), city: f.city || "", state: f.state || "", pincode: f.pincode || "", country: f.country || (cur === "INR" ? "India" : ""),
      gift_to: f.gift_to || "", gift_msg: f.gift_msg || "", gift_hide: f.gift_hide || "", note: [refText(), aiText(), gcText(), heardText(), evText()].join("").replace(/^\n+/, "").replace(/\n/g, " · "), fit,
      items: its.map((i) => { const p = cat.products[i.slug]; return { slug: i.slug, title: p?.title || i.slug, size: i.size || "", qty: i.qty, price: unitP(p), image: p?.thumb || p?.image || "" }; }) };
    fetch(url("api/order-notify"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(() => {});
  } catch {} };
  function showDone(html) {
    try { sessionStorage.removeItem("bk_cpn"); } catch {} coupon = "";
    co.hidden = true; const d = $("[data-done]"); d.innerHTML = html + (BK.rv ? `<div class="done-review"><p><b>When your order arrives</b> – if you are happy with it, an honest review on Google helps our small Jaipur studio a lot.</p><a class="btn btn-ghost" href="${BK.rv}" target="_blank" rel="noopener">Review us on Google</a></div>` : "") + `<div class="done-refer"><p><b>Love it? Share with friends.</b> They get a welcome offer and you get a thank-you reward.</p><a class="btn btn-ghost" href="${url("refer/")}">Get my Refer & Earn link</a>${BK.wa ? ` <a class="btn btn-ghost" download="Bahe-Kurtiz.vcf" href="data:text/vcard;charset=utf-8,${encodeURIComponent(`BEGIN:VCARD\nVERSION:3.0\nFN:${BK.brand}\nORG:${BK.brand}\nTEL;TYPE=CELL:+${BK.wa}\nURL:${location.origin}\nEND:VCARD`)}">📇 Save our number</a><p class="muted small">Save our number to get order updates and new designs on WhatsApp.</p>` : ""}</div>`; d.hidden = false; scrollTo({ top: 0, behavior: "smooth" });
    $$("[data-clear-bag]", d).forEach((a) => a.addEventListener("click", () => setBag([])));
  }
  if (co) {
    setupPayOptions().catch(() => { $("[data-place]").disabled = false; });
    const form = $("[data-co-form]"), err = $("[data-co-error]"), btn = $("[data-place]");
    const fail = (m, extra = "") => { err.innerHTML = esc(m) + extra; err.hidden = false; btn.disabled = false; };
    catalog().then((cat) => { const cU = isUSD(), its = bag.filter((i) => cat.products[i.slug] && unit(cat.products[i.slug]));
      const value = Math.round(its.reduce((s0, i) => s0 + unit(cat.products[i.slug]) * i.qty, 0) * 100) / 100;
      track("InitiateCheckout", { value: value || undefined, currency: cU ? "USD" : "INR", content_ids: its.map((i) => i.slug), contents: its.map((i) => ({ id: i.slug, quantity: i.qty, item_price: unit(cat.products[i.slug]) })), content_type: "product", num_items: its.reduce((s0, i) => s0 + i.qty, 0) }, undefined, { items: gaItems(cat, its) }); })
      .catch(() => track("InitiateCheckout", { num_items: count(), currency: isUSD() ? "USD" : "INR" }));
    // email typo help ("gmial.com" → "Did you mean gmail.com?") – one tap fixes it, never blocks the order
    (() => { const em = form.querySelector("[name=email]"); if (!em) return; const DOM = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com", "aol.com", "live.com", "msn.com", "yahoo.co.uk", "hotmail.co.uk", "yahoo.co.in", "rediffmail.com", "protonmail.com", "me.com", "comcast.net"];
      const dist = (a, b) => { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; };
      const hint = document.createElement("p"); hint.className = "small em-hint"; hint.hidden = true; em.closest("label").after(hint);
      const check = () => { const v = em.value.trim().toLowerCase(), at = v.lastIndexOf("@"); hint.hidden = true; if (at < 1) return; const dom = v.slice(at + 1); if (!dom || DOM.includes(dom)) return;
        let best = "", bd = 3; for (const x of DOM) { const k = dist(dom, x); if (k < bd) { bd = k; best = x; } } if (!best || bd > 2) return;
        const fixed = v.slice(0, at + 1) + best; hint.innerHTML = `Did you mean <button type="button" class="link">${esc(fixed)}</button>?`; hint.hidden = false; hint.querySelector("button").onclick = () => { em.value = fixed; hint.hidden = true; em.dispatchEvent(new Event("input", { bubbles: true })); }; };
      em.addEventListener("blur", check); em.addEventListener("change", check); })();
    // ---------- Express checkout (abroad): PayPal / Venmo / card at the top – address and email come from PayPal, no form ----------
    (async () => { const box = $("[data-pp-express]"); if (!box || !isUSD() || !bag.length) return;
      let cat; try { cat = await catalog(); } catch { return; } const cid = cat.settings.paypal_client_id; if (!cid) return;
      const okItems = () => bag.filter((i) => cat.products[i.slug] && cat.products[i.slug].price_usd);
      if (!okItems().length) return; box.hidden = false;
      const ppSrc = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(cid)}&currency=USD&intent=capture&enable-funding=venmo,paylater,card`;
      const loadSdk = () => new Promise((res, rej) => { if (window.paypal && window.paypal.Buttons) return res(); const sc = document.createElement("script"); sc.src = ppSrc; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
      try { await loadSdk(); } catch { try { await new Promise((r) => setTimeout(r, 1200)); await loadSdk(); } catch { box.hidden = true; return; } }
      let ref = "", t = null, items = [];
      const nameOf = (cc2) => { const row = (BK.countries || []).find((x) => x[0] === cc2); return row ? row[1] : cc2 || ""; };
      try { $("[data-ppx-box]", box).innerHTML = "";
        window.paypal.Buttons({ style: { layout: "vertical", shape: "rect", label: "paypal", tagline: false },
          createOrder: (d, actions) => { t = totals(cat, "paypal"); ref = orderRef(); items = okItems().map((i) => ({ slug: i.slug, size: i.size, qty: i.qty }));
            return actions.order.create({ purchase_units: [{ reference_id: ref, invoice_id: ref, description: ppDesc(cat, items, ref), custom_id: ppSkus(items), amount: { currency_code: "USD", value: t.total.toFixed(2) } }], application_context: { shipping_preference: "GET_FROM_FILE", brand_name: BK.brand } }); },
          onApprove: (d, actions) => actions.order.capture().then((res) => {
            const cap = res?.purchase_units?.[0]?.payments?.captures?.[0]?.id || d.orderID, sh = res?.purchase_units?.[0]?.shipping || {}, ad = sh.address || {}, py = res?.payer || {};
            const nm = sh.name?.full_name || [py.name?.given_name, py.name?.surname].filter(Boolean).join(" ") || "PayPal customer";
            const ph = String(py.phone?.phone_number?.national_number || "").replace(/[^\d+]/g, "");
            const f = { name: nm, email: py.email_address || "", phone: ph, country: nameOf(ad.country_code), city: ad.admin_area_2 || "", state: ad.admin_area_1 || "", pincode: ad.postal_code || "", address: [ad.address_line_1, ad.address_line_2].filter(Boolean).join(", ") };
            sendSheet({ type: "paid", name: f.name, phone: ph, email: f.email, country: f.country, city: f.city, state: f.state, pincode: f.pincode, address: String(f.address).slice(0, 300), ref_order: ref, total: t.total, currency: "USD", payment: "PayPal express " + cap + " (check in PayPal)", items: items.map((i) => `${cat.products[i.slug]?.title} ${i.size || ""} x${i.qty}`).join("; ") + (t.coupon ? " | coupon " + t.coupon : ""), skus: items.map((i) => `${i.slug}|${i.size || ""}|${i.qty}`).join(";") });
            notifyOrder(cat, f, ref, t, "USD", { method: "PayPal", id: cap, paypal_order: d.orderID, total: t.total, phone: ph }, items);
            track("Purchase", { value: t.total, currency: "USD", content_ids: items.map((i) => i.slug), content_type: "product" }, ref, { shipping: t.shipping || 0, coupon: t.coupon || undefined, items: gaItems(cat, items) }); setBag([]);
            showDone(`<div class="done-box"><div class="tick">✓</div><h1>Payment successful!</h1><p>Thank you, ${esc(f.name)}. Your order <strong>${ref}</strong> is confirmed${f.email ? ` – a confirmation is on its way to ${esc(f.email)}` : ""}.</p><p>Shipping to: ${esc([f.address, f.city, f.state, f.pincode, f.country].filter(Boolean).join(", "))}</p><p class="muted">PayPal reference: ${esc(cap)}</p>${BK.wa ? `<p class="small">Want delivery updates on WhatsApp? <a class="link" href="https://wa.me/${BK.wa}?text=${encodeURIComponent("Hi! My order " + ref + " – my WhatsApp number for delivery updates")}" target="_blank" rel="noopener">Send us your number</a></p>` : ""}<p><a class="link" href="${url("track/?ref=" + encodeURIComponent(ref))}">📦 Track this order</a></p></div>`); }),
          onError: () => { const b2 = $("[data-ppx-box]", box); if (b2) b2.insertAdjacentHTML("afterend", `<p class="warn small">PayPal did not go through. Please try again, or fill in your details below.</p>`); },
        }).render($("[data-ppx-box]", box)); } catch { box.hidden = true; }
    })();
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); if (btn.disabled) return; err.hidden = true;
      const f = Object.fromEntries(new FormData(form)); for (const k in f) f[k] = String(f[k]).trim();
      if (/^(russia|russian federation|ru|россия|рф)$/i.test(f.country || "")) return fail("Sorry – we cannot deliver retail orders to Russia or take payment from there right now (PayPal, Visa/Mastercard and DHL/FedEx/UPS do not serve Russia). For wholesale, please message us on WhatsApp.");
      if (method === "paypal") {
        const ph = f.phone.replace(/[^\d+]/g, "");
        if (!form.checkValidity() || ph.replace(/\D/g, "").length < 7 || !f.country || !/^\S+@\S+\.\S+$/.test(f.email || "")) { form.reportValidity(); return fail("Please fill all delivery details, your country, phone with country code and email (for your order confirmation)."); }
        btn.disabled = true;
        let cat; try { cat = await catalog(); } catch { return fail("Could not load prices. Check your internet and try again."); }
        const t = totals(cat, "paypal"); const ref = orderRef();
        saveCustomer(f, "order", { ref_order: ref, total: t.total, currency: "USD", items: bag.map((i) => `${cat.products[i.slug]?.title} ${i.size || ""} x${i.qty}`).join("; ") + (t.coupon ? " | coupon " + t.coupon : ""), skus: bag.map((i) => `${i.slug}|${i.size || ""}|${i.qty}`).join(";") });
        const lines = bag.map((i) => { const p = cat.products[i.slug]; return `• ${p.title}${i.size ? " | Size " + i.size : ""} | Qty ${i.qty} | ${usd(p.price_usd * i.qty)}`; }).join("\n");
        const txt = `New INTERNATIONAL order ${ref}\n\n${lines}\n\nShipping: ${t.shipping ? usd(t.shipping) : "Free"}\nTotal: ${usd(t.total)} USD\nPayment: Please send PayPal invoice\n\nName: ${f.name}\nPhone: ${ph}\nEmail: ${f.email}\nAddress: ${f.address}, ${f.city}${f.state ? ", " + f.state : ""} ${f.pincode}, ${f.country}${giftText(f)}${refText()}${aiText()}${gcText()}`;
        track("Lead", { value: t.total, currency: "USD" });
        const mail = cat.settings.email ? `mailto:${cat.settings.email}?subject=${encodeURIComponent("Order " + ref)}&body=${encodeURIComponent(txt)}` : "";
        const invoiceDone = () => showDone(`<div class="done-box"><div class="tick">✓</div><h1>Almost done!</h1><p>Send your order <strong>${ref}</strong> to us. We will email a secure <strong>PayPal invoice for ${usd(t.total)} USD</strong> to ${esc(f.email)}. Your order ships after payment.</p>${BK.wa ? `<a class="btn btn-wa btn-lg" data-clear-bag href="${waUrl(txt)}" target="_blank" rel="noopener">Send order on WhatsApp</a>` : ""}${mail ? `<p><a class="btn btn-ghost" data-clear-bag href="${esc(mail)}">Send by email instead</a></p>` : ""}<p class="muted"> Import duties/VAT, if any, are paid by the buyer on delivery, as per local rules.</p></div>`);
        // Direct card / PayPal payment worldwide when the owner has added a PayPal client ID; otherwise the invoice flow above.
        const cid = cat.settings.paypal_client_id;
        if (!cid) { invoiceDone(); return; }
        const ppItems = bag.map((i) => ({ slug: i.slug, size: i.size, qty: i.qty }));
        showDone(`<div class="done-box"><h1>Pay ${usd(t.total)} USD</h1><p>Order <strong>${ref}</strong>. Pay securely with PayPal or any debit / credit card.</p><div data-pp-box class="pp-box"><p class="muted">Loading secure payment…</p></div><p class="pp-cards">Pay with PayPal or any debit/credit card – no PayPal account needed</p><p class="muted small"> Import duties/VAT, if any, are paid by the buyer on delivery, as per local rules. <button type="button" class="link" data-pp-invoice>Prefer an invoice? WhatsApp us</button></p></div>`);
        $("[data-pp-invoice]")?.addEventListener("click", invoiceDone);
        // PayPal script: one automatic retry on a network hiccup before falling back to the invoice flow
        const ppSrc = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(cid)}&currency=USD&intent=capture&enable-funding=venmo,paylater,card`;
        const s2 = document.createElement("script"); s2.src = ppSrc;
        s2.onerror = () => { s2.remove(); const s3 = document.createElement("script"); s3.src = ppSrc + "&r=1"; s3.onerror = invoiceDone; s3.onload = s2.onload; setTimeout(() => document.head.appendChild(s3), 1200); };
        s2.onload = () => { try { $("[data-pp-box]").innerHTML = "";
          window.paypal.Buttons({ style: { layout: "vertical", shape: "rect", label: "pay" },
            createOrder: (d, actions) => actions.order.create({ ...(() => { const fc = String(f.country || "").trim().toLowerCase(), row = (BK.countries || []).find((x) => String(x[1]).toLowerCase() === fc || String(x[0]).toLowerCase() === fc), cc2 = row && /^[A-Z]{2}$/.test(row[0]) ? row[0] : ""; const nm = String(f.name || "").trim().split(/\s+/); const py = {}; if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(f.email || ""))) py.email_address = String(f.email).trim(); if (nm[0]) py.name = { given_name: nm[0].slice(0, 140), surname: (nm.slice(1).join(" ") || nm[0]).slice(0, 140) }; if (cc2) py.address = { country_code: cc2 }; return Object.keys(py).length ? { payer: py } : {}; })(), purchase_units: [{ reference_id: ref, invoice_id: ref, description: ppDesc(cat, ppItems, ref), custom_id: ppSkus(ppItems), amount: { currency_code: "USD", value: t.total.toFixed(2) } }] }),
            onApprove: (d, actions) => actions.order.capture().then((res) => { const cap = res?.purchase_units?.[0]?.payments?.captures?.[0]?.id || d.orderID;
              sendSheet({ type: "paid", name: f.name, phone: ph, email: f.email, country: f.country, city: f.city, state: f.state || "", pincode: f.pincode, address: String(f.address || "").slice(0, 300), ref_order: ref, total: t.total, currency: "USD", payment: "PayPal " + cap + " (check in PayPal)", items: ppItems.map((i) => `${cat.products[i.slug]?.title} ${i.size || ""} x${i.qty}`).join("; ") + (t.coupon ? " | coupon " + t.coupon : ""), skus: ppItems.map((i) => `${i.slug}|${i.size || ""}|${i.qty}`).join(";") });
              notifyOrder(cat, f, ref, t, "USD", { method: "PayPal", id: cap, paypal_order: d.orderID, total: t.total, phone: ph }, ppItems);
              track("Purchase", { value: t.total, currency: "USD", content_ids: ppItems.map((i) => i.slug), content_type: "product" }, ref, { shipping: t.shipping || 0, coupon: t.coupon || undefined, items: gaItems(cat, ppItems) }); setBag([]);
              showDone(`<div class="done-box"><div class="tick">✓</div><h1>Payment successful!</h1><p>Thank you, ${esc(f.name)}. Your order <strong>${ref}</strong> is confirmed.</p><p class="muted">PayPal reference: ${esc(cap)}</p><p><a class="link" href="${url("track/?ref=" + encodeURIComponent(ref))}">📦 Track this order</a></p></div>`); }),
            onError: (err) => { const raw = String((err && (err.message || err)) || ""); const iss = (raw.match(/"issue":"[A-Z_]+"/g) || []).map((x) => x.slice(9, -1)).join(", "); const m = (iss ? "Issue: " + iss + " · " : "") + raw.replace(/[<>&]/g, "").slice(0, 120); try { console.error("PayPal error", err); } catch (e) {} $("[data-pp-box]").innerHTML = `<p class="warn">Payment did not go through. Please try again. <button type="button" class="link" data-pp-invoice2>Prefer an invoice? WhatsApp us</button></p>`; $("[data-pp-invoice2]")?.addEventListener("click", invoiceDone); },
          }).render("[data-pp-box]"); } catch { invoiceDone(); } };
        document.head.appendChild(s2);
        return;
      }
      f.phone = f.phone.replace(/\D/g, "").slice(-10);
      if (!form.checkValidity() || !/^[6-9]\d{9}$/.test(f.phone) || !/^[1-9]\d{5}$/.test(f.pincode)) { form.reportValidity(); return fail("Please fill all delivery details correctly (10-digit mobile, 6-digit pincode)."); }
      btn.disabled = true;
      let cat; try { cat = await catalog(); } catch { return fail("Could not load prices. Check your internet and try again."); }
      const t = totals(cat, method); const ref = orderRef();
      saveCustomer(f, "order", { ref_order: ref, total: t.total, currency: "INR", payment: method, items: bag.map((i) => `${cat.products[i.slug]?.title} ${i.size || ""} x${i.qty}`).join("; ") + (t.coupon ? " | coupon " + t.coupon : ""), skus: bag.map((i) => `${i.slug}|${i.size || ""}|${i.qty}`).join(";") });
      const items = bag.map((i) => ({ slug: i.slug, size: i.size, qty: i.qty }));
      const waFallback = () => BK.wa ? ` <a class="link" href="${waUrl(orderText(cat, f, ref, totals(cat, "whatsapp").total, "Online payment failed – please help"))}" target="_blank" rel="noopener">Order on WhatsApp instead →</a>` : "";
      if (method === "online") {
        try {
          let vPath = "api/pay-verify", r = await fetch(url("api/pay-order"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items, customer: f, ref, coupon: t.coupon || "" }) }).catch(() => null);
          if (!r || r.status === 404 || r.status === 405 || r.status === 503) { if (t.coupon) throw new Error("Coupon with online payment is not switched on yet. Please remove the coupon or choose UPI / WhatsApp."); vPath = "api/verify-payment"; r = await fetch(url("api/create-order"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items, customer: f, ref }) }); }
          const o = await r.json().catch(() => ({})); if (!r.ok) throw new Error(o.error || "Could not start payment");
          await loadRazorpay();
          const rzp = new window.Razorpay({
            key: o.key_id, amount: o.amount, currency: "INR", order_id: o.order_id, name: BK.brand, description: `Order ${ref}`,
            prefill: { name: f.name, contact: "+91" + f.phone, email: f.email || undefined }, notes: { ref }, theme: { color: "#0e5b59" },
            modal: { ondismiss: () => fail("Payment was not completed. You can try again.", waFallback()) },
            handler: async (resp) => {
              let ok = false; try { const v = await fetch(url(vPath), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(resp) }); ok = v.ok && (await v.json()).ok === true; } catch {}
              const txt = orderText(cat, f, ref, o.amount / 100, `PAID online (Payment ID ${resp.razorpay_payment_id})`);
              if (ok) {
                sendSheet({ type: "paid", name: f.name, phone: f.phone, email: f.email || "", city: f.city || "", state: f.state || "", pincode: f.pincode || "", country: "India", address: String(f.address || "").slice(0, 300), ref_order: ref, total: o.amount / 100, currency: "INR", payment: "Razorpay " + resp.razorpay_payment_id, items: bag.map((i) => `${cat.products[i.slug]?.title} ${i.size || ""} x${i.qty}`).join("; ") + (t.coupon ? " | coupon " + t.coupon : ""), skus: bag.map((i) => `${i.slug}|${i.size || ""}|${i.qty}`).join(";") });
                notifyOrder(cat, f, ref, t, "INR", { method: "Razorpay", id: resp.razorpay_payment_id, rzp_order: resp.razorpay_order_id, rzp_sig: resp.razorpay_signature, total: o.amount / 100 }, bag);
                track("Purchase", { value: o.amount / 100, currency: "INR", content_ids: items.map((i) => i.slug), content_type: "product" }, ref, { shipping: t.shipping || 0, coupon: t.coupon || undefined, items: gaItems(cat, items) });
                setBag([]);
                showDone(`<div class="done-box"><div class="tick">✓</div><h1>Payment successful!</h1><p>Thank you, ${esc(f.name)}. Your order <strong>${ref}</strong> is confirmed.</p><p><a class="link" href="${url("track/?ref=" + encodeURIComponent(ref))}">📦 Track this order</a></p><p class="muted">Payment ID: ${esc(resp.razorpay_payment_id)}</p>${BK.wa ? `<a class="btn btn-wa" href="${waUrl(txt)}" target="_blank" rel="noopener">Get updates on WhatsApp</a>` : ""}<p><a class="link" href="${url("shop/")}">Continue shopping →</a></p></div>`);
              } else {
                showDone(`<div class="done-box"><h1>We are confirming your payment</h1><p>Order <strong>${ref}</strong> · Payment ID <strong>${esc(resp.razorpay_payment_id)}</strong></p><p>Please send these details to us on WhatsApp so we can confirm your order quickly.</p>${BK.wa ? `<a class="btn btn-wa" data-clear-bag href="${waUrl(txt)}" target="_blank" rel="noopener">Send on WhatsApp</a>` : ""}</div>`);
              }
            },
          });
          rzp.on("payment.failed", (x) => { err.innerHTML = esc("Payment failed: " + (x.error?.description || "please try again.")); err.hidden = false; });
          rzp.open();
        } catch (ex) { fail(ex.message || "Something went wrong. Please try again.", waFallback()); }
        return;
      }
      if (method === "upi") {
        const upi = cat.settings.upi_id; const link = `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(BK.brand)}&am=${t.total.toFixed(2)}&cu=INR&tn=${encodeURIComponent("Order " + ref)}`;
        const txt = orderText(cat, f, ref, t.total, `UPI ${inr(t.total)} – screenshot attached`);
        showDone(`<div class="done-box"><h1>Pay ${inr(t.total)} by UPI</h1><p>Order <strong>${ref}</strong></p><div class="qr" data-qr></div><p class="muted">Scan with any UPI app, or on mobile tap the button.</p><a class="btn" href="${esc(link)}">Open UPI app</a><p>UPI ID: <strong>${esc(upi)}</strong></p><p><strong>After paying, send the order with your payment screenshot on WhatsApp:</strong></p><a class="btn btn-wa" data-clear-bag href="${waUrl(txt)}" target="_blank" rel="noopener">Send order on WhatsApp</a></div>`);
        const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
        s.onload = () => { try { new window.QRCode($("[data-qr]"), { text: link, width: 200, height: 200 }); } catch {} }; document.head.appendChild(s);
        return;
      }
      // WhatsApp order (used only while online payment is not switched on)
      const txt = orderText(cat, f, ref, t.total, "Prepaid – please share payment details");
      showDone(`<div class="done-box"><div class="tick">✓</div><h1>Almost done!</h1><p>Tap below to send your order <strong>${ref}</strong> to us on WhatsApp. We will confirm it and share payment details.</p><a class="btn btn-wa btn-lg" data-clear-bag href="${waUrl(txt)}" target="_blank" rel="noopener">Send order on WhatsApp</a><p><a class="link" href="${url("shop/")}">Continue shopping →</a></p></div>`);
    });
  }

  // product view
  const pv = $("[data-product]");
  if (pv) { const vU = isUSD(), vv = (vU ? Number(pv.dataset.usd) : Number(pv.dataset.price)) || undefined; track("ViewContent", { content_ids: [pv.dataset.product], content_type: "product", value: vv, currency: vU ? "USD" : "INR" }, undefined, { items: [{ item_id: pv.dataset.product, item_name: $("h1", pv)?.textContent?.trim() || pv.dataset.product, item_brand: BK.brand, price: vv, quantity: 1 }] }); }

  // product video: muted autoplay; pause when off screen
  const pv2 = $$("video[data-pvideo]");
  if (pv2.length && "IntersectionObserver" in window) {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || LITE;
    const io2 = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !reduce) { if (e.target.preload === "none") e.target.preload = "metadata"; e.target.play().catch(() => {}); } else e.target.pause(); }), { threshold: 0.4 });
    pv2.forEach((v) => { if (reduce) v.removeAttribute("autoplay"); io2.observe(v); });
  }

  // reels: play muted only while visible (saves data)
  // pause moving / blinking things when they are off the screen (no hidden work while scrolling)
  if ("IntersectionObserver" in window) { const ioA = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting))); $$(".announce, .live-dot, .hero").forEach((el) => ioA.observe(el)); }
  // only ONE reel plays at a time (the most visible one) – phones stay smooth while scrolling
  const vids = $$("video[data-reel]");
  if (vids.length && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const vis = new Map(); let cur = null, vt = 0;
    const pick = () => { let best = null, br = 0.5; vis.forEach((r, v) => { if (r > br) { br = r; best = v; } });
      if (best === cur) return; cur?.pause(); cur = best; if (best) { if (best.preload === "none") best.preload = "metadata"; best.play().catch(() => {}); } };
    const io = new IntersectionObserver((es) => { es.forEach((e) => vis.set(e.target, e.isIntersecting ? e.intersectionRatio : 0)); clearTimeout(vt); vt = setTimeout(pick, 150); }, { threshold: [0, 0.5, 0.75, 1] });
    vids.forEach((v) => io.observe(v));
  }

  // ---------- country & currency (all countries; local prices shown approx., charged in USD) ----------
  const flag = (c) => (c && c.length === 2 ? String.fromCodePoint(...[...c.toUpperCase()].map((ch) => 127397 + ch.charCodeAt(0))) : "🌍");
  const CL = BK.countries || [];
  const getCC = () => { try { return JSON.parse(localStorage.getItem("bk_country") || "null"); } catch { return null; } };
  let cc = getCC();
  // A browser in India (time zone) that never PICKED a foreign country in the menu shows ₹ – a foreign country saved only
  // from an ad / test link (?country=AU) must not stick there (owner saw A$ on desktop and ₹ on mobile).
  if (cc && !cc.pick && cc.c !== "IN" && guessCC() === "IN") { cc = null; try { localStorage.removeItem("bk_country"); localStorage.setItem("bk_cur", "INR"); } catch {} document.documentElement.classList.remove("usd"); }
  try { const qc = (new URLSearchParams(location.search).get("country") || "").toUpperCase(); const row = qc && CL.find((r) => r[0] === qc); if (row) { cc = { c: row[0], n: row[1], cur: row[2] }; document.documentElement.classList.toggle("usd", cc.c !== "IN"); if (guessCC() !== "IN") { localStorage.setItem("bk_country", JSON.stringify(cc)); localStorage.setItem("bk_cur", cc.c === "IN" ? "INR" : "USD"); } } } catch {}
  if (!cc && CL.length) { // first visit: guess from browser
    // Hindi pages are for buyers in India: show ₹ there until the visitor picks a country (search engines render from abroad)
    const code = document.documentElement.lang === "hi" ? "IN" : guessCC();
    const row = CL.find((r) => r[0] === code); cc = row ? { c: row[0], n: row[1], cur: row[2] } : null;
  }
  // ad landing pages can force an approximate local currency (e.g. CA$) with a build-time fallback rate
  const FORCE_EL = document.querySelector("[data-force-cur]"), FORCE_CUR = FORCE_EL?.dataset.forceCur || "";
  const LCM = Array.isArray(BK.lc) ? BK.lc : [];
  let rates = { USD: 1, ...(BK.fx || {}), ...(FORCE_CUR && +FORCE_EL.dataset.fx ? { [FORCE_CUR]: +FORCE_EL.dataset.fx } : {}), ...(BK.rates || {}) }, ratesLive = false;
  const fmtLocal = (v, cur) => { try { return new Intl.NumberFormat("en", { style: "currency", currency: cur, minimumFractionDigits: 0, maximumFractionDigits: v * rates[cur] >= 10 ? 0 : 2 }).format(v * rates[cur]); } catch { return null; } };
  function applyLocal() {
    const force = FORCE_CUR && isUSD() ? FORCE_CUR : "";
    const cur = force || cc?.cur || (isUSD() ? "USD" : "INR");
    const mkt = LCM.includes(cur), local = (force || mkt || !BK.noLocal) && cur !== "INR" && cur !== "USD" && rates[cur];
    // a non-US visitor without a local rate sees "US$52" (never a bare "$52" next to a "CAD" label)
    const usPrefix = false; // owner: every country sees exactly the US price ("$50"), no "US$" variant
    $$("[data-cc-label]").forEach((el) => (el.textContent = cc ? `${flag(cc.c)} ${cur === "INR" ? "₹" : cur === "USD" || !local ? "$" : cur}` : el.textContent));
    $$("[data-cc-name]").forEach((el) => (el.textContent = cc ? `${cc.n} · ${local || cur === "INR" ? cur : "US$"}` : el.textContent));
    document.documentElement.classList.toggle("local-cur", !!local);
    $$("[data-usdv]").forEach((el) => { if (!el.dataset.usdText) el.dataset.usdText = el.textContent; const v = +el.dataset.usdv; const t = local && v ? fmtLocal(v, cur) : null; el.textContent = t ? (force && !co ? t : "≈ " + t) : usPrefix ? el.dataset.usdText.replace(/^\$/, "US$") : el.dataset.usdText; el.title = t ? `US${el.dataset.usdText} – charged in US $` : ""; });
  }
  function setCountry(row, silent) {
    cc = { c: row[0], n: row[1], cur: row[2], pick: silent ? undefined : 1 }; try { localStorage.setItem("bk_country", JSON.stringify(cc)); localStorage.setItem("bk_cur", cc.c === "IN" ? "INR" : "USD"); } catch {}
    const wasUSD = isUSD(), toUSD = cc.c !== "IN"; document.documentElement.classList.toggle("usd", toUSD);
    if (!silent) { toast(cc.c === "IN" ? "Showing prices in ₹ for India" : `Prices for ${cc.n}${cc.cur !== "USD" ? " (approx. " + cc.cur + ", charged in US $)" : " in US $"}`); if (co && wasUSD !== toUSD) return location.reload(); }
    ensureRates().then(applyLocal); renderCart().catch(() => {}); try { paintPdpEta(); paintBagEta(); } catch {}
  }
  let ratesP;
  const ensureRates = () => { const cur = (FORCE_CUR && isUSD() ? FORCE_CUR : "") || cc?.cur; if ((BK.noLocal && !FORCE_CUR && !LCM.includes(cur)) || !cur || cur === "USD" || cur === "INR" || ratesLive || (BK.rates || {})[cur]) return Promise.resolve(); return (ratesP ||= (async () => { try { const c = JSON.parse(localStorage.getItem("bk_rates") || "null"); if (c && Date.now() - c.t < 12 * 36e5 && c.r && c.r[cur]) { rates = { ...rates, ...c.r, ...(BK.rates || {}), USD: 1 }; ratesLive = true; return; } } catch {} try { const r = await fetch("https://open.er-api.com/v6/latest/USD"); const j = await r.json(); if (j && j.rates) { rates = { ...rates, ...j.rates, ...(BK.rates || {}), USD: 1 }; ratesLive = true; try { localStorage.setItem("bk_rates", JSON.stringify({ t: Date.now(), r: j.rates })); } catch {} } } catch {} })()); };
  const cm = $("[data-country-modal]"), cq = $("[data-country-q]"), clist = $("[data-country-list]");
  const renderCL = () => { const q = (cq.value || "").trim().toLowerCase(); const rows = CL.filter((r) => !q || r[1].toLowerCase().includes(q) || r[0].toLowerCase() === q || r[2].toLowerCase() === q); const top = q ? rows : [...CL.filter((r) => ["IN", "US", "GB", "AE", "CA", "AU"].includes(r[0])), ...rows]; clist.innerHTML = [...new Map(top.map((r) => [r[0], r])).values()].slice(0, 260).map((r) => `<button type="button" data-cc="${r[0]}"${cc?.c === r[0] ? ' class="on"' : ""}><span>${flag(r[0])} ${esc(r[1])}</span><small>${r[0] === "IN" ? "₹ INR" : r[2]}</small></button>`).join(""); };
  $$("[data-country]").filter((b) => b.tagName !== "INPUT").forEach((b) => b.addEventListener("click", () => { if (!cm?.showModal) return; closeAll(); cq.value = ""; renderCL(); cm.showModal(); document.documentElement.classList.add("locked"); setTimeout(() => cq.focus(), 50); }));
  cq?.addEventListener("input", renderCL);
  clist?.addEventListener("click", (e) => { const b = e.target.closest("[data-cc]"); if (!b) return; const row = CL.find((r) => r[0] === b.dataset.cc); if (row) { cm.close(); setCountry(row); } });
  $("[data-close-country]")?.addEventListener("click", () => cm.close());
  cm?.addEventListener("close", unlockIfFree); cm?.addEventListener("click", (e) => { if (e.target === cm) cm.close(); });
  if (cc && CL.length) { document.documentElement.classList.toggle("usd", cc.c !== "IN"); ensureRates().then(applyLocal); applyLocal(); }
  if (CL.length && "MutationObserver" in window) { let mt; new MutationObserver((ms) => { if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.("[data-usdv]") || n.querySelector?.("[data-usdv]"))))) { clearTimeout(mt); mt = setTimeout(applyLocal, 50); } }).observe(document.body, { childList: true, subtree: true }); }

  // ---------- small product card (wishlist / recently viewed) ----------
  const off = (a, b) => (a && b && b > a ? Math.round((1 - a / b) * 100) : 0);
  const priceBoth = (p) => {
    const i = p.price == null ? `<span class="price ask">Price on request</span>` : `<span class="price" data-inrv="${p.price}">${inr(p.price)}</span>${off(p.price, p.mrp) ? `<s class="mrp">${inr(p.mrp)}</s>` : ""}`;
    if (!BK.intl) return i;
    const u2 = p.price_usd == null ? `<span class="price ask">India only</span>` : `<span class="price" data-usdv="${p.price_usd}">${usd(p.price_usd)}</span>${off(p.price_usd, p.mrp_usd) ? `<s class="mrp" data-usdv="${p.mrp_usd}">${usd(p.mrp_usd)}</s>` : ""}`;
    return `<span class="cur-inr">${i}</span><span class="cur-usd">${u2}</span>`;
  };
  const miniCard = (slug, p) => `<article class="card" data-slug="${esc(slug)}"><a class="card-link" href="${url(p.url)}"><div class="card-img${p.image2 ? " has-alt" : ""}"><img src="${esc(url(p.thumb || p.image))}" decoding="async" alt="${esc(p.title)}" width="1200" height="1800" loading="lazy">${p.image2 ? `<img class="alt" src="${esc(url(p.image2))}" alt="${esc(p.title)} – alternate view" width="1200" height="1800" loading="lazy">` : ""}</div><div class="card-body">${((m) => m ? `<p class="card-nm">${esc(m[1])}</p><h3>${esc(m[2])}</h3>` : `<p class="card-nm" aria-hidden="true"></p><h3>${esc(p.title)}</h3>`)(String(p.title || "").match(/^([^–]{2,24}) – (.+)$/))}<div class="card-price">${priceBoth(p)}</div></div></a><button class="wish" type="button" data-wish="${esc(slug)}" aria-label="Save to wishlist" aria-pressed="false"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 20s-7.5-4.6-9.2-9.3C1.7 7.4 4 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.9 1.4-1.8 2.9-2.9 4.9-2.9 3.1 0 5.4 2.9 4.3 6.2C19.5 15.4 12 20 12 20z"/></svg></button></article>`;

  // ---------- wishlist ----------
  const WK = "bk_wish_v1";
  const getW = () => { try { return JSON.parse(localStorage.getItem(WK)) || []; } catch { return []; } };
  const setW = (w) => { try { localStorage.setItem(WK, JSON.stringify(w)); } catch {} paintWish(); };
  function paintWish() {
    const w = getW();
    $$("[data-wish]").forEach((b) => { const on = w.includes(b.dataset.wish); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $$("[data-wish-count]").forEach((el) => { el.textContent = w.length; el.hidden = !w.length; });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-wish]"); if (!b) return;
    e.preventDefault(); const w = getW(); const s2 = b.dataset.wish; const on = w.includes(s2);
    setW(on ? w.filter((x) => x !== s2) : [s2, ...w].slice(0, 60));
    if (!on) { toast("Saved to wishlist ♥"); track("AddToWishlist", { content_ids: [s2] }); }
    if ($("[data-wish-grid]") && on) renderWishPage();
  });
  async function renderWishPage() {
    const g = $("[data-wish-grid]"); if (!g) return;
    const cat = await catalog(); const w = getW().filter((x) => cat.products[x]);
    g.innerHTML = w.map((x) => miniCard(x, cat.products[x])).join(""); $("[data-wish-empty]").hidden = !!w.length; paintWish();
  }
  paintWish(); renderWishPage().catch(() => {});

  // ---------- recently viewed ----------
  const RK = "bk_recent_v1";
  const getR = () => { try { return JSON.parse(localStorage.getItem(RK)) || []; } catch { return []; } };
  const here = $("[data-product]")?.dataset.product;
  if (here) { try { localStorage.setItem(RK, JSON.stringify([here, ...getR().filter((x) => x !== here)].slice(0, 12))); } catch {} }
  (async () => {
    const box = $("[data-recent]"); if (!box) return;
    const list = getR().filter((x) => x !== here); if (!list.length) return;
    const cat = await catalog(); const items = list.filter((x) => cat.products[x]).slice(0, 4); if (!items.length) return;
    $("[data-recent-grid]").innerHTML = items.map((x) => miniCard(x, cat.products[x])).join(""); box.hidden = false; paintWish();
  })().catch(() => {});

  // ---------- listing filters + 48-per-page (size / colour / price / fabric / craft / occasion / stock) ----------
  if (grid) {
    const sels = $$("[data-filter]"), params = new URLSearchParams(location.search), empty = $("[data-filter-empty]"), cnt = $("[data-count]"), moreW = $("[data-more-wrap]");
    const PAGE = 48; let limit = PAGE;
    const psel = $('[data-filter="price"]');
    if (psel) { const usd = isUSD(), cur = usd ? "$" : "₹", f = (n) => cur + Number(n).toLocaleString("en-IN");
      const raw = (BK.bands && (BK.bands[usd ? "usd" : "inr"] || []).length ? BK.bands[usd ? "usd" : "inr"] : null) || (usd ? [[0, 25], [25, 50], [50, 80], [80, 0]] : [[0, 800], [800, 1500], [1500, 2500], [2500, 0]]);
      const bands = raw.map(([lo, hi]) => [`${lo}-${hi || ""}`, !lo ? `Under ${f(hi)}` : !hi ? `${f(lo)}+` : `${f(lo)} – ${f(hi)}`]);
      const keep = psel.value; [...psel.options].forEach((o) => { if (o.value) o.remove(); }); // the page ships the ₹ bands (no layout shift for India); rebuilt here for the visitor's currency
      psel.insertAdjacentHTML("beforeend", bands.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")); if (keep && !usd) psel.value = keep; }
    const KEYS = ["size", "color", "price", "fabric", "print", "occ", "neck", "sleeve", "len", "stock"];
    const test = (c, k, v) => { const d = c.dataset, list = (x) => String(x || "").split("|");
      if (k === "size") return list(d.sizes).includes(v) && !list(d.out).includes(v);
      if (k === "color" || k === "fabric") { const have = String(d[k === "color" ? "color" : "fabric"] || "").toLowerCase(), want = v.toLowerCase(); return have === want || new RegExp("(^|[^a-z])" + want.replace(/[^a-z0-9 ]/g, ".") + "([^a-z]|$)").test(have); }
      if (k === "price") { const pr = +(isUSD() ? d.usd : d.price); if (!pr) return false; const [lo, hi] = v.split("-").map((n) => (n === "" ? Infinity : +n)); return pr >= lo && pr < hi; }
      if (k === "print" || k === "occ") return list(d[k]).some((x) => x.toLowerCase() === v.toLowerCase());
      if (k === "stock") return d.stock === "1";
      return String(d[k] || "").toLowerCase() === v.toLowerCase(); };
    const apply = (keepLimit) => {
      if (!keepLimit) limit = PAGE;
      const want = {}; for (const k of KEYS) { const s2 = sels.find((x) => x.dataset.filter === k); const v = s2 ? s2.value : params.get(k); if (v) want[k] = v; }
      let match = 0, shown = 0;
      $$(".card", grid).forEach((c) => { const ok = Object.entries(want).every(([k, v]) => test(c, k, v)); if (ok) match++; const vis = ok && match <= limit; c.hidden = !vis; if (vis) shown++; });
      if (empty) empty.hidden = match > 0;
      if (cnt) cnt.textContent = match ? `Showing ${shown} of ${match} styles` : "";
      if (moreW) moreW.hidden = shown >= match;
    };
    sels.forEach((s2) => { const v = params.get(s2.dataset.filter); if (v && [...s2.options].some((o) => o.value === v)) s2.value = v; s2.addEventListener("change", () => { const q2 = new URLSearchParams(location.search); s2.value ? q2.set(s2.dataset.filter, s2.value) : q2.delete(s2.dataset.filter); history.replaceState(null, "", location.pathname + (q2.toString() ? "?" + q2 : "")); apply(); }); });
    $("[data-filter-clear]")?.addEventListener("click", () => { sels.forEach((s2) => (s2.value = "")); history.replaceState(null, "", location.pathname); KEYS.forEach((k) => params.delete(k)); apply(); });
    $("[data-more]")?.addEventListener("click", () => { limit += PAGE; apply(true); });
    sort?.addEventListener("change", () => apply(true));
    apply();
  }

  // ---------- size chart ----------
  const sm = $("[data-size-modal]");
  $$("[data-open-size]").forEach((b) => { b.addEventListener("click", () => { if (sm?.showModal) sm.showModal(); }); if (b.tagName !== "BUTTON") b.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && sm?.showModal) { e.preventDefault(); sm.showModal(); } }); });
  $$("[data-close-size]").forEach((b) => b.addEventListener("click", () => sm?.close()));
  sm?.addEventListener("click", (e) => { if (e.target === sm) sm.close(); });

  // ---------- reel viewer (tap a reel: plays with sound + shop the product) ----------
  const rm = $("[data-reel-modal]"), stage = $("[data-reel-stage]");
  let ri = 0;
  function showReel(i) {
    const list = BK.reels || []; if (!list.length || !stage) return;
    ri = (i + list.length) % list.length; renderStage(list[ri], list.length > 1);
  }
  function renderStage(r, nav) {
    stage.innerHTML = `${r.ig ? `<iframe class="reel-ig-full" src="${esc(r.ig)}" title="Instagram reel" scrolling="no" allow="autoplay; encrypted-media"></iframe>` : r.video ? `<video src="${esc(r.video)}"${r.cover ? ` poster="${esc(r.cover)}"` : ""} playsinline autoplay loop controls></video>` : `<img src="${esc(r.cover)}" alt="">`}
      ${nav ? `<button class="reel-nav prev" data-rn="-1" aria-label="Previous reel">‹</button><button class="reel-nav next" data-rn="1" aria-label="Next reel">›</button>` : ""}
      <div class="reel-info">${r.caption ? `<p>${esc(r.caption)}</p>` : ""}
      ${r.product ? `<a class="reel-prod big" href="${esc(r.product.url)}"><img src="${esc(r.product.image)}" alt="" width="60" height="90"><span><em>${esc(r.product.title)}</em><span class="card-price">${r.product.price}</span></span><b>Shop now</b></a>` : ""}
      ${r.link ? `<a class="link light" href="${esc(r.link)}" target="_blank" rel="noopener">Watch on ${/facebook|fb\.watch/i.test(r.link) ? "Facebook" : "Instagram"} →</a>` : ""}</div>`;
    $$("[data-rn]", stage).forEach((b) => b.addEventListener("click", () => showReel(ri + +b.dataset.rn)));
    const v = $("video", stage); if (v) v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  }
  // floating mini reel (corner video)
  const mini = $("[data-mini]");
  if (mini) {
    let hide = false; try { hide = sessionStorage.getItem("bk_mini_x") === "1"; } catch {}
    if (hide || matchMedia("(prefers-reduced-motion: reduce)").matches) mini.remove();
    else {
      const mv = $("video", mini);
      const showMini = () => { if (mini.classList.contains("show")) return; if (mv && mv.dataset.src && !LITE && matchMedia("(min-width: 861px)").matches) { mv.src = mv.dataset.src; mv.preload = "metadata"; mv.play().catch(() => {}); } mini.classList.add("show"); }; // phones: poster only – the video loads when tapped (saves 4–8 MB of data)
      const gal = $(".gallery");
      if (gal && "IntersectionObserver" in window) { const io3 = new IntersectionObserver(([e]) => { if (!e.isIntersecting && e.boundingClientRect.top < 0) { showMini(); io3.disconnect(); } }); io3.observe(gal); }
      else { const onS = () => { if (scrollY > 520) { showMini(); removeEventListener("scroll", onS); } }; addEventListener("scroll", onS, { passive: true }); }
      $("[data-mini-close]", mini).addEventListener("click", () => { mini.remove(); try { sessionStorage.setItem("bk_mini_x", "1"); } catch {} });
      $("[data-mini-open]", mini).addEventListener("click", () => { if (!rm?.showModal || !BK.mini) { if (BK.mini?.product) location.href = BK.mini.product.url; return; } renderStage(BK.mini, false); rm.showModal(); document.documentElement.classList.add("locked"); });
    }
  }
  $$("[data-reel-open]").forEach((b) => b.addEventListener("click", () => {
    if (!rm?.showModal) { const r = (BK.reels || [])[+b.dataset.reelOpen]; if (r?.product) location.href = r.product.url; return; }
    showReel(+b.dataset.reelOpen); rm.showModal(); document.documentElement.classList.add("locked");
  }));
  const closeReel = () => { rm?.close(); };
  $("[data-reel-close]")?.addEventListener("click", closeReel);
  rm?.addEventListener("click", (e) => { if (e.target === rm) closeReel(); });
  rm?.addEventListener("close", () => { stage.innerHTML = ""; unlockIfFree(); });

  // ---------- wholesale enquiry + contact message: saved to the Sheet first, WhatsApp / email are optional ----------
  // also opens a conversation in the Help Center (/api/help): the owner gets an email, replies in the dashboard, the buyer gets the reply by email and can answer on the website.
  // The server adds the visitor's country and saves the contact in Brevo (enquiry list; offers only with the tick).
  const openTalk = (reason, f, txt) => fetch(BK.base + "api/help", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "create", reason, name: f.name, email: f.email, phone: f.phone || "", message: txt, news: f.news === "yes" ? "yes" : "", hp: f.website || "" }) }).then((r) => r.json()).catch(() => ({ ok: false }));
  const leadDone = (box, form, r, f, kind) => {
    const first = esc(String(f.name || "").split(/\s+/)[0] || ""), ok = r && r.ok && r.ticket && !/^H000000/.test(r.ticket), saved = ok || !!BK.sheet;
    const talk = ok ? `${BK.base}help/?t=${encodeURIComponent(r.ticket)}&e=${encodeURIComponent(f.email)}` : "";
    const wa = BK.wa ? `https://wa.me/${BK.wa}?text=${encodeURIComponent((kind === "wholesale" ? "Hi Bahe Kurtiz! Wholesale enquiry" : "Hi Bahe Kurtiz!") + (ok ? ` (request ${r.ticket})` : "") + (f.msg ? ": " + f.msg.slice(0, 300) : ""))}` : "";
    box.innerHTML = saved ? `<div class="lead-done"><span class="lead-tick" aria-hidden="true">✓</span><h3>Thank you${first ? ", " + first : ""}</h3><p>${kind === "wholesale" ? "Your enquiry is with our Jaipur team." : "Your message is with our Jaipur team."} ${ok ? `Your request number is <b>${esc(r.ticket)}</b>. We have emailed you a link where you can read our reply and write back – no login needed.` : "We will reply by email."}</p><p class="lead-done-btns">${talk ? `<a class="btn" href="${talk}">View your conversation</a>` : ""}${wa ? `<a class="btn btn-ghost" href="${wa}" target="_blank" rel="noopener">Also message on WhatsApp</a>` : ""}</p></div>`
      : `<div class="lead-done"><h3>Almost done</h3><p>Our form is not reachable right now – please send it on WhatsApp${BK.email ? " or by email" : ""}.</p><p class="lead-done-btns">${wa ? `<a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ""}${BK.email ? `<a class="btn btn-ghost" href="mailto:${BK.email}?subject=${encodeURIComponent(kind === "wholesale" ? "Wholesale enquiry" : "Message from website")}&body=${encodeURIComponent(f.msg || "")}">Email</a>` : ""}</p></div>`;
    box.hidden = false; if (saved) form.hidden = true; box.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  const leadSubmit = (form, kind, doneSel) => form?.addEventListener("submit", (e) => {
    e.preventDefault(); if (!form.reportValidity()) return;
    const f = Object.fromEntries(new FormData(form)); for (const k in f) f[k] = String(f[k]).trim();
    const txt = kind === "wholesale" ? `Wholesale / private label enquiry\n\nName: ${f.name}\nEmail: ${f.email}\nWhatsApp: ${f.phone}\nDetails: ${f.msg || "-"}` : `Message from website\n\nName: ${f.name}\nEmail: ${f.email}\nPhone: ${f.phone}\n\n${f.msg}`;
    track("Lead", { content_name: kind }); if (kind === "wholesale" && !f.website) inq("quote");
    if (!f.website) sendSheet({ type: kind, name: f.name, phone: f.phone, email: f.email, country: "", items: (f.msg || "").slice(0, 1200), consent: f.news === "yes" ? "yes" : "no", _noSub: true });
    const sb = form.querySelector("[type=submit]"), lb = sb ? sb.textContent : ""; if (sb) { sb.disabled = true; sb.textContent = "Sending…"; }
    openTalk(kind === "wholesale" ? "Wholesale enquiry" : "Website message", f, txt).then((r) => { if (sb) { sb.disabled = false; sb.textContent = lb; } leadDone($(doneSel), form, r, f, kind); });
  });
  leadSubmit($("[data-b2b-form]"), "wholesale", "[data-b2b-done]");
  // ---------- "Get a quote in 24 hours" (international + B2B pages) → /api/quote; sticky bar on phones hides while the form is on screen ----------
  (() => { const form = $("[data-quote-form]"); if (!form) return;
    // real-email / real-mobile checks – same rules as functions/_lib/contact.js (keep both in step)
    const TEMP_MAIL = /(^|\.)(mailinator|guerrillamail|guerrillamailblock|sharklasers|10minutemail|tempmail|temp-mail|tempmailo|yopmail|trashmail|getnada|dispostable|maildrop|throwawaymail|fakeinbox|mintemail|emailondeck|moakt|mohmal|burnermail|mail\.tm|tempr|discard|spamgourmet|mytemp|fakemail|example|test)\.[a-z.]+$/i;
    const TYPO = { "gmial.com": "gmail.com", "gmal.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gnail.com": "gmail.com", "gmaill.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com", "gmail.cm": "gmail.com", "gmail.om": "gmail.com", "gmail.in": "gmail.com", "gmail.comm": "gmail.com", "gmaik.com": "gmail.com", "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "yahoo.con": "yahoo.com", "hotmal.com": "hotmail.com", "hotmail.con": "hotmail.com", "hotmial.com": "hotmail.com", "outlok.com": "outlook.com", "outlook.con": "outlook.com", "iclud.com": "icloud.com", "icloud.con": "icloud.com", "rediffmal.com": "rediffmail.com" };
    const FAKE_USER = /^(test|testing|abc|abcd|abcde|asdf|asdfg|qwerty|xyz|aaa+|xxx+|none|na|no|fake|sample|demo|example|user|email|mail|name|admin|null|undefined|123+|1234\d*)$/i;
    function checkEmail(raw) {
      const e = String(raw || "").trim().toLowerCase(), m = e.match(/^([a-z0-9._%+-]{1,64})@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/);
      if (!m) return { err: "Please write a valid email address (for example name@gmail.com)." };
      const [, user, dom] = m;
      if (TYPO[dom]) return { err: `Did you mean ${user}@${TYPO[dom]}? Please check the spelling.` };
      if (TEMP_MAIL.test(dom)) return { err: "Please use your real email – temporary or test emails can't receive our reply." };
      if (FAKE_USER.test(user.replace(/[._-]/g, ""))) return { err: "Please write your own email address so we can reply." };
      if (/\.(con|cmo|comm|om)$/.test(dom)) return { err: "Please check the end of your email (.com?)." };
      return { email: e, dom };
    }
    const RULES = { "91": /^[6-9]\d{9}$/, "1": /^[2-9]\d{9}$/, "44": /^7\d{9}$/, "971": /^5\d{8}$/, "61": /^4\d{8}$/, "65": /^[89]\d{7}$/, "60": /^1\d{8,9}$/, "966": /^5\d{8}$/, "974": /^[3567]\d{7}$/, "64": /^2\d{7,9}$/, "977": /^9\d{9}$/, "880": /^1\d{9}$/, "92": /^3\d{9}$/, "94": /^7\d{8}$/ };
    const fakeDigits = (d) => /^(\d)\1+$/.test(d) || /^(\d\d)\1{3,}$/.test(d) || /0123456789|1234567890|9876543210/.test(d) || /(\d)\1{6,}/.test(d);
    function checkPhone(raw, inIndia) {
      const s = String(raw || "").trim(); let d = s.replace(/\D/g, ""); const plus = /^\s*(\+|00)/.test(s);
      if (/^00/.test(d) && plus) d = d.slice(2);
      if (!plus) { if (inIndia && /^0?[6-9]\d{9}$/.test(d)) d = "91" + d.replace(/^0/, ""); else if (/^91[6-9]\d{9}$/.test(d)) {} else return { err: inIndia ? "Please write your 10-digit mobile number." : "Please add your country code to the mobile number (for example +1 or +44)." }; }
      if (d.length < 8 || d.length > 15) return { err: "Please write a valid mobile / WhatsApp number with country code." };
      const cc = ["971", "966", "974", "977", "880", "91", "44", "61", "65", "60", "64", "92", "94", "1"].find((c) => d.startsWith(c));
      const rest = cc ? d.slice(cc.length) : d;
      if (fakeDigits(rest)) return { err: "This mobile number doesn't look real – please check it." };
      if (cc && !RULES[cc].test(rest)) return { err: `Please check the mobile number – it doesn't look like a valid ${cc === "91" ? "Indian " : ""}mobile number.` };
      return { phone: "+" + d };
    }

    const sticky = $("[data-q-sticky]"), sec = $("#quote");
    if (sticky && sec && "IntersectionObserver" in window) new IntersectionObserver(([e]) => sticky.classList.toggle("off", e.isIntersecting)).observe(sec);
    form.addEventListener("submit", (e) => { e.preventDefault(); const err = $("[data-q-err]", form); err.hidden = true;
      const f = Object.fromEntries(new FormData(form)); for (const k in f) f[k] = String(f[k]).trim();
      const okM = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v || ""), dgt = (v) => String(v || "").replace(/\D/g, "");
      if (form.hasAttribute("data-q-slim")) { // private label / wholesale: email + mobile only, both required and real-looking
        const ce = checkEmail(f.email), cp = checkPhone(f.phone, !document.documentElement.classList.contains("usd")), m = ce.err || cp.err || "";
        if (m) { err.textContent = m; err.hidden = false; form.querySelector(ce.err ? "[name=email]" : "[name=phone]").focus(); return; }
        f.email = ce.email; f.phone = cp.phone;
      } else { const mail = okM(f.contact), dg = dgt(f.contact);
        if (!f.name || !f.country || !f.qty || !(mail || (dg.length >= 7 && dg.length <= 15))) { err.textContent = !f.name ? "Please write your name." : !f.country ? "Please choose your country." : !f.qty ? "Please choose a quantity." : "Please write a valid email or WhatsApp number (with country code)."; err.hidden = false; return; } }
      const sb = form.querySelector("[type=submit]"), lb = sb.textContent; sb.disabled = true; sb.textContent = "Sending…";
      if (!f.website) { inq("quote"); track("Lead", { content_name: "quote" }); }
      fetch(BK.base + "api/quote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, page: location.pathname }) }).then((r) => r.json()).catch(() => ({ ok: false })).then((r) => {
        sb.disabled = false; sb.textContent = lb; if (r && !r.ok && r.msg) { err.textContent = r.msg; err.hidden = false; return; } const box = $("[data-quote-done]"), first = esc((f.name || "").split(/\s+/)[0]);
        const wa = BK.wa ? `https://wa.me/${BK.wa}?text=${encodeURIComponent(`Hi Bahe Kurtiz! ${f.phone ? "Wholesale / private label quote request" : `Quote request from ${f.name} (${f.country}, ${f.qty})`}${f.msg ? ": " + f.msg.slice(0, 300) : ""}`)}` : "";
        box.innerHTML = r && r.ok ? `<div class="lead-done"><span class="lead-tick" aria-hidden="true">✓</span><h3>Thank you${first ? ", " + first : ""}!</h3><p>We reply within a few hours on WhatsApp/email.</p>${wa ? `<p class="lead-done-btns"><a class="btn btn-ghost" href="${wa}" target="_blank" rel="noopener">Also message on WhatsApp</a></p>` : ""}</div>`
          : `<div class="lead-done"><h3>Almost done</h3><p>Our form is not reachable right now – please send it on WhatsApp${BK.email ? " or by email" : ""}. We reply within a few hours.</p><p class="lead-done-btns">${wa ? `<a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ""}${BK.email ? `<a class="btn btn-ghost" href="mailto:${BK.email}?subject=${encodeURIComponent("Quote request")}&body=${encodeURIComponent(`${f.name}, ${f.country}, ${f.qty}\n${f.msg || ""}`)}">Email</a>` : ""}</p></div>`;
        box.hidden = false; if (r && r.ok) form.hidden = true; box.scrollIntoView({ block: "center", behavior: "smooth" }); });
    }); })();
  leadSubmit($("[data-msg-form]"), "message", "[data-msg-done]");

  // ---------- search (instant, from catalog) ----------
  const srm = $("[data-search-modal]"), sin = $("[data-search-input]"), sres = $("[data-search-results]");
  const norm = (t) => String(t || "").toLowerCase();
  // Ask Bahe: Hinglish search – "laal kurti shaadi ke liye 1500 tak XL"
  const SQ = {
    col: { red: "laal lal red", pink: "gulabi rani pink", yellow: "peela pila haldi yellow mustard", blue: "neela nila blue indigo navy", green: "hara green olive bottle", white: "safed white off-white cream", black: "kala kaala black", orange: "narangi orange rust", purple: "baingani jamuni purple wine maroon", peach: "peach", beige: "beige", grey: "grey gray" },
    occ: { wedding: "shaadi shadi wedding sangeet reception", haldi: "haldi mehendi mehndi", office: "office work", daily: "daily roz casual everyday", party: "party", festive: "festive festival tyohar diwali teej eid navratri karwa", gift: "gift gifting" },
    cat: { kurti: "kurti kurta kurtis kurtas", set: "suit set sets dupatta", dress: "dress frock gown dresses", "co-ord": "coord co-ord cord", top: "top tunic", palazzo: "palazzo pant pants" },
    stop: new Set("for ke ki ka liye chahiye wala wali show me dikhao in a the and with under below upto up to tak se kam rs inr size mujhe koi hai please".split(" ")),
  };
  const findKey = (map, w) => Object.keys(map).find((k) => map[k].split(" ").includes(w));
  function parseQ(raw) {
    const q = norm(raw).replace(/₹|rs\.?/g, " ").replace(/\s+/g, " ").trim(), it = { words: [], chips: [] };
    let m = q.match(/(\d{3,6})\s*(?:-|to|se)\s*(\d{3,6})/); if (m) { it.min = +m[1]; it.max = +m[2]; it.chips.push([`${m[1]}–${m[2]}`, m[0]]); }
    else if ((m = q.match(/(?:under|below|upto|up to|less than|max|within)\s*\$?\s*(\d{2,6})/) || q.match(/\$?(\d{2,6})\s*(?:tak|se kam|ke andar|ke neeche|or less)/))) { it.max = +m[1]; it.chips.push([`Under ${m[1]}`, m[0]]); }
    it.usd = /\$/.test(raw) || (isUSD() && !/₹|rs/i.test(raw));
    m = q.match(/\b(free size|xxs|xs|xxl|2xl|3xl|4xl|5xl|xl)\b/) || q.match(/\bsize\s*(s|m|l)\b/); if (m) { it.size = m[1] === "2xl" ? "XXL" : m[1].replace("free size", "Free Size").toUpperCase(); it.chips.push([`Size ${it.size}`, m[0]]); }
    const rest = q.replace(it.chips.map((c) => c[1]).join("|") ? new RegExp(it.chips.map((c) => c[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g") : /^$/, " ");
    for (const w of rest.split(/\s+/).filter(Boolean)) {
      let k;
      if ((k = findKey(SQ.col, w))) { it.col = k; it.chips.push([k[0].toUpperCase() + k.slice(1), w]); }
      else if ((k = findKey(SQ.occ, w))) { it.occ = k; it.chips.push([k[0].toUpperCase() + k.slice(1), w]); }
      else if ((k = findKey(SQ.cat, w))) { it.cat = k; it.chips.push([k[0].toUpperCase() + k.slice(1), w]); }
      else if (!SQ.stop.has(w) && !/^\d+$/.test(w)) it.words.push(w.replace(/s$/, ""));
    }
    return it;
  }
  function rankQ(cat, it, relax = {}) {
    return Object.entries(cat.products).map(([k, p]) => {
      const pr = it.usd ? p.price_usd : p.price;
      if (!relax.price && (it.max || it.min)) { if (pr == null || (it.max && pr > it.max) || (it.min && pr < it.min)) return null; }
      if (!relax.size && it.size && !((p.sizes || []).map((s) => String(s).toUpperCase()).includes(it.size) && !(p.out || []).map((s) => String(s).toUpperCase()).includes(it.size))) return null;
      const hay = norm([p.title, p.cat, p.fabric, p.print, p.color, (p.occ || []).join(" ")].join(" "));
      let sc = 0, need = 0;
      if (it.col) { need++; if (SQ.col[it.col].split(" ").some((c) => hay.includes(c))) sc += 3; }
      if (it.occ) { need++; if (SQ.occ[it.occ].split(" ").some((c) => hay.includes(c)) || norm((p.occ || []).join(" ")).includes(it.occ)) sc += 3; }
      if (it.cat) { need++; if (SQ.cat[it.cat].split(" ").some((c) => hay.includes(c.replace(/s$/, "")))) sc += 2; }
      for (const w of it.words) { need++; if (hay.includes(w)) sc += 1; }
      if (need && !sc) return null;
      return [k, p, sc + (p.in_stock === false ? 0 : 0.5)];
    }).filter(Boolean).sort((a, b) => b[2] - a[2]);
  }
  async function runSearch() {
    const raw = sin.value, q = norm(raw).trim(); if (!q) { sres.innerHTML = ""; return; }
    const cat = await catalog(), it = parseQ(raw);
    let hits = rankQ(cat, it), note = "";
    if (!hits.length && (it.max || it.min)) { hits = rankQ(cat, it, { price: true }); if (hits.length) note = "Is budget mein nahi mila – baaki options dikha rahe hain."; }
    if (!hits.length && it.size) { hits = rankQ(cat, it, { price: true, size: true }); if (hits.length) note = `Size ${it.size} abhi nahi – baaki sizes mein ye hain.`; }
    const chips = it.chips.length ? `<div class="sq-chips">${it.chips.map((c) => `<button type="button" class="pill" data-sq-x="${esc(c[1])}">${esc(c[0])} ✕</button>`).join("")}</div>` : "";
    sres.innerHTML = chips + (note ? `<p class="muted small">${esc(note)}</p>` : "") + (hits.length ? `<div class="grid">${hits.slice(0, 12).map(([k, p]) => miniCard(k, p)).join("")}</div>` : `<p class="muted">No styles found for “${esc(raw)}”. ${BK.wa ? `<a class="link" href="https://wa.me/${BK.wa}?text=${encodeURIComponent("Hi! I am looking for: " + raw)}" target="_blank" rel="noopener">Ask us on WhatsApp →</a>` : ""}</p>`);
    $$("[data-sq-x]", sres).forEach((b) => b.addEventListener("click", () => { sin.value = norm(sin.value).replace(b.dataset.sqX, " ").replace(/\s+/g, " ").trim(); runSearch(); }));
    paintWish(); track("Search", { search_string: raw });
  }
  try { const dq = new URLSearchParams(location.search).get("q"); if (dq && srm?.showModal) setTimeout(() => { srm.showModal(); document.documentElement.classList.add("locked"); sin.value = dq; runSearch(); }, 300); } catch {}
  let st;
  sin?.addEventListener("input", () => { clearTimeout(st); st = setTimeout(runSearch, 180); });
  $$("[data-sugg]").forEach((b) => b.addEventListener("click", () => { sin.value = b.dataset.sugg; runSearch(); }));
  $$("[data-open-search]").forEach((b) => b.addEventListener("click", () => { closeAll(); if (srm?.showModal) { srm.showModal(); document.documentElement.classList.add("locked"); setTimeout(() => sin?.focus(), 50); } }));
  $("[data-close-search]")?.addEventListener("click", () => srm.close());
  srm?.addEventListener("close", unlockIfFree);
  srm?.addEventListener("click", (e) => { if (e.target === srm) srm.close(); });

  // ---------- hero slider ----------
  const hero = $("[data-hero]");
  if (hero) {
    // scheduled banners: hide slides outside their start/end dates
    const dnow = new Date(Date.now() + 198e5).toISOString().slice(0, 10), allS = $$(".hero-slide", hero);
    const off = allS.filter((x) => (x.dataset.start && x.dataset.start > dnow) || (x.dataset.end && x.dataset.end < dnow));
    if (off.length && off.length < allS.length) { off.forEach((x) => x.remove()); const dots = $$("[data-hero-go]", hero); dots.slice(allS.length - off.length).forEach((d) => d.remove()); $$("[data-hero-go]", hero).forEach((d, k) => (d.dataset.heroGo = k)); const first = $(".hero-slide", hero); if (first) { first.classList.add("on"); first.inert = false; first.removeAttribute("aria-hidden"); } }
    const sl = $$(".hero-slide", hero), hd = $$("[data-hero-go]", hero); let hi = 0, ht;
    const track = $("[data-hero-track]", hero);
    const grid = () => sl.length > 1 && innerWidth > 900; // laptop: all banners side by side (same cards as phone)
    // banners 2+ load only when shown (or a few seconds after the page has loaded), so banner 1 gets the bandwidth
    const hLoad = (x) => x && x.querySelectorAll("img[data-gal][data-src]").forEach((im) => { if (im.dataset.srcset) { im.srcset = im.dataset.srcset; im.removeAttribute("data-srcset"); } im.src = im.dataset.src; im.removeAttribute("data-src"); });
    const hLater = () => { if (!LITE) setTimeout(() => hLoad(sl[1]), 3000); }; // only the next banner; the rest load when they rotate in
    if (document.readyState === "complete") hLater(); else addEventListener("load", hLater, { once: true });
    const show = (i) => { hi = (i + sl.length) % sl.length; if (grid()) sl.forEach((x) => { if (getComputedStyle(x).display !== "none") hLoad(x); }); else { hLoad(sl[hi]); if (!LITE) hLoad(sl[(hi + 1) % sl.length]); } if (grid()) { if (track) track.style.transform = ""; sl.forEach((x) => { x.classList.add("on"); x.removeAttribute("aria-hidden"); x.inert = false; }); return; } if (track) track.style.transform = `translateX(-${hi * 100}%)`; sl.forEach((x, k) => { x.classList.toggle("on", k === hi); x.setAttribute("aria-hidden", k !== hi); x.inert = k !== hi; }); hd.forEach((d, k) => d.classList.toggle("on", k === hi)); };
    addEventListener("resize", () => { show(hi); auto(); });
    const auto = () => { clearInterval(ht); if (grid()) return; if (sl.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) ht = setInterval(() => show(hi + 1), 5000); };
    $$("[data-hero-step]", hero).forEach((b) => b.addEventListener("click", () => { show(hi + +b.dataset.heroStep); auto(); }));
    hero.addEventListener("mouseenter", () => clearInterval(ht)); hero.addEventListener("mouseleave", auto);
    hero.addEventListener("focusin", () => clearInterval(ht)); hero.addEventListener("focusout", (e) => { if (!hero.contains(e.relatedTarget)) auto(); });
    hd.forEach((d) => d.addEventListener("click", () => { show(+d.dataset.heroGo); auto(); }));
    let x0 = null; hero.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    hero.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { show(hi + (dx < 0 ? 1 : -1)); auto(); } x0 = null; });
    show(0); auto();
  }

  // ---------- sign-in dialog (name + mobile, or Google) ----------
  const lm = $("[data-login-modal]"), lf = $("[data-login-form]"), ld = $("[data-login-done]");
  const openLogin = () => {
    if (!lm?.showModal) return; const u0 = getUser();
    lf.hidden = !!u0; ld.hidden = !u0; if (u0) $("[data-login-name]").textContent = (u0.name || "").split(" ")[0];
    if (!lm.open) { lm.showModal(); document.documentElement.classList.add("locked"); try { sessionStorage.setItem("bk_lp", "1"); } catch {} }
    if (!u0) loadGoogle();
  };
  $$("[data-open-login]").forEach((b) => b.addEventListener("click", () => { closeAll(); openLogin(); }));
  $$("[data-close-login]").forEach((b) => b.addEventListener("click", () => lm.close()));
  lm?.addEventListener("close", unlockIfFree);
  lm?.addEventListener("click", (e) => { if (e.target === lm) lm.close(); });
  $("[data-logout]")?.addEventListener("click", () => { setUser(null); lm.close(); toast("Signed out"); });
  lf?.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(lf)); for (const k in f) f[k] = String(f[k]).trim();
    if (!f.name || f.phone.replace(/\D/g, "").length < 7) { lf.reportValidity(); return; }
    const x = { name: f.name, phone: f.phone, email: f.email || getUser()?.email || "", consent: f.consent === "yes", via: getUser()?.via || "form" };
    setUser(x); sendSheet({ type: "signup", ...x, consent: x.consent ? "yes" : "no" });
    track("CompleteRegistration", { content_name: "sign-in" });
    toast(`Welcome, ${x.name.split(" ")[0]}!`); openLogin();
  });
  // Google sign-in (only when a Google Client ID is set in admin)
  let gLoaded = false;
  function loadGoogle() {
    const box = $("[data-google-btn]"); if (!BK.gid || !box || gLoaded) return; gLoaded = true;
    const sc = document.createElement("script"); sc.src = "https://accounts.google.com/gsi/client"; sc.async = true;
    sc.onload = () => { try {
      window.google.accounts.id.initialize({ client_id: BK.gid, callback: (r) => {
        try { const p = JSON.parse(decodeURIComponent(escape(atob(r.credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))))); 
          lf.name.value = p.name || ""; lf.email.value = p.email || ""; setUser({ ...(getUser() || {}), name: p.name, email: p.email, via: "google" }); lf.hidden = false; ld.hidden = true;
          sendSheet({ type: "google", name: p.name, email: p.email }); toast("Almost done – add your WhatsApp number"); lf.phone.focus(); } catch {}
      } });
      window.google.accounts.id.renderButton(box, { theme: "outline", size: "large", width: 300, text: "continue_with" });
    } catch {} };
    document.head.appendChild(sc);
  }
  // gentle invite once in 14 days (never on checkout)
  (() => {
    if (!BK.popup || getUser() || co || !lm || document.body.classList.contains("mirror-page") || document.body.classList.contains("feed-page") || document.body.classList.contains("dash-page")) return;
    let last = 0; try { last = +localStorage.getItem("bk_invite") || 0; } catch {}
    if (Date.now() - last < 14 * 864e5) return;
    const tryInvite = () => { try { if (sessionStorage.getItem("bk_xs")) return; } catch {} if (window.BKxo && window.BKxo()) return setTimeout(tryInvite, 15000); if (document.querySelector("dialog[open]") || document.documentElement.classList.contains("locked")) return setTimeout(tryInvite, 15000); try { localStorage.setItem("bk_invite", Date.now()); } catch {} openLogin(); };
    setTimeout(tryInvite, 25000);
  })();
  // checkout: fill saved details + note an unfinished checkout once
  if (co) {
    const u0 = getUser(), form = $("[data-co-form]");
    if (u0 && form) { for (const k of ["name", "phone", "email", "address", "city", "state", "pincode", "country"]) if (u0[k] && form[k] && !form[k].value) form[k].value = u0[k]; }
    let sent = false, sentEmail = "", sentConsent = false; // phone → order sheet once; email → saved again when it changes or consent is ticked
    form?.phone?.addEventListener("blur", async () => {
      if (sent) return; const ph = form.phone.value.replace(/\D/g, ""); if (ph.length < 7 || !form.name.value.trim()) return; sent = true;
      const cat = await catalog().catch(() => null);
      sendSheet({ type: "checkout_started", name: form.name.value.trim(), phone: form.phone.value.trim(), email: (form.email?.value || "").trim(), city: (form.city?.value || "").trim(), consent: $("[data-co-consent]")?.checked ? "yes" : "no", items: cat ? bag.map((i) => `${cat.products[i.slug]?.title} ${i.size || ""} x${i.qty}`).join("; ") : "" });
    });
    const emailLead = async () => {
      if (!bag.length) return; const em = (form.email?.value || "").trim(); if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em)) return; const ok = !!$("[data-co-consent]")?.checked;
      if (em === sentEmail && ok === sentConsent) return; sentEmail = em; sentConsent = ok;
      const cat = await catalog().catch(() => null);
      sendSheet({ type: "checkout_started", name: form.name.value.trim(), phone: form.phone.value.trim(), email: em, city: (form.city?.value || "").trim(), country: (form.country?.value || "").trim(), consent: $("[data-co-consent]")?.checked ? "yes" : "no", source: "checkout_email", items: cat ? bag.map((i) => `${cat.products[i.slug]?.title} ${i.size || ""} x${i.qty}`).join("; ") : "" });
    };
    form?.email?.addEventListener("blur", emailLead);
    $("[data-co-consent]")?.addEventListener("change", emailLead);
  }
  if ($("[data-prepaid-hint]") && !co) { try { const k = "bk_online"; const c = sessionStorage.getItem(k); const show = (v) => $$("[data-prepaid-hint]").forEach((h) => (h.hidden = !v)); if (c !== null) show(c === "1"); else fetch(url("api/payment-status"), { cache: "no-store" }).then((r) => r.ok ? r.json() : {}).then((j) => { const v = j.online === true; try { sessionStorage.setItem(k, v ? "1" : "0"); } catch {} show(v); }).catch(() => {}); } catch {} }
  paintUser();

  // ---------- delivery date estimate on the product page: ONE line, from bkEta() (same numbers as bag + checkout) ----------
  const pf = $("[data-pin-form]"), pin = $("[data-pin]"), pout = $("[data-deliv-out]");
  const etaEl = $("[data-eta]"), prodE = $("[data-product]");
  function paintPdpEta() {
    if (!etaEl || !prodE) return;
    if (isUSD() && prodE.dataset.intl !== "1") { etaEl.hidden = true; return; }
    const proc = ((prodE.dataset.proc || "").match(/(\d+)\D*(\d+)?/) || []).slice(1).filter(Boolean).map(Number);
    const custom = !!$(".size.on", prodE) && isCustom($(".size.on", prodE).dataset.size);
    const e = bkEta(custom, proc); let where = e.name;
    if (!e.intl) { try { const v = localStorage.getItem("bk_pin"); if (v && /^[1-9]\d{5}$/.test(v)) where = v; } catch {} }
    etaEl.hidden = false; etaEl.innerHTML = `Delivery to ${esc(where)}: <b>est. ${e.range}</b> <small>(about ${e.d[0] + e.t[0]}–${e.d[1] + e.t[1]} working days${custom ? ", custom fit" : ""})</small>`; const sub = $("[data-deliv-sub]"); if (sub) sub.hidden = true; // one delivery line: the dated one replaces the general one
  }
  if (pf) pf.addEventListener("submit", (e) => { e.preventDefault(); const v = (pin.value || "").replace(/\D/g, ""); if (!/^[1-9]\d{5}$/.test(v)) { pout.textContent = "Enter a valid 6-digit pincode."; return; } pout.textContent = ""; try { localStorage.setItem("bk_pin", v); } catch {} paintPdpEta(); });
  try { const sv = localStorage.getItem("bk_pin"); if (sv && pin) pin.value = sv; } catch {}
  document.addEventListener("bk:size", () => { try { paintPdpEta(); } catch {} });
  // ---------- EVENT DATE CHECK (21 Dec 2026): "Will it arrive before my wedding / event?" – instant, honest answer from the SAME bkEta() numbers ----------
  // ✅ arrives in time (+ last safe order date) · ⚠️ tight (WhatsApp us first, we confirm honestly) · ❌ too late for this piece. Nothing new is promised.
  (function eventCheck() {
    const box = etaEl && etaEl.closest("[data-deliv]");
    if (!box || !prodE || $("[data-ev]", box)) return;
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const BUF = 2; // keep 2 days spare before the event
    const wrap = document.createElement("div"); wrap.className = "ev-check"; wrap.setAttribute("data-ev", "");
    wrap.innerHTML = `<label class="ev-q" for="ev-date">Need it for a wedding or event? <span>Check your date:</span></label><input id="ev-date" type="date" data-ev-date min="${iso(new Date())}"><p class="ev-out" data-ev-out aria-live="polite" hidden></p>`;
    box.appendChild(wrap);
    const inp = $("[data-ev-date]", wrap), out = $("[data-ev-out]", wrap);
    try { const s = localStorage.getItem("bk_event"); if (s && s >= iso(new Date())) inp.value = s; } catch {}
    const title = (($("h1", document) || {}).textContent || document.title).replace(/\s+/g, " ").trim();
    function paint(user) {
      const v = inp.value; if (!v) { out.hidden = true; return; }
      const ev = new Date(v + "T12:00:00"); if (isNaN(ev)) return;
      const proc = ((prodE.dataset.proc || "").match(/(\d+)\D*(\d+)?/) || []).slice(1).filter(Boolean).map(Number);
      const sel = $(".size.on", prodE), custom = !!sel && isCustom(sel.dataset.size);
      const e = bkEta(custom, proc), pl = evPlan(e, ev), days = Math.round((ev - new Date()) / 864e5), cls = pl.cls;
      const msg = cls === "ok" ? `✅ <b>Yes – arrives in time.</b> Est. delivery ${e.range}, before your event on ${fmtEta(ev)}. Order by <b>${fmtEta(pl.last)}</b> to be safe${custom ? " (custom fit)" : ""}.`
        : cls === "tight" ? `⚠️ <b>Tight.</b> Est. delivery ${e.range} – your event is ${fmtEta(ev)}.${custom ? " A ready size is faster than custom fit." : ""} Message us your date before you order – we tell you honestly if we can make it.`
        : `❌ <b>Too close for this piece</b> (est. delivery ${e.range}, event ${fmtEta(ev)}).${custom ? " Try a ready size, or" : ""} Message us – we tell you honestly if anything can still reach you in time.`;
      const waTxt = `Hi Bahe Kurtiz! I need "${title}" for an event on ${fmtEta(ev)} (${e.name}). Can you make it? ${location.href}`;
      out.className = `ev-out ev-${cls}`; out.hidden = false;
      out.innerHTML = msg + (cls !== "ok" && BK.wa ? ` <a class="link" href="https://wa.me/${String(BK.wa).replace(/\D/g, "")}?text=${encodeURIComponent(waTxt)}" target="_blank" rel="noopener">WhatsApp us →</a>` : "");
      if (user) { try { localStorage.setItem("bk_event", v); } catch {} try { window.gtag && window.gtag("event", "event_date_check", { result: cls, days_to_event: days, country: e.cc }); } catch {} }
    }
    inp.addEventListener("change", () => paint(true));
    document.addEventListener("bk:size", () => { try { paint(false); } catch {} });
    paint(false);
  })();
  // ---------- EVENT PLANNER on wedding / festival guides (21 Dec 2026): reader types the event date → "order by <date>" for their country (ready sizes, same bkEta numbers) ----------
  (function guideEvent() {
    const look = $(".shop-look"), body = $(".post-body");
    if (!look || !body || !/wedding|mehndi|mehendi|sangeet|haldi|reception|engagement|shaadi|anand-karaj|nikah|eid|diwali|navratri|garba|karwa|lohri|pongal|sankranti|holi|teej|festival|party|christmas|new-year|basant|vasant|republic-day|valentine|galentine|date-night/i.test(location.pathname)) return;
    const box = document.createElement("div"); box.className = "ev-check ev-guide"; box.setAttribute("data-ev-guide", "");
    box.innerHTML = `<label class="ev-q" for="evg-date">When is your event? <span>We tell you the last day to order.</span></label><input id="evg-date" type="date" min="${isoDay(new Date())}"><p class="ev-out" aria-live="polite" hidden></p>`;
    look.parentNode.insertBefore(box, look.nextSibling); // after the photos – photos stay on the first screen (22 Dec)
    const inp = $("input", box), out = $(".ev-out", box);
    try { const s = localStorage.getItem("bk_event"); if (s && s >= isoDay(new Date())) inp.value = s; } catch {}
    const paint = (user) => {
      if (!inp.value) { out.hidden = true; return; }
      const ev = new Date(inp.value + "T12:00:00"); if (isNaN(ev)) return;
      const e = bkEta(false), pl = evPlan(e, ev), to = e.name;
      const shop = look.querySelector("a[href]") ? " Pick from the looks below." : "";
      const wa = BK.wa ? ` <a class="link" href="https://wa.me/${String(BK.wa).replace(/\D/g, "")}?text=${encodeURIComponent(`Hi Bahe Kurtiz! My event is on ${fmtEta(ev)} (${to}). What can still reach me in time? ${location.href}`)}" target="_blank" rel="noopener">WhatsApp us →</a>` : "";
      out.className = `ev-out ev-${pl.cls}`; out.hidden = false;
      out.innerHTML = pl.cls === "ok" ? `✅ <b>Order by ${fmtEta(pl.last)}</b> for delivery to ${esc(to)} before ${fmtEta(ev)} (ready sizes; custom fit needs a few days more).${shop}`
        : pl.cls === "tight" ? `⚠️ <b>Tight for ${esc(to)}</b> – if you order today, est. delivery ${e.range}. Message us your date first – we tell you honestly what can make it.${wa}`
        : `❌ <b>Very close</b> – standard delivery to ${esc(to)} is ${e.range}. Message us – we tell you honestly if anything can still reach you.${wa}`;
      if (user) { try { localStorage.setItem("bk_event", inp.value); } catch {} try { window.gtag && window.gtag("event", "event_date_check", { result: pl.cls, place: "guide", country: e.cc }); } catch {} }
    };
    inp.addEventListener("change", () => paint(true)); paint(false);
  })();
  // ---------- Clarity dead clicks (22 Dec 2026): the top announcement strip was tapped but did nothing → it now opens the shop (retail) or the wholesale enquiry (B2B / Russia notes) ----------
  $$(".announce-track").forEach((tr) => { const b2b = /wholesale|private label|bulk/i.test(tr.textContent || ""), to = b2b ? (/^\/wholesale\/?$/.test(location.pathname) ? "#enquiry" : url("wholesale/") + "#enquiry") : url("shop/");
    tr.style.cursor = "pointer"; tr.setAttribute("role", "link"); tr.setAttribute("tabindex", "0"); tr.setAttribute("aria-label", b2b ? "Wholesale enquiry" : "Shop the collection");
    const go = (e) => { if (e.target.closest("a,button")) return; if (to.startsWith("#")) { const el = $(to); if (el) el.scrollIntoView({ behavior: "smooth" }); } else location.href = to; };
    tr.addEventListener("click", go); tr.addEventListener("keydown", (e) => { if (e.key === "Enter") go(e); }); });
  // ---------- checkout: type the pincode → city + state fill themselves (India) ----------
  if (co) { const f3 = $("[data-co-form]");
    if (f3?.pincode) {
      const ST = { 11: "Delhi", 12: "Haryana", 13: "Haryana", 14: "Punjab", 15: "Punjab", 16: "Punjab", 17: "Himachal Pradesh", 18: "Jammu and Kashmir", 19: "Jammu and Kashmir", 20: "Uttar Pradesh", 21: "Uttar Pradesh", 22: "Uttar Pradesh", 23: "Uttar Pradesh", 24: "Uttar Pradesh", 25: "Uttar Pradesh", 26: "Uttar Pradesh", 27: "Uttar Pradesh", 28: "Uttar Pradesh", 30: "Rajasthan", 31: "Rajasthan", 32: "Rajasthan", 33: "Rajasthan", 34: "Rajasthan", 36: "Gujarat", 37: "Gujarat", 38: "Gujarat", 39: "Gujarat", 40: "Maharashtra", 41: "Maharashtra", 42: "Maharashtra", 43: "Maharashtra", 44: "Maharashtra", 45: "Madhya Pradesh", 46: "Madhya Pradesh", 47: "Madhya Pradesh", 48: "Madhya Pradesh", 49: "Chhattisgarh", 50: "Telangana", 51: "Andhra Pradesh", 52: "Andhra Pradesh", 53: "Andhra Pradesh", 56: "Karnataka", 57: "Karnataka", 58: "Karnataka", 59: "Karnataka", 60: "Tamil Nadu", 61: "Tamil Nadu", 62: "Tamil Nadu", 63: "Tamil Nadu", 64: "Tamil Nadu", 67: "Kerala", 68: "Kerala", 69: "Kerala", 70: "West Bengal", 71: "West Bengal", 72: "West Bengal", 73: "West Bengal", 74: "West Bengal", 75: "Odisha", 76: "Odisha", 77: "Odisha", 78: "Assam", 80: "Bihar", 81: "Jharkhand", 82: "Jharkhand", 83: "Jharkhand", 84: "Bihar", 85: "Bihar" };
      const ST3 = { 160: "Chandigarh", 194: "Ladakh", 403: "Goa", 605: "Puducherry", 737: "Sikkim", 790: "Arunachal Pradesh", 791: "Arunachal Pradesh", 792: "Arunachal Pradesh", 793: "Meghalaya", 794: "Meghalaya", 795: "Manipur", 796: "Mizoram", 797: "Nagaland", 798: "Nagaland", 799: "Tripura", 244: "Uttarakhand", 246: "Uttarakhand", 247: "Uttarakhand", 248: "Uttarakhand", 249: "Uttarakhand", 262: "Uttarakhand", 263: "Uttarakhand" };
      const put = (el, v) => { if (el && v && (!el.value || el.dataset.auto === "1")) { el.value = v; el.dataset.auto = "1"; el.dispatchEvent(new Event("input", { bubbles: true })); } };
      [f3.city, f3.state].forEach((el) => el?.addEventListener("input", (e) => { if (e.isTrusted) el.dataset.auto = ""; }));
      let lastPin = "";
      const fillPin = async () => { if (isUSD()) return; const v = (f3.pincode.value || "").replace(/\D/g, ""); if (!/^[1-9]\d{5}$/.test(v) || v === lastPin) return; lastPin = v;
        put(f3.state, ST3[v.slice(0, 3)] || ST[v.slice(0, 2)] || "");
        try { const r = await fetch("/api/pin?p=" + v); if (!r.ok) return; const j = await r.json(); if (v !== lastPin) return; put(f3.city, j.city); put(f3.state, j.state); } catch {} };
      f3.pincode.addEventListener("input", fillPin); f3.pincode.addEventListener("change", fillPin); setTimeout(fillPin, 400);
    } }
  if (co) { try { const sv = localStorage.getItem("bk_pin"); const f2 = $("[data-co-form]"); if (sv && f2?.pincode && !f2.pincode.value && !isUSD()) f2.pincode.value = sv; } catch {} }

  // ---------- sold-out size → notify me on WhatsApp ----------
  function openNotify(slug, sz) {
    let box = $("[data-notify]");
    if (!box) { box = document.createElement("div"); box.className = "notify"; box.setAttribute("data-notify", ""); $(".sizes")?.after(box); }
    const u0 = getUser() || {};
    box.innerHTML = `<p><b>Size ${esc(sz)} is sold out.</b> Get a WhatsApp message when it is back.</p><div class="pin-row"><input type="tel" placeholder="WhatsApp number" value="${esc(u0.phone || "")}" maxlength="18" data-n-phone><button class="btn" type="button" data-n-go>Notify me</button></div><label class="check"><input type="checkbox" data-n-ok> Yes, message me on WhatsApp about this size</label><input type="email" placeholder="Email (optional)" value="${esc(u0.email || "")}" maxlength="120" data-n-email style="margin-top:8px;width:100%">`;
    $("[data-n-go]", box).onclick = () => { const ph = $("[data-n-phone]", box).value.trim(); if (ph.replace(/\D/g, "").length < 7 || !$("[data-n-ok]", box).checked) { toast("Enter your WhatsApp number and tick the box"); return; } sendSheet({ type: "restock", name: u0.name || "", phone: ph, items: `${slug} | size ${sz}`, consent: "yes" }); bkNotify({ kind: "restock", product: slug, size: sz, phone: ph, name: u0.name || "" }); const em = ($("[data-n-email]", box)?.value || "").trim(); if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) fetch(url("api/subscribe"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type: "restock", email: em, name: u0.name || "", consent: "yes", source: `${slug} | ${sz}` }), keepalive: true }).catch(() => {}); box.innerHTML = `<p>✓ Done! We will message you when size ${esc(sz)} is back.</p>`; };
  }

  // ---------- share: ask family on WhatsApp, copy link, add complete look ----------
  $("[data-share]")?.addEventListener("click", async () => {
    const title = $(".buybox h1")?.textContent || document.title, link = location.origin + location.pathname + "?utm_source=whatsapp&utm_medium=share&utm_campaign=ask_family";
    const text = `Kaisa lag raha hai? 👗 ${title}\n${link}`;
    try { const im = $(".slide img"); if (navigator.canShare && im) { const b = await (await fetch(im.currentSrc || im.src)).blob(); const file = new File([b], "bahe-kurtiz.jpg", { type: b.type || "image/jpeg" }); if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return; } } } catch (e) { if (e?.name === "AbortError") return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  });
  $("[data-copy-link]")?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(location.origin + location.pathname); toast("Link copied"); } catch { toast(location.href); } });
  $("[data-add-look]")?.addEventListener("click", async (e) => {
    const slugs = e.currentTarget.dataset.addLook.split(",");
    const cat = await catalog().catch(() => null); if (!cat) return; const mySize = $(".size.on")?.dataset.size || "";
    if ($$(".size").length && !mySize) { toast("Please select your size first"); $(".sizes")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    const b = [...bag]; for (const sl of slugs) { const p = cat.products[sl]; if (!p || !p.price) continue; const sz = p.sizes?.includes(mySize) ? mySize : (p.sizes?.length ? p.sizes[0] : ""); const f = b.find((i) => i.slug === sl && i.size === sz); if (f) f.qty++; else b.push({ slug: sl, size: sz, qty: 1 }); }
    setBag(b); openCart(); toast("Complete look added – check sizes in your bag");
  });

  // ---------- share wishlist (#ids=…) ----------
  const wg = $("[data-wish-grid]");
  if (wg) {
    const m = location.hash.match(/ids=([\w,-]+)/);
    if (m) { const ids = m[1].split(",").filter(Boolean).slice(0, 40); (async () => { const cat = await catalog().catch(() => null); if (!cat) return; const ok = ids.filter((x) => cat.products[x]); if (!ok.length) return; ($("[data-wish-empty]") || wg).insertAdjacentHTML("beforebegin", `<div class="shared-wish"><p><b>Someone shared these picks with you 💝</b></p><button class="btn btn-ghost" type="button" data-wish-all>Save all to my wishlist</button></div><div class="grid">${ok.map((x) => miniCard(x, cat.products[x])).join("")}</div><h2 class="mt">My wishlist</h2>`); $("[data-wish-all]").onclick = () => { setW([...new Set([...ok, ...getW()])]); renderWishPage(); toast("Saved"); }; paintWish(); })(); }
    const sb = document.createElement("button"); sb.className = "btn btn-wa"; sb.type = "button"; sb.textContent = "Share my wishlist on WhatsApp";
    sb.onclick = () => { const w = getW(); if (!w.length) { toast("Your wishlist is empty"); return; } const link = `${location.origin}${location.pathname}#ids=${w.join(",")}`; window.open(`https://wa.me/?text=${encodeURIComponent("Meri pasand dekho 💝 " + link)}`, "_blank", "noopener"); };
    wg.after(sb);
  }

  // ---------- festival countdown ----------
  const fest = $("[data-fest]");
  if (fest) { const d = new Date((isUSD() ? fest.dataset.us : fest.dataset.in) + "T23:59:59"); const left = Math.ceil((d - new Date()) / 864e5); const el = $("[data-fest-left]", fest); if (left < 0) fest.remove(); else if (el) el.textContent = left === 0 ? "· last day!" : `· ${left} day${left > 1 ? "s" : ""} left`; }

  // ---------- installable app ----------
  // ---------- Help me choose: shortlist up to 3 outfits, friends vote from one WhatsApp link ----------
  { const CK = "bk_choose", read = () => { try { return JSON.parse(localStorage.getItem(CK) || "[]").filter((x) => x && x.s).slice(0, 3); } catch { return []; } },
      save = (l) => { try { localStorage.setItem(CK, JSON.stringify(l.slice(0, 3))); } catch {} }, btns = $$("[data-choose]");
    const pollId = (l) => { const k = l.map((x) => x.s).join(","); let o = {}; try { o = JSON.parse(localStorage.getItem("bk_choose_id") || "{}"); } catch {}
      if (o.k === k && /^[a-z0-9]{8,16}$/.test(o.id || "")) return o.id;
      const id = Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => (b % 36).toString(36)).join(""); try { localStorage.setItem("bk_choose_id", JSON.stringify({ k, id })); } catch {} return id; };
    const label = () => { const l = read(); btns.forEach((b) => { const on = l.some((x) => x.s === b.dataset.choose); b.classList.toggle("on", on); const t = $("[data-choose-txt]", b); if (t) t.textContent = on ? `In your shortlist (${l.length}/3) · Ask friends` : "Help me choose – ask friends"; }); };
    let dlg;
    const open = () => { const l = read();
      if (!dlg) { dlg = document.createElement("dialog"); dlg.className = "size-modal choose-modal"; document.body.appendChild(dlg);
        dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("[data-cx]")) dlg.close(); const rm = e.target.closest("[data-crm]"); if (rm) { const x = read(); x.splice(+rm.dataset.crm, 1); save(x); label(); open(); }
          if (e.target.closest("[data-ccopy]")) { const a = $("[data-cshare]", dlg); try { navigator.clipboard.writeText(a.dataset.link); toast("Link copied"); } catch { prompt("Copy this link", a.dataset.link); } }
          if (e.target.closest("[data-cshare]")) track("Share", { method: "WhatsApp", content_type: "shortlist", item_id: read().map((x) => x.s).join(",") }); });
        dlg.addEventListener("close", unlockIfFree); }
      const link = l.length >= 2 ? `${location.origin}${url("choose/")}?p=${l.map((x) => x.s).join(",")}&id=${pollId(l)}` : "";
      const wa = "https://wa.me/?text=" + encodeURIComponent(`Help me choose! 💬 Which outfit should I pick? Tap your favourite (no login needed): ${link}`);
      dlg.innerHTML = `<div class="size-box"><div class="drawer-head"><h2>Help me choose</h2><button class="icon-btn" type="button" data-cx aria-label="Close">✕</button></div>
        <p class="muted">Shortlist up to 3 outfits and send one link on WhatsApp. Friends tap to vote, no login needed.</p>
        <ul class="choose-list">${l.map((x, i) => `<li><img src="${esc(x.i)}" alt="" width="60" height="80" decoding="async"><span>${esc(x.t)}</span><button type="button" class="link" data-crm="${i}">Remove</button></li>`).join("")}</ul>
        ${l.length < 3 ? `<p class="choose-hint muted small">${l.length < 2 ? "Add at least one more outfit: open another style and tap “Help me choose”." : "You can add one more outfit, or ask your friends now."}</p>` : ""}
        <div class="choose-actions">${link ? `<a class="btn btn-wa btn-block" href="${esc(wa)}" target="_blank" rel="noopener" data-cshare data-link="${esc(link)}">Ask friends on WhatsApp</a><button class="btn btn-ghost btn-block" type="button" data-ccopy>Copy link</button>` : `<a class="btn btn-block" href="${url("shop/")}">Browse more styles</a>`}</div></div>`;
      if (!dlg.open) { dlg.showModal(); document.documentElement.classList.add("locked"); } };
    btns.forEach((b) => b.addEventListener("click", () => { const l = read(), s = b.dataset.choose;
      if (!l.some((x) => x.s === s)) { if (l.length >= 3) { toast("Your shortlist already has 3 outfits – remove one first"); } else { l.push({ s, t: b.dataset.chooseT || "", i: b.dataset.chooseI || "" }); save(l); toast(`Added to your shortlist (${l.length}/3)`); } }
      label(); open(); }));
    label(); }

  // ---------- photos ahead of the scroll ----------
  // native lazy-loading starts late (very late in Safari), so photos about one screen ahead switch to eager loading;
  // horizontal rows (new arrivals, trending…) load all their photos once the row comes near
  if ("IntersectionObserver" in window) {
    const eager = (root) => root.querySelectorAll('img[loading="lazy"]').forEach((im) => { im.loading = "eager"; });
    const aio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.tagName === "IMG" ? (e.target.loading = "eager") : eager(e.target); aio.unobserve(e.target); } }), { rootMargin: "120% 0px 120% 0px" });
    $$(".scroller, .trend-row, .stories-row, .circles-row").forEach((r) => aio.observe(r));
    $$('img[loading="lazy"]').forEach((im) => { if (!im.closest(".scroller, .trend-row, .stories-row, .circles-row")) aio.observe(im); });
  }

  if ("serviceWorker" in navigator && location.protocol === "https:") { const swReg = () => navigator.serviceWorker.register(url("sw.js")).catch(() => {}); if (document.readyState === "complete") swReg(); else addEventListener("load", swReg, { once: true }); }

  // ---------- QR codes (craft passport + printable tags) ----------
  let qrLib;
  const loadQR = () => (qrLib ||= new Promise((res, rej) => { if (window.QRCode) return res(); const sc = document.createElement("script"); sc.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); }));
  const drawQR = (root = document) => { const boxes = $$("[data-qr-box]", root).filter((b) => !b.dataset.done); if (!boxes.length) return; loadQR().then(() => boxes.forEach((b) => { b.dataset.done = 1; try { new window.QRCode(b, { text: b.dataset.qr, width: 112, height: 112, colorDark: "#0e5b59", colorLight: "#ffffff" }); } catch {} })).catch(() => {}); };
  $("[data-passport]")?.addEventListener("toggle", (e) => { if (e.target.open) drawQR(e.target); });
  if (document.body.classList.contains("tags-page")) drawQR();

  // ---------- voice search (Hindi + English) ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = $("[data-mic]");
  if (SR && mic && sin) {
    mic.hidden = false;
    const HI = { "कुर्ती": "kurti", "कुर्ता": "kurta", "ड्रेस": "dress", "सूट": "set", "सेट": "set", "सूती": "cotton", "कॉटन": "cotton", "रेयॉन": "rayon", "लिनन": "linen", "जॉर्जेट": "georgette", "अनारकली": "anarkali", "दुपट्टा": "dupatta", "प्लाज़ो": "palazzo", "पलाज़ो": "palazzo", "प्रिंट": "print", "ब्लॉक": "block", "बगरू": "bagru", "दाबू": "dabu", "सांगानेरी": "sanganeri", "लाल": "red", "नीला": "blue", "नीली": "blue", "हरा": "green", "हरी": "green", "पीला": "yellow", "पीली": "yellow", "गुलाबी": "pink", "काला": "black", "काली": "black", "सफ़ेद": "white", "सफेद": "white", "मैरून": "maroon", "शादी": "wedding", "त्योहार": "festive", "ऑफिस": "office" };
    mic.addEventListener("click", () => {
      const r = new SR(); r.lang = "hi-IN"; r.interimResults = false; r.maxAlternatives = 1;
      mic.classList.add("listening"); sin.placeholder = "Boliye… (Hindi ya English)";
      r.onresult = (e) => { let t = e.results[0][0].transcript || ""; t = t.replace(/(\d[\d,]*)\s*(से कम|se kam|ke andar|के अंदर|under)/gi, "").split(/\s+/).map((w) => HI[w] || w).join(" ").trim(); sin.value = t; runSearch(); };
      r.onend = () => { mic.classList.remove("listening"); sin.placeholder = "Search kurtis, dresses, block print, cotton…"; };
      r.onerror = () => toast("Mic not available – please type"); try { r.start(); } catch {}
    });
  }

  // ---------- "Picked for you" (from what this visitor viewed) ----------
  (async () => {
    const fy = $("[data-foryou]"); if (!fy) return; const seen = getR(); if (!seen.length) return;
    const cat = await catalog().catch(() => null); if (!cat) return;
    const likes = { cat: {}, fab: {} }; seen.forEach((k) => { const p = cat.products[k]; if (!p) return; likes.cat[p.cat] = (likes.cat[p.cat] || 0) + 2; if (p.fabric) likes.fab[p.fabric] = (likes.fab[p.fabric] || 0) + 1; });
    const onPage = new Set($$(".card[data-slug]").map((c) => c.dataset.slug)); /* UX audit 9 Dec: no dress the homepage already shows */
    const ranked = Object.entries(cat.products).filter(([k, p]) => !seen.includes(k) && !onPage.has(k) && p.price).map(([k, p]) => [k, (likes.cat[p.cat] || 0) + (likes.fab[p.fabric] || 0)]).filter(([, sc]) => sc > 0).sort((a, b) => b[1] - a[1]).slice(0, 8);
    if (ranked.length < 2) return; $("[data-foryou-grid]").innerHTML = ranked.map(([k]) => miniCard(k, cat.products[k])).join(""); fy.hidden = false; paintWish();
  })();

  // ---------- Style Finder (3 taps) ----------
  const fm = $("[data-finder]"), fb = $("[data-finder-body]");
  if (fm && fb) {
    const ans = {};
    const steps = [
      { k: "occ", q: "What is the occasion?", opts: () => (BK.occasions?.length ? BK.occasions : ["Daily", "Office", "Festive"]).concat(["Anything"]) },
      { k: "fab", q: "Which fabric do you like?", opts: () => (BK.fabrics?.length ? BK.fabrics : ["Cotton", "Rayon"]).slice(0, 8).concat(["Any fabric"]) },
      { k: "bud", q: "Your budget?", opts: () => (isUSD() ? ["Under $30", "$30–55", "$55+", "Any budget"] : ["Under ₹999", "₹1,000–1,999", "₹2,000+", "Any budget"]) },
    ];
    const show = async (n) => {
      if (n < steps.length) { const st = steps[n]; fb.innerHTML = `<p class="eyebrow">Step ${n + 1} of 3</p><h2>${esc(st.q)}</h2><div class="finder-opts">${st.opts().map((o) => `<button class="pill" type="button" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>`; $$("[data-o]", fb).forEach((b) => b.onclick = () => { ans[st.k] = b.dataset.o; show(n + 1); }); return; }
      const cat = await catalog().catch(() => null); if (!cat) { fb.innerHTML = "<p>Please check your internet and try again.</p>"; return; }
      const inBud = (p) => { const v = isUSD() ? p.price_usd : p.price; if (v == null) return false; const b = ans.bud || ""; if (/Any/.test(b)) return true; if (isUSD()) return /Under/.test(b) ? v < 30 : /30/.test(b) && /55/.test(b) ? v >= 30 && v <= 55 : v > 55; return /Under/.test(b) ? v < 1000 : /1,000/.test(b) ? v >= 1000 && v < 2000 : v >= 2000; };
      let hits = Object.entries(cat.products).filter(([, p]) => (/Anything/.test(ans.occ) || (p.occ || []).includes(ans.occ)) && (/Any fabric/.test(ans.fab) || p.fabric === ans.fab) && inBud(p));
      let note = ""; if (!hits.length) { hits = Object.entries(cat.products).filter(([, p]) => inBud(p)); note = `<p class="muted">No exact match yet – here are styles in your budget.</p>`; }
      fb.innerHTML = `<p class="eyebrow">Your picks</p><h2>${hits.length} styles for you</h2>${note}<div class="grid finder-grid">${hits.slice(0, 12).map(([k, p]) => miniCard(k, p)).join("")}</div><button class="btn btn-ghost" type="button" data-f-again>Start again</button>`;
      $("[data-f-again]", fb).onclick = () => show(0); paintWish(); track("Search", { search_string: `finder ${ans.occ}|${ans.fab}|${ans.bud}` });
    };
    $$("[data-open-finder]").forEach((b) => b.addEventListener("click", () => { show(0); fm.showModal(); document.documentElement.classList.add("locked"); }));
    $("[data-close-finder]")?.addEventListener("click", () => fm.close());
    fm.addEventListener("close", unlockIfFree); fm.addEventListener("click", (e) => { if (e.target === fm) fm.close(); });
  }

  // ---------- refer & earn ----------
  const myCode = () => { const u0 = getUser(); if (!u0?.phone) return ""; const d = u0.phone.replace(/\D/g, "").slice(-10); let h = 7; for (const ch of d + "bk") h = (h * 31 + ch.charCodeAt(0)) >>> 0; return "BK" + h.toString(36).toUpperCase().slice(-5); };
  const myLink = (path = "") => `${location.origin}/${path}?ref=${myCode()}`;
  const ro = $("[data-refer-out]");
  const paintRefer = () => {
    if (!ro) return; const code = myCode(); if (!code) return;
    const link = myLink();
    ro.innerHTML = `<p class="eyebrow">Your personal link</p><div class="ref-link"><input readonly value="${esc(link)}" aria-label="Your referral link"><button class="btn" type="button" data-ref-copy>Copy</button></div><p>Your code: <b>${code}</b></p><div class="hero-cta"><a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(document.documentElement.classList.contains("usd") ? `Have a look at Bahe Kurtiz – handmade kurtis, Anarkalis and kurta sets from Jaipur 🌸 Use my link to get a welcome offer on your first order: ${link}` : `Bahe Kurtiz dekho – Jaipur ke handmade kurtis, Anarkali aur kurta sets 🌸 Mere link se pehle order par welcome offer milega: ${link}`)}">Share on WhatsApp</a><button class="btn btn-ghost" type="button" data-status-home>Make WhatsApp Status</button></div>`;
    $("[data-ref-copy]", ro).onclick = async () => { try { await navigator.clipboard.writeText(link); toast("Link copied"); } catch { toast(link); } };
    $("[data-status-home]", ro).onclick = () => makeStatus(null);
    try { if (localStorage.getItem("bk_ref_sent") !== code) { sendSheet({ type: "referrer", name: getUser()?.name || "", phone: getUser()?.phone || "", ref: code }); localStorage.setItem("bk_ref_sent", code); } } catch {}
  };
  paintRefer();
  const _setUser = setUser; // repaint after sign-in
  lf?.addEventListener("submit", () => setTimeout(paintRefer, 50));

  // ---------- "Make WhatsApp Status" image (1080×1920) ----------
  async function makeStatus(prodEl) {
    toast("Making your status…");
    const W = 1080, H = 1920, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
    const grad = g.createLinearGradient(0, 0, W, H); grad.addColorStop(0, "#093f3e"); grad.addColorStop(1, "#147370"); g.fillStyle = grad; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(232,201,131,.12)"; for (let y = 60; y < H; y += 140) for (let x = (y / 140) % 2 ? 130 : 60; x < W; x += 140) { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); }
    const load = (src) => new Promise((res) => { if (!src) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
    const title = prodEl ? ($(".buybox h1")?.textContent || "").trim() : "Hand block printed in Jaipur";
    const priceEl = prodEl ? $(".pdp-price " + (isUSD() ? ".cur-usd .price" : ".cur-inr .price"), document) || $(".pdp-price .price") : null;
    const price = priceEl ? priceEl.textContent.trim() : "";
    const imgSrc = prodEl ? ($(".slide img")?.currentSrc || $(".slide img")?.src) : ($(".hero-slide img")?.currentSrc || "");
    const im = await load(imgSrc), logo = await load($(".logo-img")?.src);
    // photo card
    const cx = 90, cy = 210, cw = W - 180, ch = 1180; g.save(); g.beginPath(); g.roundRect ? g.roundRect(cx, cy, cw, ch, 36) : g.rect(cx, cy, cw, ch); g.clip(); g.fillStyle = "#f6efe2"; g.fillRect(cx, cy, cw, ch);
    if (im) { const r = Math.max(cw / im.width, ch / im.height), iw = im.width * r, ih = im.height * r; g.drawImage(im, cx + (cw - iw) / 2, cy + (ch - ih) / 5, iw, ih); } g.restore();
    if (logo) { const lw = 360, lh = lw * logo.height / logo.width; g.save(); g.filter = "brightness(0) invert(1)"; g.drawImage(logo, (W - lw) / 2, 60, lw, lh); g.restore(); }
    g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "600 58px Georgia, serif";
    const words = title.split(" "); let line = "", y = 1480; const lines = []; for (const w of words) { const t = line ? line + " " + w : w; if (g.measureText(t).width > W - 160) { lines.push(line); line = w; } else line = t; } lines.push(line); lines.slice(0, 2).forEach((l, k) => g.fillText(l, W / 2, y + k * 70));
    if (price) { g.fillStyle = "#e8c983"; g.font = "700 72px Georgia, serif"; g.fillText(price, W / 2, y + 170); }
    g.fillStyle = "#e3eeeb"; g.font = "500 38px system-ui, sans-serif"; g.fillText("Hand block printed in Sanganer, Jaipur", W / 2, 1760);
    const code = myCode(); g.fillStyle = "#fff"; g.font = "600 44px system-ui, sans-serif"; g.fillText(`${location.host}${code ? "  ·  code " + code : ""}`, W / 2, 1840);
    cv.toBlob(async (b) => {
      if (!b) return; const file = new File([b], "bahe-kurtiz-status.jpg", { type: "image/jpeg" });
      const link = prodEl ? location.origin + location.pathname + (code ? "?ref=" + code : "") : myLink();
      try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: link }); return; } } catch (e) { if (e?.name === "AbortError") return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "bahe-kurtiz-status.jpg"; a.click(); toast("Status image saved – add it to WhatsApp status");
    }, "image/jpeg", 0.9);
  }
  $("[data-status]")?.addEventListener("click", () => makeStatus($(".product")));

  // ---------- festival calendar (.ics, made on the phone, nothing sent) ----------
  $("[data-ics]")?.addEventListener("click", () => {
    const fs_ = BK.fests || []; if (!fs_.length) return;
    const d8 = (d) => d.replace(/-/g, "");
    const ev = fs_.map((f, k) => `BEGIN:VEVENT\r\nUID:bk-${d8(f.date)}-${k}@bahekurtiz\r\nDTSTAMP:${d8(new Date().toISOString().slice(0, 10))}T000000Z\r\nDTSTART;VALUE=DATE:${d8(f.date)}\r\nSUMMARY:${f.name}\r\nDESCRIPTION:Festive outfits from ${BK.brand}: ${location.origin}/\r\nBEGIN:VALARM\r\nTRIGGER:-P14D\r\nACTION:DISPLAY\r\nDESCRIPTION:${f.name} in 2 weeks – order your outfit\r\nEND:VALARM\r\nEND:VEVENT`).join("\r\n");
    const blob = new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//${BK.brand}//Festivals//EN\r\n${ev}\r\nEND:VCALENDAR`], { type: "text/calendar" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "bahe-festivals.ics"; a.click(); toast("Calendar file saved – open it to add reminders");
  });

  // ---------- e-gift card ----------
  const gcf = $("[data-gc-form]");
  gcf?.addEventListener("submit", (e) => {
    e.preventDefault(); if (!gcf.reportValidity()) return; const f = Object.fromEntries(new FormData(gcf)); for (const k in f) f[k] = String(f[k]).trim();
    const amt = isUSD() ? (f.amt_usd || "") : (f.amt || "");
    const txt = `GIFT CARD order\n\nAmount: ${amt}${isUSD() ? " USD" : ""}\nFor: ${f.to}${f.to_phone ? " (" + f.to_phone + ")" : ""}\nMessage: ${f.msg || "-"}\n\nFrom: ${f.from}\nPhone: ${f.from_phone}\nPayment: prepaid – please share payment details${refText()}`;
    sendSheet({ type: "gift_card", name: f.from, phone: f.from_phone, items: `Gift card ${amt} for ${f.to}`, consent: "no" });
    if (BK.wa) window.open(`https://wa.me/${BK.wa}?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
  });
  const gcm = $("[data-gc-make]");
  gcm?.addEventListener("submit", async (e) => {
    e.preventDefault(); if (!gcm.reportValidity()) return; const f = Object.fromEntries(new FormData(gcm)); for (const k in f) f[k] = String(f[k]).trim();
    const W = 1200, H = 750, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#3b0d1f"); gr.addColorStop(1, "#7a1f3d"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(232,201,131,.14)"; for (let y = 40; y < H; y += 110) for (let x = (y / 110) % 2 ? 95 : 40; x < W; x += 110) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); }
    g.strokeStyle = "#e8c983"; g.lineWidth = 4; g.strokeRect(36, 36, W - 72, H - 72);
    const logo = await new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = $(".logo-img")?.src || ""; });
    if (logo) { const lw = 300, lh = lw * logo.height / logo.width; g.save(); g.filter = "brightness(0) invert(1)"; g.drawImage(logo, 80, 80, lw, lh); g.restore(); }
    g.fillStyle = "#e8c983"; g.font = "600 40px system-ui, sans-serif"; g.fillText("E-GIFT CARD", 80, 300);
    g.fillStyle = "#fff"; g.font = "600 76px Georgia, serif"; g.fillText(`For ${f.to}`, 80, 400);
    g.fillStyle = "#e8c983"; g.font = "700 96px Georgia, serif"; g.fillText(f.amt, 80, 520);
    g.fillStyle = "#fff"; g.font = "600 40px ui-monospace, monospace"; g.fillText(`Code: ${f.code}`, 80, 610);
    g.font = "400 30px system-ui, sans-serif"; g.fillStyle = "#f6e7c8"; g.fillText(`Redeem: ${location.host}/redeem/?c=${f.code}`, 80, 670);
    cv.toBlob(async (b) => { const file = new File([b], "bahe-gift-card.png", { type: "image/png" }); const link = `${location.origin}/redeem/?c=${encodeURIComponent(f.code)}`;
      try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: `🎁 A gift for you from ${BK.brand}! ${link}` }); return; } } catch (er) { if (er?.name === "AbortError") return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "bahe-gift-card.png"; a.click(); toast("Gift card image saved"); }, "image/png");
  });
  const rd = $("[data-redeem]");
  if (rd) { const c = new URLSearchParams(location.search).get("c"); if (c && /^[A-Za-z0-9-]{4,24}$/.test(c)) { try { localStorage.setItem("bk_gc", c); } catch {} $("[data-redeem-code]").textContent = c; } }

  // ---------- stories (tap through, hold to pause, swipe down to close) ----------
  const smd = $("[data-story-modal]"), sst = $("[data-story-stage]");
  if (smd && (BK.stories || []).length) {
    let si = 0, sj = 0, tmr = null, paused = false, t0 = 0, left = 0;
    const DUR = 5000;
    const seen = () => { try { return JSON.parse(localStorage.getItem("bk_seen_st") || "[]"); } catch { return []; } };
    const markSeen = (k) => { try { localStorage.setItem("bk_seen_st", JSON.stringify([...new Set([...seen(), k])])); } catch {} };
    $$("[data-story]").forEach((b) => { if (seen().includes(BK.stories[+b.dataset.story]?.t)) b.classList.add("seen"); });
    const stop = () => { clearTimeout(tmr); tmr = null; };
    const next = () => { const st = BK.stories[si]; if (sj < st.s.length - 1) { sj++; render(); } else if (si < BK.stories.length - 1) { si++; sj = 0; render(); } else smd.close(); };
    const prev = () => { if (sj > 0) sj--; else if (si > 0) { si--; sj = BK.stories[si].s.length - 1; } render(); };
    const run = (ms) => { stop(); t0 = Date.now(); left = ms; tmr = setTimeout(next, ms); const bar = $(".st-bar.on i", sst); if (bar) { bar.style.transition = "none"; bar.style.width = (100 - ms / DUR * 100) + "%"; requestAnimationFrame(() => { bar.style.transition = `width ${ms}ms linear`; bar.style.width = "100%"; }); } };
    function render() {
      const st = BK.stories[si], x = st.s[sj]; markSeen(st.t); $(`[data-story="${si}"]`)?.classList.add("seen");
      sst.innerHTML = `<div class="st-bars">${st.s.map((_, k) => `<span class="st-bar${k < sj ? " done" : k === sj ? " on" : ""}"><i></i></span>`).join("")}</div>
        <div class="st-head"><b>${esc(st.t)}</b><button class="st-x" type="button" aria-label="Close">✕</button></div>
        ${x.vid ? `<video src="${esc(x.vid)}" ${x.img ? `poster="${esc(x.img)}"` : ""} playsinline autoplay muted></video>` : `<img src="${esc(x.img)}" alt="">`}
        <button class="st-tap prev" type="button" aria-label="Previous"></button><button class="st-tap next" type="button" aria-label="Next"></button>
        <div class="st-foot">${x.cap ? `<p>${esc(x.cap)}${(document.documentElement.classList.contains("usd") ? x.pu : x.pr) ? " · " + esc(document.documentElement.classList.contains("usd") ? x.pu : x.pr) : ""}</p>` : ""}${x.link ? `<a class="st-shop" href="${esc(x.link)}">🛍 ${esc(x.shop || "Shop now")}</a>` : ""}</div>`;
      $(".st-x", sst).onclick = () => smd.close(); $(".st-tap.prev", sst).onclick = prev; $(".st-tap.next", sst).onclick = next;
      const v = $("video", sst);
      if (v) { v.play().catch(() => {}); v.onloadedmetadata = () => run(Math.min(15000, (v.duration || 5) * 1000)); v.onended = next; run(15000); } else run(DUR);
    }
    const hold = (on) => { if (on && tmr) { paused = true; left -= Date.now() - t0; stop(); $("video", sst)?.pause(); const bar = $(".st-bar.on i", sst); if (bar) { const w = getComputedStyle(bar).width; bar.style.transition = "none"; bar.style.width = w; } } else if (!on && paused) { paused = false; $("video", sst)?.play().catch(() => {}); run(Math.max(300, left)); } };
    sst.addEventListener("pointerdown", (e) => { if (!e.target.closest("a,.st-x")) hold(true); });
    sst.addEventListener("pointerup", () => hold(false)); sst.addEventListener("pointercancel", () => hold(false));
    let y0 = null; sst.addEventListener("touchstart", (e) => (y0 = e.touches[0].clientY), { passive: true }); sst.addEventListener("touchend", (e) => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 90) smd.close(); y0 = null; });
    document.addEventListener("keydown", (e) => { if (!smd.open) return; if (e.key === "ArrowRight") next(); if (e.key === "ArrowLeft") prev(); });
    $$("[data-story]").forEach((b) => b.addEventListener("click", () => { si = +b.dataset.story; sj = 0; smd.showModal(); document.documentElement.classList.add("locked"); render(); track("ViewContent", { content_name: "story " + BK.stories[si].t }); }));
    smd.addEventListener("close", () => { stop(); sst.innerHTML = ""; unlockIfFree(); });
  }

  // ---------- feed (vertical reels) ----------
  const feed = $("[data-feed]");
  if (feed) {
    const vids = $$("video", feed);
    if ("IntersectionObserver" in window) { const io4 = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; if (e.isIntersecting) { if (!v.src && v.dataset.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }), { threshold: 0.6 }); vids.forEach((v) => io4.observe(v)); }
    feed.addEventListener("click", async (e) => {
      const sh = e.target.closest("[data-feed-share]"); if (sh) { const link = sh.dataset.feedShare + "?utm_source=whatsapp&utm_medium=share&utm_campaign=feed"; try { if (navigator.share) { await navigator.share({ url: link, text: "Ye dekho 👗" }); return; } } catch (er) { if (er?.name === "AbortError") return; } window.open(`https://wa.me/?text=${encodeURIComponent("Ye dekho 👗 " + link)}`, "_blank", "noopener"); return; }
      const snd = e.target.closest("[data-feed-sound]"); if (snd) { const v = snd.closest(".feed-item").querySelector("video"); if (v) { v.muted = !v.muted; snd.firstChild.textContent = v.muted ? "🔇" : "🔊"; } }
    });
    let lastTap = 0; feed.addEventListener("pointerup", (e) => { if (e.target.closest("a,button")) return; const now = Date.now(); if (now - lastTap < 300) { const w = e.target.closest(".feed-item")?.querySelector("[data-wish]"); if (w && !w.classList.contains("on")) { w.click(); const h = document.createElement("span"); h.className = "feed-heart"; h.textContent = "❤"; e.target.closest(".feed-item").appendChild(h); setTimeout(() => h.remove(), 900); } } lastTap = now; });
  }

  // ---------- Follow Bahe Kurtiz ----------
  const isFollow = () => { try { return localStorage.getItem("bk_follow") === "1"; } catch { return false; } };
  // 🔔 Follow = web push (owner 2 Jan 2027): one tap → "Allow notifications" → new drops/deals reach the phone; real follower count on the button.
  const pushOK = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && location.protocol === "https:";
  const FMIN = Number(document.documentElement.dataset.followMin || 50);
  const kfmt = (n) => (n >= 1000 ? (Math.round(n / 100) / 10).toString().replace(/\.0$/, "") + "K" : String(n));
  let followers = 0; try { followers = Number(sessionStorage.getItem("bk_fcount") || 0); } catch {}
  const paintFollow = () => $$("[data-follow-label]").forEach((el) => { const big = el.closest(".mnav"); const c = followers >= FMIN ? ` · ${kfmt(followers)}` : ""; el.textContent = isFollow() ? `✓ Following${c}` : big ? `🔔 Follow Bahe Kurtiz${followers >= FMIN ? ` · ${kfmt(followers)} followers` : ""}` : `🔔 Follow${c}`; });
  paintFollow();
  if (!sessionStorage.getItem("bk_fcount")) fetch("/api/push?op=count").then((r) => r.json()).then((d) => { if (Number.isFinite(d.followers)) { followers = d.followers; try { sessionStorage.setItem("bk_fcount", String(followers)); } catch {} paintFollow(); } }).catch(() => {});
  const u8 = (b) => { const p = "=".repeat((4 - (b.length % 4)) % 4), r = atob((b + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from([...r].map((c) => c.charCodeAt(0))); };
  const oldFollow = () => { const u0 = getUser();
    if (!u0?.phone) { openLogin(); const t = $("[data-login-title]"); if (t) t.textContent = "Follow Bahe Kurtiz"; const c = $("[data-login-form] [name=consent]"); if (c) c.checked = true; try { localStorage.setItem("bk_follow_pending", "1"); } catch {} return; }
    try { localStorage.setItem("bk_follow", "1"); } catch {} sendSheet({ type: "follow", name: u0.name, phone: u0.phone, email: u0.email || "", consent: "yes" }); paintFollow(); toast("Following! New drops will reach you first 💚"); track("Subscribe", {}); };
  const pushFollow = async () => {
    const kr = await fetch("/api/push?op=key").then((r) => r.json()).catch(() => ({})); // server ready? (storage bound) – else no permission prompt at all
    if (!kr.key) { oldFollow(); return; }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") { toast("Notifications are off – we'll keep you posted on WhatsApp instead"); oldFollow(); return; }
    const reg = (await navigator.serviceWorker.getRegistration()) || (await navigator.serviceWorker.register(url("sw.js"))); await navigator.serviceWorker.ready;
    const key = kr.key;
    const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(key) }));
    const d = await (await fetch("/api/push", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ op: "sub", sub: sub.toJSON(), lang: document.documentElement.lang || "" }) })).json();
    if (!d.ok) throw new Error("sub");
    try { localStorage.setItem("bk_follow", "1"); localStorage.setItem("bk_push", "1"); if (Number.isFinite(d.followers)) { followers = d.followers; sessionStorage.setItem("bk_fcount", String(followers)); } } catch {}
    paintFollow(); toast("🔔 Following! New drops and deals will reach this phone first"); track("Subscribe", {});
  };
  const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) && !window.navigator.standalone;
  $$("[data-follow]").forEach((b) => b.addEventListener("click", () => {
    if (isFollow()) { toast("You are following – thank you 💚"); return; }
    if (pushOK && Notification.permission !== "denied") { pushFollow().catch(() => oldFollow()); return; }
    if (iOS) toast("iPhone: tap Share → Add to Home Screen, open Bahe Kurtiz from there and tap 🔔 Follow. Or follow on WhatsApp below.");
    oldFollow();
  }));
  lf?.addEventListener("submit", () => setTimeout(() => { try { if (localStorage.getItem("bk_follow_pending") === "1" && getUser()?.phone && lf.consent?.checked) { localStorage.removeItem("bk_follow_pending"); localStorage.setItem("bk_follow", "1"); sendSheet({ type: "follow", name: getUser().name, phone: getUser().phone, consent: "yes" }); paintFollow(); } } catch {} }, 80));

  $$("[data-yt]").forEach((b) => b.addEventListener("click", () => { b.outerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&playsinline=1" title="Live video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`; }));
  try { if (window.BKeu && !localStorage.getItem("bk_consent") && (window.BKtags?.length || window.fbq)) { const cb = document.createElement("div"); cb.className = "consent-bar"; cb.innerHTML = `<p>Cookies for analytics &amp; ads? Nothing is set until you choose. <a href="${url("privacy/")}">Privacy</a></p><div><button type="button" class="btn btn-sm" data-cs="no">Reject all</button><button type="button" class="btn btn-sm" data-cs="yes">Accept all</button></div>`; document.body.appendChild(cb);
    cb.addEventListener("click", (e) => { const b = e.target.closest("[data-cs]"); if (!b) return; const ok = b.dataset.cs === "yes"; try { localStorage.setItem("bk_consent", ok ? "yes" : "no"); } catch {} if (ok) { const g = "granted"; try { window.gtag?.("consent", "update", { ad_storage: g, ad_user_data: g, ad_personalization: g, analytics_storage: g }); window.fbq?.("consent", "grant"); if (window.fbq && window.BKnoc) { window.BKnoc = false; const t = document.createElement("script"); t.async = 1; t.src = "https://connect.facebook.net/en_US/fbevents.js"; document.head.appendChild(t); } } catch {} } cb.remove(); }); } } catch {}
  // cookie settings link (footer): UK/EU visitors can change their choice at any time
  try { const cs = $("[data-cookie-settings]"); if (cs && window.BKeu) { cs.hidden = false; cs.addEventListener("click", (e) => { e.preventDefault(); try { localStorage.removeItem("bk_consent"); } catch {} location.reload(); }); } } catch {}
  // ---------- market rules: delivery promise, return rule, pauses (all from admin settings; nothing invented) ----------
  (() => {
    const ccNow = (() => { try { return (JSON.parse(localStorage.getItem("bk_country") || "null") || {}).c || (isUSD() ? ((g) => (g === "IN" ? "US" : g))(guessCC()) : "IN"); } catch { return "IN"; } })();
    const mk = ccNow === "IN" ? BK.inr || {} : (BK.mk || {})[ccNow], cname = (BK.countries || []).find((r) => r[0] === ccNow)?.[1] || ccNow;
    const blocked = ccNow !== "IN" && mk && mk.s && mk.s !== "Live";
    const stop = BK.mm || BK.cp || blocked, prodEl = $("[data-product]"), why = blocked ? `Orders to ${cname} are paused right now. WhatsApp us and we will help.` : BK.pm;
    const lock = (msg) => $$("[data-add],[data-buy],[data-sticky] button").forEach((b) => { b.disabled = true; b.title = msg; });
    if (prodEl && (stop || prodEl.hasAttribute("data-paused"))) lock(stop ? why : "Not available right now"); if (prodEl && stop) $("[data-buy]", prodEl)?.closest(".buy-row")?.insertAdjacentHTML("beforebegin", `<p class="paused-note" role="status">⏸ ${esc(why)}</p>`);
    if (prodEl) {
      try { paintPdpEta(); } catch {}
      const rl = $("[data-retline]", prodEl), ov = prodEl.dataset.ret;
      if (rl) { const txt = ov && ov !== "Default" && !isUSD() ? ov : mk?.r || ""; rl.hidden = !txt; rl.textContent = txt ? `↩️ ${txt}` : ""; }
      const mm = $("[data-mkmsg]", prodEl); if (mm && mk && (mk.m || mk.d)) { mm.hidden = false; mm.textContent = [mk.m, mk.d].filter(Boolean).join(" · "); }
    }
    const coF = $("[data-co-form]");
    if (stop && coF) { coF.addEventListener("submit", (e) => { e.preventDefault(); e.stopImmediatePropagation(); toast(why); }, true); const dis = () => coF.querySelectorAll("button[type=submit], button:not([type])").forEach((b) => (b.disabled = true)); dis(); setTimeout(dis, 800); coF.insertAdjacentHTML("afterbegin", `<p class="paused-note" role="alert">⏸ ${esc(why)}</p>`); }
  })();
  // ---------- live stock from the owner's Sheet (only products listed in the "Stock" tab; blank = not tracked) ----------
  const liveStock = () => { if (!BK.sheet) return Promise.resolve({}); try { const c = JSON.parse(sessionStorage.getItem("bk_stock") || "null"); if (c && Date.now() - c.t < 12e4) return Promise.resolve(c.m); } catch {}
    return fetch(`${BK.sheet}?action=stock`).then((r) => r.json()).then((m) => { try { sessionStorage.setItem("bk_stock", JSON.stringify({ t: Date.now(), m })); } catch {} return m || {}; }).catch(() => ({})); };
  const pdpEl = $("[data-product]");
  if (pdpEl && BK.sheet) liveStock().then((m) => { const st = m[pdpEl.dataset.product]; if (!st) return; const sz = $$(".size", pdpEl); let any = false;
    sz.forEach((b) => { const q = st[b.dataset.size.toUpperCase()]; if (q !== undefined && q <= 0) { b.dataset.out = "1"; b.classList.add("out"); b.classList.remove("on"); b.setAttribute("aria-label", b.dataset.size + " – sold out, notify me"); } else any = true; });
    if (!sz.length && st._ !== undefined && st._ <= 0) any = false; else if (!sz.length) any = true;
    if (!any) { $$("[data-add],[data-buy]", pdpEl).forEach((b) => (b.disabled = true)); $("[data-buy]", pdpEl)?.closest(".buy-row")?.insertAdjacentHTML("beforebegin", `<p class="paused-note" role="status">Sold out right now – tap a size to get a WhatsApp alert when it is back.</p>`); } });
  const coForm = $("[data-co-form]");
  if (coForm && BK.sheet) { let stockM = {}; liveStock().then((m) => (stockM = m));
    coForm.addEventListener("submit", (e) => { try { const bagNow = JSON.parse(localStorage.getItem("bk_bag_v1") || "[]"); const need = {};
      for (const i of bagNow) { const k = i.slug + "|" + String(i.size || "_").toUpperCase(); need[k] = (need[k] || 0) + (i.qty || 1); }
      for (const [k, q] of Object.entries(need)) { const [slug, size] = k.split("|"); const have = stockM[slug]?.[size]; if (have !== undefined && have < q) { e.preventDefault(); e.stopImmediatePropagation(); const er = $("[data-co-error]") || $(".co-error"); toast(have <= 0 ? `Size ${size} just sold out – please remove it from your bag.` : `Only ${have} left in size ${size} – please reduce the quantity.`); if (er) { er.textContent = "Some items just sold out. Please update your bag."; er.hidden = false; } return; } } } catch {} }, true); }

  // ---------- language (EN / HI / FR / DE / ES / IT / JA / AR) – separate from country; loads only when chosen ----------
  if (BK.langs) {
    let lang = "en", manual = ""; try { manual = localStorage.getItem("bk_lang") || ""; } catch {}
    const PAGE_LANG = String(document.documentElement.getAttribute("lang") || "").toLowerCase().split("-")[0]; // a French/Japanese/Russian/Hindi page keeps its own language
    if (manual && BK.langs[manual]) lang = manual;
    else if (/^(fr|de|ja|ru|hi)$/.test(PAGE_LANG) && BK.langs[PAGE_LANG]) lang = PAGE_LANG;
    else { const base = String((navigator.languages && navigator.languages[0]) || navigator.language || "en").toLowerCase().split("-")[0]; if (base !== "en" && BK.langs[base]) lang = base; }
    let dict = null, tt = 0;
    const SKIP = /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/;
    // dictionary keys are matched with collapsed spaces; "__p" holds patterns like "Showing {0} of {1} styles"
    let pats = [], obs = null; const done = new WeakMap();
    const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], DT = /\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun), (\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g;
    const dfmt = (() => { try { return new Intl.DateTimeFormat(lang, { weekday: "short", day: "numeric", month: "short" }); } catch { return null; } })();
    const day = (d, mo) => { const n = new Date(), m = MON.indexOf(mo); let y = n.getFullYear(); if (m < n.getMonth() - 2) y++; return dfmt ? dfmt.format(new Date(y, m, +d)) : `${d} ${mo}`; };
    const one = (t) => { let k = t.trim().replace(/\s+/g, " "); if (!k) return null; const k0 = k; k = k.replace(DT, (_, d, mo) => day(d, mo)); let v = dict[k];
      if (!v) for (const [re, out] of pats) { const m = k.match(re); if (m) { v = out.replace(/\{(\d)\}/g, (_, i) => dict[m[+i + 1]] || m[+i + 1]); break; } }
      v = v || k; return v !== k0 ? t.replace(t.trim(), v) : null; };
    const tr = () => { if (!dict) return; obs?.disconnect();
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && !SKIP.test(n.parentElement.tagName) && !n.parentElement.closest("[data-no-i18n]") && n.nodeValue.trim() && done.get(n) !== n.nodeValue ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
      for (let n = w.nextNode(); n; n = w.nextNode()) { const v = one(n.nodeValue); if (v) n.nodeValue = v; done.set(n, n.nodeValue); }
      $$("[placeholder],[aria-label],[title],input[type=submit][value]").forEach((el) => { if (el.closest("[data-no-i18n]")) return; for (const a of ["placeholder", "aria-label", "title", "value"]) { if (a === "value" && el.type !== "submit") continue; const x = el.getAttribute(a); const v = x && one(x); if (v) el.setAttribute(a, v); } });
      obs?.observe(document.body, { childList: true, subtree: true, characterData: true }); };
    const later = () => { clearTimeout(tt); tt = setTimeout(tr, 60); };
    const setLabel = () => $$("[data-lang-label]").forEach((el) => (el.textContent = lang.toUpperCase()));
    const apply = async () => { if (!(lang === "en" && /^(fr|de|ja|ru|hi)$/.test(PAGE_LANG))) document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; setLabel(); if (lang === "en") return;
      try { dict = await (await fetch(url(`assets/i18n/${lang}.json`))).json(); pats = (dict.__p || []).map(([k, v]) => [new RegExp("^" + k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{\d#\}/g, "(\\d+)").replace(/\{\d\}/g, "(.+?)") + "$"), v]); obs = new MutationObserver((ms) => { if (ms.some((m) => { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; return !el || !el.closest("[data-no-i18n]"); })) later(); }); tr(); setTimeout(tr, 1200); } catch {} };
    $$("[data-lang]").forEach((b) => b.addEventListener("click", () => { let d = $("[data-lang-dlg]"); if (!d) { d = document.createElement("dialog"); d.className = "lang-dlg"; d.dataset.langDlg = ""; d.dataset.noI18n = "";
      d.innerHTML = `<h2>Language</h2><p class="muted small">Country & currency stay as you chose. Product details are in English.</p><div class="lang-list">${Object.entries(BK.langs).map(([k, n]) => `<button type="button" data-l="${k}" lang="${k}">${n}</button>`).join("")}</div><button type="button" class="btn btn-ghost btn-sm" data-l-x>Close</button>`; document.body.appendChild(d);
      d.addEventListener("click", (e) => { const x = e.target.closest("[data-l]"); if (x) { try { localStorage.setItem("bk_lang", x.dataset.l); } catch {} location.reload(); } if (e.target.closest("[data-l-x]") || e.target === d) d.close(); }); }
      $$("[data-l]", d).forEach((x) => x.classList.toggle("on", x.dataset.l === lang)); d.showModal(); }));
    apply();
  }

  // ---------- order tracking + service forms (Google Sheet) ----------
  // live tracking for 3,600+ couriers worldwide: our own /api/track-live (17TRACK API) drawn in our design; 17TRACK widget/link only as a fallback
  const ST17 = { InfoReceived: "Label created", InTransit: "In transit", PickedUp: "Picked up", OutForDelivery: "Out for delivery", AvailableForPickup: "Ready for pickup", Delivered: "Delivered ✅", DeliveryFailure: "Delivery attempt failed", Exception: "Courier exception – we are checking", Expired: "No recent update", NotFound: "Waiting for the first courier scan" };
  const w17 = (num, id) => { const go = () => { try { window.YQV5.trackSingle({ YQ_ContainerId: id, YQ_Height: 560, YQ_Fc: "0", YQ_Lang: "en", YQ_Num: String(num).trim() }); } catch {} };
    if (window.YQV5) return go(); const s = document.createElement("script"); s.src = "https://www.17track.net/externalcall.js"; s.async = true; s.onload = go; s.onerror = () => { const b = document.getElementById(id); if (b) b.innerHTML = `<p class="muted small"><a class="link" href="https://t.17track.net/en#nums=${encodeURIComponent(num)}" target="_blank" rel="noopener">Open live tracking →</a></p>`; }; document.head.appendChild(s); };
  const fdt = (s) => { const d = new Date(s); return isNaN(d) ? esc(String(s || "")) : d.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); };
  const live17 = async (num, id, pc) => { const box = document.getElementById(id); if (!box) return; box.innerHTML = `<p class="muted small">Getting live courier updates…</p>`;
    try { const r = await (await fetch(url("api/track-live") + "?num=" + encodeURIComponent(num) + (pc ? "&pc=" + encodeURIComponent(pc) : ""))).json();
      if (r.ok && r.events && r.events.length) { box.innerHTML = `<div class="trk-tl"><p><b>${esc(ST17[r.status] || r.status || "Tracking")}</b>${r.carrier ? ` · <span class="muted">${esc(r.carrier)}</span>` : ""}</p><ol class="trk-ev">${r.events.slice(0, 40).map((e, k) => `<li class="${k ? "" : "now"}"><span class="trk-t">${fdt(e.t)}</span><span class="trk-d">${esc(e.desc)}</span>${e.loc ? `<span class="trk-l muted">${esc(e.loc)}</span>` : ""}</li>`).join("")}</ol><p class="muted small">Live from the courier · updated every 20 minutes · <a class="link" href="https://t.17track.net/en#nums=${encodeURIComponent(num)}" target="_blank" rel="noopener">full details</a></p></div>`; return; }
      if (r.ok && r.pending) { box.innerHTML = `<p class="muted small">We are fetching the latest updates from the courier – please check again in a few minutes. (If the parcel was handed over only today, the first scan can take up to 24 hours.) <a class="link" href="https://t.17track.net/en#nums=${encodeURIComponent(num)}" target="_blank" rel="noopener">Check on 17TRACK →</a></p>`; return; }
    } catch {}
    w17(num, id); };
  const tn = $("[data-trk-num]"); if (tn) tn.addEventListener("submit", (e) => { e.preventDefault(); const n = tn.num.value.trim(); if (n.length < 5) { tn.num.focus(); return; } const b = $("[data-trk-num-out]"); b.innerHTML = `<div id="trk-live-n"></div>`; live17(n, "trk-live-n", tn.pc ? tn.pc.value.trim() : ""); });
  const tf = $("[data-track-form]");
  if (tf) { const out = $("[data-track-out]"); try { const q = new URLSearchParams(location.search); if (q.get("ref")) tf.ref.value = q.get("ref"); } catch {}
    tf.addEventListener("submit", async (e) => { e.preventDefault(); const ref = tf.ref.value.trim().toUpperCase(), who = tf.ph.value.trim(), isEm = /@/.test(who), ph = who.replace(/\D/g, "").slice(-4);
      const hl = $("[data-track-help]"); if (hl && ref) hl.href = url("help/") + "?ref=" + encodeURIComponent(ref);
      if (!BK.sheet && !BK.oapi) { out.innerHTML = `<p class="paused-note">Online tracking is being set up. ${BK.wa ? `<a class="link" href="https://wa.me/${BK.wa}?text=${encodeURIComponent("Order status please: " + ref)}" target="_blank" rel="noopener">Ask on WhatsApp →</a>` : ""}</p>`; return; }
      out.innerHTML = `<p class="muted">Checking…</p>`;
      try { const r = await (await fetch(`${BK.oapi || BK.sheet}?action=track&ref=${encodeURIComponent(ref)}&${isEm ? "email=" + encodeURIComponent(who.toLowerCase()) : "ph=" + ph}`)).json();
        if (!r.ok) { out.innerHTML = `<p class="paused-note">We could not find this order with these details. Please check the order number and the email (or phone) you used at checkout${BK.wa ? `, or <a class="link" href="https://wa.me/${BK.wa}?text=${encodeURIComponent("Hi! Please help me track my order " + ref)}" target="_blank" rel="noopener">WhatsApp us</a>` : ""}.</p>`; return; }
        const steps = ["Placed", "Paid", "Packed", "Shipped", "Delivered"], st = String(r.status || ""), i = steps.findIndex((s) => s.toLowerCase() === st.toLowerCase().replace(/^confirmed$/, "paid").replace(/^dispatched$/, "shipped"));
        const t17 = r.track17 || (r.tracking ? `https://t.17track.net/en#nums=${encodeURIComponent(r.tracking)}` : "");
        const help = BK.wa ? `https://wa.me/${BK.wa}?text=${encodeURIComponent(`Hi Bahe Kurtiz! I need help with my order ${r.ref}${r.tracking ? ` (tracking ${r.tracking})` : ""}.`)}` : "";
        out.innerHTML = `<div class="track-card"><p><b>${esc(r.ref)}</b>${r.day ? ` · ordered ${esc(r.day)}` : ""}</p><ol class="track-steps">${steps.map((s, k) => `<li class="${i >= k ? "done" : ""}${i === k ? " now" : ""}">${s}</li>`).join("")}</ol>${i < 0 && st ? `<p><b>Status:</b> ${esc(st)}</p>` : ""}${r.updated ? `<p class="muted small">Last update: ${esc(r.updated)}</p>` : ""}${r.note ? `<p class="small">${esc(r.note)}</p>` : ""}
          ${r.courier || r.tracking ? `<div class="track-courier"><p><b>Courier:</b> ${esc(r.courier || "–")}</p>${r.tracking ? `<p><b>Tracking number:</b> <code data-trk>${esc(r.tracking)}</code> <button class="btn btn-ghost btn-sm" type="button" data-copy-trk>Copy</button></p>` : ""}<div class="track-links">${/^https:\/\//.test(r.tracking_url || "") ? `<a class="btn btn-sm" href="${esc(r.tracking_url)}" target="_blank" rel="noopener">Track on ${esc(r.courier || "courier")} →</a>` : ""}${t17 ? `<a class="btn btn-ghost btn-sm" href="${esc(t17)}" target="_blank" rel="noopener">Track on 17TRACK →</a>` : ""}</div>${r.tracking ? `<p class="muted small">The first scan can take up to 24 hours to appear.</p>` : ""}</div>` : (i >= 0 && i < 3 ? `<p class="muted small">You will get the courier and tracking number by email as soon as it ships.</p>` : "")}
          ${/^delivered$/i.test(st) ? `<div class="track-review" data-trk-rv><p><b>Delivered 💚</b> We hope you love it! If you have a minute, an honest review helps a small Jaipur studio a lot – your order number is filled in, so it shows as <b>Verified Buyer</b>.</p><span data-trk-rv-btns><a class="btn" href="${url("review/")}?ref=${encodeURIComponent(r.ref || ref)}">Write a review</a></span></div>` : ""}
          ${help ? `<p class="small"><a class="link" href="${help}" target="_blank" rel="noopener">Questions? WhatsApp us about this order</a></p>` : ""}</div>`;
        // Delivered → one "Review <product>" button per ordered product (review form with the order number filled in)
        if (/^delivered$/i.test(st) && (r.skus || r.items)) catalog().then((c) => { const P = (c && c.products) || {}, it = String(r.items || "").toLowerCase(), list = []; String(r.skus || "").split(/[;,]/).forEach((x) => { const s = x.split("|")[0].trim(); if (P[s] && !list.includes(s)) list.push(s); }); if (!list.length) Object.keys(P).forEach((s) => { const t = String(P[s].title || "").toLowerCase(); if (t && it.includes(t)) list.push(s); });
          const box = $("[data-trk-rv-btns]", out); if (!box || !list.length) return; box.innerHTML = list.slice(0, 6).map((s) => `<a class="btn" href="${url(String(P[s].url || "").replace(/^[/]/, ""))}?order=${encodeURIComponent(r.ref || ref)}#write-review">Review ${esc(String(P[s].title || "").split(" – ")[0])}</a> `).join(""); }).catch(() => {});
        if (r.tracking) { out.insertAdjacentHTML("beforeend", `<div class="trk-live"><h2 class="h3">Live courier updates</h2><div id="trk-live-o"></div></div>`); live17(r.tracking, "trk-live-o"); }
        const cb = $("[data-copy-trk]", out); if (cb) cb.addEventListener("click", async () => { try { await navigator.clipboard.writeText(r.tracking); cb.textContent = "Copied ✓"; } catch { cb.textContent = "Select & copy"; } });
      } catch { out.innerHTML = `<p class="paused-note">Tracking is not reachable right now. Please try again or WhatsApp us.</p>`; } }); }
  try { const q0 = new URLSearchParams(location.search).get("ref"); if (q0) $$("form[data-svc] [name=ref_order]").forEach((i) => { if (!i.value) i.value = q0.slice(0, 24); }); } catch {}
  $$("form[data-svc]").forEach((f) => f.addEventListener("submit", (e) => { e.preventDefault(); if (!f.checkValidity()) { f.reportValidity(); return; }
    const d = Object.fromEntries(new FormData(f)); const type = f.dataset.svc;
    sendSheet({ type, name: d.name || "", phone: d.phone || getUser()?.phone || "", city: d.city || "", ref_order: d.ref_order || "", items: [d.want, d.items, d.reason, d.rating ? d.rating + "★" : "", d.msg].filter(Boolean).join(" | "), consent: "no" });
    if (type === "return_request") bkNotify({ kind: "return_request", order: d.ref_order || "", name: d.name || "", phone: d.phone || getUser()?.phone || "", text: [d.want, d.items, d.reason, d.msg].filter(Boolean).join(" | ") });
    if (type === "review") fetch(BK.base + "api/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "shop", name: d.name || "", city: d.city || "", rating: Number(d.rating) || 0, text: [d.items, d.msg].filter(Boolean).join(" – "), order: d.ref_order || "" }) }).catch(() => {}); // Gmail to the owner; nothing is published
    const out = f.nextElementSibling; f.hidden = true;
    out.innerHTML = `<div class="track-card"><p><b>Thank you! ✓</b> ${type === "review" ? "Your review will appear after we check it." : "We have your request and will reply on WhatsApp within 1–2 working days."}</p>${BK.wa && type !== "review" ? `<a class="btn btn-wa" href="https://wa.me/${BK.wa}?text=${encodeURIComponent(`Return/exchange request ${d.ref_order}: ${d.want} – ${d.items || ""}`)}" target="_blank" rel="noopener">Also send on WhatsApp</a>` : ""}</div>`; }));

  // ---------- image zoom (tap a product photo) ----------
  // product photos + photos inside guides (Clarity dead clicks, 26 Nov)
  $$(".gallery img, .post-body figure:not(.post-pic) img, img.post-cover, .unit-photos img").forEach((im) => im.addEventListener("click", () => { let d = $("[data-zoom]"); if (!d) { d = document.createElement("dialog"); d.className = "zoom-dlg"; d.dataset.zoom = ""; d.innerHTML = `<button type="button" class="icon-btn zoom-x" aria-label="Close">✕</button><div class="zoom-wrap"><img alt=""></div>`; document.body.appendChild(d); d.addEventListener("click", (e) => { if (e.target.closest(".zoom-x") || e.target === d) d.close(); }); $(".zoom-wrap img", d).addEventListener("click", (e) => e.currentTarget.classList.toggle("big")); }
    const z = $(".zoom-wrap img", d); z.classList.remove("big"); z.src = (im.srcset ? im.srcset.split(",").pop().trim().split(" ")[0] : "") || im.currentSrc || im.src; z.alt = im.alt; d.showModal(); }));

  // ---------- speed: Instagram reels load only on tap; hover photo only on mouse devices ----------
  $$("[data-ig]").forEach((b) => b.addEventListener("click", () => { const d = document.createElement("div"); d.className = "reel reel-ig"; d.innerHTML = `<iframe src="${b.dataset.ig}" title="Instagram reel" scrolling="no" allowtransparency="true" allow="autoplay; encrypted-media; picture-in-picture"></iframe>`; b.replaceWith(d); }));
  if (matchMedia("(hover: hover)").matches) document.addEventListener("pointerover", (e) => { const c = e.target.closest?.(".card"); const im = c && c.querySelector("img.alt[data-src]"); if (im) { if (im.dataset.srcset) { im.srcset = im.dataset.srcset; im.removeAttribute("data-srcset"); } im.src = im.dataset.src; im.removeAttribute("data-src"); } }, { passive: true });

  // ---------- Mirror 3.0 (on-device AI: pose + clothes segmentation) ----------
  const mir = $("[data-mirror]");
  if (mir) {
    const me = $("[data-mirror-me]"), dr = $("[data-mirror-dress]"), stage = $("[data-mirror-stage]"), board = $("[data-mirror-board]"), statusEl = $("[data-mirror-status]"), playB = $("[data-mirror-play]"), scaleI = $("[data-mirror-scale]");
    const MP = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14", MODEL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task";
    const SEG = "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite";
    const KW = 3.0; // dress layer = 3× shoulder width, shoulder line at 0.1 × layer width from its top
    let cat = null, all = [], list = [], idx = 0, seen = 0, timer = null, liked = [], poseOk = false, ready = false;
    let fit = { x: 50, y: 22, w: 52, d: 4 }; // x,y = layer top-centre (%); w = 2.3× shoulder width (% of stage); d = shoulder line below layer top (%)
    let U = null; // user's body info in stage px: { sw, sy, cx, arms:[[a,b]...], g:{gw,gh,cl,ps}, utw }
    const cache = {};
    // erase layer: hides the user's own clothes that stick out from under the new dress
    const er = document.createElement("canvas"); er.className = "mirror-erase"; er.hidden = true; me.after(er);
    let bgFill = null;
    // AI Mirror (server /api/tryon, optional)
    let ai = false, meData = "", aiCache = {};
    const aiI = document.createElement("img"); aiI.className = "mirror-ai"; aiI.alt = ""; aiI.hidden = true; aiI.decoding = "async"; dr.after(aiI);
    const aiReady = fetch("/api/tryon", { cache: "no-store" }).then((r) => r.json()).then((j) => { ai = !!j.on; if (ai) mir.classList.add("is-ai"); return ai; }).catch(() => false);
    const aiRes = (k) => aiCache[k] ||= (async () => {
      const p = cat.products[k], prod = "/" + String(p.image || "").replace(/^(https?:\/\/[^/]+)?\/+/, "");
      const r = await fetch("/api/tryon", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ person: meData, product: prod, title: p.title, category: p.cat || "" }) });
      const j = await r.json().catch(() => ({})); if (!r.ok || !j.image) { delete aiCache[k]; throw new Error(j.error || "ai"); }
      return j.image;
    })();
    const say = (t, ms) => { statusEl.textContent = t; statusEl.hidden = !t; clearTimeout(say._h); if (ms) say._h = setTimeout(() => (statusEl.hidden = true), ms); };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
    const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
    const blobOf = async (src) => (src instanceof Blob ? src : await (await fetch(src)).blob());
    const bitmap = async (src, max) => { const bl = await blobOf(src); try { const b0 = await createImageBitmap(bl); const s = Math.min(1, max / Math.max(b0.width, b0.height)); if (s === 1) return b0; const b = await createImageBitmap(bl, { resizeWidth: Math.round(b0.width * s), resizeHeight: Math.round(b0.height * s), resizeQuality: "high" }); b0.close?.(); return b; } catch { return await loadImg(URL.createObjectURL(bl)); } };
    const toURL = (cv, type, q) => new Promise((r) => cv.toBlob((bl) => r(bl ? URL.createObjectURL(bl) : ""), type, q));
    const frame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
    const timeout = (pr, ms) => Promise.race([pr, new Promise((r) => setTimeout(() => r(false), ms))]);
    const idle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 300));
    // ---- models (loaded once, from the browser cache after the first visit)
    let visP = null, fsP = null, lmP = null, segP = null;
    const vis = () => (visP ||= import(MP + "/vision_bundle.mjs"));
    const files = () => (fsP ||= vis().then((V) => V.FilesetResolver.forVisionTasks(MP + "/wasm")));
    const getLm = () => (lmP ||= vis().then(async (V) => { const fs = await files(); const o = (d) => ({ baseOptions: { modelAssetPath: MODEL, delegate: d }, runningMode: "IMAGE", numPoses: 1 }); return V.PoseLandmarker.createFromOptions(fs, o("GPU")).catch(() => V.PoseLandmarker.createFromOptions(fs, o("CPU"))); }));
    const getSeg = () => (segP ||= vis().then(async (V) => V.ImageSegmenter.createFromOptions(await files(), { baseOptions: { modelAssetPath: SEG, delegate: "CPU" }, runningMode: "IMAGE", outputCategoryMask: false, outputConfidenceMasks: true })).catch((e) => { segP = null; throw e; }));
    // ---- segmentation of a canvas into a low-res grid: cl = clothes (minus accessories), ps = person (anything not background)
    const segGrid = async (seg, src, gw) => {
      const W = src.width, H = src.height, gh = Math.max(1, Math.round(gw * H / W)), cl = new Float32Array(gw * gh), ps = new Float32Array(gw * gh);
      const side = Math.min(W, H), vert = H >= W, len = vert ? H : W, pos = [];
      for (let p = 0; ; p += side * 0.7) { if (p + side >= len) { pos.push(Math.max(0, len - side)); break; } pos.push(p); }
      const t = mk(256, 256), tg = t.getContext("2d", { willReadFrequently: true }); tg.imageSmoothingQuality = "high";
      for (const p of pos) {
        await frame();
        const tx = vert ? 0 : p, ty = vert ? p : 0; tg.clearRect(0, 0, 256, 256); tg.drawImage(src, tx, ty, side, side, 0, 0, 256, 256);
        const r = seg.segment(t);
        try {
          const M = r.confidenceMasks || []; if (M.length < 5) continue; const mw = M[0].width, mh = M[0].height;
          const bgm = M[0].getAsFloat32Array(), c4 = M[4].getAsFloat32Array(), c5 = M[5] ? M[5].getAsFloat32Array() : null;
          const x0 = Math.floor(tx / W * gw), x1 = Math.min(gw, Math.ceil((tx + side) / W * gw)), y0 = Math.floor(ty / H * gh), y1 = Math.min(gh, Math.ceil((ty + side) / H * gh));
          for (let gy = y0; gy < y1; gy++) { const my = clamp(Math.floor(((gy + 0.5) / gh * H - ty) / side * mh), 0, mh - 1);
            for (let gx = x0; gx < x1; gx++) { const mx = clamp(Math.floor(((gx + 0.5) / gw * W - tx) / side * mw), 0, mw - 1), j = my * mw + mx, i = gy * gw + gx;
              const c = c4[j] - (c5 ? c5[j] * 0.8 : 0), pp = 1 - bgm[j]; if (c > cl[i]) cl[i] = c; if (pp > ps[i]) ps[i] = pp; } }
        } finally { r.close?.(); }
      }
      return { gw, gh, cl, ps };
    };
    // fill holes (pixels not connected to the border) in a binary mask
    const fillHoles = (m, w, h) => { const out = new Uint8Array(m), seen = new Uint8Array(w * h), st = [];
      const push = (i) => { if (!seen[i] && !m[i]) { seen[i] = 1; st.push(i); } };
      for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); } for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
      while (st.length) { const i = st.pop(), x = i % w; if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < w * (h - 1)) push(i + w); }
      for (let i = 0; i < w * h; i++) if (!m[i] && !seen[i]) out[i] = 2; return out; };
    // grid (0..1 values) -> alpha canvas
    const alphaCanvas = (vals, w, h) => { const c = mk(w, h), g = c.getContext("2d"), id = g.createImageData(w, h), d = id.data; for (let i = 0; i < w * h; i++) { const j = i * 4; d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = clamp(vals[i], 0, 1) * 255; } g.putImageData(id, 0, 0); return c; };
    // push-pull fill: colours flow into transparent holes (cheap inpainting)
    const pushPull = (src) => { const W = src.width, H = src.height, out = mk(W, H), o = out.getContext("2d"), lv = []; let cur = src, w = W, h = H;
      while (w > 6 && h > 6) { w = Math.max(3, w >> 1); h = Math.max(3, h >> 1); const c = mk(w, h), g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(cur, 0, 0, w, h); lv.push(c); cur = c; }
      o.imageSmoothingQuality = "high"; for (let i = lv.length - 1; i >= 0; i--) for (let r = 0; r < (i === lv.length - 1 ? 8 : 1); r++) o.drawImage(lv[i], 0, 0, W, H); o.drawImage(src, 0, 0); return out; };
    // ---- product photo -> clean dress cut-out
    const BK_BOX = "bk_mbox_v1"; let boxes = {}; try { boxes = JSON.parse(localStorage.getItem(BK_BOX)) || {}; } catch {}
    const saveBox = (k, b) => { boxes[k] = b; try { localStorage.setItem(BK_BOX, JSON.stringify(boxes)); } catch {} };
    const MC = "bk-mirror-v3";
    const fromCache = async (key) => { try { const r = await (await caches.open(MC)).match(key); return r ? URL.createObjectURL(await r.blob()) : ""; } catch { return ""; } };
    const toCache = async (key, cv) => { try { const bl = await new Promise((r) => cv.toBlob(r, "image/png")); if (!bl) return ""; (await caches.open(MC)).put(key, new Response(bl)).catch(() => {}); return URL.createObjectURL(bl); } catch { return ""; } };
    const maskOf = (src) => new Promise(async (res) => { try { const im = await loadImg(src), w = 96, h = Math.max(1, Math.round(96 * im.naturalHeight / im.naturalWidth)), c = mk(w, h), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] / 255; res({ w, h, a }); } catch { res(null); } });
    // garment width at chest line, as a fraction of the layer width
    const chestFrac = (m) => { if (!m) return 0; const row = Math.round(clamp(0.85 / KW * m.w, 0, m.h - 1)); let best = 0; for (let r = row - 1; r <= row + 1; r++) { if (r < 0 || r >= m.h) continue; let a = -1, b = -1; for (let x = 0; x < m.w; x++) if (m.a[r * m.w + x] > 0.5) { if (a < 0) a = x; b = x; } if (a >= 0) best = Math.max(best, (b - a + 1) / m.w); } return best; };
    const prep = (k) => cache[k] ||= (async () => {
      const p = cat.products[k]; if (p.cutout) { const src = url(p.cutout), m = await maskOf(src); let t = 0; if (m) for (const v of m.a) if (v < 0.5) t++; if (m && t / m.a.length > 0.08) return { src, k: 1, cut: true, m }; } // a real transparent PNG only – a normal photo here is cut out by the AI below
      const ck = `/__bkm/${encodeURIComponent(k)}?v=${encodeURIComponent(p.image)}&w=${KW}&r=3`;
      if (boxes[k] && boxes[k].v === p.image && boxes[k].seg === 3) { const hit = await fromCache(ck); if (hit) return { src: hit, k: KW / 2.3, cut: true, m: await maskOf(hit) }; }
      const bl = await blobOf(url(p.image)); const big = await bitmap(bl, 1400), nw = big.width, nh = big.height;
      let r = boxes[k] && boxes[k].v === p.image ? boxes[k].b : null;
      if (!r) { try { const lm = await timeout(getLm(), 30000); if (lm) { const sm = await bitmap(bl, 448); await frame(); const L = lm.detect(sm).landmarks?.[0]; sm.close?.();
        if (L) { const ls = L[11], rs = L[12], sw = Math.abs(ls.x - rs.x) * nw; if (sw > nw * 0.05) { const w = sw * 2.3, top = Math.min(ls.y, rs.y) * nh - sw * 0.3; r = [((ls.x + rs.x) / 2 * nw - w / 2) / nw, top / nh, w / nw, 1 - top / nh]; } } } } catch {} }
      if (!r) r = [0.14, 0.26, 0.72, 0.72];
      const seg = await timeout(getSeg().catch(() => null), 45000);
      if (seg) { try {
        const cx = (r[0] + r[2] / 2) * nw, bw = r[2] * nw * KW / 2.3, sx = cx - bw / 2, sy = r[1] * nh, sh = nh - sy;
        const sc = Math.min(1, Math.min(1100, Math.round(stage.clientWidth * Math.min(2.5, devicePixelRatio || 1) * 1.15)) / bw), W = Math.round(bw * sc), H = Math.round(sh * sc);
        await frame();
        const cv = mk(W, H), g = cv.getContext("2d"); g.imageSmoothingQuality = "high";
        const ix = Math.max(0, sx), iw = Math.min(nw, sx + bw) - ix; g.drawImage(big, ix, sy, iw, sh, (ix - sx) * sc, 0, iw * sc, H); big.close?.();
        const G = await segGrid(seg, cv, 192), n = G.gw * G.gh, bin = new Uint8Array(n); let cover = 0;
        for (let i = 0; i < n; i++) { const a = clamp((G.cl[i] - 0.3) / 0.4, 0, 1); G.cl[i] = a; if (a > 0.5) { bin[i] = 1; cover++; } }
        if (cover / n < 0.03) return { skip: true };
        {
          // keep only the biggest piece (drops stray bits) and fill holes left by arms / bags in front of the dress
          const holes = fillHoles(bin, G.gw, G.gh), av = new Float32Array(n), hv = new Float32Array(n);
          for (let i = 0; i < n; i++) { av[i] = G.cl[i]; if (holes[i] === 2) { av[i] = 1; hv[i] = 1; } }
          const A = alphaCanvas(av, G.gw, G.gh), Hm = alphaCanvas(hv, G.gw, G.gh), O = alphaCanvas(G.cl, G.gw, G.gh);
          // garment pixels only -> fill the holes with the dress's own colours
          const only = mk(W, H), og = only.getContext("2d"); og.imageSmoothingQuality = "high"; og.drawImage(cv, 0, 0); og.globalCompositeOperation = "destination-in"; og.drawImage(O, 0, 0, W, H);
          const filled = pushPull(only);
          const out = mk(W, H), o = out.getContext("2d"); o.imageSmoothingQuality = "high";
          o.drawImage(filled, 0, 0); o.globalCompositeOperation = "destination-in"; o.drawImage(Hm, 0, 0, W, H); // patches for holes
          o.globalCompositeOperation = "source-over"; o.drawImage(only, 0, 0);
          o.globalCompositeOperation = "destination-in"; o.drawImage(A, 0, 0, W, H);
          saveBox(k, { v: p.image, b: r, seg: 3 });
          const src = await toCache(ck, out);
          if (src) return { src, k: KW / 2.3, cut: true, m: { w: G.gw, h: G.gh, a: av } };
        }
      } catch {} }
      // fallback (AI could not load): soft-edged crop – not cached, so the cut-out is tried again next time
      const box = { sx: r[0] * nw, sy: r[1] * nh, sw: r[2] * nw, sh: r[3] * nh };
      const sc = Math.min(1, Math.min(900, Math.round(stage.clientWidth * Math.min(2.5, devicePixelRatio || 1) * 0.9)) / box.sw), W = Math.round(box.sw * sc), H = Math.round(box.sh * sc);
      const cv = mk(W, H), g = cv.getContext("2d"); g.drawImage(big, box.sx, box.sy, box.sw, box.sh, 0, 0, W, H); big.close?.();
      g.globalCompositeOperation = "destination-in";
      const gh = g.createLinearGradient(0, 0, W, 0); gh.addColorStop(0, "rgba(0,0,0,0)"); gh.addColorStop(0.09, "#000"); gh.addColorStop(0.91, "#000"); gh.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gh; g.fillRect(0, 0, W, H);
      const gv = g.createLinearGradient(0, 0, 0, H); gv.addColorStop(0, "rgba(0,0,0,0)"); gv.addColorStop(0.07, "#000"); gv.addColorStop(0.93, "#000"); gv.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gv; g.fillRect(0, 0, W, H);
      return { src: (await toURL(cv, "image/png")) || url(p.image), k: 1, cut: false, m: null };
    })().then((v) => { if (!v.cut && !v.skip) delete cache[k]; return v; }, (e) => { delete cache[k]; throw e; });
    // ---- placing the dress
    let cur = null; // current layer {src,k,cut,m}
    const extra = () => { // grow the dress so it covers her own clothes at the chest
      if (!cur || !cur.cut || !U || !U.utw) return 1; const gf = chestFrac(cur.m); if (!gf) return 1;
      const base = fit.w * cur.k; return clamp((U.utw * 1.06) / (gf * base), 1, 1.35); };
    const geom = () => { const e = extra(), wPct = fit.w * (cur ? cur.k : 1) * e, top = fit.y + fit.d * (1 - e); return { e, wPct, top }; };
    let erQ = 0;
    const place = () => { const G = geom(); dr.style.width = G.wPct + "%"; dr.style.left = fit.x + "%"; dr.style.top = G.top + "%"; scaleI.value = Math.round(fit.w); if (!erQ) erQ = requestAnimationFrame(() => { erQ = 0; paintErase(); }); };
    // erase: her clothes that are outside the new dress (but not her arms), between the dress's top and bottom
    const paintErase = () => {
      if (!U || !U.g || !bgFill || !cur || !cur.cut || !cur.m || dr.hidden) { er.hidden = true; return; }
      const { gw, gh, cl } = U.g, S = stage.getBoundingClientRect(), SW = S.width, SH = S.height, G = geom();
      const lw = SW * G.wPct / 100, lx = SW * fit.x / 100 - lw / 2, ly = SH * G.top / 100, m = cur.m, lh = lw * m.h / m.w;
      const vals = new Float32Array(gw * gh), armR = U.sw * 0.3, armR2 = armR * armR;
      const seg2 = (px, py, a, b) => { const vx = b.x - a.x, vy = b.y - a.y, L = vx * vx + vy * vy || 1, t = clamp(((px - a.x) * vx + (py - a.y) * vy) / L, 0, 1), dx = px - a.x - t * vx, dy = py - a.y - t * vy; return dx * dx + dy * dy; };
      let any = 0; const yTop = Math.max(ly, U.sy - U.sw * 0.15), yBot = ly + lh;
      for (let gy = 0; gy < gh; gy++) { const py = (gy + 0.5) / gh * SH; if (py < yTop || py > yBot) continue;
        for (let gx = 0; gx < gw; gx++) { const i = gy * gw + gx; if (cl[i] < 0.45) continue; const px = (gx + 0.5) / gw * SW;
          const mx = Math.floor((px - lx) / lw * m.w), my = Math.floor((py - ly) / lh * m.h); if (mx >= 0 && my >= 0 && mx < m.w && my < m.h && m.a[my * m.w + mx] > 0.35) continue;
          let arm = false; for (const [a, b] of U.arms) if (seg2(px, py, a, b) < armR2) { arm = true; break; } if (arm) continue;
          vals[i] = 1; any = 1; } }
      if (!any) { er.hidden = true; return; }
      const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(SW * dpr), H = Math.round(SH * dpr); if (er.width !== W || er.height !== H) { er.width = W; er.height = H; }
      const A = alphaCanvas(vals, gw, gh), g = er.getContext("2d"); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H); g.imageSmoothingQuality = "high";
      g.drawImage(bgFill, 0, 0, W, H); g.globalCompositeOperation = "destination-in"; g.filter = "blur(2px)"; g.drawImage(A, 0, 0, W, H); g.filter = "none"; g.globalCompositeOperation = "source-over";
      er.hidden = false;
    };
    const show = async (i) => {
      if (!list.length) return; idx = (i + list.length) % list.length; const k = list[idx], p = cat.products[k];
      $("[data-mirror-count]").textContent = `${idx + 1} / ${list.length}`; $("[data-mirror-name]").textContent = p.title; $("[data-mirror-hud]").hidden = false;
      $$("[data-mp]").forEach((x) => x.classList.toggle("on", x.dataset.mp === k));
      if (ai) { aiI.classList.add("swap"); stage.classList.add("ai-busy"); say("✨ AI aap par ye dress pehna raha hai… (10–20 sec)");
        try { const src = await aiRes(k); if (list[idx] !== k) return; aiI.src = src; aiI.hidden = false; dr.hidden = true; er.hidden = true; say("✓ Ye raha aapka look", 1800); }
        catch (e) { if (list[idx] !== k) return; say(e.message === "limit" ? "Aaj ki free try-on limit poori ho gayi – kal phir aana 💚" : "AI abhi busy hai – thodi der baad dobara try karo", 4000); }
        finally { if (list[idx] === k) { stage.classList.remove("ai-busy"); requestAnimationFrame(() => aiI.classList.remove("swap")); } }
        return; }
      dr.classList.add("swap"); const slow = setTimeout(() => say(segP ? "✨ Dress aap ke liye taiyaar ho rahi hai…" : "✨ Mirror AI load ho raha hai (pehli baar 10–20 sec)…"), 350);
      let lay; try { lay = await prep(k); } catch { clearTimeout(slow); say("Ye dress abhi load nahi hui – agli dekho", 2500); return; }
      clearTimeout(slow); if (list[idx] !== k) return; if (statusEl.textContent.startsWith("✨")) say("");
      if (lay.skip) { list = list.filter((x) => x !== k); if (!list.length) list = all.slice(); show(idx); return; }
      cur = lay; dr.src = lay.src; dr.classList.toggle("is-cutout", !!lay.cut); dr.hidden = false; place(); requestAnimationFrame(() => dr.classList.remove("swap"));
      idle(() => prep(list[(idx + 1) % list.length]).catch(() => {}));
    };
    const stop = () => { clearInterval(timer); timer = null; playB.textContent = "▶"; playB.setAttribute("aria-label", "Play"); };
    let scrolling = 0, wasPlaying = false; addEventListener("scroll", () => { scrolling = Date.now(); }, { passive: true });
    const next = () => { if (Date.now() - scrolling < 400) return; seen++; if (seen >= list.length && timer) { stop(); say(liked.length ? `Sab ${list.length} dress dekh li! 💚 Pasand: ${liked.length}` : `Sab ${list.length} dress dekh li – jo pasand aaye us par 💚 Haan dabao`, 4000); if (liked.length) board.scrollIntoView({ behavior: "smooth", block: "center" }); } show(idx + 1); };
    const play = () => { stop(); if (ai || !list.length || me.hidden) return; seen = 0; timer = setInterval(next, 3200); playB.textContent = "⏸"; playB.setAttribute("aria-label", "Pause"); };
    const flash = (t) => { const f = $("[data-mirror-flash]"); f.textContent = t; f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); };
    const snap = () => new Promise((res) => { const r = stage.getBoundingClientRect(), W = 720, H = Math.round(W * r.height / r.width), cv = mk(W, H); const g = cv.getContext("2d"); g.fillStyle = "#f6efe2"; g.fillRect(0, 0, W, H);
      const draw = (im) => { if (im === me) { const s = Math.min(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); return; } if (im === er) { g.drawImage(er, 0, 0, W, H); return; }
        const ir = im.getBoundingClientRect(); g.globalAlpha = +getComputedStyle(im).opacity || 1; g.drawImage(im, (ir.left - r.left) / r.width * W, (ir.top - r.top) / r.height * H, ir.width / r.width * W, ir.height / r.height * H); g.globalAlpha = 1; };
      if (ai && !aiI.hidden) { const s = Math.min(W / aiI.naturalWidth, H / aiI.naturalHeight), w = aiI.naturalWidth * s, h = aiI.naturalHeight * s; g.drawImage(aiI, (W - w) / 2, (H - h) / 2, w, h); }
      else { if (!me.hidden) draw(me); if (!er.hidden) draw(er); if (!dr.hidden) draw(dr); } g.fillStyle = "rgba(14,91,89,.88)"; g.fillRect(0, H - 60, W, 60); g.fillStyle = "#fff"; g.font = "600 24px system-ui"; g.fillText(String(cat.products[list[idx]]?.title || "").slice(0, 40), 16, H - 22); g.font = "500 18px system-ui"; g.textAlign = "right"; g.fillText("Bahe Kurtiz", W - 16, H - 22); cv.toBlob(res, "image/jpeg", 0.88); });
    const paintBoard = () => { mir.classList.toggle("has-likes", liked.length > 0); const lc = $("[data-mirror-likecount]"); if (lc) lc.textContent = liked.length; $("[data-mirror-liked-n]").textContent = liked.length ? `(${liked.length})` : ""; board.innerHTML = liked.length ? liked.map((l, i) => `<figure><img src="${l.src}" alt=""><figcaption>${i + 1}. ${esc(l.t)}</figcaption><button type="button" data-unlike="${i}" aria-label="Remove">✕</button></figure>`).join("") : `<p class="muted small">Jo dress "Haan" karogi, wo yahan aayegi.</p>`; };
    board.addEventListener("click", (e) => { const b = e.target.closest("[data-unlike]"); if (!b) return; liked.splice(+b.dataset.unlike, 1); paintBoard(); });
    const yes = async () => { if (!ready || (dr.hidden && aiI.hidden)) return; const k = list[idx]; if (!liked.some((l) => l.k === k)) { const b = await snap(); liked.push({ k, b, src: URL.createObjectURL(b), t: cat.products[k].title, u: cat.products[k].url }); paintBoard(); } flash("💚"); track("AddToWishlist", { content_ids: [k] }); if (timer) { clearInterval(timer); timer = setInterval(next, 3200); } next(); };
    const no = () => { if (!ready) return; flash("✕"); if (timer) { clearInterval(timer); timer = setInterval(next, 3200); } next(); };
    $("[data-mirror-yes]").addEventListener("click", yes); $("[data-mirror-no]").addEventListener("click", no);
    playB.addEventListener("click", () => (timer ? stop() : play()));
    document.addEventListener("visibilitychange", () => { if (document.hidden && timer) stop(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { mir.classList.toggle("stage-in", e.intersectionRatio > 0.45); }, { threshold: [0, 0.45, 0.8] }).observe(stage);
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { if (!e.isIntersecting && timer) { wasPlaying = true; stop(); } else if (e.isIntersecting && wasPlaying && ready) { wasPlaying = false; play(); } }, { threshold: 0.25 }).observe(stage);
    // ---- her photo: shoulders (pose) + her own clothes (segmentation) + background fill for hiding them
    const stageShot = () => { const S = stage.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(S.width * dpr), H = Math.round(S.height * dpr), c = mk(W, H), g = c.getContext("2d"); g.imageSmoothingQuality = "high";
      const s = Math.min(W / me.naturalWidth, H / me.naturalHeight), w = me.naturalWidth * s, h = me.naturalHeight * s; g.fillStyle = getComputedStyle(stage).backgroundColor || "#efe6d6"; g.fillRect(0, 0, W, H); g.drawImage(me, (W - w) / 2, (H - h) / 2, w, h); return { c, S, dpr }; };
    const fitBody = async () => {
      try {
        getSeg().catch(() => {}); const lm = await getLm(); await frame();
        const small = await bitmap(await (await fetch(me.src)).blob(), 512); const L = lm.detect(small).landmarks?.[0]; small.close?.(); if (!L) return false;
        const r = stage.getBoundingClientRect(), W = r.width, H = r.height, s = Math.min(W / me.naturalWidth, H / me.naturalHeight), dw = me.naturalWidth * s, dh = me.naturalHeight * s, ox = (W - dw) / 2, oy = (H - dh) / 2;
        const P = (n) => ({ x: ox + L[n].x * dw, y: oy + L[n].y * dh });
        const ls = P(11), rs = P(12), sw = Math.abs(ls.x - rs.x); if (sw < W * 0.06) return false;
        const sy = Math.min(ls.y, rs.y), cx = (ls.x + rs.x) / 2;
        fit = { x: cx / W * 100, y: (sy - sw * 0.3) / H * 100, w: Math.min(120, sw * 2.3 / W * 100), d: sw * 0.3 / H * 100 };
        U = { sw, sy, cx, arms: [[P(11), P(13)], [P(13), P(15)], [P(12), P(14)], [P(14), P(16)]], g: null, utw: 0 };
        return true;
      } catch { return false; }
    };
    const readBody = async () => { // her clothes + background (runs after the first dress is already showing)
      try {
        const seg = await timeout(getSeg(), 45000); if (!seg) return;
        const { c, S, dpr } = stageShot(), G = await segGrid(seg, c, 160); if (!U) return;
        U.g = G;
        // her clothes width at the chest (minus arms)
        const cy = U.sy + U.sw * 0.55, gy = clamp(Math.round(cy / S.height * G.gh), 0, G.gh - 1); let a = -1, b = -1;
        for (let gx = 0; gx < G.gw; gx++) { if (G.cl[gy * G.gw + gx] < 0.5) continue; const px = (gx + 0.5) / G.gw * S.width; if (Math.abs(px - U.cx) > U.sw * 1.4) continue; if (a < 0) a = gx; b = gx; }
        U.utw = a >= 0 ? (b - a + 1) / G.gw * 100 : 0;
        // background without her (push-pull fill)
        const hole = mk(c.width, c.height), hg = hole.getContext("2d"); hg.drawImage(c, 0, 0); hg.globalCompositeOperation = "destination-out"; hg.filter = "blur(3px)";
        const pv = new Float32Array(G.gw * G.gh); for (let i = 0; i < pv.length; i++) pv[i] = G.ps[i] > 0.3 ? 1 : 0; hg.drawImage(alphaCanvas(pv, G.gw, G.gh), 0, 0, c.width, c.height); hg.drawImage(alphaCanvas(pv, G.gw, G.gh), 0, 0, c.width, c.height); hg.filter = "none";
        await frame(); bgFill = pushPull(hole); void dpr;
        place();
      } catch {}
    };
    $("[data-mirror-file]").addEventListener("change", (e) => {
      const f = e.target.files[0]; if (!f) return; stop(); say("📷 Photo taiyaar ho rahi hai…"); aiCache = {}; aiI.hidden = true; meData = ""; U = null; bgFill = null; er.hidden = true;
      (async () => { try { const b = await bitmap(f, 1024), c = mk(b.width, b.height); c.getContext("2d").drawImage(b, 0, 0); b.close?.(); meData = c.toDataURL("image/jpeg", 0.86); } catch {} })();
      (async () => { try { const b = await bitmap(f, 1400), c = mk(b.width, b.height); c.getContext("2d").drawImage(b, 0, 0); b.close?.(); me.src = (await toURL(c, "image/jpeg", 0.9)) || URL.createObjectURL(f); } catch { me.src = URL.createObjectURL(f); } })();
      me.onload = async () => { me.hidden = false; $("[data-mirror-empty]").hidden = true; $("[data-mirror-vote]").hidden = false; $("[data-mirror-tip]").hidden = false;
        await aiReady;
        if (ai) { for (let t = 0; !meData && t < 50; t++) await new Promise((r) => setTimeout(r, 100)); ready = true; $("[data-mirror-tip]").textContent = "Na / Haan dabao – har dress AI se aap par fit-to-fit banegi"; await show(idx); return; }
        say("✨ Aapki body ka naap le rahe hain…"); poseOk = await timeout(fitBody(), 30000);
        if (!poseOk) { const s = Math.min(1, (stage.clientWidth / stage.clientHeight) / (me.naturalWidth / me.naturalHeight)); fit = { x: 50, y: 22, w: 52 * s, d: 4 }; U = null; }
        say(poseOk ? "✓ Fit ho gaya! Dresses aap par aa rahi hain…" : "Gardan par tap karo, dress wahan aa jayegi", 3500);
        ready = true; await show(idx); if (poseOk) readBody(); play(); };
    });
    catalog().then((c) => {
      cat = c; all = Object.entries(c.products).filter(([, p]) => p.image && p.in_stock !== false).map(([k]) => k); list = all.slice();
      const box = $("[data-mirror-picks]");
      box.innerHTML = all.map((k) => { const p = c.products[k]; return `<button type="button" data-mp="${esc(k)}"><img src="${esc(url(p.cutout || p.thumb || p.image))}" alt="${esc(p.title)}" loading="lazy" decoding="async"><span>${esc(p.title)}</span></button>`; }).join("");
      box.addEventListener("click", (e) => { const b = e.target.closest("[data-mp]"); if (!b) return; if (me.hidden) { toast("Pehle apni photo daalo 📷"); stage.scrollIntoView({ behavior: "smooth", block: "center" }); return; } stop(); if (!list.includes(b.dataset.mp)) list = all.slice(); show(list.indexOf(b.dataset.mp)); });
      const occ = [...new Set(all.flatMap((k) => [].concat(c.products[k].occ || [])))].filter(Boolean);
      const ob = $("[data-mirror-occ]");
      if (occ.length) { ob.innerHTML = [`<button type="button" class="on" data-mo="">All</button>`, ...occ.map((o) => `<button type="button" data-mo="${esc(o)}">${esc(o)}</button>`)].join("");
        ob.addEventListener("click", (e) => { const b = e.target.closest("[data-mo]"); if (!b) return; $$("[data-mo]", ob).forEach((x) => x.classList.toggle("on", x === b)); const o = b.dataset.mo; list = o ? all.filter((k) => [].concat(cat.products[k].occ || []).includes(o)) : all.slice(); if (!list.length) list = all.slice(); idx = 0; show(0); if (!me.hidden) play(); }); }
      else ob.previousElementSibling.hidden = ob.hidden = true;
      // warm up: start cutting the first dresses while she picks her photo
      idle(() => { getSeg().catch(() => {}); });
    }).catch(() => {});
    scaleI.addEventListener("input", (e) => { stop(); fit.w = +e.target.value; place(); });
    $("[data-mirror-op]").addEventListener("input", (e) => { dr.style.opacity = e.target.value / 100; });
    // drag dress; swipe / tap on photo
    let drag = null, sw0 = null;
    dr.addEventListener("pointerdown", (e) => { stop(); drag = { x: e.clientX, y: e.clientY, px: fit.x, py: fit.y }; dr.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); });
    dr.addEventListener("pointermove", (e) => { if (!drag) return; const r = stage.getBoundingClientRect(); fit.x = drag.px + (e.clientX - drag.x) / r.width * 100; fit.y = drag.py + (e.clientY - drag.y) / r.height * 100; place(); });
    dr.addEventListener("pointerup", () => (drag = null));
    stage.addEventListener("pointerdown", (e) => { if (e.target === dr || me.hidden) return; sw0 = { x: e.clientX, y: e.clientY }; });
    stage.addEventListener("pointerup", (e) => { if (!sw0) return; const dx = e.clientX - sw0.x, dy = e.clientY - sw0.y; sw0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { dx > 0 ? yes() : no(); return; }
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && !dr.hidden) { const r = stage.getBoundingClientRect(); fit.x = (e.clientX - r.left) / r.width * 100; fit.y = (e.clientY - r.top) / r.height * 100 - 2; place(); } });
    // share: all liked looks / top-3 vote card / wishlist
    const shareText = () => { const code = myCode(); return `Kaunsi pehnu? 🤔 Number bata do!\n${liked.slice(0, 6).map((l, i) => `${i + 1}. ${l.t} – ${location.origin}/${String(l.u).replace(/^\//, "")}${code ? "?ref=" + code : ""}`).join("\n")}\n\nApni photo par try karo: ${location.origin}/mirror/${code ? "?ref=" + code : ""}`; };
    const shareFiles = async (files, text) => { try { if (navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files, text }); return; } } catch (e) { if (e?.name === "AbortError") return; } window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener"); };
    $("[data-mirror-share]").addEventListener("click", () => { if (!liked.length) { toast("Pehle kuch dress par 💚 Haan karo"); return; } shareFiles(liked.slice(0, 6).map((l, i) => new File([l.b], `look-${i + 1}.jpg`, { type: "image/jpeg" })), shareText()); });
    $("[data-mirror-card]").addEventListener("click", async () => {
      if (liked.length < 2) { toast("Kam se kam 2 dress par 💚 Haan karo"); return; }
      const top = liked.slice(0, 3), W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#0e5b59"); gr.addColorStop(1, "#083b3a"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = "#e8c776"; g.textAlign = "center"; g.font = "600 34px system-ui"; g.fillText("BAHE KURTIZ · MIRROR", W / 2, 90); g.fillStyle = "#fff"; g.font = "700 76px Georgia, serif"; g.fillText("Kaunsi pehnu?", W / 2, 190); g.font = "500 36px system-ui"; g.fillText("Number reply karo 👇", W / 2, 245);
      const gap = 24, cw = (W - gap * (top.length + 1)) / top.length, ch = Math.min(cw * 1.45, 880), y = 300;
      for (let i = 0; i < top.length; i++) { const im = await loadImg(top[i].src); const x = gap + i * (cw + gap); const s = Math.max(cw / im.width, ch / im.height), w = im.width * s, h = im.height * s; g.save(); g.beginPath(); g.roundRect ? g.roundRect(x, y, cw, ch, 22) : g.rect(x, y, cw, ch); g.clip(); g.drawImage(im, x + (cw - w) / 2, y + (ch - h) / 2, w, h); g.restore();
        g.fillStyle = "#e8c776"; g.beginPath(); g.arc(x + cw / 2, y + ch, 46, 0, Math.PI * 2); g.fill(); g.fillStyle = "#083b3a"; g.font = "800 50px system-ui"; g.fillText(String(i + 1), x + cw / 2, y + ch + 18); }
      const code = myCode(); g.fillStyle = "#fff"; g.font = "600 38px system-ui"; g.fillText(`${location.host}/mirror`, W / 2, H - 120); g.font = "500 30px system-ui"; g.fillStyle = "#cfe3e1"; g.fillText(code ? `Apni photo par try karo · code ${code}` : "Apni photo par try karo", W / 2, H - 70);
      cv.toBlob((bl) => shareFiles([new File([bl], "kaunsi-pehnu.jpg", { type: "image/jpeg" })], shareText()), "image/jpeg", 0.9);
    });
    $("[data-mirror-wish]").addEventListener("click", () => { if (!liked.length) { toast("Pehle kuch dress par 💚 Haan karo"); return; } const w = getW(); liked.forEach((l) => { if (!w.includes(l.k)) w.push(l.k); }); setW(w); toast(`${liked.length} dress wishlist mein ♡`); });
  }
  // ---------- footer: Bahe VIP email sign-up (Brevo "Bahe VIP" list via /api/subscribe + Google Sheet) ----------
  $$("[data-vip-form]").forEach((vf) => vf.addEventListener("submit", (e) => {
    e.preventDefault(); const inp = vf.email, msg = $("[data-vip-msg]", vf), em = String(inp.value || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { msg.textContent = "Please enter a valid email address."; msg.className = "vip-msg err"; inp.focus(); return; }
    const btn = vf.querySelector("button[type=submit],button:not([type])"); if (btn) btn.disabled = true; msg.textContent = "Saving…"; msg.className = "vip-msg";
    fetch("/api/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type: "signup", email: em, name: getUser()?.name || "", consent: "yes", source: "footer" }) })
      .then((r) => r.ok ? r.json().catch(() => ({})) : Promise.reject(r.status)).then((j) => { if (j && j.ok === false) throw new Error(j.error || "no");
        sendSheet({ type: "signup", email: em, name: getUser()?.name || "", consent: "yes", source: "footer", _noSub: true }); track("Lead", { content_name: "footer_vip" });
        vf.querySelector(".vip-row").hidden = true; msg.textContent = "💚 You're on the VIP list! Watch your inbox for early access – your free gift comes with your first order."; msg.className = "vip-msg ok"; })
      .catch(() => { if (BK.sheet) { sendSheet({ type: "signup", email: em, name: getUser()?.name || "", consent: "yes", source: "footer_retry", _noSub: true }); vf.querySelector(".vip-row").hidden = true; msg.textContent = "💚 Thank you – we have your email and will add you to the VIP list."; msg.className = "vip-msg ok"; return; } if (btn) btn.disabled = false; msg.textContent = "Sorry, we couldn't save that just now – please try again, or message us on WhatsApp."; msg.className = "vip-msg err"; });
  }));
  // ---------- CRO: bag drawer perks (USD) – free potli line + "order today → est. delivery" from the same BK.ship / market rules as the product page ----------
  function cartPerks() {
    let bought = false; try { bought = localStorage.getItem("bk_bought") === "1"; } catch {}
    document.querySelectorAll("[data-potli]").forEach((el) => (el.hidden = bought));
    paintBagEta();
  }
  try { cartPerks(); } catch {}
  (() => {
    const sg = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, sset = (k, v) => { try { sessionStorage.setItem(k, v); } catch {} };
    const lg = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, lset = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
    const bc = document.body.classList, offPage = !!co || location.pathname.indexOf("/admin") > -1 || ["checkout-page", "dash-page", "mirror-page", "feed-page", "tags-page"].some((c) => bc.contains(c));
    const fresh = !sg("bk_s"); sset("bk_s", "1");
    // session product views (for the mobile leave-attempt trigger)
    const here = $("[data-product]")?.dataset.product; let pvs = []; try { pvs = JSON.parse(sg("bk_pvs") || "[]"); } catch {} if (here && !pvs.includes(here)) { pvs.push(here); sset("bk_pvs", JSON.stringify(pvs.slice(-20))); }
    const thumbs = async (n) => { try { const cat = await catalog(); return bag.filter((i) => cat.products[i.slug]).slice(0, n).map((i) => ({ ...i, p: cat.products[i.slug] })); } catch { return []; } };

    // 1) returning visitor with items in the bag → small dismissible banner, once per session
    if (fresh && bag.length && !offPage && !sg("bk_bn")) setTimeout(async () => {
      if (!bag.length) return; sset("bk_bn", "1");
      const items = await thumbs(1), it = items[0];
      const el = document.createElement("div"); el.className = "bag-nudge"; el.setAttribute("role", "region"); el.setAttribute("aria-label", "Items saved in your bag");
      el.innerHTML = `${it ? `<img src="${esc(url(it.p.thumb || it.p.image))}" alt="" width="40" height="60" decoding="async">` : ""}<p><b>You left something beautiful in your bag 💛</b><span>Your picks are saved for you</span></p><button class="btn btn-sm" type="button" data-bn-view>View bag</button><button class="bn-x" type="button" aria-label="Dismiss" data-bn-x>×</button>`;
      document.body.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("show")));
      const bye = () => { el.classList.remove("show"); setTimeout(() => el.remove(), 400); };
      $("[data-bn-x]", el).onclick = bye; $("[data-bn-view]", el).onclick = () => { bye(); openCart(); };
      setTimeout(bye, 15000);
    }, 1200);

    // 2) leave-attempt VIP offer – international (USD) shoppers only; never on checkout/admin, max once in 7 days, never after sign-up or the sign-in popup
    const u0 = getUser();
    const eligible = () => BK.xp && isUSD() && !offPage && !(u0 && (u0.phone || u0.email)) && !lg("bk_vip") && !sg("bk_lp") && !sg("bk_xs") && Date.now() - (+lg("bk_exit") || 0) > 7 * 864e5
      && !document.querySelector("dialog[open]") && !document.documentElement.classList.contains("locked");
    if (!eligible()) return;
    const t0 = Date.now(); let shown = false;
    const show = async (why) => {
      if (shown || !eligible()) return; shown = true; sset("bk_xs", "1"); lset("bk_exit", String(Date.now()));
      const items = bag.length ? await thumbs(3) : [];
      const d = document.createElement("dialog"); d.className = "exit-modal"; d.setAttribute("aria-labelledby", "exit-h"); d.setAttribute("aria-describedby", "exit-d");
      d.innerHTML = `<form class="exit-box" method="dialog" novalidate data-exit-form><button class="icon-btn login-x" type="button" data-exit-x aria-label="Close">×</button>
        <p class="eyebrow">Bahe VIP · made in Jaipur</p><h2 id="exit-h">Before you go – get a free handmade potli with your first order</h2>
        <p class="muted small" id="exit-d">Join Bahe VIP for early access to new drops. No code needed – the potli is packed with your first order.</p>
        ${items.length ? `<div class="exit-bag"><p>Still in your bag</p><div>${items.map((i) => `<img src="${esc(url(i.p.thumb || i.p.image))}" alt="${esc(i.p.title)}${i.size ? " – size " + esc(i.size) : ""}" width="56" height="84" decoding="async">`).join("")}</div></div>` : ""}
        <label>Email<input type="email" name="email" required autofocus maxlength="120" autocomplete="email" inputmode="email" placeholder="you@example.com"></label>
        <label><span>WhatsApp <span class="muted">(optional)</span></span><input type="tel" name="phone" maxlength="18" autocomplete="tel" placeholder="+1 555 123 4567"></label>
        <p class="exit-msg" data-exit-msg role="status" aria-live="polite"></p>
        <button class="btn btn-block" type="submit">Get my free potli</button>
        ${items.length ? `<button class="btn btn-ghost btn-block" type="button" data-exit-bag>View my bag</button>` : ""}
        <p class="muted tiny">No spam · leave anytime · <a href="${url("privacy/")}">Privacy</a></p></form>`;
      document.body.appendChild(d); d.showModal();
      const f = $("[data-exit-form]", d), msg = $("[data-exit-msg]", d);
      $("[data-exit-x]", d).onclick = () => d.close(); d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); d.addEventListener("close", () => setTimeout(() => d.remove(), 50));
      $("[data-exit-bag]", d)?.addEventListener("click", () => { d.close(); openCart(); });
      f.addEventListener("submit", async (e) => { e.preventDefault(); const em = String(f.email.value || "").trim().toLowerCase(), ph = String(f.phone.value || "").trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { msg.textContent = "Please enter a valid email address."; msg.className = "exit-msg err"; f.email.focus(); return; }
        const cat = bag.length ? await catalog().catch(() => null) : null;
        sendSheet({ type: "signup", email: em, phone: ph, name: getUser()?.name || "", consent: "yes", source: "exit_offer", items: cat ? bag.map((i) => `${cat.products[i.slug]?.title || i.slug} ${i.size || ""} x${i.qty}`).join("; ") : "" });
        track("Lead", { content_name: "exit_offer" }); lset("bk_vip", "1");
        f.innerHTML = `<button class="icon-btn login-x" type="button" data-exit-x2 aria-label="Close">×</button><h2 id="exit-h">💛 You're on the list!</h2><p>Check your inbox for a welcome note from Jaipur. Your free handmade potli comes with your first order.</p>${bag.length ? `<button class="btn btn-block" type="button" data-exit-bag2>Complete my order</button>` : `<button class="btn btn-block" type="button" data-exit-x3>Keep shopping</button>`}`;
        $("[data-exit-x2]", f).onclick = () => d.close(); $("[data-exit-x3]", f)?.addEventListener("click", () => d.close()); $("[data-exit-bag2]", f)?.addEventListener("click", () => { d.close(); openCart(); }); });
    };
    const coarse = matchMedia("(pointer: coarse)").matches;
    if (!coarse) document.addEventListener("mouseout", (e) => { if (!e.relatedTarget && e.clientY <= 0 && Date.now() - t0 > 4000) show("mouse"); });
    else {
      const engaged = () => pvs.length >= 2 || bag.length > 0;
      window.BKxo = () => !shown && engaged() && eligible(); // the sign-in invite waits while this offer is armed (never two popups)
      let last = Date.now(), hist = [];
      const act = () => { last = Date.now(); };
      ["touchstart", "pointerdown", "keydown", "input"].forEach((ev) => addEventListener(ev, act, { passive: true }));
      // fast flick back up to the top after real browsing (heading for the address bar / back) – no history tricks
      addEventListener("scroll", () => { act(); const now = Date.now(), y = scrollY; hist.push([now, y]); hist = hist.filter(([t]) => now - t < 700);
        if (y < 150 && Math.max(...hist.map((h) => h[1])) - y > innerHeight * 0.6 && engaged() && now - t0 > 10000) show("scrollup"); }, { passive: true });
      const iv = setInterval(() => { if (shown) return clearInterval(iv); if (document.visibilityState === "visible" && engaged() && Date.now() - last >= 25000) show("idle"); }, 1000);
    }
  })();

  // ---------- weekly drops: countdown + "notify me" on coming-soon products (→ Bahe VIP list, source drop:<slug>) ----------
  $$("[data-drop-cd]").forEach((el) => { const T = Date.parse(el.dataset.dropCd + "T00:00:00+05:30"); if (isNaN(T)) return;
    const tick = () => { const ms = T - Date.now(); if (ms <= 0) { el.textContent = "Launching today – check back soon"; return; } const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60; el.textContent = `Launches in ${d ? d + "d " : ""}${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m`; setTimeout(tick, 30000); };
    el.hidden = false; tick(); });
  $$("[data-drop-form]").forEach((f) => f.addEventListener("submit", (e) => { e.preventDefault();
    const slug = f.closest("[data-drop]")?.dataset.drop || "", em = String(f.email.value || "").trim().toLowerCase(), msg = $("[data-drop-msg]", f);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { msg.textContent = "Please enter a valid email address."; msg.className = "drop-msg err"; f.email.focus(); return; }
    sendSheet({ type: "signup", email: em, name: getUser()?.name || "", consent: "yes", source: "drop:" + slug, items: "Notify on launch: " + slug });
    track("Lead", { content_name: "drop_notify", content_ids: [slug] });
    f.querySelector(".pin-row").hidden = true; msg.textContent = "💚 You're on the list for this drop. We'll email you when it's live."; msg.className = "drop-msg ok"; }));
})();
(() => {
  const a = document.querySelector("a.wa-order"); if (!a) return;
  a.addEventListener("click", () => {
    const b = document.querySelector('.size[aria-pressed="true"]'); const z = b ? b.dataset.size : "";
    try { const u = new URL(a.href); const t = (u.searchParams.get("text") || "").replace(/Size: [^\n]*/, "Size: " + z); a.href = u.origin + u.pathname + "?text=" + encodeURIComponent(t); } catch {}
  });
})();
(() => { try { if (matchMedia("(max-width: 760px)").matches) document.querySelectorAll("details.fcol[open]").forEach((d) => d.removeAttribute("open")); } catch {} })();
// Home rotation ("Picked for this week" + New Arrivals order) runs inline in the page before first paint – see ROT_JS in build.mjs.

// Order-by dates never show after they pass (the site rebuilds daily at 07:00 IST; this covers the hours in between): hide at the end of that day, India time
(() => { try { const now = Date.now(); let gone = 0; document.querySelectorAll("[data-until]").forEach((el) => { const t = Date.parse(el.dataset.until + "T23:59:59+05:30"); if (t && now > t) { el.remove(); gone++; } }); if (gone) document.querySelectorAll(".pdp-ob").forEach((box) => { if (![...box.children].some((c) => c.getClientRects().length)) box.remove(); }); } catch {} })(); // layout is only measured when a date has actually passed

// Sales switch on/off on the visitor's clock even if the page stays open past midnight IST
(() => { try { window.bkSale && bkSale(); } catch {} })();

// "Questions … answered by us" (homepage, product pages, /wholesale/, /contact/): answers the owner marked public after the page was built
(() => { try { const box = document.querySelector("[data-answers]"); if (!box) return; const kind = box.dataset.answers, max = Number(box.dataset.max) || 12, base = (window.BK && BK.base) || "/";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const match = (a) => kind === "all" ? true : kind.indexOf("p:") === 0 ? a.product === kind.slice(2) : (kind === "wholesale") === (a.type === "wholesale");
  fetch(base + "api/answers" + (kind === "wholesale" ? "?type=wholesale" : "")).then((r) => r.json()).then((d) => {
    if (!d || !d.ok || !Array.isArray(d.answers)) return; const list = box.querySelector(".qa-list"); if (!list) return;
    const ids = new Set(d.answers.map((a) => a.id)); box.querySelectorAll("[data-qa-id]").forEach((el) => { if (!ids.has(el.dataset.qaId)) el.remove(); }); // owner made it private again
    const fresh = d.answers.filter((a) => match(a) && !box.querySelector(`[data-qa-id="${CSS.escape(a.id)}"]`));
    if (fresh.length) list.insertAdjacentHTML("afterbegin", fresh.map((a) => `<article class="qa-item" data-qa-id="${esc(a.id)}"><p class="qa-q">${esc(a.question)}</p><p class="qa-by">${a.name ? esc(a.name) : "Customer"}${a.from ? " · " + esc(a.from) : ""}${a.date ? " · " + esc(a.date) : ""}</p><div class="rv-reply"><b>Reply from Bahe Kurtiz</b><p>${esc(a.reply).replace(/\n/g, "<br>")}</p></div></article>`).join(""));
    [...list.querySelectorAll("[data-qa-id]")].slice(max).forEach((el) => el.remove());
    box.hidden = !list.querySelector("[data-qa-id]");
  }).catch(() => {});
} catch {} })();

// homepage review row: replies the owner wrote after the page was built
(() => { try { const row = document.querySelector(".rev-row"); if (!row || !row.querySelector("[data-rv-id]")) return; const base = (window.BK && BK.base) || "/";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  fetch(base + "api/reviews?all=approved").then((r) => r.json()).then((d) => { if (!d || !d.ok || !Array.isArray(d.reviews)) return;
    d.reviews.forEach((r) => { const f = row.querySelector(`[data-rv-id="${CSS.escape(r.id)}"] blockquote`); if (!f) return; const old = f.querySelector(".rv-reply"); if (old) old.remove(); if (r.reply) f.insertAdjacentHTML("beforeend", `<div class="rv-reply"><b>Reply from Bahe Kurtiz</b>${r.reply_date ? ` <span class="muted small">· ${esc(r.reply_date)}</span>` : ""}<p>${esc(r.reply)}</p></div>`); });
  }).catch(() => {});
} catch {} })();
// review photos: tap a thumbnail → full photo in a viewer (swipe / arrows between that review's photos; Esc, ✕ or tap outside closes)
(function () { try {
  let box = null, list = [], at = 0, back = null;
  const show = () => { const a = list[at]; box.querySelector("img").src = a.href; box.querySelector("img").alt = (a.querySelector("img") || {}).alt || "Customer photo"; box.querySelector("[data-n]").textContent = list.length > 1 ? `${at + 1} / ${list.length}` : ""; box.querySelectorAll("[data-go]").forEach((b) => (b.hidden = list.length < 2)); };
  const close = () => { if (!box || box.hidden) return; box.hidden = true; box.querySelector("img").removeAttribute("src"); document.documentElement.style.overflow = ""; if (back) back.focus(); };
  const make = () => {
    box = document.createElement("div"); box.className = "rv-lb"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Customer photo");
    box.innerHTML = '<button type="button" class="rv-lb-x" aria-label="Close">✕</button><button type="button" class="rv-lb-go" data-go="-1" aria-label="Previous photo">‹</button><img alt=""><button type="button" class="rv-lb-go" data-go="1" aria-label="Next photo">›</button><p data-n></p>';
    document.body.appendChild(box);
    box.addEventListener("click", (e) => { const g = e.target.closest("[data-go]"); if (g) { at = (at + Number(g.dataset.go) + list.length) % list.length; show(); return; } if (e.target === box || e.target.closest(".rv-lb-x")) close(); });
    let x0 = null; box.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", (e) => { if (x0 === null || list.length < 2) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) { at = (at + (dx < 0 ? 1 : -1) + list.length) % list.length; show(); } }, { passive: true });
    document.addEventListener("keydown", (e) => { if (box.hidden) return; if (e.key === "Escape") close(); else if (list.length > 1 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { at = (at + (e.key === "ArrowRight" ? 1 : -1) + list.length) % list.length; show(); } });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[data-rv-full]"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); if (!box) make(); back = a; const g = a.closest(".rv-pics"); list = g ? [...g.querySelectorAll("a[data-rv-full]")] : [a]; at = Math.max(0, list.indexOf(a));
    box.hidden = false; document.documentElement.style.overflow = "hidden"; show(); box.querySelector(".rv-lb-x").focus();
  });
} catch {} })();
// UX audit 9 Dec 2026: on phones the green WhatsApp circle sat on top of product names and "View all" – it now slides away while you scroll down and comes back when you scroll up
(() => { const w = document.querySelector(".wa-float"); if (!w || !window.matchMedia) return; const mq = matchMedia("(max-width:900px)"); let y = scrollY;
  addEventListener("scroll", () => { if (!mq.matches) return; const ny = scrollY; if (ny > y + 4 && ny > 200) w.classList.add("wa-away"); else if (ny < y - 4) w.classList.remove("wa-away"); y = ny; }, { passive: true }); })();
// UX audit 9 Dec 2026: on phones the long description is shortened with a "Read more" button (all text stays on the page)
(() => { const d = document.querySelector("[data-desc-clamp]"); if (!d || !window.matchMedia || !matchMedia("(max-width:760px)").matches) return; d.classList.add("clamp");
  if (d.scrollHeight <= d.clientHeight + 40) { d.classList.remove("clamp"); return; }
  const b = document.createElement("button"); b.type = "button"; b.className = "desc-more"; b.textContent = "Read more ↓"; d.after(b);
  b.addEventListener("click", () => { const open = d.classList.toggle("clamp"); b.textContent = open ? "Read more ↓" : "Show less ↑"; if (open) d.closest("details")?.scrollIntoView({ block: "start", behavior: "smooth" }); }); })();

