// Inquiry log without any extra storage (owner, 13 Dec 2026): every owner alert email for an inquiry carries a Brevo tag
//   inq:<type>:<country>:<page>   e.g. inq:whatsapp:AE:/indian-clothes-online-uae/
// scripts/inquiries-daily.mjs reads these tags back from Brevo's email log (BREVO_API_KEY, already a GitHub secret)
// and counts inquiries by day, country and page. No personal data goes into the tag.
export const inqTag = (type, cc, page) => `inq:${type}:${/^[A-Z]{2}$/.test(String(cc || "")) ? cc : "XX"}:${String(page || "/").replace(/^https?:\/\/[^/]+/, "").replace(/[?#].*$/, "").replace(/[^\w/.-]/g, "").slice(0, 90) || "/"}`;
