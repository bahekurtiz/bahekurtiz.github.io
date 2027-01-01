# Bahe Kurtiz – वेबसाइट (bahekurtiz.com)

> **FABRIC + ALL-CATEGORY DOMINATION (owner 30 Dec 2026, permanent):** hub /fabrics/ (build.mjs FABRIC_ROWS – every fabric with live products, price range, which-fabric-for, comparisons, B2B sourcing, FAQ schema; also in llms.txt / agents.md / brand-facts.json "Fabrics we work with"). Fabric pages = the EXISTING /craft/<fabric>/ URLs (no duplicates): write content/page-guides/craft--<fabric>.json (700–1000 words: what it is, feel, season/occasion, care, price range, which-fabric-for table, real products, bulk/private-label block, FAQ 6) and THEN remove "craft/<fabric>/" from settings noindex_paths. 1 per day, by live products: ✅ cotton (30 Dec) → ✅ georgette (30 Dec) → ✅ linen (30 Dec) → chiffon → velvet → kota doria → taffeta → chinon → jam silk → chanderi → cotton flex. **Need owner confirmation before any page (no products yet):** mulmul, cambric, rayon, modal, khadi, crepe, organza (dupattas only), muslin, silk blends – do we stitch them for bulk? Comparisons: ✅ georgette vs chiffon vs organza (upgraded), ✅ linen vs cotton (upgraded), ✅ chinon vs georgette (live 31 Dec); next: mulmul vs cotton / cotton vs rayon (only after owner confirms rayon/mulmul), velvet vs silk for winter. Category hubs queue: ✅ Wedding · ✅ Premium · ✅ Co-ord (30 Dec) · ✅ Kurta Pant Dupatta (30 Dec) → ✅ Party Wear (30 Dec) → ✅ Festive (30 Dec) → Casual Wear → Office Wear → Kurtis → Cotton/Summer. PDP "Fabric" row already links /craft/<fabric>/. Daily report line: fabric page done · hub done · links added.

> **SPEED (owner 1 Jan 2027, January = top level):** run every Jan-sprint task with specialist subagents IN PARALLEL every day, without waiting for the owner: weak-page batches of 10 per agent (3–4 agents → 30+ upgrades/day; upgrades of existing URLs have no daily limit), plus 1 hub, 1 demand page, 1 B2B page and 1 fabric page agent, 1 pins agent. Before starting: `git pull` and skip files any other session changed in the last 24 h (`git log --since`), and count today's new URLs from all sessions (max 2). Each batch: build + site-audit + price-check + buyer-eye on the changed pages, then its own small commit and push. Truth rules unchanged. **Daily report (evening):** pages upgraded · new pages · internal links added · pins · impressions/day vs 3,000 (AHEAD/BEHIND when data is available).

> **JANUARY SPRINT (owner 1 Jan 2027): Dec milestone HIT (~900 impr/day, 648 clicks, 37.4K impr, pos 7.7) → target 3,000 impressions/day by 31 Jan.** Every day: 1 hub + 1 demand page + 1 B2B page + 1 fabric page (upgrades of existing URLs don't count in the 2-new-URL limit → do more upgrades) · 25 weak pages/day from content/reports/weak-pages-queue.txt (ranked: no quick answer, FAQ < 7, short; mark "✅ <date>"; skip pages with a title change that week and the Diwali/Gurpurab/Thanksgiving bodies) · January season pages linked from the homepage + top 20 (season-push.json: Lohri, Sankranti/Pongal, Republic Day, Jan–Feb wedding guest (winter guest guide), Basant Panchami, Valentine – first 2 guides of today's block lead the REACH block) · 10 fresh pins/day (content/social/pinterest/) · Monday report: impressions/day vs 3,000 → AHEAD/BEHIND.
> CTR batch (owner 1 Jan, 10 titles), dated by the title rules (1 change/page/3 weeks; not title+body same week): ✅ 1 Jan Diwali puja, size converter · Mon 4 Jan: Tamil (799 impr, 1 click), Jagran, teen, Gurpurab (title/meta only) + the 4 Jan batch above · Thu 7 Jan: Anarkali jewellery, velvet anarkali · Mon 11 Jan: Christmas guide → "Indian New Year / winter party outfits" angle · Wed 20 Jan: chinon vs georgette (title set 30 Dec).

> **GROWTH PLAN 2027 (owner 31 Dec, research by 5 agents):** content/reports/growth-plan-2027.md – the daily run takes the next item from section A (new-page order list, B2B buyer kit, conversion fixes) every day besides the fabric/hub queues; mark ✅ in that file. Sections B/C are owner decisions/accounts – list the open ones in each daily report (one line each).

> **KEYWORD RAAJ MODE (owner 30 Dec 2026 – sabse upar, "chahe jo bhi ho jaaye"):** goal **10,000 impressions/day ASAP** (latest 31 Mar 2027) and Bahe Kurtiz named for every keyword we sell – on Google, Google AI answers, ChatGPT, Gemini, Perplexity. Every day, white-hat only (no spam, no fake reviews/links, no doorway pages, max 2 new URLs/day):
> 1. **Keyword map:** every product type × fabric/print × occasion × buyer (retail India, retail abroad, wholesale, private label) has exactly ONE page that answers it first (content/keyword-map.json) – no two pages for one keyword.
> 2. **Striking distance first:** from each GSC export, queries at position 5–20 get the page fix (answer-first 40–60 words, FAQ schema, 3–5 internal links from strong pages); position 1–4 with low CTR get the title/meta batch (title rules).
> 3. **AI answers:** llms.txt, agents.md, brand-facts.json and site-answers.json carry a short factual answer for every keyword-map entry; same facts (NAP, Anushka Creation = maker, Jaipur, sizes, shipping, MOQ) on every page and profile.
> 4. **Daily output:** 1 hub · 1 demand page · 1 B2B page · 20 weak pages · season push · 10 pins · IndexNow. Monday report in Hindi: impressions/day vs milestone, top keywords won, AI mentions checked.

> ## 🧭 MASTER PROMPT (owner, 28 Dec 2026 – permanent, never stop): #1 on Google + AI search (ChatGPT, Gemini, Perplexity, Copilot, Claude) in every country and category, retail AND B2B (15 → 1,000+ pcs, private label, manufacturing, stitching/CMT, export). Targets: 10,000+ visitors/month by 28 Feb · 10,000 impressions/day by 31 Mar · more inquiries than the owner can handle. Use specialist subagents in parallel (SEO, content, B2B, technical, AI-search, Merchant, conversion, QA) – one agent per folder/file, main round builds, checks, pushes. Ask the owner ONLY for new facts about the business.
> **TRUTH RULES (always):** no unconfirmed claims · **import duties/VAT are paid by the BUYER in ALL countries** (never "duties included / DDP / nothing to pay on delivery"; feed service "Express") · wording "hand-finished in Jaipur" (not blanket "handmade"; specific true crafts stay) · B2B quotes in US$ overseas, ₹ + GST invoice in India · no fake reviews, ratings, capacity, awards or "No.1" claims · remove anything not verified.
> **CONVERSION (inquiries = the real goal):** ✅ 28 Dec – sticky "Get bulk quote" pill (`.bq-float`) + WhatsApp float whose text names the page/product and URL on every page; slim quote form (name, country, email, WhatsApp, product, qty) on product, hub and B2B pages, thank-you "We reply within a few hours"; product block "Want this for your brand? 15 → 1,000+ pieces"; `regStrip()` trust strip (GST·IEC·MSME registered, worldwide shipping, sample first, photos before dispatch). Inquiries by country + page: `content/reports/inquiries-daily.md` (daily workflow). **Every Monday:** inquiries/day per country; pages with traffic (Clarity/GSC) but 0 inquiries → improve that page's CTA the same week.
> **REACH MODE (owner, 28 Dec 2026 – traffic on EVERY page):** `content/reach.json` = top 20 pages by impressions (update from each GSC export) → build adds a "Related" block with 5 of the weakest pages to each (fewest in-content links + topic match; 100 links). Every product: ≥2 hubs + ≥1 guide (check with the inbound script; 67/67 on 28 Dec). **Weekly (Monday):** owner's GSC Pages CSV → `content/research/gsc/Pages-YYYY-MM-DD.csv` → `python3 scripts/reach.py` → `content/reports/reach-weekly.md` = every sitemap page with 0–10 impressions → fix those pages that week (answer-first intro, FAQ, 3–5 links from strong pages, better title within title rules). Pinterest: `python3 scripts/pins-all.py` → 1 pin per live product + guide (JPG only). AI files list all pages (llms.txt "All pages") + B2B services automatically.
> **Monday report (Hindi, short):** visitors/month · impressions/day vs milestone → AHEAD/BEHIND · inquiries/day by country · pages added. BEHIND → double that week.
>
> ## 🌍 WORLD #1 MODE (owner, 28 Dec 2026 – PERMANENT, every day; overrides older weekly page caps below)
> Goal: Bahe Kurtiz = the #1 Indian ethnic-wear brand + manufacturer worldwide on Google + AI search, for retail AND B2B (15 → 1,000+ pcs, private label, manufacturing, stitching/CMT, export). Quality > quantity, never break old work. Use subagents in parallel (up to 10) for independent parts – e.g. audits/research in parallel, edits to different files; one agent per file, the main round merges, builds, checks and pushes.
> **Every day (daily rounds AND Monday):**
> 1. **HUBS** – 1 category hub per day from the CATEGORY #1 PLAN queue below until all are done; then upgrade the weakest hub each day.
> 2. **DEMAND** – 1 new high-quality page per day from real searches (owner GSC exports, autocomplete/demand file, People Also Ask, AI questions). Wedding-guest + B2B clusters first. Upgrade an existing page instead when one already covers the search.
> 3. **B2B** – 1 B2B or country page per day (manufacturer, bulk, CMT/stitching, exporter, country supplier). Real facts only (MOQ 15–20/design, sample 7–8 days, bulk ~10 days after sample, price on quote, USD quotes by PayPal/bank, IEC/GST/MSME registered – numbers never public). Upgrade first if a page covers it.
> 4. **REFRESH** – 2 old pages per day with low CTR / position 5–15 (titles: max 10/day, 3-week lock, CTR log; never title AND body of one page in the same week).
> 5. **AI SEARCH** – every new/changed page: 40–60 word answer-first block + FAQ schema + content/demand-qa.json entry (→ llms.txt, agents.md); keep brand-facts.json and "Categories we make" in sync.
> 6. **MERCHANT + IMAGES** – feed titles, shipping for every country we ship to, image alt text, image sitemap.
> 7. **TECH** – indexing (not-indexed list from the owner → fix or noindex), Core Web Vitals, 404/redirects, internal links, hreflang (/fr/ /de/ /ja/ /ru/ /ar/ ↔ English twins).
> 8. **TRUST** – real factory/process content, GST·IEC·MSME (no numbers), policies. NO fake reviews, NO fake numbers, NO claim the owner has not confirmed – ask the owner once and skip that part until confirmed.
> 9. **BUYER-EYE** – `python3 scripts/buyer-eye.py --pages <url>` on every changed page.
> 10. **Monday report** – impressions/day vs milestone, pages added, B2B queries, inquiries by country; if BEHIND → double that week.
> **Limits (anti-spam, always):** max 2 brand-new URLs per day (DEMAND + B2B share them), no category×country doorway pages, no bulk/thin pages. Saavdhani: git pull, small commits, build check (0 broken links, price mismatch 0), push.
>
> ## 👥 VISITORS TARGET (owner, 28 Dec 2026 – non-negotiable): 10,000+ website visitors/month by 28 Feb 2027
> Now ≈ 2,400/month (Clarity 557 sessions/week, 28 Dec). Milestones: **31 Jan ≈ 5,000/month · 28 Feb 10,000+/month**. Impressions milestones below stay as they are (31 Mar = 10,000/day).
> Data: owner's Clarity sessions (last 7 days) + GSC clicks → `content/reports/visitors-weekly.md` (one block every Monday, never estimated). Check: `python3 scripts/milestone.py` prints "visitors/month X vs target Y → AHEAD/BEHIND" above the impressions line.
> **Monday report line (always):** "visitors/month X vs target Y → AHEAD/BEHIND". **If BEHIND → DOUBLE that week:** more demand pages + refreshes + internal links, all WORLD #1 MODE rules and limits (max 2 new URLs/day, title rules) still apply. Ask the owner for the new Clarity number every Monday if it is missing.
>
> ## 🎯 TARGET (owner, 21 Dec 2026 – non-negotiable): 10,000 impressions/day by 31 March 2027
>
> | Milestone | Impressions/day |
> |---|---:|
> | 31 Dec 2026 | ~900 |
> | 31 Jan 2027 | ~3,000 |
> | 28 Feb 2027 | ~6,000 |
> | 31 Mar 2027 | **10,000** |
>
> Start point of the path: 310/day on 19 Dec (3-month average). **Current rate is ALWAYS the last-7-days figure** (owner, 21 Dec): 11–19 Dec = 5.39K impressions in 9 days ≈ 600/day, 111 clicks, CTR 2.1%, position 6.8; 20 Dec ≈ 800 impressions, ~16 clicks. `milestone.py` reads only blocks marked "last 7 days" – never a 3-month average.
> **Check:** `python3 scripts/milestone.py` → "impressions/din: X vs padaav Y → AHEAD / BEHIND" (latest LAST-7-DAYS number vs where we should be today; the Monday block in content/reports/search-console-weekly.md must carry `≈ N impressions/day (last 7 days, data until YYYY-MM-DD)`). Every Monday report and every daily round shows this line, and follows its DOUBLE MODE line whenever it prints one.
> **If BEHIND in any week → DOUBLE MODE that week:** 2x refresh (4 pages/day instead of 2), 2x new demand pages, 2x internal links. Quality rules stay (no thin/copied/fake content). **Never skip a day.**
> **Every day, no exception:** content refresh + demand content + AI Q&A (content/demand-qa.json) + IndexNow + buyer-eye check.
> **Title freeze until 28 Dec 2026** (safe; `refresh-pick.py --ctr` prints the freeze). Body refresh, new products and internal links continue every day. Titles start again 29 Dec (max 10/day, 3-week rule).
> **From 29 Dec: 3 new demand pages per week** (6 in DOUBLE MODE) – January weddings, Valentine's, Holi, Eid, summer cotton, private label B2B by country. Upgrade an existing page when one already covers the search; new page only when nothing does and we have real products.
> **CTR BATCH 5 – owner's list (27 Dec, from the GSC export 17 Oct–25 Dec; max 10 titles/day; 3-week rule + CTR log as always):**
> - **Tue 29 Dec (title freeze ends):** Nepali wedding guest guide (1,069 impr, CTR 1%) · Sikh Anand Karaj guide (540, 0.6%) · chinon guide (366, 0%) · /tools/indian-size-converter/ (784, 0.8%) · Lohri 2027 guide (`lohri-outfit-ideas-2027-kurti-co-ord-suit`).
> - **Thu 7 Jan (batch 2 lock ends):** Anarkali jewellery guide (969, 0.6%) · velvet winter Anarkali guide (444, 0.2%) · mehndi guest guide (508, pos 12.7) · tall women guide (169+273). **Fri 8 Jan (batch 3 lock):** how to choose an Anarkali (515, 0.2%).
> - Bodies of velvet, tall, how-to-choose and the 6 Jan–Feb festival guides were changed on 27 Dec (exact Q&A / season links) – so no title change for them before Mon 4 Jan anyway.
> - Skip titles of Christmas / Gurpurab / Diwali / Thanksgiving pages (season over); they show the automatic "season over – next date + Jan festivals" note (build.mjs `pastFestBox`).
> **CTR BATCH 6 – owner's GSC export (28 Dec, 3 months; overrides the batch-5 dates where they clash):** almost every page below had a BODY change on 27–28 Dec (truth fixes: duties paid by the buyer / hand-finished; reach links), so per "never title AND body of one page in the same week" their titles move to **Mon 4 Jan** (max 10/day, 3-week lock, CTR log; title ≤ 60 chars, meta ≤ 155, answer + number/2027 where true, no "best/No.1"):
> - **Tue 29 Dec:** /tools/indian-size-converter/ (855, 0.8%) · Lohri 2027 guide · Diwali puja guide (386, 0 clicks – no body edit this week) → "What to Wear for Diwali Puja: Lakshmi Puja Outfit Colours".
> - **Mon 4 Jan (10):** Nepali (1,088) · Sikh Anand Karaj (545) · chinon (373, 0 clicks) · Bengali (2,052, 0.9%) → "Bengali Wedding Guest Outfit: What to Wear as a Woman (2027)" · Gurpurab (1,675; owner asked 28 Dec, title/meta only) → "Gurdwara Dress Code for Women: What to Wear on Gurpurab" · teen (591) → "Indian Wedding Outfits for Teenage Girls – Modest & Easy to Dance In" · Jagran (636) → "What to Wear to a Jagran or Mata ki Chowki – Women's Outfits" · Christmas (2,711, 0.3%; season over, already links the January guides since 28 Dec) → drop the old year: "Indian Christmas Outfit Ideas: Ethnic Looks for Women" · velvet (460) · tall women.
> - **Thu 7 Jan:** Anarkali jewellery (976) · mehndi guest (508). **Fri 8 Jan:** how to choose an Anarkali (518).
> **CATEGORY #1 PLAN (owner, 28 Dec 2026 – one strong HUB per category, one URL each, NO category×country pages, no doorway pages):**
> - Each hub = existing URL + page guide in content/page-guides/ with `"hub": {"name": …, "bulk": …}` → build.mjs `hubHtml` adds the worldwide delivery table (India / US·UK·CA·AU·UAE·SG·MY / FR·JP) + "Buy <category> in bulk" (15–20 → 50–200 → 200–1,000+ pieces, private label, sample 7–8 days → bulk ~10 days, quote form + WhatsApp, links to wholesale / private label / Jaipur manufacturer / line sheet) + 3 bulk FAQ in FAQPage. Add a "Prices at a glance" (write prices as `₹X / US$Y` so each buyer sees one currency), a styling-guides list and retail FAQ. Body only – titles follow the 3-week rule.
> - Order, 1 hub per day: ✅ Anarkali `/collections/anarkali-suits/` (28 Dec) → ✅ Wedding wear `/occasion/wedding/` (28 Dec: 16 styles, FAQ 8, 10 guides) → Kurta pant dupatta `/collections/kurta-pant-dupatta-sets/` → Co-ord `/collections/co-ord-sets/` → Party `/occasion/party/` → Festive `/occasion/festive/` → ✅ Premium & exclusive – NEW URL `/collections/premium-collection/` (owner OK 28 Dec; built 28 Dec, goes live automatically from 29 Dec IST because 28 Dec already had 2 new URLs; **29 Dec daily round:** once it is live, add natural links to it from the Anarkali hub styling list, /collections/dresses/ and the "luxury worth it" section of /blog/how-to-choose-an-anarkali-for-a-wedding/, then IndexNow) → Kurta sets `/collections/kurta-pant-sets/` → Kurtis/tunics `/collections/kurtis/` → Cotton/summer `/craft/cotton/`.
> - AI files: "Categories we make" section (llms.txt, agents.md, brand-facts.json `categories`) is generated from products by build.mjs `CAT_LIST` – keep it.
> - Daily report line: "hub: <page> · products linked N · FAQ +N".
> **ENTITY (owner, 28 Dec 2026): 2 names, 1 company** – Anushka Creation = registered manufacturer/exporter (GST, IEC, MSME in this name – numbers never public), Jaipur; Bahe Kurtiz = its brand. Schema: `makerLd` (Organization, brand → Bahe Kurtiz) + `orgLd.parentOrganization` on every page; footer/About/Contact "Bahe Kurtiz is a brand of Anushka Creation"; llms.txt/agents.md `MAKER_LINE`; brand-facts.json `manufacturer`. Page `/anushka-creation/` (content/landing/anushka-creation.json, `live_from` 29 Dec – landings with a future `live_from` are not built; `MAKER_ON` then switches all links to it). Keep NAP identical everywhere: Anushka Creation / Bahe Kurtiz · Plot No. 140, Kanak Vihar, Kankha Ki Dhani, Sanganer, Jaipur, Rajasthan 302029, India · +91 7073350886.
> **Order tools (21 Dec, never remove):** product page "🎉 Need it for a wedding or event? Check your date" (✅ last safe order day / ⚠️ tight / ❌ too late → WhatsApp) and the same planner on wedding/festival guides above the shop-the-look photos – all from the same delivery numbers (bkEta in static/assets/app.js); the date goes into the order note; GA4 event `event_date_check`.
> **Clarity fixes (22 Dec, keep):** guide first screen on phones = answer + shop-the-look photos (author line below them); /wholesale/ first screen = WhatsApp + Send requirement + 4 product photos; announcement strip, first-order offer, Myntra rating and homepage story photo are real links; WhatsApp sits inside the product sticky bar. Clarity 13–19 Dec baseline: 557 sessions, dead clicks 8.26%, quick backs 26.75%, scroll 35%, active 47 s – compare in the next Clarity screenshot.
> Status 28 Dec (Monday): ~690/day (last 7 days, data 25 Dec – no new screenshot) vs padaav 752 → **BEHIND → DOUBLE MODE this week** (28 Dec–3 Jan). Titles allowed again from Tue 29 Dec (CTR batch 5 above). Demand picks 28 Dec in content/research/demand-2026-12-28.md (Eid, linen, sangeet, Holi upgrades this week).

अपनी वेबसाइट: अपना डोमेन, फ़्री होस्टिंग (Cloudflare), एडमिन पैनल, कार्ट, ऑनलाइन पेमेंट (Razorpay), ब्लॉग और सारे सोशल लिंक। COD नहीं है।

**खर्चा:** होस्टिंग ₹0। डोमेन का रिन्यूअल GoDaddy पर पहले जैसा चलता रहेगा। Razorpay की कोई महीने की फ़ीस नहीं है, सिर्फ़ हर ऑनलाइन पेमेंट पर छोटा कट (करीब 2%) लगता है।

---

## स्टेप 1 – GitHub (कोड और फ़ोटो यहाँ रहेंगे)
1. github.com पर फ़्री अकाउंट बनाओ।
2. ऊपर **+ → New repository** → नाम `bahe-kurtiz` → **Private** → **Create**।
3. **uploading an existing file** दबाओ → zip खोलकर `bahe-kurtiz` फ़ोल्डर के **अंदर की सारी चीज़ें** खींचकर डालो (build.mjs, content, functions, lib, static, README.md) → **Commit changes**।

## स्टेप 2 – Cloudflare (फ़्री होस्टिंग + पेमेंट सर्वर)
1. dash.cloudflare.com पर फ़्री अकाउंट बनाओ।
2. **Workers & Pages → Create → Pages → Connect to Git** → GitHub जोड़ो → `bahe-kurtiz` चुनो।
3. ये भरो:
   - Framework preset: **None**
   - Build command: `node build.mjs`
   - Build output directory: `_site`
   - **Environment variables** में जोड़ो: `GITHUB_REPO` = `आपका-github-यूज़रनेम/bahe-kurtiz`
     (यह ज़रूरी है, इसके बिना एडमिन पैनल में Save नहीं होगा)
4. **Save and Deploy** दबाओ। 1-2 मिनट में वेबसाइट `bahe-kurtiz.pages.dev` पर खुल जाएगी। पहले इसी पर सब चेक कर लो।

## स्टेप 3 – bahekurtiz.com डोमेन जोड़ो (GoDaddy)
> ध्यान दो: इसके बाद bahekurtiz.com पर पुरानी वेबसाइट की जगह यह नई वेबसाइट खुलेगी। पुराने प्रोडक्ट लिंक अपने-आप नई Shop पर भेज दिए जाएँगे। अगर पुरानी साइट Shopify पर थी, तो नई साइट चलने के बाद वहाँ का प्लान बंद कर देना, ताकि पैसे न कटें।

1. Cloudflare → **Add a domain** → `bahekurtiz.com` → **Free** प्लान चुनो।
2. Cloudflare पुराने DNS रिकॉर्ड अपने-आप कॉपी करेगा। अगर `@bahekurtiz.com` वाला ईमेल चलाते हो, तो देख लो कि **MX** रिकॉर्ड लिस्ट में आए हैं।
3. Cloudflare आपको **2 nameserver** देगा (जैसे `xxx.ns.cloudflare.com`)।
4. GoDaddy → **My Products → bahekurtiz.com → DNS → Nameservers → Change → "I'll use my own nameservers"** → दोनों nameserver डालो → Save।
5. कुछ घंटे रुको (कभी-कभी 24 घंटे लगते हैं)। Cloudflare ईमेल भेजेगा कि डोमेन **Active** हो गया।
6. Cloudflare → **Workers & Pages → bahe-kurtiz → Custom domains → Set up a custom domain** → `bahekurtiz.com` जोड़ो, फिर `www.bahekurtiz.com` भी जोड़ो।

## स्टेप 4 – एडमिन पैनल
1. GitHub → अपनी फ़ोटो → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
   - Repository access: **Only select repositories → bahe-kurtiz**
   - Permissions: **Contents → Read and write**
   - **Generate** दबाओ और टोकन संभालकर रखो (किसी को मत देना)।
2. `bahekurtiz.com/admin/` खोलो (डोमेन चालू होने से पहले `bahe-kurtiz.pages.dev/admin/`) → **Sign In with Token** → टोकन पेस्ट करो।
3. **सबसे पहले:** हर प्रोडक्ट में **दाम** भरो। दाम खाली रहेगा तो "Add to Bag" की जगह "Ask price on WhatsApp" दिखेगा।
4. **सेटिंग्स** में:
   - **सोशल मीडिया लिंक:** Instagram, YouTube, Pinterest, Threads जो भी हो, **Add** दबाकर जोड़ो (नाम + पूरा लिंक)
   - **मार्केटप्लेस लिंक:** Myntra, Amazon, Flipkart, Etsy के अपने स्टोर के सीधे लिंक डालो
   - ईमेल, ऑनलाइन छूट %, डिलीवरी चार्ज और पॉलिसी के टेक्स्ट अपने हिसाब से बदल लो
5. नया प्रोडक्ट: **प्रोडक्ट → New** → भरो → फ़ोटो डालो → **Save**। 1-2 मिनट में वेबसाइट पर दिखेगा।

## ब्लॉग लिखना (SEO के लिए सबसे ज़रूरी)
1. एडमिन → **ब्लॉग → New**
2. टाइटल अंग्रेज़ी/Hinglish में रखो, वही शब्द जो लोग Google पर ढूँढते हैं (जैसे "Best Cotton Kurtis for Summer")
3. कवर फ़ोटो, 1-2 लाइन का सार, और पूरा लेख लिखो। `##` से सेक्शन हेडिंग बनती है
4. नीचे **"इस पोस्ट में कौन-से प्रोडक्ट दिखाने हैं"** में अपने प्रोडक्ट चुनो, वो लेख के नीचे "Shop this story" में दिखेंगे
5. **Save** करो। हफ़्ते में 1 पोस्ट भी डालो तो 3-6 महीने में Google से ट्रैफ़िक आने लगेगा

## स्टेप 5 – ऑनलाइन पेमेंट (Razorpay)
जब तक Razorpay चालू नहीं होता, चेकआउट पर **"Order on WhatsApp"** दिखेगा। ग्राहक का पूरा ऑर्डर WhatsApp पर आएगा और पेमेंट आप चैट पर ले लेना। COD का ऑप्शन कहीं नहीं है।
1. razorpay.com पर साइन-अप करो → KYC पूरी करो (PAN, बैंक खाता, बिज़नेस की जानकारी)। वेबसाइट के तौर पर `https://bahekurtiz.com` डालो। Razorpay जो पेज माँगता है, वो पहले से बने हैं: Contact, Shipping, Returns, Privacy, Terms।
2. अकाउंट चालू होने पर: Razorpay Dashboard → **Account & Settings → API Keys → Generate Key**। Key ID और Key Secret मिलेंगे।
3. Cloudflare → **bahe-kurtiz → Settings → Variables and Secrets** → Production में जोड़ो:
   - `RAZORPAY_KEY_ID` = Key ID
   - `RAZORPAY_KEY_SECRET` = Key Secret (टाइप **Secret** चुनो)
4. **Deployments → Retry deployment** दबाओ। अब चेकआउट में "Pay online" अपने-आप दिखने लगेगा।
5. Razorpay Dashboard में ये दो सेटिंग ज़रूर चेक करो:
   - **Payment Capture → Automatic** (वरना पेमेंट कुछ दिन बाद अपने-आप रिफ़ंड हो जाता है)
   - **Email notifications** चालू करो, ताकि हर पेमेंट का ईमेल आए
6. ऑनलाइन ऑर्डर की पूरी जानकारी (नाम, फ़ोन, पता, आइटम, साइज़) Razorpay Dashboard → **Payments → पेमेंट खोलो → Notes** में मिलेगी।

> पहले टेस्ट करना हो तो Razorpay के **Test Mode** वाली keys (`rzp_test_...`) डालो, टेस्ट पेमेंट करके देखो, फिर Live keys डाल दो।

## ऑर्डर कैसे आएँगे
- **Razorpay चालू होने पर:** ग्राहक ऑनलाइन पेमेंट करेगा, पैसे सीधे आपके बैंक में आएँगे, और ऑर्डर की डिटेल Razorpay में मिलेगी। ग्राहक को WhatsApp पर अपडेट माँगने का बटन भी मिलता है।
- **Razorpay चालू होने से पहले:** पूरा ऑर्डर (आइटम, साइज़, पता) WhatsApp पर 70733 50886 पर आएगा।

## Google पर दिखने के लिए (SEO)
- **Google Search Console** (search.google.com/search-console) → Domain जोड़ो → Cloudflare पर DNS होने से verification आसान रहता है → `https://bahekurtiz.com/sitemap.xml` सबमिट करो।
- प्रोडक्ट का नाम हमेशा ऐसे रखो: **रंग + कपड़ा + स्टाइल + Kurti**।
- Google Business Profile, Instagram bio, Etsy और Myntra प्रोफ़ाइल में `bahekurtiz.com` का लिंक डालो।
- वेबसाइट में पहले से है: हर पेज का SEO टाइटल, प्रोडक्ट schema (दाम, स्टॉक, फ़ोटो), breadcrumbs, sitemap, robots.txt, पुराने लिंक के redirect और तेज़ मोबाइल लोडिंग।

## SEO का पक्का नियम – हर देश के keywords सिर्फ़ असली search data से (owner, 24 Nov 2026)

हर देश (भारत भी) के keywords **सिर्फ़ असली data** से चुने जाते हैं – सीधा अनुवाद या अंदाज़ा नहीं:

1. उस देश की **Google Search Console queries** (देश के हिसाब से filter)।
2. उसी देश के Google (google.fr, google.co.jp, google.co.in …) का **autocomplete** और **"People also ask"**।
3. उस देश के **top competitors** (दुकानें, marketplaces जैसे Rakuten, Creema, Etsy) – कौन से शब्द, categories और दाम।

इन्हीं शब्दों से title, description, H1, FAQ, product नाम और alt text लिखे जाते हैं। दूसरी भाषा के पेज `content/intl/<lang>/` में native भाषा में लिखे जाते हैं (अनुवाद नहीं), English twin पेज के साथ hreflang से जुड़े होते हैं, और facts/दाम (सिर्फ़ ₹ और US$) English साइट जैसे ही रहते हैं।

**हर सोमवार** weekly routine हर देश के tracked keywords की position (पिछला हफ़्ता → यह हफ़्ता) रिपोर्ट करता है।

## 3 महीने का SEO प्लान (Dec 2026 – Feb 2027) – "King of Kings" (owner, 1 Dec 2026)

रोज़ का SEO round और हर सोमवार का weekly routine इसी प्लान पर चलते हैं। हर सोमवार की रिपोर्ट में: **इस महीने का लक्ष्य vs असली clicks/दिन**, कौन सी queries top 3 में आईं, अगले हफ़्ते क्या।

**शुरुआत (baseline):** Search Console data 20 Nov 2026 – 3 महीने में query rows में 52 clicks, 160 queries top 3 में (ज़्यादातर छोटी)। नया data आते ही असली clicks/दिन यहीं से गिने जाएँगे।

### Dec (महीना 1) – नींव पक्की · लक्ष्य: रोज़ ~40 clicks
- Position 4–20 वाले सारे pages top 3 के लिए (Tamil, Bengali, fabric, Gurpurab/gurdwara, jewellery, Punjabi, Sikh, Jaipur block print …): title/description में असली query, पहली 2 लाइन में सीधा जवाब, exact-question FAQ, product photo + link।
- Speed: हर page mobile LCP < 2.5 s, score 90+ (collection pages पहले; 1 Dec: compressed test में 97–99, LCP 1.8–2.4 s)।
- Christmas, New Year, Eid, wedding season pages अभी से तैयार (festival engine + मौजूदा guides अपडेट)।

### Jan (महीना 2) – कब्ज़ा · लक्ष्य: रोज़ ~70 clicks, 50+ queries top 3
- हर देश (US, UK, CA, AU, UAE, MY, SG, IN) के "kurta set / anarkali / co-ord" collection pages top 10 – keywords सिर्फ़ उस देश के असली search data से।
- Product pages पर review schema (Google में stars) – build.mjs में पहले से है, पर **सिर्फ़ असली reviews** से चलता है जो owner admin में product पर डालें (1 Dec: 0 reviews)। Etsy/Myntra ratings कभी schema में नहीं, नकली review कभी नहीं।
- B2B pages ("kurti manufacturer Jaipur", "private label kurti") top 3।

### Feb (महीना 3) – राजा · लक्ष्य: रोज़ 100+ clicks
- Valentine's, Holi, Eid pages पहले से rank पर (कम से कम 4–6 हफ़्ते पहले तैयार)।
- ChatGPT/Gemini/Perplexity में "best Jaipur kurta brand" जैसे सवालों पर नाम (content/ai-visibility.json, llms.txt, Bing/IndexNow)।
- चलने वाले pages और मज़बूत; कमज़ोर pages merge – सिर्फ़ 301 redirect के साथ, कोई file owner से पूछे बिना delete नहीं।

### Daily SEO Rules (owner, 3 Dec 2026) – रोज़ का SEO round इन्हीं पर चलता है

1. **Index:** रोज़ check – कोई नया 404, noindex की गलती, redirect chain या sitemap में खराब URL तो नहीं (`scripts/site-audit.py`, sitemap, Search Console)। मिले तो **उसी दिन** ठीक।
2. **CTR:** जिस page के impressions ज़्यादा और clicks कम हों, उसका title/description सुधारो – **एक page को 3 हफ़्ते में एक ही बार** बदलो (पिछला बदलाव git log से देखो)।
3. **Position 8–20:** content गहरा करो, असली सवाल-जवाब जोड़ो, product और B2B pages से internal link दो – ये pages पहले page पर सबसे जल्दी आते हैं।
4. **B2B:** हर हफ़्ते एक नया B2B या देश/fabric/print वाला page (असली facts के साथ, copy-paste नहीं)। Private label / wholesale pages पर internal links बढ़ाओ।
5. **Product pages:** schema, photos (alt text), size, fabric, shipping, return सब पूरा। Price mismatch 0 (`scripts/price-check.py`)।
6. **Speed:** Core Web Vitals सब "Good" (LCP < 2.5 s, INP < 200 ms, CLS < 0.1)।
7. **AI search (ChatGPT/Gemini):** llms.txt, साफ़ FAQ, brand facts हर जगह एक जैसे (`content/ai-visibility.json`)।
8. **हर सोमवार** owner को छोटा report: क्या किया, क्या बदला, अगले हफ़्ते क्या।

कुछ भी झूठ नहीं लिखना, कोई नकली review या rating नहीं, कोई wholesale rate public नहीं ("Price on quote")। Site पर जो fact पहले से नहीं लिखा (duty, DDP, नई सेवा …) वो owner से पूछे बिना नहीं।

**हमेशा:** prices 7 Nov वाले (कभी नहीं बदलते), tracking, sale system, feeds, schema, blogs, FR/JP/RU pages नहीं टूटते; हर step पर build check (0 broken links, price mismatch 0), छोटे commits, push।

### बड़ा प्लान – हर हफ़्ते एक बड़ा काम का page (owner, 16 Dec 2026: "King of Kings" + "KOI NAHI SOCHTA") – **22 Dec के बाद शुरू, तब तक कुछ live नहीं**

**Queue (owner, 16 Dec – "King of Kings" + "KOI NAHI SOCHTA" plan), इसी क्रम में, हर सोमवार से एक:**

| हफ़्ता | शुरू | काम | नया या upgrade |
|---|---|---|---|
| 1 | 28 Dec 2026 | Arabic version `/ar/` (owner 18 Dec: 22 Dec के बाद पहला बड़ा काम) | ✅ 28 Dec: `/ar/` (shop, twin /indian-clothes-online-uae/) + `/ar/jumla-malabis-hindiya-alama-khassa/` (B2B, twin /private-label-kurti-manufacturer-uae/), RTL content, hreflang ar↔en + x-default. Jalabiya page बाकी – owner से 52"+ / no slit / non-sheer पक्का होने तक नहीं |
| 2 | 4 Jan 2027 | Size Converter | upgrade `/tools/indian-size-converter/` |
| 3 | 11 Jan | Wedding Guest Outfit Finder | upgrade `/tools/indian-wedding-outfit-finder/` |
| 4 | 18 Jan | Design Your Own Kurti builder | upgrade `/tools/design-your-own-block-print-kurta/` |
| 5 | 25 Jan | Craft Encyclopedia | upgrade `/craft/` |
| 6 | 1 Feb | Shaadi Muhurat Calendar 2027 | नया |
| 7 | 8 Feb | Bahe Size Report 2027 | नया (data कम हो तो सिर्फ़ ढाँचा, noindex) |
| 8 | 15 Feb | Order progress tracker | upgrade `/track/` (noindex रहेगा) |

**एक हफ़्ते में एक ही बड़ा page।** हर page असली काम का हो – कोई copy या पतला (thin) page नहीं। Google spam update शांत न हुआ हो तो अगला हफ़्ता रोक दो।

**पहले से site पर क्या है (16 Dec को देखा) – नया दूसरा page नहीं बनाना, यही page बेहतर करना:**
- Size converter पहले से है: `/tools/indian-size-converter/` (US/UK/AU/EU, bust, waist, hip, length, inch, FAQ schema, "Shop by your size")।
- Wedding outfit finder पहले से है: `/tools/indian-wedding-outfit-finder/` (quiz + FAQ schema)। Saath में `/tools/indian-wedding-outfit-planner/` और `/tools/indian-wedding-colour-guide/` भी हैं।
- Craft hub पहले से है: `/craft/` (Prints & handwork, Fabrics) + `/craft/bandhani/`, `/craft/hand-block-print/`, `/craft/gota-patti/`, `/craft/mirror-work/` आदि। Kaudi का craft page नहीं है, सिर्फ़ guide है (`/blog/what-is-kaudi-cowrie-shell-work-how-to-style-it/`)।
- Muhurat calendar, Arabic (`/ar/`) और Size Report नहीं हैं। Design builder पहले से है: `/tools/design-your-own-block-print-kurta/` (neck, sleeve, length, fabric, quote)। Order tracking पहले से है: `/track/` (noindex)।
- एक ही काम के दो URL = cannibalisation (दोनों कमज़ोर)। इसलिए नया छोटा URL चाहिए तो वो **301** से पुराने page पर जाएगा, पुराना URL नहीं बदलेगा।

**हफ़्ता 1 – Size Converter (मौजूदा `/tools/indian-size-converter/` को upgrade):**
- India ↔ US / UK / EU / AU women's size: bust, waist, hip और kurta length।
- cm/inch toggle पूरी table के लिए (अभी cm सिर्फ़ bust input और bust column में है), mobile पर आसान, तेज़ (कोई भारी library नहीं)।
- हर size के नीचे "Shop this size" links (उस size में stock वाले असली products, sold-out size हटाकर)।
- FAQ + FAQ schema।
- Data सिर्फ़ site के असली size chart से (settings / build.mjs वाला chart) – कोई अंदाज़े वाला नंबर नहीं।
- `/size-converter/` → `/tools/indian-size-converter/` **301** (owner वाला छोटा URL)।

**हफ़्ता 3 – Wedding Guest Outfit Finder (मौजूदा `/tools/indian-wedding-outfit-finder/` को upgrade):**
- 3 सवाल (जैसे function / समुदाय / मौसम या बजट) → जवाब में सिर्फ़ असली, stock वाले products + सही guide।
- Planner और colour guide से आपस में link; दो अलग quiz नहीं।

**हफ़्ता 5 – Craft Encyclopedia (मौजूदा `/craft/` hub को upgrade):**
- Bandhani, block print, gota, mirror, kaudi – हर craft पर असली जानकारी: कहाँ से, कैसे बनता है, पहचान कैसे करें, care, और उसके products।
- मौजूदा craft pages गहरे करो।
- Kaudi के लिए `/craft/kaudi/` तभी, जब उसमें guide से अलग असली जानकारी + products हों। नहीं तो hub का section + guide link।

**हफ़्ता 6 – Shaadi Muhurat Calendar 2027 + हर function का outfit (नया page, जैसे `/tools/shaadi-muhurat-2027/`):**
- Dates सिर्फ़ भरोसेमंद source से (जैसे Drik Panchang या कोई छपा हुआ पंचांग), page पर source का नाम और link लिखो।
- जो date पक्की न हो, वो नहीं डालनी।
- हर महीने की dates + हर function (haldi, mehendi, sangeet, shaadi, reception) के लिए outfit और असली products / guides।

**हफ़्ता 2 – Arabic version `/ar/` (RTL, नया):**
- `<html lang="ar" dir="rtl">`, Arabic में मूल लिखा हुआ (मशीन वाला copy नहीं)।
- तीन page: homepage, wholesale/private-label, और made-to-order maxi dress / jalabiya page।
- hreflang: `ar` ↔ English twin, दोनों तरफ़, साथ में x-default।
- Facts सिर्फ़ वही जो site पर पहले से हैं: UAE / Saudi / Qatar में DDP – `brand-facts.json` की list से; ₹ नहीं, US$।
- Jalabiya / maxi: 52"+ length, no slit, non-sheer cotton/viscose – ये नए claims हैं। Live से पहले owner से पक्का करना कि ये बनते हैं (length, fabric, कितने दिन)। उसके बाद ही लिखना।
- Products सिर्फ़ असली, जैसे मौजूदा maxi dresses। Wholesale rate नहीं, "Price on quote"।

**हफ़्ता 4 – Design Your Own Kurti builder (मौजूदा `/tools/design-your-own-block-print-kurta/` को बड़ा करना):**
- Fabric, print, neck, sleeve, length चुनो → preview → "Get quote"।
- Options सिर्फ़ वो जो unit सच में बनाती है – मौजूदा products / craft data से।
- Price कहीं नहीं।
- Quote दो रास्तों पर: retail custom और private label lead। मौजूदा quote form और `inq:` tag इस्तेमाल हों, email + mobile वाली असली-contact checks के साथ।
- Kurti के लिए अलग URL चाहिए तो 301 से इसी page पर, दो builder नहीं।

**हफ़्ता 7 – "Bahe Size Report 2027" (नया):**
- Custom-fit माप से सिर्फ़ जोड़ा हुआ (aggregated), गुमनाम data: कोई नाम, phone, email, order no. या शहर नहीं।
- हर group में कम से कम 20 लोग, नहीं तो वो group नहीं दिखेगा। एक page + chart, chart में हल्का SVG।
- Data कम है तो अभी सिर्फ़ ढाँचा, noindex, कोई नंबर नहीं। Fake या अंदाज़े वाला नंबर बिल्कुल नहीं।

**हफ़्ता 8 – Order progress tracker (मौजूदा `/track/` को बढ़ाना, noindex रहेगा):**
- Stages: cutting → printing → stitching → QC → shipped।
- Customer अपना order no. + phone/email डालकर सिर्फ़ अपना order देखे। Public list नहीं, address/phone कभी नहीं दिखेगा।
- Owner के लिए photo upload का आसान तरीका: dashboard में order पर "photo" button, photo private storage में।
- Customer को link सिर्फ़ अपने order का। Orders API और paid-only नियम नहीं टूटने चाहिए।

**हर हफ़्ते साथ में:**
- Image SEO: image sitemap, alt text, सिर्फ़ अपनी असली photos।
- Internal links: products, guides और collections से उस page तक।
- Build check (0 broken links, price mismatch 0), फिर push और IndexNow।
- Monday report में उस हफ़्ते का page और नतीजा।

### MISSION – 31 March 2027 तक organic reach top level (owner, 16 Dec 2026) – रोज़ का पक्का काम

Google + AI (ChatGPT / Gemini / Perplexity / Copilot) + backlinks। सब white-hat: कोई spam, fake review, fake link या copy content नहीं।

**पड़ाव – Google impressions/दिन:**

| महीना | लक्ष्य |
|---|---|
| Dec 2026 | ~1K/दिन |
| Jan 2027 | ~3K/दिन |
| Feb 2027 | ~6K/दिन |
| Mar 2027 | 10K/दिन |

Search Console data नहीं मिला तो report में "data <date>" लिखो, नंबर कभी नहीं बनाना।

1. **Google (रोज़):**
   - Live check, sitemap, IndexNow, और जो data है वो देखना।
   - जो page दिख रहा है पर click नहीं ले रहा, उसका meta/snippet सुधारना। 3 हफ़्ते वाला नियम लागू।
   - हर हफ़्ते 1 बड़ा काम ऊपर वाली queue से, 22 Dec के बाद (28 Dec से)।
2. **AI search (रोज़):**
   - llms.txt, agents.md, brand-facts.json, products.json हर build में ताज़ा। Check: आज की तारीख और वही facts हर जगह।
   - हर नए product या page पर सीधा Q&A, जिसे AI quote कर सके: product पर `faq` field, guide पर `answer` field।
   - FAQ schema, और facts हर जगह एक जैसे।
3. **Backlinks (हर सोमवार):**
   - 5 असली, free, relevant जगहें: fashion/wedding blogs, craft sites, export directories, journalist requests।
   - हर एक का ready-to-paste pitch/profile `content/outreach/YYYY-MM-wN.md` में, और tracker `content/outreach/README.md` में।
   - जहाँ owner का sign-in या mailbox चाहिए, वो Monday report में सिर्फ़ एक line में। बाकी सब Claude करेगा।
4. **Monday report:** impressions trend बनाम पड़ाव, क्या किया, अगले हफ़्ते क्या।

### MISSION 3 – social search engines (Pinterest, YouTube, Instagram) (owner, 17 Dec 2026)

Pinterest, YouTube और Instagram भी search engine हैं – वहाँ भी वही नाम (Bahe Kurtiz), वही facts और link bahekurtiz.com।
Owner खुद post करता है; Claude सिर्फ़ ready-to-paste drafts बनाता है। कोई spam, fake follower या fake review नहीं।

- **Kit:** `content/social/` (README वहीं है), script `scripts/social-kit.py`, bot `.github/workflows/social-kit.yml`।
- **Pinterest:**
  - हर महीने एक bulk CSV, रोज़ 2 pins (`content/social/pinterest/YYYY-MM.csv`; 24 तारीख़ को अगले महीने का बनता है)।
  - हर नए product के 3 pins अपने आप (`new-products.csv`)।
  - Boards के नाम keyword वाले हैं: Indian Wedding Guest Outfits, Block Print Kurta Sets, Anarkali Suits, Private Label Kurtis – Jaipur Manufacturer, और पुराने boards।
  - हर pin का link product या guide page पर, UTM के साथ।
  - Rich pins के tags हर page पर हैं, और Pinterest feed हर build में ताज़ा बनता है।
- **YouTube:**
  - हर product के लिए Shorts का title, description और tags (`content/social/youtube/`)।
  - Search words: anarkali suit, wedding guest outfit, block print kurta set…
  - Channel description और playlists `profiles.md` में।
- **Instagram:** हर product का caption (पहली line में search word), alt text, 5–8 hashtags और location Jaipur (`content/social/instagram/`)।
- **Monday report:** `python3 scripts/social-kit.py --count-since <पिछला सोमवार>` चलाओ और बताओ कि इस हफ़्ते कितने pins और captions तैयार हुए।

### CTR log – title बदलाव (3 हफ़्ते बाद नापो; एक दिन में max 10 pages)

**Baseline:** Search Console data 20 Nov 2026 (`content/keyword-map.json`)। Site CTR उस वक़्त owner के हिसाब से 1.8% था।
**नापने की तारीख़:** 7 Jan 2027 – हर page के clicks, impressions और CTR देखो, फिर baseline से मिलाओ।
**नियम:** इन 10 pages का title और description 7 Jan से पहले दोबारा नहीं बदलना।

**26 Dec 2026 – batch 6 (owner live, 26 Dec: "jin pages par views nahi aa rahe, title aur description top level; single orders bhi; koi brand start kare to contact sabse pehle hamara"). Only pages whose title was never in batches 2–5 and not changed in 3 weeks. नापो 16 Jan 2027, तब तक lock:**

| Page | Old title | New title |
|---|---|---|
| /collections/co-ord-sets/ (new page guide: title, H1, description) | Co-ord Sets for Women – Made in Jaipur \| Bahe Kurtiz | Indian Co-ord Sets for Women: Cotton Kurta & Palazzo Sets |
| /shop/ (build.mjs) | Shop Women's Kurtis & Dresses Online \| Bahe Kurtiz | Kurtis, Kurta Sets & Anarkali Suits Online for Women |
| /work-with-us/ (+ description) | Work With Us – Private Label, Custom Kurti Design & Wholesale | Start a Clothing Brand: Private Label & Custom Kurti Maker |

**24 Dec 2026 – batch 5 (owner live, 24 Dec: "SEO top level, title aur description wahi jo search bar mein likhte hain" – title freeze till 28 Dec owner ne khud tod di; सिर्फ़ वो pages जिनका title 3 हफ़्ते से नहीं बदला; batch 2/3/4 वाले pages नहीं छुए). नापो 14 Jan 2027, तब तक lock:**

| Page | Old title | New title |
|---|---|---|
| /blog/what-to-wear-to-a-telugu-wedding-as-a-guest/ | What to Wear to a Telugu Wedding as a Guest \| Bahe Kurtiz | What to Wear to a Telugu Wedding as a Guest (Women, 2027) |
| /blog/what-to-wear-to-a-marathi-wedding-as-a-guest/ | Marathi Wedding Guest Outfit: What to Wear \| Bahe Kurtiz | Marathi Wedding Guest Outfit: What to Wear to Each Ritual |
| /blog/indian-wedding-guest-outfits-for-petite-women/ | Indian Wedding Guest Outfits for Petite Women \| Bahe Kurtiz | Indian Wedding Guest Outfits for Petite Women: What Flatters |
| /blog/modest-hijabi-indian-wedding-guest-outfits/ | Modest & Hijabi Indian Wedding Guest Outfits \| Bahe Kurtiz | Modest Indian Wedding Guest Outfits: Hijab-Friendly Looks |
| /blog/mother-of-the-bride-outfit-ideas-indian-wedding/ | Mother of the Bride Indian Outfit Ideas \| Bahe Kurtiz | Mother of the Bride Indian Outfit Ideas: Elegant & Comfortable |
| /blog/indian-wedding-guest-outfits-under-60-dollars/ | Indian Wedding Guest Outfits Under $60 \| Bahe Kurtiz | Indian Wedding Guest Outfits Under $60 – Free Shipping |
| /blog/one-anarkali-three-wedding-functions-restyle-guide/ | How to Repeat an Outfit at an Indian Wedding \| Bahe Kurtiz | How to Repeat an Outfit at an Indian Wedding: 1 Anarkali, 3 Looks |
| /blog/what-to-wear-to-an-indian-wedding-in-the-uk/ | Indian Wedding Guest Clothes in the UK: What to Wear | What to Wear to an Indian Wedding in the UK (Winter & Summer) |
| /products/dusty-blue-…-kota-doria-dupatta-set/ (new 22 Dec) | …Cotton Kurta Set, Kota Dupatta – Aasmani (68 chars) | Dusty Blue Hand Block Print Kurta Set, Kota Dupatta – Aasmani (61) |

Logic: brand name (Google खुद site name दिखाता है) की जगह searcher का phrase / फ़ायदा; descriptions (6 pages) में सिर्फ़ page पर लिखी बातें (prices, free shipping, custom fit)। H1 नहीं बदले। Audit 24 Dec: 324 indexable pages – 0 missing/duplicate title, description, canonical; 1 H1 per page; robots + deploys OK. 23–24 Dec visitor drop = Christmas holidays in USA/UK/Canada (site में कोई गड़बड़ी नहीं मिली).

**17 Dec 2026 – batch 2 (10 guides):**

सबको नया title + meta मिला, जिसमें सीधा जवाब, 2027 या number है (number body की table या list से गिना हुआ)। ✱ वाले 3 pages पर ऊपर 2–3 line का answer box नया जुड़ा; बाकी 7 पर पहले से था।

| Page | Baseline (impr / clicks / pos) | नया title |
|---|---|---|
| /blog/what-to-wear-to-a-tamil-wedding-as-a-guest/ | 736 / 0 / 5.7 | What to Wear to a Tamil Wedding as a Guest: 5 Looks 2027 |
| /blog/what-to-wear-to-a-bengali-wedding-as-a-guest/ | 644 / 6 / 6.9 | What to Wear to a Bengali Wedding as a Female Guest (2027) |
| /blog/georgette-vs-chiffon-vs-organza/ ✱ | 518 / 6 / 15.5 | Cotton vs Chiffon vs Georgette: Best Summer Suit Fabric 2027 |
| /blog/indian-wedding-guest-outfits-for-tall-women/ | 384 / 0 / 4.1 | Anarkali for Tall Women: 3 Styles That Flatter 5'7"+ (2027) |
| /blog/velvet-anarkali-for-winter-weddings-how-to-choose-style-and-care/ | 188 / 0 / 5.3 | Best Anarkali Fabric for Winter Weddings: Velvet + 3 More |
| /blog/what-to-wear-to-a-bangladeshi-wedding-as-a-guest/ | 134 / 0 / 9.4 | What to Wear to a Bangladeshi Wedding as a Guest: 5 Events |
| /blog/jewellery-to-wear-with-an-anarkali/ | 132 / 0 / 9.7 | Jewellery for Anarkali Dress: Match It to 6 Necklines (2027) |
| /blog/linen-vs-cotton-dresses-which-is-better-for-hot-weather/ | 106 / 0 / 5.0 | Linen vs Cotton Dress for Hot Weather: Linen Is Cooler 2027 |
| /blog/what-to-wear-to-a-punjabi-wedding-as-a-guest/ ✱ | 106 / 0 / 18.2 | What to Wear to a Punjabi Wedding as a Guest: 5 Events 2027 |
| /blog/what-to-wear-to-a-mehndi-as-a-guest/ ✱ | 68 / 0 / 16.6 | What to Wear to a Mehndi as a Guest: 5 Outfit Ideas 2027 |

**21 Dec 2026 – batch 4 (Monday, 5 pages – refresh-pick --ctr; hand-block + chanderi छोड़े क्योंकि 18 Dec को body बदली थी, Lohri generated page है). नापो 11 Jan 2027, तब तक lock:**

| Page | Before (impr / clicks / pos, 20 Nov) | Old title | New title |
|---|---|---|---|
| /blog/christmas-outfit-ideas-indian-ethnic-wear-for-women/ | 42 / 0 / 8.2 | Indian Christmas Outfits for Women: 8 Ethnic Wear Ideas | Indian Christmas Outfit Ideas 2026: 8 Ethnic Looks for Women |
| /blog/5-ways-to-style-a-sheer-embroidered-kurti/ | 26 / 0 / 11.7 | Sheer Embroidered Kurti: 5 Ways to Style + What to Wear Under | Sheer Kurti for Women: 5 Ways to Style + What Blouse to Wear |
| /blog/destination-wedding-outfits-goa-udaipur-jaipur/ | 20 / 0 / 15.3 | Indian Destination Wedding Outfits: Goa, Udaipur, Jaipur | Destination Wedding Outfits for Guests: Goa, Udaipur, Jaipur |
| /cotton-tunic-tops-short-kurtis-for-jeans/ | 18 / 0 / 24.8 | Cotton Tunic Tops & Short Kurtis for Jeans \| Bahe Kurtiz | Short Kurtis for Jeans: Cotton Tunic Tops from ₹499 / $27 |
| /plus-size-indian-outfits/ | 16 / 0 / 43.2 | Plus Size Indian Outfits & Anarkali Suits (3XL, 4XL) | Plus Size Indian Clothing: Wedding Guest Outfits up to 3XL/4XL |

**18 Dec 2026 – batch 3 (FULL POWER MODE, 10 pages – `python3 scripts/refresh-pick.py --ctr` से चुने):**

हर title में असली Search Console query (20 Nov data) + साल/number/फ़ायदा; description में सिर्फ़ वो बातें जो page पर पहले से लिखी हैं। **नापना: 8 Jan 2027**, इनका title 8 Jan से पहले फिर नहीं बदलना।

| Page | Baseline (impr / clicks / pos) | नया title | किस query के लिए |
|---|---|---|---|
| /indian-wedding-guest-outfits/ | 108 / 0 / 28.9 | Indian Wedding Guest Outfits 2027: What to Wear (UK & USA) | clothes for indian wedding (UK) |
| /hi/shadi-ke-liye-suit/ | 76 / 0 / 4.3 | शादी के लिए सूट और अनारकली 2027 – लहंगे के बिना सेलेब लुक | लहंगे का बजट नहीं… सेलेब वाला लुक |
| /collections/kurtis/ | 49 / 0 / 11.7 | Tie Up Kurti for Women: Embroidered Kurtis from Jaipur | tie up kurti |
| /collections/anarkali-suits/ | 42 / 0 / 19.5 | Anarkali Suits Online: Velvet, Georgette & Gota Work (XS–3XL) | gota patti anarkali, anarkali suit |
| /blog/what-to-wear-to-a-south-indian-wedding-as-a-guest/ | 30 / 0 / 14.3 | What to Wear to a South Indian Wedding as a Guest (Female) | … as a guest female |
| /collections/kurta-pant-dupatta-sets/ | 30 / 0 / 30.3 | Kurta Pant Dupatta Sets for Women Online – USA, UK & India | indian kurta sets online usa |
| /blog/how-to-drape-a-dupatta-7-ways/ | 28 / 0 / 10.0 | How to Drape a Dupatta: 7 Easy Ways for Suits & Anarkalis | how to drape dupatta |
| /indian-clothes-online-uk-canada-australia-uae/ | 28 / 0 / 45.2 | Indian Clothes Online: Free Shipping to UK, USA, Canada & UAE | buy indian clothes online with shipping |
| /blog/how-to-choose-an-anarkali-for-a-wedding/ | 26 / 0 / 3.1 | Are Luxury Anarkalis Worth It? How to Choose One for a Wedding | are luxury anarkali suits worth buying (FAQ already answers it) |
| /blog/sanganeri-bagru-and-dabu-print-a-simple-guide-to-jaipur-block-prints/ | 22 / 0 / 8.4 | Sanganeri vs Bagru vs Dabu Print: Differences at a Glance | difference between dabu and bagru print |

**जानबूझकर नहीं छुए:**
- Product titles जो पहले से clicks ला रहे हैं: Kaudi / rani pink co-ord, Magenta Anarkali।
- Dhanteras guide – Diwali वाला page है।
- Bengali page का title 12 Dec को भी बदला था। Owner के कहने पर 17 Dec को फिर बदला, इसलिए उसकी 3 हफ़्ते की गिनती 17 Dec से है।

### SEO नक्शा – सीढ़ी (ladder) strategy (owner, 16 Dec 2026) – हर हफ़्ते का काम इसी से चुनो

छोटे इलाके (long-tail) पहले जीतो, फिर उनकी ताक़त internal links से बड़े page तक पहुँचाओ।

| महीना | इलाका (search words) | किस page को मज़बूत करना |
|---|---|---|
| Dec | long-tail: wedding guest by culture, mehendi, sangeet | culture wedding-guest guides, `/blog/what-to-wear-to-a-mehndi-as-a-guest/`, `/blog/sangeet-outfit-ideas-for-guests/` |
| Jan | mid-tail: "indian wedding guest outfit", "mehendi outfit", "indian clothes online USA/UK" | `/indian-wedding-guest-outfits/`, `/indian-clothes-online-usa/`, `/indian-clothes-online-uk/` |
| Feb | head (US/UK): "anarkali suit", "kurta set for women", "co-ord set" | `/collections/anarkali-suits/`, `/collections/kurta-pant-dupatta-sets/` + `/collections/kurta-pant-sets/`, `/collections/co-ord-sets/` |
| Mar | सबसे बड़े: "kurti", "private label clothing manufacturer India" | `/collections/kurtis/`, `/private-label-kurti-manufacturer-india/` |

**नियम:**
- **सीढ़ी के links:** जो छोटा page जीत रहा है (GSC में top 10 या clicks), उससे अगले बड़े page तक 1 साफ़, काम का internal link।
  - उदाहरण: mehndi/sangeet guide → `/indian-wedding-guest-outfits/` → `/collections/anarkali-suits/`।
  - उदाहरण: B2B country page → `/private-label-kurti-manufacturer-india/`।
  - Anchor text असली वाक्य में हो। Exact-match ठूँसना नहीं, page पर link की भीड़ नहीं।
- **Content:** category page मज़बूत करने का मतलब है असली content।
  - ऊपर छोटा intro, नीचे buying guide + FAQ।
  - Title/meta बदलने पर 3 हफ़्ते वाला नियम।
  - 17 Dec तक वाले titles और त्योहार pages नहीं छूने।
- **"जीता" किसे मानें:** सिर्फ़ Search Console data से।
  - जीता = average position ≤10 या लगातार clicks।
  - Data नहीं तो "data नहीं" लिखो, अंदाज़ा नहीं।
- **Monday report:** एक line – "इलाका जीता: … / अगला: …", plus कौन से सीढ़ी-links जोड़े।

### MISSION 2 – B2B + private label inquiry बिना ads (owner, 16 Dec 2026)

**हो गया (16 Dec, सिर्फ़ safe सुधार):**
- हर product page पर "Want this for your brand?" block।
  - दिखता है: MOQ 15–20 (sizes mixed), sample 7–8 दिन, bulk 10 दिन, label/hang tag।
  - Bulk quote: WhatsApp + email/mobile form।
  - Price नहीं, schema में wholesale price नहीं।
- 12 B2B pages पर trust line: GST registered · MSME (Udyam) registered · IEC holder। Numbers public नहीं, "buyers को माँगने पर"।
- llms.txt + agents.md में 20 B2B Q&A। वही facts, कोई price नहीं।

**22 Dec के बाद (बड़े काम, एक-एक करके, ऊपर वाली queue के साथ):**
1. **Pillar:** मौजूदा `/private-label-kurti-manufacturer-india/` को सबसे मज़बूत बनाना।
   - process, timeline, MOQ, sample, payment, देश, unit photos/video, FAQ 15+, सारे country pages linked।
   - `/private-label-kurti-manufacturer/` उसी पर 301 (नया thin page नहीं)।
2. **Lead magnet "Private Label Starter Kit"** (tech pack template + size chart + order checklist), email/WhatsApp के बदले।
   - Form वही `/api/quote`, page source के साथ।
3. **B2B words मौजूदा pages में मज़बूत करना:** jaipur manufacturer, boutiques, block print supplier, wholesale USA/UK/UAE/AU/CA, made to order।
   - Thin page नहीं, 3 हफ़्ते नियम।
   - Arabic jalabiya/maxi manufacturer: Arabic वाले हफ़्ते में, सिर्फ़ owner से पक्के claims।
4. **Inquiry source:** हर inquiry का page + देश (WhatsApp click: app.js bkNotify; form: `inqTag`)। Monday report में top pages × देश।

## फ़ोल्डर में क्या है
- `content/products/` – प्रोडक्ट (एडमिन से बदलो)
- `content/blog/` – ब्लॉग पोस्ट (एडमिन से लिखो)
- `content/settings.json` – WhatsApp, लिंक, पेमेंट, पॉलिसी (एडमिन से बदलो)
- `content/redirects.txt` – पुराने लिंक → नए पेज
- `functions/` + `lib/` – पेमेंट सर्वर (इसे मत छेड़ो)
- `static/` – फ़ोटो, डिज़ाइन, एडमिन पैनल
- `build.mjs` – वेबसाइट बनाने वाला प्रोग्राम (इसे मत छेड़ो)

## Private notes

Strategy notes, Search Console exports, audits and the weekly routine are kept in the private claude.ai Project "Bahe – Website Build" (folder agent-notes/), not in this public repo. Never commit raw GA4/Search Console data or secrets here.

## BRAND SERP MISSION – "Bahe Kurtiz" ka poora pehla page hamara (17 Dec 2026)

- Organization schema `sameAs` = har pakka profile URL (Instagram, Facebook, Pinterest, YouTube, X, LinkedIn, Telegram, Reddit, Snapchat, Etsy, Google Business Profile). Source: `settings.json → social_links`. **Andaaze ka URL kabhi nahi.**
- /about/ par saare profiles; footer me 7 (Instagram, Facebook, Pinterest, YouTube, X, Telegram, LinkedIn).
- Bio text sirf `content/brand-kit.md` section 3 me; copy-paste checklist section 5 me. `content/social/profiles.md` bhi wahi bio padhta hai (`scripts/social-kit.py`).
- Linktree jud gaya (https://linktr.ee/bahekurtiz, 17 Dec). Justdial / TradeIndia: owner exact URL bheje tabhi `social_links` me jodna. **IndiaMART nahi jodna** (wahan company naam/address alag hai).
- Monday report: ginti sirf **Google** page 1 ki maani jayegi (owner ka Monday screenshot). Doosre search tool ki ginti "reference" likhni hai. Search Console bhi owner ke Monday screenshot se (Windsor wala kaam band).

## BUYER KI NAZAR – roz ka check (owner, 18 Dec 2026)

- Roz 5 pages (homepage, /wholesale/, 2 random product, 1 random guide) buyer ki tarah padhe jaate hain – ₹ buyer aur $ buyer dono ki nazar se: do alag number (delivery, MOQ, sample time), duplicate line, galat/purani baat (15–20 din bulk, purana saal), khaali button. Price = `scripts/price-check.py`.
- Script: `python3 scripts/buyer-eye.py` (built `_site`) · `--live` (asli website) · `--all-products` (Monday: saare product pages).
- Bot: `.github/workflows/buyer-eye.yml` – roz 09:50 IST live, Monday ko saare product pages. Jo mile, daily round usi din theek kare aur report me likhe.
- Product page par delivery time ek hi jagah (price ke paas), settings se: India ≈ 10–15 working days (custom fit 13–20), abroad ≈ 12–20 (custom fit 15–25), order se. FAQ me buyer ko sirf uska apna time dikhta hai.
- Inquiry test: `.github/workflows/inquiry-test.yml` – website form se ek "TEST – please ignore" quote → owner email → Brevo log check. Test kabhi ginti me nahi aata (report me alag "Test inquiries" line).

## DEMAND ENGINE – asli search maang se pages (owner, 18 Dec 2026; 22 Dec se har hafte)
- **Research (har Monday):** bot `demand-research.yml` (08:40 IST) Google autocomplete (US/UK/CA/AU/AE/IN) + Trends + Reddit nikaalta hai → `content/research/demand-YYYY-MM-DD.md`. Monday routine usme "People also ask", AI-type sawaal aur owner ka Search Console screenshot jodkar top 20 pakka karta hai.
- **Banao:** hafte me 2–3 page, zyada nahi. Pehle se page hai to wahi behtar karo (naya duplicate nahi). Har page: seedha jawab upar, asli products, FAQ schema, internal links, apni photos.
- **AI engines:** har page ka 3–5 line Q&A `content/demand-qa.json` me → llms.txt + agents.md.
- **Naap:** 3 hafte baad impressions/clicks → `content/research/README.md` ka log + Monday report.
- **Niyam:** koi bulk/thin AI page nahi, koi copy nahi, koi fake review nahi. Spam update me Google me bada utaar-chadhaav dikhe to naye page rok do. BIG PLAN QUEUE (28 Dec se, hafte me 1 tool page) isi ginti me nahi aata, par ek hafte me kul 4 se zyada naye page nahi.

## CONTENT REFRESH + FULL POWER MODE + WORLDWIDE (owner, 18 Dec 2026)

**लक्ष्य:** Google पर जल्दी रोज़ 3,000–4,000 impressions, फिर रोज़ 10,000 impressions और ~250+ clicks। ये रोज़ का #1 काम है – सब काम साथ-साथ।

**रोज़ (daily round):**
1. **CTR – रोज़ max 10 title/meta:** `python3 scripts/refresh-pick.py --ctr` (ज़्यादा impressions, कम clicks वाले पहले; 3-हफ़्ते का नियम और CTR-log lock अपने आप जाँचता है)। हर batch README "CTR log" में baseline के साथ। आज पहले से जितने title बदले (`git log --since=midnight`), उतने 10 में से घटाओ।
2. **REFRESH – रोज़ 2 पुराने pages** (owner पहले: हफ़्ते में 10; FULL POWER MODE: रोज़ 2): `python3 scripts/refresh-pick.py` (impressions हैं पर position 8–20 या clicks कम; 14 दिन में update हुआ या इस हफ़्ते title बदला page छोड़ देता है)। हर page पर:
   - ऊपर 2–3 line का सीधा जवाब (blog में `answer` field, landing में "## Quick answer")।
   - नई, सही जानकारी: 2027 की तारीख़ें (सिर्फ़ `content/calendar.json` से), नए/असली products, अपनी photos, People-also-ask जैसे FAQ।
   - Title/meta तभी, जब 3-हफ़्ते का नियम allow करे (नहीं तो सिर्फ़ body)।
   - Related pages से internal links।
   - `updated` = आज की तारीख़ (blog और retail landing दोनों पर "Last updated" + dateModified दिखता है)।
   - **WORLDWIDE:** USA, UK, Canada, Australia, UAE, Singapore, Malaysia के buyer के लिए भी – US$ price (product file से; ₹/US$ के अलावा कोई currency नहीं), size (XS–3XL bust से + size converter / free custom fit), shipping (free express, duties included, ready sizes ≈ 12–20 working days order से), और उस देश के असली search words (keyword-map / demand file से)।
3. **DEMAND:** DEMAND ENGINE section (ऊपर) – हफ़्ते में 2–3 नए माँग वाले pages, 22 Dec से।
4. **PRODUCTS:** owner की हर नई listing पर उसी दिन पूरा SEO (title, description, FAQ, alt text, guide links) + feed + 3 Pinterest pins (`python3 scripts/social-kit.py`)।
5. **AI:** हर बदले/नए page का 3–5 line Q&A `content/demand-qa.json` में → llms.txt + agents.md।
6. **CHECK:** buyer-eye bot, 0 broken links, price mismatch 0, IndexNow।
7. **REPORT:** रोज़ 1 line ("आज: X title, Y refresh, Z demand page · impressions/din vs lakshya (data <date>)"), Monday पूरी report।

**नियम:** spam/thin/copy नहीं; एक दिन में हद से ज़्यादा बदलाव नहीं (title max 10/दिन, refresh 2/दिन, एक page पर एक हफ़्ते में title और body दोनों नहीं); owner से कुछ नहीं माँगना जब तक ज़रूरी न हो।
**Regional wedding guest queue (owner 19 Dec, 22 Dec से, हफ़्ते में 2, bulk नहीं):** ये सब guides पहले से हैं → नया page नहीं, **upgrade** (answer box, function table + असली pieces ₹/$, worldwide buying block, नए FAQ, Tamil/Bengali/teen से links): 1) Punjabi + Gujarati (22–27 Dec) · 2) Marathi + Telugu (28 Dec–3 Jan) · 3) Kerala/Malayali + Rajasthani/Marwari (4–10 Jan). Title/meta सिर्फ़ तब जब पिछले 21 दिन में न बदला हो।

**Arabic `/ar/`:** 22 Dec के बाद पहला बड़ा काम – BIG PLAN QUEUE में हफ़्ता 1 (28 Dec) पर आ गया, Size Converter 4 Jan पर।

**नापना:** हर refresh page 3 हफ़्ते बाद (owner के Monday screenshot से) – नीचे log में भरो।

### Content refresh log
| Date | Page | Before (impr / clicks / pos, data 20 Nov) | क्या बदला | Measure on | After |
|---|---|---|---|---|---|
| 2026-12-18 | /hand-block-print-kurta-sets/ | 96 / 0 / 26.1 | price range ठीक (₹1,899–₹2,199), 2027 season table, buying-abroad facts, 2 photos, 4 FAQ, self-link ठीक, Last updated | 2027-01-08 | |
| 2026-12-18 | /blog/what-is-chanderi-fabric-how-to-style-a-chanderi-kurta-set/ | 46 / 0 / 17.3 (Malaysia 24 impr) | answer box, 2027 occasions (Eid/Hari Raya), buying abroad MY/SG/UAE/US/UK/CA/AU, 4 FAQ | 2027-01-08 | |
| 2026-12-19 | /blog/what-to-wear-to-a-tamil-wedding-as-a-guest/ | GSC 3 mo: 699 / 1 | title 17 Dec (CTR batch 2) बदला था → सिर्फ़ intro (1-line answer) + "5 looks at a glance" table (असली pieces ₹/$) + 3 FAQ | 2027-01-09 | |
| 2026-12-19 | /blog/georgette-vs-chiffon-vs-organza/ | GSC 3 mo: 189 / 3 ("best fabrics cotton chiffon georgette suits summer") | पूरी 6-fabric table coolest first (cotton→organza, ₹/$ examples), climate note worldwide, 2 FAQ; title locked | 2027-01-09 | |
| 2026-12-19 | links only | — | teen + Bengali guide → Tamil guide + products; mehndi guide: "mehndi (mehendi)" H2 + 2 FAQ + Kaudi link; Kaudi product: H1 subline/alt "Rani Pink Kurti with Kaudi Lace" (`also_called` field, `<title>` नहीं बदला) | 2027-01-09 | |
| 2026-12-21 | /blog/what-to-wear-to-a-sikh-anand-karaj-as-a-guest/ | 88 / 0 / 29.5 | "at a glance" table (5 functions, असली pieces ₹/$), worldwide buying block (size converter, delivery), 2 FAQ (colour, kurta set vs lehenga); title locked | 2027-01-11 | |
| 2026-12-21 | /blog/what-to-wear-to-a-nepali-wedding-as-a-guest/ | 40 / 0 / 13.1 | "at a glance" table (5 functions ₹/$), banquet-hall note abroad + buying block, 2 FAQ (kurta set vs saree, winter); title locked | 2027-01-11 | |
| 2026-12-21 | /blog/what-to-wear-to-a-gujarati-wedding-as-a-guest/ | 22 / 0 / 12.3 | DOUBLE MODE: planner table + असली pieces ₹/$, abroad block, Tamil link, 2 FAQ (female guest, bandhani); regional queue item 1 | 2027-01-11 | |
| 2026-12-21 | /blog/plus-size-indian-wedding-guest-outfits/ | 26 / 0 / 15.4 | DOUBLE MODE: ₹ column added (India buyers), shipping block, link → /plus-size-indian-outfits/, 2 FAQ | 2027-01-11 | |
| 2026-12-22 | /blog/what-to-wear-to-a-marathi-wedding-as-a-guest/ | 64 / 2 / 5.4 (India 60) | daily SEO (India day): India answer + function table sakhar puda→reception (असली pieces ₹), winter/muhurat note, Buying-in-India block, 4 India FAQ (FAQPage 8); title locked. Regional queue: Marathi DONE → 28 Dec–3 Jan में सिर्फ़ Telugu (Telugu 12 Dec Gulf work भी हो चुका) | 2027-01-12 | |
| 2026-12-28 | /indian-wedding-guest-outfits/ | 108 / 0 / 28.9 | DOUBLE MODE: "Indian weddings in January and February 2027" table (4 real pieces ₹/$), order-early line, ladder link → /collections/anarkali-suits/, winter FAQ | 2027-01-18 | |
| 2026-12-28 | /hi/shadi-ke-liye-suit/ | 76 / 0 / 4.3 | DOUBLE MODE: जल्दी जवाब (₹1,999–₹3,900, 3 असली अनारकली), जनवरी शादी order FAQ | 2027-01-18 | |
| 2026-12-28 | /blog/jewellery-to-wear-with-an-anarkali/ | GSC 17 Oct–25 Dec: 969 / CTR 0.6% | DOUBLE MODE: winter weddings + rich fabrics section (3 real pieces), velvet jewellery FAQ (title 7 Jan, next week) | 2027-01-18 | |
| 2026-12-28 | /blog/what-to-wear-to-a-mehndi-as-a-guest/ | GSC 17 Oct–25 Dec: 508 / pos 12.7 | DOUBLE MODE: winter mehndi section + table (3 real pieces), FAQ (title 7 Jan, next week) | 2027-01-18 | |
