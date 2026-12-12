/* My Revolution guided tour, Stop 3 on the app Home (Dec 12 2026). Loaded only by my-revolution-entry.js, which the app loads only for
   My Revolution allowlisted members. Shows "These are your tools." once, after Stop 2, then ends the tour. One tap dismisses it. Never blocks the page. */
(function (win, doc) {
  "use strict";
  var email = ""; try { email = String(win.localStorage.getItem("rh_member_email") || "").trim().toLowerCase(); } catch (e) {}
  var KEY = "mm_tour_" + (email || "anon");
  function get() { try { return win.localStorage.getItem(KEY) || ""; } catch (e) { return "done"; } }
  function set(v) { try { win.localStorage.setItem(KEY, v); } catch (e) {} }
  if (get() !== "home") return;
  var tip = null, target = null, tries = 0;
  function onHome() { return doc.body.getAttribute("data-rf") === "home"; }
  function pick() {
    var sels = ["#rf-home .mlv5-doors-sec", "#rf-home .rf-doors3", "#rf-home .rf-sec", "#rf-home"];
    for (var i = 0; i < sels.length; i++) { var el = doc.querySelector(sels[i]); if (el) { var r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0) return el; } }
    return null;
  }
  function end() {
    set("done");
    if (tip && tip.parentNode) tip.parentNode.removeChild(tip); tip = null;
    if (target) target.classList.remove("mvt-ring");
    doc.removeEventListener("click", onTap, true);
  }
  function onTap() { setTimeout(end, 0); }
  function place() {
    if (!tip || !target) return;
    var r = target.getBoundingClientRect(), top = r.top + win.scrollY;
    tip.style.left = Math.max(16, Math.min(r.left + win.scrollX + 12, doc.documentElement.clientWidth - tip.offsetWidth - 16)) + "px";
    if (r.top > tip.offsetHeight + 24) { tip.className = "mvt-tip mvt-above"; tip.style.top = (top - tip.offsetHeight - 12) + "px"; }
    else { tip.className = "mvt-tip mvt-below"; tip.style.top = (top + Math.min(r.height, 120) + 12) + "px"; }
  }
  function show() {
    if (get() !== "home") return;
    if (!onHome()) { if (++tries < 40) setTimeout(show, 250); else set("done"); return; }
    target = pick();
    if (!target) { if (++tries < 40) setTimeout(show, 250); else set("done"); return; }
    if (!doc.getElementById("mvt-home-css")) { var l = doc.createElement("link"); l.id = "mvt-home-css"; l.rel = "stylesheet"; l.href = "/myrev/myrev-tour.css?v=20261211zf"; doc.head.appendChild(l); }
    tip = doc.createElement("div"); tip.className = "mvt-tip mvt-below"; tip.setAttribute("role", "status"); tip.textContent = "These are your tools.";
    doc.body.appendChild(tip); target.classList.add("mvt-target", "mvt-ring");
    try { target.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {}
    setTimeout(place, 400); setTimeout(place, 1200); place();
    doc.addEventListener("click", onTap, true);
    win.addEventListener("resize", place);
    setTimeout(function () { if (tip) end(); }, 60000); // never stays up forever
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", function () { setTimeout(show, 600); }); else setTimeout(show, 600);
})(window, document);
