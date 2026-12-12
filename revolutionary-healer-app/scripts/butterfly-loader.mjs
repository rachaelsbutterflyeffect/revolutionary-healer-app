// The butterfly loader / transition emblem (Dec 12 2026).
// The SVG is the My Revolution welcome page's own butterfly (myrev/home-app.js, the "wl-bfly" emblem), copied exactly: same paths, same gradients.
// Only the class and id names change (wl- -> bf-), so the loader's styles never touch the page's. This file is the single source:
//   node scripts/sync-butterfly-loader.mjs   writes it into myrev/myrev-live.js and public/app-refresh.html
//   node scripts/test-butterfly-loader.mjs   checks that both files still match it, and that the SVG still matches the welcome page
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function welcomeSvg() {
  const src = readFileSync(path.join(ROOT, "myrev/home-app.js"), "utf8");
  const m = src.match(/<svg class="wl-emblem wl-bfly"[\s\S]*?<\/svg>/);
  if (!m) throw new Error("welcome butterfly not found in myrev/home-app.js");
  return m[0];
}

export function loaderSvg() {
  return welcomeSvg()
    .replace(/wl-/g, "bf-").replace(/wlGlow/g, "bfGlow").replace(/wlGold/g, "bfGold")
    .replace('class="bf-emblem bf-bfly"', 'class="bf-emblem" width="100%" height="100%"');
}

// Styles. #id-less on purpose: the veil is .bf-veil, the emblem frame .bf-mark.
// The veil is the welcome card's dark green (same gradient) with a slow glow and a soft wing flutter; reduced motion = still butterfly.
export function loaderCss() {
  return [
    ".bf-veil{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;opacity:1;",
    "background:radial-gradient(120% 60% at 50% 8%,#1d4742 0%,#143430 45%,#0f2a28 100%);-webkit-tap-highlight-color:transparent}",
    ".bf-veil.bf-out{opacity:0;pointer-events:none;transition:opacity .45s ease}",
    ".bf-veil::before{content:\"\";position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 40% at 50% 50%,rgba(246,226,174,.16),rgba(210,180,117,.05) 55%,transparent 80%);animation:bfBreath 2.4s ease-in-out infinite}",
    ".bf-mark{position:relative;width:min(72vw,300px);aspect-ratio:1;animation:bfIn .5s ease-out both}",
    ".bf-emblem{display:block;overflow:visible}",
    ".bf-l{fill:none;stroke:url(#bfGold);stroke-width:1.3;stroke-linecap:round}",
    ".bf-vein{stroke-width:.85;opacity:.85}.bf-ant{stroke-width:1}.bf-ring{stroke-width:.6;opacity:.5}",
    ".bf-fill{fill:rgba(210,180,117,.06)}.bf-body{fill:#E6CB8E}.bf-head{fill:#F1D9A0}.bf-dot{fill:#F1D9A0}",
    ".bf-star{fill:#FFF4D2;filter:drop-shadow(0 0 5px rgba(246,226,174,.95)) drop-shadow(0 0 14px rgba(210,180,117,.6))}.bf-core{fill:#fff}",
    ".bf-veil .bf-glow{transform-box:fill-box;transform-origin:center;animation:bfBreath 2.4s ease-in-out infinite}",
    ".bf-veil .bf-wing{transform-box:view-box;transform-origin:100px 100px;animation:bfFlutter 2.4s ease-in-out infinite}",
    ".bf-veil .bf-star{transform-box:fill-box;transform-origin:center;animation:bfTwinkle 2.4s ease-in-out infinite}",
    "@keyframes bfIn{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}",
    "@keyframes bfBreath{0%,100%{transform:scale(.94);opacity:.7}50%{transform:scale(1.1);opacity:1}}",
    "@keyframes bfFlutter{0%,100%{transform:scaleX(1)}30%{transform:scaleX(.9)}60%{transform:scaleX(.97)}}",
    "@keyframes bfTwinkle{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}",
    "@media (prefers-reduced-motion:reduce){.bf-veil::before,.bf-mark,.bf-veil .bf-glow,.bf-veil .bf-wing,.bf-veil .bf-star{animation:none}.bf-veil.bf-out{transition-duration:.15s}}",
  ].join("\n");
}

// Panels that are waiting on data (the Activations / Favourites placeholder cards, the chat history drawer's "Loading conversations"):
// the same butterfly, glowing softly over the placeholder. The svg is carried inside the css as an image (with the shape styles
// embedded), so it needs no extra request and no markup.
export function panelSvgUri() {
  const shapes = loaderCss().split("\n").filter((l) => /^\.bf-(emblem|l\{|vein|fill|star\{)/.test(l)).join("");
  const svg = loaderSvg().replace(/^<svg /, "<svg xmlns=\"http://www.w3.org/2000/svg\" ").replace(/^(<svg[^>]*>)/, "$1<style>" + shapes + "</style>");
  return "data:image/svg+xml;base64," + Buffer.from(svg, "utf8").toString("base64");
}
export function panelCss() {
  const busy = '.favorites-row[aria-busy="true"],.card-grid[aria-busy="true"],.rh-bf-panel';
  const after = '.favorites-row[aria-busy="true"]::after,.card-grid[aria-busy="true"]::after,.rh-bf-panel::after';
  return [
    busy + "{position:relative}",
    after + '{content:"";position:absolute;left:50%;top:50%;width:min(70%,220px);aspect-ratio:1;transform:translate(-50%,-50%);background:url(' + panelSvgUri() + ') center/contain no-repeat;pointer-events:none;z-index:2;filter:drop-shadow(0 0 18px rgba(246,226,174,.35));animation:bfPanel 2.4s ease-in-out infinite}',
    '.favorites-row[aria-busy="true"] .rh-skeleton,.card-grid[aria-busy="true"] .rh-skeleton{opacity:.45}',
    ".rh-drawer-empty.rh-bf-panel{padding-top:176px}.rh-drawer-empty.rh-bf-panel::after{top:14px;width:150px;transform:translate(-50%,0);animation-name:bfPanelTop}",
    "@keyframes bfPanel{0%,100%{opacity:.6;transform:translate(-50%,-50%) scale(.96)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.04)}}",
    "@keyframes bfPanelTop{0%,100%{opacity:.6;transform:translate(-50%,0) scale(.96)}50%{opacity:1;transform:translate(-50%,0) scale(1.04)}}",
    "@media (prefers-reduced-motion:reduce){" + after + "{animation:none;opacity:.85}}",
  ].join("\n");
}

export const MYREV_START = "/*bf:start generated by scripts/sync-butterfly-loader.mjs, do not edit by hand*/";
export const MYREV_END = "/*bf:end*/";
export const APP_START = "<!--bf:start generated by scripts/sync-butterfly-loader.mjs, do not edit by hand-->";
export const APP_END = "<!--bf:end-->";

// The app-refresh.html piece: CSS plus the (hidden) veil. The tab-switch script that drives it lives in the app's own script (commit-specific, not generated).
export function appBlock() {
  return APP_START + "\n<style id=\"rf-bf-css\">\n" + loaderCss() + "\n" + [
    "#rf-bf{display:none;opacity:0;z-index:45;pointer-events:none;transition:opacity .26s ease}",
    "#rf-bf.bf-on{display:flex}#rf-bf.rf-in{opacity:1;transition-duration:.09s}#rf-bf .bf-mark{animation-duration:.22s}",
    // first load of the app: the butterfly screen is up from the first paint until Home is drawn (the app's own black hold sits under it)
    "#rf-bf.rf-boot{z-index:2147483000;opacity:1;transition:opacity .45s ease}#rf-bf.rf-boot .bf-mark{animation-duration:.5s}",
    "#rf-bf.rf-boot.rf-bootend{opacity:0;pointer-events:none}html.mlv5-hold #rf-bf{visibility:visible!important}",
    panelCss(),
  ].join("\n") + "\n</style>\n" +
    "<div id=\"rf-bf\" class=\"bf-veil\" aria-hidden=\"true\"><div class=\"bf-mark\">" + loaderSvg() + "</div></div>\n" +
    "<script>\n" + [
      "(function () {",
      "  // first load: show the butterfly from the first paint; it comes down when Home is drawn (window.__rfBooted), on a restored page, or after 7 s at most",
      "  try {",
      "    var e = localStorage.getItem('rh_member_email'); if (!e || e.indexOf('@') < 0) return;",
      "    var v = document.getElementById('rf-bf'); if (!v) return;",
      "    v.className = 'bf-veil bf-on rf-in rf-boot';",
      "    var done = false, iv = 0, cap = 0;",
      "    function end() {",
      "      if (done) return; done = true; clearInterval(iv); clearTimeout(cap);",
      "      v.classList.add('rf-bootend');",
      "      setTimeout(function () { v.className = 'bf-veil'; }, 520);",
      "    }",
      "    iv = setInterval(function () { if (window.__rfBooted && !document.documentElement.classList.contains('mlv5-hold')) requestAnimationFrame(function () { requestAnimationFrame(end); }); }, 60);",
      "    cap = setTimeout(end, 7000);",
      "    window.addEventListener('pageshow', function (ev) { if (ev.persisted) end(); });",
      "  } catch (x) {}",
      "})();",
    ].join("\n") + "\n<\/script>\n" + APP_END;
}

export function myrevBlock() {
  return MYREV_START + `
(function (win, doc) {
  "use strict";
  // Butterfly loader (Dec 12 2026). The welcome page's own butterfly on its dark green, with a slow glow, shown from the first moment a My Revolution
  // page starts loading until it is drawn, and the moment a link leaves for another page, so the old page never sits there looking frozen.
  // It always comes down: when the page is drawn, on a page restored from the back button, or after 9 seconds at most.
  if (win.mmBf) return;
  var SVG = ${JSON.stringify(loaderSvg())};
  var CSS = ${JSON.stringify(loaderCss())};
  var veil = null, failT = 0;
  function show() {
    if (veil) return;
    if (!doc.getElementById("mm-bf-css")) { var st = doc.createElement("style"); st.id = "mm-bf-css"; st.textContent = CSS; (doc.head || doc.documentElement).appendChild(st); }
    veil = doc.createElement("div"); veil.id = "mm-bf"; veil.className = "bf-veil"; veil.setAttribute("role", "status"); veil.setAttribute("aria-label", "Loading");
    veil.innerHTML = '<div class="bf-mark">' + SVG + "</div>";
    (doc.body || doc.documentElement).appendChild(veil);
    clearTimeout(failT); failT = setTimeout(hide, 9000);
  }
  function hide() {
    clearTimeout(failT);
    var v = veil; veil = null; if (!v) return;
    v.classList.add("bf-out");
    setTimeout(function () { if (v.parentNode) v.parentNode.removeChild(v); }, 700);
  }
  win.mmBf = { show: show, hide: hide };
  if (doc.readyState === "loading") {
    show();
    doc.addEventListener("DOMContentLoaded", function () { win.requestAnimationFrame(function () { win.requestAnimationFrame(hide); }); });
  }
  win.addEventListener("pageshow", function (e) { if (e.persisted) hide(); });
  doc.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    var u; try { u = new URL(a.href, win.location.href); } catch (x) { return; }
    if (u.origin !== win.location.origin || (u.pathname === win.location.pathname && u.search === win.location.search)) return;
    show();
    // if the page's own code cancels this navigation, take the veil down again (the welcome page's Home button handles its own navigation)
    setTimeout(function () { if (e.defaultPrevented && !a.classList.contains("wl-home")) hide(); }, 0);
  }, true);
})(window, document);
` + MYREV_END;
}

// lib/butterflyLoader.ts: the same svg and css for the Next pages (the sign-in page's "checking" screen).
export const LIB_FILE = "lib/butterflyLoader.ts";
export function libFile() {
  return "// Generated by scripts/sync-butterfly-loader.mjs from the My Revolution welcome butterfly. Do not edit by hand.\n" +
    "export const BUTTERFLY_SVG = " + JSON.stringify(loaderSvg()) + ";\n" +
    "export const BUTTERFLY_CSS = " + JSON.stringify(loaderCss()) + ";\n";
}
