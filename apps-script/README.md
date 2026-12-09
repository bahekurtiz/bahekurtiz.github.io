# Orders API – setup (Hinglish, step by step)

**Ye kya hai:** ek chhota Google Apps Script jo aapki **usi Google Sheet** mein:
- order ka **status** (Paid → Packed → Shipped → Delivered), **courier** aur **tracking number** save karta hai, aur dashboard ko saaf batata hai "save hua ✓" ya "nahi hua ✗ (wajah)";
- customer ke "Track your order" page ko courier + tracking link deta hai;
- **Help Center** chalata hai (Sheet mein naya **Help** tab apne aap banega).

Aapka **purana Sheet script waise hi chalta rahega** (orders likhna, dashboard ka data). Ye naya script uske saath chalta hai, use replace nahi karta.

Code: is folder ki file `orders-api.gs`.

## Naya version (v9 – review mein 1–5 photos + aap khud customer ka review daal sako) lagana – 3 minute

Wahi steps jo 9 Dec ko kiye the: GitHub se `orders-api.gs` ka poora code copy → Apps Script mein Ctrl+A, Ctrl+V → Ctrl+S → Deploy ▾ → Manage deployments → ✏️ → Version: **New version** → Deploy.
Line 19 par `VERSION = 9` dikhna chahiye, aur check link mein `"version":9`. (Naya Drive permission nahi maangega – photos pehle wale "Bahe Review photos" folder mein hi jaati hain.)

**v9 kya karta hai:**
- Customer product page se **1–5 photos** bhej sakta hai (phone camera / gallery, JPG / PNG / HEIC). Browser photo ko pehle hi chhota kar deta hai (~200–400 KB).
- Photos Drive ke "Bahe Review photos" folder mein; Sheet ke Reviews tab ke **Photo** column mein file IDs comma se (`id1,id2,…`). Approve karte hi sab photos website par dikhti hain.
- Dashboard → ⭐ Customer reviews → **➕ Customer ka review khud daalo**: WhatsApp / Gmail par aaya review (naam, country, rating, text, photos) – customer ki permission ka tick zaroori. Ye seedha Approved hota hai, Source column mein `owner · WhatsApp` likha jaata hai, aur website par chhota sa "shared with us via WhatsApp" dikhta hai.
- v9 lagane se pehle bhi website chalti rahegi – tab tak review ki sirf **pehli** photo save hogi, aur "khud daalo" button "v9 lagao" bolega.

## Naya version (v8 – website par hi reply: review ke neeche jawab + enquiry ke jawab) lagana – 3 minute

v8 mein v7 aur v6 dono shaamil hain – neeche ke v7 steps hi karo, bas paste karne ke baad upar `VERSION = 8` dikhna chahiye aur check mein `"version":8` aana chahiye.

**v8 kya karta hai:**
- Dashboard → ⭐ Customer reviews → har review ke neeche **"Reply on website"** box. Aapka jawab product page par review ke neeche **"Reply from Bahe Kurtiz"** ke naam se dikhega. Sheet ke **Reviews** tab mein 2 naye column: "Reply", "Replied at" (purani lines nahi badlengi). Khaali karke Save = reply hat jayega.
- Dashboard → 📥 Customer requests → har request par **"Reply on website"**. Jawab Sheet ke naye **Answers** tab mein save hota hai. Sirf jab aap **"Website par dikhao"** tick karo tab wo /wholesale/ (wholesale sawal) ya /contact/ (baaki sawal) par dikhega – sirf chhota naam (jaise "Priya S."), sawal aur aapka jawab. Phone, email, business naam kabhi public nahi hote.
- Jawab mein **product** chuno to wo us product ke page par **"Questions & answers"** mein bhi dikhega, aur homepage par "Recent questions" mein. "Kahan se" (jaise Germany) bhi naam ke saath dikhta hai.
- Review form mein naya optional khaana "City / country" – review ke naam ke saath dikhta hai (Reviews tab mein "Place" column).
- WhatsApp / Email button pehle jaise rahenge – jawab wahan se customer ko bhi bhej sakte ho.

## v7 steps (Delivered apne aap + review email + Verified Buyer)

v7 mein v6 ka "order nahi mila" fix bhi shaamil hai (v6 alag se lagane ki zaroorat nahi).

1. https://script.google.com → **Bahe Orders API** project kholo.
2. Editor ka **sab code select (Ctrl+A) → Delete** → GitHub se `apps-script/orders-api.gs` ka naya code paste karo (upar `VERSION = 8`) → **Save** (💾).
3. **Ek baar ka setup (auto Delivered):** editor ke upar function list (▶ Run ke paas) mein **`setupAutoDelivered`** chuno → **▶ Run** → Google permission maange to **Review permissions → apna account → Advanced → Go to Bahe Orders API → Allow** (naya: "external service se connect" – website ki live tracking padhne ke liye, aur "triggers"). Neeche log mein `ok – autoDelivered runs every 6 hours` aayega.
4. **Deploy → Manage deployments → ✏️ (Edit) → Version: "New version" → Deploy.** Link wahi rahega; Script properties (SHEET_ID, OWNER_KEY) mat badlo.
5. Check: Orders API link ke aage `?action=ping` → `"version":8`.

**Kya hoga:** har 6 ghante In Transit (Shipped) orders ki tracking website ki live tracking (17TRACK) se check hogi; courier "Delivered" bole to Sheet mein status **Delivered** + customer ko **ek baar** "delivered – review likhiye" email (product ke review form ka link, order number pehle se bhara). Jis courier ka data na mile wo In Transit rahega → dashboard mein order par **✅ Delivered** dabao → "Mark as delivered" → wahi email ek baar.
Customer review form par order number daale aur wo order Delivered ho (aur wahi product) → review par **✓ Verified Buyer** tag. Bina order number ke bhi review de sakte hain (tag nahi lagega).
Sheet ke **Reviews** tab mein 2 naye column right side mein banenge: "Order", "Verified buyer" (purani lines nahi badlengi).

## Pichhla version (v6 – "order Google Sheet mein nahi mila" fix) lagana – 2 minute

**Problem (3 Dec 2026):** paid orders purana Sheet script likhta hai. Orders API sirf un tabs mein order dhoondhta tha jinmein **Status** column ho aur ref bilkul same likha ho – isliye "Mark as Shipped" par "Ye order number Google Sheet mein nahi mila" aata tha.
**v6 kya karta hai:** ref ko bina space / `#` / chhote-bade akshar ke farq ke milata hai; agar paid order phir bhi kisi Status-wale tab mein nahi milta to Sheet mein naya **"Order Status"** tab banakar us order ki **ek** line (naam, city, items, total – purane tab se ya dashboard se) daalta hai aur status / courier / tracking wahin save karta hai. Agli baar wahi line milti hai – **duplicate nahi banti**. Purane tabs ka koi data delete / overwrite nahi hota.

1. https://script.google.com → **Bahe Orders API** project kholo.
2. Editor mein `Code.gs` (ya jo file hai) ka **sab code select (Ctrl+A) → Delete** → GitHub se `apps-script/orders-api.gs` ka naya code (pehli line ke paas `VERSION = 6`) paste karo → **Save** (💾).
3. **Deploy → Manage deployments → ✏️ (Edit) → Version: "New version" → Deploy.** Link wahi rehta hai, website / Script properties mein kuch nahi badalna (SHEET_ID aur OWNER_KEY wahi rahenge).
4. Check: browser mein Orders API link ke aage `?action=ping` lagao → `"version":6` dikhna chahiye.
5. Dashboard reload karo → order par courier + tracking daal kar **Mark as Shipped** dabao → "✅ Saved … Order Status tab mein iski ek line bana di" aayega, order **In Transit** mein chala jayega, customer ko tracking email **ek hi baar** jayega (dobara Save dabane par "pehle hi bhej chuke hain").

Agar phir bhi "nahi mila" aaye to error ke saath Sheet ka naam aur tabs ki list dikhegi – wahi screenshot bhej dena.

## Pichhla version (v5 – Reviews tab + step time) lagana – 2 minute

1. https://script.google.com → **Bahe Orders API** project kholo.
2. Editor ka sab code select karke delete karo → GitHub se `apps-script/orders-api.gs` ka naya code paste karo → **Save**.
3. **Deploy → Manage deployments → ✏️ (Edit) → Version: "New version" → Deploy.** (Link wahi rehta hai, website mein kuch nahi badalna.)
4. Agar Google permission maange (Drive – review photos ke liye) to **Allow** dabao.

Iske baad: Sheet mein **Reviews** tab apne aap banega (pehla review aate hi), aur Orders tab mein "Paid at / Packing at / In Transit at / Delivered at" columns status badalte hi bharenge.

---

## Pehli baar lagana (≈ 10 minute, laptop/PC par)

### Step 1 – Sheet ka ID copy karo
1. Apni orders wali Google Sheet kholo.
2. Upar address bar mein link aisa hoga: `https://docs.google.com/spreadsheets/d/`**`1AbC...XyZ`**`/edit#gid=0`
3. `/d/` aur `/edit` ke **beech wala lamba hissa** copy karo – yahi **SHEET_ID** hai. Kahin note kar lo.

### Step 2 – Naya Apps Script project banao
1. Naye tab mein kholo: **https://script.google.com** (usi Google account se jisme Sheet hai).
2. Left upar **"+ New project"** dabao.
3. Upar "Untitled project" par click karke naam do: **Bahe Orders API**.
4. Editor mein jo `function myFunction() {…}` likha hai, **sab select karke delete** karo.
5. GitHub par `apps-script/orders-api.gs` kholo → **"Copy raw file"** button (copy icon) dabao → editor mein **paste** karo.
6. **Save** (💾 icon ya Ctrl+S).

### Step 3 – Owner key aur Sheet ID daalo (Script properties)
1. Left side mein **⚙️ Project Settings** (gear icon) dabao.
2. Neeche scroll karo → **"Script Properties"** → **"Add script property"**.
3. Pehli property: Property = `OWNER_KEY`, Value = **wahi owner key jo aap dashboard login mein daalte ho**.
4. **"Add script property"** dobara → Property = `SHEET_ID`, Value = Step 1 wala ID.
5. **"Save script properties"** dabao.

> Owner key kabhi chat ya GitHub mein mat likhna – sirf yahan Script Properties mein.

### Step 4 – Deploy (Web app)
1. Upar right mein blue **"Deploy"** button → **"New deployment"**.
2. "Select type" ke paas ⚙️ gear icon → **"Web app"** chuno.
3. Description: `v2 – status, courier, help center`.
4. **Execute as:** `Me (aapka email)`.
5. **Who has access:** **`Anyone`** ← zaroori (warna website ko jawab nahi milega; data phir bhi owner key ke bina nahi milta).
6. **"Deploy"** dabao.
7. Google permission maangega: **"Authorize access"** → apna account chuno → "Google hasn't verified this app" aaye to **"Advanced" → "Go to Bahe Orders API (unsafe)"** → **"Allow"**. (Ye aapka khud ka script hai; Sheet aur Drive (Help photos ke liye) ki permission chahiye.)
8. **"Web app URL"** copy karo – `https://script.google.com/macros/s/…/exec` jaisa hoga.

### Step 5 – Website mein link daalo
1. Website admin kholo: **bahekurtiz.com/admin/** → **Settings**.
2. Field **"Orders API – Web App लिंक"** mein Step 4 wala URL paste karo → **Publish**.
3. 2–3 minute baad (Cloudflare deploy) dashboard kholo → kisi order ka status badlo → "✅ Saved in Google Sheet" dikhna chahiye.

**Check karne ka aasaan tareeka:** browser mein `<Web app URL>?action=ping` kholo → `{"ok":true,"app":"bk-orders-api","version":4,"owner_key_set":true,"sheet_id_set":true}` dikhna chahiye. `owner_key_set` ya `sheet_id_set` false ho to Step 3 dobara dekho.

---

## Version 4 (26 Nov 2026) – Track page: order number + email, Payments tab, 61 couriers + 17TRACK

Kya badla: customer ab **order number + email** (ya phone ke last 4 digits) se order track kar sakta hai – purane orders bhi, aur woh orders bhi jo sirf **Payments** tab mein hain. Courier list 61 companies ki ho gayi (India + International), har tracking ke saath **17TRACK** link.

Kaise lagayein (5 minute):
1. GitHub par `apps-script/orders-api.gs` kholo → **Raw** → poora code copy karo.
2. https://script.google.com par apna **Bahe Orders API** project kholo → `Code.gs` ka poora purana code hata kar naya paste karo → **Save** (💾).
3. **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. (URL wahi rahega, website mein kuch nahi badalna.)
4. Check: browser mein `<Web app URL>?action=ping` kholo → `"version":4` dikhna chahiye.
5. Test: `<Web app URL>?action=track&ref=BK261028-IAMO&email=<us order ka email>` kholo → `"ok":true` aur status dikhna chahiye.

Courier list badalni ho to: `content/couriers.json` badlo → `node scripts/sync-couriers.mjs` chalao → upar wale steps se naya version deploy karo.

## Baad mein code update karna (naya version) – URL wahi rahega
Jab bhi `orders-api.gs` GitHub par badle:
1. script.google.com → **Bahe Orders API** kholo → purana code sab select karke delete → naya code paste → **Save**.
2. **Deploy → "Manage deployments"**.
3. Jo deployment hai (Active) uske right mein ✏️ **pencil (Edit)** icon dabao.
4. **Version** dropdown → **"New version"** chuno. Description mein kuch bhi likh do (jaise `v3`).
5. **"Deploy"** dabao → Done.
   - URL **same rehta hai**, website mein kuch badalna nahi padta.
   - ⚠️ "New deployment" mat dabana – usse naya URL banta hai.

---

## Emails (customer ko apne aap)
Emails website (Cloudflare) se **Brevo** ke through jaate hain – Cloudflare mein `BREVO_API_KEY` pehle se laga hai. Har email ka result Sheet ke **"Customer emails"** column mein likha jaata hai (✓ / ✗) aur dashboard mein dikhta hai.

## Sheet mein naye columns
Script ye columns khud bana deta hai (agar pehle se nahi hain): **Courier**, **Tracking**, **Tracking link**, **Status updated**, **Customer emails**, aur naya tab **Help**. Inhe rename/delete mat karna.

---

## v3 – sirf verified payment wale orders (Payments + Abandoned tabs)
Website ka server Razorpay / PayPal se payment check karke result Sheet ke **Payments** tab mein likhta hai. Dashboard mein order tabhi "Orders" mein aata hai jab yahan **Verified = Yes** ho (ya aapne khud Status → Paid kiya ho). Checkout shuru karke chhod dene wale **Abandoned** tab mein jaate hain. Koi row delete nahi hoti.

Iske liye ek secret chahiye jo sirf Apps Script aur Cloudflare ke paas ho:
1. Ek lamba random text banao (kam se kam 20 akshar, jaise password manager se) – ise kahin chat mein mat bhejna.
2. **Apps Script:** script.google.com → Bahe Orders API → naya `orders-api.gs` code paste → Save → ⚙️ Project Settings → Script properties → **Add script property**: `SERVER_KEY` = wahi text → Save script properties.
3. **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy** (URL wahi rahega).
4. **Cloudflare:** dash.cloudflare.com → Workers & Pages → bahekurtiz → Settings → Variables and Secrets → **+ Add** → Type **Secret**, Name `ORDERS_API_SECRET`, Value = wahi text → Save → Deployments → latest → ⋯ → **Retry deployment**.
