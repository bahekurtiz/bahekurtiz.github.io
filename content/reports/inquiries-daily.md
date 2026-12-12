# Daily inquiries (WhatsApp / quote form / email)

Updated: 2026-12-12 15:36 IST · Goal: 30–50 international inquiries a day.

Counts are taps/submits per visitor per page (repeat taps within 60 s are counted once). Country comes from Cloudflare (IP), nothing personal is stored. EU visitors are counted only after they accept cookies.

## ⚠️ No numbers yet (no_storage)

One-time setup in Cloudflare (2 minutes):

1. Cloudflare dashboard → Storage & Databases → KV → Create namespace → name it **bahe-inquiries**.
2. Workers & Pages → bahekurtiz (Pages project) → Settings → Bindings → Add → KV namespace → Variable name **INQ** → choose bahe-inquiries → Save.
3. Deployments → latest → Retry deployment. From then on every WhatsApp tap, quote form and email tap is counted by country.

Meanwhile the same events go to Google Analytics 4 as event **inquiry** (method = whatsapp / quote / email) – GA4 → Reports → Engagement → Events.
