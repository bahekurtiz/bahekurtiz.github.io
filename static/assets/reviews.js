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
      return '<blockquote class="pdp-rev" data-rv-id="' + esc(r.id) + '">' + stars(r.rating) + "<p>" + esc(r.text) + "</p>" + (r.photo ? '<img class="rev-photo" src="' + esc(r.photo) + '" alt="Customer photo from ' + esc(r.name) + '" width="160" height="200" loading="lazy">' : "") + "<cite>" + esc(r.name) + (r.place ? " · " + esc(r.place) : "") + (r.date ? " · " + esc(r.date) : "") + (r.verified ? ' · <span class="rv-ver">✓ Verified Buyer</span>' : "") + "</cite>" + replyHtml(r) + "</blockquote>";
    }).join(""));
  }).catch(function () {});

  // photo → small JPEG in the browser (max 1200 px), so uploads stay light
  var shrink = function (file) {
    return new Promise(function (ok) {
      if (!file) return ok("");
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 15e6) return ok("");
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () { var k = Math.min(1, 1200 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); var q = 0.82, d = c.toDataURL("image/jpeg", q); while (d.length > 1100000 && q > 0.4) { q -= 0.1; d = c.toDataURL("image/jpeg", q); } ok(d.length <= 1200000 ? d : ""); };
      img.onerror = function () { ok(""); }; img.src = url;
    });
  };
  var ERR = { name: "Please write your name.", rating: "Please choose 1 to 5 stars.", text: "Please write at least a few words (10+ letters).", links: "Please remove links from your review.", too_many: "Thank you! We already received reviews from you – please try again later.", too_fast: "Please take a moment to write your review.", product: "This product could not be found.", no_storage: "Reviews are not available right now – please message us on WhatsApp." };
  form.addEventListener("submit", function (e) {
    e.preventDefault(); var f = form, btn = f.querySelector("button[type=submit]");
    var rating = (f.querySelector("input[name=rating]:checked") || {}).value, name = f.name.value.trim(), text = f.text.value.trim();
    if (!rating) { msg.textContent = ERR.rating; return; } if (name.length < 2) { msg.textContent = ERR.name; return; } if (text.length < 10) { msg.textContent = ERR.text; return; }
    btn.disabled = true; msg.textContent = "Sending…";
    shrink(f.photo.files && f.photo.files[0]).then(function (photo) {
      return fetch("/api/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "submit", product: slug, name: name, rating: Number(rating), text: text, photo: photo, website: f.website.value, order: f.order ? f.order.value.trim() : "", place: f.place ? f.place.value.trim() : "", t: Date.now() - opened }) });
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) { f.reset(); msg.textContent = "Thank you! Your review was sent – it will appear here after we check it."; }
      else { msg.textContent = ERR[d && d.error] || "Sorry, the review could not be sent. Please try again."; btn.disabled = false; }
    }).catch(function () { msg.textContent = "Sorry, the review could not be sent. Please check your internet and try again."; btn.disabled = false; });
  });
})();
