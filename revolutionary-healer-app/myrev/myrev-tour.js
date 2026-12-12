/* My Revolution guided tour (Dec 12 2026). Loaded only on /myrev/ pages, which are served only to allowlisted members.
   Flow, once per member (saved on this device, per member email):
   - first dashboard visit: a gently pulsing "Take a tour" beacon sits on this week's activation. Tapping it opens that activation in the real player.
   - when the member comes back to My Revolution from the player, the beacon is gone and Stop 1 shows on the daily check-in: "This is where you check in every day."
   - one tap: Stop 2 on this week's activation: "This is your most potent activation this week."
   - one tap: the app Home opens with Stop 3: "These are your tools." One tap there ends the tour.
   Never blocks: the bubbles don't cover the page controls, tapping a stop's own control also moves on, and if a stop's spot isn't on the page the tour just ends. */
(function (win, doc) {
  "use strict";
  var email = ""; try { email = String(win.localStorage.getItem("rh_member_email") || "").trim().toLowerCase(); } catch (e) {}
  var KEY = "mm_tour_" + (email || "anon");
  function get() { try { return win.localStorage.getItem(KEY) || ""; } catch (e) { return "done"; } }
  function set(v) { try { win.localStorage.setItem(KEY, v); } catch (e) {} }
  function track(id) { try { win.MYREV_LIVE && win.MYREV_LIVE.track && win.MYREV_LIVE.track("tour", { id: id }); } catch (e) {} }
  var tip = null, tipTarget = null;

  // top "← Home" button on every My Revolution page that doesn't already have one (the welcome page has its own)
  function homeBtn() {
    if (doc.querySelector(".wl-home") || doc.querySelector(".mvt-home")) return;
    var a = doc.createElement("a"); a.className = "mvt-home"; a.href = "/app-refresh.html"; a.setAttribute("data-t", "myrev-home"); a.setAttribute("aria-label", "Go Home"); a.textContent = "\u2190 Home";
    doc.body.appendChild(a);
  }
  function clearTip() { if (tip && tip.parentNode) tip.parentNode.removeChild(tip); tip = null; if (tipTarget) { tipTarget.classList.remove("mvt-ring"); tipTarget = null; } }
  function clearBeacon() { doc.querySelectorAll(".mvt-beacon").forEach(function (b) { b.parentNode.removeChild(b); }); }
  function visible(el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }

  function place(t) {
    if (!tip) return;
    var r = t.getBoundingClientRect(), top = r.top + win.scrollY, left = Math.max(16, Math.min(r.left + win.scrollX, doc.documentElement.clientWidth - tip.offsetWidth - 16));
    tip.style.left = left + "px";
    if (r.top > tip.offsetHeight + 24) { tip.classList.add("mvt-above"); tip.classList.remove("mvt-below"); tip.style.top = (top - tip.offsetHeight - 12) + "px"; }
    else { tip.classList.add("mvt-below"); tip.classList.remove("mvt-above"); tip.style.top = (top + r.height + 12) + "px"; }
  }
  function showTip(target, text, onTap) {
    clearTip();
    tip = doc.createElement("div"); tip.className = "mvt-tip"; tip.setAttribute("role", "status"); tip.textContent = text;
    doc.body.appendChild(tip); tipTarget = target; target.classList.add("mvt-ring");
    try { target.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) { target.scrollIntoView(); }
    setTimeout(function () { place(target); }, 350); place(target);
    var done = false;
    function go() { if (done) return; done = true; clearTip(); doc.removeEventListener("click", onAny, true); win.removeEventListener("resize", repos); onTap(); }
    function onAny(e) { if (tip && (tip === e.target || tip.contains(e.target) || target === e.target || target.contains(e.target))) { setTimeout(go, 0); } }
    function repos() { place(target); }
    doc.addEventListener("click", onAny, true); win.addEventListener("resize", repos);
  }

  function dashboard() {
    var app = doc.getElementById("app"); if (!app || !app.querySelector(".rl-hero")) return null;
    var act = app.querySelector('[data-view="weekly-activation"]'); var ci = app.querySelector('[data-view="daily-card"]');
    return { app: app, act: act, ci: ci };
  }
  function run() {
    homeBtn();
    var st = get(); if (st === "done") { clearTip(); clearBeacon(); return; }
    var d = dashboard();
    if (!d) { clearTip(); clearBeacon(); return; }
    if (st === "opened") { set("stop1"); st = "stop1"; track("player_returned"); }
    if (st === "" ) {
      if (!visible(d.act)) return;
      if (d.act.querySelector(".mvt-beacon")) return;
      d.act.classList.add("mvt-target");
      var b = doc.createElement("button"); b.type = "button"; b.className = "mvt-beacon"; b.setAttribute("data-t", "tour-beacon");
      b.innerHTML = "<i aria-hidden=\"true\"></i>Take a tour";
      b.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        var link = d.act.querySelector("a.rl-act"); set("opened"); track("beacon");
        if (link && link.getAttribute("href")) win.location.href = link.getAttribute("href"); else { set("stop1"); run(); }
      });
      d.act.appendChild(b);
      return;
    }
    clearBeacon();
    if (st === "stop1") {
      if (!visible(d.ci)) { set("done"); return; }
      if (tip) return;
      track("stop1");
      showTip(d.ci, "This is where you check in every day.", function () { set("stop2"); track("stop1_done"); setTimeout(run, 50); });
      return;
    }
    if (st === "stop2") {
      if (!visible(d.act)) { set("done"); return; }
      if (tip) return;
      track("stop2");
      showTip(d.act, "This is your most potent activation this week.", function () { set("home"); track("stop2_done"); win.location.href = "/app-refresh.html?tour=tools"; });
      return;
    }
    if (st === "home") { set("done"); } // came back without finishing stop 3: never show again
  }
  var queued = 0;
  function soon() { clearTimeout(queued); queued = setTimeout(function () { try { run(); } catch (e) { try { set("done"); clearTip(); clearBeacon(); } catch (x) {} } }, 250); }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", soon); else soon();
  win.addEventListener("hashchange", function () { clearTip(); soon(); });
  win.addEventListener("pageshow", soon);
  var app = doc.getElementById("app");
  if (app && win.MutationObserver) new MutationObserver(function () { if (!doc.querySelector(".mvt-home")) homeBtn(); soon(); }).observe(app, { childList: true });
})(window, document);
