// Fast Time! backup and restore, in the browser. Must match the watch's
// FastBackup.mc exactly:
//
//   key  = SHA-256("fasttime-v1|" + code)[0..15]      (AES-128-CBC, PKCS#7)
//   up   = hex(SHA-256("fasttime-up|" + code))[0..23]  watch -> phone (backup)
//   down = hex(SHA-256("fasttime-id|" + code))[0..23]  phone -> watch (restore)
//   mac  = hex(SHA-256("fasttime-mac|" + code + "|" + body))[0..15]
//   plaintext = body RS "#" US mac,  body = "fast1" export (FastStats.pack)
//
// The relay only ever sees ciphertext. The backup is kept in this browser
// (localStorage) and can be saved as a file; nothing else leaves the phone.
(function (root) {
  "use strict";

  var RELAY = "/api/fasttime/relay/";
  var STORE_KEY = "fasttime-backup";
  var US = "\u001F";
  var RS = "\u001E";
  var ALPHABET = "ABCDEFGHJKMNPQRSTVWXYZ23456789";

  var cryptoApi = (root.crypto && root.crypto.subtle) ? root.crypto : null;
  var enc = new TextEncoder();
  var dec = new TextDecoder("utf-8", { fatal: true });

  function sha256(text) {
    return cryptoApi.subtle.digest("SHA-256", enc.encode(text)).then(function (buf) {
      return new Uint8Array(buf);
    });
  }

  function hex(bytes) {
    var out = "";
    for (var i = 0; i < bytes.length; i++) {
      out += (bytes[i] < 16 ? "0" : "") + bytes[i].toString(16);
    }
    return out;
  }

  function b64(bytes) {
    var s = "";
    for (var i = 0; i < bytes.length; i++) { s += String.fromCharCode(bytes[i]); }
    return btoa(s);
  }

  function unb64(s) {
    var bin = atob(s);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) { out[i] = bin.charCodeAt(i); }
    return out;
  }

  //! "ab12 cd34 ef56" or pasted with dashes: back to the 12 letters.
  function normalizeCode(raw) {
    var s = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (s.length !== 12) { return null; }
    for (var i = 0; i < s.length; i++) {
      if (ALPHABET.indexOf(s[i]) < 0) { return null; }
    }
    return s;
  }

  function upId(code) {
    return sha256("fasttime-up|" + code).then(function (h) { return hex(h).slice(0, 24); });
  }

  function downId(code) {
    return sha256("fasttime-id|" + code).then(function (h) { return hex(h).slice(0, 24); });
  }

  function mac(code, body) {
    return sha256("fasttime-mac|" + code + "|" + body).then(function (h) { return hex(h).slice(0, 16); });
  }

  function aesKey(code) {
    return sha256("fasttime-v1|" + code).then(function (h) {
      return cryptoApi.subtle.importKey("raw", h.slice(0, 16), { name: "AES-CBC" }, false, ["encrypt", "decrypt"]);
    });
  }

  //! {iv, ct} for body (WebCrypto adds the PKCS#7 padding). iv: 16 random
  //! bytes, fixed only in the test.
  function seal(code, body, iv) {
    iv = iv || cryptoApi.getRandomValues(new Uint8Array(16));
    return mac(code, body).then(function (m) {
      var plain = body + RS + "#" + US + m;
      return aesKey(code).then(function (key) {
        return cryptoApi.subtle.encrypt({ name: "AES-CBC", iv: iv }, key, enc.encode(plain));
      });
    }).then(function (ct) {
      return { iv: b64(iv), ct: b64(new Uint8Array(ct)) };
    });
  }

  //! The verified "fast1" body, or throws "code" (wrong code or tampered)
  //! or "newer" (a format from a newer watch).
  function open(code, parcel) {
    return aesKey(code).then(function (key) {
      return cryptoApi.subtle.decrypt({ name: "AES-CBC", iv: unb64(parcel.iv) }, key, unb64(parcel.ct));
    }).then(function (pt) {
      var text = dec.decode(new Uint8Array(pt));
      var cut = text.indexOf(RS + "#" + US);
      if (cut < 0) { throw new Error("code"); }
      var body = text.slice(0, cut);
      return mac(code, body).then(function (m) {
        if (m !== text.slice(cut + 3)) { throw new Error("code"); }
        if (body.indexOf("fast1" + US) !== 0) {
          throw new Error(body.indexOf("fast") === 0 ? "newer" : "code");
        }
        return body;
      });
    }, function () {
      // Bad padding: the classic sign of a wrong code.
      throw new Error("code");
    });
  }

  //! The "fast1" body as {goalMin, base, fasts: [{start, end, goalMin, endDay}]},
  //! newest first, or null when it is not one.
  function parse(body) {
    var recs = body.split(RS);
    var head = recs[0].split(US);
    if (head.length !== 5 || head[0] !== "fast1" || head[1] !== "1") { return null; }
    var n = parseInt(head[2], 10);
    var base = head[4].split(",").map(function (v) { return parseInt(v, 10); });
    if (isNaN(n) || base.length !== 7 || recs.length !== n + 1) { return null; }
    var fasts = [];
    for (var i = 1; i <= n; i++) {
      var f = recs[i].split(US).map(function (v) { return parseInt(v, 10); });
      if (f.length !== 4 || f.some(isNaN)) { return null; }
      fasts.push({ start: f[0], end: f[0] + f[1] * 60, goalMin: f[2], endDay: f[3] });
    }
    return { goalMin: parseInt(head[3], 10), base: base, fasts: fasts };
  }

  //! The body for a parsed backup (the inverse of parse).
  function pack(b) {
    var out = ["fast1", "1", String(b.fasts.length), String(b.goalMin), b.base.join(",")].join(US);
    b.fasts.forEach(function (f) {
      out += RS + [f.start, Math.round((f.end - f.start) / 60), f.goalMin, f.endDay].join(US);
    });
    return out;
  }

  //! Two backups as one: every fast either has, by start time, newest first.
  //! Mirrors the watch's FastStats.merge (without the 120-fast cap: the page
  //! keeps everything; the watch trims when it restores).
  function merge(a, b) {
    if (!a) { return b; }
    var seen = {};
    var fasts = [];
    a.fasts.concat(b.fasts).forEach(function (f) {
      if (!seen[f.start]) { seen[f.start] = true; fasts.push(f); }
    });
    fasts.sort(function (x, y) { return y.start - x.start; });
    var base = a.base[0] > 0 ? a.base : b.base;
    return { goalMin: b.goalMin || a.goalMin, base: base, fasts: fasts };
  }

  function relay(method, id, body) {
    var opts = { method: method, headers: {} };
    if (body) {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
    return fetch(RELAY + id, opts);
  }

  function loadSaved() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      return raw ? parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function save(backup) {
    try { localStorage.setItem(STORE_KEY, pack(backup)); } catch (e) { /* private mode */ }
  }

  root.FastBackup = {
    normalizeCode: normalizeCode, upId: upId, downId: downId, mac: mac,
    seal: seal, open: open, parse: parse, pack: pack, merge: merge,
    relay: relay, loadSaved: loadSaved, save: save
  };
})(typeof window !== "undefined" ? window : globalThis);
