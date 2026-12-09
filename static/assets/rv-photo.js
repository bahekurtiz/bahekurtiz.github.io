/* Bahe Kurtiz – review photos: any phone photo (JPG / PNG / WEBP / HEIC) → a small JPEG in the browser before upload.
   window.bkRvPhoto(file) → Promise<{ ok: true, data: "data:image/jpeg;base64,…" } | { ok: false, error }>
   HEIC (iPhone): Safari reads it itself; other browsers load /assets/vendor/heic2any.min.js only when a HEIC photo is picked. */
(function () {
  if (window.bkRvPhoto) return;
  var MAX_SIDE = 1600, MAX_LEN = 600000; // ~450 KB JPEG – sharp on a phone, light to send
  var isHeic = function (f) { return /heic|heif/i.test(f.type || "") || /\.(heic|heif)$/i.test(f.name || ""); };
  var heicLib = null;
  var loadHeic = function () {
    if (window.heic2any) return Promise.resolve(window.heic2any);
    if (heicLib) return heicLib;
    heicLib = new Promise(function (ok, no) {
      var src = (document.querySelector('script[src*="rv-photo.js"]') || {}).src || "/assets/rv-photo.js";
      var s = document.createElement("script"); s.src = src.replace(/rv-photo\.js.*$/, "vendor/heic2any.min.js"); s.async = true;
      s.onload = function () { window.heic2any ? ok(window.heic2any) : no(new Error("heic")); }; s.onerror = function () { heicLib = null; no(new Error("heic")); };
      document.head.appendChild(s);
    });
    return heicLib;
  };
  var decode = function (blob) { // → an <img> (keeps the phone's EXIF rotation in every current browser)
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(blob), img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); img.naturalWidth ? ok(img) : no(new Error("decode")); };
      img.onerror = function () { URL.revokeObjectURL(url); no(new Error("decode")); };
      img.src = url;
    });
  };
  var toJpeg = function (img) {
    var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, MAX_SIDE / Math.max(w, h)), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); // white behind see-through PNGs
    var q = 0.82, d = c.toDataURL("image/jpeg", q);
    while (d.length > MAX_LEN && q > 0.45) { q -= 0.08; d = c.toDataURL("image/jpeg", q); }
    if (d.length > MAX_LEN) { c.width = Math.round(c.width * 0.7); c.height = Math.round(c.height * 0.7); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); d = c.toDataURL("image/jpeg", 0.75); }
    return d.length <= MAX_LEN * 1.6 && /^data:image\/jpeg;base64,/.test(d) ? d : "";
  };
  window.bkRvPhoto = function (file) {
    if (!file) return Promise.resolve({ ok: false, error: "none" });
    if (file.size > 40e6) return Promise.resolve({ ok: false, error: "big" });
    if (!/^image\//i.test(file.type || "") && !isHeic(file)) return Promise.resolve({ ok: false, error: "type" });
    return decode(file).catch(function () {
      if (!isHeic(file)) throw new Error("decode");
      return loadHeic().then(function (h) { return h({ blob: file, toType: "image/jpeg", quality: 0.9 }); }).then(function (b) { return decode(Array.isArray(b) ? b[0] : b); });
    }).then(function (img) { var d = toJpeg(img); return d ? { ok: true, data: d } : { ok: false, error: "decode" }; })
      .catch(function () { return { ok: false, error: isHeic(file) ? "heic" : "decode" }; });
  };
})();
