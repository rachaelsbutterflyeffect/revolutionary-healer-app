/* Shifting into 2027 Experience (Dec 9 2026). Loaded only when /api/features says shifting2027
   (SHIFTING_2027_EXPERIENCE: off | list + SHIFTING_2027_EXPERIENCE_ALLOWLIST | on). See lib/features.js.
   - Home: cover graphic directly above the 2027 Energy Reading row.
   - Home "New" and Activations "New": scrollable row, #1 the series, then Worthiness, then Nervous System Expansion.
   - Series screen in the Reset and Restore layout, three days:
       Day 1 Leave it in 2026 activation (MP4 on Vercel Blob)  -> activation detail page
       Day 2 2027 Energy Reading                               -> activation detail page with a button to the reading
       Day 3 Shifting into 2027 activation (MP4 on Vercel Blob) -> activation detail page
   - Activations page: the same "← Home" button the other screens use. */
(function () {
  if (window.__s2027) return;
  if (!window.__rfFeatures || window.__rfFeatures.shifting2027 !== true) return;
  window.__s2027 = 1;

  // Videos: compressed 1080p H.264 copies on the project's Vercel Blob store.
  var VIDEO = {
    d1: window.S2027_VIDEO_D1 || 'https://veexrgmwlymnabzt.public.blob.vercel-storage.com/s2027/leave-it-in-2026.mp4',
    d3: window.S2027_VIDEO_D3 || 'https://veexrgmwlymnabzt.public.blob.vercel-storage.com/s2027/shifting-into-2027-activation.mp4'
  };
  var READING_URL = '/energy-reading-2027.html?optin=done&from=app';
  var NEW_UNTIL = '2027-01-31';
  var SERIES_SLUG = 'shifting-into-2027-experience';
  var WIDE_WEBP = '/images/covers/s2027-activations-wide.webp';
  var WIDE_JPG = '/images/covers/s2027-activations-wide.jpg';

  var ITEMS = [
    { id: 'd1', label: 'Day 1', title: 'Leave it in 2026 Activation', len: '14 min', slug: 'leave-it-in-2026-activation', thumb: '/images/covers/leave-it-in-2026-activation-640.jpg' },
    { id: 'd2', label: 'Day 2', title: '2027 Energy Reading', len: 'Your personalized reading', slug: 'energy-reading-2027', thumb: '/images/er2027-home.jpg' },
    { id: 'd3', label: 'Day 3', title: 'Shifting into 2027 Activation', len: '15 min', slug: 'shifting-into-2027-activation', thumb: '/images/covers/shifting-into-2027-activation-640.jpg' }
  ];

  function track(fn) { try { fn(); } catch (e) {} }
  function cardTap(source) { track(function () { if (window.rhActivity && window.rhActivity.shifting2027Card) window.rhActivity.shifting2027Card(source); }); }
  function itemTap(id) { track(function () { if (window.rhActivity && window.rhActivity.shifting2027Item) window.rhActivity.shifting2027Item(id); }); }

  // ---- Library entries (runtime only, so they exist only for members who can see the series) ----
  function addLibraryEntries() {
    if (typeof ACTIVATION_DETAILS === 'undefined') return;
    ACTIVATION_DETAILS['leave-it-in-2026-activation'] = {
      title: 'Leave it in 2026 Activation',
      description: 'A guided activation to help you leave behind what you are ready to release from 2026 as you move toward the new year.',
      videoSrc: VIDEO.d1,
      cover: '/images/covers/leave-it-in-2026-activation.jpg',
      whatFor: 'Use this when you are ready to set down what you have been carrying from 2026 and make room for what comes next.',
      whenToUse: ['Day 1 of Shifting into 2027 Experience.', 'When you feel ready to close out 2026.', 'Before you open your 2027 Energy Reading.']
    };
    ACTIVATION_DETAILS['energy-reading-2027'] = {
      title: '2027 Energy Reading',
      description: 'Your personalized 2027 Energy Reading. It shows what is coming for you next year and how to step into your highest timeline.',
      cover: '/images/er2027-home.jpg',
      readingLink: true,
      whatFor: 'Use this when you want to see what is coming for you in 2027 and how to step into your highest timeline.',
      whenToUse: ['Day 2 of Shifting into 2027 Experience.', 'After the Leave it in 2026 activation.', 'When you want a clear picture of the year ahead.']
    };
    ACTIVATION_DETAILS['shifting-into-2027-activation'] = {
      title: 'Shifting into 2027 Activation',
      description: 'A guided activation to support you as you shift into 2027.',
      videoSrc: VIDEO.d3,
      cover: '/images/covers/shifting-into-2027-activation.jpg',
      whatFor: 'Use this when you are ready to step into 2027 and settle into the energy of the new year.',
      whenToUse: ['Day 3 of Shifting into 2027 Experience.', 'After your 2027 Energy Reading.', 'Whenever you want support moving into the new year.']
    };
  }

  // ---- Home cover graphic, directly above the 2027 Energy Reading row ----
  function addHomeCover() {
    var er = document.getElementById('er2027-home');
    if (!er || document.getElementById('s2027-home')) return;
    var sec = document.createElement('section');
    sec.className = 's2027-home';
    sec.id = 's2027-home';
    sec.setAttribute('aria-label', 'Shifting into 2027 Experience');
    sec.innerHTML =
      '<button type="button" class="s2027-cover-card" data-rf-go="s2027" data-s2027-source="home-cover" aria-label="Open Shifting into 2027 Experience">' +
      '<span class="new-badge">NEW</span>' +
      '<picture><source type="image/webp" srcset="/images/s2027-cover.webp">' +
      '<img src="/images/s2027-cover.jpg" srcset="/images/s2027-cover-640.jpg 640w, /images/s2027-cover.jpg 1254w" sizes="(min-width: 640px) 600px, 100vw" width="1254" height="1254" alt="Shifting into 2027 Experience. Rachael smiles in a cozy cream sweater beside a glowing gold 2027, with winter flowers, snowy trees and a lantern.">' +
      '</picture></button>';
    er.parentNode.insertBefore(sec, er);
  }

  // ---- Series screen (same layout as Reset and Restore) ----
  function addSeriesScreen() {
    if (document.getElementById('s2027')) return;
    var rr = document.getElementById('rf-rr');
    if (!rr) return;
    var head = document.createElement('div');
    head.className = 'rf-screen';
    head.id = 's2027-head';
    head.innerHTML = '<button type="button" class="rf-back" id="s2027-back">← Home</button>' +
      '<h2 class="rf-ttl">Shifting into 2027 Experience</h2>';
    var body = document.createElement('section');
    body.className = 'rf-screen';
    body.id = 's2027';
    body.setAttribute('aria-label', 'Shifting into 2027 Experience');
    var rows = ITEMS.map(function (it) {
      return '<button type="button" class="rr-row" data-s2027="' + it.id + '" data-s2027-slug="' + it.slug + '">' +
        '<span class="s2027-thumb" aria-hidden="true"><img src="' + it.thumb + '" alt="" loading="lazy"></span>' +
        '<div class="rr-row-meta"><p class="rr-row-label">' + it.label + '</p><p class="rr-row-title">' + it.title + '</p><div class="rr-row-len">' + it.len + '</div></div>' +
        '<span class="rr-play" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24"><polygon points="7,4 21,12 7,20" fill="currentColor"/></svg></span>' +
        '</button>';
    }).join('');
    body.innerHTML = '<p class="rr-lead">Make your transition into the new year feel effortless while you\'re on your highest timeline.</p>' + rows;
    rr.parentNode.insertBefore(head, rr.nextSibling);
    head.parentNode.insertBefore(body, head.nextSibling);
  }

  // ---- Done state (same idea as Reset and Restore's rr_done, its own key) ----
  function doneSet() { try { return JSON.parse(localStorage.getItem('s2027_done') || '{}') || {}; } catch (e) { return {}; } }
  function markDone(id) { var d = doneSet(); d[id] = 1; try { localStorage.setItem('s2027_done', JSON.stringify(d)); } catch (e) {} paintDone(); }
  var CHECK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="4,12 10,18 20,6"/></svg>';
  var PLAY = '<svg width="16" height="16" viewBox="0 0 24 24"><polygon points="7,4 21,12 7,20" fill="currentColor"/></svg>';
  function paintDone() {
    var d = doneSet();
    document.querySelectorAll('#s2027 .rr-row').forEach(function (row) {
      var on = !!d[row.getAttribute('data-s2027')];
      row.classList.toggle('done', on);
      var play = row.querySelector('.rr-play');
      if (play) play.innerHTML = on ? CHECK : PLAY;
    });
  }

  // ---- Home "New": scrollable row ----
  function seriesNewCard() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mlv5-feature s2027-new-card';
    b.setAttribute('data-rf-go', 's2027');
    b.setAttribute('data-s2027-source', 'home-new');
    b.setAttribute('data-activation-slug', SERIES_SLUG);
    b.setAttribute('data-new-until', NEW_UNTIL);
    b.setAttribute('data-new-added', '2026-12-09');
    b.setAttribute('aria-label', 'Open Shifting into 2027 Experience');
    b.innerHTML = '<span class="new-badge" data-new-badge>NEW</span>' +
      '<span class="mlv5-thumb"><img src="/images/covers/shifting-into-2027-experience.jpg" alt=""></span>' +
      '<span class="mlv5-nf"><span class="mlv5-nt">Shifting into 2027 Experience</span></span>';
    return b;
  }
  function renewNew(el) {
    if (!el) return;
    el.setAttribute('data-new-until', NEW_UNTIL);
    el.querySelectorAll('[data-new-badge]').forEach(function (b) { b.hidden = false; });
  }
  function homeNewRow() {
    var sec = document.querySelector('#rf-home > .mlv5-new');
    if (!sec || sec.querySelector('.s2027-new-scroll')) return;
    var scroll = document.createElement('div');
    scroll.className = 's2027-new-scroll';
    var cards = Array.prototype.slice.call(sec.querySelectorAll(':scope > .mlv5-feature'));
    var worth = cards.filter(function (c) { return c.getAttribute('data-mlv5-track') === 'new-worthiness'; })[0];
    var nerv = cards.filter(function (c) { return c.getAttribute('data-mlv5-track') === 'new-nervous-system-expansion'; })[0];
    scroll.appendChild(seriesNewCard());
    if (worth) { renewNew(worth); scroll.appendChild(worth); }
    if (nerv) { renewNew(nerv); scroll.appendChild(nerv); }
    cards.forEach(function (c) { if (c !== worth && c !== nerv) scroll.appendChild(c); });
    sec.appendChild(scroll);
  }

  // ---- Activations "New": same order ----
  function activationsNew() {
    ['worthiness', 'nervous-system-expansion'].forEach(function (slug) {
      document.querySelectorAll('#activation-library-grid .media-card[data-activation-slug="' + slug + '"]').forEach(renewNew);
    });
    if (typeof window.rhFillLibraryNew !== 'function' || window.rhFillLibraryNew.__s2027) {
      if (typeof window.rhPaintNewBadges === 'function') window.rhPaintNewBadges();
      return;
    }
    var orig = window.rhFillLibraryNew;
    var wrapped = function () {
      var r = orig.apply(this, arguments);
      try { orderLibraryNew(); } catch (e) {}
      return r;
    };
    wrapped.__s2027 = 1;
    window.rhFillLibraryNew = wrapped;
    if (typeof window.rhPaintNewBadges === 'function') window.rhPaintNewBadges(); else orderLibraryNew();
  }
  function orderLibraryNew() {
    var host = document.getElementById('mlv5-lib-new');
    var grid = document.getElementById('mlv5-lib-new-grid');
    if (!host || !grid) return;
    var card = grid.querySelector('[data-lib-new][data-activation-slug="' + SERIES_SLUG + '"]');
    if (!card) {
      card = document.createElement('div');
      card.className = 'media-card';
      card.setAttribute('data-lib-new', '1');
      card.setAttribute('data-activation-slug', SERIES_SLUG);
      card.setAttribute('data-rf-go', 's2027');
      card.setAttribute('data-s2027-source', 'activations-new');
      card.style.cursor = 'pointer';
      card.innerHTML = '<span class="new-badge" data-new-badge>NEW</span>' +
        '<div class="media-thumb">' +
        '<div class="play-dot"><svg width="14" height="14" viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20"/></svg></div></div>' +
        '<div class="media-body"><h3>Shifting into 2027 Experience</h3><p class="media-description">Three days to step into your highest timeline.</p></div>';
    }
    // The builder titles any non-library card "Reset and Restore"; fix ours.
    var h = card.querySelector('h3'); if (h) h.textContent = 'Shifting into 2027 Experience';
    var dsc = card.querySelector('.media-description'); if (dsc) dsc.textContent = 'Three days to step into your highest timeline.';
    // Dec 10 2026 (Rachael): her wide 16:9 graphic on the Activations New series card only. Home keeps the square cover.
    var thumb = card.querySelector('.media-thumb');
    if (thumb) {
      thumb.style.backgroundImage = 'none';
      var poster = thumb.querySelector('img.media-poster');
      if (!poster) { poster = document.createElement('img'); poster.className = 'media-poster'; poster.alt = ''; poster.decoding = 'async'; thumb.insertBefore(poster, thumb.firstChild); }
      poster.onerror = function () { poster.onerror = null; poster.removeAttribute('srcset'); poster.setAttribute('src', WIDE_JPG); };
      if (poster.getAttribute('src') !== WIDE_WEBP) poster.setAttribute('src', WIDE_WEBP);
      poster.width = 1200; poster.height = 676;
    }
    // Dec 13 2026 (Rachael): the New row is rebuilt from the Home "New" cards, which makes a plain copy of the
    // series card without these two attributes, so the tap did nothing. Put them back every time.
    card.setAttribute('data-rf-go', 's2027');
    card.setAttribute('data-s2027-source', 'activations-new');
    grid.insertBefore(card, grid.firstChild);
    var order = [SERIES_SLUG, 'worthiness', 'nervous-system-expansion'];
    order.forEach(function (slug) {
      var c = grid.querySelector('[data-lib-new][data-activation-slug="' + slug + '"]');
      if (c) { c.querySelectorAll('[data-new-badge], .new-badge').forEach(function (b) { b.hidden = false; }); grid.appendChild(c); }
    });
    host.hidden = grid.children.length === 0;
  }

  // ---- Activations page: "← Home" ----
  function activationsHomeBack() {
    var wrap = document.querySelector('#activations-page > .wrap');
    if (!wrap || document.getElementById('s2027-act-home')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 's2027-act-home';
    b.className = 'rf-back s2027-act-home';
    b.setAttribute('data-rf-go', 'home');
    b.textContent = '← Home';
    wrap.insertBefore(b, wrap.firstChild);
  }

  // ---- Detail page: Day 2 reading button, and Back returns to the series ----
  var detailFromSeries = false;
  function detailBack() { return document.querySelector('#activation-detail-page > .wrap > .page-back'); }
  function paintDetailExtras(slug) {
    var player = document.getElementById('activation-detail-player');
    var old = document.getElementById('s2027-reading-btn');
    if (old) old.remove();
    var a = (typeof ACTIVATION_DETAILS !== 'undefined') ? ACTIVATION_DETAILS[slug] : null;
    if (a && a.readingLink && player) {
      if (!player.innerHTML.trim() || player.querySelector('.rh-player-fallback')) {
        player.innerHTML = '<img class="rh-player-poster" alt="" src="/images/er2027-home.jpg">';
      }
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 's2027-reading-btn';
      btn.className = 's2027-reading-btn';
      btn.textContent = 'Open your 2027 Energy Reading';
      btn.onclick = function () { itemTap('d2'); window.location.href = READING_URL; };
      player.parentNode.insertBefore(btn, player.nextSibling);
    }
    var back = detailBack();
    if (back) {
      if (detailFromSeries) {
        if (!back.getAttribute('data-s2027-orig')) { back.setAttribute('data-s2027-orig', back.textContent); }
        back.textContent = '← Shifting into 2027 Experience';
      } else if (back.getAttribute('data-s2027-orig')) {
        back.textContent = back.getAttribute('data-s2027-orig');
        back.removeAttribute('data-s2027-orig');
      }
    }
  }
  function wrapDetail() {
    var orig = window.openActivationDetail;
    if (typeof orig !== 'function' || orig.__s2027) return;
    var w = function (slug) {
      var r = orig.apply(this, arguments);
      try { paintDetailExtras(slug); } catch (e) {}
      return r;
    };
    w.__s2027 = 1;
    window.openActivationDetail = w;
  }

  // ---- Clicks ----
  var seriesFrom = 'home';
  document.addEventListener('click', function (e) {
    var back = e.target.closest && e.target.closest('#activation-detail-page > .wrap > .page-back');
    if (back && detailFromSeries) {
      e.preventDefault(); e.stopPropagation();
      detailFromSeries = false;
      paintDetailExtras('');
      if (typeof window.hideAllPages === 'function') window.hideAllPages();
      if (typeof window.rfGo === 'function') window.rfGo('s2027');
      return;
    }
    var opener = e.target.closest && e.target.closest('[data-rf-go="s2027"]');
    // Safety net: the Activations New series card, even if its attributes were lost in a rebuild.
    if (!opener && e.target.closest) {
      var lc = e.target.closest('#mlv5-lib-new-grid [data-activation-slug="' + SERIES_SLUG + '"]');
      if (lc && !(e.target.closest('.heart-btn'))) {
        lc.setAttribute('data-rf-go', 's2027');
        lc.setAttribute('data-s2027-source', 'activations-new');
        opener = lc;
      }
    }
    if (opener) {
      var src = opener.getAttribute('data-s2027-source') || 'home-cover';
      cardTap(src);
      seriesFrom = src === 'activations-new' ? 'lib' : 'home';
      // Dec 12 2026 (Rachael): from the Activations page the series screen opened behind the page, so the card looked dead.
      // Close the open page first; the app's data-rf-go handler then switches to the s2027 screen.
      if (src === 'activations-new' && typeof window.showMain === 'function') { try { window.showMain(); } catch (x) {} }
      var sb = document.getElementById('s2027-back');
      if (sb) { sb.textContent = seriesFrom === 'lib' ? '← Activations' : '← Home'; }
      paintDone();
      return; // data-rf-go handler in the app switches to the s2027 screen
    }
    var sb2 = e.target.closest && e.target.closest('#s2027-back');
    if (sb2) {
      e.preventDefault();
      if (seriesFrom === 'lib' && typeof window.showPage === 'function') window.showPage('activations-page');
      else if (typeof window.showMain === 'function') window.showMain();
      return;
    }
    var row = e.target.closest && e.target.closest('#s2027 .rr-row');
    if (!row) return;
    e.preventDefault();
    var id = row.getAttribute('data-s2027');
    var slug = row.getAttribute('data-s2027-slug');
    itemTap(id);
    markDone(id);
    detailFromSeries = true;
    if (typeof window.handleActivationCardClick === 'function') window.handleActivationCardClick(slug);
  }, true);

  function start() {
    addLibraryEntries();
    addHomeCover();
    addSeriesScreen();
    homeNewRow();
    activationsHomeBack();
    wrapDetail();
    activationsNew();
    paintDone();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
