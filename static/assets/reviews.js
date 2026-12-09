/* Bahe Kurtiz – customer reviews on product pages.
   Sends a review to /api/reviews (it waits as "pending" until the owner approves it in the dashboard)
   and shows approved reviews that arrived after the page was built. */
(function () {
  var form = document.querySelector("[data-rv-form]"); if (!form) return;
  var wrap = form.closest("section"); if (wrap) wrap.hidden = true; // shown only after the server confirms reviews can be saved
  var slug = form.getAttribute("data-product"), msg = form.querySelector("[data-rv-msg]"), opened = Date.now();
  // link from the "delivered – please review" email / Track page: ?order=BK… fills the order number and opens the form
  var oq = ""; try { oq = (new URLSearchParams(location.search).get("order") || "").replace(/[^A-Za-z0-9#-]/g, "").slice(0, 30); } catch (x) {}
  if (oq && form.order) { form.order.value = oq; var dt = form.closest("details"); if (dt) dt.open = true; }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var replyHtml = function (r) { return r.reply ? '<div class="rv-reply"><b>Reply from Bahe Kurtiz</b>' + (r.reply_date ? ' <span class="muted small">· ' + esc(r.reply_date) + "</span>" : "") + "<p>" + esc(r.reply).replace(/\n/g, "<br>") + "</p></div>" : ""; };
  var full = function (x) { return /drive\.google\.com\/thumbnail/.test(x) ? x.replace(/sz=w\d+$/, "sz=w1600") : x; };
  var thumb = function (x) { return /drive\.google\.com\/thumbnail/.test(x) ? x.replace(/sz=w\d+$/, "sz=w300") : x; };
  var pics = function (r) { var l = (r.photos && r.photos.length ? r.photos : r.photo ? [r.photo] : []).slice(0, 5); return l.length ? '<div class="rv-pics" role="group" aria-label="Photos from ' + esc(r.name) + '">' + l.map(function (x, i) { return '<a class="rv-pic" href="' + esc(full(x)) + '" data-rv-full target="_blank" rel="noopener"><img src="' + esc(thumb(x)) + '" alt="Customer photo ' + (i + 1) + " of " + l.length + " from " + esc(r.name) + '" width="76" height="96" loading="lazy" decoding="async"></a>'; }).join("") + "</div>" : ""; };
  var stars = function (n) { var s = ""; for (var i = 1; i <= 5; i++) s += i <= n ? "★" : "☆"; return '<span class="stars" aria-label="' + n + ' out of 5 stars">' + s + "</span>"; };

  // newly approved reviews (not yet in the built page)
  fetch("/api/reviews?product=" + encodeURIComponent(slug)).then(function (r) { return r.json(); }).then(function (d) {
    if (d && d.ok && wrap) { wrap.hidden = false; if (oq) setTimeout(function () { wrap.scrollIntoView({ block: "start" }); }, 50); } // storage works → the form appears
    if (!d || !d.ok || !d.reviews || !d.reviews.length) return;
    var box = document.querySelector(".pdp-revs > div");
    if (!box) { var det = document.createElement("details"); det.className = "pdp-revs"; det.id = "reviews"; det.open = true; det.innerHTML = "<summary>Reviews for this style</summary><div></div>"; (document.querySelector(".pdp-qa") || form.closest("section")).before(det); box = det.querySelector("div"); }
    // owner replied after the page was built → add / update the reply under that review
    d.reviews.forEach(function (r) { var q = document.querySelector('[data-rv-id="' + r.id + '"]'); if (!q) return; var old = q.querySelector(".rv-reply"); if (old) old.remove(); if (r.reply) q.insertAdjacentHTML("beforeend", replyHtml(r)); });
    var fresh = d.reviews.filter(function (r) { return !document.querySelector('[data-rv-id="' + r.id + '"]'); });
    if (!fresh.length) return;
    var note = box.querySelector(".rev-note"); if (note) note.remove();
    box.insertAdjacentHTML("afterbegin", fresh.map(function (r) {
      return '<blockquote class="pdp-rev" data-rv-id="' + esc(r.id) + '">' + stars(r.rating) + "<p>" + esc(r.text) + "</p>" + pics(r) + "<cite>" + esc(r.name) + (r.place ? " · " + esc(r.place) : "") + (r.date ? " · " + esc(r.date) : "") + (r.verified ? ' · <span class="rv-ver">✓ Verified Buyer</span>' : "") + (r.via ? ' · <span class="muted">shared with us via ' + esc(r.via) + "</span>" : "") + "</cite>" + replyHtml(r) + "</blockquote>";
    }).join(""));
  }).catch(function () {});

  // photos: 1–5, any phone photo (JPG / PNG / HEIC) → small JPEG in the browser (rv-photo.js) as soon as they are picked
  var MAXP = 5, PICS = [], busy = 0, inp = form.querySelector("[data-rv-files]"), prev = form.querySelector("[data-rv-prev]"), pmsg = form.querySelector("[data-rv-pmsg]");
  var PERR = { heic: "This HEIC photo could not be opened here – please choose it again as a JPG, or send a screenshot of it.", big: "This photo is too large (max 40 MB).", type: "Please choose a photo (JPG, PNG or HEIC).", decode: "This photo could not be opened – please try another one." };
  var drawPrev = function () {
    if (!prev) return;
    prev.innerHTML = PICS.map(function (d, i) { return '<span class="rv-prev-i"><img src="' + d + '" alt="Your photo ' + (i + 1) + '" width="72" height="90"><button type="button" data-rv-del="' + i + '" aria-label="Remove photo ' + (i + 1) + '">×</button></span>'; }).join("") + (busy ? '<span class="rv-prev-i rv-prev-busy" aria-label="Preparing photo">…</span>' : "");
    if (inp) inp.disabled = PICS.length + busy >= MAXP;
  };
  if (prev) prev.addEventListener("click", function (e) { var b = e.target.closest("[data-rv-del]"); if (!b) return; PICS.splice(Number(b.getAttribute("data-rv-del")), 1); if (pmsg) pmsg.textContent = PICS.length ? PICS.length + " of " + MAXP + " photos" : ""; drawPrev(); });
  if (inp) inp.addEventListener("change", function () {
    var files = Array.prototype.slice.call(inp.files || []), room = MAXP - PICS.length - busy, errs = [];
    if (files.length > room) errs.push("Only " + MAXP + " photos per review – the first " + Math.max(0, room) + " were added.");
    files = files.slice(0, Math.max(0, room)); inp.value = "";
    if (!files.length) { if (pmsg) pmsg.textContent = errs.join(" "); return; }
    if (!window.bkRvPhoto) { if (pmsg) pmsg.textContent = "Photos could not be loaded – please refresh the page."; return; }
    busy += files.length; drawPrev(); if (pmsg) pmsg.textContent = "Preparing your photos…";
    files.reduce(function (p, f) { return p.then(function () { return window.bkRvPhoto(f).then(function (r) { busy--; if (r.ok && PICS.length < MAXP) PICS.push(r.data); else if (!r.ok) errs.push(PERR[r.error] || PERR.decode); drawPrev(); }); }); }, Promise.resolve())
      .then(function () { if (pmsg) pmsg.textContent = (PICS.length ? PICS.length + " of " + MAXP + " photos ✓ " : "") + errs.filter(function (x, i, a) { return a.indexOf(x) === i; }).join(" "); });
  });
  var ERR = { name: "Please write your name.", rating: "Please choose 1 to 5 stars.", text: "Please write at least a few words (10+ letters).", links: "Please remove links from your review.", too_many: "Thank you! We already received reviews from you – please try again later.", too_fast: "Please take a moment to write your review.", product: "This product could not be found.", no_storage: "Reviews are not available right now – please message us on WhatsApp." };
  form.addEventListener("submit", function (e) {
    e.preventDefault(); var f = form, btn = f.querySelector("button[type=submit]");
    var rating = (f.querySelector("input[name=rating]:checked") || {}).value, name = f.name.value.trim(), text = f.text.value.trim();
    if (busy) { msg.textContent = "Please wait – your photos are still being prepared."; return; }
    if (!rating) { msg.textContent = ERR.rating; return; } if (name.length < 2) { msg.textContent = ERR.name; return; } if (text.length < 10) { msg.textContent = ERR.text; return; }
    btn.disabled = true; msg.textContent = "Sending…";
    msg.textContent = PICS.length ? "Sending your review and " + PICS.length + " photo" + (PICS.length > 1 ? "s" : "") + "…" : "Sending…";
    Promise.resolve().then(function () {
      return fetch("/api/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "submit", product: slug, name: name, rating: Number(rating), text: text, photo: PICS[0] || "", photos: PICS.slice(0, MAXP), website: f.website.value, order: f.order ? f.order.value.trim() : "", place: f.place ? f.place.value.trim() : "", t: Date.now() - opened }) });
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) { f.reset(); var n = PICS.length; PICS = []; drawPrev(); if (pmsg) pmsg.textContent = ""; btn.disabled = false; msg.textContent = "Thank you! Your review" + (n ? " and " + n + " photo" + (n > 1 ? "s" : "") + " were" : " was") + " sent – it will appear here after we check it."; }
      else { msg.textContent = ERR[d && d.error] || "Sorry, the review could not be sent. Please try again."; btn.disabled = false; }
    }).catch(function () { msg.textContent = "Sorry, the review could not be sent. Please check your internet and try again."; btn.disabled = false; });
  });
})();
