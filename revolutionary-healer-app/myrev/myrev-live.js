/* My Revolution, live wiring (Dec 11 2026). Loaded first on every /myrev/ page, right after theme.js.
   The pages themselves are the approved mock-up (20261211zf); this file only connects them to the real app:
   - the member is the signed-in app member (localStorage rh_member_email, written by the app's sign-in). No email: back to sign-in.
   - this page never writes rh_member_email / rh_member_login_at, and never signs anyone out.
   - usage tracker: page views, taps on any control with data-t, and activation opens go to /api/activity (event my_revolution).
   - chat-wins hook: OFF. The progress line reads localStorage "mm_chat_signal"; nothing writes it until Rachael turns it on.
   Everything else (answers, check-ins, weekly drip, history) stays on this device in localStorage, like the mock-up. */
(function (win, doc) {
  "use strict";
  var email = "";
  try { email = String(win.localStorage.getItem("rh_member_email") || "").trim(); } catch (e) {}
  if (!email) { win.location.replace("/"); return; }
  var lc = email.toLowerCase();
  // Mock-up review tags (the "Draft · for feedback" label on the Daily Check-In) are not shown in the app.
  try { var st = doc.createElement("style"); st.textContent = ".dc2-draft{display:none!important}"; (doc.head || doc.documentElement).appendChild(st); } catch (e) {}
  win.RH_EMAIL = email;
  win.MYREV_LIVE = { email: email, recKey: "mr_mock_rec_" + lc, chatSignal: false };
  // The app's first name is never used for the welcome or the greeting, and does not pre-fill the first question. The name the member types
  // into the first question (mm_first_name) is used from then on. Always empty here (also ignores a ?name= on the link), never "Sarah".
  try { win.localStorage.setItem("mm_app_name", ""); } catch (e) {}
  // Chat wins -> progress line. Stub, off. When turned on, call MYREV_LIVE.addChatSignal(score 0-10) from the chat.
  win.MYREV_LIVE.addChatSignal = function () { return false; };

  // Upgrade popup heading uses the member's first name. Without a reliable one it uses the approved new-member heading, never "Sarah".
  function nameFix() {
    try { win.localStorage.setItem("mm_app_name", ""); } catch (e) {} // theme.js (loads after this file) may set it from a ?name= typed into the address bar
    var n = "";
    try { n = win.localStorage.getItem("mm_first_name") || win.localStorage.getItem("mm_app_name") || ""; } catch (e) {}
    n = String(n).trim();
    var ok = /^[A-Za-z\u00C0-\u00FF][A-Za-z\u00C0-\u00FF'\u2019-]{0,19}$/.test(n) && !/['\u2019]s$/i.test(n);
    var els = doc.querySelectorAll("[data-mm-name]");
    for (var i = 0; i < els.length; i++) {
      if (ok) els[i].textContent = n.charAt(0).toUpperCase() + n.slice(1);
      else if (els[i].parentNode && els[i].parentNode.tagName === "H1") els[i].parentNode.textContent = "Your Revolution starts here";
    }
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", nameFix); else nameFix();

  // The welcome page's "← Home" button goes to the real app Home (the mock-up pointed it at its own sample home page).
  doc.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest(".wl-home") : null;
    if (!a) return;
    ev.preventDefault(); ev.stopPropagation();
    win.location.href = "/app-refresh.html";
  }, true);

  // Send soon after each event (2 s, batched), so a short visit is still counted even if the page closes fast.
  var flushT = 0;
  // rh-activity sends 8 events per request; keep sending until this page's queue is empty (at most 4 requests).
  function flushAll() {
    var n = 0;
    (function f() { if (n++ >= 4) return; try { var r = win.rhActivity && win.rhActivity.flush && win.rhActivity.flush(true); if (r && r.then) r.then(f, function () {}); } catch (e) {} })();
  }
  function tr(step, opts) {
    try { if (win.rhActivity && win.rhActivity.myRevolution) win.rhActivity.myRevolution(step, opts || {}); } catch (e) {}
    clearTimeout(flushT);
    if (step === "checkin_complete") { flushAll(); return; } // the check-in moves on right away
    flushT = setTimeout(flushAll, 2000);
  }
  win.MYREV_LIVE.track = tr;
  function page() { return doc.documentElement.getAttribute("data-mm") || "page"; }
  function view() {
    var h = (win.location.hash || "").replace(/^#\/?/, "").split(/[/?]/)[0];
    tr("page_view", { id: page() + (h ? "-" + h : "") });
  }
  doc.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href*='#activation-']");
    if (a) { var m = /#activation-([a-z0-9-]{2,80})/.exec(a.getAttribute("href") || ""); if (m) tr("activation_open", { slug: m[1] }); }
    var el = e.target.closest && e.target.closest("[data-t]");
    if (el) tr("tap", { id: el.getAttribute("data-t") });
    // A link that leaves this page (an activation, back to the app): send now, before the page closes.
    var go = e.target.closest && e.target.closest("a[href]");
    if (go && (a || el) && !/^#/.test(go.getAttribute("href") || "")) flushAll();
  }, true);
  win.addEventListener("hashchange", view);
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", view); else view();
  // Flush queued events when the member leaves the page (back to the app, or an activation).
  win.addEventListener("pagehide", flushAll);
})(window, document);
