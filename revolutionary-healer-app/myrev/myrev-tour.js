/* My Revolution guided tour (Dec 12 2026). Loaded only on /myrev/ pages, which are served only to allowlisted members.
   (Tour added in the next commit.)
   Flow, once per member (saved on this device, per member email):
   - first dashboard visit: a gently pulsing "Take a tour" beacon sits on this week's activation. Tapping it opens that activation in the real player.
   - when the member comes back to My Revolution from the player, the beacon is gone and Stop 1 shows on the daily check-in: "This is where you check in every day."
   - one tap: Stop 2 on this week's activation: "This is your most potent activation this week."
   - one tap: the app Home opens with Stop 3: "These are your tools." One tap there ends the tour.
   Never blocks: the bubbles don't cover the page controls, tapping a stop's own control also moves on, and if a stop's spot isn't on the page the tour just ends. */
(function (win, doc) {
  "use strict";

  // top "← Home" button on every My Revolution page that doesn't already have one (the welcome page has its own)
  function homeBtn() {
    if (doc.querySelector(".wl-home") || doc.querySelector(".mvt-home")) return;
    var a = doc.createElement("a"); a.className = "mvt-home"; a.href = "/app-refresh.html"; a.setAttribute("data-t", "myrev-home"); a.setAttribute("aria-label", "Go Home"); a.textContent = "\u2190 Home";
    doc.body.appendChild(a);
  }
  function soon() { homeBtn(); }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", soon); else soon();
  var app = doc.getElementById("app");
  if (app && win.MutationObserver) new MutationObserver(function () { homeBtn(); }).observe(app, { childList: true });
})(window, document);
