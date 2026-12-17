/* Star rating feedback (Dec 17 2026, PREVIEW on feat/star-rating-feedback).
   A skinny one-line bar ("How are you loving the app?" + 5 stars + X) as the last item on Home, scrolling with the page.
   When the bar scrolls into view at the bottom, the fixed bottom nav slides up so the bar shows underneath it.
   Tapping a star opens the feedback box as a centered modal:
   1-2 stars: "Tell Rachael what she can improve about her app"
   3-5 stars: "Tell Rachael what you love about this app"
   Shows from the member's 3rd visit on. Closing the bar hides it for 14 days. After sending, it never shows again.
   ?demo-rating=1 (or /rating-demo.html) forces it open with demo data and never saves anything. */
(function () {
  "use strict";
  if (window.__rhRating) return; window.__rhRating = true;
  var K_VISITS = "rh_rating_visits", K_SESSION = "rh_rating_visit_counted", K_DISMISS = "rh_rating_dismissed_at", K_SENT = "rh_rating_sent";
  var TWO_WEEKS = 14 * 24 * 60 * 60 * 1000;
  // LAUNCH DAY: set this to the launch date (Toronto time, YYYY-MM-DD) at ship time. On that day every member sees the bar
  // on their first Home visit, skipping the 3rd-visit wait. Empty = no launch day. Afterwards the normal rules apply.
  // LAUNCH WINDOW (Dec 17 2026): from LAUNCH_START through LAUNCH_END inclusive (Toronto days), every member sees the bar
  // from their first visit, unless they closed it (14 days) or already sent a rating (never again).
  var LAUNCH_START = "2026-12-17", LAUNCH_END = "2026-12-24";
  // OWNER ONLY: while true, the bar and modal show only for Rachael (checked on the server with her signed-in session).
  // Full launch later: set this to false here and OWNER_ONLY = false in app/api/rating/route.ts.
  var OWNER_ONLY = false;
  var IS_OWNER = false;
  function isLaunchDay() {
    if (!LAUNCH_START || !LAUNCH_END) return false;
    var today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    return today >= LAUNCH_START && today <= LAUNCH_END;
  }
  var params = new URLSearchParams(location.search);
  // Demo mode only on the open mockup site, never on the live app.
  var DEMO = (/rating-demo\.html$/.test(location.pathname) || params.get("demo-rating") === "1") && /(^|\.)rh-landing-mockup\.vercel\.app$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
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
    if (OWNER_ONLY && IS_OWNER) return true; // Rachael sees it on her next Home visit, no 3rd-visit wait.
    return visits >= 3 || isLaunchDay();
  }

  var css = ".rhr-back{position:fixed;left:0;right:0;bottom:0;z-index:49;display:flex;justify-content:center;width:100%;margin:0;padding:6px 14px calc(8px + env(safe-area-inset-bottom,0px));background:linear-gradient(180deg,rgba(6,8,11,0) 0%,#06080b 40%);box-sizing:border-box;font-family:Inter,Montserrat,system-ui,sans-serif;font-style:normal}" +
    ".rhr-card{position:relative;display:flex;align-items:center;gap:3px;width:100%;box-sizing:border-box;min-height:54px;padding:6px 2px 6px 10px;border-radius:18px;background:linear-gradient(160deg,#0f2a2b 0%,#0a1416 60%,#0b0f12 100%);border:1px solid rgba(232,200,115,.45);box-shadow:0 8px 22px rgba(0,0,0,.4);color:#fdfbf5;font-style:normal;animation:rhrIn .28s ease-out}" +
    "@keyframes rhrIn{from{transform:translateY(10px);opacity:0}to{transform:none;opacity:1}}" +
    ".rhr-card *{font-style:normal;box-sizing:border-box}" +
    ".rhr-q{flex:1 1 auto;min-width:0;font:500 11.5px/1.2 Inter,Montserrat,system-ui,sans-serif;color:#fff1c4;white-space:nowrap}" +
    ".rhr-stars{display:flex;flex:0 0 auto}" +
    ".rhr-star{width:28px;height:40px;border:0;background:transparent;padding:7px 2px;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".rhr-star svg{width:24px;height:26px;margin:auto;display:block;fill:rgba(232,200,115,.12);stroke:#e8c873;stroke-width:1.4;transition:fill .15s,transform .15s}" +
    ".rhr-star.on svg{fill:#e8c873;filter:drop-shadow(0 0 6px rgba(232,200,115,.55))}" +
    ".rhr-star:active svg{transform:scale(1.12)}" +
    ".rhr-x{flex:0 0 auto;position:relative;width:32px;height:32px;border-radius:50%;border:1px solid rgba(232,200,115,.45);background:rgba(255,255,255,.05);color:#fff1c4;font-size:19px;line-height:30px;cursor:pointer;padding:0}" +
    "@media(max-width:374px){.rhr-q{font-size:11px}}@media(max-width:344px){.rhr-q{font-size:10px}.rhr-star{width:30px;padding:7px 3px}}" +
    ".rhr-modal{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(3,6,8,.66);font-family:Inter,Montserrat,system-ui,sans-serif;font-style:normal;animation:rhrFade .2s ease-out}" +
    "@keyframes rhrFade{from{opacity:0}to{opacity:1}}" +
    ".rhr-modal *{font-style:normal;box-sizing:border-box}" +
    ".rhr-mbox{position:relative;width:100%;max-width:380px;padding:22px 20px 20px;border-radius:22px;background:linear-gradient(160deg,#0f2a2b 0%,#0a1416 60%,#0b0f12 100%);border:1px solid rgba(232,200,115,.45);box-shadow:0 18px 50px rgba(0,0,0,.55);color:#fdfbf5;text-align:center;animation:rhrIn .24s ease-out}" +
    ".rhr-mbox .rhr-x{position:absolute;top:8px;right:8px;width:36px;height:36px}" +
    ".rhr-h{margin:4px 26px 14px;font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;font-size:25px;line-height:1.2;color:#fff1c4}" +
    ".rhr-mini{display:flex;justify-content:center;gap:3px;margin:0 0 10px}" +
    ".rhr-mini span{color:rgba(232,200,115,.25);font-size:18px}.rhr-mini span.on{color:#e8c873}" +
    ".rhr-t{width:100%;min-height:110px;resize:vertical;padding:12px 14px;border-radius:14px;border:1px solid rgba(63,214,200,.45);background:rgba(4,10,12,.7);color:#fdfbf5;font:400 16px/1.45 Inter,Montserrat,system-ui,sans-serif;outline:none}" +
    ".rhr-t:focus{border-color:#3fd6c8;box-shadow:0 0 0 3px rgba(63,214,200,.18)}" +
    ".rhr-send{margin-top:14px;width:100%;padding:14px 18px;border-radius:999px;border:0;cursor:pointer;font:600 16px Inter,Montserrat,system-ui,sans-serif;letter-spacing:.04em;color:#0b0f12;background:linear-gradient(135deg,#fff1c4,#e8c873 55%,#b8913f)}" +
    ".rhr-send[disabled]{opacity:.6;cursor:default}" +
    ".rhr-share{display:flex;align-items:center;justify-content:center;gap:8px;margin:12px 0 0;font:400 14px/1.3 Inter,Montserrat,system-ui,sans-serif;color:#f1e6cc;cursor:pointer}.rhr-share input{width:18px;height:18px;accent-color:#e8c873;margin:0}" +
    ".rhr-qs{display:none}@media(max-width:379px){.rhr-ql{display:none}.rhr-qs{display:inline}}" +
    "body.rhr-under #rf-nav,body.rhr-under #nav{bottom:calc(var(--rhr-h,60px) + 2px) !important}" +
    "body.rhr-under.rf{padding-bottom:calc(118px + var(--rhr-h,60px) + env(safe-area-inset-bottom,0px)) !important}" +
    "body.rhr-under:not(.rf){padding-bottom:calc(110px + var(--rhr-h,60px) + env(safe-area-inset-bottom,0px)) !important}" +
    "@media(min-width:820px){body.rhr-under #rf-nav{bottom:36px !important}}" +
    ".rhr-thanks{margin:18px 0 10px;font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;font-size:30px;color:#fff1c4}" +
    ".rhr-navmove{transition:transform .35s ease, translate .35s ease !important}";

  // Fixed at the very bottom of the screen on every tab. While it shows, body.rhr-under raises the bottom nav by the bar's height.
  function sizeNav() {
    if (!back) return;
    var h = Math.ceil(back.getBoundingClientRect().height);
    document.body.style.setProperty("--rhr-h", h + "px");
  }
  window.addEventListener("resize", sizeNav);

  var back, card, modal, stars = 0;
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z" stroke-linejoin="round"/></svg>';

  function closeModal() { if (modal) { modal.remove(); modal = null; } }
  function close(dismissed) {
    closeModal();
    document.body.classList.remove("rhr-under");
    document.body.style.removeProperty("--rhr-h");
    if (back) { back.remove(); back = null; }
    if (dismissed && !DEMO) lsSet(K_DISMISS, String(Date.now()));
  }
  function el(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstChild; }
  function xBtn(fn) { var b = el('<button type="button" class="rhr-x" aria-label="Close">&times;</button>'); b.onclick = fn; return b; }

  function open() {
    if (!document.getElementById("rf-nav") && !(document.getElementById("nav") && /^\/myrev\//.test(location.pathname))) return; // only pages with the bottom nav (app #rf-nav, My Revolution #nav)
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    back = el('<div class="rhr-back"></div>');
    card = el('<div class="rhr-card" role="group" aria-label="Star rating"></div>');
    back.appendChild(card);
    document.body.appendChild(back);
    showStars();
    document.body.classList.add("rhr-under");
    sizeNav(); setTimeout(sizeNav, 400);
  }

  function showStars() {
    card.innerHTML = "";
    card.appendChild(el('<span class="rhr-q"><span class="rhr-ql">How are you loving the app?</span><span class="rhr-qs">Loving the app?</span></span>'));
    var row = el('<div class="rhr-stars" role="radiogroup" aria-label="Stars"></div>');
    for (var i = 1; i <= 5; i++) (function (n) {
      var b = el('<button type="button" class="rhr-star" role="radio" aria-checked="false" aria-label="' + n + (n === 1 ? " star" : " stars") + '">' + STAR + "</button>");
      b.onmouseenter = b.onfocus = function () { paint(n); };
      b.onclick = function () { stars = n; paint(n); setTimeout(showBox, 180); };
      row.appendChild(b);
    })(i);
    row.onmouseleave = function () { paint(stars); };
    card.appendChild(row);
    card.appendChild(xBtn(function () { close(true); }));
  }
  function paint(n) { var bs = card.querySelectorAll(".rhr-star"); for (var i = 0; i < bs.length; i++) { bs[i].classList.toggle("on", i < n); bs[i].setAttribute("aria-checked", i + 1 === stars ? "true" : "false"); } }

  function showBox() {
    closeModal();
    modal = el('<div class="rhr-modal" role="dialog" aria-modal="true" aria-label="Star rating feedback"></div>');
    var box = el('<div class="rhr-mbox"></div>');
    modal.appendChild(box);
    // The modal's X closes the box and leaves the bar where it is.
    box.appendChild(xBtn(function () { closeModal(); stars = 0; paint(0); }));
    var mini = ""; for (var i = 1; i <= 5; i++) mini += '<span class="' + (i <= stars ? "on" : "") + '">★</span>';
    box.appendChild(el('<div class="rhr-mini" aria-label="' + stars + ' stars">' + mini + "</div>"));
    var h = el('<h2 class="rhr-h"></h2>');
    h.textContent = stars <= 2 ? "Tell Rachael what she can improve about her app" : "Tell Rachael what you love about this app";
    box.appendChild(h);
    var t = el('<textarea class="rhr-t" maxlength="2000"></textarea>'); box.appendChild(t);
    var share = null;
    if (stars >= 3) {
      var lab = el('<label class="rhr-share"><input type="checkbox" checked> <span>Rachael can share my words</span></label>');
      box.appendChild(lab); share = lab.querySelector("input");
    }
    var s = el('<button type="button" class="rhr-send">Send</button>'); box.appendChild(s);
    s.onclick = function () { s.disabled = true; send(t.value, share ? share.checked : null, function () { showThanks(box); }); };
    modal.addEventListener("click", function (e) { if (e.target === modal) { closeModal(); stars = 0; paint(0); } });
    document.body.appendChild(modal);
  }
  function showThanks(box) {
    box.innerHTML = "";
    box.appendChild(el('<p class="rhr-thanks">Thank you 🦋</p>'));
    if (!DEMO) lsSet(K_SENT, "1");
    setTimeout(function () { close(false); }, 2200);
  }
  function send(text, shareOk, done) {
    if (DEMO) { done(); return; }
    var name = ""; try { name = localStorage.getItem("mm_first_name") || window.__RF_FIRST || ""; } catch (e) {}
    var email = ls("rh_member_email") || "";
    var body = JSON.stringify({ stars: stars, text: String(text || "").slice(0, 2000), name: String(name || "").slice(0, 80), email: email, page: location.pathname, share_ok: stars >= 3 ? shareOk !== false : null });
    try {
      fetch("/api/rating", { method: "POST", headers: { "Content-Type": "application/json" }, body: body, credentials: "same-origin", keepalive: true })
        .catch(function () {}).then(function () { done(); });
    } catch (e) { done(); }
  }

  // FAST APPEAR: remember the server's last owner answer for this signed-in email (short TTL), so the bar can show right away
  // on the next page instead of waiting for /api/rating. The server is still asked every time and wins.
  var K_OK = "rh_rating_show_ok", OK_TTL = 6 * 60 * 60 * 1000, decided = false, fromCache = false;
  function emailKey() { return String(ls("rh_member_email") || "").trim().toLowerCase(); }
  function cachedOk() {
    try { var o = JSON.parse(ls(K_OK) || "null"); return !!(o && o.e && o.e === emailKey() && Date.now() - Number(o.t || 0) < OK_TTL); } catch (e) { return false; }
  }
  function ready(fn) {
    if (document.readyState !== "loading") { fn(); return; }
    document.addEventListener("DOMContentLoaded", fn);
  }
  function start() {
    if (DEMO) { setTimeout(open, 0); return; }
    if (!OWNER_ONLY) { if (shouldShow()) setTimeout(open, 1800); return; }
    // Owner-only: the cached yes only counts for the same email, and the local dismissed / sent rules still apply (no flash after X or Send).
    if (cachedOk()) {
      ready(function () {
        if (decided) return;
        IS_OWNER = true;
        if (shouldShow() && !back) { fromCache = true; open(); }
      });
    }
    // Ask the server who is signed in. Other members get show:false and nothing changes for them (a cached bar is removed).
    try {
      fetch("/api/rating", { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        decided = true;
        if (!d || d.show !== true) {
          try { localStorage.removeItem(K_OK); } catch (e) {}
          if (fromCache && back) close(false);
          return;
        }
        lsSet(K_OK, JSON.stringify({ e: emailKey(), t: Date.now() }));
        IS_OWNER = true;
        ready(function () { if (shouldShow() && !back) open(); });
      }).catch(function () {});
    } catch (e) {}
  }
  start();
})();
