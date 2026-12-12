/* Mock-up colour theme: light (default) or dark. ?theme=light / ?theme=dark, remembered on this device. Mock-up only. */
(function () {
  var t = null, m = /[?&]theme=(light|dark)\b/.exec(location.search);
  try { if (m) localStorage.setItem("mm_theme", m[1]); t = m ? m[1] : localStorage.getItem("mm_theme"); } catch (e) { t = m && m[1]; }
  if (t !== "dark") document.documentElement.setAttribute("data-mm-theme", "light");
})();
/* Mock-up only: ?name=… simulates the name the app already has ("" or a username = no reliable name). */
(function () {
  var m = /[?&]name=([^&#]*)/.exec(location.search); if (!m) return;
  try { localStorage.setItem("mm_app_name", decodeURIComponent(m[1].replace(/\+/g, " "))); localStorage.removeItem("mm_first_name"); } catch (e) {}
})();
