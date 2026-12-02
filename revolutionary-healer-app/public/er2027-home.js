/* 2027 Energy Reading home card: the graphic opens the real reading. */
(function () {
  var CARD = "er2027-home";
  var OPEN = "er2027-open";
  var PATH = "/energy-reading-2027.html";

  function usableName(n) {
    n = String(n || "").trim();
    if (!n || /@/.test(n) || /^(test|tester|testing|test\s*user|member|user|demo|sample|null|undefined)\d*$/i.test(n)) return "";
    return n.split(/\s+/)[0];
  }
  function firstName() {
    var fromRf = usableName(window.__RF_FIRST);
    if (fromRf) return fromRf;
    try {
      var input = document.getElementById("profile-name-input");
      if (input) return usableName(input.value);
    } catch (e) {}
    return "";
  }
  function readingUrl() {
    var url = PATH + "?optin=done&from=app";
    var name = firstName();
    if (name) url += "&first_name=" + encodeURIComponent(name);
    return url;
  }
  function trackView() {
    try { if (window.rhActivity && typeof window.rhActivity.energyReading2027View === "function") window.rhActivity.energyReading2027View(); } catch (e) {}
  }
  function trackTap() {
    try { if (window.rhActivity && typeof window.rhActivity.energyReading2027Tap === "function") window.rhActivity.energyReading2027Tap(); } catch (e) {}
  }
  function cardVisible() {
    var el = document.getElementById(CARD);
    if (!el) return false;
    if (el.hidden) return false;
    var st = window.getComputedStyle ? window.getComputedStyle(el) : el.style;
    if (st && (st.display === "none" || st.visibility === "hidden")) return false;
    var body = document.body;
    if (body && body.getAttribute("data-rf") && body.getAttribute("data-rf") !== "home") return false;
    var hero = document.getElementById("hero-section");
    if (hero && hero.style && hero.style.display === "none" && !document.getElementById("rf-home")) return false;
    return true;
  }
  function maybeView() { if (cardVisible()) trackView(); }

  function openReading() {
    trackTap();
    window.location.href = readingUrl();
  }

  function bind() {
    var btn = document.getElementById(OPEN);
    if (btn && !btn.getAttribute("data-er2027-bound")) {
      btn.setAttribute("data-er2027-bound", "1");
      btn.addEventListener("click", function (e) { e.preventDefault(); openReading(); });
    }
    maybeView();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
  document.addEventListener("rf:name", maybeView);
  try {
    if (window.MutationObserver && document.body) {
      new MutationObserver(function () { maybeView(); }).observe(document.body, { attributes: true, attributeFilter: ["data-rf"] });
    }
  } catch (e) {}
})();
