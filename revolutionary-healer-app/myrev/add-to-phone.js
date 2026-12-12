/* Onboarding: "Add the app right to your Home Screen." Shown once after the assessment is confirmed, before the homepage.
   Member picks iPhone or Android to see that phone's steps. Tracker: localStorage mm_addphone_tracker. Mock-up only. */
(function (win, doc) {
  "use strict";
  var MM = win.MM, root = doc.getElementById("ap-body");
  var KEY = "mm_addphone", TKEY = "mm_addphone_tracker";
  function read(k, d) { try { var v = JSON.parse(win.localStorage.getItem(k) || "null"); return v || d; } catch (e) { return d; } }
  function write(k, v) { try { win.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var tracker = read(TKEY, { shown: 0, iphone_steps: 0, android_steps: 0, added: 0, later: 0, events: [] });
  function track(ev) {
    tracker[ev] = (tracker[ev] || 0) + 1;
    tracker.events.push({ event: ev, at: new Date().toISOString() });
    write(TKEY, tracker);
    try { console.log("[add-to-phone tracker]", ev, JSON.stringify(tracker)); } catch (e) {}
  }
  win.MMAddPhone = { tracker: function () { return read(TKEY, null); } };

  var BFLY_INNER = '<defs><linearGradient id="apg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0C2"/><stop offset=".5" stop-color="#F7DC8A"/><stop offset="1" stop-color="#EDCB5E"/></linearGradient></defs>' +
    '<g stroke="#0A3B38" stroke-width="1" stroke-linejoin="round"><path d="M15 15.5C12.5 6.5 4 3.5 2.8 9.2 1.8 14 8.5 17 15 16.6Z" fill="url(#apg)"/><path d="M17 15.5C19.5 6.5 28 3.5 29.2 9.2 30.2 14 23.5 17 17 16.6Z" fill="url(#apg)"/><path d="M15 17.4C11.5 17.6 4.6 19.6 5.8 25.2 6.8 29.6 12.8 27.4 15 20.6Z" fill="url(#apg)"/><path d="M17 17.4C20.5 17.6 27.4 19.6 26.2 25.2 25.2 29.6 19.2 27.4 17 20.6Z" fill="url(#apg)"/></g>' +
    '<ellipse cx="16" cy="17.5" rx="1.4" ry="6.6" fill="#0A3B38"/><path d="M15.6 10.8C14.6 8.4 13.4 7 12 6.2M16.4 10.8C17.4 8.4 18.6 7 20 6.2" stroke="#0A3B38" stroke-width="1" fill="none" stroke-linecap="round"/>';
  var BFLY = '<svg viewBox="0 0 32 32">' + BFLY_INNER + '</svg>';

  // Phone home screen graphic with the Revolutionary Healer app icon.
  function phoneGraphic() {
    var apps = "";
    var pos = [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]];
    pos.forEach(function (p, i) {
      var x = 22 + p[0] * 40, y = 62 + p[1] * 50;
      apps += '<rect x="' + x + '" y="' + y + '" width="28" height="28" rx="7" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.08)"/>';
    });
    return '<div class="ap-phone" aria-hidden="true"><svg viewBox="0 0 150 250">' +
      '<defs><linearGradient id="aps" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E6A64"/><stop offset="1" stop-color="#073E3B"/></linearGradient>' +
      '<linearGradient id="api" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1C8F86"/><stop offset="1" stop-color="#0B4F4B"/></linearGradient></defs>' +
      '<rect x="6" y="4" width="138" height="242" rx="26" fill="url(#aps)" stroke="#F0D58A" stroke-width="2.5"/>' +
      '<rect x="56" y="12" width="38" height="8" rx="4" fill="#052E2C"/>' +
      '<text x="75" y="42" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" fill="#FFF0C2" opacity=".85">9:41</text>' +
      apps +
      '<g class="ap-appicon"><clipPath id="apclip"><rect x="57" y="57" width="38" height="38" rx="8.6"/></clipPath>' +
      '<image href="assets/rh-app-icon.png" x="57" y="57" width="38" height="38" clip-path="url(#apclip)" preserveAspectRatio="xMidYMid slice"/>' +
      '<rect x="57" y="57" width="38" height="38" rx="8.6" fill="none" stroke="rgba(247,220,138,.55)" stroke-width="1"/></g>' +
      '<text x="76" y="106" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.5" fill="#FFF0C2">Revolutionary Healer</text>' +
      '<rect x="16" y="196" width="118" height="40" rx="16" fill="rgba(255,240,194,.12)"/>' +
      '<rect x="24" y="202" width="28" height="28" rx="7" fill="rgba(255,255,255,.08)"/><rect x="61" y="202" width="28" height="28" rx="7" fill="rgba(255,255,255,.08)"/><rect x="98" y="202" width="28" height="28" rx="7" fill="rgba(255,255,255,.08)"/>' +
      '</svg></div>';
  }

  var IC = {
    share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4" fill="none" stroke="#F7DC8A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10H5v11h14V10h-1" fill="none" stroke="#F7DC8A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="#F7DC8A" stroke-width="1.8"/><path d="M12 8v8M8 12h8" stroke="#F7DC8A" stroke-width="1.8" stroke-linecap="round"/></svg>',
    add: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#F7DC8A" stroke-width="1.8"/><path d="M8 12.5l2.7 2.7L16.5 9" fill="none" stroke="#F7DC8A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    dots: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2" fill="#F7DC8A"/><circle cx="12" cy="12" r="2" fill="#F7DC8A"/><circle cx="12" cy="19" r="2" fill="#F7DC8A"/></svg>',
    install: '<svg viewBox="0 0 24 24"><path d="M12 3v11M8 10.5l4 4 4-4" fill="none" stroke="#F7DC8A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 16v4h16v-4" fill="none" stroke="#F7DC8A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  var STEPS = {
    iphone: { title: "On iPhone", steps: [[IC.share, "Tap the <b>Share</b> button"], [IC.plus, "Tap <b>Add to Home Screen</b>"], [IC.add, "Tap <b>Add</b>"]] },
    android: { title: "On Android", steps: [[IC.dots, "Tap the <b>⋮</b> menu"], [IC.install, "Tap <b>Add to Home screen</b> or <b>Install</b>"], [IC.add, "Tap <b>Add</b>"]] }
  };

  var view = "choose";
  function bottom() {
    return '<button type="button" class="ann-btn ap-added" data-ap="added">I’ve added it</button>' +
      '<button type="button" class="ann-later" data-ap="later">I’ll do it later</button>';
  }
  function render() {
    var h = "";
    if (view === "choose") {
      h += phoneGraphic();
      h += '<h1 class="ap-h1">Add the app right to your Home Screen.</h1>';
      h += '<p class="ap-sub">Your daily check-in is right there, one tap away.</p>';
      h += '<p class="ap-pick">Which phone do you have?</p>';
      h += '<div class="ap-choices"><button type="button" class="ap-choice" data-ap="iphone">iPhone</button><button type="button" class="ap-choice" data-ap="android">Android</button></div>';
      h += '<div class="ap-bottom">' + bottom() + "</div>";
    } else {
      var s = STEPS[view];
      h += '<button type="button" class="ap-back" data-ap="back">‹ Back</button>';
      h += '<h1 class="ap-h1 ap-h1-steps">' + s.title + '</h1>';
      h += '<ol class="ap-steps">' + s.steps.map(function (st, i) {
        return '<li><span class="ap-num">' + (i + 1) + '</span><span class="ap-ic" aria-hidden="true">' + st[0] + '</span><span class="ap-txt">' + st[1] + "</span></li>";
      }).join("") + "</ol>";
      h += '<div class="ap-bottom">' + bottom() + "</div>";
    }
    root.innerHTML = h;
  }
  function goHome() { win.location.href = MM.href("home.html") + (MM.href("home.html").indexOf("?") > -1 ? "&" : "?") + "from=addphone"; }
  root.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-ap]"); if (!b) return;
    var a = b.getAttribute("data-ap");
    if (a === "iphone" || a === "android") { view = a; track(a + "_steps"); render(); win.scrollTo(0, 0); return; }
    if (a === "back") { view = "choose"; render(); return; }
    if (a === "added") { write(KEY, { added: true, at: new Date().toISOString() }); track("added"); goHome(); return; }
    if (a === "later") { track("later"); goHome(); return; }
  });
  track("shown");
  render();
})(window, document);
