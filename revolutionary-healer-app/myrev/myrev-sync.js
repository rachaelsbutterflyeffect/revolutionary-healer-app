/* My Revolution, saved on the server (Dec 14 2026). Loaded on every /myrev/ page right after myrev-live.js, before anything reads the saved data.
   - Keeps a copy of this member's My Revolution (results, check-ins, progress) at /api/my-revolution, so it is not lost with the phone or browser.
   - A phone with nothing saved yet gets the member's copy back before the page is drawn (one quick request, only when nothing is saved here).
   - Changes are sent a few seconds after they happen, and when the page closes. Silent: a failed save never shows anything or stops the page.
   - Only for the signed-in member: the server checks the session, and nothing is sent if this browser's data belongs to another email. */
(function (win, doc) {
  "use strict";
  var LIVE = win.MYREV_LIVE;
  if (!LIVE || !LIVE.email) return;
  var ls; try { ls = win.localStorage; } catch (e) { return; }
  var lc = String(LIVE.email).trim().toLowerCase();
  var URL_ = "/api/my-revolution";
  var MAP = { "@rec": "mr_mock_rec_" + lc, "@draft": "rh_myrev_" + lc, "@tour": "mm_tour_" + lc };
  var PLAIN = ["mm_app_results", "mm_first_name", "rh90_state", "rh90_events", "rh90_ci", "mm_drip", "mm_daily_logs", "mm_daily_plan",
    "mm_chat_signal", "mm_open_days", "mm_rev_history", "mm_prev_rec", "mm_addphone", "mm_demo_act_done"];
  var OWNER = "mm_sync_owner", HASH = "mm_sync_hash", AT = "mm_sync_at", CHECKED = "mm_sync_checked_" + lc;
  var nativeFetch = win.fetch ? win.fetch.bind(win) : null; // captured before mock-api.js wraps fetch
  var proto = win.Storage && win.Storage.prototype;
  var origSet = proto && proto.setItem, origRemove = proto && proto.removeItem;
  var quiet = false, timer = 0, sending = false, again = false;

  function storageKey(k) { return MAP[k] || k; }
  function all() { var out = []; for (var k in MAP) out.push(k); return out.concat(PLAIN); }
  function get(k) { try { return ls.getItem(storageKey(k)); } catch (e) { return null; } }
  function snapshot() {
    var keys = {}, n = 0;
    all().forEach(function (k) { var v = get(k); if (typeof v === "string" && v) { keys[k] = v; n++; } });
    return n ? keys : null;
  }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h >>> 0) + ":" + s.length; }
  function setQuiet(k, v) { quiet = true; try { if (v == null) ls.removeItem(k); else ls.setItem(k, v); } catch (e) {} quiet = false; }
  // This browser's data is this member's when it was saved for this email, or (before the first save) her own per-email record is here.
  function mine() {
    var o = null; try { o = ls.getItem(OWNER); } catch (e) {}
    if (o) return o === lc;
    return !!(get("@rec") || get("@draft"));
  }

  function restore(keys, at) {
    PLAIN.forEach(function (k) { setQuiet(k, null); }); // drop another account's leftovers on a shared phone
    for (var k in keys) if (Object.prototype.hasOwnProperty.call(keys, k) && all().indexOf(k) >= 0 && typeof keys[k] === "string") setQuiet(storageKey(k), keys[k]);
    setQuiet(OWNER, lc);
    var snap = snapshot();
    if (snap) setQuiet(HASH, hash(JSON.stringify(snap)));
    if (at) setQuiet(AT, String(at));
  }

  function send(final) {
    if (!nativeFetch) return;
    if (!mine()) return;
    var snap = snapshot(); if (!snap) return;
    var body = JSON.stringify({ forEmail: lc, keys: snap });
    var h = hash(JSON.stringify(snap));
    var last = null; try { last = ls.getItem(HASH); } catch (e) {}
    if (h === last) return;
    if (sending && !final) { again = true; return; }
    sending = true;
    var opts = { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: body };
    if (final && body.length < 60000) opts.keepalive = true;
    try {
      nativeFetch(URL_, opts).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (d && d.ok) { setQuiet(OWNER, lc); setQuiet(HASH, h); if (d.updatedAt) setQuiet(AT, d.updatedAt); }
      }).catch(function () {}).then(function () { sending = false; if (again) { again = false; schedule(); } });
    } catch (e) { sending = false; }
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(function () { send(false); }, 3000); }

  // Notice changes to the My Revolution keys (answers, confirm, check-ins, drip, progress) wherever the pages save them.
  var watched = {}; all().forEach(function (k) { watched[storageKey(k)] = 1; });
  if (proto && origSet && origRemove) {
    try {
      proto.setItem = function (k, v) { var r = origSet.apply(this, arguments); try { if (!quiet && this === ls && watched[k]) schedule(); } catch (e) {} return r; };
      proto.removeItem = function (k) { var r = origRemove.apply(this, arguments); try { if (!quiet && this === ls && watched[k]) schedule(); } catch (e) {} return r; };
    } catch (e) {}
  }
  win.addEventListener("pagehide", function () { clearTimeout(timer); send(true); });
  doc.addEventListener("visibilitychange", function () { if (doc.visibilityState === "hidden") { clearTimeout(timer); send(true); } });

  // On open: nothing of hers saved here yet -> bring her copy back before the page is drawn (one short request per tab).
  var checked = false; try { checked = win.sessionStorage.getItem(CHECKED) === "1"; } catch (e) {}
  if (!get("@rec") && !checked) {
    try { win.sessionStorage.setItem(CHECKED, "1"); } catch (e) {}
    try {
      var x = new win.XMLHttpRequest();
      x.open("GET", URL_, false); // sync on purpose, once: the dashboard reads the saved data as soon as its script runs
      x.send(null);
      if (x.status === 200) {
        var d = JSON.parse(x.responseText || "null");
        if (d && d.ok && d.email === lc && d.keys && (d.keys["@rec"] || !snapshot())) restore(d.keys, d.updatedAt);
      }
    } catch (e) {}
    setTimeout(function () { send(false); }, 1500); // a draft started here before this update
  } else if (!checked) {
    // She has data here. Once per tab: if the server copy is newer and nothing here is waiting to be sent, keep the newer copy for next time.
    try { win.sessionStorage.setItem(CHECKED, "1"); } catch (e) {}
    if (nativeFetch) {
      try {
        nativeFetch(URL_, { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
          if (!d || !d.ok || d.email !== lc) return;
          var snap = snapshot(), localAt = null, last = null;
          try { localAt = ls.getItem(AT); last = ls.getItem(HASH); } catch (e) {}
          var pending = !snap || hash(JSON.stringify(snap)) !== last;
          if (d.keys && d.updatedAt && localAt && d.updatedAt > localAt && !pending) restore(d.keys, d.updatedAt);
          else send(false); // first save for members who finished before this, and anything not sent yet
        }).catch(function () {});
      } catch (e) {}
    }
  }
  // Already checked this tab: send anything waiting.
  if (checked) setTimeout(function () { send(false); }, 1500);
})(window, document);
