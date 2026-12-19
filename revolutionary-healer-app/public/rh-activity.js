// Future activity only. No email is sent. A random device id is not a member.
(function (root, factory) {
    var api = factory();
    if (typeof module !== "undefined" && module.exports) module.exports = api;
    if (root && root.document) root.rhActivity = api.attach(root);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    function uuid() {
        if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
        var bytes = [];
        for (var i = 0; i < 16; i++) bytes.push(Math.floor(Math.random() * 256));
        bytes[6] = (bytes[6] & 15) | 64;
        bytes[8] = (bytes[8] & 63) | 128;
        var hex = bytes.map(function (b) { return (b < 16 ? "0" : "") + b.toString(16); }).join("");
        return hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-" + hex.slice(12, 16) + "-" + hex.slice(16, 20) + "-" + hex.slice(20);
    }
    function createClient(opts) {
        var now = opts.now, send = opts.send, queue = [], play = null, lastNav = "", foregroundSince = 0, backgroundSince = 0, hidden = false, audioOn = false, lastFlush = 0, retryTimer = 0, revKey = "\u0000", revAt = 0, usageKey = "\u0000", usageAt = 0;
        // A growing wait after a 429 or server error, so a refusal never turns
        // into a retry loop. Unsent events wait in the queue (and in storage).
        var QUEUE_MAX = 200, RETRY_BASE = 15000, RETRY_MAX = 300000;
        var laterTimer = 0, failures = 0, blockedUntil = 0, dropped = 0;
        var schedule = opts.schedule || function (fn, ms) { return setTimeout(fn, ms); };
        function later(ms) {
            if (laterTimer || retryTimer) return;
            laterTimer = schedule(function () { laterTimer = 0; flush(true); }, Math.max(50, ms)) || 1;
        }
        function trim() {
            if (queue.length > QUEUE_MAX) { dropped += queue.length - QUEUE_MAX; queue.splice(0, queue.length - QUEUE_MAX); }
        }
        function persist() {
            if (!opts.storage) return;
            try { opts.storage.save(queue); } catch (e) {}
        }
        function restore() {
            if (!opts.storage) return;
            try {
                var saved = opts.storage.load();
                if (Array.isArray(saved) && saved.length) {
                    var seen = {};
                    queue.forEach(function (e) { seen[e.eventId] = 1; });
                    queue = saved.filter(function (e) { return e && e.eventId && !seen[e.eventId] && e.deviceId === deviceId(); }).concat(queue);
                    trim();
                }
            } catch (e) {}
        }
        var REV_DEDUPE_MS = 300;
        function clip(value) {
            return String(value == null ? "" : value).replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
        }
        function once(key) {
            var t = now();
            if (key === usageKey && t - usageAt < REV_DEDUPE_MS) return false;
            usageKey = key;
            usageAt = t;
            return true;
        }
        function safeFlush() {
            try { return flush(true); } catch (e) { return Promise.resolve(); }
        }
        function deviceId() { return opts.deviceId; }
        function push(event) {
            event.eventId = uuid();
            event.deviceId = deviceId();
            queue.push(event);
            trim();
            persist();
            if (event.event === "activation_play" || event.event === "finder_complete" || event.event === "gap_complete" || event.event === "presence") return flush(true);
            return Promise.resolve();
        }
        function scheduleRetry(wait) {
            if (retryTimer) return;
            if (!(wait > 0)) wait = Math.max(50, 15000 - (now() - lastFlush) + 50);
            retryTimer = schedule(function () { retryTimer = 0; flush(true); }, wait) || 1;
        }
        function flush(force) {
            if (!queue.length) return Promise.resolve();
            if (retryTimer) return Promise.resolve();
            var t = now();
            if (t < blockedUntil) { later(blockedUntil - t); return Promise.resolve(); }
            if (!force && t - lastFlush < 15000) return Promise.resolve();
            var batch = queue.splice(0, 8);
            lastFlush = t;
            return send(batch).then(function () {
                failures = 0;
                persist();
            }, function (err) {
                queue = batch.concat(queue);
                trim();
                persist();
                failures++;
                var status = err && err.status;
                if (status >= 400 && status < 500 && status !== 429 && status !== 408) {
                    // The server will never accept this batch; drop it rather than retry forever.
                    queue.splice(0, batch.length);
                    failures = 0;
                    persist();
                    return;
                }
                var wait = Math.min(RETRY_MAX, RETRY_BASE * Math.pow(2, failures - 1));
                if (err && err.retryAfterMs > 0) wait = Math.max(wait, err.retryAfterMs);
                wait += Math.floor(Math.random() * 1000);
                blockedUntil = now() + wait;
                scheduleRetry(wait);
            });
        }
        function credit(mediaTime, evenIfPaused) {
            if (!play) return;
            if (!play.playing && !evenIfPaused) return;
            var t = now();
            var wall = Math.max(0, (t - play.mark) / 1000);
            var position = typeof mediaTime === "number" ? mediaTime : play.media;
            var moved = position - play.media;
            if (moved > 0.05) play.listened += Math.min(moved, wall + 0.35);
            else if (moved < -0.35) play.listened += Math.min(wall, 120);
            play.mark = t;
            play.media = position;
        }
        function playPayload(state) {
            return { event: "activation_play", playId: play.playId, slug: play.slug, state: state, listenedSeconds: Math.round(play.listened * 10) / 10, durationSeconds: play.duration };
        }
        function checkpoint(mediaTime) {
            if (!play) return Promise.resolve();
            credit(typeof mediaTime === "number" ? mediaTime : play.media, true);
            return push(playPayload("pause"));
        }
        return {
            deviceId: deviceId,
            open: function (slug, entry) { return push({ event: "activation_open", slug: slug, entry: entry || "" }); },
            recommendShown: function (slug) {
                try {
                    if (!slug) return Promise.resolve();
                    push({ event: "activation_recommend_shown", slug: slug, entry: "chat" });
                } catch (e) {}
                return safeFlush();
            },
            recommendClick: function (slug) {
                try {
                    if (!slug) return Promise.resolve();
                    push({ event: "activation_recommend_click", slug: slug, entry: "chat" });
                } catch (e) {}
                return safeFlush();
            },
            favorite: function (slug, on) { return push({ event: on ? "favorite_add" : "favorite_remove", slug: slug }); },
            nav: function (screen, section) {
                try {
                    var name = "";
                    if (typeof section === "string") name = section.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
                    if (screen === "my-revolution") {
                        var t = now();
                        if (!(name === revKey && t - revAt < REV_DEDUPE_MS)) {
                            revKey = name;
                            revAt = t;
                            lastNav = screen;
                            var row = { event: "nav", screen: screen };
                            if (name) row.section = name;
                            push(row);
                        }
                    } else if (screen && screen !== lastNav) {
                        lastNav = screen;
                        revKey = "\u0000";
                        revAt = 0;
                        push({ event: "nav", screen: screen });
                    }
                } catch (e) {}
                try {
                    if (play) return checkpoint(play.media);
                    return flush(true);
                } catch (e2) {
                    return Promise.resolve();
                }
            },
            chatCard: function (card) {
                try {
                    var label = clip(card);
                    if (!label || !once("chat\n" + label)) return Promise.resolve();
                    push({ event: "chat_card_tap", card: label });
                } catch (e) {}
                return safeFlush();
            },
            layoutTap: function (target) {
                try {
                    var label = clip(target);
                    if (!label || !once("layout\n" + label)) return Promise.resolve();
                    push({ event: "layout_tap", target: label });
                } catch (e) {}
                return safeFlush();
            },
            libNewView: function () {
                try {
                    if (!once("lib_new_view")) return Promise.resolve();
                    push({ event: "lib_new_view" });
                } catch (e) {}
                return safeFlush();
            },
            libNewTap: function (slug) {
                try {
                    var name = clip(slug).toLowerCase();
                    if (!name || !once("lib_new_tap\n" + name)) return Promise.resolve();
                    push({ event: "lib_new_tap", slug: name });
                } catch (e) {}
                return safeFlush();
            },
            getAppView: function () {
                try {
                    if (!once("get_the_app_view")) return Promise.resolve();
                    push({ event: "get_the_app_view" });
                } catch (e) {}
                return safeFlush();
            },
            getAppTap: function () {
                try {
                    if (!once("get_the_app_tap")) return Promise.resolve();
                    push({ event: "get_the_app_tap" });
                } catch (e) {}
                return safeFlush();
            },
            energyReading2027View: function () {
                try {
                    if (!once("energy_reading_2027_view")) return Promise.resolve();
                    push({ event: "energy_reading_2027_view" });
                } catch (e) {}
                return safeFlush();
            },
            energyReading2027Tap: function () {
                try {
                    if (!once("energy_reading_2027_tap")) return Promise.resolve();
                    push({ event: "energy_reading_2027_tap" });
                } catch (e) {}
                return safeFlush();
            },
            energyReading2027Open: function () {
                try {
                    if (!once("energy_reading_2027_open")) return Promise.resolve();
                    push({ event: "energy_reading_2027_open" });
                } catch (e) {}
                return safeFlush();
            },
            energyReading2027Ground: function () {
                try {
                    if (!once("energy_reading_2027_ground")) return Promise.resolve();
                    push({ event: "energy_reading_2027_ground" });
                } catch (e) {}
                return safeFlush();
            },
            energyReading2027Ring: function (step) {
                try {
                    var name = clip(step);
                    if (name !== "name" && name !== "time" && name !== "location") return Promise.resolve();
                    if (!once("energy_reading_2027_ring\n" + name)) return Promise.resolve();
                    push({ event: "energy_reading_2027_ring", step: name });
                } catch (e) {}
                return safeFlush();
            },
            energyReading2027Part: function (step) {
                try {
                    var name = clip(step);
                    if (name !== "personal" && name !== "growth" && name !== "expansion") return Promise.resolve();
                    if (!once("energy_reading_2027_part\n" + name)) return Promise.resolve();
                    push({ event: "energy_reading_2027_part", step: name });
                } catch (e) {}
                return safeFlush();
            },
            energyReading2027Seal: function () {
                try {
                    if (!once("energy_reading_2027_seal")) return Promise.resolve();
                    push({ event: "energy_reading_2027_seal" });
                } catch (e) {}
                return safeFlush();
            },
            energyReading2027OfferClick: function () {
                try {
                    if (!once("energy_reading_2027_offer_click")) return Promise.resolve();
                    push({ event: "energy_reading_2027_offer_click" });
                } catch (e) {}
                return flush(true);
            },
            energyReading2027EmailTap: function () {
                try {
                    if (!once("energy_reading_2027_email_tap")) return Promise.resolve();
                    push({ event: "energy_reading_2027_email_tap" });
                } catch (e) {}
                return flush(true);
            },
            energyReading2027HomeTap: function () {
                try {
                    if (!once("energy_reading_2027_home_tap")) return Promise.resolve();
                    push({ event: "energy_reading_2027_home_tap" });
                } catch (e) {}
                return flush(true);
            },
            energyReading2027BundleView: function () {
                try {
                    if (!once("energy_reading_2027_bundle_view")) return Promise.resolve();
                    push({ event: "energy_reading_2027_bundle_view" });
                } catch (e) {}
                return safeFlush();
            },
            energyReading2027BundleTap: function () {
                try {
                    if (!once("energy_reading_2027_bundle_tap")) return Promise.resolve();
                    push({ event: "energy_reading_2027_bundle_tap" });
                } catch (e) {}
                return flush(true);
            },
            goDeeperBook: function (source) {
                try {
                    var where = clip(source) || "book-1-1";
                    if (!once("go_deeper_book_tap\n" + where)) return Promise.resolve();
                    push({ event: "go_deeper_book_tap", source: where });
                } catch (e) {}
                return safeFlush();
            },
            programFinder: function (source, kind) {
                try {
                    var where = clip(source) || "program-finder";
                    var event = kind === "offer" ? "program_finder_offer" : "program_finder_tap";
                    if (!once(event + "\n" + where)) return Promise.resolve();
                    push({ event: event, source: where });
                } catch (e) {}
                return safeFlush();
            },
            sectionOpen: function (which) {
                try {
                    var event = which === "codes" ? "my_codes_open" : "my_gaps_open";
                    if (!once(event)) return Promise.resolve();
                    push({ event: event, source: "my-revolution" });
                } catch (e) {}
                return safeFlush();
            },
            finderStart: function () {
                try {
                    if (!once("activation_finder_start")) return Promise.resolve();
                    push({ event: "activation_finder_start" });
                } catch (e) {}
                return safeFlush();
            },
            finderDone: function (activation, deferFlush) {
                try {
                    var name = clip(activation);
                    if (!once("activation_finder_complete\n" + name)) return Promise.resolve();
                    var row = { event: "activation_finder_complete" };
                    if (name) row.activation = name;
                    push(row);
                } catch (e) {}
                if (deferFlush) return Promise.resolve();
                return safeFlush();
            },
            finder: function (result) { return push({ event: "finder_complete", slug: result.slug, scores: result.scores, bodyOrMind: result.bm, pace: result.sm }); },
            resetDay: function (dayId) { return push({ event: "reset_day", dayId: dayId }); },
            shifting2027Card: function (source) { return push({ event: "shifting_2027_card_tap", source: source }); },
            homeHolidaysCard: function (source) { return push({ event: "home_holidays_card_tap", source: source }); },
            myRevolution: function (step, opts) {
                try {
                    var name = clip(step).toLowerCase();
                    if (!name) return Promise.resolve();
                    opts = opts || {};
                    var row = { event: "my_revolution", step: name };
                    if (opts.entry === "existing" || opts.entry === "new") row.entry = opts.entry;
                    if (opts.stage) row.stage = Number(opts.stage);
                    if (opts.id) row.id = clip(opts.id).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
                    if (opts.slug) row.slug = clip(opts.slug);
                    if (!once("mr:" + name + ":" + (row.id || "") + ":" + (row.stage || ""))) return Promise.resolve();
                    return push(row);
                } catch (e) { return Promise.resolve(); }
            },
            shifting2027Item: function (item) { return push({ event: "shifting_2027_item_tap", item: item }); },
            session: function (kind) {
                try {
                    if (kind !== "silent_recovery" && kind !== "deferred_reauth" && kind !== "forced_signout" && kind !== "cookie_blocked") return Promise.resolve();
                    push({ event: "session_hold", kind: kind });
                } catch (e) {}
                return safeFlush();
            },
            gap: function (kind, extra) { extra = extra || {}; extra.event = kind; return push(extra); },
            startPlay: function (slug, playId, mediaTime, duration) {
                play = { slug: slug, playId: playId, listened: 0, media: mediaTime || 0, mark: now(), playing: true, duration: duration || null };
                audioOn = true;
                return push({ event: "activation_play", playId: playId, slug: slug, state: "start", listenedSeconds: 0, durationSeconds: play.duration });
            },
            sample: function (mediaTime, duration) {
                if (!play) return;
                credit(mediaTime);
                if (duration) play.duration = duration;
            },
            stopPlay: function (state, mediaTime) {
                if (!play) return Promise.resolve();
                credit(typeof mediaTime === "number" ? mediaTime : play.media, true);
                play.playing = false;
                audioOn = state !== "ended" && state !== "pause" ? audioOn : false;
                var payload = playPayload(state);
                if (state === "ended") play = null;
                return push(payload);
            },
            checkpoint: checkpoint,
            presence: function () {
                var t = now();
                var chunk = 0;
                if (!hidden && foregroundSince) chunk = Math.max(0, Math.min(6 * 3600, (t - foregroundSince) / 1000));
                var back = 0;
                if (hidden && audioOn && backgroundSince) back = Math.max(0, Math.min(6 * 3600, (t - backgroundSince) / 1000));
                foregroundSince = hidden ? 0 : t;
                backgroundSince = hidden && audioOn ? t : 0;
                if (chunk < 1 && back < 1) return Promise.resolve();
                return push({ event: "presence", foregroundSeconds: Math.round(chunk), backgroundAudioSeconds: Math.round(back) });
            },
            setHidden: function (value) { hidden = !!value; if (hidden) backgroundSince = audioOn ? now() : 0; else foregroundSince = now(); },
            flush: flush,
            restore: restore,
            save: persist,
            playId: function () { return play ? play.playId : null; },
            playing: function () { return !!(play && play.playing); },
            listened: function () { return play ? play.listened : 0; },
            resume: function (mediaTime) {
                if (!play || play.playing) return;
                var position = typeof mediaTime === "number" ? mediaTime : play.media;
                var moved = position - play.media;
                var wall = Math.max(0, (now() - play.mark) / 1000);
                play.playing = true;
                audioOn = true;
                if (moved > 0.05 && moved <= wall + 0.35) {
                    play.listened += moved;
                    play.media = position;
                } else if (typeof mediaTime === "number") play.media = position;
                play.mark = now();
            },
        };
    }
    function attach(win) {
        var key = "rh_device_id";
        var id = "";
        try { id = win.localStorage.getItem(key) || ""; } catch (e) {}
        if (!UUID.test(id)) { id = uuid(); try { win.localStorage.setItem(key, id); } catch (e) {} }
        win.rhDeviceId = id;
        var QUEUE_KEY = "rh_activity_queue";
        var client = createClient({
            deviceId: id,
            storage: {
                load: function () { try { return JSON.parse(win.localStorage.getItem(QUEUE_KEY) || "[]"); } catch (e) { return []; } },
                save: function (q) { try { if (q.length) win.localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-200))); else win.localStorage.removeItem(QUEUE_KEY); } catch (e) {} },
            },
            now: function () { return Date.now(); },
            send: function (events) {
                return win.fetch("/api/activity", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ events: events }), keepalive: true })
                    .then(function (res) {
                        if (res.ok === false || res.status === 429 || res.status >= 400) {
                            var err = new Error("retry");
                            err.status = res.status;
                            try { var ra = res.headers && res.headers.get && Number(res.headers.get("Retry-After")); if (ra > 0) err.retryAfterMs = ra * 1000; } catch (e) {}
                            throw err;
                        }
                        return res;
                    });
            },
        });
        function energyReadingPage() {
            try {
                var path = (win.location && win.location.pathname) || "";
                return /energy-reading-2027\.html$/.test(path);
            } catch (e) { return false; }
        }
        var readingPage = energyReadingPage();
        function standaloneApp() {
            try {
                if (win.navigator && win.navigator.standalone === true) return true;
                if (win.matchMedia && win.matchMedia("(display-mode: standalone)").matches) return true;
            } catch (e) {}
            return false;
        }
        function getAppSection() { return win.document.getElementById("rh-get-app"); }
        function getAppVisible() {
            var el = getAppSection();
            if (!el || el.hidden) return false;
            if (standaloneApp()) return false;
            return true;
        }
        function wireGetTheApp() {
            var el = getAppSection();
            if (!el) return;
            if (standaloneApp()) {
                el.hidden = true;
                el.setAttribute("aria-hidden", "true");
                return;
            }
            el.hidden = false;
            el.removeAttribute("aria-hidden");
            if (el.getAttribute("data-rh-wired") === "1") return;
            el.setAttribute("data-rh-wired", "1");
            el.addEventListener("click", function () {
                try { if (getAppVisible()) client.getAppTap(); } catch (e) {}
            });
        }
        var navTo = client.nav;
        client.nav = function (screen, section) {
            var result = navTo(screen, section);
            try {
                if (screen === "profile-page" && getAppVisible()) client.getAppView();
            } catch (e) {}
            try {
                if (screen === "home" && win.document.getElementById("er2027-home")) client.energyReading2027View();
            } catch (e) {}
            return result;
        };
        try {
            client.restore();
            if (win.document.readyState === "loading") win.document.addEventListener("DOMContentLoaded", function () { client.flush(true); });
            else setTimeout(function () { client.flush(true); }, 1500);
        } catch (e) {}
        if (!readingPage) {
            if (win.document.readyState === "loading") win.document.addEventListener("DOMContentLoaded", wireGetTheApp);
            else wireGetTheApp();
            win.document.addEventListener("click", function (e) {
                var a = e.target && e.target.closest && e.target.closest("a[href]");
                if (!a || a.hasAttribute("data-mlv5-book")) return;
                var href = a.getAttribute("href") || "";
                if (href.indexOf("activation-quiz") !== -1) client.programFinder(a.getAttribute("data-program-source") || (a.closest("#bf26-banner") ? "bf-banner" : "program-finder"), "tap");
                else if (/\/offers\/tcwMWNz4|\/offers\/2a7o8kec/i.test(href)) client.goDeeperBook(a.getAttribute("data-book-source") || "book-1-1");
            }, true);
            client.setHidden(win.document.visibilityState === "hidden");
            win.document.addEventListener("visibilitychange", function () {
                var hiddenNow = win.document.visibilityState === "hidden";
                client.presence();
                client.setHidden(hiddenNow);
                client.flush(true);
            });
            win.setInterval(function () {
                if (win.document.visibilityState !== "hidden" || client.playId()) client.presence();
            }, 60000);
        }
        win.addEventListener("pagehide", function () {
            if (readingPage) { client.flush(true); return; }
            client.checkpoint(); client.presence(); client.flush(true);
        });
        win.addEventListener("freeze", function () {
            if (readingPage) { client.flush(true); return; }
            client.checkpoint(); client.presence(); client.flush(true);
        });
        client.watchAudio = function (audio, slug) {
            var playId = null;
            function begin() {
                var duration = audio.duration || null;
                if (!playId) { playId = uuid(); client.startPlay(slug, playId, audio.currentTime || 0, duration); }
                else client.resume(audio.currentTime || 0);
            }
            audio.addEventListener("play", begin);
            audio.addEventListener("playing", begin);
            audio.addEventListener("timeupdate", function () { client.sample(audio.currentTime || 0, audio.duration || null); });
            win.setInterval(function () {
                if (!playId || audio.paused) return;
                client.sample(audio.currentTime || 0, audio.duration || null);
            }, 15000);
            audio.addEventListener("pause", function () { client.stopPlay("pause", audio.currentTime || 0); });
            audio.addEventListener("ended", function () { client.stopPlay("ended", audio.currentTime || 0); playId = null; });
        };
        client.watchWistia = function (wistiaId, slug) {
            function bind() {
                win._wq = win._wq || [];
                win._wq.push({ id: wistiaId, onReady: function (video) {
                    var playId = null;
                    function durationOf(video) {
                    try {
                        var value = typeof video.duration === "function" ? video.duration() : video.duration;
                        return typeof value === "number" && isFinite(value) && value > 0 ? value : null;
                    } catch (e) { return null; }
                }
                video.bind("play", function () {
                    var duration = durationOf(video);
                    if (!playId) { playId = uuid(); client.startPlay(slug, playId, video.time() || 0, duration); }
                    else client.resume(video.time() || 0);
                });
                win.setInterval(function () {
                    if (!playId || (typeof video.state === "function" && video.state() === "paused")) return;
                    client.sample(video.time() || 0, durationOf(video));
                }, 15000);
                    video.bind("secondchange", function (second) { client.sample(second || 0, durationOf(video)); });
                    video.bind("pause", function () { client.stopPlay("pause", video.time() || 0); });
                    video.bind("end", function () { client.stopPlay("ended", video.time() || 0); playId = null; });
                } });
            }
            if (win.Wistia) { bind(); return; }
            var script = win.document.createElement("script");
            script.src = "https://fast.wistia.net/assets/external/E-v1.js";
            script.async = true;
            script.onload = bind;
            win.document.head.appendChild(script);
        };
        return client;
    }
    return { createClient: createClient, attach: attach, uuid: uuid };
});
