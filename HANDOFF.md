# HANDOFF – Bahe Kurtiz website (updated 3 Dec 2026, evening)

Read this first in a new session. Repo: `bahekurtiz/bahekurtiz.github.io` · build: `node build.mjs` → `_site/` · Cloudflare Pages deploys `main` (Pages Functions in `functions/api/`).

## Rules (owner – never break)
- **Prices:** product prices are the 7 Nov 2026 levels (commit `e50e32a`; Saanjh/Leher ₹1,699/$50 since 29 Nov). Never change any price, MRP, USD price or B2B/wholesale price unless the owner asks. MRP display stays OFF. **No wholesale/B2B rate anywhere public** ("Price on quote – written quote on WhatsApp"); B2B pages show no retail price and no Offer schema.
- **"Own unit" wording, payment (Razorpay / PayPal), existing orders data:** do not change.
- **Orders:** only PAID orders appear in Orders (dashboard rule `isPaid`) – never break.
- **Git:** `git pull --rebase origin main`, small commits straight to `main`, push only after `node build.mjs` passes + `python3 scripts/site-audit.py` (0 broken links) + `python3 scripts/price-check.py` (0 mismatch). Commit trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` + `Claude-Session: …`.
- White-hat SEO only, no fake reviews/ratings (marketplace ratings never in schema), no URL change without a 301, never delete files without asking, prices only ₹ and US$. Owner replies in Hinglish; no "your tasks" lists unless unavoidable.

## Done recently (Nov–3 Dec 2026)
- SEO rounds: CTR titles (15 guides 2 Dec), B2B pages (private label / wholesale / manufacturer Jaipur), `/work-with-us/` hub, Buyer Questions (`content/buyer-questions.json`), merchant-listing Product schema (MadeToOrder, sold-out size OutOfStock, return fees), noindex cleanup (only utility/filter pages), 404 → 301 map (`content/draft-redirects.json`, `content/redirects.txt`), `scripts/unlive-guard.mjs` (future/draft posts never public).
- 3-month SEO plan in `README.md` (King of Kings); scheduled tasks: Monday weekly routine + daily SEO round (Tue/Thu/Sat).
- **Order status fix (dashboard, `build.mjs` → `dashMain`):** courier + tracking saved → status Shipped (shown "In Transit"); Orders API status wins over the old Sheet script on reload; names Paid → Packing → In Transit → Delivered (Sheet values unchanged); stuck paid orders with tracking move to In Transit once on open (tracking email by button). Tested on a local mock only.
- **Customer reviews:** form on every product page (`static/assets/reviews.js`), `functions/api/reviews.js`, dashboard "⭐ Customer reviews" (Pending / Approve / Reject, no delete), approved → `content/site-reviews.json` (daily `publish.yml`) → Review/aggregateRating schema.

## Open / waiting
1. **Apps Script v5 is LIVE** (owner deployed "Version 3", 3 Dec 5:25 PM IST, same link). Live check (GitHub Actions → "Live check (reviews)", `scripts/live-check.mjs`): storage OK (Google Sheet), review form markup + `reviews.js` on product pages, a test review saved as **Pending** and NOT shown publicly ✓.
2. **Waiting on the owner (needs the owner key – never in chat/repo):** in the dashboard "⭐ Customer reviews" approve the test review **"TEST – please reject"** (product: Mayuri – sage teal kurta palazzo set) → it must show on that product page → then set it to **Rejected** (or delete that one row in the Sheet "Reviews" tab). Re-run "Live check (reviews)" (send_test = false) to confirm it is shown after approval and gone after reject. Step-time columns (Paid at / Packing at / In Transit at / Delivered at) fill from the next status change.
3. Site-check finding not fixed yet: owner dashboard "Control center" race – `build.mjs` `controlCenter()` writes `$("[data-cc-tests]").innerHTML` without a null check (harmless, one-line fix).
4. Search Console data via Windsor has been unavailable since 20 Nov (account limit) – SEO rounds use `content/keyword-map.json` + say "data <date>".
5. Test orders BK-TEST-1001/1002/1003 existed only in a local mock (scratchpad) – never in the real Sheet or repo.
