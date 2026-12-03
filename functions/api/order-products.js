// Which catalog products are in an order? Used by the "delivered – please review" email.
// 1) the SKU list "slug|size|qty;…" (new orders) 2) the full product title inside the items text "Title M x1; …"
// 3) else: no guess (the email then links the general review page with the order number filled in).
export function orderProducts(o, products) {
  const P = products || {}, out = [], add = (slug) => { if (P[slug] && !out.includes(slug)) out.push(slug); };
  String(o.skus || "").split(/[;,]/).forEach((x) => add(x.split("|")[0].trim()));
  if (!out.length) { const it = String(o.items || "").toLowerCase(); Object.keys(P).forEach((slug) => { const t = String(P[slug].title || "").toLowerCase(); if (t && it.includes(t)) add(slug); }); }
  return out.slice(0, 6);
}
// product page review form, order number filled in (Verified Buyer once the order is Delivered)
export const reviewLink = (site, p, ref) => `${site}/${String(p.url || "").replace(/^\//, "")}?order=${encodeURIComponent(ref)}#write-review`;
