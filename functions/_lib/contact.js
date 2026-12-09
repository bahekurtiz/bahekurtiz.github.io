// Is this email / mobile number real-looking? (owner, 9 Dec 2026: "mobile number aur gmail original honi chahiye")
// Same rules run in the browser (static/assets/app.js → checkContact) so the buyer sees the problem before sending.
// Without an OTP nobody can prove a number belongs to the sender – this blocks typos, fake and throw-away entries.
export const TEMP_MAIL = /(^|\.)(mailinator|guerrillamail|guerrillamailblock|sharklasers|10minutemail|tempmail|temp-mail|tempmailo|yopmail|trashmail|getnada|dispostable|maildrop|throwawaymail|fakeinbox|mintemail|emailondeck|moakt|mohmal|burnermail|mail\.tm|tempr|discard|spamgourmet|mytemp|fakemail|example|test)\.[a-z.]+$/i;
export const TYPO = { "gmial.com": "gmail.com", "gmal.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gnail.com": "gmail.com", "gmaill.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com", "gmail.cm": "gmail.com", "gmail.om": "gmail.com", "gmail.in": "gmail.com", "gmail.comm": "gmail.com", "gmaik.com": "gmail.com", "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "yahoo.con": "yahoo.com", "hotmal.com": "hotmail.com", "hotmail.con": "hotmail.com", "hotmial.com": "hotmail.com", "outlok.com": "outlook.com", "outlook.con": "outlook.com", "iclud.com": "icloud.com", "icloud.con": "icloud.com", "rediffmal.com": "rediffmail.com" };
const FAKE_USER = /^(test|testing|abc|abcd|abcde|asdf|asdfg|qwerty|xyz|aaa+|xxx+|none|na|no|fake|sample|demo|example|user|email|mail|name|admin|null|undefined|123+|1234\d*)$/i;
export function checkEmail(raw) {
  const e = String(raw || "").trim().toLowerCase(), m = e.match(/^([a-z0-9._%+-]{1,64})@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/);
  if (!m) return { err: "Please write a valid email address (for example name@gmail.com)." };
  const [, user, dom] = m;
  if (TYPO[dom]) return { err: `Did you mean ${user}@${TYPO[dom]}? Please check the spelling.` };
  if (TEMP_MAIL.test(dom)) return { err: "Please use your real email – temporary or test emails can't receive our reply." };
  if (FAKE_USER.test(user.replace(/[._-]/g, ""))) return { err: "Please write your own email address so we can reply." };
  if (/\.(con|cmo|comm|om)$/.test(dom)) return { err: "Please check the end of your email (.com?)." };
  return { email: e, dom };
}
// Mobile rules for the main markets (number after the country code). Others: 8–15 digits in total.
const RULES = { "91": /^[6-9]\d{9}$/, "1": /^[2-9]\d{9}$/, "44": /^7\d{9}$/, "971": /^5\d{8}$/, "61": /^4\d{8}$/, "65": /^[89]\d{7}$/, "60": /^1\d{8,9}$/, "966": /^5\d{8}$/, "974": /^[3567]\d{7}$/, "64": /^2\d{7,9}$/, "977": /^9\d{9}$/, "880": /^1\d{9}$/, "92": /^3\d{9}$/, "94": /^7\d{8}$/ };
const fakeDigits = (d) => /^(\d)\1+$/.test(d) || /^(\d\d)\1{3,}$/.test(d) || /0123456789|1234567890|9876543210/.test(d) || /(\d)\1{6,}/.test(d);
// inIndia: visitor is in India → a bare 10-digit number means +91.
export function checkPhone(raw, inIndia) {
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
// Server only: does the email domain really receive mail? (DNS MX lookup via Cloudflare DNS; if DNS can't be reached we don't block.)
export async function domainTakesMail(dom) {
  if (/^(gmail|googlemail|yahoo|hotmail|outlook|live|icloud|me|rediffmail|aol|proton|protonmail|zoho)\.[a-z.]+$/.test(dom)) return true;
  try {
    const q = async (t) => { const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(dom)}&type=${t}`, { headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(2500) }); const j = await r.json(); return j.Status === 0 && Array.isArray(j.Answer) && j.Answer.length > 0 ? 1 : j.Status === 3 ? 0 : -1; };
    const mx = await q("MX"); if (mx === 1) return true; if (mx === -1) return true;
    return (await q("A")) === 1;
  } catch { return true; }
}
