# Google Merchant feed – CTR update (9 Dec 2026)

Nov: 6.98K impressions, 11 clicks (CTR 0.2%). Only the **Google Merchant feeds** changed (INR + USD). Website titles, Pinterest and Meta feeds are unchanged (site titles frozen until 17 Dec – checked: all 480 page titles identical).

## Top 5 – title before → after

| # | Before (website title) | After (Merchant feed) | chars |
|---|---|---|---|
| 1 | Purple Bandhani Print Chiffon Anarkali Suit Set with Hand-Embroidered Neckline & Dupatta – Ira | **Anarkali Suit Set – Chiffon, Purple, Bandhani Print with Hand-Embroidered Neckline & Dupatta for Women – Bahe Kurtiz** | 116 |
| 2 | Black Velvet Anarkali Kurta with Gold Brocade Palazzo & Potli Buttons – Yamini | **Anarkali Kurta Palazzo Set – Velvet, Black, Zari Work with Gold Brocade Palazzo & Potli Buttons for Women – Bahe Kurtiz** | 119 |
| 3 | Royal Blue Georgette Anarkali Suit Set with Handwork & Gota Lace Dupatta – Meera | **Anarkali Suit Set – Georgette, Royal Blue with Handwork & Gota Lace Dupatta for Women – Bahe Kurtiz** | 99 |
| 4 | Grey Hand Block Print Cotton Kurta Set for Women with Kota Doria Dupatta – Megha | **Kurta Set – Cotton, Grey, Hand Block Print with Kota Doria Dupatta for Women – Bahe Kurtiz** | 90 |
| 5 | Pink Cotton Anarkali Suit Set with Pearl & Mirror Hand Work and Printed Organza Cutwork Dupatta – Shagun | **Anarkali Suit Set – Cotton, Pink with Pearl & Mirror Hand Work and Printed Organza Cutwork Dupatta for Women – Bahe Kurtiz** | 122 |

Top 5 = the 4 Bestsellers + the first featured product (Merchant Center click data is not connected here).

## What changed in both feeds (google-merchant.xml, google-merchant-usd.xml)

- **title**: `[Product type] – [Fabric], [Colour], [Craft] with [key detail] for Women – Bahe Kurtiz`. Search words first (Anarkali Suit Set, Kurta Set, Short Kurti Tunic Top, Kurti, Co-ord Set, Midi / Maxi Dress); craft words taken from the product's own title (Hand Block Print, Kalamkari Print, Bandhani…). Max 150, longest now 122; the main words are in the first ~70.
- **image_link**: full-length front photo of the model, no text / logo (checked all 57 products by eye). 5 products used a close-up or a two-model photo first → their full-length photo is used instead (`content/merchant-feed.json`, change there if needed). **additional_image_link**: up to 5 other photos.
- **product_highlight**: exactly 5 – craft on fabric · Handmade in Jaipur, India · set contents (or neck / sleeves / length) · fit + free custom fit stitched to your measurements · occasions. Only facts already on the product page.
- **product_detail**: Fabric, Craft, Neckline, Sleeves, Length, Fit, Set includes, Care (unchanged, already there).
- **size_system** added: UK in the INR feed (Google has no India value), US in the USD feed. **size_type** regular / plus (3XL+). gender = female, age_group = adult, color, material, size, google_product_category – filled on all 405 rows of each feed.
- **price**: same retail price as the website (0 mismatches). No sale_price, no MRP, no fake discount.

## Fetch

Feeds are live at https://bahekurtiz.com/feeds/google-merchant.xml and …/google-merchant-usd.xml after this deploy. Merchant Center fetches them on its daily schedule; to update today: Merchant Center → Products → Data sources → the feed → **Fetch now** (both feeds).

Full list of all 57 new titles: https://bahekurtiz.com/feeds/merchant-titles.json

## Live check (9 Dec 2026, after Merchant's 3:34 PM fetch showed "Total updated products 0")

Checked the live files with the live-check run (GitHub Actions, check 13). Both are live with the new data. No build or deploy change was needed. Deploy finished at 2:55 PM IST, before the fetch.

| Feed | Status | Items | New titles | product_highlight | product_detail | size_system | sale_price |
|---|---|---|---|---|---|---|---|
| google-merchant.xml (INR, Source 3) | 200 | 405 | 405 | 405 | 405 | 405 (UK) | 0 |
| google-merchant-usd.xml (USD) | 200 | 405 | 405 | 405 | 405 | 405 (US) | 0 |

First product title, copied from the live files:
- INR: `Anarkali Suit Set – Cotton, Pink with Pearl & Mirror Hand Work and Printed Organza Cutwork Dupatta for Women – Bahe Kurtiz`
- USD: `Anarkali Suit Set – Cotton, Pink with Pearl & Mirror Hand Work and Printed Organza Cutwork Dupatta for Women – Bahe Kurtiz`

Cache header: `public, max-age=0, must-revalidate`, so Merchant always gets the fresh file.
