/**
 * Bahe Kurtiz – Orders API (Google Apps Script web app) · version 1
 *
 * Saves order STATUS + COURIER + TRACKING to your Google Sheet and answers with a real
 * success / error, so the owner dashboard can show exactly what happened.
 * Also answers the customer "Track your order" page (order number + email, or the last 4 phone digits)
 * and runs the on-site Help Center (tickets + replies in a "Help" tab of the same Sheet).
 *
 * It works next to your existing Sheet script – it does NOT replace it.
 * Setup (once): see apps-script/README.md (Hinglish steps).
 *
 * Script properties (Project Settings → Script properties):
 *   OWNER_KEY  – the same owner key you type in the dashboard (required)
 *   SHEET_ID   – the long id from your Google Sheet link: docs.google.com/spreadsheets/d/<SHEET_ID>/edit (required)
 *   SERVER_KEY – a long random text; the SAME text goes into Cloudflare as ORDERS_API_SECRET (v3: verified payments)
 *
 * No secrets live in this file. Safe to keep in the public repo.
 */
var VERSION = 9; // 9 = review photos: 1–5 photos per review (Drive ids in the Photo column, comma separated) + the owner adds a customer's review (WhatsApp / Gmail, with permission) from the dashboard · 8 = owner replies on the website: 'Reply' under a review + 'Answers' tab (enquiry questions answered publicly, only when the owner ticks Public) + wholesale enquiries / contact messages open a Help conversation · 7 = Delivered comes by itself (17TRACK via the website, every 6 h) + review email once; reviews with a delivered order number get 'Verified Buyer' ·  6 = order not found → a line in the 'Order Status' tab (no duplicates), ref matched without case/space/# differences · 5 = Reviews tab (customer reviews, owner approves) + step time columns (Paid at / Packing at / In Transit at / Delivered at) · 2 = Help Center (Help tab) · 3 = Payments + Abandoned tabs (server-verified payments) · 4 = Track by order number + email, Payments tab too, full courier list + 17TRACK

// ---- courier → OFFICIAL tracking link (same list as the website dashboard). {n} = number in the link; without {n} = the courier's official tracking page ----
var COURIERS = {
  "Delhivery": "https://www.delhivery.com/track-v2/package/{n}",
  "Blue Dart": "https://www.bluedart.com/web/guest/trackdartresultthirdparty?trackFor=0&trackNo={n}",
  "DTDC": "https://www.dtdc.com/track-your-shipment/",
  "India Post (Speed Post)": "https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx",
  "Ecom Express": "https://www.ecomexpress.in/tracking/?awb_field={n}",
  "Xpressbees": "https://www.xpressbees.com/shipment/tracking?awbNo={n}",
  "Ekart": "https://ekartlogistics.com/shipmenttrack/{n}",
  "Shadowfax": "https://www.shadowfax.in/",
  "Shiprocket": "https://shiprocket.co/tracking/{n}",
  "Gati": "https://www.gati.com/track-by-docket/",
  "Trackon": "https://trackon.in/",
  "The Professional Couriers": "https://www.tpcindia.com/",
  "ST Courier": "https://stcourier.com/track/shipment",
  "Shree Maruti Courier": "https://www.shreemaruti.com/",
  "Shree Anjani Courier": "https://www.shreeanjanicourier.com/",
  "Shree Mahavir Courier": "https://www.shreemahavircourier.com/",
  "Sky King / Skyking": "https://www.skyking.co/",
  "Smartr Logistics": "https://smartr.in/",
  "Safexpress": "https://www.safexpress.com/",
  "VRL Logistics": "https://www.vrlgroup.in/",
  "TCI Express": "https://www.tciexpress.in/",
  "DotZot": "https://www.dotzot.in/",
  "Overnite Express": "https://www.overnitenet.com/",
  "Madhur Couriers": "https://www.madhurcouriers.in/",
  "Shree Tirupati Courier": "https://www.shreetirupaticourier.net/",
  "Shree Nandan Courier": "https://www.nandancourier.com/",
  "ShipGlobal": "https://shipglobal.in/tracking/",
  "Shipyaari": "https://www.shipyaari.com/",
  "NimbusPost": "https://nimbuspost.com/",
  "iThink Logistics": "https://www.ithinklogistics.com/",
  "DHL Express": "https://www.dhl.com/global-en/home/tracking/tracking-express.html?submit=1&tracking-id={n}",
  "FedEx": "https://www.fedex.com/fedextrack/?trknbr={n}",
  "UPS": "https://www.ups.com/track?tracknum={n}",
  "Aramex": "https://www.aramex.com/us/en/track/results?ShipmentNumber={n}",
  "TNT": "https://www.tnt.com/express/en_gc/site/shipping-tools/tracking.html?searchType=con&cons={n}",
  "DPD": "https://www.dpd.com/",
  "GLS": "https://gls-group.com/",
  "SkyNet Worldwide Express": "https://www.skynetworldwide.com/",
  "Bombino Express": "https://www.bombinoexp.com/",
  "Atlantic International Express": "https://www.atlanticcourier.net/",
  "USPS (USA)": "https://tools.usps.com/go/TrackConfirmAction?tLabels={n}",
  "Royal Mail (UK)": "https://www.royalmail.com/track-your-item#/tracking-results/{n}",
  "Parcelforce (UK)": "https://www.parcelforce.com/track-trace?trackNumber={n}",
  "Evri (UK)": "https://www.evri.com/track/parcel/{n}",
  "Canada Post": "https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor={n}",
  "Purolator (Canada)": "https://www.purolator.com/en/shipping/tracker?pin={n}",
  "Australia Post": "https://auspost.com.au/mypost/track/details/{n}",
  "NZ Post": "https://www.nzpost.co.nz/tools/tracking/item/{n}",
  "Pos Malaysia": "https://www.pos.com.my/",
  "SingPost": "https://www.singpost.com/track-items",
  "Ninja Van": "https://www.ninjavan.co/en-sg/tracking?id={n}",
  "Emirates Post": "https://www.emiratespost.ae/",
  "Deutsche Post / DHL Paket": "https://www.dhl.de/en/privatkunden/pakete-empfangen/verfolgen.html?piececode={n}",
  "Colissimo (France)": "https://www.laposte.fr/outils/suivre-vos-envois?code={n}",
  "Chronopost (France)": "https://www.chronopost.fr/tracking-no-cms/suivi-page?listeNumerosLT={n}",
  "PostNL": "https://www.postnl.nl/en/",
  "Japan Post": "https://trackings.post.japanpost.jp/services/srv/search/direct?searchKind=S004&locale=en&reqCodeNo1={n}",
  "Yamato Transport (Japan)": "https://toi.kuronekoyamato.co.jp/cgi-bin/tneko",
  "Korea Post": "https://service.epost.go.kr/trace.RetrieveEmsRigiTraceList.comm?POST_CODE={n}",
  "China Post / EMS": "https://www.ems.com.cn/",
  "Russian Post": "https://www.pochta.ru/tracking#{n}"
};
var COURIER_GROUP = {"Delhivery": "India", "Blue Dart": "India", "DTDC": "India", "India Post (Speed Post)": "India", "Ecom Express": "India", "Xpressbees": "India", "Ekart": "India", "Shadowfax": "India", "Shiprocket": "India", "Gati": "India", "Trackon": "India", "The Professional Couriers": "India", "ST Courier": "India", "Shree Maruti Courier": "India", "Shree Anjani Courier": "India", "Shree Mahavir Courier": "India", "Sky King / Skyking": "India", "Smartr Logistics": "India", "Safexpress": "India", "VRL Logistics": "India", "TCI Express": "India", "DotZot": "India", "Overnite Express": "India", "Madhur Couriers": "India", "Shree Tirupati Courier": "India", "Shree Nandan Courier": "India", "ShipGlobal": "India", "Shipyaari": "India", "NimbusPost": "India", "iThink Logistics": "India", "DHL Express": "International", "FedEx": "International", "UPS": "International", "Aramex": "International", "TNT": "International", "DPD": "International", "GLS": "International", "SkyNet Worldwide Express": "International", "Bombino Express": "International", "Atlantic International Express": "International", "USPS (USA)": "International", "Royal Mail (UK)": "International", "Parcelforce (UK)": "International", "Evri (UK)": "International", "Canada Post": "International", "Purolator (Canada)": "International", "Australia Post": "International", "NZ Post": "International", "Pos Malaysia": "International", "SingPost": "International", "Ninja Van": "International", "Emirates Post": "International", "Deutsche Post / DHL Paket": "International", "Colissimo (France)": "International", "Chronopost (France)": "International", "PostNL": "International", "Japan Post": "International", "Yamato Transport (Japan)": "International", "Korea Post": "International", "China Post / EMS": "International", "Russian Post": "International"};
var TRACK17 = "https://t.17track.net/en#nums={n}";
function trackingUrl(courier, num, given) {
  var t = COURIERS[courier];
  if (t && num) return t.indexOf('{n}') >= 0 ? t.replace('{n}', encodeURIComponent(num)) : t;
  given = String(given || '').trim();
  return /^https:\/\/[^\s"<>]+$/.test(given) ? given.slice(0, 300) : '';
}

// ---- helpers ----
function props() { return PropertiesService.getScriptProperties(); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function book() { var id = props().getProperty('SHEET_ID'); return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet(); }
function norm(h) { return String(h || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
function keyOk(k) { var want = String(props().getProperty('OWNER_KEY') || ''); return want.length > 0 && String(k || '') === want; }
var ALIAS = {
  ref: ['reforder', 'orderref', 'orderno', 'ordernumber', 'orderid', 'order', 'ref'],
  status: ['status', 'orderstatus'],
  phone: ['phone', 'mobile', 'whatsapp', 'phonenumber', 'contact'],
  email: ['email', 'emailid'],
  name: ['name', 'customer', 'customername', 'fullname'],
  day: ['day', 'date', 'orderdate', 'time', 'timestamp', 'created', 'ts'],
  courier: ['courier', 'couriercompany', 'carrier'],
  tracking: ['tracking', 'trackingnumber', 'trackingno', 'awb', 'awbno'],
  trackurl: ['trackinglink', 'trackingurl'],
  updated: ['statusupdated', 'updated', 'lastupdate', 'lastupdated'],
  shipcost: ['shipcost', 'shippingcost', 'shippingkharcha'],
  note: ['statusnote', 'note', 'notes'],
  payment: ['payment', 'paymentmethod', 'method', 'paidby'],
  country: ['country'],
  city: ['city', 'town', 'citystate', 'cityandstate'],
  items: ['items', 'products', 'orderitems', 'item'],
  total: ['total', 'ordertotal', 'grandtotal', 'amount'],
  cur: ['currency', 'cur'],
  skus: ['skus', 'sku'],
  emails: ['customeremails', 'emailssent', 'emaillog']
};
var NEW_HEADERS = { courier: 'Courier', tracking: 'Tracking', trackurl: 'Tracking link', updated: 'Status updated', emails: 'Customer emails' };
function colOf(hdr, k) { var a = ALIAS[k]; for (var i = 0; i < a.length; i++) { var j = hdr.indexOf(a[i]); if (j >= 0) return j; } return -1; }

// Find the order: sheets called "Orders" first, then any tab with a Status column. Matches the ref column (or any cell) exactly.
function findOrder(ref) {
  ref = String(ref || '').trim(); if (!ref) return null;
  var sheets = book().getSheets().slice().sort(function (a, b) { return rank(a) - rank(b); });
  function rank(s) { var n = s.getName().toLowerCase(); return /^orders?$/.test(n) ? 0 : /order/.test(n) ? 1 : 2; }
  for (var s = 0; s < sheets.length; s++) {
    var sh = sheets[s], v = sh.getDataRange().getValues(); if (v.length < 2) continue;
    var hdr = v[0].map(norm), cS = colOf(hdr, 'status'); if (cS < 0) continue;
    var cR = colOf(hdr, 'ref'), rows = [];
    for (var r = 1; r < v.length; r++) {
      if (cR >= 0) { if (normRef(v[r][cR]) === normRef(ref)) rows.push(r + 1); }
      else if (v[r].some(function (x) { return normRef(x) === normRef(ref); })) rows.push(r + 1);
    }
    if (rows.length) return { sh: sh, hdr: hdr, rows: rows };
  }
  return null;
}
function tabsInfo() { return book().getSheets().map(function (sh) { var h = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(norm) : []; return { tab: sh.getName(), rows: Math.max(0, sh.getLastRow() - 1), ref: colOf(h, 'ref') >= 0, status: colOf(h, 'status') >= 0 }; }); } // names + yes/no only, no customer data
function normRef(x) { return String(x === null || x === undefined ? '' : x).trim().replace(/^#/, '').replace(/\s+/g, '').toUpperCase(); }
// v6: where is an order that findOrder can not use? (a tab without a Status column – e.g. where the old Sheet script writes paid orders)
var SYS_TABS = /^(payments|abandoned|help|reviews|order status)$/i;
function findAnywhere(ref) {
  var sheets = book().getSheets(), want = normRef(ref);
  for (var s = 0; s < sheets.length; s++) { var sh = sheets[s]; if (SYS_TABS.test(sh.getName())) continue; var v = sh.getDataRange().getValues(); if (v.length < 2) continue; var hdr = v[0].map(norm);
    for (var r = v.length - 1; r >= 1; r--) if (v[r].some(function (x) { return normRef(x) === want; })) return { tab: sh.getName(), row: r + 1, hdr: hdr, vals: v[r], hasStatus: colOf(hdr, 'status') >= 0 }; }
  return null;
}
var OS_HEAD = ['Ref', 'Status', 'Name', 'Email', 'Phone', 'Country', 'City', 'Payment', 'Order date', 'Items', 'Total', 'Currency', 'Courier', 'Tracking', 'Tracking link', 'Status updated', 'Ship cost', 'Note', 'Source'];
// one line per order in the "Order Status" tab, filled from the order's own row (or from the dashboard), never twice
function addOrderLine(ref, given) {
  var any = findAnywhere(ref), d = given || {}, pick = function (k, alt) { if (any) { var c = colOf(any.hdr, k); if (c >= 0 && String(any.vals[c]).trim()) return any.vals[c]; } return alt === undefined ? '' : alt; };
  var line = [String(ref).trim(), 'Paid', pick('name', clean(d.name, 80)), pick('email', clean(d.email, 120)), "'" + String(pick('phone', clean(d.phone, 30))).replace(/^'/, ''), pick('country', clean(d.country, 60)), pick('city', clean(d.city, 60)), pick('payment', clean(d.payment, 30)), pick('day', clean(d.day, 40)), pick('items', clean(d.items, 500)), pick('total', clean(d.total, 20)), pick('cur', clean(d.cur, 5)), '', '', '', new Date(), '', '', any ? 'from tab "' + any.tab + '" row ' + any.row + (any.hasStatus ? '' : ' (no Status column)') : 'from the dashboard'];
  tab('Order Status', OS_HEAD).appendRow(line); SpreadsheetApp.flush();
  return any ? any.tab + (any.hasStatus ? '' : ' (no Status column)') : 'not in any tab';
}
function ensureCol(f, k) {
  var c = colOf(f.hdr, k); if (c >= 0) return c;
  var last = f.sh.getLastColumn(); f.sh.getRange(1, last + 1).setValue(NEW_HEADERS[k] || k);
  f.hdr.push(norm(NEW_HEADERS[k] || k)); return last;
}
function fmt(v) { if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone() || 'Asia/Kolkata', 'd MMM yyyy, HH:mm'); return String(v === null || v === undefined ? '' : v); }
function read(f) {
  var row = f.rows[f.rows.length - 1], vals = f.sh.getRange(row, 1, 1, f.sh.getLastColumn()).getValues()[0];
  var g = function (k) { var c = colOf(f.hdr, k); return c >= 0 ? fmt(vals[c]) : ''; };
  return { ref: g('ref'), status: g('status'), courier: g('courier'), tracking: g('tracking'), tracking_url: g('trackurl'), updated: g('updated'), day: g('day'), name: g('name'), email: g('email'), phone: g('phone'), note: g('note'), payment: g('payment'), country: g('country'), emails: g('emails'), items: g('items'), skus: g('skus'), tab: f.sh.getName(), row: row };
}

// ---- web app ----
function doGet(e) {
  var p = (e && e.parameter) || {}, a = String(p.action || 'ping');
  try {
    if (a === 'reviews') return out({ ok: true, reviews: reviewsPublic(String(p.product || '')) }); // public: approved reviews only
    if (a === 'answers') return out({ ok: true, answers: answersPublic(String(p.type || '')) }); // public: only rows marked Public = Yes (v8)
    if (a === 'ping') return out({ ok: true, app: 'bk-orders-api', version: VERSION, owner_key_set: !!props().getProperty('OWNER_KEY'), sheet_id_set: !!props().getProperty('SHEET_ID') });
    if (a === 'get') {
      if (!keyOk(p.key)) return out({ ok: false, error: 'key' });
      var f = findOrder(p.ref); if (!f) return out({ ok: false, error: 'not_found', ref: p.ref });
      return out({ ok: true, order: read(f) });
    }
    if (a === 'meta') {
      if (!keyOk(p.key)) return out({ ok: false, error: 'key' });
      var sheets = book().getSheets(), res = {};
      for (var s1 = 0; s1 < sheets.length; s1++) {
        var v = sheets[s1].getDataRange().getValues(); if (v.length < 2) continue; var h = v[0].map(norm);
        var cR = colOf(h, 'ref'), cS = colOf(h, 'status'); if (cR < 0 || cS < 0 || !/order/i.test(sheets[s1].getName())) continue;
        var cC = colOf(h, 'courier'), cT = colOf(h, 'tracking'), cU = colOf(h, 'trackurl'), cE = colOf(h, 'emails'), cSt = {}; Object.keys(STEP_COL).forEach(function (k) { var j = h.indexOf(norm(STEP_COL[k])); if (j >= 0) cSt[k] = j; });
        for (var r1 = 1; r1 < v.length; r1++) { var ref1 = String(v[r1][cR]).trim(); if (!ref1) continue; res[ref1] = res[normRef(ref1)] = { status: String(v[r1][cS]), courier: cC >= 0 ? String(v[r1][cC]) : '', tracking: cT >= 0 ? String(v[r1][cT]) : '', tracking_url: cU >= 0 ? String(v[r1][cU]) : '', emails: cE >= 0 ? String(v[r1][cE]) : '', steps: (function () { var o = {}; Object.keys(cSt).forEach(function (k) { var x = v[r1][cSt[k]]; if (x) o[k] = x instanceof Date ? x.toISOString() : String(x); }); return o; })() }; }
      }
      return out({ ok: true, orders: res, payments: payments() });
    }
    if (a === 'track') { // customer Track page: order number + email (or the last 4 phone digits); finds every paid order – Orders tab and Payments tab
      var ref = String(p.ref || '').trim().toUpperCase(), em = String(p.email || '').trim().toLowerCase(), last4 = String(p.ph || '').replace(/\D/g, '').slice(-4);
      if (!ref || (!em && last4.length < 4)) return out({ ok: false, error: 'not_found' });
      var pays = payments(), pay = pays[ref] || pays[String(p.ref || '').trim()] || null;
      var f2 = findOrder(ref) || findOrder(String(p.ref || '').trim()), o = f2 ? read(f2) : null;
      var known = []; if (o && o.email) known.push(String(o.email).trim().toLowerCase()); if (pay && pay.email) known.push(pay.email);
      var okEm = !!em && known.indexOf(em) >= 0, okPh = last4.length === 4 && !!o && String(o.phone).replace(/\D/g, '').slice(-4) === last4;
      if (!okEm && !okPh) return out({ ok: false, error: 'not_found' });
      if (!o) { if (!pay || !pay.ok) return out({ ok: false, error: 'not_found' }); return out({ ok: true, ref: ref, status: 'Paid', day: pay.at, updated: pay.at, courier: '', tracking: '', tracking_url: '', track17: '' }); }
      var turl = o.tracking_url || trackingUrl(o.courier, o.tracking, '');
      return out({ ok: true, ref: o.ref, status: o.status || (pay && pay.ok ? 'Paid' : ''), courier: o.courier, tracking: o.tracking, tracking_url: turl, track17: o.tracking ? TRACK17.replace('{n}', encodeURIComponent(o.tracking)) : '', group: COURIER_GROUP[o.courier] || '', updated: o.updated, day: o.day, note: o.note, country: o.country, items: /^delivered$/i.test(o.status) ? o.items : '', skus: /^delivered$/i.test(o.status) ? o.skus : '' });
    }
    return out({ ok: false, error: 'action' });
  } catch (err) { return out({ ok: false, error: 'server', detail: String(err).slice(0, 200) }); }
}


// =====================================================================================
// HELP CENTER – tickets in the "Help" tab. Thread = JSON list of messages in one cell.
// Customers prove who they are with order number + email (or the last 4 phone digits);
// questions without an order need name + email. Emails are sent by the website (Brevo).
// =====================================================================================
var HELP_HEAD = ['Ticket', 'Created', 'Updated', 'Status', 'Order', 'Name', 'Email', 'Phone', 'Reason', 'Unread', 'Last by', 'Thread'];
var REASONS = ['Where is my order?', 'Size or fit', 'Change address', 'Wrong or damaged item', 'Return / exchange', 'Payment', 'Other', 'General question', 'Wholesale enquiry', 'Website message'];
function helpSheet() { var b = book(), sh = b.getSheetByName('Help'); if (!sh) { sh = b.insertSheet('Help'); sh.appendRow(HELP_HEAD); } return sh; }
function tObj(r, row, forCustomer) {
  var th = []; try { th = JSON.parse(r[11] || '[]'); } catch (x) {}
  if (forCustomer) th = th.map(function (m) { return { by: m.by, at: m.at, text: m.text, photo: !!m.photo }; });
  return { ticket: String(r[0]), ts: (r[2] instanceof Date ? r[2].getTime() : Date.parse(r[2]) || 0), created: fmt(r[1]), updated: fmt(r[2]), status: String(r[3]), ref: String(r[4]), name: String(r[5]), email: String(r[6]), phone: forCustomer ? '' : String(r[7]), reason: String(r[8]), unread: String(r[9]) === 'Y', last_by: String(r[10]), thread: th, row: row };
}
function findTicket(id) {
  id = String(id || '').trim().toUpperCase(); if (!id) return null;
  var sh = helpSheet(), v = sh.getDataRange().getValues();
  for (var r = 1; r < v.length; r++) if (String(v[r][0]).toUpperCase() === id) return { sh: sh, row: r + 1, vals: v[r] };
  return null;
}
function saveTicket(t, vals) { t.sh.getRange(t.row, 1, 1, HELP_HEAD.length).setValues([vals]); t.vals = vals; }
function maskEmail(e) { var p = String(e || '').split('@'); return p.length === 2 ? p[0].slice(0, 2) + '•••@' + p[1] : ''; }
function samePhone(a, b) { a = String(a || '').replace(/\D/g, ''); b = String(b || '').replace(/\D/g, '').slice(-4); return b.length === 4 && a.slice(-4) === b; }
function sameEmail(a, b) { a = String(a || '').trim().toLowerCase(); b = String(b || '').trim().toLowerCase(); return a.length > 3 && a === b; }
function clean(s, n) { return String(s || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n); }
function orderFor(ref, email, phone) {
  var f = findOrder(String(ref || '').trim().toUpperCase()); if (!f) return null;
  var o = read(f), ph4 = String(phone || '').replace(/\D/g, '').slice(-4);
  if (sameEmail(o.email, email) || (ph4.length === 4 && String(o.phone).replace(/\D/g, '').slice(-4) === ph4)) return o;
  return null;
}
function newTicketId() { var d = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMdd'); for (var i = 0; i < 20; i++) { var id = 'H' + d + '-' + (1000 + Math.floor(Math.random() * 9000)); if (!findTicket(id)) return id; } return 'H' + d + '-' + Date.now(); }
function photoFolder() { var it = DriveApp.getFoldersByName('Bahe Help photos'); return it.hasNext() ? it.next() : DriveApp.createFolder('Bahe Help photos'); }
function savePhoto(dataUrl, ticket) {
  var m = String(dataUrl || '').match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+\/=]+)$/); if (!m || m[2].length > 4000000) return '';
  try { var blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], ticket + '-' + Date.now() + '.' + m[1].split('/')[1]); return photoFolder().createFile(blob).getUrl(); } catch (x) { return ''; }
}
function rateOk(k, max) { var c = CacheService.getScriptCache(), n = Number(c.get(k) || 0); if (n >= max) return false; c.put(k, String(n + 1), 3600); return true; }
function orderCard(o) { return o ? { ref: o.ref, status: o.status, courier: o.courier, tracking: o.tracking, tracking_url: o.tracking_url, updated: o.updated, day: o.day } : null; }
function ticketsFor(ref, email) {
  var v = helpSheet().getDataRange().getValues(), out = [];
  for (var r = 1; r < v.length; r++) if ((ref && String(v[r][4]).toUpperCase() === String(ref).toUpperCase()) || (!ref && sameEmail(v[r][6], email))) if (sameEmail(v[r][6], email) || ref) out.push({ ticket: String(v[r][0]), status: String(v[r][3]), reason: String(v[r][8]), updated: fmt(v[r][2]) });
  return out.reverse();
}

function help(b) {
  var a = String(b.action), now = new Date();
  if (a === 'help_order') { // customer: find my order (order no. + email or phone)
    var o = orderFor(b.ref, b.email, b.phone); if (!o) return { ok: false, error: 'order_not_found' };
    return { ok: true, order: orderCard(o), email: maskEmail(o.email), tickets: ticketsFor(o.ref, o.email) };
  }
  if (a === 'help_create') {
    if (b.hp) return { ok: true, ticket: 'H000000-0000' }; // honeypot – bots get a fake success
    var reason = REASONS.indexOf(b.reason) >= 0 ? b.reason : 'Other', msg = clean(b.message, 3000), email = clean(b.email, 120), name = clean(b.name, 80), ref = clean(b.ref, 30).toUpperCase(), phone = clean(b.phone, 30), o = null;
    if (msg.length < 3) return { ok: false, error: 'no_message' };
    if (ref) { o = orderFor(ref, email, phone); if (!o) return { ok: false, error: 'order_not_found' }; email = o.email || email; name = name || o.name; phone = o.phone || phone; }
    else { reason = (b.reason === 'Wholesale enquiry' || b.reason === 'Website message') ? b.reason : 'General question'; if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, error: 'name_email_required' }; }
    if (!rateOk('h:' + String(email || phone).toLowerCase(), 6)) return { ok: false, error: 'too_many' };
    var id = newTicketId(), photo = b.photo ? savePhoto(b.photo, id) : '';
    var th = [{ by: 'customer', at: now.toISOString(), text: msg, photo: photo }];
    helpSheet().appendRow([id, now, now, 'Open', ref, name, email, "'" + phone, reason, 'Y', 'customer', JSON.stringify(th)]);
    var t = findTicket(id); return { ok: true, ticket: id, data: tObj(t.vals, t.row, false), order: orderCard(o) };
  }
  if (a === 'help_view' || a === 'help_reply_customer') { // customer: ticket id + email
    var t2 = findTicket(b.ticket); if (!t2 || !(sameEmail(t2.vals[6], b.email) || samePhone(t2.vals[7], b.phone))) return { ok: false, error: 'ticket_not_found' };
    if (a === 'help_reply_customer') {
      var m2 = clean(b.message, 3000); if (m2.length < 2) return { ok: false, error: 'no_message' };
      if (!rateOk('hr:' + String(b.ticket), 20)) return { ok: false, error: 'too_many' };
      var th2 = []; try { th2 = JSON.parse(t2.vals[11] || '[]'); } catch (x) {}
      th2.push({ by: 'customer', at: now.toISOString(), text: m2, photo: b.photo ? savePhoto(b.photo, t2.vals[0]) : '' });
      var v2 = t2.vals.slice(); v2[2] = now; v2[3] = 'Open'; v2[9] = 'Y'; v2[10] = 'customer'; v2[11] = JSON.stringify(th2); saveTicket(t2, v2);
    }
    var o2 = t2.vals[4] ? (function () { var f = findOrder(String(t2.vals[4])); return f ? read(f) : null; })() : null;
    return { ok: true, data: tObj(t2.vals, t2.row, a === 'help_view'), order: orderCard(o2) };
  }
  // ---- owner actions (OWNER_KEY) ----
  if (!keyOk(b.key)) return { ok: false, error: 'key' };
  if (a === 'help_list') {
    var v3 = helpSheet().getDataRange().getValues(), list = [];
    for (var r = 1; r < v3.length; r++) if (v3[r][0]) list.push(tObj(v3[r], r + 1, false));
    list.sort(function (x, y) { return y.ts - x.ts; });
    return { ok: true, tickets: list };
  }
  var t3 = findTicket(b.ticket); if (!t3) return { ok: false, error: 'ticket_not_found' };
  var v4 = t3.vals.slice();
  if (a === 'help_get_owner') return { ok: true, data: tObj(v4, t3.row, false) };
  if (a === 'help_read') { v4[9] = 'N'; saveTicket(t3, v4); return { ok: true, data: tObj(v4, t3.row, false) }; }
  if (a === 'help_status') { var st = ['Open', 'Waiting', 'Closed'].indexOf(b.status) >= 0 ? b.status : ''; if (!st) return { ok: false, error: 'status' }; v4[3] = st; v4[2] = now; v4[9] = 'N'; saveTicket(t3, v4); return { ok: true, data: tObj(v4, t3.row, false) }; }
  if (a === 'help_reply_owner') {
    var m4 = clean(b.message, 3000); if (m4.length < 1) return { ok: false, error: 'no_message' };
    var th4 = []; try { th4 = JSON.parse(v4[11] || '[]'); } catch (x) {}
    th4.push({ by: 'owner', at: now.toISOString(), text: m4 });
    v4[2] = now; v4[3] = b.close ? 'Closed' : 'Waiting'; v4[9] = 'N'; v4[10] = 'owner'; v4[11] = JSON.stringify(th4); saveTicket(t3, v4);
    return { ok: true, data: tObj(v4, t3.row, false) };
  }
  return { ok: false, error: 'action' };
}

// =====================================================================================
// PAYMENTS (v3) – the website's server writes here ONLY after it verified the payment with
// Razorpay / PayPal (functions/api/order-notify.js, secret SERVER_KEY). The dashboard shows an
// order in "Orders" only when it is verified here (or when the owner confirmed it).
// ABANDONED – checkouts that were started but not paid, and payments that failed the check.
// =====================================================================================
var PAY_HEAD = ['Ref', 'Verified', 'Method', 'Payment ID', 'Amount', 'Currency', 'Name', 'Email', 'Checked at', 'Note'];
var AB_HEAD = ['Time', 'Stage', 'Ref', 'Name', 'Email', 'Phone', 'Country', 'Items', 'Total', 'Currency', 'Note'];
function tab(name, head) { var b = book(), sh = b.getSheetByName(name); if (!sh) { sh = b.insertSheet(name); sh.appendRow(head); } return sh; }
function serverOk(k) { var want = String(props().getProperty('SERVER_KEY') || ''); return want.length >= 16 && String(k || '') === want; }
function payments() { // ref → latest record
  var sh = book().getSheetByName('Payments'); if (!sh) return {}; var v = sh.getDataRange().getValues(), m = {};
  for (var r = 1; r < v.length; r++) { var ref = String(v[r][0]).trim(); if (!ref) continue; m[ref] = { ok: String(v[r][1]) === 'Yes', method: String(v[r][2]), id: String(v[r][3]), amount: v[r][4], currency: String(v[r][5]), at: fmt(v[r][8]), note: String(v[r][9]), email: String(v[r][7] || '').trim().toLowerCase() }; }
  return m;
}
function addPayment(rec) { tab('Payments', PAY_HEAD).appendRow([rec.ref, rec.ok ? 'Yes' : 'No', rec.method || '', "'" + (rec.id || ''), rec.amount || '', rec.currency || '', rec.name || '', rec.email || '', new Date(), rec.note || '']); }
function addAbandoned(b, stage, note) { tab('Abandoned', AB_HEAD).appendRow([new Date(), stage, clean(b.ref, 30), clean(b.name, 80), clean(b.email, 120), "'" + clean(b.phone, 30), clean(b.country, 60), clean(b.items, 500), b.total || '', clean(b.currency, 5), clean(note, 200)]); }

// =====================================================================================
// STEP TIMES (v5) – Orders tab columns, filled the first time an order reaches the step (never overwritten)
// =====================================================================================
var STEP_COL = { Paid: 'Paid at', Packed: 'Packing at', Shipped: 'In Transit at', Delivered: 'Delivered at' };
function stepOf(s) { var x = String(s || '').trim().toLowerCase(); return /^(shipped|in transit|in-transit|dispatched|out for delivery)$/.test(x) ? 'Shipped' : /^(packed|packing)$/.test(x) ? 'Packed' : /^(delivered|completed?)$/.test(x) ? 'Delivered' : /^paid$/.test(x) ? 'Paid' : ''; }
function colByName(f, name) { var j = f.hdr.indexOf(norm(name)); if (j >= 0) return j; var last = f.sh.getLastColumn(); f.sh.getRange(1, last + 1).setValue(name); f.hdr.push(norm(name)); return last; }

// =====================================================================================
// REVIEWS (v5) – customer reviews from product pages. Tab "Reviews": every review starts as Pending;
// only Approved ones are ever shown on the website. Nothing is deleted by the website.
// =====================================================================================
var RV_HEAD = ['ID', 'Created', 'Status', 'Product', 'Name', 'Rating', 'Text', 'Photo', 'Decided', 'Source', 'Order', 'Verified buyer', 'Reply', 'Replied at', 'Place'];
function rvSheet() { var sh = tab('Reviews', RV_HEAD); if (sh.getLastColumn() < RV_HEAD.length) for (var i = sh.getLastColumn(); i < RV_HEAD.length; i++) sh.getRange(1, i + 1).setValue(RV_HEAD[i]); return sh; } // v7/v8 add columns at the right, old rows untouched
function rvFolder() { var it = DriveApp.getFoldersByName('Bahe Review photos'); return it.hasNext() ? it.next() : DriveApp.createFolder('Bahe Review photos'); }
function rvPhotoUrl(id, w) { return id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + (w || 800) : ''; }
function rvIds(x) { return String(x || '').split(/[,\s]+/).filter(function (i) { return /^[\w-]{10,}$/.test(i); }).slice(0, 5); } // v9: up to 5 Drive file ids, comma separated
function rvVia(src) { var m = String(src || '').match(/^owner\s*·\s*(.+)$/i); return m ? m[1].slice(0, 30) : ''; } // owner-added review: "WhatsApp" / "Email" (shown honestly as "via WhatsApp")
function rvObj(r) { var ids = rvIds(r[7]); return { id: String(r[0]), at: r[1] instanceof Date ? r[1].toISOString() : String(r[1]), date: (r[1] instanceof Date ? r[1].toISOString() : String(r[1])).slice(0, 10), status: String(r[2]).toLowerCase(), product: String(r[3]), name: String(r[4]), rating: Number(r[5]) || 5, text: String(r[6]), photo: rvPhotoUrl(ids[0] || ''), photos: ids.map(function (i) { return rvPhotoUrl(i, 1600); }), verified: /^yes$/i.test(String(r[11] || '')), reply: String(r[12] || ''), reply_date: r[13] instanceof Date ? r[13].toISOString().slice(0, 10) : String(r[13] || '').slice(0, 10), place: String(r[14] || ''), via: rvVia(r[9]) }; }
// v9: save 1–5 photos (data URLs, already made small by the browser) in the "Bahe Review photos" Drive folder → their ids
function rvSavePhotos(id, list) {
  var ids = [], arr = (Array.isArray(list) ? list : [list]).slice(0, 5);
  for (var i = 0; i < arr.length; i++) { var m = String(arr[i] || '').match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+\/=]+)$/);
    if (m && m[2].length <= 1600000) { try { ids.push(rvFolder().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], id + (i ? '-' + (i + 1) : '') + '.' + m[1].split('/')[1])).getId()); } catch (x) {} } }
  return ids;
}
function rvShare(ids) { rvIds(ids).forEach(function (f) { try { DriveApp.getFileById(f).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (x) {} }); }
// Verified Buyer = this order is Delivered and has this product (once per order + product)
function rvVerified(oref, product) {
  if (!oref) return ''; var fo = findOrder(oref); if (!fo) return ''; var od = read(fo);
  if (!/^delivered$/i.test(od.status) || (od.skus && String(od.skus).indexOf(product + '|') < 0)) return '';
  var pv = rvSheet().getDataRange().getValues(); for (var q = 1; q < pv.length; q++) if (normRef(pv[q][10]) === normRef(oref) && String(pv[q][3]) === product && /^yes$/i.test(String(pv[q][11]))) return '';
  return 'Yes';
}
function reviewsPublic(product) {
  var v = rvSheet().getDataRange().getValues(), out = [];
  for (var r = 1; r < v.length; r++) if (/^approved$/i.test(String(v[r][2])) && (!product || String(v[r][3]) === product)) out.push(rvObj(v[r]));
  return out.reverse();
}
function reviews(b) {
  var a = String(b.action);
  if (a === 'review_submit') { // public, sent by the website server (functions/api/reviews.js)
    if (b.website) return { ok: true, pending: true }; // honeypot
    if (!(Number(b.t) >= 4000)) return { ok: false, error: 'too_fast' };
    var product = clean(b.product, 120), name = clean(b.name, 40), text = clean(b.text, 1200), rating = Math.round(Number(b.rating));
    if (!/^[a-z0-9-]{3,120}$/.test(product)) return { ok: false, error: 'product' };
    if (name.length < 2) return { ok: false, error: 'name' };
    if (!(rating >= 1 && rating <= 5)) return { ok: false, error: 'rating' };
    if (text.length < 10) return { ok: false, error: 'text' };
    if (/https?:\/\/|www\.|\.(com|net|ru|xyz|top)\b/i.test(name + ' ' + text)) return { ok: false, error: 'links' };
    if (!rateOk('rv:' + clean(b.ip, 80), 3)) return { ok: false, error: 'too_many' };
    var id = 'R' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMdd') + '-' + (1000 + Math.floor(Math.random() * 9000));
    var fids = rvSavePhotos(id, Array.isArray(b.photos) && b.photos.length ? b.photos : (b.photo ? [b.photo] : []));
    var oref = clean(b.order, 30), ver = rvVerified(oref, product);
    var place = clean(b.place, 40); if (/https?:\/\/|www\./i.test(place)) place = '';
    rvSheet().appendRow([id, new Date(), 'Pending', product, name, rating, text, fids.join(','), '', 'website', oref, ver, '', '', place]);
    return { ok: true, pending: true };
  }
  if (!keyOk(b.key)) return { ok: false, error: 'key' };
  var v = rvSheet().getDataRange().getValues();
  if (a === 'review_list') { var all = []; for (var r = 1; r < v.length; r++) if (v[r][0]) { var ro = rvObj(v[r]); ro.order = String(v[r][10] || ''); all.push(ro); } return { ok: true, reviews: all.reverse() }; }
  if (a === 'review_set') {
    var st = { approved: 'Approved', rejected: 'Rejected', pending: 'Pending' }[String(b.status)]; if (!st) return { ok: false, error: 'status' };
    for (var i = 1; i < v.length; i++) if (String(v[i][0]) === String(b.id)) {
      rvSheet().getRange(i + 1, 3).setValue(st); rvSheet().getRange(i + 1, 9).setValue(new Date());
      if (st === 'Approved' && v[i][7]) rvShare(v[i][7]);
      v[i][2] = st; return { ok: true, review: rvObj(v[i]) };
    }
    return { ok: false, error: 'not_found' };
  }
  if (a === 'review_add') { // v9: the owner posts a real customer's review (sent on WhatsApp / Gmail, with the customer's permission) – approved at once
    var pr2 = clean(b.product, 120), nm2 = clean(b.name, 40), tx2 = clean(b.text, 1200), rt2 = Math.round(Number(b.rating));
    if (!/^[a-z0-9-]{3,120}$/.test(pr2)) return { ok: false, error: 'product' };
    if (nm2.length < 2) return { ok: false, error: 'name' };
    if (!(rt2 >= 1 && rt2 <= 5)) return { ok: false, error: 'rating' };
    if (tx2.length < 3) return { ok: false, error: 'text' };
    if (b.permission !== true) return { ok: false, error: 'permission' };
    var id2 = 'R' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMdd') + '-' + (1000 + Math.floor(Math.random() * 9000));
    var f2 = rvSavePhotos(id2, b.photos || []); rvShare(f2.join(','));
    var via2 = { whatsapp: 'WhatsApp', email: 'Email', person: 'In person' }[String(b.via)] || 'WhatsApp', or2 = clean(b.order, 30);
    var row2 = [id2, new Date(), 'Approved', pr2, nm2, rt2, tx2, f2.join(','), new Date(), 'owner · ' + via2, or2, rvVerified(or2, pr2), '', '', clean(b.place, 40)];
    rvSheet().appendRow(row2); return { ok: true, review: rvObj(row2), photos_saved: f2.length };
  }
  if (a === 'review_reply') { // v8: owner's public reply under a review (empty text = remove the reply)
    var rp = clean(b.reply, 1000);
    for (var j = 1; j < v.length; j++) if (String(v[j][0]) === String(b.id)) {
      rvSheet().getRange(j + 1, 13, 1, 2).setValues([[rp, rp ? new Date() : '']]);
      v[j][12] = rp; v[j][13] = rp ? new Date() : ''; return { ok: true, review: rvObj(v[j]) };
    }
    return { ok: false, error: 'not_found' };
  }
  return { ok: false, error: 'action' };
}

// ---- v8: 'Answers' tab – customer questions (wholesale / restock / messages) the owner answered.
// Shown on the website ONLY when Public = Yes, and only the short display name + question + reply (never phone, email or business details).
var QA_HEAD = ['ID', 'Created', 'Type', 'Display name', 'Question', 'Reply', 'Replied at', 'Public', 'Contact (private)', 'Product', 'From'];
function qaSheet() { var sh = tab('Answers', QA_HEAD); if (sh.getLastColumn() < QA_HEAD.length) for (var i = sh.getLastColumn(); i < QA_HEAD.length; i++) sh.getRange(1, i + 1).setValue(QA_HEAD[i]); return sh; }
function qaObj(r) { var d = r[6] instanceof Date ? r[6] : (r[1] instanceof Date ? r[1] : null); return { id: String(r[0]), type: String(r[2] || 'message'), name: String(r[3] || ''), question: String(r[4] || ''), reply: String(r[5] || ''), date: d ? d.toISOString().slice(0, 10) : '', public: /^yes$/i.test(String(r[7] || '')), product: String(r[9] || ''), from: String(r[10] || '') }; }
function answersPublic(type) {
  var v = qaSheet().getDataRange().getValues(), o = [];
  for (var r = 1; r < v.length; r++) { var q = qaObj(v[r]); if (q.id && q.public && q.reply && q.question && (!type || q.type === type)) { delete q.public; o.push(q); } }
  return o.reverse();
}
function answers(b) {
  var a = String(b.action); if (!keyOk(b.key)) return { ok: false, error: 'key' };
  var sh = qaSheet(), v = sh.getDataRange().getValues();
  if (a === 'qa_list') { var all = []; for (var r = 1; r < v.length; r++) if (v[r][0]) { var q = qaObj(v[r]); q.contact = String(v[r][8] || ''); all.push(q); } return { ok: true, answers: all.reverse() }; }
  if (a === 'qa_save') {
    var type = /^(wholesale|restock|price_drop|message|custom)$/.test(String(b.type)) ? String(b.type) : 'message';
    var row = [clean(b.name, 40), clean(b.question, 800), clean(b.reply, 1500), new Date(), b.public === true ? 'Yes' : 'No'];
    if (!row[1] || !row[2]) return { ok: false, error: 'empty' };
    var extra = [/^[a-z0-9-]{3,120}$/.test(String(b.product || '')) ? String(b.product) : '', clean(b.from, 40)];
    if (b.id) { for (var i = 1; i < v.length; i++) if (String(v[i][0]) === String(b.id)) { sh.getRange(i + 1, 4, 1, 5).setValues([row]); sh.getRange(i + 1, 3).setValue(type); sh.getRange(i + 1, 10, 1, 2).setValues([extra]); return { ok: true, id: String(b.id) }; } return { ok: false, error: 'not_found' }; }
    var id = 'Q' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMdd') + '-' + (1000 + Math.floor(Math.random() * 9000));
    sh.appendRow([id, new Date(), type].concat(row).concat([clean(b.contact, 120)]).concat(extra));
    return { ok: true, id: id };
  }
  return { ok: false, error: 'action' };
}

function doPost(e) {
  var b = {}; try { b = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (x) { return out({ ok: false, error: 'bad_json' }); }
  var a = String(b.action || b.type || '');
  if (a.indexOf('review_') === 0) { var lr = LockService.getScriptLock(); try { lr.waitLock(15000); } catch (x) { return out({ ok: false, error: 'busy' }); } try { return out(reviews(b)); } catch (err) { return out({ ok: false, error: 'server', detail: String(err).slice(0, 200) }); } finally { try { lr.releaseLock(); } catch (x) {} } }
  if (a.indexOf('qa_') === 0) { var lq = LockService.getScriptLock(); try { lq.waitLock(15000); } catch (x) { return out({ ok: false, error: 'busy' }); } try { return out(answers(b)); } catch (err) { return out({ ok: false, error: 'server', detail: String(err).slice(0, 200) }); } finally { try { lq.releaseLock(); } catch (x) {} } }
  if (a.indexOf('help_') === 0) {
    var lk = LockService.getScriptLock(); try { lk.waitLock(15000); } catch (x) { return out({ ok: false, error: 'busy' }); }
    try { return out(help(b)); } catch (err) { return out({ ok: false, error: 'server', detail: String(err).slice(0, 200) }); } finally { try { lk.releaseLock(); } catch (x) {} }
  }
  if (a === 'payment_verified') { // website server only (after Razorpay / PayPal check)
    if (!serverOk(b.secret)) return out({ ok: false, error: 'secret' });
    var rec = { ref: clean(b.ref, 30), ok: b.ok === true, method: clean(b.method, 20), id: clean(b.payment_id, 80), amount: Number(b.amount) || '', currency: clean(b.currency, 5), name: clean(b.name, 80), email: clean(b.email, 120), note: clean(b.note, 200) };
    if (!rec.ref) return out({ ok: false, error: 'no_ref' });
    addPayment(rec); if (!rec.ok) addAbandoned(b, 'payment not verified', rec.note || rec.method);
    else { var ab = book().getSheetByName('Abandoned'); if (ab && rec.email) { var av = ab.getDataRange().getValues(); for (var i = 1; i < av.length; i++) if (sameEmail(av[i][4], rec.email) && /^checkout started/.test(String(av[i][1]))) ab.getRange(i + 1, 2).setValue('paid later ✓ ' + rec.ref); } }
    return out({ ok: true });
  }
  if (a === 'abandoned') { // public: checkout started (no money involved, follow-up list only)
    if (!rateOk('ab:' + String(b.email || b.phone || '').toLowerCase(), 4)) return out({ ok: true, skipped: true });
    addAbandoned(b, clean(b.stage, 40) || 'checkout started', ''); return out({ ok: true });
  }
  if (a === 'email_log') {
    if (!keyOk(b.key)) return out({ ok: false, error: 'key' });
    var fl = findOrder(b.ref); if (!fl) return out({ ok: false, error: 'not_found' });
    var cE2 = ensureCol(fl, 'emails'), stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'd MMM HH:mm');
    var item = clean(b.status, 20) + (b.ok ? ' ✓ ' : ' ✗ ') + stamp + (b.ok ? '' : ' (' + clean(b.error, 30) + ')');
    fl.rows.forEach(function (row) { var c = fl.sh.getRange(row, cE2 + 1), prev = String(c.getValue() || ''); c.setValue((prev ? prev + ' | ' : '') + item); });
    return out({ ok: true });
  }
  if (a !== 'status') return out({ ok: false, error: 'action' });
  if (!keyOk(b.key)) return out({ ok: false, error: 'key' });
  var lock = LockService.getScriptLock(); try { lock.waitLock(15000); } catch (x) { return out({ ok: false, error: 'busy' }); }
  try {
    var ref = String(b.ref || b.ref_order || '').trim(), st = String(b.status || '').trim().slice(0, 40);
    if (!ref) return out({ ok: false, error: 'no_ref' });
    if (!st) return out({ ok: false, error: 'no_status' });
    var courier = String(b.courier || '').trim().slice(0, 60), num = String(b.tracking || '').trim().slice(0, 60);
    if (/^shipped$/i.test(st) && (!courier || !num)) return out({ ok: false, error: 'courier_tracking_required' });
    var f = findOrder(ref), made = '';
    if (!f && b.create === true) { made = addOrderLine(ref, b.order); f = findOrder(ref); }
    if (!f) { var any0 = findAnywhere(ref); return out({ ok: false, error: 'not_found', ref: ref, seen_in: any0 ? any0.tab + ' row ' + any0.row + (any0.hasStatus ? '' : ' (no Status column)') : '', sheet: book().getName(), tabs: tabsInfo() }); }
    var cS = colOf(f.hdr, 'status'), set = {}; set[cS] = st;
    if (courier || num) { set[ensureCol(f, 'courier')] = courier; set[ensureCol(f, 'tracking')] = num; set[ensureCol(f, 'trackurl')] = trackingUrl(courier, num, b.tracking_url); }
    set[ensureCol(f, 'updated')] = new Date();
    var cShip = colOf(f.hdr, 'shipcost'); if (cShip >= 0 && b.ship_cost !== undefined && String(b.ship_cost) !== '') set[cShip] = Number(b.ship_cost) || 0;
    var cNote = colOf(f.hdr, 'note'); if (cNote >= 0 && b.note) set[cNote] = String(b.note).slice(0, 300);
    var stp = STEP_COL[stepOf(st)]; if (stp) { var cT = colByName(f, stp); f.rows.forEach(function (row) { var cell = f.sh.getRange(row, cT + 1); if (!cell.getValue()) set[cT] = new Date(); }); }
    f.rows.forEach(function (row) { Object.keys(set).forEach(function (c) { f.sh.getRange(row, Number(c) + 1).setValue(set[c]); }); });
    if (/^paid$/i.test(st)) addPayment({ ref: ref, ok: true, method: 'Owner confirmed', note: 'marked Paid in dashboard' });
    SpreadsheetApp.flush();
    var o = read(f); // read back what is really in the sheet now
    return out({ ok: o.status === st, order: o, created_line: made || undefined, error: o.status === st ? undefined : 'not_saved' });
  } catch (err) { return out({ ok: false, error: 'server', detail: String(err).slice(0, 200) }); }
  finally { try { lock.releaseLock(); } catch (x) {} }
}

// =====================================================================================
// AUTO DELIVERED (v7) – every 6 hours: every Shipped order with a tracking number is checked on the website's
// live tracking (/api/track-live → 17TRACK). Delivered there → status Delivered here (same code as the dashboard)
// and the "delivered – please review" email goes ONCE (the website checks the Customer emails log).
// Couriers 17TRACK does not know stay In Transit → the owner taps "✅ Delivered" in the dashboard.
// One-time setup: in the editor choose setupAutoDelivered → ▶ Run → Allow.
// =====================================================================================
var SITE = 'https://bahekurtiz.com';
function setupAutoDelivered() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'autoDelivered') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('autoDelivered').timeBased().everyHours(6).create();
  return 'ok – autoDelivered runs every 6 hours';
}
function autoDelivered() {
  var key = String(props().getProperty('OWNER_KEY') || ''); if (!key) return 'no OWNER_KEY';
  var sheets = book().getSheets(), seen = {}, done = [], checked = 0;
  for (var s = 0; s < sheets.length && checked < 40; s++) {
    if (!/order/i.test(sheets[s].getName())) continue;
    var v = sheets[s].getDataRange().getValues(); if (v.length < 2) continue; var h = v[0].map(norm);
    var cR = colOf(h, 'ref'), cS = colOf(h, 'status'), cT = colOf(h, 'tracking'); if (cR < 0 || cS < 0 || cT < 0) continue;
    for (var r = 1; r < v.length && checked < 40; r++) {
      var ref = String(v[r][cR]).trim(), num = String(v[r][cT]).replace(/\s+/g, '').toUpperCase();
      if (!ref || seen[normRef(ref)] || stepOf(v[r][cS]) !== 'Shipped' || !/^[A-Z0-9-]{5,40}$/.test(num)) continue;
      seen[normRef(ref)] = 1; checked++;
      var t = {}; try { t = JSON.parse(UrlFetchApp.fetch(SITE + '/api/track-live?num=' + encodeURIComponent(num), { muteHttpExceptions: true }).getContentText()); } catch (x) { continue; }
      if (!t.ok || !/^delivered$/i.test(String(t.status || ''))) continue;
      var res = JSON.parse(doPost({ postData: { contents: JSON.stringify({ action: 'status', key: key, ref: ref, status: 'Delivered', note: 'Delivered (courier tracking, auto)' }) } }).getContent());
      if (!res.ok) continue;
      try { UrlFetchApp.fetch(SITE + '/api/order-status-email', { method: 'post', contentType: 'application/json', payload: JSON.stringify({ ref: ref, key: key }), muteHttpExceptions: true }); } catch (x) {}
      done.push(ref);
    }
  }
  return 'checked ' + checked + ', delivered ' + done.length + (done.length ? ': ' + done.join(', ') : '');
}
