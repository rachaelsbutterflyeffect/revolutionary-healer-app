/* In-browser stand-in for /api/my-revolution. Saves drafts and the confirmed Revolution in localStorage on this device.
   Live app (MYREV_LIVE): no example insights, no canned reply, the real /api/activity tracker, and it never clears the sign-in. */
(function (win) {
  "use strict";
  var EMAILS = { existing: "mock-existing@example.com", new: "mock-new@example.com" };
  var EXAMPLE_INSIGHTS = [
    { text: "Example from a Gap Scan: The Guardian, with money as the focus.", themes: ["money", "worth"] },
    { text: "Example from a past chat: talking about raising prices.", themes: ["money", "worth"] },
    { text: "Example from a past conversation: feeling drained after client calls.", themes: ["drained", "boundaries"] }
  ];

  function todayToronto() {
    return new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
  }
  function addDays(iso, n) {
    var p = String(iso).split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2], 12));
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function recKey(email) { return "mr_mock_rec_" + String(email || "").toLowerCase(); }
  function getRec(email) {
    try { return JSON.parse(win.localStorage.getItem(recKey(email)) || "null"); } catch (e) { return null; }
  }
  function setRec(email, rec) {
    try { win.localStorage.setItem(recKey(email), JSON.stringify(rec)); } catch (e) {}
  }
  function view(meta) {
    if (!meta) return null;
    var out = { status: meta.status, entry: meta.entry || "", state: meta.state || {}, consent: meta.consent || null, updatedAt: meta.updatedAt || "" };
    if (meta.status === "confirmed") {
      out.revolution = meta.revolution || null;
      out.startDate = meta.startDate;
      out.targetDate = meta.targetDate;
      out.customDate = !!meta.customDate;
      out.confirmedAt = meta.confirmedAt;
    } else {
      var st = meta.state || {};
      out.suggestedTargetDate = st.customDate && st.targetDate ? st.targetDate : addDays(todayToronto(), 90);
      out.today = todayToronto();
    }
    return out;
  }
  function json(data, status) {
    return Promise.resolve(new Response(JSON.stringify(data), { status: status || 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } }));
  }
  function bodyOf(init, input) {
    var raw = (init && init.body) || (input && input.body) || "";
    if (!raw) return {};
    try { return typeof raw === "string" ? JSON.parse(raw) : raw; } catch (e) { return {}; }
  }
  function handle(url, init, input) {
    var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
    var u = new URL(url, win.location.href);
    if (method === "GET") {
      var email = u.searchParams.get("email") || "";
      var rec = getRec(email);
      var entry = email.indexOf("existing") >= 0 ? "existing" : "new";
      return json({ ok: true, entry: entry, hasHistory: entry === "existing", record: view(rec) });
    }
    var b = bodyOf(init, input);
    var email = b.email || "";
    var rec = getRec(email);
    var now = new Date().toISOString();
    var action = b.action;
    if (action === "save") {
      if (rec && rec.status === "confirmed") return json({ error: "Your Revolution is already confirmed." }, 409);
      rec = Object.assign({}, rec || {}, { status: "draft", entry: b.entry, state: b.state, consent: b.consent, updatedAt: now });
      setRec(email, rec);
      return json({ ok: true });
    }
    if (action === "insights") {
      if (b.consent !== true) return json({ error: "Permission is needed first." }, 400);
      if (win.MYREV_LIVE) return json({ ok: true, category: null, goal: null, insights: [] });
      return json({ ok: true, category: "money-receiving", goal: "Raise my prices and feel calm about it", insights: EXAMPLE_INSIGHTS });
    }
    if (action === "adapt") {
      if (win.MYREV_LIVE) return json({ ok: true, themes: [], ack: "", followUp: null, source: "local" });
      var follow = b.wantFollowUp ? { prompt: "What drains you most after a client call?", options: ["Holding their emotions", "Saying yes to more time", "Undercharging", "Not resting after"] } : null;
      return json({ ok: true, themes: ["drained", "money", "worth"], ack: "You want calm, steady energy and to be paid what you’re worth.", followUp: follow, source: "mock" });
    }
    if (action === "synthesize") return json({ ok: true, draft: null });
    if (action === "confirm") {
      if (rec && rec.status === "confirmed") return json({ ok: true, duplicate: true, record: view(rec) });
      var rv = b.revolution || {};
      var td = rv.targetDate || addDays(todayToronto(), 90);
      rec = Object.assign({}, rec || {}, { status: "confirmed", entry: b.entry || (rec && rec.entry) || "new", revolution: rv, startDate: todayToronto(), targetDate: td, customDate: !!rv.customDate, confirmedAt: now, updatedAt: now });
      setRec(email, rec);
      return json({ ok: true, duplicate: false, record: view(rec) });
    }
    if (action === "update") {
      if (!rec || rec.status !== "confirmed") return json({ error: "Nothing to update yet." }, 404);
      rec.revolution = Object.assign({}, rec.revolution || {}, b.revolution || {});
      if (b.revolution && b.revolution.customDate && b.revolution.targetDate) rec.targetDate = b.revolution.targetDate;
      rec.updatedAt = now;
      setRec(email, rec);
      return json({ ok: true, record: view(rec) });
    }
    return json({ error: "Unknown action." }, 400);
  }

  var orig = win.fetch.bind(win);
  win.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (!win.MYREV_LIVE && url.indexOf("/api/activity") >= 0) return json({ ok: true });
    if (url.indexOf("/api/my-revolution") >= 0) return handle(url, init || {}, input);
    return orig(input, init);
  };

  if (!win.MYREV_LIVE || !win.rhActivity) win.rhActivity = { myRevolution: function () { return Promise.resolve(); } };
  win.MR_MOCK = {
    EMAILS: EMAILS,
    recKey: recKey,
    getRec: getRec,
    hasProgress: function (path) {
      var email = EMAILS[path];
      if (!email) return "";
      var rec = getRec(email);
      if (rec && rec.status === "confirmed") return "confirmed";
      try {
        var local = JSON.parse(win.localStorage.getItem("rh_myrev_" + email) || "null");
        if (local && local.state && local.state.answers && Object.keys(local.state.answers).length) return "draft";
      } catch (e) {}
      if (rec && rec.status === "draft" && rec.state && rec.state.answers && Object.keys(rec.state.answers).length) return "draft";
      return "";
    },
    reset: function () {
      var keys = [];
      for (var i = 0; i < win.localStorage.length; i++) {
        var k = win.localStorage.key(i);
        if (k && (k.indexOf("mr_mock_") === 0 || k.indexOf("rh_myrev_") === 0 || (!win.MYREV_LIVE && (k === "rh_member_email" || k === "rh_member_login_at")))) keys.push(k);
      }
      keys.forEach(function (k) { win.localStorage.removeItem(k); });
    }
  };
})(window);
