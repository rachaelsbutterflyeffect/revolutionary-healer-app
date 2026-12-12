/* New My Revolution entry card (Dec 11 2026). Loaded only when /api/features says myRevolution (MY_REVOLUTION_ASSESSMENT).
   Adds one card at the top of the My Revolution tab that opens the new My Revolution at /myrev/ (served only to allowed members).
   Nothing else on the tab changes. Usage tracker: my_revolution entry_view (once per visit) and entry_tap. */
(function (win, doc) {
  "use strict";
  if (doc.getElementById("myrev-entry")) return;
  function email() { try { return String(win.localStorage.getItem("rh_member_email") || "").trim().toLowerCase(); } catch (e) { return ""; } }
  function confirmed() {
    try { var r = JSON.parse(win.localStorage.getItem("mr_mock_rec_" + email()) || "null"); return !!(r && r.status === "confirmed" && r.revolution); } catch (e) { return false; }
  }
  function first() { var n = String(win.__RF_FIRST || "").trim(); return n; }
  function href() {
    if (confirmed()) return "/myrev/home.html";
    var n = first();
    return "/myrev/index.html" + (n ? "?name=" + encodeURIComponent(n) : "");
  }
  function tr(step) { try { if (win.rhActivity && win.rhActivity.myRevolution) win.rhActivity.myRevolution(step, { id: "rev-tab" }); } catch (e) {} }
  var viewed = false;
  function build() {
    var head = doc.getElementById("rf-rev-head");
    if (!head || !head.parentNode) return false;
    var el = doc.createElement("a");
    el.id = "myrev-entry"; el.className = "myrev-entry"; el.href = href();
    el.innerHTML = '<span class="myrev-entry-k">My Revolution</span>' +
      '<span class="myrev-entry-t">Your Revolution starts here</span>' +
      '<span class="myrev-entry-btn">Begin My Revolution</span>' +
      '<span class="myrev-entry-f">Personalized to you. Designed to evolve with you.</span>';
    el.addEventListener("click", function () { el.href = href(); tr("entry_tap"); try { win.rhActivity && win.rhActivity.flush && win.rhActivity.flush(true); } catch (e) {} });
    head.parentNode.insertBefore(el, head.nextSibling);
    function seen() { if (!viewed && doc.body.getAttribute("data-rf") === "rev") { viewed = true; tr("entry_view"); } }
    if (win.MutationObserver) new MutationObserver(seen).observe(doc.body, { attributes: true, attributeFilter: ["data-rf"] });
    seen();
    return true;
  }
  var tries = 0;
  (function go() { if (!build() && ++tries < 40) setTimeout(go, 250); })();
})(window, document);
