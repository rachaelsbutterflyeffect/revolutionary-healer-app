/* Star rating feedback (Dec 17 2026, PREVIEW on feat/star-rating-feedback).
   A gentle card with 1-5 stars. Tapping a star opens a small box:
   1-2 stars: "Tell Rachael what she can improve about her app"
   3-5 stars: "Tell Rachael what you love about this app"
   Shows from the member's 3rd visit on. Closing it hides it for 14 days. After sending, it never shows again.
   ?demo-rating=1 (or /rating-demo.html) forces it open with demo data and never saves anything. */
(function () {
  "use strict";
  if (window.__rhRating) return; window.__rhRating = true;
  var K_VISITS = "rh_rating_visits", K_SESSION = "rh_rating_visit_counted", K_DISMISS = "rh_rating_dismissed_at", K_SENT = "rh_rating_sent";
  var TWO_WEEKS = 14 * 24 * 60 * 60 * 1000;
  var params = new URLSearchParams(location.search);
  var DEMO = params.get("demo-rating") === "1" || /rating-demo\.html$/.test(location.pathname);
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function shouldShow() {
    if (DEMO) return true;
    var email = ls("rh_member_email");
    if (!email || email.indexOf("@") < 0) return false;
    if (ls(K_SENT) === "1") return false;
    var d = Number(ls(K_DISMISS) || 0);
    if (d && Date.now() - d < TWO_WEEKS) return false;
    var visits = Number(ls(K_VISITS) || 0), counted = false;
    try { counted = sessionStorage.getItem(K_SESSION) === "1"; } catch (e) {}
    if (!counted) {
      visits += 1; lsSet(K_VISITS, String(visits));
      try { sessionStorage.setItem(K_SESSION, "1"); } catch (e) {}
    }
    return visits >= 3;
  }

  var css = ".rhr-back{position:fixed;inset:0;z-index:2147483000;background:rgba(3,6,8,.62);display:flex;align-items:flex-end;justify-content:center;padding:16px;font-family:Inter,Montserrat,system-ui,sans-serif;font-style:normal}" +
    "@media(min-width:600px){.rhr-back{align-items:center}}" +
    ".rhr-card{position:relative;width:100%;max-width:380px;box-sizing:border-box;margin-bottom:max(8px,env(safe-area-inset-bottom));padding:26px 22px 22px;border-radius:22px;background:linear-gradient(160deg,#0f2a2b 0%,#0a1416 60%,#0b0f12 100%);border:1px solid rgba(232,200,115,.45);box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 0 1px rgba(63,214,200,.08) inset;color:#fdfbf5;text-align:center;font-style:normal;animation:rhrIn .28s ease-out}" +
    "@keyframes rhrIn{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}" +
    ".rhr-card *{font-style:normal;box-sizing:border-box}" +
    ".rhr-x{position:absolute;top:8px;right:10px;width:36px;height:36px;border:0;background:transparent;color:#cfc6b4;font-size:24px;line-height:36px;cursor:pointer;padding:0}" +
    ".rhr-stars{display:flex;justify-content:center;gap:6px;margin:6px 0 2px}" +
    ".rhr-star{width:52px;height:52px;border:0;background:transparent;padding:4px;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".rhr-star svg{width:100%;height:100%;display:block;fill:rgba(232,200,115,.12);stroke:#e8c873;stroke-width:1.4;transition:fill .15s,transform .15s}" +
    ".rhr-star.on svg{fill:#e8c873;filter:drop-shadow(0 0 6px rgba(232,200,115,.55))}" +
    ".rhr-star:active svg{transform:scale(1.12)}" +
    ".rhr-h{margin:4px 26px 14px;font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;font-size:25px;line-height:1.2;color:#fff1c4}" +
    ".rhr-mini{display:flex;justify-content:center;gap:3px;margin:0 0 10px}" +
    ".rhr-mini span{color:rgba(232,200,115,.25);font-size:18px}.rhr-mini span.on{color:#e8c873}" +
    ".rhr-t{width:100%;min-height:110px;resize:vertical;padding:12px 14px;border-radius:14px;border:1px solid rgba(63,214,200,.45);background:rgba(4,10,12,.7);color:#fdfbf5;font:400 16px/1.45 Inter,Montserrat,system-ui,sans-serif;outline:none}" +
    ".rhr-t:focus{border-color:#3fd6c8;box-shadow:0 0 0 3px rgba(63,214,200,.18)}" +
    ".rhr-send{margin-top:14px;width:100%;padding:14px 18px;border-radius:999px;border:0;cursor:pointer;font:600 16px Inter,Montserrat,system-ui,sans-serif;letter-spacing:.04em;color:#0b0f12;background:linear-gradient(135deg,#fff1c4,#e8c873 55%,#b8913f)}" +
    ".rhr-send[disabled]{opacity:.6;cursor:default}" +
    ".rhr-thanks{margin:18px 0 10px;font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;font-size:30px;color:#fff1c4}";

  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z" stroke-linejoin="round"/></svg>';
  var back, card, stars = 0;

  function close(dismissed) {
    if (back) { back.remove(); back = null; }
    if (dismissed && !DEMO) lsSet(K_DISMISS, String(Date.now()));
  }
  function el(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstChild; }

  function open() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    back = el('<div class="rhr-back" role="dialog" aria-modal="true" aria-label="Star rating"></div>');
    card = el('<div class="rhr-card"></div>');
    back.appendChild(card);
    back.addEventListener("click", function (e) { if (e.target === back) close(true); });
    document.body.appendChild(back);
    showStars();
  }
  function xBtn() { var b = el('<button type="button" class="rhr-x" aria-label="Close">&times;</button>'); b.onclick = function () { close(true); }; return b; }

  function showStars() {
    card.innerHTML = ""; card.appendChild(xBtn());
    var row = el('<div class="rhr-stars" role="radiogroup" aria-label="Stars"></div>');
    for (var i = 1; i <= 5; i++) (function (n) {
      var b = el('<button type="button" class="rhr-star" role="radio" aria-checked="false" aria-label="' + n + (n === 1 ? " star" : " stars") + '">' + STAR + "</button>");
      b.onmouseenter = b.onfocus = function () { paint(n); };
      b.onclick = function () { stars = n; paint(n); setTimeout(showBox, 220); };
      row.appendChild(b);
    })(i);
    row.onmouseleave = function () { paint(stars); };
    card.appendChild(row);
  }
  function paint(n) { var bs = card.querySelectorAll(".rhr-star"); for (var i = 0; i < bs.length; i++) { bs[i].classList.toggle("on", i < n); bs[i].setAttribute("aria-checked", i + 1 === stars ? "true" : "false"); } }

  function showBox() {
    card.innerHTML = ""; card.appendChild(xBtn());
    var mini = ""; for (var i = 1; i <= 5; i++) mini += '<span class="' + (i <= stars ? "on" : "") + '">★</span>';
    card.appendChild(el('<div class="rhr-mini" aria-label="' + stars + ' stars">' + mini + "</div>"));
    var h = el('<h2 class="rhr-h"></h2>');
    h.textContent = stars <= 2 ? "Tell Rachael what she can improve about her app" : "Tell Rachael what you love about this app";
    card.appendChild(h);
    var t = el('<textarea class="rhr-t" maxlength="2000"></textarea>'); card.appendChild(t);
    var s = el('<button type="button" class="rhr-send">Send</button>'); card.appendChild(s);
    s.onclick = function () { s.disabled = true; send(t.value, function () { showThanks(); }); };
    setTimeout(function () { try { t.focus({ preventScroll: true }); } catch (e) {} }, 50);
  }
  function showThanks() {
    card.innerHTML = "";
    card.appendChild(el('<p class="rhr-thanks">Thank you 🦋</p>'));
    if (!DEMO) lsSet(K_SENT, "1");
    setTimeout(function () { close(false); }, 2200);
  }
  function send(text, done) {
    if (DEMO) { done(); return; }
    var name = ""; try { name = localStorage.getItem("mm_first_name") || window.__RF_FIRST || ""; } catch (e) {}
    var email = ls("rh_member_email") || "";
    var body = JSON.stringify({ stars: stars, text: String(text || "").slice(0, 2000), name: String(name || "").slice(0, 80), email: email, page: location.pathname });
    try {
      fetch("/api/rating", { method: "POST", headers: { "Content-Type": "application/json" }, body: body, credentials: "same-origin", keepalive: true })
        .catch(function () {}).then(function () { done(); });
    } catch (e) { done(); }
  }

  function start() { if (shouldShow()) setTimeout(open, DEMO ? 0 : 1800); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
