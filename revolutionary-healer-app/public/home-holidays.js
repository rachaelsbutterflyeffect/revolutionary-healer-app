/* Home for the Holidays (Dec 10 2026). A regular activation, not a series. Works on app-refresh.html and the classic app.html.
   Loaded only when /api/features says homeHolidays (server time gate, lib/homeHolidays.js): everyone from 2026-12-21 13:00Z
   (8:00 AM Toronto), before that only the owner preview list. This file holds no copy and no video URL. Everything comes from
   /api/home-holidays, which answers 404 before go-live. It adds, at runtime:
     - the activation detail entry (MP4 player, same page as every other activation)
     - a Library card (Energy + Frequency and Mind + Body) with a NEW tag
     - the Home "New" card (refreshed app) and the Activations "New" card (rebuilt from the Library card by the page)
     - usage tracking: card taps by entry point, plus the normal activation open / play events */
(function () {
  if (window.__hh) return;
  if (!window.__rfFeatures || window.__rfFeatures.homeHolidays !== true) return;
  window.__hh = 1;

  var email = (typeof RH_EMAIL !== 'undefined' && RH_EMAIL) || '';
  if (!email) return;

  function track(fn) { try { fn(); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function addDetails(rec) {
    if (typeof ACTIVATION_DETAILS === 'undefined') return false;
    ACTIVATION_DETAILS[rec.slug] = {
      title: rec.title,
      description: rec.description,
      videoSrc: rec.videoSrc,
      cover: rec.cover,
      whatFor: rec.whatFor,
      whenToUseIntro: rec.whenToUseIntro,
      whenToUse: rec.whenToUse
    };
    return true;
  }

  function addLibraryCard(rec) {
    var grid = document.getElementById('activation-library-grid');
    if (!grid || grid.querySelector('[data-activation-slug="' + rec.slug + '"]')) return;
    var card = document.createElement('div');
    card.className = 'media-card hh-card';
    card.style.cursor = 'pointer';
    card.setAttribute('data-activation-slug', rec.slug);
    card.setAttribute('data-category', rec.categories.join(', '));
    card.setAttribute('data-new-until', rec.newUntil);
    card.setAttribute('data-new-added', rec.newAdded);
    card.setAttribute('data-hh-source', 'library');
    card.setAttribute('onclick', "handleActivationCardClick('" + rec.slug + "')");
    card.innerHTML =
      '<button class="heart-btn media-heart" onclick="event.stopPropagation(); toggleHeart(this)">♡</button>' +
      '<span class="new-badge" data-new-badge>NEW</span>' +
      '<div class="media-thumb" style="background-image:url(\'' + esc(rec.coverCard) + '\'); background-size:cover; background-position:center;">' +
        '<div class="play-dot"><svg width="14" height="14" viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20"/></svg></div>' +
      '</div>' +
      '<div class="media-body"><h3>' + esc(rec.title) + '</h3>' +
        '<p class="media-description">' + esc(rec.description) + '</p>' +
        '<div class="listening-status">Not started</div></div>';
    grid.insertBefore(card, grid.firstChild);
    // Classic page has no data-new-until sweep: hide the tag after the date.
    if (!document.querySelector('.mlv5-lib-new, #mlv5-lib-new')) {
      var end = Date.parse(rec.newUntil + 'T23:59:59Z');
      if (!isNaN(end) && Date.now() > end) card.querySelectorAll('[data-new-badge]').forEach(function (b) { b.hidden = true; });
    }
  }

  function homeCard(rec) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mlv5-feature hh-new-card';
    b.setAttribute('data-activation-slug', rec.slug);
    b.setAttribute('data-new-until', rec.newUntil);
    b.setAttribute('data-new-added', rec.newAdded);
    b.setAttribute('data-hh-source', 'home-new');
    b.setAttribute('data-mlv5-track', 'new-' + rec.slug);
    b.setAttribute('aria-label', 'Open ' + rec.title);
    b.setAttribute('onclick', "handleActivationCardClick('" + rec.slug + "')");
    b.innerHTML = '<span class="new-badge" data-new-badge>NEW</span>' +
      '<span class="mlv5-thumb"><img class="hh-thumb" src="' + esc(rec.coverSquare) + '" alt=""></span>' +
      '<span class="mlv5-nf"><span class="mlv5-nt">' + esc(rec.title) + '</span></span>';
    return b;
  }
  function addHomeCard(rec) {
    var sec = document.querySelector('#rf-home > .mlv5-new');
    if (!sec || sec.querySelector('.hh-new-card')) return;
    var card = homeCard(rec);
    var waits = 0;
    // The 2027 series script turns the section into a scrollable row. If it is coming, wait for it so the order is stable.
    (function place() {
      var scroll = sec.querySelector('.s2027-new-scroll');
      var series = window.__rfFeatures && window.__rfFeatures.shifting2027 === true;
      if (!scroll && series && ++waits < 60) { setTimeout(place, 100); return; }
      if (scroll) { scroll.insertBefore(card, scroll.firstChild); scroll.scrollLeft = 0; }
      else sec.insertBefore(card, sec.querySelector('.mlv5-feature') || null);
      if (typeof window.rhPaintNewBadges === 'function') window.rhPaintNewBadges();
    })();
  }

  // ---- Clicks: card taps by entry point ----
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-hh-source]');
    if (!el || (e.target.closest && e.target.closest('.heart-btn'))) return;
    var src = el.getAttribute('data-hh-source');
    if (el.closest && el.closest('#mlv5-lib-new-grid')) src = 'activations-new';
    track(function () { if (window.rhActivity && window.rhActivity.homeHolidaysCard) window.rhActivity.homeHolidaysCard(src); });
  }, true);

  // ---- Video: count plays like audio and Wistia (start, pause, ended, listened seconds) ----
  function wrapDetail(rec) {
    var orig = window.openActivationDetail;
    if (typeof orig !== 'function' || orig.__hh) return;
    var w = function (slug) {
      var r = orig.apply(this, arguments);
      if (slug === rec.slug) {
        track(function () {
          var v = document.querySelector('#activation-detail-player video');
          if (v && !v.__hhWatched && window.rhActivity && window.rhActivity.watchAudio) { v.__hhWatched = 1; window.rhActivity.watchAudio(v, slug); }
        });
      }
      return r;
    };
    w.__hh = 1;
    window.openActivationDetail = w;
  }

  function start(rec) {
    if (!addDetails(rec)) return;
    addLibraryCard(rec);
    addHomeCard(rec);
    wrapDetail(rec);
    if (typeof window.rhPaintNewBadges === 'function') window.rhPaintNewBadges();
    if (typeof window.rhLibApply === 'function') track(function () { window.rhLibApply(); });
    // A direct link (#activation-home-for-the-holidays) that arrived before this file did.
    if (location.hash === '#activation-' + rec.slug && typeof window.handleActivationCardClick === 'function') window.handleActivationCardClick(rec.slug);
  }

  function go() {
    fetch('/api/home-holidays?email=' + encodeURIComponent(email), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rec) { if (rec && rec.slug && rec.videoSrc) start(rec); })
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
