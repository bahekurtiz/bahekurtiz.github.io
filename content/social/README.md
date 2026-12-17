# Social search kit – Pinterest, YouTube, Instagram (MISSION 3, owner 17 Dec 2026)

Sab drafts hain: kuch bhi apne aap post nahi hota. Owner khud copy karke post karta hai.
Har jagah ek hi naam (**Bahe Kurtiz**), wahi facts aur link **bahekurtiz.com**.
Koi price, discount, giveaway, fake follower ya fake review nahi.

| Kya | Kahan | Kaise use karein |
|---|---|---|
| Profile text, board aur playlist naam | `profiles.md` | Ek baar copy karo: YouTube channel description + playlists, Instagram bio, Pinterest profile + boards. Naye boards inhi exact naamon se banao, warna CSV naya board bana dega. |
| Pinterest – mahine ka CSV | `pinterest/YYYY-MM.csv` | Pinterest → Create → Bulk create pins → CSV upload. Roz 2 pins (11:00 aur 19:30), har pin product ya guide page par jaata hai, UTM ke saath. |
| Pinterest – naye product | `pinterest/new-products.csv` | Har naye product ke 3 pins (17 Dec ke baad add hue products). Bot apne aap jodta hai; jo rows abhi post nahi hui, sirf wahi upload karo. |
| YouTube Shorts | `youtube/<product>.md` | Title, description, tags, playlist. Reel hai to uska link, warna photos ki list (15–20 sec slideshow). |
| Instagram | `instagram/<product>.md` | Caption (pehli line mein search word), alt text, 5–8 hashtags, location Jaipur, carousel photos. |
| Ginti | `status.md` | Kitne drafts aur pins taiyar hain. |

**Apne aap kya hota hai:** GitHub bot `.github/workflows/social-kit.yml` (script `scripts/social-kit.py`).
- **Naya product aate hi:** uske YouTube + Instagram drafts, aur 3 pins (image + CSV row).
- **Har mahine 24 tareekh:** agle mahine ka Pinterest CSV.

**Rich pins:** product pages par `og:type product` + price/availability tags, aur guides par article tags pehle se hain. Pinterest feed (`/feeds/pinterest-products.xml`) har build mein taaza banta hai.
