// Holds a member's sign-in through long listening. A failed session check never sends anyone to
// the login screen while audio or video is playing or the activation page is open. It is kept
// pending and settled only after playback stops and the member touches the screen, and even then
// it re-checks quietly (now, 3 s, 15 s) before signing out. While playing, the session is renewed
// every few minutes, and again whenever the tab wakes. Nothing here is shown to members.
(function (root, factory) {
    var api = factory();
    if (typeof module !== "undefined" && module.exports) module.exports = api;
    if (root) root.rhSessionHold = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    var KEEPALIVE_MS = 5 * 60 * 1000;
    var TICK_MS = 30 * 1000;
    var RESUME_GAP_MS = 2 * 60 * 1000;
    var SHARED_GAP_MS = 20 * 1000;
    var FRESH_RETRY_MS = 2000;
    var SETTLE_DELAYS = [3000, 15000];
    var SETTLE_DELAYS_TOUCH = [0, 3000, 15000];
    var FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;

    // o: fetchSession() -> Promise<json>, now(), later(fn, ms), decide(response) -> decision,
    // arm(), disarm(), holding(), playing(), signOut(), track(kind), sharedLast(), setSharedLast(t),
    // loginAt(), noCookie() -> saved login time of a browser that could not keep the session cookie, setNoCookie()
    function create(o) {
        var cfg = {
            keepaliveMs: o.keepaliveMs || KEEPALIVE_MS, tickMs: o.tickMs || TICK_MS, resumeGapMs: o.resumeGapMs || RESUME_GAP_MS,
            sharedGapMs: o.sharedGapMs == null ? SHARED_GAP_MS : o.sharedGapMs, freshRetryMs: o.freshRetryMs || FRESH_RETRY_MS,
            settle: o.settle || SETTLE_DELAYS, settleTouch: o.settleTouch || SETTLE_DELAYS_TOUCH,
        };
        var st = { pending: false, failed: false, resolving: false, checking: null, lastCheck: 0, lastTick: o.now(), freshTried: false, signedOut: false };

        function classify(data) {
            var d = o.decide(data);
            if (!d || !d.arm) { o.disarm(); return "skip"; }
            o.arm();
            if (d.retry) return "fresh";
            if (!d.clear) return "ok";
            // This browser took a fresh password sign-in but never kept the session cookie (see handle). Asking
            // again would loop every few minutes, so it stays signed in until its own 5 days are up.
            var saved = o.noCookie ? Number(o.noCookie()) || 0 : 0;
            var at = Number(o.loginAt ? o.loginAt() : 0) || 0;
            if (saved && saved === at && o.now() - at < FIVE_DAYS_MS) return "nocookie";
            return "reauth";
        }
        function check() {
            if (st.checking) return st.checking;
            st.lastCheck = o.now();
            try { o.setSharedLast(st.lastCheck); } catch (e) {}
            st.checking = Promise.resolve().then(function () { return o.fetchSession(); })
                .then(function (data) { return classify(data); }, function () { return "error"; })
                .then(function (r) { st.checking = null; return r; });
            return st.checking;
        }
        function recovered() {
            if (st.failed) o.track("silent_recovery");
            st.failed = false; st.pending = false; st.freshTried = false;
        }
        function failedOnce() {
            if (!st.failed) st.failed = true;
        }
        function defer() {
            if (!st.pending) { st.pending = true; o.track("deferred_reauth"); }
        }
        function settle(delays) {
            if (st.resolving || st.signedOut) return Promise.resolve();
            st.resolving = true;
            var i = 0;
            function next() {
                if (i >= delays.length) { return finish(); }
                var wait = delays[i++];
                return new Promise(function (resolve) { if (wait > 0) o.later(resolve, wait); else resolve(); })
                    .then(function () { return check(); })
                    .then(function (r) {
                        if (r === "ok" || r === "skip") { st.resolving = false; recovered(); return; }
                        if (r === "nocookie") { st.resolving = false; st.pending = false; st.failed = false; return; }
                        if (r === "error") { st.resolving = false; st.pending = true; return; }
                        if (o.holding()) { st.resolving = false; defer(); return; }
                        return next();
                    });
            }
            function finish() {
                st.resolving = false;
                if (o.holding()) { defer(); return; }
                st.signedOut = true;
                o.signOut();
            }
            return next();
        }
        function handle(r) {
            if (r === "ok" || r === "skip") { recovered(); return r; }
            if (r === "error") return r;
            if (r === "nocookie") { st.pending = false; st.failed = false; return r; }
            if (r === "fresh") {
                if (!st.freshTried) { st.freshTried = true; o.later(function () { run("fresh"); }, cfg.freshRetryMs); }
                else if (o.setNoCookie && !st.markedNoCookie) { st.markedNoCookie = true; o.setNoCookie(); o.track("cookie_blocked"); }
                return r;
            }
            failedOnce();
            if (o.holding()) { defer(); return r; }
            if (st.pending) return r; // deferred earlier: wait for the member to touch the screen
            settle(cfg.settle);
            return r;
        }
        function run() { return check().then(handle); }
        function maybeRun(reason) {
            var t = o.now();
            if (!st.pending) {
                if (t - st.lastCheck < cfg.sharedGapMs) return Promise.resolve("throttled");
                var shared = 0;
                try { shared = Number(o.sharedLast()) || 0; } catch (e) {}
                if (shared && t - shared >= 0 && t - shared < cfg.sharedGapMs) return Promise.resolve("throttled");
            }
            return run(reason);
        }
        function touch() {
            if (st.pending && !st.resolving && !o.holding()) settle(cfg.settleTouch);
        }
        function tick() {
            var t = o.now();
            var gap = t - st.lastTick;
            st.lastTick = t;
            if (gap > cfg.resumeGapMs) return maybeRun("resume");
            if (o.playing() && t - st.lastCheck >= cfg.keepaliveMs) return run("keepalive");
            return Promise.resolve("idle");
        }
        return { check: run, maybeRun: maybeRun, touch: touch, tick: tick, state: st, config: cfg };
    }

    function start(opts) {
        opts = opts || {};
        var win = opts.win || (typeof window !== "undefined" ? window : null);
        if (!win) return null;
        var doc = win.document;
        var mig = win.rhMigration;
        var ls = function () { try { return win.localStorage; } catch (e) { return null; } };
        function get(k) { var s = ls(); try { return s ? s.getItem(k) : null; } catch (e) { return null; } }
        function set(k, v) { var s = ls(); try { if (s) s.setItem(k, v); } catch (e) {} }
        function del(k) { var s = ls(); try { if (s) s.removeItem(k); } catch (e) {} }
        function playing() {
            try { if (win.rhActivity && typeof win.rhActivity.playing === "function" && win.rhActivity.playing()) return true; } catch (e) {}
            try {
                var els = doc.querySelectorAll("audio,video");
                for (var i = 0; i < els.length; i++) if (!els[i].paused && !els[i].ended) return true;
            } catch (e2) {}
            return false;
        }
        function inActivation() {
            try { var el = doc.getElementById("activation-detail-page"); return !!(el && el.classList.contains("active")); } catch (e) { return false; }
        }
        var ctl = create({
            fetchSession: function () { return win.fetch("/api/auth/session", { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.json(); }); },
            now: function () { return Date.now(); },
            later: function (fn, ms) { return win.setTimeout(fn, ms); },
            decide: function (response) { return mig.decideMigrationPoll({ response: response, now: Date.now(), loginAt: Number(get("rh_member_login_at") || 0) }); },
            arm: function () { set("rh_auth_migration", "on"); },
            disarm: function () { del("rh_auth_migration"); },
            playing: playing,
            holding: function () { return playing() || inActivation(); },
            signOut: function () {
                set("rh_sess_unsent", "forced_signout");
                if (typeof opts.onSignOut === "function") opts.onSignOut();
            },
            track: function (kind) {
                try { if (win.rhActivity && typeof win.rhActivity.session === "function") win.rhActivity.session(kind); } catch (e) {}
            },
            loginAt: function () { return Number(get("rh_member_login_at") || 0); },
            noCookie: function () { return get("rh_sess_nocookie"); },
            setNoCookie: function () { var at = get("rh_member_login_at"); if (at) set("rh_sess_nocookie", String(at)); },
            sharedLast: function () { return get("rh_sess_chk"); },
            setSharedLast: function (t) { set("rh_sess_chk", String(t)); },
        });
        // A sign-out that could not be reported before the page changed is reported on the next load.
        win.addEventListener("load", function () {
            var unsent = get("rh_sess_unsent");
            if (unsent === "forced_signout") {
                del("rh_sess_unsent");
                try { if (win.rhActivity && typeof win.rhActivity.session === "function") win.rhActivity.session("forced_signout"); } catch (e) {}
            }
        });
        doc.addEventListener("visibilitychange", function () { if (doc.visibilityState === "visible") ctl.maybeRun("visible"); });
        win.addEventListener("online", function () { ctl.maybeRun("online"); });
        win.addEventListener("pageshow", function () { ctl.maybeRun("pageshow"); });
        win.addEventListener("focus", function () { ctl.maybeRun("focus"); });
        ["pointerdown", "keydown", "touchstart"].forEach(function (name) {
            doc.addEventListener(name, function () { ctl.touch(); }, { capture: true, passive: true });
        });
        win.setInterval(function () { ctl.tick(); }, ctl.config.tickMs);
        ctl.run = ctl.check;
        ctl.check("load");
        return ctl;
    }

    return { create: create, start: start, KEEPALIVE_MS: KEEPALIVE_MS, SETTLE_DELAYS: SETTLE_DELAYS };
});
